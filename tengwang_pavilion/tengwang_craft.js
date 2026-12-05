/**
 * Nanchang Tengwang Pavilion (`江西南昌 · 滕王阁 · 唐永徽四年 653 / 宋《营造法式》规制`)
 * High-Precision Song-Dynasty Architectural, Structural, Botanical & Maritime 3D Craft Library
 *
 * Every roof uses custom concave `BufferGeometry` (`举折反宇` + `翼角起翘`) with 3D cylindrical glazed tile ribs,
 * lotus `瓦当` faceplates, `滴水` lips, double-tier `圆椽飞椽`, `山花博风悬鱼惹草`, and 14-part `龙吻鸱尾`.
 * Every `InstancedMesh` calls `computeBoundingSphere()`.
 */

// -----------------------------------------------------------------------------
// Helper: Build a single concave curved roof quad grid (`BufferGeometry`)
// -----------------------------------------------------------------------------
function buildConcaveRoofSurface(THREE, evalPt, segU = 20, segV = 12) {
  const vertCount = (segU + 1) * (segV + 1);
  const pos = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  let ptr = 0;
  let uvPtr = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const p = evalPt(u, v);
      pos[ptr++] = p[0];
      pos[ptr++] = p[1];
      pos[ptr++] = p[2];
      uvs[uvPtr++] = u * 2.5;
      uvs[uvPtr++] = v * 2.0;
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// -----------------------------------------------------------------------------
// Helper: Add 3D Cylindrical Glazed Tile Ribs (`立体琉璃筒瓦垅`) to any slope
// -----------------------------------------------------------------------------
function addSlopeTileRibs(THREE, group, tileMat, evalFn, ribCols, ribRows = 4) {
  const ribGeo = new THREE.CylinderGeometry(0.042, 0.046, 1.0, 6);
  ribGeo.rotateX(Math.PI * 0.5);
  const ribInst = new THREE.InstancedMesh(ribGeo, tileMat, ribCols * ribRows);
  ribInst.userData.isRoofOrnament = true;

  const dummy = new THREE.Object3D();
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  let idx = 0;

  for (let c = 0; c < ribCols; c++) {
    const u = (c + 0.5) / ribCols;
    for (let r = 0; r < ribRows; r++) {
      pA.set(...evalFn(u, r / ribRows));
      pB.set(...evalFn(u, (r + 1) / ribRows));
      const segLen = Math.max(0.05, pA.distanceTo(pB));
      dummy.position.copy(pA).lerp(pB, 0.5);
      dummy.position.y += 0.032;
      dummy.lookAt(pB.x, pB.y + 0.032, pB.z);
      dummy.scale.set(1, 1, segLen * 1.02);
      dummy.updateMatrix();
      ribInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  ribInst.instanceMatrix.needsUpdate = true;
  ribInst.computeBoundingSphere();
  group.add(ribInst);
}

// -----------------------------------------------------------------------------
// Helper: Add 3D Glazed Eave Tubes (`筒瓦`), Gilded Lotus `瓦当`, `滴水` Lips
//         & Double-Tier Exposed Rafters (`圆檐椽 + 方飞椽`)
// -----------------------------------------------------------------------------
function addEaveTubesAndRafters(THREE, group, materials, sampleEaveFn, count, normalOutSign = 1) {
  const tubeGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.36, 8);
  tubeGeo.rotateX(Math.PI * 0.5);
  const wadangGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.032, 10);
  wadangGeo.rotateX(Math.PI * 0.5);
  const dishuiGeo = new THREE.ConeGeometry(0.052, 0.095, 4);
  dishuiGeo.rotateX(Math.PI);
  const flyRafterGeo = new THREE.BoxGeometry(0.068, 0.072, 0.62);
  const roundRafterGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.72, 6);
  roundRafterGeo.rotateX(Math.PI * 0.5);

  const tubes = new THREE.InstancedMesh(tubeGeo, materials.songAmberGlaze, count);
  const wadangs = new THREE.InstancedMesh(wadangGeo, materials.imperialGildedGold, count);
  const dishuis = new THREE.InstancedMesh(dishuiGeo, materials.songEmeraldTile, count);
  const flyRafters = new THREE.InstancedMesh(flyRafterGeo, materials.vermilionLacquer, count);
  const roundRafters = new THREE.InstancedMesh(roundRafterGeo, materials.darkNanmu, count);

  for (const im of [tubes, wadangs, dishuis, flyRafters, roundRafters]) {
    im.userData.isRoofOrnament = true;
  }

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const { pos, rotY, pitch = 0.28 } = sampleEaveFn(t);
    const nx = Math.sin(rotY);
    const nz = Math.cos(rotY);
    const tx = Math.cos(rotY);
    const tz = -Math.sin(rotY);

    // Glazed eave cap tube (`筒瓦`)
    dummy.position.set(pos[0], pos[1] + 0.045, pos[2]);
    dummy.rotation.set(pitch * normalOutSign, rotY, 0);
    dummy.updateMatrix();
    tubes.setMatrixAt(i, dummy.matrix);

    // Circular gilded lotus `瓦当` faceplate at front tip
    dummy.position.set(pos[0] + nx * 0.175, pos[1] + 0.01, pos[2] + nz * 0.175);
    dummy.rotation.set(pitch * normalOutSign, rotY, 0);
    dummy.updateMatrix();
    wadangs.setMatrixAt(i, dummy.matrix);

    // Pointed emerald `滴水` lip offset half-pitch between tubes
    dummy.position.set(
      pos[0] + nx * 0.16 + tx * 0.09,
      pos[1] - 0.032,
      pos[2] + nz * 0.16 + tz * 0.09
    );
    dummy.rotation.set(0.15, rotY, 0);
    dummy.updateMatrix();
    dishuis.setMatrixAt(i, dummy.matrix);

    // Outer upturned square flying rafter (`朱漆飞椽`)
    dummy.position.set(pos[0] - nx * 0.18, pos[1] - 0.065, pos[2] - nz * 0.18);
    dummy.rotation.set(pitch * normalOutSign * 0.85, rotY, 0);
    dummy.updateMatrix();
    flyRafters.setMatrixAt(i, dummy.matrix);

    // Inner dark cylindrical eave rafter (`老檐圆椽`)
    dummy.position.set(pos[0] - nx * 0.42, pos[1] - 0.145, pos[2] - nz * 0.42);
    dummy.rotation.set(pitch * normalOutSign * 1.05, rotY, 0);
    dummy.updateMatrix();
    roundRafters.setMatrixAt(i, dummy.matrix);
  }

  for (const im of [tubes, wadangs, dishuis, flyRafters, roundRafters]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }
}

// -----------------------------------------------------------------------------
// Helper: 14-Part Sculpted Song Imperial `龙吻鸱尾` (`Chiwen` Dragon-Tail Finial)
// -----------------------------------------------------------------------------
export function createChiwenFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  g.userData.isRoofOrnament = true;

  // 1-2. Upper & Lower Dragon Jaws biting the ridge (`张口吞脊龙吻`)
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.72), materials.imperialGildedGold);
  lowerJaw.position.set(0, 0.15, -0.06);
  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.30, 0.76), materials.imperialGildedGold);
  upperJaw.position.set(0, 0.42, -0.04);
  upperJaw.rotation.x = -0.14;

  // 3. Upward Curled Dragon Snout (`卷鼻`)
  const snoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.48, -0.38),
    new THREE.Vector3(0, 0.76, -0.54),
    new THREE.Vector3(0, 0.94, -0.36),
  ]);
  const snout = new THREE.Mesh(
    new THREE.TubeGeometry(snoutCurve, 8, 0.10, 7, false),
    materials.imperialGildedGold
  );

  // 4-5. Swept Dragon Horns (`双龙角`)
  for (const sx of [-0.22, 0.22]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.56, 6), materials.imperialGildedGold);
    horn.position.set(sx, 0.78, 0.08);
    horn.rotation.x = 0.52;
    horn.rotation.z = sx > 0 ? -0.22 : 0.22;
    g.add(horn);
  }

  // 6. Coiled S-Curved Scaled Body (`盘曲龙身`)
  const bodyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.34, 0.04),
    new THREE.Vector3(0, 1.02, -0.22),
    new THREE.Vector3(0, 1.72, -0.08),
    new THREE.Vector3(0, 2.22, 0.30),
  ]);
  const tailBody = new THREE.Mesh(
    new THREE.TubeGeometry(bodyCurve, 16, 0.23, 9, false),
    materials.imperialGildedGold
  );
  tailBody.scale.set(0.68, 1, 1.18);

  // 7-8. Split Bifurcated Fishtail Plumes (`分叉卷浪鱼尾`)
  for (const sx of [-0.14, 0.14]) {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.58, 6), materials.imperialGildedGold);
    plume.position.set(sx, 2.34, 0.36);
    plume.rotation.x = 0.45;
    plume.rotation.z = sx > 0 ? -0.32 : 0.32;
    g.add(plume);
  }

  // 9-11. Serrated Emerald Dorsal Spines (`孔雀绿琉璃背鳍`)
  for (let s = 0; s < 3; s++) {
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 5), materials.songEmeraldTile);
    spine.position.set(0, 0.85 + s * 0.42, -0.34 + s * 0.06);
    spine.rotation.x = -0.58;
    g.add(spine);
  }

  // 12-13. Immortal's Sword Hilt (`剑把镇物`) piercing the dragon's back!
  const swordBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.14), materials.songEmeraldTile);
  swordBlade.position.set(0, 1.35, 0.24);
  swordBlade.rotation.x = 0.35;
  const swordGuard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.18), materials.imperialGildedGold);
  swordGuard.position.set(0, 1.62, 0.34);
  swordGuard.rotation.x = 0.35;

  // 14. Twin Diagonal Bronze Tie-Chains (`稳兽鎏金铁链`)
  for (const sx of [-0.36, 0.36]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.45, 5), materials.imperialGildedGold);
    chain.position.set(sx * 0.6, 1.05, -0.32);
    chain.rotation.z = sx > 0 ? 0.32 : -0.32;
    chain.rotation.x = -0.45;
    g.add(chain);
  }

  g.add(lowerJaw, upperJaw, snout, tailBody, swordBlade, swordGuard);
  g.traverse((o) => {
    o.userData.isRoofOrnament = true;
  });
  g.scale.setScalar(scale);
  return g;
}

// -----------------------------------------------------------------------------
// Helper: Add Corner Ridge Curve + Multi-Part `骑凤仙人走兽` (`Ridge Beasts`)
// -----------------------------------------------------------------------------
function addCornerRidgeAndBeasts(THREE, group, materials, pTop, pMid, pTip, beastCount = 5) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(...pTop),
    new THREE.Vector3(...pMid),
    new THREE.Vector3(...pTip),
  ]);
  const ridge = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 14, 0.115, 7, false),
    materials.songAmberGlaze
  );
  ridge.userData.isRoofOrnament = true;
  group.add(ridge);

  // Upturned `仔角梁套兽` dragon-head socket under corner tip
  const taoshou = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), materials.imperialGildedGold);
  taoshou.position.set(pTip[0], pTip[1] - 0.05, pTip[2]);
  taoshou.rotation.x = Math.PI * 0.5;
  taoshou.rotation.y = Math.atan2(pTip[0] - pMid[0], pTip[2] - pMid[2]);
  taoshou.userData.isRoofOrnament = true;
  group.add(taoshou);

  if (beastCount > 0) {
    const seatGeo = new THREE.BoxGeometry(0.14, 0.06, 0.20);
    const torsoGeo = new THREE.BoxGeometry(0.10, 0.15, 0.18);
    const headGeo = new THREE.SphereGeometry(0.062, 7, 6);
    const crestGeo = new THREE.ConeGeometry(0.04, 0.12, 5);

    const seatInst = new THREE.InstancedMesh(seatGeo, materials.songAmberGlaze, beastCount);
    const torsoInst = new THREE.InstancedMesh(torsoGeo, materials.emeraldGlazeSolid, beastCount);
    const headInst = new THREE.InstancedMesh(headGeo, materials.imperialGildedGold, beastCount);
    const crestInst = new THREE.InstancedMesh(crestGeo, materials.imperialGildedGold, beastCount);

    const dummy = new THREE.Object3D();
    for (let b = 0; b < beastCount; b++) {
      const t = 0.64 + (b / Math.max(1, beastCount)) * 0.31;
      const pt = curve.getPoint(t);
      const tang = curve.getTangent(t);
      const ry = Math.atan2(tang.x, tang.z);
      const nx = Math.sin(ry);
      const nz = Math.cos(ry);
      const isLead = b === beastCount - 1;

      dummy.position.set(pt.x, pt.y + 0.04, pt.z);
      dummy.rotation.set(0, ry, 0);
      dummy.updateMatrix();
      seatInst.setMatrixAt(b, dummy.matrix);

      dummy.position.set(pt.x, pt.y + 0.14, pt.z);
      dummy.updateMatrix();
      torsoInst.setMatrixAt(b, dummy.matrix);

      dummy.position.set(pt.x + nx * 0.06, pt.y + (isLead ? 0.28 : 0.24), pt.z + nz * 0.06);
      dummy.updateMatrix();
      headInst.setMatrixAt(b, dummy.matrix);

      dummy.position.set(pt.x - nx * 0.06, pt.y + 0.28, pt.z - nz * 0.06);
      dummy.rotation.set(-0.45, ry, 0);
      dummy.updateMatrix();
      crestInst.setMatrixAt(b, dummy.matrix);
    }

    for (const im of [seatInst, torsoInst, headInst, crestInst]) {
      im.userData.isRoofOrnament = true;
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
  }
}

// -----------------------------------------------------------------------------
// 1. Song-Dynasty Nine-Ridge Hip-and-Gable Roof (`宋式举折反宇九脊歇山巨顶`)
// -----------------------------------------------------------------------------
export function createSongHipGableRoof(THREE, materials, opts = {}) {
  const {
    lengthZ = 24.4,
    spanX = 18.8,
    ridgeLenZ = 12.6,
    gableHalfX = 4.6,
    gableKneeH = 3.55,
    ridgeH = 6.45,
    cornerLift = 1.18,
    cornerFlare = 0.62,
    tileMat = materials.songEmeraldTile,
    chiwenScale = 1.25,
    addSpire = false,
  } = opts;

  const group = new THREE.Group();
  group.name = 'SongHipGableRoof';

  const halfZ = lengthZ * 0.5;
  const halfX = spanX * 0.5;
  const halfRidgeZ = ridgeLenZ * 0.5;

  // East (+X) & West (-X) main full slopes
  for (const signX of [1, -1]) {
    const evalSlopeX = (u, v) => {
      const s = (u - 0.5) * 2;
      const zSpanAtV = halfZ * (1 - v) + (halfRidgeZ + 0.85) * v;
      const flareZ = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
      const flareX = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * signX;
      const z = s * zSpanAtV + flareZ;
      const x = signX * halfX * (1 - v) + flareX;
      const sagY = ridgeH * Math.pow(v, 1.32);
      const liftY = (1 - v) * Math.pow(Math.abs(s), 3.0) * cornerLift;
      return [x, sagY + liftY, z];
    };
    const geo = buildConcaveRoofSurface(THREE, evalSlopeX, 26, 16);
    if (signX < 0) {
      const idx = geo.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        const tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      geo.computeVertexNormals();
    }
    const mesh = new THREE.Mesh(geo, tileMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isRoof = true;
    group.add(mesh);

    addSlopeTileRibs(THREE, group, tileMat, evalSlopeX, Math.max(18, Math.round(lengthZ * 1.9)), 6);

    const eaveCount = Math.max(26, Math.round(lengthZ * 2.6));
    addEaveTubesAndRafters(
      THREE,
      group,
      materials,
      (t) => {
        const s = (t - 0.5) * 2;
        const z = s * halfZ + Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
        const x = signX * (halfX + Math.pow(Math.abs(s), 2.8) * cornerFlare);
        const y = Math.pow(Math.abs(s), 3.0) * cornerLift;
        return { pos: [x, y, z], rotY: signX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, pitch: 0.30 };
      },
      eaveCount,
      1
    );
  }

  // South (+Z) & North (-Z) lower hip slopes + Ornate Song `山花博风悬鱼惹草`
  for (const signZ of [1, -1]) {
    const evalSlopeZ = (u, v) => {
      const s = (u - 0.5) * 2;
      const xSpanAtV = halfX * (1 - v) + gableHalfX * v;
      const flareX = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
      const flareZ = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * signZ;
      const x = s * xSpanAtV + flareX;
      const z = signZ * (halfZ * (1 - v) + halfRidgeZ * v) + flareZ;
      const sagY = gableKneeH * Math.pow(v, 1.28);
      const liftY = (1 - v) * Math.pow(Math.abs(s), 3.0) * cornerLift;
      return [x, sagY + liftY, z];
    };
    const geo = buildConcaveRoofSurface(THREE, evalSlopeZ, 22, 12);
    if (signZ < 0) {
      const idx = geo.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        const tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      geo.computeVertexNormals();
    }
    const mesh = new THREE.Mesh(geo, tileMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isRoof = true;
    group.add(mesh);

    addSlopeTileRibs(THREE, group, tileMat, evalSlopeZ, Math.max(14, Math.round(spanX * 1.85)), 4);

    const sideCount = Math.max(20, Math.round(spanX * 2.6));
    addEaveTubesAndRafters(
      THREE,
      group,
      materials,
      (t) => {
        const s = (t - 0.5) * 2;
        const x = s * halfX + Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
        const z = signZ * (halfZ + Math.pow(Math.abs(s), 2.8) * cornerFlare);
        const y = Math.pow(Math.abs(s), 3.0) * cornerLift;
        return { pos: [x, y, z], rotY: signZ > 0 ? 0 : Math.PI, pitch: 0.30 };
      },
      sideCount,
      1
    );

    // Recessed Song `山花板` with 3D Vertical Mullion Bars (`山花版引条`)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-gableHalfX, gableKneeH - 0.12);
    gableShape.lineTo(gableHalfX, gableKneeH - 0.12);
    gableShape.lineTo(0, ridgeH - 0.05);
    gableShape.closePath();

    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
    gableGeo.translate(0, 0, signZ > 0 ? halfRidgeZ - 0.28 : -halfRidgeZ + 0.04);
    const gableMesh = new THREE.Mesh(gableGeo, materials.darkNanmu);
    gableMesh.userData.isRoofOrnament = true;
    group.add(gableMesh);

    // 3D Vertical Lattice Ribs (`山花透空直棂` batched in 1 InstancedMesh)
    const gableRibCount = Math.max(5, Math.round(gableHalfX * 2.2));
    const ribTotal = gableRibCount * 2 + 1;
    const gableBarGeo = new THREE.BoxGeometry(0.065, 1.0, 0.08);
    const gableBarInst = new THREE.InstancedMesh(gableBarGeo, materials.vermilionLacquer, ribTotal);
    gableBarInst.userData.isRoofOrnament = true;
    const gDummy = new THREE.Object3D();
    let gIdx = 0;
    for (let m = -gableRibCount; m <= gableRibCount; m++) {
      const mx = (m / (gableRibCount + 1)) * gableHalfX;
      const maxH = (ridgeH - 0.12) - (Math.abs(mx) / gableHalfX) * (ridgeH - gableKneeH);
      const barH = Math.max(0.15, maxH - gableKneeH);
      gDummy.position.set(mx, gableKneeH + barH * 0.5, signZ * (halfRidgeZ + 0.04));
      gDummy.scale.set(1, barH, 1);
      gDummy.updateMatrix();
      gableBarInst.setMatrixAt(gIdx++, gDummy.matrix);
    }
    gableBarInst.instanceMatrix.needsUpdate = true;
    gableBarInst.computeBoundingSphere();
    group.add(gableBarInst);

    // Carved Song `博风板` (`Bofengban` bargeboards) + Gilded `梅花钉` Bosses + `惹草` Knee Scrolls
    for (const sx of [-1, 1]) {
      const bofengLen = Math.hypot(gableHalfX + 0.32, ridgeH - gableKneeH);
      const bofengAng = Math.atan2(ridgeH - gableKneeH, gableHalfX + 0.32);
      const bofeng = new THREE.Mesh(
        new THREE.BoxGeometry(bofengLen, 0.34, 0.12),
        materials.vermilionLacquer
      );
      bofeng.position.set(
        sx * (gableHalfX + 0.24) * 0.5,
        (ridgeH + gableKneeH) * 0.5 - 0.12,
        signZ * (halfRidgeZ + 0.36)
      );
      bofeng.rotation.z = sx > 0 ? -bofengAng : bofengAng;
      bofeng.userData.isRoofOrnament = true;
      group.add(bofeng);

      // Gilded `梅花钉` bosses along `博风板`
      for (let d = 1; d <= 3; d++) {
        const dt = d / 4;
        const boss = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 8, 6),
          materials.imperialGildedGold
        );
        boss.position.set(
          sx * (gableHalfX + 0.24) * dt,
          ridgeH - 0.12 - (ridgeH - gableKneeH) * dt,
          signZ * (halfRidgeZ + 0.43)
        );
        boss.userData.isRoofOrnament = true;
        group.add(boss);
      }

      // Gilded `惹草` floral scroll at lower gable knee
      const recao = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.055, 6, 12),
        materials.imperialGildedGold
      );
      recao.position.set(sx * (gableHalfX + 0.12), gableKneeH - 0.05, signZ * (halfRidgeZ + 0.38));
      recao.userData.isRoofOrnament = true;
      group.add(recao);

      // Sweeping `垂脊` (`Chuiji`)
      const bargeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, ridgeH + 0.08, signZ * (halfRidgeZ + 0.65)),
        new THREE.Vector3(sx * gableHalfX * 0.55, (ridgeH + gableKneeH) * 0.49, signZ * (halfRidgeZ + 0.42)),
        new THREE.Vector3(sx * (gableHalfX + 0.25), gableKneeH + 0.06, signZ * (halfRidgeZ + 0.22)),
      ]);
      const barge = new THREE.Mesh(
        new THREE.TubeGeometry(bargeCurve, 12, 0.13, 7, false),
        materials.songAmberGlaze
      );
      barge.userData.isRoofOrnament = true;
      group.add(barge);

      // Corner `戗脊` + `仙人走兽`
      addCornerRidgeAndBeasts(
        THREE,
        group,
        materials,
        [sx * gableHalfX, gableKneeH + 0.05, signZ * halfRidgeZ],
        [
          sx * ((gableHalfX + halfX) * 0.52),
          gableKneeH * 0.36,
          signZ * ((halfRidgeZ + halfZ) * 0.52),
        ],
        [
          sx * (halfX + cornerFlare),
          cornerLift + 0.06,
          signZ * (halfZ + cornerFlare),
        ],
        6
      );
    }

    // Multi-layered Gilded `悬鱼` (`Cloud-Carp Pendant`) under Gable Apex
    const xuanyu = new THREE.Group();
    xuanyu.userData.isRoofOrnament = true;
    const xyRosette = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), materials.imperialGildedGold);
    xyRosette.rotation.x = Math.PI * 0.5;
    const xyDrop = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.88, 6), materials.imperialGildedGold);
    xyDrop.rotation.x = Math.PI;
    xyDrop.position.y = -0.46;
    const xyFinL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 5), materials.imperialGildedGold);
    xyFinL.position.set(-0.22, -0.26, 0);
    xyFinL.rotation.z = 0.65;
    const xyFinR = xyFinL.clone();
    xyFinR.position.x = 0.22;
    xyFinR.rotation.z = -0.65;
    xuanyu.add(xyRosette, xyDrop, xyFinL, xyFinR);
    xuanyu.traverse((o) => {
      o.userData.isRoofOrnament = true;
    });
    xuanyu.position.set(0, ridgeH - 0.36, signZ * (halfRidgeZ + 0.42));
    group.add(xuanyu);
  }

  // Main Ridge (`正脊`) + Molded Tile Stack + Twin 14-Part `鎏金龙吻鸱尾`
  const mainRidgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, ridgeH + 0.22, -(halfRidgeZ + 0.62)),
    new THREE.Vector3(0, ridgeH + 0.08, 0),
    new THREE.Vector3(0, ridgeH + 0.22, halfRidgeZ + 0.62),
  ]);
  const mainRidge = new THREE.Mesh(
    new THREE.TubeGeometry(mainRidgeCurve, 20, 0.22, 8, false),
    materials.songAmberGlaze
  );
  mainRidge.userData.isRoofOrnament = true;
  const mainRidgeCrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.20, ridgeLenZ + 1.0),
    materials.songEmeraldTile
  );
  mainRidgeCrest.position.set(0, ridgeH + 0.32, 0);
  mainRidgeCrest.userData.isRoofOrnament = true;
  group.add(mainRidge, mainRidgeCrest);

  const chiwenSouth = createChiwenFinial(THREE, materials, chiwenScale);
  chiwenSouth.position.set(0, ridgeH + 0.14, halfRidgeZ + 0.54);
  const chiwenNorth = createChiwenFinial(THREE, materials, chiwenScale);
  chiwenNorth.position.set(0, ridgeH + 0.14, -(halfRidgeZ + 0.54));
  chiwenNorth.rotation.y = Math.PI;
  group.add(chiwenSouth, chiwenNorth);

  // Optional Central Flaming Pearl Spire (`鎏金宝瓶火焰宝珠刹`)
  if (addSpire) {
    const spire = new THREE.Group();
    spire.userData.isRoofOrnament = true;
    const xumiBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 1.45), materials.songEmeraldTile);
    xumiBase.position.y = 0.18;
    const baseLotus = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.78, 0.46, 14), materials.imperialGildedGold);
    baseLotus.position.y = 0.52;
    const vase = new THREE.Mesh(new THREE.SphereGeometry(0.50, 16, 12), materials.imperialGildedGold);
    vase.scale.set(1, 1.38, 1);
    vase.position.y = 1.22;
    const xianglun = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 1.25, 12), materials.imperialGildedGold);
    xianglun.position.y = 2.22;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.24, 12), materials.imperialGildedGold);
    canopy.position.y = 2.86;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), materials.imperialGildedGold);
    pearl.position.y = 3.28;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.88, 8), materials.imperialGildedGold);
    flame.position.y = 3.86;
    spire.add(xumiBase, baseLotus, vase, xianglun, canopy, pearl, flame);
    spire.traverse((o) => {
      o.userData.isRoofOrnament = true;
    });
    spire.position.set(0, ridgeH + 0.28, 0);
    group.add(spire);
  }

  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(spanX - 2.6, 0.14, lengthZ - 2.6),
    materials.darkNanmu
  );
  soffit.position.y = 0.18;
  soffit.userData.isRoof = true;
  group.add(soffit);

  return group;
}

// -----------------------------------------------------------------------------
// 2. Song-Dynasty Hollow-Core Skirt Eave (`重檐披檐腰檐` — Zero Center Obstruction!)
// -----------------------------------------------------------------------------
export function createSongSkirtEave(THREE, materials, opts = {}) {
  const {
    outerZ = 28.0,
    outerX = 22.0,
    innerZ = 21.6,
    innerX = 16.0,
    riseH = 2.15,
    cornerLift = 0.92,
    cornerFlare = 0.52,
    tileMat = materials.songEmeraldTile,
    beastCount = 5,
  } = opts;

  const group = new THREE.Group();
  const hoZ = outerZ * 0.5;
  const hoX = outerX * 0.5;
  const hiZ = innerZ * 0.5;
  const hiX = innerX * 0.5;

  // East (+X) & West (-X) trapezoidal concave skirt slopes
  for (const signX of [1, -1]) {
    const evalSkirtX = (u, v) => {
      const s = (u - 0.5) * 2;
      const zSpan = hoZ * (1 - v) + hiZ * v;
      const flareZ = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
      const flareX = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * signX;
      const z = s * zSpan + flareZ;
      const x = signX * (hoX * (1 - v) + hiX * v) + flareX;
      const y = riseH * Math.pow(v, 1.25) + (1 - v) * Math.pow(Math.abs(s), 3.0) * cornerLift;
      return [x, y, z];
    };
    const geo = buildConcaveRoofSurface(THREE, evalSkirtX, 24, 10);
    if (signX < 0) {
      const idx = geo.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        const tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      geo.computeVertexNormals();
    }
    const mesh = new THREE.Mesh(geo, tileMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isRoof = true;
    group.add(mesh);
    addSlopeTileRibs(THREE, group, tileMat, evalSkirtX, Math.max(18, Math.round(outerZ * 2.0)), 4);

    addEaveTubesAndRafters(
      THREE,
      group,
      materials,
      (t) => {
        const s = (t - 0.5) * 2;
        const z = s * hoZ + Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
        const x = signX * (hoX + Math.pow(Math.abs(s), 2.8) * cornerFlare);
        const y = Math.pow(Math.abs(s), 3.0) * cornerLift;
        return { pos: [x, y, z], rotY: signX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, pitch: 0.28 };
      },
      Math.max(24, Math.round(outerZ * 2.5)),
      1
    );
  }

  // South (+Z) & North (-Z) trapezoidal concave skirt slopes
  for (const signZ of [1, -1]) {
    const evalSkirtZ = (u, v) => {
      const s = (u - 0.5) * 2;
      const xSpan = hoX * (1 - v) + hiX * v;
      const flareX = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
      const flareZ = (1 - v) * Math.pow(Math.abs(s), 2.8) * cornerFlare * signZ;
      const x = s * xSpan + flareX;
      const z = signZ * (hoZ * (1 - v) + hiZ * v) + flareZ;
      const y = riseH * Math.pow(v, 1.25) + (1 - v) * Math.pow(Math.abs(s), 3.0) * cornerLift;
      return [x, y, z];
    };
    const geo = buildConcaveRoofSurface(THREE, evalSkirtZ, 20, 10);
    if (signZ < 0) {
      const idx = geo.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        const tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      geo.computeVertexNormals();
    }
    const mesh = new THREE.Mesh(geo, tileMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isRoof = true;
    group.add(mesh);
    addSlopeTileRibs(THREE, group, tileMat, evalSkirtZ, Math.max(16, Math.round(outerX * 2.0)), 4);

    addEaveTubesAndRafters(
      THREE,
      group,
      materials,
      (t) => {
        const s = (t - 0.5) * 2;
        const x = s * hoX + Math.pow(Math.abs(s), 2.8) * cornerFlare * Math.sign(s);
        const z = signZ * (hoZ + Math.pow(Math.abs(s), 2.8) * cornerFlare);
        const y = Math.pow(Math.abs(s), 3.0) * cornerLift;
        return { pos: [x, y, z], rotY: signZ > 0 ? 0 : Math.PI, pitch: 0.28 };
      },
      Math.max(20, Math.round(outerX * 2.5)),
      1
    );

    // Molded Amber Glazed Collar Ridge (`披檐压脊条`)
    const collarX = new THREE.Mesh(
      new THREE.BoxGeometry(innerX + 0.36, 0.16, 0.20),
      materials.songAmberGlaze
    );
    collarX.position.set(0, riseH + 0.06, signZ * hiZ);
    collarX.userData.isRoofOrnament = true;
    group.add(collarX);

    for (const sx of [-1, 1]) {
      addCornerRidgeAndBeasts(
        THREE,
        group,
        materials,
        [sx * hiX, riseH + 0.04, signZ * hiZ],
        [sx * ((hiX + hoX) * 0.52), riseH * 0.36, signZ * ((hiZ + hoZ) * 0.52)],
        [sx * (hoX + cornerFlare), cornerLift + 0.05, signZ * (hoZ + cornerFlare)],
        beastCount
      );
    }
  }

  for (const sx of [-1, 1]) {
    const collarZ = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.16, innerZ + 0.36),
      materials.songAmberGlaze
    );
    collarZ.position.set(sx * hiX, riseH + 0.06, 0);
    collarZ.userData.isRoofOrnament = true;
    group.add(collarZ);
  }

  return group;
}

// -----------------------------------------------------------------------------
// 3. Song-Dynasty `抱厦龟头屋` Projecting Gable-Front Portico (`十字勾连搭抱厦`)
// -----------------------------------------------------------------------------
export function createSongBaoshaPortico(THREE, materials, opts = {}) {
  const {
    spanZ = 10.6,
    depthX = 5.4,
    colH = 5.6,
    roofRise = 2.85,
    plaqueMat = null,
  } = opts;

  const group = new THREE.Group();
  const halfZ = spanZ * 0.5;
  const eaveSpanZ = spanZ + 2.3;
  const eaveDepthX = depthX + 1.5;

  // Two-Step Carved White Han Marble Sumeru Porch Stylobate (`抱厦双层汉白玉须弥阶基`, grounded into `TIER2_Y`)
  const stepLowerW = depthX * 1.03;
  const stepLowerZ = spanZ * 0.99;
  const porchStepLower = new THREE.Mesh(
    new THREE.BoxGeometry(stepLowerW, 0.30, stepLowerZ),
    materials.whiteHanMarble
  );
  porchStepLower.position.set(stepLowerW * 0.5, -0.39, 0);
  porchStepLower.receiveShadow = true;

  const deckW = depthX * 0.99;
  const deckZ = spanZ * 0.95;
  const porchDeck = new THREE.Mesh(
    new THREE.BoxGeometry(deckW, 0.28, deckZ),
    materials.whiteHanMarble
  );
  porchDeck.position.set(deckW * 0.5, -0.12, 0);
  porchDeck.receiveShadow = true;
  group.add(porchStepLower, porchDeck);

  // Front 3-Step Ceremonial Marble Entrance (`抱厦前出如意踏跺` down to Upper Moon Terrace)
  const stairW = spanZ * 0.32;
  for (let s = 0; s < 3; s++) {
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, stairW + (2 - s) * 0.14),
      materials.whiteHanMarble
    );
    tread.position.set(deckW + 0.10 + s * 0.18, -0.12 - s * 0.14, 0);
    tread.receiveShadow = true;
    group.add(tread);
  }

  // 6 Vermilion Columns + Lotus Bases (`覆盆莲花柱础`) standing flush on `porchDeck` (`top = +0.02`)
  const colPositions = [
    [depthX * 0.84, -halfZ * 0.80],
    [depthX * 0.84, -halfZ * 0.27],
    [depthX * 0.84, halfZ * 0.27],
    [depthX * 0.84, halfZ * 0.80],
    [depthX * 0.36, -halfZ * 0.80],
    [depthX * 0.36, halfZ * 0.80],
  ];
  for (const [cx, cz] of colPositions) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.66), materials.whiteHanMarble);
    plinth.position.set(cx, 0.08, cz);
    const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.22, 12), materials.whiteHanMarble);
    lotusBase.position.set(cx, 0.25, cz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, colH - 0.56, 16), materials.vermilionLacquer);
    col.position.set(cx, 0.36 + (colH - 0.56) * 0.5, cz);
    col.castShadow = true;
    group.add(plinth, lotusBase, col);
  }

  // Carved Openwork Song `雀替 / 绰幕兽` Brackets between Front Columns
  for (const qz of [-halfZ * 0.535, 0, halfZ * 0.535]) {
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.42), materials.imperialGildedGold);
    queti.position.set(depthX * 0.84, colH - 0.72, qz);
    group.add(queti);
  }

  // Polychrome Architraves (`阑额与普拍枋`) + `抱厦斗栱` Frieze
  const frontBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.44, spanZ * 0.84),
    materials.songPolychromeBeam
  );
  frontBeam.position.set(depthX * 0.84, colH - 0.38, 0);
  group.add(frontBeam);

  for (const sz of [-1, 1]) {
    const sideBeam = new THREE.Mesh(
      new THREE.BoxGeometry(depthX * 0.86, 0.40, 0.34),
      materials.songPolychromeBeam
    );
    sideBeam.position.set(depthX * 0.43, colH - 0.38, sz * halfZ * 0.80);
    group.add(sideBeam);

    // Side `美人靠` bench railing grounded flush onto `porchDeck` (`y = 0.02 .. 0.58`)
    const sideBench = new THREE.Mesh(
      new THREE.BoxGeometry(depthX * 0.46, 0.56, 0.26),
      materials.vermilionLacquer
    );
    sideBench.position.set(depthX * 0.60, 0.30, sz * halfZ * 0.80);
    group.add(sideBench);
  }

  // Song `斗栱` under Portico Eave
  const porticoDougong = createSongDougongFrieze(THREE, materials, {
    spanZ: spanZ * 0.84,
    spanX: depthX * 0.80,
    y: colH - 0.14,
    spacing: 1.25,
    jumps: 3,
  });
  porticoDougong.position.x = depthX * 0.48;
  group.add(porticoDougong);

  if (plaqueMat) {
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.08, 3.15), plaqueMat);
    plaque.position.set(depthX * 0.98, colH + 0.42, 0);
    plaque.rotation.z = -0.08;
    plaque.userData.isRoofOrnament = true;
    group.add(plaque);
  }

  const roof = createSongHipGableRoof(THREE, materials, {
    lengthZ: eaveDepthX,
    spanX: eaveSpanZ,
    ridgeLenZ: eaveDepthX * 0.64,
    gableHalfX: spanZ * 0.34,
    gableKneeH: roofRise * 0.56,
    ridgeH: roofRise,
    cornerLift: 0.78,
    cornerFlare: 0.44,
    chiwenScale: 0.76,
  });
  roof.rotation.y = Math.PI * 0.5;
  roof.position.set(eaveDepthX * 0.42, colH + 0.16, 0);
  group.add(roof);

  return group;
}

// -----------------------------------------------------------------------------
// 4. Song `营造法式` Multi-Jump Twin-`下昂` `铺作斗栱` Frieze + 45° Corner Brackets
// -----------------------------------------------------------------------------
export function createSongDougongFrieze(THREE, materials, opts = {}) {
  const {
    spanZ = 23.6,
    spanX = 17.6,
    y = 6.4,
    spacing = 1.22,
    jumps = 3,
  } = opts;

  const group = new THREE.Group();
  const halfZ = spanZ * 0.5;
  const halfX = spanX * 0.5;

  const placements = [];
  const countZ = Math.max(4, Math.round(spanZ / spacing));
  const countX = Math.max(4, Math.round(spanX / spacing));

  for (let i = 0; i <= countZ; i++) {
    const z = -halfZ + (i / countZ) * spanZ;
    placements.push({ x: halfX, z, rotY: Math.PI * 0.5 });
    placements.push({ x: -halfX, z, rotY: -Math.PI * 0.5 });
  }
  for (let j = 1; j < countX; j++) {
    const x = -halfX + (j / countX) * spanX;
    placements.push({ x, z: halfZ, rotY: 0 });
    placements.push({ x, z: -halfZ, rotY: Math.PI });
  }
  // 45-degree Diagonal Corner Bracket Sets (`转角铺作斜栱由昂` at all 4 corners!)
  placements.push(
    { x: halfX, z: halfZ, rotY: Math.PI * 0.25 },
    { x: halfX, z: -halfZ, rotY: Math.PI * 0.75 },
    { x: -halfX, z: halfZ, rotY: -Math.PI * 0.25 },
    { x: -halfX, z: -halfZ, rotY: -Math.PI * 0.75 }
  );

  const n = placements.length;
  const ludouGeo = new THREE.BoxGeometry(0.42, 0.20, 0.42);
  const huagongGeo = new THREE.BoxGeometry(0.17, 0.16, 0.78 + jumps * 0.22);
  // Beveled Song `批竹下昂` beak
  const angGeo = new THREE.BoxGeometry(0.14, 0.14, 1.18 + jumps * 0.26);
  const crossGongGeo = new THREE.BoxGeometry(0.92, 0.15, 0.15);
  const sandouGeo = new THREE.BoxGeometry(0.19, 0.11, 0.19);

  const ludouMesh = new THREE.InstancedMesh(ludouGeo, materials.crimsonTimber, n);
  const huagongMesh = new THREE.InstancedMesh(huagongGeo, materials.vermilionLacquer, n * 3);
  const angMesh = new THREE.InstancedMesh(angGeo, materials.imperialGildedGold, n * 2);
  const crossMesh = new THREE.InstancedMesh(crossGongGeo, materials.songPolychromeBeam, n * 3);
  const sandouMesh = new THREE.InstancedMesh(sandouGeo, materials.vermilionLacquer, n * 6);

  for (const im of [ludouMesh, huagongMesh, angMesh, crossMesh, sandouMesh]) {
    im.userData.isRoofOrnament = true;
  }

  const dummy = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const p = placements[i];
    const nx = Math.sin(p.rotY);
    const nz = Math.cos(p.rotY);
    const tx = Math.cos(p.rotY);
    const tz = -Math.sin(p.rotY);

    dummy.position.set(p.x, y, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.updateMatrix();
    ludouMesh.setMatrixAt(i, dummy.matrix);

    // 3 outward jumps of `华栱` + transverse `泥道栱 / 慢栱 / 令栱` + 6 `散斗` small blocks
    for (let t = 0; t < 3; t++) {
      const out = 0.16 + t * 0.22;
      const py = y + 0.15 + t * 0.17;
      dummy.position.set(p.x + nx * out, py, p.z + nz * out);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.updateMatrix();
      huagongMesh.setMatrixAt(i * 3 + t, dummy.matrix);

      dummy.position.set(p.x + nx * (out + 0.14), py + 0.08, p.z + nz * (out + 0.14));
      dummy.rotation.set(0, p.rotY, 0);
      dummy.updateMatrix();
      crossMesh.setMatrixAt(i * 3 + t, dummy.matrix);

      for (let side = 0; side < 2; side++) {
        const sgn = side === 0 ? -0.38 : 0.38;
        dummy.position.set(
          p.x + nx * (out + 0.14) + tx * sgn,
          py + 0.17,
          p.z + nz * (out + 0.14) + tz * sgn
        );
        dummy.rotation.set(0, p.rotY, 0);
        dummy.updateMatrix();
        sandouMesh.setMatrixAt(i * 6 + t * 2 + side, dummy.matrix);
      }
    }

    // Twin parallel slanted Song `双下昂` (`批竹昂嘴`)
    for (let a = 0; a < 2; a++) {
      const out = 0.38 + a * 0.22;
      dummy.position.set(p.x + nx * out, y + 0.28 + a * 0.16, p.z + nz * out);
      dummy.rotation.set(0.36, p.rotY, 0);
      dummy.updateMatrix();
      angMesh.setMatrixAt(i * 2 + a, dummy.matrix);
    }
  }

  for (const im of [ludouMesh, huagongMesh, angMesh, crossMesh, sandouMesh]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  // Continuous Eave Purlin (`撩檐槫` & `罗汉枋`) tying all bracket tips together
  const purlinOff = 0.72;
  for (const sx of [-(halfX + purlinOff), halfX + purlinOff]) {
    const purlinZ = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, spanZ + purlinOff * 2.2, 8),
      materials.crimsonTimber
    );
    purlinZ.rotation.x = Math.PI * 0.5;
    purlinZ.position.set(sx, y + 0.62, 0);
    purlinZ.userData.isRoofOrnament = true;
    group.add(purlinZ);
  }
  for (const sz of [-(halfZ + purlinOff), halfZ + purlinOff]) {
    const purlinX = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, spanX + purlinOff * 2.2, 8),
      materials.crimsonTimber
    );
    purlinX.rotation.z = Math.PI * 0.5;
    purlinX.position.set(0, y + 0.62, sz);
    purlinX.userData.isRoofOrnament = true;
    group.add(purlinX);
  }

  return group;
}

// -----------------------------------------------------------------------------
// 5. Bay-by-Bay Song `格子门` Hall Core (`分间构筑直棂格子门殿身、门槛与间柱`)
//    Replaces blurry stretched single-box cores with crisp 1:1 bay-mapped doors!
// -----------------------------------------------------------------------------
export function createSongBayWallCore(THREE, materials, opts = {}) {
  const {
    coreZ = 20.0,
    coreX = 14.0,
    baseY = 14.12,
    height = 5.8,
    baysZ = 5,
    baysX = 3,
  } = opts;

  const group = new THREE.Group();
  const hz = coreZ * 0.5;
  const hx = coreX * 0.5;

  // Inner dark structural backing (`殿内暗影核`) inset 0.18m behind the lattice bays (offset +0.04m above baseY -> zero coplanar Z-fight)
  const innerShadowBox = new THREE.Mesh(
    new THREE.BoxGeometry(coreX - 0.36, height - 0.16, coreZ - 0.36),
    materials.darkNanmu
  );
  innerShadowBox.position.set(0, baseY + 0.04 + (height - 0.16) * 0.5, 0);
  group.add(innerShadowBox);

  // Stone Perimeter Threshold Sill (`青石门枕连槛`)
  const sillRing = new THREE.Mesh(
    new THREE.BoxGeometry(coreX + 0.24, 0.24, coreZ + 0.24),
    materials.whiteHanMarble
  );
  sillRing.position.set(0, baseY + 0.12, 0);
  group.add(sillRing);

  const unitPanelGeo = new THREE.PlaneGeometry(1.0, height - 0.42);
  const postGeo = new THREE.BoxGeometry(0.22, height - 0.10, 0.22);

  const panelTransforms = [];
  const postPositions = [];
  const stepZ = coreZ / baysZ;
  const stepX = coreX / baysX;
  const panelY = baseY + 0.24 + (height - 0.42) * 0.5;
  const postY = baseY + (height - 0.10) * 0.5;

  // East & West Bay-by-Bay `格子门` Facades + 3D Mullion Posts (`间柱`) & Waist Rails (`中槛`)
  for (const sx of [-1, 1]) {
    for (let i = 0; i < baysZ; i++) {
      const bz = -hz + (i + 0.5) * stepZ;
      panelTransforms.push({ x: sx * hx, z: bz, rotY: sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: stepZ - 0.20 });
    }
    for (let i = 0; i <= baysZ; i++) {
      postPositions.push([sx * hx, -hz + i * stepZ]);
    }
    for (const ry of [baseY + height * 0.38, baseY + height - 0.22]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, coreZ), materials.crimsonTimber);
      rail.position.set(sx * (hx + 0.02), ry, 0);
      group.add(rail);
    }
  }

  // North & South Bay-by-Bay `格子门` Facades
  for (const sz of [-1, 1]) {
    for (let j = 0; j < baysX; j++) {
      const bx = -hx + (j + 0.5) * stepX;
      panelTransforms.push({ x: bx, z: sz * hz, rotY: sz > 0 ? 0 : Math.PI, w: stepX - 0.20 });
    }
    for (let j = 1; j < baysX; j++) {
      postPositions.push([-hx + j * stepX, sz * hz]);
    }
    for (const ry of [baseY + height * 0.38, baseY + height - 0.22]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(coreX, 0.16, 0.18), materials.crimsonTimber);
      rail.position.set(0, ry, sz * (hz + 0.02));
      group.add(rail);
    }
  }

  const panelInst = new THREE.InstancedMesh(unitPanelGeo, materials.songLatticeDoor, panelTransforms.length);
  const postInst = new THREE.InstancedMesh(postGeo, materials.vermilionLacquer, postPositions.length);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < panelTransforms.length; i++) {
    const pt = panelTransforms[i];
    dummy.position.set(pt.x, panelY, pt.z);
    dummy.rotation.set(0, pt.rotY, 0);
    dummy.scale.set(pt.w, 1, 1);
    dummy.updateMatrix();
    panelInst.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  dummy.rotation.set(0, 0, 0);
  for (let i = 0; i < postPositions.length; i++) {
    dummy.position.set(postPositions[i][0], postY, postPositions[i][1]);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);
  }

  panelInst.instanceMatrix.needsUpdate = true;
  postInst.instanceMatrix.needsUpdate = true;
  panelInst.computeBoundingSphere();
  postInst.computeBoundingSphere();
  group.add(panelInst, postInst);

  return group;
}

// -----------------------------------------------------------------------------
// 6. Authentic Song `《营造法式》` `平坐暗层` Mezzanine, Multi-Jump `平坐铺作斗栱`,
//    Cantilevered `平坐` Floor Platform (top flush at `topY = nextStoryBaseY`!)
//    & 3D Openwork `万字勾片寻杖木栏杆` (eliminates 100% of floating upper columns!)
// -----------------------------------------------------------------------------
export function createSongPingzuoBalcony(THREE, materials, opts = {}) {
  const {
    outerZ = 23.2,
    outerX = 17.4,
    coreZ = 19.6,
    coreX = 13.6,
    bottomY = 21.95,
    topY = 25.42,
    baysZ = 7,
    baysX = 5,
    railH = 1.12,
  } = opts;

  const group = new THREE.Group();
  const hoZ = outerZ * 0.5;
  const hoX = outerX * 0.5;
  const hcZ = coreZ * 0.5;
  const hcX = coreX * 0.5;
  const totalH = Math.max(2.2, topY - bottomY);
  const mezzH = totalH - 0.44;

  // 1. Recessed `暗层` Structural Core (`平坐暗层殿身`: `bottomY .. topY - 0.44`, tucked cleanly inside lower `腰檐` collar!)
  const mezzCore = new THREE.Mesh(
    new THREE.BoxGeometry(coreX - 0.24, mezzH, coreZ - 0.24),
    materials.darkNanmu
  );
  mezzCore.position.set(0, bottomY + mezzH * 0.5, 0);
  mezzCore.castShadow = true;
  mezzCore.receiveShadow = true;
  group.add(mezzCore);

  // Lower Collar Sill (`暗层压脊承重台槛`, wider than all `蜀柱础` corners & tucked into lower `腰檐` collar!)
  const botSill = new THREE.Mesh(
    new THREE.BoxGeometry(coreX + 0.64, 0.28, coreZ + 0.64),
    materials.crimsonTimber
  );
  botSill.position.set(0, bottomY + 0.14, 0);

  const waistBandH = mezzH * 0.34;
  const waistDado = new THREE.Mesh(
    new THREE.BoxGeometry(coreX + 0.06, waistBandH, coreZ + 0.06),
    materials.songPolychromeBeam
  );
  waistDado.position.set(0, bottomY + 0.28 + waistBandH * 0.5, 0);

  const midRail = new THREE.Mesh(
    new THREE.BoxGeometry(coreX + 0.22, 0.16, coreZ + 0.22),
    materials.crimsonTimber
  );
  midRail.position.set(0, bottomY + 0.28 + waistBandH + 0.08, 0);

  const topArchitrave = new THREE.Mesh(
    new THREE.BoxGeometry(coreX + 0.44, 0.38, coreZ + 0.44),
    materials.songPolychromeBeam
  );
  topArchitrave.position.set(0, topY - 0.68, 0);
  group.add(botSill, waistDado, midRail, topArchitrave);

  // Clerestory `暗层横披直棂窗` panels + Perimeter `暗层童柱 / 蜀柱` short columns
  const winBottom = bottomY + 0.28 + waistBandH + 0.16;
  const winTop = topY - 0.87;
  const winH = Math.max(0.40, winTop - winBottom);
  const winY = winBottom + winH * 0.5;

  const winTransforms = [];
  const shuzhuPositions = [];
  const stepZ = coreZ / baysZ;
  const stepX = coreX / baysX;

  for (const sx of [-1, 1]) {
    for (let i = 0; i < baysZ; i++) {
      const bz = -hcZ + (i + 0.5) * stepZ;
      winTransforms.push({ x: sx * (hcX - 0.02), z: bz, rotY: sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: stepZ - 0.28 });
    }
    for (let i = 0; i <= baysZ; i++) {
      shuzhuPositions.push([sx * hcX, -hcZ + i * stepZ]);
    }
  }
  for (const sz of [-1, 1]) {
    for (let j = 0; j < baysX; j++) {
      const bx = -hcX + (j + 0.5) * stepX;
      winTransforms.push({ x: bx, z: sz * (hcZ - 0.02), rotY: sz > 0 ? 0 : Math.PI, w: stepX - 0.28 });
    }
    for (let j = 1; j < baysX; j++) {
      shuzhuPositions.push([-hcX + j * stepX, sz * hcZ]);
    }
  }

  const dummy = new THREE.Object3D();
  const winGeo = new THREE.PlaneGeometry(1.0, winH);
  const winInst = new THREE.InstancedMesh(winGeo, materials.songLatticeDoor, winTransforms.length);
  for (let i = 0; i < winTransforms.length; i++) {
    const wt = winTransforms[i];
    dummy.position.set(wt.x, winY, wt.z);
    dummy.rotation.set(0, wt.rotY, 0);
    dummy.scale.set(wt.w, 1, 1);
    dummy.updateMatrix();
    winInst.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  dummy.rotation.set(0, 0, 0);

  const shuzhuH = Math.max(0.8, mezzH - 0.62);
  const shuzhuBaseGeo = new THREE.BoxGeometry(0.42, 0.14, 0.42);
  const shuzhuGeo = new THREE.CylinderGeometry(0.17, 0.19, shuzhuH, 12);
  const shuzhuBaseInst = new THREE.InstancedMesh(shuzhuBaseGeo, materials.whiteHanMarble, shuzhuPositions.length);
  const shuzhuInst = new THREE.InstancedMesh(shuzhuGeo, materials.vermilionLacquer, shuzhuPositions.length);
  for (let i = 0; i < shuzhuPositions.length; i++) {
    const [px, pz] = shuzhuPositions[i];
    dummy.position.set(px, bottomY + 0.35, pz);
    dummy.updateMatrix();
    shuzhuBaseInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, bottomY + 0.42 + shuzhuH * 0.5, pz);
    dummy.updateMatrix();
    shuzhuInst.setMatrixAt(i, dummy.matrix);
  }
  for (const im of [winInst, shuzhuBaseInst, shuzhuInst]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  // 2. Multi-Jump Cantilevered Song `平坐铺作斗栱` Frieze corbeling outward from `暗层` to carry `平坐`!
  group.add(
    createSongDougongFrieze(THREE, materials, {
      spanZ: coreZ + 0.36,
      spanX: coreX + 0.36,
      y: topY - 0.86,
      spacing: 1.24,
      jumps: 3,
    })
  );

  // 3. Stepped Corbel Soffit + Full Solid Cantilevered `平坐` Platform (top surface at EXACT `topY`!)
  const corbelStep = new THREE.Mesh(
    new THREE.BoxGeometry(outerX - 0.88, 0.16, outerZ - 0.88),
    materials.crimsonTimber
  );
  corbelStep.position.set(0, topY - 0.24, 0);
  corbelStep.castShadow = true;

  const mainDeck = new THREE.Mesh(
    new THREE.BoxGeometry(outerX, 0.16, outerZ),
    materials.terracePaving
  );
  mainDeck.position.set(0, topY - 0.08, 0);
  mainDeck.castShadow = true;
  mainDeck.receiveShadow = true;
  group.add(corbelStep, mainDeck);

  // Molded Polychrome Balcony Edge Fascia (`平坐雁翅板与挂落枋`, top 0.01m below `topY` -> zero Z-fight)
  for (const sx of [-(hoX + 0.05), hoX + 0.05]) {
    const trimZ = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.22, outerZ + 0.20),
      materials.songPolychromeBeam
    );
    trimZ.position.set(sx, topY - 0.12, 0);
    group.add(trimZ);
  }
  for (const sz of [-(hoZ + 0.05), hoZ + 0.05]) {
    const trimX = new THREE.Mesh(
      new THREE.BoxGeometry(outerX + 0.20, 0.22, 0.10),
      materials.songPolychromeBeam
    );
    trimX.position.set(0, topY - 0.12, sz);
    group.add(trimX);
  }

  // 4. 3D Openwork Song `万字勾片寻杖木栏杆` standing flush on `topY` around the outer perimeter!
  const balusterTransforms = [];

  const addTimberRailSide = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const midX = (x1 + x2) * 0.5;
    const midZ = (z1 + z2) * 0.5;

    const sideGrp = new THREE.Group();
    sideGrp.position.set(midX, topY, midZ);
    sideGrp.rotation.y = ang;

    // `地栿` bottom sill, `盆唇` lower rail, `束腰` upper rail & cylindrical `寻杖` handrail
    const difu = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, len), materials.crimsonTimber);
    difu.position.y = 0.055;
    const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, len), materials.imperialGildedGold);
    lowerRail.position.y = 0.24;
    const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, len), materials.vermilionLacquer);
    upperRail.position.y = railH - 0.18;
    const xunzhang = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, len + 0.28, 10),
      materials.vermilionLacquer
    );
    xunzhang.rotation.x = Math.PI * 0.5;
    xunzhang.position.y = railH;
    sideGrp.add(difu, lowerRail, upperRail, xunzhang);

    const postCount = Math.max(4, Math.round(len / 1.65));
    for (let i = 0; i <= postCount; i++) {
      const pz = -len * 0.5 + (i / postCount) * len;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, railH + 0.18, 0.14), materials.vermilionLacquer);
      post.position.set(0, (railH + 0.18) * 0.5, pz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 6), materials.imperialGildedGold);
      cap.position.set(0, railH + 0.22, pz);
      sideGrp.add(post, cap);

      // Populate 3D openwork `万字勾片` lattice balusters inside each bay
      if (i < postCount) {
        const bayMidZ = pz + (len / postCount) * 0.5;
        for (const subOff of [-0.42, -0.14, 0.14, 0.42]) {
          const worldX = midX + Math.sin(ang) * (bayMidZ + subOff);
          const worldZ = midZ + Math.cos(ang) * (bayMidZ + subOff);
          balusterTransforms.push({ x: worldX, y: topY + railH * 0.52, z: worldZ, rotY: ang, rotX: 0 });
        }
        const wx = midX + Math.sin(ang) * bayMidZ;
        const wz = midZ + Math.cos(ang) * bayMidZ;
        balusterTransforms.push({ x: wx, y: topY + railH * 0.52, z: wz, rotY: ang, rotX: Math.PI * 0.25 });
      }
    }

    group.add(sideGrp);
  };

  const rx = hoX - 0.16;
  const rz = hoZ - 0.16;
  addTimberRailSide(rx, -rz, rx, rz);
  addTimberRailSide(-rx, -rz, -rx, rz);
  addTimberRailSide(-rx, rz, rx, rz);
  addTimberRailSide(-rx, -rz, rx, -rz);

  if (balusterTransforms.length > 0) {
    const barGeo = new THREE.BoxGeometry(0.055, railH - 0.44, 0.055);
    const barInst = new THREE.InstancedMesh(barGeo, materials.imperialGildedGold, balusterTransforms.length);
    for (let i = 0; i < balusterTransforms.length; i++) {
      const bt = balusterTransforms[i];
      dummy.position.set(bt.x, bt.y, bt.z);
      dummy.rotation.set(bt.rotX, bt.rotY, 0);
      dummy.updateMatrix();
      barInst.setMatrixAt(i, dummy.matrix);
    }
    barInst.instanceMatrix.needsUpdate = true;
    barInst.computeBoundingSphere();
    group.add(barInst);
  }

  return group;
}

// -----------------------------------------------------------------------------
// 7. Carved White Han Marble Balustrade Run (`浮雕宝相花汉白玉望柱栏杆`)
//    & Sculpted `螭首` Horned Dragon Waterspouts (`汉白玉螭首散水兽`)
// -----------------------------------------------------------------------------
export function createMarbleBalustradeRun(THREE, materials, x1, z1, x2, z2, y, railH = 1.18) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.4) return new THREE.Group();

  const group = new THREE.Group();
  group.position.set((x1 + x2) * 0.5, y, (z1 + z2) * 0.5);
  group.rotation.y = Math.atan2(dx, dz);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.20, len), materials.whiteHanMarble);
  plinth.position.y = 0.10;
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, len), materials.whiteHanMarble);
  handrail.position.y = railH - 0.08;
  group.add(plinth, handrail);

  const bays = Math.max(1, Math.round(len / 1.95));
  const bayLen = len / bays;
  const postCount = bays + 1;

  const postGeo = new THREE.BoxGeometry(0.24, railH + 0.20, 0.24);
  const collarGeo = new THREE.BoxGeometry(0.28, 0.06, 0.28);
  const neckGeo = new THREE.CylinderGeometry(0.10, 0.14, 0.12, 10);
  const lotusGeo = new THREE.SphereGeometry(0.135, 10, 8);
  lotusGeo.scale(1, 1.32, 1);

  const slabGeo = new THREE.BoxGeometry(0.11, railH - 0.44, bayLen - 0.26);
  const medGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.15, 10);
  medGeo.rotateZ(Math.PI * 0.5);
  const jpGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.16, 8);

  const postInst = new THREE.InstancedMesh(postGeo, materials.whiteHanMarble, postCount);
  const collarInst = new THREE.InstancedMesh(collarGeo, materials.whiteHanMarble, postCount);
  const neckInst = new THREE.InstancedMesh(neckGeo, materials.whiteHanMarble, postCount);
  const lotusInst = new THREE.InstancedMesh(lotusGeo, materials.whiteHanMarble, postCount);
  const slabInst = new THREE.InstancedMesh(slabGeo, materials.whiteHanMarble, bays);
  const medInst = new THREE.InstancedMesh(medGeo, materials.whiteHanMarble, bays);
  const jpInst = new THREE.InstancedMesh(jpGeo, materials.whiteHanMarble, bays);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < postCount; i++) {
    const pz = -len * 0.5 + i * bayLen;
    dummy.position.set(0, (railH + 0.20) * 0.5, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0, railH + 0.22, pz);
    dummy.updateMatrix();
    collarInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0, railH + 0.30, pz);
    dummy.updateMatrix();
    neckInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0, railH + 0.46, pz);
    dummy.updateMatrix();
    lotusInst.setMatrixAt(i, dummy.matrix);

    if (i < bays) {
      const midZ = pz + bayLen * 0.5;
      const midY = 0.20 + (railH - 0.44) * 0.5;
      dummy.position.set(0, midY, midZ);
      dummy.updateMatrix();
      slabInst.setMatrixAt(i, dummy.matrix);
      medInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(0, railH - 0.18, midZ);
      dummy.updateMatrix();
      jpInst.setMatrixAt(i, dummy.matrix);
    }
  }

  for (const im of [postInst, collarInst, neckInst, lotusInst, slabInst, medInst, jpInst]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  return group;
}

export function createChishouWaterspoutArray(THREE, materials, placements) {
  const n = placements.length;
  const group = new THREE.Group();
  if (n === 0) return group;

  const neckGeo = new THREE.BoxGeometry(0.24, 0.20, 0.72);
  const headGeo = new THREE.BoxGeometry(0.28, 0.26, 0.34);
  const hornGeo = new THREE.ConeGeometry(0.07, 0.26, 5);

  const neckInst = new THREE.InstancedMesh(neckGeo, materials.whiteHanMarble, n);
  const headInst = new THREE.InstancedMesh(headGeo, materials.whiteHanMarble, n);
  const hornInst = new THREE.InstancedMesh(hornGeo, materials.whiteHanMarble, n * 2);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const { x, y, z, rotY } = placements[i];
    const nx = Math.sin(rotY);
    const nz = Math.cos(rotY);
    const tx = Math.cos(rotY);
    const tz = -Math.sin(rotY);

    dummy.position.set(x + nx * 0.34, y, z + nz * 0.34);
    dummy.rotation.set(0.08, rotY, 0);
    dummy.updateMatrix();
    neckInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + nx * 0.68, y + 0.04, z + nz * 0.68);
    dummy.rotation.set(0.12, rotY, 0);
    dummy.updateMatrix();
    headInst.setMatrixAt(i, dummy.matrix);

    for (let h = 0; h < 2; h++) {
      const sgn = h === 0 ? -0.09 : 0.09;
      dummy.position.set(
        x + nx * 0.60 + tx * sgn,
        y + 0.20,
        z + nz * 0.60 + tz * sgn
      );
      dummy.rotation.set(-0.55, rotY, 0);
      dummy.updateMatrix();
      hornInst.setMatrixAt(i * 2 + h, dummy.matrix);
    }
  }

  for (const im of [neckInst, headInst, hornInst]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }
  return group;
}

// -----------------------------------------------------------------------------
// 8. 15-Part Sculpted Guardian Stone Lion (`十五件套圆雕汉白玉守门瑞狮`)
// -----------------------------------------------------------------------------
export function createGuardianStoneLion(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const mat = materials.whiteHanMarble;

  const baseA = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.28, 1.52), mat);
  baseA.position.y = 0.14;
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.36, 1.26), mat);
  waist.position.y = 0.46;
  const topPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.46), mat);
  topPlinth.position.y = 0.75;

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.43, 14, 12), mat);
  haunch.scale.set(0.96, 1.16, 1.05);
  haunch.position.set(0, 1.20, -0.18);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.41, 0.74, 14), mat);
  chest.rotation.x = -0.28;
  chest.position.set(0, 1.54, 0.08);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 14, 12), mat);
  head.position.set(0, 2.00, 0.20);

  const mane = new THREE.Mesh(new THREE.SphereGeometry(0.41, 14, 12), mat);
  mane.scale.set(1.08, 0.94, 0.90);
  mane.position.set(0, 1.98, 0.04);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.28), mat);
  snout.position.set(0, 1.92, 0.47);

  const collarBell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), materials.imperialGildedGold);
  collarBell.position.set(0, 1.66, 0.38);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 6), mat);
  earL.position.set(-0.26, 2.24, 0.16);
  earL.rotation.z = 0.35;
  const earR = earL.clone();
  earR.position.x = 0.26;
  earR.rotation.z = -0.35;

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 8), mat);
  legL.position.set(-0.24, 1.20, 0.32);
  const legR = legL.clone();
  legR.position.x = 0.24;

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), materials.imperialGildedGold);
  ball.position.set(0.24, 1.00, 0.44);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.06, -0.52),
    new THREE.Vector3(0, 1.50, -0.66),
    new THREE.Vector3(0, 1.86, -0.44),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.085, 6, false), mat);

  g.add(
    baseA,
    waist,
    topPlinth,
    haunch,
    chest,
    head,
    mane,
    snout,
    collarBell,
    earL,
    earR,
    legL,
    legR,
    ball,
    tail
  );
  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  g.scale.setScalar(scale);
  return g;
}

// -----------------------------------------------------------------------------
// 9. Ceremonial Staircase with 3D Cloud-Dragon Royal Ramp (`三出陛云龙戏珠御路`)
// -----------------------------------------------------------------------------
export function createCeremonialDragonStair(THREE, materials, opts = {}) {
  const {
    riseY = 6.0,
    runX = 8.4,
    totalWidthZ = 9.2,
    rampWidthZ = 2.6,
    steps = 22,
  } = opts;

  const group = new THREE.Group();
  const sideW = (totalWidthZ - rampWidthZ) * 0.5;
  const slopeAng = Math.atan2(riseY, runX);
  const slopeLen = Math.hypot(riseY, runX);

  for (const sz of [-1, 1]) {
    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(0, 0);
    cheekShape.lineTo(runX, 0);
    cheekShape.lineTo(0, riseY);
    cheekShape.closePath();
    const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: sideW, bevelEnabled: false });
    cheekGeo.translate(0, 0, sz > 0 ? rampWidthZ * 0.5 : -(rampWidthZ * 0.5 + sideW));
    const cheek = new THREE.Mesh(cheekGeo, materials.fortressGranite);
    group.add(cheek);
  }

  const stepGeo = new THREE.BoxGeometry(runX / steps + 0.08, riseY / steps + 0.04, sideW - 0.12);
  const stepsInst = new THREE.InstancedMesh(stepGeo, materials.terracePaving, steps * 2);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const sx = runX * (1 - t);
    const sy = riseY * t;
    for (let side = 0; side < 2; side++) {
      const sz = (side === 0 ? 1 : -1) * (rampWidthZ * 0.5 + sideW * 0.5);
      dummy.position.set(sx, sy, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      stepsInst.setMatrixAt(i * 2 + side, dummy.matrix);
    }
  }
  stepsInst.instanceMatrix.needsUpdate = true;
  stepsInst.computeBoundingSphere();
  group.add(stepsInst);

  // Carved Cloud-Dragon Royal Ramp (`高浮雕云龙戏珠丹陛石`)
  const rampBase = new THREE.Mesh(
    new THREE.BoxGeometry(slopeLen, 0.36, rampWidthZ),
    materials.whiteHanMarble
  );
  rampBase.position.set(runX * 0.5, riseY * 0.5 - 0.08, 0);
  rampBase.rotation.z = -slopeAng;
  group.add(rampBase);

  const rampGroup = new THREE.Group();
  rampGroup.position.set(runX * 0.5, riseY * 0.5, 0);
  rampGroup.rotation.z = -slopeAng;

  // Undulating Dragon Spine + Cloud Swirls (`祥云海水江崖纹`)
  const dragonPts = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const lx = (0.5 - t) * (slopeLen - 1.1);
    const lz = Math.sin(t * Math.PI * 4.0) * (rampWidthZ * 0.30);
    const ly = 0.24 + Math.cos(t * Math.PI * 8.0) * 0.075;
    dragonPts.push(new THREE.Vector3(lx, ly, lz));
  }
  const dragonBody = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dragonPts), 42, 0.16, 8, false),
    materials.whiteHanMarble
  );
  rampGroup.add(dragonBody);

  // Sculpted Dragon Head + Cloud Medallions along Ramp
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), materials.whiteHanMarble);
  dHead.position.set(slopeLen * 0.34, 0.30, 0);
  rampGroup.add(dHead);

  for (let c = -3; c <= 3; c++) {
    const cloud = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 6, 10), materials.whiteHanMarble);
    cloud.rotation.x = Math.PI * 0.5;
    cloud.position.set(c * (slopeLen * 0.12), 0.20, (c % 2 === 0 ? 1 : -1) * (rampWidthZ * 0.28));
    rampGroup.add(cloud);
  }

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), materials.imperialGildedGold);
  pearl.position.set(slopeLen * 0.42, 0.30, 0);
  rampGroup.add(pearl);
  group.add(rampGroup);

  // Sloped Stepped Marble Balustrades + Terminal Scroll Drum Stones (`抱鼓石`)
  for (const zPos of [
    -totalWidthZ * 0.5 + 0.16,
    -rampWidthZ * 0.5 - 0.14,
    rampWidthZ * 0.5 + 0.14,
    totalWidthZ * 0.5 - 0.16,
  ]) {
    const railBeam = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen + 0.3, 0.16, 0.22),
      materials.whiteHanMarble
    );
    railBeam.position.set(runX * 0.5, riseY * 0.5 + 0.92, zPos);
    railBeam.rotation.z = -slopeAng;

    const panelBeam = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen + 0.1, 0.58, 0.10),
      materials.whiteHanMarble
    );
    panelBeam.position.set(runX * 0.5, riseY * 0.5 + 0.50, zPos);
    panelBeam.rotation.z = -slopeAng;
    group.add(railBeam, panelBeam);

    // Terminal `抱鼓石` scroll drum at foot of stair
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14), materials.whiteHanMarble);
    drum.rotation.x = Math.PI * 0.5;
    drum.position.set(runX + 0.32, 0.40, zPos);
    group.add(drum);

    for (let p = 0; p <= 5; p++) {
      const pt = p / 5;
      const px = runX * (1 - pt);
      const py = riseY * pt;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.18, 0.24), materials.whiteHanMarble);
      post.position.set(px, py + 0.55, zPos);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 6), materials.whiteHanMarble);
      cap.scale.set(1, 1.28, 1);
      cap.position.set(px, py + 1.26, zPos);
      group.add(post, cap);
    }
  }

  return group;
}

// -----------------------------------------------------------------------------
// 10. Octagonal Double-Eave Emerald Pavilion (`八角重檐攒尖压江亭 / 挹翠亭`)
// -----------------------------------------------------------------------------
export function createOctagonalDoubleEavePavilion(THREE, materials, opts = {}) {
  const {
    radius = 4.4,
    colH = 4.4,
    plaqueMat = null,
    plaqueDirRotY = 0,
  } = opts;

  const group = new THREE.Group();

  // Molded 2-step Octagonal Marble Sumeru Plinth (`八角双层须弥座` generously enclosing all 8 column bases, embedded -0.10m at bottom)
  const plinthA = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 1.02, radius + 1.16, 0.44, 8),
    materials.whiteHanMarble
  );
  plinthA.position.y = 0.12;
  plinthA.rotation.y = Math.PI / 8;
  const plinthB = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.74, radius + 0.86, 0.34, 8),
    materials.whiteHanMarble
  );
  plinthB.position.y = 0.51;
  plinthB.rotation.y = Math.PI / 8;
  group.add(plinthA, plinthB);

  // 8 Vermilion Columns + Carved `雀替` + Grounded `鹅颈美人靠` Benches + Song `铺作` Brackets
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(ang) * radius;
    const cz = Math.sin(ang) * radius;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.26, 12), materials.whiteHanMarble);
    base.position.set(cx, 0.81, cz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, colH, 14), materials.vermilionLacquer);
    col.position.set(cx, 0.68 + colH * 0.5, cz);
    col.castShadow = true;
    group.add(base, col);

    const nextAng = ((k + 1) / 8) * Math.PI * 2 + Math.PI / 8;
    const nx = Math.cos(nextAng) * radius;
    const nz = Math.sin(nextAng) * radius;
    const mx = (cx + nx) * 0.5;
    const mz = (cz + nz) * 0.5;
    const chord = Math.hypot(nx - cx, nz - cz);
    const faceRot = Math.atan2(nx - cx, nz - cz);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, chord), materials.songPolychromeBeam);
    beam.position.set(mx, 0.68 + colH - 0.25, mz);
    beam.rotation.y = faceRot;
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, chord * 0.68), materials.imperialGildedGold);
    queti.position.set(mx, 0.68 + colH - 0.52, mz);
    queti.rotation.y = faceRot;
    group.add(beam, queti);

    // 2 Song `斗栱` clusters per octagonal facet
    for (const dt of [-0.25, 0.25]) {
      const dg = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.34), materials.vermilionLacquer);
      dg.position.set(mx * 1.03, 0.68 + colH + 0.08, mz * 1.03);
      dg.rotation.y = faceRot;
      dg.translateZ(dt * chord);
      dg.userData.isRoofOrnament = true;
      group.add(dg);
    }

    if (k >= 1 && k <= 5) {
      const benchApron = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.42, chord - 0.24),
        materials.whiteHanMarble
      );
      benchApron.position.set(mx, 0.89, mz);
      benchApron.rotation.y = faceRot;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, chord - 0.2), materials.crimsonTimber);
      seat.position.set(mx, 1.15, mz);
      seat.rotation.y = faceRot;
      const backrest = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.58, chord - 0.24),
        materials.vermilionLacquer
      );
      backrest.position.set(mx * 1.05, 1.48, mz * 1.05);
      backrest.rotation.y = faceRot;
      backrest.rotation.z = 0.18;
      group.add(benchApron, seat, backrest);
    }
  }

  const buildOctRoofTier = (eaveR, topR, yBase, riseH, lift) => {
    const tierGrp = new THREE.Group();
    tierGrp.position.y = yBase;

    for (let k = 0; k < 8; k++) {
      const a0 = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const a1 = ((k + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const midA = (a0 + a1) * 0.5;

      const evalFacet = (u, v) => {
        const s = (u - 0.5) * 2;
        const rCur = eaveR * (1 - v) + topR * v;
        const p0x = Math.cos(a0) * rCur;
        const p0z = Math.sin(a0) * rCur;
        const p1x = Math.cos(a1) * rCur;
        const p1z = Math.sin(a1) * rCur;
        const flare = (1 - v) * Math.pow(Math.abs(s), 2.6) * 0.36;
        const x = p0x * (1 - u) + p1x * u;
        const z = p0z * (1 - u) + p1z * u;
        const radLen = Math.max(0.001, Math.hypot(x, z));
        const fx = x + (x / radLen) * flare;
        const fz = z + (z / radLen) * flare;
        const y = riseH * Math.pow(v, 1.32) + (1 - v) * Math.pow(Math.abs(s), 2.8) * lift;
        return [fx, y, fz];
      };

      const geo = buildConcaveRoofSurface(THREE, evalFacet, 12, 8);
      const mesh = new THREE.Mesh(geo, materials.songEmeraldTile);
      mesh.castShadow = true;
      mesh.userData.isRoof = true;
      tierGrp.add(mesh);

      addSlopeTileRibs(THREE, tierGrp, materials.songEmeraldTile, evalFacet, 9, 3);

      addEaveTubesAndRafters(
        THREE,
        tierGrp,
        materials,
        (t) => {
          const p = evalFacet(t, 0);
          return { pos: p, rotY: Math.atan2(Math.cos(midA), Math.sin(midA)), pitch: 0.28 };
        },
        10,
        1
      );

      const cTipX = Math.cos(a0) * (eaveR + 0.36);
      const cTipZ = Math.sin(a0) * (eaveR + 0.36);
      addCornerRidgeAndBeasts(
        THREE,
        tierGrp,
        materials,
        [Math.cos(a0) * Math.max(0.15, topR), riseH, Math.sin(a0) * Math.max(0.15, topR)],
        [Math.cos(a0) * ((eaveR + topR) * 0.52), riseH * 0.36, Math.sin(a0) * ((eaveR + topR) * 0.52)],
        [cTipX, lift + 0.04, cTipZ],
        4
      );
    }
    return tierGrp;
  };

  group.add(buildOctRoofTier(radius + 1.65, radius * 0.62, 0.68 + colH, 1.55, 0.58));

  const upperCore = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.66, radius * 0.68, 1.65, 8),
    materials.songPolychromeBeam
  );
  upperCore.position.y = 0.68 + colH + 1.65;
  upperCore.rotation.y = Math.PI / 8;
  upperCore.userData.isRoofOrnament = true;
  group.add(upperCore);

  group.add(buildOctRoofTier(radius + 0.98, 0.06, 0.68 + colH + 2.35, 2.55, 0.64));

  const finial = new THREE.Group();
  finial.userData.isRoofOrnament = true;
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 0.36, 12), materials.imperialGildedGold);
  fBase.position.y = 0.18;
  const fSphere = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), materials.imperialGildedGold);
  fSphere.position.y = 0.64;
  const fTip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.78, 8), materials.imperialGildedGold);
  fTip.position.y = 1.20;
  finial.add(fBase, fSphere, fTip);
  finial.traverse((o) => {
    o.userData.isRoofOrnament = true;
  });
  finial.position.y = 0.68 + colH + 4.88;
  group.add(finial);

  if (plaqueMat) {
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.80, 2.10), plaqueMat);
    const px = Math.cos(plaqueDirRotY) * (radius + 0.26);
    const pz = Math.sin(plaqueDirRotY) * (radius + 0.26);
    plaque.position.set(px, 0.68 + colH + 0.18, pz);
    plaque.rotation.y = -plaqueDirRotY;
    plaque.userData.isRoofOrnament = true;
    group.add(plaque);
  }

  return group;
}

// -----------------------------------------------------------------------------
// 11. Four-Pillar Three-Bay Five-Roof Stone Memorial Archway (`四柱三间五楼冲天石牌坊`)
// -----------------------------------------------------------------------------
export function createFourPillarStonePaifang(THREE, materials, opts = {}) {
  const { plaqueMat = materials.plaquePaifang } = opts;
  const group = new THREE.Group();

  const colZ = [-6.2, -2.5, 2.5, 6.2];
  const colH = [7.8, 10.2, 10.2, 7.8];

  for (let i = 0; i < 4; i++) {
    const z = colZ[i];
    const h = colH[i];
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.58, h + 0.12, 0.58), materials.whiteHanMarble);
    post.position.set(0, h * 0.5 - 0.06, z);
    post.castShadow = true;

    const footPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.32, 0.86), materials.whiteHanMarble);
    footPlinth.position.set(0, 0.10, z);

    // Cloud-dragon collar & finial (`冲天柱云罐蹲兽`)
    const cloudCollar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.76), materials.whiteHanMarble);
    cloudCollar.position.set(0, h - 0.35, z);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), materials.whiteHanMarble);
    cap.scale.set(1, 1.25, 1);
    cap.position.set(0, h + 0.28, z);
    group.add(post, footPlinth, cloudCollar, cap);

    // Front & Back Carved Drum Stones (`圆雕抱鼓石与蹲狮`)
    for (const sx of [-1, 1]) {
      const drumBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.52, 0.46), materials.fortressGranite);
      drumBase.position.set(sx * 0.82, 0.18, z);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.36, 18), materials.whiteHanMarble);
      drum.rotation.x = Math.PI * 0.5;
      drum.position.set(sx * 0.90, 0.76, z);
      const miniLion = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), materials.whiteHanMarble);
      miniLion.position.set(sx * 0.90, 1.42, z);
      group.add(drumBase, drum, miniLion);
    }
  }

  // Carved Stone Lintels (`龙凤花板与大小额枋`) + Stone `斗栱` Supporting Every Roof Tier!
  const mainLintel = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.76, 5.0), materials.whiteHanMarble);
  mainLintel.position.set(0, 5.8, 0);
  const upperLintel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 5.0), materials.whiteHanMarble);
  upperLintel.position.set(0, 7.78, 0);
  const centerBracketPad = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 4.8), materials.whiteHanMarble);
  centerBracketPad.position.set(0, 8.26, 0);
  group.add(mainLintel, upperLintel, centerBracketPad);

  const centerDougong = createSongDougongFrieze(THREE, materials, {
    spanZ: 4.5,
    spanX: 0.72,
    y: 7.98,
    spacing: 1.15,
    jumps: 2,
  });
  group.add(centerDougong);

  for (const sz of [-1, 1]) {
    const sideLintel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 3.7), materials.whiteHanMarble);
    sideLintel.position.set(0, 4.92, sz * 4.35);
    const sideFrieze = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.52, 3.5), materials.whiteHanMarble);
    sideFrieze.position.set(0, 5.48, sz * 4.35);
    group.add(sideLintel, sideFrieze);

    const sideDougong = createSongDougongFrieze(THREE, materials, {
      spanZ: 3.3,
      spanX: 0.66,
      y: 5.22,
      spacing: 1.10,
      jumps: 2,
    });
    sideDougong.position.z = sz * 4.35;
    group.add(sideDougong);

    const sideRoof = createSongHipGableRoof(THREE, materials, {
      lengthZ: 4.5,
      spanX: 2.9,
      ridgeLenZ: 2.6,
      gableHalfX: 0.76,
      gableKneeH: 0.56,
      ridgeH: 1.08,
      cornerLift: 0.40,
      cornerFlare: 0.24,
      chiwenScale: 0.46,
    });
    sideRoof.position.set(0, 5.68, sz * 4.35);
    group.add(sideRoof);
  }

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.16, 3.25), plaqueMat);
  plaque.position.set(0, 6.80, 0);
  group.add(plaque);

  const centerRoof = createSongHipGableRoof(THREE, materials, {
    lengthZ: 6.4,
    spanX: 3.5,
    ridgeLenZ: 3.7,
    gableHalfX: 0.94,
    gableKneeH: 0.74,
    ridgeH: 1.42,
    cornerLift: 0.50,
    cornerFlare: 0.28,
    chiwenScale: 0.58,
  });
  centerRoof.position.set(0, 8.35, 0);
  group.add(centerRoof);

  return group;
}

// -----------------------------------------------------------------------------
// 12. Layered Ink-Wash Jiangnan Xishan Mountain Range (`西山叠翠 · 暮雨苍山远岫`)
//     Smooth bell-ridge summit, elongated Z ridgeline, and submerged river shoreline skirt
// -----------------------------------------------------------------------------
export function createXishanMountainPeak(THREE, materials, opts = {}) {
  const { radius = 42, height = 28, seed = 1.0 } = opts;

  const segRad = 56;
  const segH = 28;
  const vertCount = (segRad + 1) * (segH + 1);
  const pos = new Float32Array(vertCount * 3);
  const col = new Float32Array(vertCount * 3);
  const indices = [];

  const stretchZ = 1.45 + 0.25 * Math.sin(seed * 1.9);
  const saddleShiftZ = Math.cos(seed * 2.1) * radius * 0.16;

  let pPtr = 0;
  let cPtr = 0;
  for (let ih = 0; ih <= segH; ih++) {
    const v = ih / segH;
    // Smooth concave-foot to rounded-crest profile (eliminates sharp artificial cone tip!)
    const bellRise = Math.sin(v * Math.PI * 0.5);
    const y = Math.pow(bellRise, 1.35) * height - 2.4;
    const baseTaper = Math.pow(Math.max(0, 1 - v), 0.68) * (1 - 0.15 * v * v);

    for (let ir = 0; ir <= segRad; ir++) {
      const u = ir / segRad;
      const theta = u * Math.PI * 2;
      const ridgeFlute =
        1.0 +
        0.24 * Math.sin(theta * 3 + seed * 1.7 + v * 1.3) +
        0.15 * Math.cos(theta * 6 - seed * 2.3 + v * 2.1) +
        0.07 * Math.sin(theta * 11 + seed * 3.1);
      const crestUndulation = 1.0 - 0.14 * v * (0.5 + 0.5 * Math.cos(theta * 2 + seed));
      const r = Math.max(0.02, radius * baseTaper * ridgeFlute);

      pos[pPtr++] = Math.cos(theta) * r * 0.86;
      pos[pPtr++] = y * crestUndulation;
      pos[pPtr++] = Math.sin(theta) * r * stretchZ + v * saddleShiftZ;

      const mist = Math.max(0, 1 - v * 1.18);
      col[cPtr++] = 0.17 + 0.10 * mist + 0.04 * v;
      col[cPtr++] = 0.26 + 0.10 * mist + 0.07 * v;
      col[cPtr++] = 0.28 + 0.12 * mist + 0.05 * v;
    }
  }

  const stride = segRad + 1;
  for (let ih = 0; ih < segH; ih++) {
    for (let ir = 0; ir < segRad; ir++) {
      const a = ih * stride + ir;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  return new THREE.Mesh(geo, materials.xishanMountain);
}

// -----------------------------------------------------------------------------
// 13. Poetic Jiangnan Catenary Weeping Willow (`雕花石树池 + 板根弯干 + 四十缕细叶垂柳`)
// -----------------------------------------------------------------------------
export function createWeepingWillowTree(THREE, materials, opts = {}) {
  const { height = 7.8, leanX = -0.75, seed = 1.0 } = opts;

  const root = new THREE.Group();
  const crownSwayGroup = new THREE.Group();

  // Carved Octagonal Stone Tree Pit (`滨江青石古树池`)
  const pitRim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.26, 0.28, 8),
    materials.whiteHanMarble
  );
  pitRim.position.y = 0.14;
  pitRim.rotation.y = Math.PI / 8;
  const pitSoil = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.02, 0.30, 8),
    materials.darkNanmu
  );
  pitSoil.position.y = 0.14;
  pitSoil.rotation.y = Math.PI / 8;
  root.add(pitRim, pitSoil);

  // Gnarled Root Buttresses + Leaning Trunk (`板根苍干`)
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + seed;
    const buttress = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.22, 0.95, 6),
      materials.treeBark
    );
    buttress.position.set(Math.cos(ra) * 0.22, 0.48, Math.sin(ra) * 0.22);
    buttress.rotation.z = Math.cos(ra) * 0.35;
    buttress.rotation.x = -Math.sin(ra) * 0.35;
    root.add(buttress);
  }

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.10, 0),
    new THREE.Vector3(leanX * 0.36, height * 0.28, Math.sin(seed) * 0.20),
    new THREE.Vector3(leanX * 0.76, height * 0.56, Math.cos(seed) * 0.24),
    new THREE.Vector3(leanX, height * 0.74, 0),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 14, 0.29, 10, false),
    materials.treeBark
  );
  trunk.castShadow = true;
  root.add(trunk);

  crownSwayGroup.position.set(leanX, height * 0.72, 0);
  root.add(crownSwayGroup);

  // 8 Gracefully Arching Boughs + 80 Drooping Catenary 5-Strand Willow Curtains (`1:1` UV InstancedMesh)
  const unitRibbonGeo = new THREE.PlaneGeometry(1.0, 1.0, 3, 7);
  const rPos = unitRibbonGeo.attributes.position;
  for (let vi = 0; vi < rPos.count; vi++) {
    const origY = rPos.getY(vi); // +0.5 (top stem) .. -0.5 (bottom tip)
    const dropT = 0.5 - origY;   // 0.0 at top anchor .. 1.0 at bottom tip
    const bowOut = Math.sin(dropT * Math.PI * 0.82) * 0.34;
    rPos.setY(vi, -dropT);
    rPos.setZ(vi, bowOut);
  }
  unitRibbonGeo.computeVertexNormals();
  unitRibbonGeo.computeBoundingSphere();

  const ribbonTransforms = [];
  const boughCount = 8;
  for (let b = 0; b < boughCount; b++) {
    const az = (b / boughCount) * Math.PI * 2 + seed * 0.7;
    const reach = 2.25 + ((b * 13) % 5) * 0.24;
    const bx = Math.cos(az) * reach;
    const bz = Math.sin(az) * reach;

    const boughCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(bx * 0.46, 1.25 + (b % 2) * 0.30, bz * 0.46),
      new THREE.Vector3(bx * 0.86, 0.92, bz * 0.86),
      new THREE.Vector3(bx, 0.18, bz),
    ]);
    const bough = new THREE.Mesh(
      new THREE.TubeGeometry(boughCurve, 10, 0.085, 6, false),
      materials.treeBark
    );
    crownSwayGroup.add(bough);

    for (let f = 0; f < 5; f++) {
      const tBough = 0.34 + (f / 4) * 0.66;
      const anchor = boughCurve.getPoint(tBough);
      const dropLen = 2.55 + ((b + f) % 4) * 0.46;
      const ribbonW = 1.24 + (f % 2) * 0.24;

      for (let cross = 0; cross < 2; cross++) {
        const rotAz = az + cross * (Math.PI * 0.46) + f * 0.28;
        ribbonTransforms.push({ anchor, rotAz, ribbonW, dropLen });
      }
    }
  }

  const ribbonInst = new THREE.InstancedMesh(unitRibbonGeo, materials.willowFrond, ribbonTransforms.length);
  const wDummy = new THREE.Object3D();
  for (let i = 0; i < ribbonTransforms.length; i++) {
    const rt = ribbonTransforms[i];
    wDummy.position.copy(rt.anchor);
    wDummy.rotation.set(0, rt.rotAz, 0);
    wDummy.scale.set(rt.ribbonW, rt.dropLen, 1);
    wDummy.updateMatrix();
    ribbonInst.setMatrixAt(i, wDummy.matrix);
  }
  ribbonInst.instanceMatrix.needsUpdate = true;
  ribbonInst.computeBoundingSphere();
  crownSwayGroup.add(ribbonInst);

  return { group: root, swayTarget: crownSwayGroup };
}

// -----------------------------------------------------------------------------
// 14. Ancient Jiangxi Camphor Tree (`千年香樟`) & Feathered Bamboo Clump (`翠竹丛`)
// -----------------------------------------------------------------------------
export function createCamphorTree(THREE, materials, opts = {}) {
  const { height = 8.6, seed = 1.0 } = opts;
  const root = new THREE.Group();
  const swayGroup = new THREE.Group();

  const pitRim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.20, 0.24, 8),
    materials.fortressGranite
  );
  pitRim.position.y = 0.12;
  root.add(pitRim);

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.05, 0),
    new THREE.Vector3(Math.sin(seed) * 0.24, height * 0.30, Math.cos(seed) * 0.18),
    new THREE.Vector3(0, height * 0.56, 0),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 10, 0.36, 10, false),
    materials.treeBark
  );
  trunk.castShadow = true;
  root.add(trunk);

  swayGroup.position.set(0, height * 0.54, 0);
  root.add(swayGroup);

  const boughCount = 7;
  const sprayPlane = new THREE.PlaneGeometry(2.75, 2.75);
  for (let i = 0; i < boughCount; i++) {
    const az = (i / boughCount) * Math.PI * 2 + seed;
    const r = 2.05 + (i % 2) * 0.48;
    const h = 1.70 + (i % 3) * 0.48;
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(az) * r * 0.55, h * 0.65, Math.sin(az) * r * 0.55),
      new THREE.Vector3(Math.cos(az) * r, h, Math.sin(az) * r),
    ]);
    const bMesh = new THREE.Mesh(
      new THREE.TubeGeometry(bCurve, 8, 0.12, 6, false),
      materials.treeBark
    );
    swayGroup.add(bMesh);

    const tip = bCurve.getPoint(1);
    for (let c = 0; c < 3; c++) {
      const leaf = new THREE.Mesh(sprayPlane, materials.camphorFoliage);
      leaf.position.set(tip.x, tip.y + 0.35, tip.z);
      leaf.rotation.set(0.32 - c * 0.25, az + c * 1.04, (c - 1) * 0.22);
      swayGroup.add(leaf);
    }
  }

  for (let c = 0; c < 4; c++) {
    const topLeaf = new THREE.Mesh(sprayPlane, materials.camphorFoliage);
    topLeaf.position.set(0, 2.75, 0);
    topLeaf.rotation.set(0.28, c * 0.85 + seed, 0.18);
    swayGroup.add(topLeaf);
  }

  return { group: root, swayTarget: swayGroup };
}

export function createBambooClump(THREE, materials, opts = {}) {
  const { culms = 8, height = 5.8, seed = 1.0 } = opts;
  const group = new THREE.Group();
  const leafPlane = new THREE.PlaneGeometry(1.48, 1.48);

  for (let i = 0; i < culms; i++) {
    const az = (i / culms) * Math.PI * 2 + seed;
    const dist = 0.22 + (i % 3) * 0.26;
    const ch = height * (0.78 + ((i * 7) % 5) * 0.08);
    const lean = 0.36 + (i % 3) * 0.18;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(az) * dist * 0.4, -0.1, Math.sin(az) * dist * 0.4),
      new THREE.Vector3(Math.cos(az) * (dist + lean * 0.4), ch * 0.55, Math.sin(az) * (dist + lean * 0.4)),
      new THREE.Vector3(Math.cos(az) * (dist + lean), ch, Math.sin(az) * (dist + lean)),
    ]);
    const culm = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 10, 0.055, 6, false),
      materials.bambooCulm
    );
    group.add(culm);

    // Subtle node rings (`竹节`)
    for (const nt of [0.25, 0.50, 0.75]) {
      const np = curve.getPoint(nt);
      const nodeRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 5, 8), materials.bambooCulm);
      nodeRing.rotation.x = Math.PI * 0.5;
      nodeRing.position.copy(np);
      group.add(nodeRing);
    }

    for (const t of [0.62, 0.82, 0.98]) {
      const pt = curve.getPoint(t);
      for (let s = 0; s < 2; s++) {
        const spray = new THREE.Mesh(leafPlane, materials.bambooFoliage);
        spray.position.copy(pt);
        spray.rotation.set(0.45, az + s * 1.45, 0.25);
        group.add(spray);
      }
    }
  }

  return { group, swayTarget: group };
}

// -----------------------------------------------------------------------------
// 15. Sculpted Song Dragon-Prow Two-Deck Pleasure Boat (`赣江重檐龙首画舫楼船`)
// -----------------------------------------------------------------------------
export function createGanjiangPleasureBoat(THREE, materials, scale = 1.0) {
  const boat = new THREE.Group();

  // Cambered Timber Hull + Gunwale Rubbing Strakes (`起翘木船体与护舷木`)
  const hullGeo = buildConcaveRoofSurface(
    THREE,
    (u, v) => {
      const s = (u - 0.5) * 2;
      const w = (v - 0.5) * 2;
      const beamProfile = Math.cos(s * Math.PI * 0.42);
      const x = w * 2.02 * beamProfile;
      const z = s * 7.1;
      const sheerY = Math.pow(Math.abs(s), 2.4) * 0.88 + Math.pow(Math.abs(w), 2.0) * 0.68 - 0.28;
      return [x, sheerY, z];
    },
    18,
    10
  );
  const hull = new THREE.Mesh(hullGeo, materials.darkNanmu);
  hull.castShadow = true;
  boat.add(hull);

  // Sculpted Gilded Dragon-Head Prow (`鎏金龙头船首`)
  const prowNeck = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.55, 6.4),
    new THREE.Vector3(0, 1.35, 7.25),
    new THREE.Vector3(0, 1.85, 7.65),
  ]);
  const prowTube = new THREE.Mesh(
    new THREE.TubeGeometry(prowNeck, 10, 0.16, 8, false),
    materials.imperialGildedGold
  );
  const prowHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.56), materials.imperialGildedGold);
  prowHead.position.set(0, 1.92, 7.82);
  boat.add(prowTube, prowHead);

  // Main Deck + Openwork Vermilion Deck Railings
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.18, 11.2), materials.warmCedar);
  deck.position.y = 0.44;
  boat.add(deck);

  for (const sx of [-1.62, 1.62]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 10.2), materials.vermilionLacquer);
    topRail.position.set(sx, 0.96, 0);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 10.2), materials.imperialGildedGold);
    midRail.position.set(sx, 0.72, 0);
    boat.add(topRail, midRail);
    for (let p = -4; p <= 4; p++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.09), materials.vermilionLacquer);
      post.position.set(sx, 0.74, p * 1.18);
      boat.add(post);
    }
  }

  // First-Deck Bay-by-Bay Lattice Cabin + Colonnade + Carved `雀替`
  boat.add(
    createSongBayWallCore(THREE, materials, {
      coreZ: 6.4,
      coreX: 2.65,
      baseY: 0.52,
      height: 1.95,
      baysZ: 3,
      baysX: 1,
    })
  );

  for (const sx of [-1.42, 1.42]) {
    for (const sz of [-3.2, -1.1, 1.1, 3.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.95, 10), materials.vermilionLacquer);
      col.position.set(sx, 1.48, sz);
      boat.add(col);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.20, 6.6), materials.songPolychromeBeam);
    beam.position.set(sx, 2.34, 0);
    boat.add(beam);
  }

  const roof1 = createSongSkirtEave(THREE, materials, {
    outerZ: 8.0,
    outerX: 4.0,
    innerZ: 4.5,
    innerX: 2.25,
    riseH: 0.74,
    cornerLift: 0.38,
    cornerFlare: 0.22,
    beastCount: 3,
  });
  roof1.position.y = 2.44;
  boat.add(roof1);

  // Second-Deck Belvedere (`二层望江楼阁`)
  boat.add(
    createSongBayWallCore(THREE, materials, {
      coreZ: 4.2,
      coreX: 2.05,
      baseY: 3.12,
      height: 1.38,
      baysZ: 2,
      baysX: 1,
    })
  );

  const roof2 = createSongHipGableRoof(THREE, materials, {
    lengthZ: 5.6,
    spanX: 3.3,
    ridgeLenZ: 3.2,
    gableHalfX: 0.86,
    gableKneeH: 0.54,
    ridgeH: 1.05,
    cornerLift: 0.40,
    cornerFlare: 0.22,
    chiwenScale: 0.40,
  });
  roof2.position.y = 4.46;
  boat.add(roof2);

  // Stern Steering Sweep (`长橹`), Silk Pennant (`唐宋酒旗`) & Bow/Stern Lanterns
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.4, 6), materials.warmCedar);
  oar.position.set(0.65, 0.65, -7.4);
  oar.rotation.x = 0.95;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.2, 6), materials.vermilionLacquer);
  mast.position.set(0, 1.5, -5.8);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.25), materials.silkBanner);
  banner.position.set(0, 2.05, -6.12);
  banner.rotation.y = Math.PI * 0.5;
  boat.add(oar, mast, banner);

  for (const [lx, lz] of [[-0.92, 5.8], [0.92, 5.8], [-0.85, -5.4], [0.85, -5.4]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.45, 6), materials.vermilionLacquer);
    pole.position.set(lx, 1.35, lz);
    pole.rotation.x = lz > 0 ? 0.25 : -0.25;
    const lantern = createTangSongPalaceLantern(THREE, materials, 0.68);
    lantern.position.set(lx, 1.88, lz + (lz > 0 ? 0.32 : -0.32));
    boat.add(pole, lantern);
  }

  boat.scale.setScalar(scale);
  return boat;
}

// -----------------------------------------------------------------------------
// 16. Tang-Song Palace Lantern, Wild Goose, Bronze Censer, Bronze Crane & Scholar Rock
// -----------------------------------------------------------------------------
export function createTangSongPalaceLantern(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), materials.imperialGildedGold);
  cord.position.y = -0.21;
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 6), materials.vermilionLacquer);
  canopy.position.y = -0.46;
  const goldRim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 6), materials.imperialGildedGold);
  goldRim.position.y = -0.56;
  const silkCore = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.48, 6), materials.lanternGlow);
  silkCore.position.y = -0.80;
  // 6 Vertical Carved Wood Lantern Ribs (`六角宫灯木骨` batched in 1 InstancedMesh)
  const ribGeo = new THREE.BoxGeometry(0.028, 0.50, 0.028);
  const ribInst = new THREE.InstancedMesh(ribGeo, materials.vermilionLacquer, 6);
  const dummy = new THREE.Object3D();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.20, -0.80, Math.sin(a) * 0.20);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    ribInst.setMatrixAt(k, dummy.matrix);
  }
  ribInst.instanceMatrix.needsUpdate = true;
  ribInst.computeBoundingSphere();
  const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.09, 0.15, 6), materials.vermilionLacquer);
  capBot.position.y = -1.08;
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.055, 0.36, 6), materials.silkBanner);
  tassel.position.y = -1.32;
  g.add(cord, canopy, goldRim, silkCore, ribInst, capBot, tassel);
  g.scale.setScalar(scale);
  return g;
}

export function createWildGoose(THREE, materials, scale = 1.0) {
  const bird = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.44, 6, 8), materials.wildGooseFeather);
  body.rotation.x = Math.PI * 0.5;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.36, 6), materials.wildGooseFeather);
  neck.position.set(0, 0.10, 0.34);
  neck.rotation.x = 1.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), materials.wildGooseWingTip);
  head.position.set(0, 0.18, 0.50);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 5), materials.imperialGildedGold);
  beak.rotation.x = Math.PI * 0.5;
  beak.position.set(0, 0.18, 0.60);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.24, 5), materials.wildGooseWingTip);
  tail.rotation.x = -Math.PI * 0.5;
  tail.position.set(0, 0.02, -0.34);
  bird.add(body, neck, head, beak, tail);

  const wings = [];
  for (const sign of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 0.08, 0.04, 0.02);
    const innerWing = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.03, 0.24), materials.wildGooseFeather);
    innerWing.position.set(sign * 0.28, 0, -0.02);
    const outerWing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.16), materials.wildGooseWingTip);
    outerWing.position.set(sign * 0.74, 0.02, -0.08);
    outerWing.rotation.y = sign * -0.22;
    pivot.add(innerWing, outerWing);
    bird.add(pivot);
    wings.push({ pivot, sign });
  }

  bird.scale.setScalar(scale);
  return { mesh: bird, wings };
}

export function createBronzeTripodCenser(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.88, 0.26, 12), materials.whiteHanMarble);
  basePlinth.position.y = 0.13;
  g.add(basePlinth);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.065, 0.88, 8), materials.patinaBronze);
    leg.position.set(Math.cos(a) * 0.42, 0.64, Math.sin(a) * 0.42);
    leg.rotation.z = -Math.cos(a) * 0.14;
    leg.rotation.x = Math.sin(a) * 0.14;
    const lionKnee = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), materials.imperialGildedGold);
    lionKnee.position.set(Math.cos(a) * 0.46, 0.96, Math.sin(a) * 0.46);
    g.add(leg, lionKnee);
  }

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.60, 16, 12), materials.patinaBronze);
  belly.scale.set(1, 0.78, 1);
  belly.position.y = 1.26;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.065, 8, 20), materials.imperialGildedGold);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 1.58;

  for (const sz of [-0.56, 0.56]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.28), materials.patinaBronze);
    ear.position.set(0, 1.82, sz);
    g.add(ear);
  }

  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.54, 14), materials.patinaBronze);
  lid.position.y = 1.90;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), materials.imperialGildedGold);
  finial.position.y = 2.24;

  g.add(belly, rim, lid, finial);
  g.scale.setScalar(scale);
  return g;
}

export function createBronzeImmortalCrane(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 0.24, 10), materials.whiteHanMarble);
  base.position.y = 0.12;
  const tortoise = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 8), materials.patinaBronze);
  tortoise.scale.set(0.9, 0.55, 1.25);
  tortoise.position.y = 0.34;
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 6), materials.patinaBronze);
  legs.position.y = 0.82;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), materials.patinaBronze);
  body.scale.set(0.82, 0.92, 1.45);
  body.position.set(0, 1.24, -0.05);
  body.rotation.x = -0.25;
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.38, 0.16),
    new THREE.Vector3(0, 1.78, 0.24),
    new THREE.Vector3(0, 2.12, 0.12),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.045, 6, false), materials.patinaBronze);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), materials.patinaBronze);
  head.position.set(0, 2.16, 0.15);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), materials.imperialGildedGold);
  crown.position.set(0, 2.22, 0.15);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.28, 5), materials.imperialGildedGold);
  beak.rotation.x = Math.PI * 0.45;
  beak.position.set(0, 2.15, 0.30);

  g.add(base, tortoise, legs, body, neck, head, crown, beak);
  g.scale.setScalar(scale);
  return g;
}

export function createLushanScholarRockery(THREE, materials, seed = 1.0) {
  const g = new THREE.Group();
  const curb = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.48, 0.32, 8),
    materials.whiteHanMarble
  );
  curb.position.y = 0.16;
  curb.rotation.y = Math.PI / 8;
  g.add(curb);

  const rockSpecs = [
    { x: 0, z: 0, r: 0.95, h: 2.65, lean: 0.12 },
    { x: -0.95, z: 0.45, r: 0.72, h: 1.85, lean: -0.18 },
    { x: 0.88, z: -0.38, r: 0.68, h: 1.95, lean: 0.16 },
    { x: 0.25, z: 0.92, r: 0.56, h: 1.25, lean: -0.10 },
    { x: -0.45, z: -0.88, r: 0.62, h: 1.45, lean: 0.14 },
  ];
  rockSpecs.forEach((rs, idx) => {
    const geo = new THREE.DodecahedronGeometry(rs.r, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const flute = 1 + 0.18 * Math.sin(px * 3.5 + seed + idx) * Math.cos(pz * 3.5);
      pos.setXYZ(i, px * flute, py * (rs.h / (rs.r * 1.6)), pz * flute);
    }
    geo.computeVertexNormals();
    const rock = new THREE.Mesh(geo, materials.scholarRock);
    rock.position.set(rs.x, 0.32 + rs.h * 0.38, rs.z);
    rock.rotation.z = rs.lean;
    rock.castShadow = true;
    g.add(rock);
  });

  return g;
}
