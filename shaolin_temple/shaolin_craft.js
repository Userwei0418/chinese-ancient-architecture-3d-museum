/**
 * Dengfeng Shaolin Temple & Pagoda Forest (`河南登封 · 嵩山少林寺与少林塔林 · 中原流派`)
 * High-Craft Architectural & Sculptural Primitives Library (`shaolin_craft.js`)
 *
 * Close-Up Museum Craftsmanship:
 *   - Concave parabolic Zhongyuan Xieshan/Yingshan roofs with 3D `山花菱花格` gables, scrolled `悬鱼惹草`,
 *     multi-part glazed `鸱吻` dragon-fish finials, sculpted `仙人走兽`, double-layer rafters + `瓦当/滴水`,
 *     and suspended bronze eave wind-chime bells (`惊鸟风铃`)
 *   - 5-piece instanced Song-Ming `斗栱` bracket sets + `旋子彩画` frieze + carved 3D `雀替` spandrels
 *   - 3D mullioned `六抹头隔扇门` lattice doors with brass `铺首衔环` knockers & lotus `覆盆柱础`
 *   - Sumeru carved terraces with `海棠池` relief balustrades, `螭首` dragon rainwater spouts & `云龙丹陛石`
 *   - Sculpted `赑屃龟趺` dragon-tortoise steles with twin-dragon `螭首` crowns & 4-pillar `冲天式` archways
 *   - 4 archaeological Pagoda Forest stupa archetypes with brick `倚柱`, `菱角牙子` dentil corbels,
 *     carved `直棂假窗`, arched niches & multi-ring `仰莲宝瓶` finials
 *   - Shaolin glazed-roof Screen Wall (`琉璃照壁`), carved Stone Lanterns (`青石灯笼`), Songshan Boulders,
 *     and Zero-Sphere Golden Autumn Ancient Ginkgo Trees (`千年古银杏`)
 */

import {
  createTaperedLimbGeometry,
  createVolumetricFoliageClusterGeometry,
} from '../shared_assets/botanical_kit.js';

export function setShadowFlags(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

export function emitInstanced(THREE, parent, geo, mat, matrices, { cast = true, receive = true } = {}) {
  if (!matrices || !matrices.length) return null;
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

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// ============================================================================
// 1. ZHONGYUAN CONCAVE PARABOLIC XIESHAN / YINGSHAN ROOF WITH CHIWEN & WIND BELLS
// ============================================================================
function buildRoofSlopeGeo(THREE, { spanX, topSpanX, runZ, dropY, curveSag = 0.24, cornerLift = 0.28, segX = 16, segZ = 9 }) {
  const verts = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const t = iz / segZ;
    const curW = topSpanX + (spanX - topSpanX) * t;
    const baseZ = t * runZ;
    const baseY = -dropY * (t * (1 - curveSag) + t * t * curveSag);

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const nx = u * 2 - 1;
      const x = nx * (curW * 0.5);
      const cornerFactor = Math.pow(Math.abs(nx), 2.5) * Math.pow(t, 1.85);
      const y = baseY + cornerFactor * cornerLift;
      const z = baseZ + cornerFactor * (cornerLift * 0.34);

      verts.push(x, y, z);
      uvs.push(u, 1 - t);
    }
  }

  const stride = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix;
      const b = (iz + 1) * stride + ix;
      const c = (iz + 1) * stride + (ix + 1);
      const d = iz * stride + (ix + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function createZhongyuanXieshanRoof(
  THREE,
  materials,
  {
    width = 16.0,
    depth = 10.0,
    ridgeH = 3.6,
    eaveOut = 1.65,
    xieshan = true,
    doubleEaveUpper = false,
    roofMat = null,
    ridgeMat = null,
    trimMat = null,
    showBeasts = true,
    showRafters = true,
    showWindBells = true,
  } = {}
) {
  const g = new THREE.Group();
  g.name = xieshan ? 'zhongyuan_xieshan_roof' : 'zhongyuan_yingshan_roof';

  const rMat = roofMat || materials.greenTrimRoof;
  const rgMat = ridgeMat || materials.emeraldGlaze;
  const trMat = trimMat || materials.emeraldGlaze;

  const totalW = width + eaveOut * 2;
  const totalD = depth + eaveOut * 2;
  const halfD = totalD * 0.5;
  const ridgeLen = xieshan ? Math.max(2.0, width * 0.62) : totalW * 0.99;
  const cornerLift = xieshan ? Math.min(0.62, ridgeH * 0.17) : 0.06;

  // Front (+Z) & Rear (-Z) curved tile slopes
  const slopeGeo = buildRoofSlopeGeo(THREE, {
    spanX: totalW,
    topSpanX: xieshan ? ridgeLen + (totalW - ridgeLen) * 0.18 : totalW,
    runZ: halfD,
    dropY: ridgeH,
    curveSag: 0.25,
    cornerLift,
    segX: 16,
    segZ: 9,
  });

  const frontSlope = new THREE.Mesh(slopeGeo, rMat);
  frontSlope.position.y = ridgeH;
  g.add(frontSlope);

  const rearSlope = new THREE.Mesh(slopeGeo, rMat);
  rearSlope.position.y = ridgeH;
  rearSlope.rotation.y = Math.PI;
  g.add(rearSlope);

  // Dark painted timber soffit underside + recessed eave fascia (`檐底望板与连檐`)
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(totalW - 0.44, 0.14, totalD - 0.44),
    materials.darkWoodTimber
  );
  soffit.position.y = 0.04;
  g.add(soffit);

  // Side hip aprons & High-Craft 3D Xieshan Gables (`歇山山花板、透雕菱花格、博风板与悬鱼惹草`)
  if (xieshan) {
    const sideSlopeTop = depth * 0.44;
    const sideRunX = (totalW - ridgeLen) * 0.5;
    const sideDropY = ridgeH * 0.56;
    const sideGeo = buildRoofSlopeGeo(THREE, {
      spanX: totalD,
      topSpanX: sideSlopeTop,
      runZ: sideRunX,
      dropY: sideDropY,
      curveSag: 0.20,
      cornerLift: cornerLift * 0.85,
      segX: 10,
      segZ: 6,
    });

    for (const dir of [-1, 1]) {
      const sMesh = new THREE.Mesh(sideGeo, rMat);
      sMesh.position.set(dir * (ridgeLen * 0.5), sideDropY, 0);
      sMesh.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      g.add(sMesh);

      const gableH = ridgeH - sideDropY + 0.18;
      const gableW = sideSlopeTop * 0.94;
      const shape = new THREE.Shape();
      shape.moveTo(-gableW * 0.5, 0);
      shape.lineTo(gableW * 0.5, 0);
      shape.lineTo(0, gableH);
      shape.closePath();

      const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
      gableGeo.center();
      const gableMesh = new THREE.Mesh(gableGeo, materials.crimsonWall);
      gableMesh.position.set(dir * (ridgeLen * 0.5 + 0.04), sideDropY + gableH * 0.46, 0);
      gableMesh.rotation.y = Math.PI * 0.5;
      g.add(gableMesh);

      // Recessed dark-timber gable lattice screen (`山花透雕菱花格`)
      const latticeH = gableH * 0.50;
      const latticeW = gableW * 0.48;
      const gScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.10, latticeH, latticeW),
        materials.darkWoodTimber
      );
      gScreen.position.set(dir * (ridgeLen * 0.5 + 0.13), sideDropY + latticeH * 0.54, 0);
      g.add(gScreen);

      // Horizontal carved timber `山花横枋` + Bargeboards (`博风板`) + Gilt `悬鱼惹草`
      const tieBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.14, gableW * 0.92),
        materials.dougongGreen
      );
      tieBar.position.set(dir * (ridgeLen * 0.5 + 0.14), sideDropY + 0.08, 0);
      g.add(tieBar);

      const slopeLen = Math.hypot(gableW * 0.52, gableH + 0.14);
      const slopeAng = Math.atan2(gableH + 0.14, gableW * 0.52);
      for (const sd of [-1, 1]) {
        const bf = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.24, slopeLen),
          materials.crimsonTimber
        );
        bf.position.set(
          dir * (ridgeLen * 0.5 + 0.16),
          sideDropY + gableH * 0.48,
          sd * (gableW * 0.26)
        );
        bf.rotation.x = sd * slopeAng;
        g.add(bf);

        // White-trimmed glazed bargeboard edge (`博风眉`)
        const brow = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.08, slopeLen * 0.98),
          trMat
        );
        brow.position.set(
          dir * (ridgeLen * 0.5 + 0.17),
          sideDropY + gableH * 0.54,
          sd * (gableW * 0.26)
        );
        brow.rotation.x = sd * slopeAng;
        g.add(brow);
      }

      // Sculpted layered `悬鱼惹草` hanging lotus pendant with twin scrolls
      const xuanYu = new THREE.Group();
      xuanYu.position.set(dir * (ridgeLen * 0.5 + 0.24), ridgeH - 0.36, 0);
      const stem = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.64, 6), materials.dougongGold);
      stem.rotation.x = Math.PI;
      xuanYu.add(stem);
      for (const sd of [-1, 1]) {
        const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 5, 8), materials.dougongGold);
        scroll.rotation.y = Math.PI * 0.5;
        scroll.position.set(0, 0.12, sd * 0.18);
        xuanYu.add(scroll);
      }
      g.add(xuanYu);
    }
  } else {
    // Yingshan brick gable walls (`硬山山墙与墀头`)
    const gableH = ridgeH;
    const shape = new THREE.Shape();
    shape.moveTo(-halfD * 0.96, 0);
    shape.lineTo(halfD * 0.96, 0);
    shape.lineTo(0, gableH);
    shape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: false });
    gableGeo.center();
    for (const dir of [-1, 1]) {
      const gw = new THREE.Mesh(gableGeo, materials.greyBrick);
      gw.position.set(dir * (width * 0.5 + 0.05), gableH * 0.46, 0);
      gw.rotation.y = Math.PI * 0.5;
      g.add(gw);
    }
  }

  // Main Glazed Ridge (`正脊`) + Stepped Ridge Waists (`脊筒花砖`) + Twin Sculpted Dragon-Fish `鸱吻`
  const mainRidgeBase = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeLen + 0.44, 0.20, 0.46),
    trMat
  );
  mainRidgeBase.position.y = ridgeH + 0.06;
  g.add(mainRidgeBase);

  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeLen + 0.32, 0.38, 0.34),
    rgMat
  );
  mainRidge.position.y = ridgeH + 0.28;
  g.add(mainRidge);

  const ridgeCrest = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeLen + 0.14, 0.14, 0.40),
    materials.gildedGold
  );
  ridgeCrest.position.y = ridgeH + 0.50;
  g.add(ridgeCrest);

  if (xieshan || !doubleEaveUpper) {
    for (const dir of [-1, 1]) {
      const chiwen = new THREE.Group();
      // Wide dragon jaw gripping the main ridge (`龙口吞脊`)
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.38), rgMat);
      jaw.position.set(0, 0.22, 0);
      chiwen.add(jaw);
      // Curved upright scaly dragon-fish neck & tail (`曲颈龙尾`)
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.24, 0),
        new THREE.Vector3(dir * 0.12, 0.72, 0),
        new THREE.Vector3(-dir * 0.08, 1.06, 0),
        new THREE.Vector3(-dir * 0.24, 0.90, 0),
      ]);
      chiwen.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.14, 6, false), rgMat));
      // Gilded dorsal sword-hilt (`背剑`) + crest spikes
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 0.08), materials.gildedGold);
      sword.position.set(dir * 0.14, 0.88, 0);
      sword.rotation.z = -dir * 0.28;
      chiwen.add(sword);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.14), materials.gildedGold);
      guard.position.set(dir * 0.10, 0.74, 0);
      chiwen.add(guard);

      chiwen.position.set(dir * (ridgeLen * 0.5 + 0.04), ridgeH + 0.26, 0);
      g.add(chiwen);
    }
  }

  // Sweeping Hip Ridges (`垂脊`) + Sculpted Glazed Beasts (`仙人走兽`) + Bronze Corner Wind Bells (`惊鸟风铃`)
  const beastBodyGeo = new THREE.CylinderGeometry(0.055, 0.095, 0.28, 6);
  const beastHeadGeo = new THREE.DodecahedronGeometry(0.075, 0);
  const beastBodyMats = [];
  const beastHeadMats = [];
  const dummy = new THREE.Object3D();

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p0 = new THREE.Vector3(sx * (ridgeLen * 0.5), ridgeH + 0.14, 0);
      const pMid = new THREE.Vector3(
        sx * ((ridgeLen * 0.5 + totalW * 0.5) * 0.52),
        ridgeH * 0.44,
        sz * (halfD * 0.52)
      );
      const pEnd = new THREE.Vector3(
        sx * (totalW * 0.5 + 0.05),
        cornerLift + 0.08,
        sz * (halfD + 0.05)
      );
      const curve = new THREE.CatmullRomCurve3([p0, pMid, pEnd]);
      const hipGeo = new THREE.TubeGeometry(curve, 12, 0.14, 6, false);
      g.add(new THREE.Mesh(hipGeo, trMat));

      if (showBeasts && xieshan) {
        const count = width > 14 ? 7 : 5;
        for (let b = 0; b < count; b++) {
          const bt = 0.66 + (b / Math.max(1, count - 1)) * 0.29;
          const bp = curve.getPointAt(bt);
          const sc = b === count - 1 ? 1.24 : 0.78 + (b / count) * 0.24;
          const yaw = Math.atan2(sx, sz);

          dummy.position.set(bp.x, bp.y + 0.18 * sc, bp.z);
          dummy.rotation.set(0.18, yaw, 0);
          dummy.scale.set(sc, sc, sc * 1.15);
          dummy.updateMatrix();
          beastBodyMats.push(dummy.matrix.clone());

          dummy.position.set(bp.x + sx * 0.05 * sc, bp.y + 0.34 * sc, bp.z + sz * 0.05 * sc);
          dummy.rotation.set(0, yaw, 0);
          dummy.scale.setScalar(sc);
          dummy.updateMatrix();
          beastHeadMats.push(dummy.matrix.clone());
        }
      }

      // Suspended Ancient Bronze Eave Wind-Chime Bell (`翼角惊鸟风铃`)
      if (showWindBells && xieshan) {
        const bellGrp = new THREE.Group();
        bellGrp.position.set(pEnd.x - sx * 0.12, pEnd.y - 0.12, pEnd.z - sz * 0.12);
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 4), materials.ancientBronze);
        wire.position.y = -0.14;
        bellGrp.add(wire);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.20, 6), materials.ancientBronze);
        bell.position.y = -0.34;
        bellGrp.add(bell);
        const leaf = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), materials.gildedGold);
        leaf.scale.set(1.0, 1.4, 0.25);
        leaf.position.y = -0.52;
        bellGrp.add(leaf);
        g.add(bellGrp);
      }
    }
  }
  if (beastBodyMats.length) {
    emitInstanced(THREE, g, beastBodyGeo, materials.imperialYellowGlaze, beastBodyMats);
    emitInstanced(THREE, g, beastHeadGeo, materials.gildedGold, beastHeadMats);
  }

  // Instanced Double-Layer Rafters (`檐椽与飞椽`), Circular `瓦当` & Triangular `滴水` Eave Tiles
  if (showRafters) {
    const tileStep = 0.48;
    const countX = Math.max(6, Math.floor((totalW - 0.8) / tileStep));
    const rafterGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.66, 6);
    rafterGeo.rotateX(Math.PI * 0.5);
    const flyRafterGeo = new THREE.BoxGeometry(0.06, 0.06, 0.52);
    const tileCapGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.10, 8);
    tileCapGeo.rotateX(Math.PI * 0.5);
    const dripGeo = new THREE.ConeGeometry(0.068, 0.14, 3);
    dripGeo.rotateX(Math.PI);

    const rafterMatrices = [];
    const flyMatrices = [];
    const tileMatrices = [];
    const dripMatrices = [];

    for (const sz of [-1, 1]) {
      for (let i = 0; i <= countX; i++) {
        const u = i / countX;
        const nx = u * 2 - 1;
        const x = nx * (totalW * 0.485);
        const lift = Math.pow(Math.abs(nx), 2.5) * cornerLift;
        const zEdge = sz * (halfD + lift * 0.34);

        // Lower round eave rafters (`圆檐椽`)
        dummy.position.set(x, lift - 0.13, zEdge - sz * 0.34);
        dummy.rotation.set(sz * 0.16, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        rafterMatrices.push(dummy.matrix.clone());

        // Upper square flying rafters (`方飞椽`)
        dummy.position.set(x, lift - 0.04, zEdge - sz * 0.16);
        dummy.rotation.set(sz * 0.22, 0, 0);
        dummy.updateMatrix();
        flyMatrices.push(dummy.matrix.clone());

        // Glazed circular `瓦当` tile cap
        dummy.position.set(x, lift + 0.055, zEdge + sz * 0.03);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        tileMatrices.push(dummy.matrix.clone());

        // Alternating triangular glazed `滴水` drip tile between caps
        if (i < countX) {
          const midX = x + (totalW * 0.97) / (countX * 2);
          dummy.position.set(midX, lift - 0.01, zEdge + sz * 0.04);
          dummy.rotation.set(0, sz > 0 ? 0 : Math.PI, 0);
          dummy.updateMatrix();
          dripMatrices.push(dummy.matrix.clone());
        }
      }
    }
    emitInstanced(THREE, g, rafterGeo, materials.crimsonTimber, rafterMatrices, { cast: false, receive: true });
    emitInstanced(THREE, g, flyRafterGeo, materials.dougongGreen, flyMatrices, { cast: false, receive: true });
    emitInstanced(THREE, g, tileCapGeo, trMat, tileMatrices, { cast: false, receive: true });
    emitInstanced(THREE, g, dripGeo, trMat, dripMatrices, { cast: false, receive: true });
  }

  return setShadowFlags(g);
}

// ============================================================================
// 2. 5-PART SONG-MING DOUGONG BRACKET BAND & XUANZI PAINTED FRIEZE (`五铺作斗栱`)
// ============================================================================
export function createZhongyuanDougongBand(
  THREE,
  materials,
  { width = 16.0, depth = 10.0, y = 4.6, step = 1.55 } = {}
) {
  const g = new THREE.Group();
  g.name = 'zhongyuan_dougong_band';
  g.position.y = y;

  // Polychrome `旋子彩画` painted architrave frieze (`大额枋`) + gilded `平板枋` pad beam
  const frieze = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.18, 0.64, depth + 0.18),
    materials.zhongyuanFrieze
  );
  frieze.position.y = -0.26;
  g.add(frieze);

  const padBeam = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.30, 0.12, depth + 0.30),
    materials.dougongGold
  );
  padBeam.position.y = 0.08;
  g.add(padBeam);

  // Upper eave purlin tie-beam (`撩檐枋`)
  const purlin = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.86, 0.20, depth + 0.86),
    materials.dougongBlue
  );
  purlin.position.y = 0.48;
  g.add(purlin);

  const capGeo = new THREE.BoxGeometry(0.30, 0.15, 0.30); // 坐斗
  const crossGeo = new THREE.BoxGeometry(0.76, 0.14, 0.14); // 正心瓜栱
  const armGeo = new THREE.BoxGeometry(0.16, 0.16, 0.90); // 华栱/翘
  const angGeo = new THREE.BoxGeometry(0.11, 0.12, 1.18); // 双斜昂嘴
  const capMats = [];
  const crossMats = [];
  const armMats = [];
  const angMats = [];
  const dummy = new THREE.Object3D();

  const pushBracket = (x, z, rotY) => {
    dummy.position.set(x, 0.18, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    capMats.push(dummy.matrix.clone());

    dummy.position.set(x, 0.28, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    crossMats.push(dummy.matrix.clone());

    dummy.position.set(x, 0.32, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    armMats.push(dummy.matrix.clone());

    dummy.position.set(x, 0.40, z);
    dummy.rotation.set(0.24, rotY, 0);
    dummy.updateMatrix();
    angMats.push(dummy.matrix.clone());
  };

  const nx = Math.max(3, Math.round(width / step));
  for (let i = 0; i <= nx; i++) {
    const x = -width * 0.5 + (i / nx) * width;
    pushBracket(x, depth * 0.5 + 0.12, 0);
    pushBracket(x, -depth * 0.5 - 0.12, Math.PI);
  }
  const nz = Math.max(2, Math.round(depth / step));
  for (let j = 1; j < nz; j++) {
    const z = -depth * 0.5 + (j / nz) * depth;
    pushBracket(width * 0.5 + 0.12, z, Math.PI * 0.5);
    pushBracket(-width * 0.5 - 0.12, z, -Math.PI * 0.5);
  }

  emitInstanced(THREE, g, capGeo, materials.dougongBlue, capMats);
  emitInstanced(THREE, g, crossGeo, materials.crimsonTimber, crossMats);
  emitInstanced(THREE, g, armGeo, materials.dougongGreen, armMats);
  emitInstanced(THREE, g, angGeo, materials.dougongGold, angMats);

  return setShadowFlags(g);
}

// ============================================================================
// 3. PITCHED SLOPED-TILE RED MONASTERY WALL (`人字坡青瓦红墙`)
// ============================================================================
export function createPitchedMonasteryWall(
  THREE,
  materials,
  { length = 18.0, height = 3.2, thickness = 0.68, roofMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'pitched_monastery_wall';

  const rMat = roofMat || materials.plainGreyRoof;

  const plinthH = 0.68;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(length, plinthH, thickness + 0.16),
    materials.greyBrick
  );
  plinth.position.y = plinthH * 0.5;
  g.add(plinth);

  const plinthCap = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.08, 0.10, thickness + 0.24),
    materials.songshanLimestone
  );
  plinthCap.position.y = plinthH + 0.04;
  g.add(plinthCap);

  const bodyH = Math.max(1.2, height - plinthH);
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(length, bodyH, thickness),
    materials.crimsonWall
  );
  body.position.y = plinthH + bodyH * 0.5;
  g.add(body);

  // Two-stepped brick cornice (`砖雕冰盘檐`)
  const cornice1 = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.14, 0.12, thickness + 0.18),
    materials.greyBrick
  );
  cornice1.position.y = height + 0.04;
  g.add(cornice1);
  const cornice2 = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.22, 0.12, thickness + 0.30),
    materials.greyBrick
  );
  cornice2.position.y = height + 0.16;
  g.add(cornice2);

  const bayCount = Math.max(1, Math.round(length / 5.8));
  const bayLen = length / bayCount;
  for (let i = 0; i <= bayCount; i++) {
    const x = -length * 0.5 + i * bayLen;
    const pil = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, height + 0.14, thickness + 0.14),
      materials.crimsonWall
    );
    pil.position.set(x, (height + 0.14) * 0.5, 0);
    g.add(pil);
  }

  const slopeRun = thickness * 0.5 + 0.38;
  const slopeDrop = 0.44;
  const baySlopeGeo = buildRoofSlopeGeo(THREE, {
    spanX: bayLen + 0.04,
    topSpanX: bayLen + 0.04,
    runZ: slopeRun,
    dropY: slopeDrop,
    curveSag: 0.12,
    cornerLift: 0.0,
    segX: 4,
    segZ: 3,
  });

  for (let b = 0; b < bayCount; b++) {
    const bx = -length * 0.5 + (b + 0.5) * bayLen;
    const fSlope = new THREE.Mesh(baySlopeGeo, rMat);
    fSlope.position.set(bx, height + 0.20 + slopeDrop, 0);
    g.add(fSlope);

    const rSlope = new THREE.Mesh(baySlopeGeo, rMat);
    rSlope.position.set(bx, height + 0.20 + slopeDrop, 0);
    rSlope.rotation.y = Math.PI;
    g.add(rSlope);
  }

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.20, 0.20, 0.22),
    materials.greyTileRidge
  );
  ridge.position.y = height + 0.22 + slopeDrop;
  g.add(ridge);

  return setShadowFlags(g);
}

// ============================================================================
// 4. SUMERU STONE TERRACE WITH RELIEF BALUSTRADES, CHI-SHOU SPOUTS & DANBI STAIRS
// ============================================================================
export function createStoneTerraceWithRailings(
  THREE,
  materials,
  {
    width = 20.0,
    depth = 14.0,
    height = 1.6,
    railings = true,
    frontGap = 4.6,
    rearGap = 0,
    stoneMat = null,
    deckMat = null,
    railMat = null,
    withDragonSpouts = false,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'stone_terrace';

  const sMat = stoneMat || materials.songshanLimestone;
  const dMat = deckMat || materials.courtyardPaving;
  const rMat = railMat || materials.whiteMarble;
  const panelReliefMat = materials.balustradePanel || rMat;

  // Stepped Sumeru Plinth (`须弥座圭角、下枭、束腰、上枭压面石`)
  const footH = Math.min(0.42, height * 0.26);
  const foot = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.64, footH, depth + 0.64),
    sMat
  );
  foot.position.y = footH * 0.5;
  g.add(foot);

  const lowerMolding = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.38, 0.16, depth + 0.38),
    rMat
  );
  lowerMolding.position.y = footH + 0.08;
  g.add(lowerMolding);

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    materials.greyBrick
  );
  core.position.y = height * 0.5;
  g.add(core);

  const upperMolding = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.44, 0.24, depth + 0.44),
    rMat
  );
  upperMolding.position.y = height - 0.10;
  g.add(upperMolding);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.10, 0.08, depth - 0.10),
    dMat
  );
  deck.position.y = height + 0.03;
  g.add(deck);

  // Projecting Carved White-Marble `螭首` Dragon-Head Rainwater Spouts (`排水螭首`)
  if (withDragonSpouts || (railings && width >= 18)) {
    const hx = width * 0.5 + 0.24;
    const hz = depth * 0.5 + 0.24;
    const spoutY = height - 0.08;
    const spouts = [
      [-hx, spoutY, hz, -Math.PI * 0.25],
      [hx, spoutY, hz, Math.PI * 0.25],
      [-hx, spoutY, -hz, -Math.PI * 0.75],
      [hx, spoutY, -hz, Math.PI * 0.75],
      [-hx, spoutY, 0, -Math.PI * 0.5],
      [hx, spoutY, 0, Math.PI * 0.5],
    ];
    for (const [sx, sy, sz, rotY] of spouts) {
      const sp = new THREE.Group();
      sp.position.set(sx, sy, sz);
      sp.rotation.y = rotY;
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.64), rMat);
      neck.position.z = 0.22;
      sp.add(neck);
      const snout = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), rMat);
      snout.scale.set(1.0, 0.85, 1.35);
      snout.position.set(0, 0.02, 0.54);
      sp.add(snout);
      g.add(sp);
    }
  }

  if (railings) {
    const railH = 0.98;
    const postGeo = new THREE.BoxGeometry(0.19, railH + 0.28, 0.19);
    const neckGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.12, 8);
    const finialGeo = new THREE.SphereGeometry(0.115, 8, 6);

    const addRun = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 0.6) return;
      const ang = Math.atan2(x1 - x0, z1 - z0);
      const run = new THREE.Group();
      run.position.set((x0 + x1) * 0.5, height + 0.06, (z0 + z1) * 0.5);
      run.rotation.y = ang;

      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, len), rMat);
      sill.position.y = 0.08;
      run.add(sill);

      // Relief-carved `海棠池栏板` panel
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.10, railH - 0.30, len - 0.12), panelReliefMat);
      slab.position.y = railH * 0.52;
      run.add(slab);

      const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.13, len + 0.04), rMat);
      handrail.position.y = railH;
      run.add(handrail);

      const segs = Math.max(1, Math.round(len / 1.85));
      for (let i = 0; i <= segs; i++) {
        const pz = -len * 0.5 + (i / segs) * len;
        const post = new THREE.Mesh(postGeo, rMat);
        post.position.set(0, (railH + 0.28) * 0.5, pz);
        run.add(post);

        const neck = new THREE.Mesh(neckGeo, rMat);
        neck.position.set(0, railH + 0.29, pz);
        run.add(neck);

        const fin = new THREE.Mesh(finialGeo, rMat);
        fin.scale.set(0.95, 1.38, 0.95);
        fin.position.set(0, railH + 0.42, pz);
        run.add(fin);
      }
      g.add(run);
    };

    const hx = width * 0.5 - 0.16;
    const hz = depth * 0.5 - 0.16;

    if (frontGap > 0.2) {
      addRun(-hx, hz, -frontGap * 0.5, hz);
      addRun(frontGap * 0.5, hz, hx, hz);
    } else {
      addRun(-hx, hz, hx, hz);
    }

    if (rearGap > 0.2) {
      addRun(-hx, -hz, -rearGap * 0.5, -hz);
      addRun(rearGap * 0.5, -hz, hx, -hz);
    } else {
      addRun(-hx, -hz, hx, -hz);
    }

    addRun(-hx, -hz, -hx, hz);
    addRun(hx, -hz, hx, hz);
  }

  return setShadowFlags(g);
}

/**
 * Solid Flush-Anchored Masonry Stone Staircase with Relief-Carved `云龙莲纹丹陛石`
 */
export function createFlushStoneStaircase(
  THREE,
  materials,
  { width = 4.2, height = 1.6, run = 3.2, withDanbi = false, cheekMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'flush_stone_staircase';

  const cMat = cheekMat || materials.whiteMarble;
  const steps = Math.max(4, Math.round(height / 0.17));
  const stepH = height / steps;
  const stepD = run / steps;

  for (let i = 0; i < steps; i++) {
    const curH = height - i * stepH;
    const zCenter = (i + 0.5) * stepD;
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.44, curH, stepD + 0.04),
      materials.songshanLimestone
    );
    tread.position.set(0, curH * 0.5, zCenter);
    g.add(tread);
  }

  // Relief-Carved `云龙莲纹丹陛御路石`
  if (withDanbi && width >= 3.4) {
    const slopeLen = Math.hypot(run, height);
    const slopeAng = Math.atan2(height, run);
    const dMat = materials.danbiRelief || materials.whiteMarble;
    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.34, 0.24, slopeLen),
      [cMat, cMat, dMat, cMat, cMat, cMat]
    );
    ramp.position.set(0, height * 0.5 + 0.06, run * 0.5);
    ramp.rotation.x = slopeAng;
    g.add(ramp);
  }

  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(0, 0);
  cheekShape.lineTo(run + 0.18, 0);
  cheekShape.lineTo(run + 0.18, 0.40);
  cheekShape.lineTo(0, height + 0.42);
  cheekShape.closePath();

  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.28, bevelEnabled: false });
  cheekGeo.rotateY(-Math.PI * 0.5);

  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, cMat);
    cheek.position.set(sx * (width * 0.5 - 0.14) + 0.14, 0, 0);
    g.add(cheek);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.78, 0.30), cMat);
    post.position.set(sx * (width * 0.5 - 0.14), 0.39, run + 0.18);
    g.add(post);

    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), cMat);
    bud.scale.set(0.95, 1.35, 0.95);
    bud.position.set(sx * (width * 0.5 - 0.14), 0.88, run + 0.18);
    g.add(bud);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 5. SHAOXI STREAM TRIPLE-ARCH BLUE-STONE BRIDGE (`少溪三孔青石拱桥`)
// ============================================================================
export function createStoneArchedBridge(
  THREE,
  materials,
  { spanZ = 15.6, widthX = 5.4, deckY = 1.45, waterY = -1.15 } = {}
) {
  const g = new THREE.Group();
  g.name = 'shaoxi_triple_arch_bridge';

  const stoneMat = materials.songshanLimestone;
  const railMat = materials.whiteMarble;
  const panelReliefMat = materials.balustradePanel || railMat;

  const archConfigs = [
    { z: -4.4, r: 1.75 },
    { z: 0.0, r: 2.35 },
    { z: 4.4, r: 1.75 },
  ];

  const halfZ = spanZ * 0.5;
  const baseY = waterY - 0.65;
  const shape = new THREE.Shape();
  shape.moveTo(-halfZ, baseY);

  for (const ac of archConfigs) {
    const springY = waterY + 0.08;
    shape.lineTo(ac.z - ac.r, baseY);
    shape.lineTo(ac.z - ac.r, springY);
    const segs = 14;
    for (let i = 1; i <= segs; i++) {
      const a = Math.PI - (i / segs) * Math.PI;
      shape.lineTo(ac.z + Math.cos(a) * ac.r, springY + Math.sin(a) * ac.r);
    }
    shape.lineTo(ac.z + ac.r, baseY);
  }
  shape.lineTo(halfZ, baseY);
  shape.lineTo(halfZ, deckY - 0.32);
  shape.quadraticCurveTo(0, deckY + 0.54, -halfZ, deckY - 0.32);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: widthX, bevelEnabled: false });
  bodyGeo.translate(0, 0, -widthX * 0.5);
  bodyGeo.rotateY(-Math.PI * 0.5);
  g.add(new THREE.Mesh(bodyGeo, stoneMat));

  // Carved radial voussoir rings & central arch keystones (`拱券石与锁石`)
  for (const ac of archConfigs) {
    const springY = waterY + 0.08;
    const ringGeo = new THREE.TorusGeometry(ac.r + 0.09, 0.15, 6, 18, Math.PI);
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(ringGeo, railMat);
      ring.rotation.y = Math.PI * 0.5;
      ring.position.set(sx * (widthX * 0.5 + 0.03), springY, ac.z);
      g.add(ring);

      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.34), railMat);
      keystone.position.set(sx * (widthX * 0.5 + 0.08), springY + ac.r + 0.10, ac.z);
      g.add(keystone);
    }
  }

  // Cutwater piers (`分水尖桥墩`) + subtle white-water ripple rings around piers
  for (const pz of [-2.35, 2.35]) {
    const pier = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.62, deckY - baseY - 0.4, 6),
      stoneMat
    );
    pier.scale.set(widthX * 0.58, 1, 0.66);
    pier.position.set(0, (deckY + baseY) * 0.5 - 0.2, pz);
    g.add(pier);

    const foam = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.06, 5, 16),
      materials.incenseMist
    );
    foam.rotation.x = Math.PI * 0.5;
    foam.scale.set(widthX * 0.48, 0.85, 1);
    foam.position.set(0, waterY + 0.04, pz);
    g.add(foam);
  }

  const segs = 12;
  const camberY = (z) => {
    const u = z / halfZ;
    return deckY - 0.24 + (1 - u * u) * 0.46;
  };

  for (let i = 0; i < segs; i++) {
    const z0 = -halfZ + (i / segs) * spanZ;
    const z1 = -halfZ + ((i + 1) / segs) * spanZ;
    const zm = (z0 + z1) * 0.5;
    const ym = camberY(zm);
    const dy = camberY(z1) - camberY(z0);
    const dz = z1 - z0;
    const pitch = -Math.atan2(dy, dz);

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(widthX + 0.22, 0.18, Math.hypot(dz, dy) + 0.06),
      materials.axialPaving
    );
    slab.position.set(0, ym + 0.04, zm);
    slab.rotation.x = pitch;
    g.add(slab);

    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.72, Math.hypot(dz, dy) + 0.04),
        panelReliefMat
      );
      rail.position.set(sx * (widthX * 0.5 - 0.12), ym + 0.48, zm);
      rail.rotation.x = pitch;
      g.add(rail);

      const capRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.12, Math.hypot(dz, dy) + 0.06),
        railMat
      );
      capRail.position.set(sx * (widthX * 0.5 - 0.12), ym + 0.88, zm);
      capRail.rotation.x = pitch;
      g.add(capRail);
    }
  }

  for (let i = 0; i <= 6; i++) {
    const z = -halfZ + (i / 6) * spanZ;
    const y = camberY(z);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.20, 0.24), railMat);
      post.position.set(sx * (widthX * 0.5 - 0.12), y + 0.62, z);
      g.add(post);

      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 6), railMat);
      bud.scale.set(0.95, 1.38, 0.95);
      bud.position.set(sx * (widthX * 0.5 - 0.12), y + 1.30, z);
      g.add(bud);
    }
  }

  return setShadowFlags(g);
}

// ============================================================================
// 6. SCULPTED SHAOLIN STELE FOREST MONUMENT (`赑屃龟趺与盘龙螭首古碑`)
// ============================================================================
export function createCarvedStoneStele(
  THREE,
  materials,
  { scale = 1.0, tortoiseBase = true } = {}
) {
  const g = new THREE.Group();
  g.name = 'shaolin_stone_stele';

  const sMat = materials.songshanLimestone;
  const mMat = materials.whiteMarble;

  // Ground stone slab
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 1.88), sMat);
  pad.position.y = 0.11;
  g.add(pad);

  let tabletBaseY = 0.78;
  if (tortoiseBase) {
    // Sculpted `赑屃` Dragon-Tortoise (`龟趺`): domed hexagonal carapace, 4 claws, neck, head & curled tail!
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.68, 0.42, 8), sMat);
    shell.scale.set(1.04, 1.0, 1.36);
    shell.position.y = 0.44;
    g.add(shell);

    const shellTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.18, 8), sMat);
    shellTop.scale.set(1.0, 1.0, 1.30);
    shellTop.position.y = 0.68;
    g.add(shellTop);

    // 4 crouched tortoise legs (`龟足`)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const claw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.30), sMat);
        claw.position.set(sx * 0.48, 0.28, sz * 0.52);
        g.add(claw);
      }
    }

    // Outstretched sculpted dragon-tortoise head & curled tail
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.44, 7), sMat);
    neck.rotation.x = Math.PI * 0.36;
    neck.position.set(0, 0.48, 0.76);
    g.add(neck);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), sMat);
    head.scale.set(1.05, 0.90, 1.28);
    head.position.set(0, 0.60, 0.98);
    g.add(head);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.30, 5), sMat);
    tail.rotation.x = -Math.PI * 0.45;
    tail.position.set(0, 0.32, -0.84);
    g.add(tail);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.18, 0.46), sMat);
    saddle.position.y = 0.74;
    g.add(saddle);
    tabletBaseY = 0.82;
  } else {
    // Multi-stepped Lotus Sumeru Pedestal (`仰覆莲须弥碑座`)
    const ped1 = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 0.72), sMat);
    ped1.position.y = 0.32;
    g.add(ped1);
    const pedWaist = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.56), mMat);
    pedWaist.position.y = 0.55;
    g.add(pedWaist);
    const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 0.66), sMat);
    pedTop.position.y = 0.74;
    g.add(pedTop);
    tabletBaseY = 0.82;
  }

  // Engraved limestone stele tablet (`古碑碑身`)
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.12, 0.24), materials.steleStone);
  tablet.position.y = tabletBaseY + 1.06;
  g.add(tablet);

  // Intertwined Twin-Dragon `盘龙螭首` Crown + Recessed `篆额` Title Cartouche
  const crownArch = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.52, 0.32, 14), sMat);
  crownArch.rotation.x = Math.PI * 0.5;
  crownArch.scale.set(1.04, 1.0, 1.18);
  crownArch.position.y = tabletBaseY + 2.24;
  g.add(crownArch);

  const dragonHalo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.10, 6, 14, Math.PI * 1.15), sMat);
  dragonHalo.position.set(0, tabletBaseY + 2.24, 0);
  dragonHalo.rotation.z = -0.24;
  g.add(dragonHalo);

  const cartouche = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.36), mMat);
  cartouche.position.set(0, tabletBaseY + 2.22, 0);
  g.add(cartouche);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

// ============================================================================
// 7. FOUR-PILLAR ZHONGYUAN STONE ARCHWAY & GLAZED SCREEN WALL (`石牌坊与照壁`)
// ============================================================================
export function createStoneArchway(THREE, materials, { plaqueMat = null } = {}) {
  const g = new THREE.Group();
  g.name = 'shaolin_stone_archway';

  const sMat = materials.songshanLimestone;
  const mMat = materials.whiteMarble;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.36, 2.2), sMat);
  plinth.position.y = 0.18;
  g.add(plinth);

  const xs = [-4.0, -1.75, 1.75, 4.0];
  xs.forEach((px, idx) => {
    const isInner = idx === 1 || idx === 2;
    const h = isInner ? 6.7 : 5.4;

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.44, h, 0.44), mMat);
    pillar.position.set(px, 0.36 + h * 0.5, 0);
    g.add(pillar);

    // Sculpted Drum-Stone Pillar Braces (`抱鼓石`) with spiral stone drum tops
    for (const sz of [-1, 1]) {
      const drumBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.58), sMat);
      drumBase.position.set(px, 0.72, sz * 0.44);
      g.add(drumBase);
      const drumWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 10), mMat);
      drumWheel.rotation.z = Math.PI * 0.5;
      drumWheel.position.set(px, 1.12, sz * 0.44);
      g.add(drumWheel);
    }

    // Cloud-finial `冲天云柱` ornament + seated stone guardian beast on top
    const cloud = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.18), mMat);
    cloud.position.set(px, 0.36 + h - 0.18, 0);
    g.add(cloud);

    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.22, 0.46, 6), mMat);
    finial.position.set(px, 0.36 + h + 0.22, 0);
    g.add(finial);
  });

  const mainBeam1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.40, 0.38), mMat);
  mainBeam1.position.set(0, 4.45, 0);
  g.add(mainBeam1);

  const mainBeam2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.36, 0.36), mMat);
  mainBeam2.position.set(0, 5.78, 0);
  g.add(mainBeam2);

  if (plaqueMat) {
    const plq = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.94, 0.24), [
      mMat,
      mMat,
      mMat,
      mMat,
      plaqueMat,
      plaqueMat,
    ]);
    plq.position.set(0, 5.12, 0);
    g.add(plq);
  }

  const centerRoof = createZhongyuanXieshanRoof(THREE, materials, {
    width: 3.7,
    depth: 1.05,
    ridgeH: 0.96,
    eaveOut: 0.44,
    xieshan: true,
    roofMat: materials.songshanLimestone,
    ridgeMat: materials.whiteMarble,
    trimMat: materials.whiteMarble,
    showBeasts: false,
    showRafters: false,
    showWindBells: false,
  });
  centerRoof.position.set(0, 5.96, 0);
  g.add(centerRoof);

  for (const dir of [-1, 1]) {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.34, 0.34), mMat);
    sideBeam.position.set(dir * 2.88, 4.24, 0);
    g.add(sideBeam);

    const sideRoof = createZhongyuanXieshanRoof(THREE, materials, {
      width: 2.2,
      depth: 0.92,
      ridgeH: 0.74,
      eaveOut: 0.38,
      xieshan: true,
      roofMat: materials.songshanLimestone,
      ridgeMat: materials.whiteMarble,
      trimMat: materials.whiteMarble,
      showBeasts: false,
      showRafters: false,
      showWindBells: false,
    });
    sideRoof.position.set(dir * 2.88, 4.44, 0);
    g.add(sideRoof);
  }

  return setShadowFlags(g);
}

/**
 * Authentic Shaolin Glazed-Roof Crimson Screen Wall (`山门前琉璃瓦歇山照壁`)
 */
export function createShaolinScreenWall(THREE, materials, { width = 9.4, height = 3.6 } = {}) {
  const g = new THREE.Group();
  g.name = 'shaolin_screen_wall';

  // Carved Sumeru limestone plinth
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.42, 1.55), materials.songshanLimestone);
  base1.position.y = 0.21;
  g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.36, 1.25), materials.whiteMarble);
  base2.position.y = 0.60;
  g.add(base2);

  // Main crimson plaster wall body
  const wallH = height - 0.78;
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, 0.86), materials.crimsonWall);
  body.position.y = 0.78 + wallH * 0.5;
  g.add(body);

  // Emerald glazed tile border frame (`绿琉璃壁心框`) on both front & rear faces
  for (const sz of [-1, 1]) {
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.20, 0.10), materials.emeraldGlaze);
    fTop.position.set(0, height - 0.36, sz * 0.45);
    g.add(fTop);
    const fBot = new THREE.Mesh(new THREE.BoxGeometry(width - 1.2, 0.20, 0.10), materials.emeraldGlaze);
    fBot.position.set(0, 1.12, sz * 0.45);
    g.add(fBot);
    for (const sx of [-1, 1]) {
      const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.20, wallH - 0.60, 0.10), materials.emeraldGlaze);
      fSide.position.set(sx * (width * 0.5 - 0.68), 0.78 + wallH * 0.5, sz * 0.45);
      g.add(fSide);
    }

    // Carved stone lotus-dragon centerpiece medallion (`照壁砖雕团花壁心`)
    const centerRelief = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.65, 0.14),
      materials.danbiRelief || materials.whiteMarble
    );
    centerRelief.position.set(0, 0.78 + wallH * 0.5, sz * 0.46);
    g.add(centerRelief);
  }

  // Crowning green-trimmed Xieshan roof over the screen wall
  const roof = createZhongyuanXieshanRoof(THREE, materials, {
    width: width + 0.4,
    depth: 1.2,
    ridgeH: 1.25,
    eaveOut: 0.68,
    xieshan: true,
    roofMat: materials.greenTrimRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
    showBeasts: false,
    showRafters: false,
    showWindBells: true,
  });
  roof.position.y = height + 0.04;
  g.add(roof);

  return setShadowFlags(g);
}

// ============================================================================
// 8. ARCHAEOLOGICAL SHAOLIN PAGODA FOREST MONK STUPA BUILDER (4 ARCHETYPES)
// ============================================================================
export function createMonkStupaPagoda(
  THREE,
  materials,
  {
    style = 'song_hex_mieyan', // 'tang_square' | 'song_hex_mieyan' | 'ming_oct_mieyan' | 'yuan_stupa_bottle'
    tiers = 5,
    scale = 1.0,
    brickVariant = 'warm', // 'warm' | 'grey'
  } = {}
) {
  const g = new THREE.Group();
  g.name = `shaolin_stupa_${style}`;

  const bMat = brickVariant === 'warm' ? materials.stupaWarmBrick : materials.greyBrick;
  const sMat = materials.songshanLimestone;
  const mMat = materials.whiteMarble;
  const winMat = materials.stupaFalseWindow || materials.steleStone;

  if (style === 'yuan_stupa_bottle') {
    // ── YUAN-DYNASTY TIBETAN-ZHONGYUAN INVERTED-BOWL BOTTLE STUPA (`元代覆钵式高僧塔`) ──
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.68, 2.96), sMat);
    base1.position.y = 0.34;
    g.add(base1);

    // Cruciform corner setbacks (`亚字形须弥束腰`)
    const waist = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.80, 2.42), bMat);
    waist.position.y = 1.08;
    g.add(waist);

    const waistCross = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.72, 1.56), sMat);
    waistCross.position.y = 1.06;
    g.add(waistCross);

    const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(1.30, 1.54, 0.44, 16), mMat);
    lotusBase.position.y = 1.68;
    g.add(lotusBase);

    const bowl = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.01, 0),
          new THREE.Vector2(1.10, 0.05),
          new THREE.Vector2(1.30, 0.85),
          new THREE.Vector2(1.34, 1.55),
          new THREE.Vector2(1.14, 2.15),
          new THREE.Vector2(0.68, 2.55),
          new THREE.Vector2(0.44, 2.68),
        ],
        18
      ),
      materials.stupaLimePlaster
    );
    bowl.position.y = 1.84;
    g.add(bowl);

    // Sculpted Arched South Inscription Niche (`眼光门塔铭龛`)
    const nicheFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.06, 0.24), mMat);
    nicheFrame.position.set(0, 2.78, 1.24);
    g.add(nicheFrame);
    const niche = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 0.28), materials.steleStone);
    niche.position.set(0, 2.78, 1.25);
    g.add(niche);

    // Harmika (`须弥方座`) + 11-Ring Spire (`十三天相轮`) + Sun-Moon Canopy (`宝盖刹珠`)
    const harmika = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.46, 1.02), mMat);
    harmika.position.y = 4.68;
    g.add(harmika);

    const spireRings = 10;
    for (let r = 0; r < spireRings; r++) {
      const t = r / (spireRings - 1);
      const rad = 0.48 * (1 - t * 0.64);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.90, rad, 0.15, 14), sMat);
      ring.position.y = 4.98 + r * 0.17;
      g.add(ring);
    }

    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.62, 0.24, 14), materials.gildedGold);
    canopy.position.y = 6.72;
    g.add(canopy);

    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 10, Math.PI), materials.gildedGold);
    crescent.rotation.z = Math.PI;
    crescent.position.y = 7.00;
    g.add(crescent);

    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), materials.gildedGold);
    jewel.scale.set(0.9, 1.38, 0.9);
    jewel.position.y = 7.12;
    g.add(jewel);

    g.scale.setScalar(scale);
    return setShadowFlags(g);
  }

  if (style === 'tang_square') {
    // ── TANG-DYNASTY SQUARE SINGLE-EAVE PAVILION BRICK STUPA (`唐法玩禅师方形砖塔`) ──
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.74, 3.36), sMat);
    plinth.position.y = 0.37;
    g.add(plinth);

    const waist = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.48, 2.82), mMat);
    waist.position.y = 0.96;
    g.add(waist);

    // Tall tapered square Tang brick chamber + 4 corner brick pilasters (`磨砖倚柱`)
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(1.64, 1.84, 3.42, 4), bMat);
    chamber.rotation.y = Math.PI * 0.25;
    chamber.position.y = 2.90;
    g.add(chamber);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.42, 6), sMat);
        pil.position.set(sx * 1.18, 2.90, sz * 1.18);
        g.add(pil);
      }
    }

    // Arched stone south doorway (`券门`) + flanking carved false lattice windows (`砖雕直棂假窗`)
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.56, 0.20), sMat);
    doorFrame.position.set(0, 2.02, 1.24);
    g.add(doorFrame);
    const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 10), sMat);
    doorArch.rotation.x = Math.PI * 0.5;
    doorArch.position.set(0, 2.74, 1.24);
    g.add(doorArch);
    const doorDark = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.22, 0.24), materials.sanctuaryDark);
    doorDark.position.set(0, 1.90, 1.26);
    g.add(doorDark);

    // Carved false brick windows on East/West/North faces
    for (const rotY of [Math.PI * 0.5, -Math.PI * 0.5, Math.PI]) {
      const fWin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.06, 0.14), winMat);
      fWin.position.set(Math.sin(rotY) * 1.24, 2.65, Math.cos(rotY) * 1.24);
      fWin.rotation.y = rotY;
      g.add(fWin);
    }

    // Sawtooth `菱角牙子` dentil brick course + 9-step corbeled Tang brick eaves (`叠涩砖檐`)
    let curY = 4.60;
    const dentil = new THREE.Mesh(new THREE.CylinderGeometry(1.86, 1.72, 0.16, 12), sMat);
    dentil.position.y = curY + 0.08;
    g.add(dentil);
    curY += 0.16;

    const stepSizes = [2.66, 2.98, 3.30, 3.54, 3.16, 2.70, 2.22, 1.70];
    for (let i = 0; i < stepSizes.length; i++) {
      const sz = stepSizes[i];
      const h = i < 4 ? 0.15 : 0.19;
      const layer = new THREE.Mesh(new THREE.BoxGeometry(sz, h, sz), i === 3 ? sMat : bMat);
      layer.position.y = curY + h * 0.5;
      g.add(layer);
      curY += h;
    }

    // Tiered Mountain-Flower Sumeru Finial (`仰莲宝珠刹`)
    const finialBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 1.18), sMat);
    finialBase.position.y = curY + 0.22;
    g.add(finialBase);
    const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.30, 0.36, 10), mMat);
    lotus.position.y = curY + 0.62;
    g.add(lotus);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), materials.ancientBronze);
    pearl.scale.set(0.88, 1.40, 0.88);
    pearl.position.y = curY + 1.02;
    g.add(pearl);

    g.scale.setScalar(scale);
    return setShadowFlags(g);
  }

  // ── SONG/JIN HEXAGONAL OR MING/QING OCTAGONAL MULTI-TIER DENSE-EAVE STUPA (`六角/八角密檐砖塔`) ──
  const sides = style === 'ming_oct_mieyan' ? 8 : 6;
  const baseR = style === 'ming_oct_mieyan' ? 1.58 : 1.50;

  // Multi-stepped Sumeru Lotus Pedestal (`须弥莲花台座`)
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 1.28, baseR * 1.38, 0.54, sides), sMat);
  step1.position.y = 0.27;
  g.add(step1);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 1.06, baseR * 1.10, 0.58, sides), mMat);
  waist.position.y = 0.83;
  g.add(waist);

  const lotusBand = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 1.22, baseR * 1.04, 0.32, sides), sMat);
  lotusBand.position.y = 1.26;
  g.add(lotusBand);

  // First-story chamber with corner brick colonnettes (`转角倚柱`), south inscription stele & alternate false windows
  const firstH = 2.12;
  const firstBody = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 0.96, baseR * 1.02, firstH, sides), bMat);
  firstBody.position.y = 1.42 + firstH * 0.5;
  g.add(firstBody);

  for (let c = 0; c < sides; c++) {
    const a = (c / sides) * Math.PI * 2 + Math.PI / sides;
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, firstH, 6), sMat);
    pil.position.set(Math.sin(a) * baseR * 0.98, 1.42 + firstH * 0.5, Math.cos(a) * baseR * 0.98);
    g.add(pil);

    // South face gets engraved `塔铭` stele; alternate side faces get carved `直棂假窗`!
    const faceA = (c / sides) * Math.PI * 2;
    const apothem = baseR * Math.cos(Math.PI / sides) * 0.98;
    if (c === 0) {
      const tabFrame = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.24, 0.16), sMat);
      tabFrame.position.set(0, 2.42, apothem + 0.04);
      g.add(tabFrame);
      const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.04, 0.20), materials.steleStone);
      tablet.position.set(0, 2.42, apothem + 0.05);
      g.add(tablet);
    } else if (c % 2 === 0) {
      const fw = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.14), winMat);
      fw.position.set(Math.sin(faceA) * (apothem + 0.03), 2.46, Math.cos(faceA) * (apothem + 0.03));
      fw.rotation.y = faceA;
      g.add(fw);
    }
  }

  // Dense Tapering Brick Eaves with `菱角牙子` Corbel Courses & Diagonal Corner Ribs (`翼角脊`)
  let curY = 1.42 + firstH;
  const nTiers = Math.max(3, Math.min(7, tiers));
  for (let t = 0; t < nTiers; t++) {
    const frac = t / Math.max(1, nTiers - 1);
    const rBody = baseR * (0.94 - frac * 0.42);
    const rEave = rBody * 1.38;
    const eaveH = 0.26 - frac * 0.04;

    // Lower sawtooth corbeled bracket ring (`砖砌菱角牙子`)
    const corbel = new THREE.Mesh(
      new THREE.CylinderGeometry(rEave * 0.94, rBody * 1.02, 0.15, sides * 2),
      sMat
    );
    corbel.position.y = curY + 0.075;
    g.add(corbel);

    // Flared sloped polygonal brick eave (`密檐出挑`)
    const eave = new THREE.Mesh(
      new THREE.CylinderGeometry(rBody * 0.90, rEave, eaveH, sides),
      bMat
    );
    eave.position.y = curY + 0.15 + eaveH * 0.5;
    g.add(eave);

    // Thin stone tile drip lip (`青石檐口线`)
    const lip = new THREE.Mesh(
      new THREE.CylinderGeometry(rEave * 1.02, rEave * 1.02, 0.05, sides),
      sMat
    );
    lip.position.y = curY + 0.16;
    g.add(lip);

    curY += 0.15 + eaveH;

    if (t < nTiers - 1) {
      const segH = 0.42 - frac * 0.08;
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rBody * 0.88, rBody * 0.92, segH, sides),
        bMat
      );
      seg.position.y = curY + segH * 0.5;
      g.add(seg);
      curY += segH;
    }
  }

  // Ornate Stone & Bronze Lotus-Gourd Spire (`仰莲覆钵宝瓶塔刹`)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.30, baseR * 0.48, 0.36, sides), sMat);
  cap.position.y = curY + 0.18;
  g.add(cap);

  const lotusPetal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 0.22, 10), mMat);
  lotusPetal.position.y = curY + 0.44;
  g.add(lotusPetal);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.78, 10), materials.ancientBronze);
  spire.position.y = curY + 0.86;
  g.add(spire);

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), materials.gildedGold);
  bead.scale.set(0.9, 1.36, 0.9);
  bead.position.y = curY + 1.32;
  g.add(bead);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

// ============================================================================
// 9. ZERO-SPHERE MONUMENTAL GOLDEN AUTUMN GINKGO TREE (`少林千年古银杏`)
// ============================================================================
export function createGoldenGinkgoTree(
  THREE,
  materials,
  { scale = 1.0, seed = 0 } = {}
) {
  const g = new THREE.Group();
  g.name = 'shaolin_golden_ginkgo';

  const barkMat = materials.ancientCypressBark || materials.treeBark;
  const leafMat = materials.ginkgoFoliage;

  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + seed * 0.7;
    const len = 0.78 + hash2(r + seed, 2.3) * 0.26;
    const geo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(a) * 0.18, 0.86, Math.sin(a) * 0.18),
        new THREE.Vector3(Math.cos(a) * (len * 0.56), 0.26, Math.sin(a) * (len * 0.56)),
        new THREE.Vector3(Math.cos(a) * len, -0.04, Math.sin(a) * len),
      ],
      0.19,
      0.045,
      6,
      6
    );
    g.add(new THREE.Mesh(geo, barkMat));
  }

  const leanX = Math.sin(seed * 1.9) * 0.28;
  const leanZ = Math.cos(seed * 1.4) * 0.22;
  const trunkPts = [
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(leanX * 0.35, 2.1, leanZ * 0.35),
    new THREE.Vector3(leanX * 0.78, 4.4, leanZ * 0.78),
    new THREE.Vector3(leanX, 6.8, leanZ),
  ];
  g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, trunkPts, 0.52, 0.16, 14, 10, 0.22), barkMat));

  const canopy = new THREE.Group();
  canopy.position.set(leanX * 0.78, 3.6, leanZ * 0.78);
  g.add(canopy);

  const clusterGeo = createVolumetricFoliageClusterGeometry(THREE, {
    width: 2.15,
    height: 1.72,
    dome: 0.24,
    flatBias: 0.82,
  });
  const entries = [];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  const pushGold = (x, y, z, s, yaw, pitch, roll, hex) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(pitch, yaw, roll);
    dummy.scale.set(s * 1.08, s * 0.88, s * 1.06);
    dummy.updateMatrix();
    entries.push({ matrix: dummy.matrix.clone(), color: hex });
  };

  const tiers = [
    { y: 0.2, r: 2.85, count: 6, s: 1.08, cIn: 0xd49d28, cOut: 0xf4c442 },
    { y: 1.8, r: 2.55, count: 6, s: 1.04, cIn: 0xe0aa2e, cOut: 0xfad256 },
    { y: 3.3, r: 1.82, count: 5, s: 0.94, cIn: 0xeab636, cOut: 0xffe272 },
    { y: 4.5, r: 0.92, count: 4, s: 0.82, cIn: 0xf4c84a, cOut: 0xfff094 },
  ];

  for (let ti = 0; ti < tiers.length; ti++) {
    const tier = tiers[ti];
    for (let b = 0; b < tier.count; b++) {
      const a = (b / tier.count) * Math.PI * 2 + ti * 0.72 + seed;
      const rad = tier.r * (0.86 + hash2(ti * 11 + b, seed) * 0.26);
      const bx = Math.cos(a) * rad;
      const bz = Math.sin(a) * rad;

      const limbGeo = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(0, tier.y - 0.15, 0),
          new THREE.Vector3(bx * 0.56, tier.y + 0.36, bz * 0.56),
          new THREE.Vector3(bx, tier.y + 0.78, bz),
        ],
        0.16 - ti * 0.025,
        0.04,
        7,
        6
      );
      canopy.add(new THREE.Mesh(limbGeo, barkMat));

      pushGold(bx * 0.62, tier.y + 0.58, bz * 0.62, tier.s * 0.92, a + 0.5, 0.10, 0.08, tier.cIn);
      pushGold(bx, tier.y + 0.86, bz, tier.s, a - 0.3, 0.14, -0.06, tier.cOut);
    }
  }
  pushGold(0, 5.45, 0, 0.96, seed, 0.05, 0, 0xfff29a);

  const im = new THREE.InstancedMesh(clusterGeo, leafMat, entries.length);
  for (let i = 0; i < entries.length; i++) {
    im.setMatrixAt(i, entries[i].matrix);
    col.set(entries[i].color);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.computeBoundingSphere();
  im.castShadow = true;
  im.receiveShadow = true;
  canopy.add(im);

  g.scale.setScalar(scale);
  const swayTargets = [{ node: canopy, mesh: canopy, amp: 0.017, speed: 0.66, phase: seed * 1.4 }];
  g.userData.swayTargets = swayTargets;
  setShadowFlags(g);
  return { group: g, mesh: g, canopy, swayTargets };
}

// ============================================================================
// 10. HALL COLONNADE, 3D LATTICE DOORS, QUETI SPANDRELS & COURTYARD PROPS
// ============================================================================
export function createHallBodyStructure(
  THREE,
  materials,
  {
    width = 16.0,
    depth = 10.0,
    height = 4.6,
    baysX = 5,
    baysZ = 3,
    openFrontColonnade = true,
    doorBays = 3,
    rearSolid = true,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'shaolin_hall_body';

  const colR = width > 15 ? 0.25 : 0.20;
  const colGeo = new THREE.CylinderGeometry(colR * 0.92, colR, height, 10);
  const baseSqGeo = new THREE.BoxGeometry(colR * 3.1, 0.14, colR * 3.1);
  const baseDrumGeo = new THREE.CylinderGeometry(colR * 1.24, colR * 1.56, 0.24, 12);
  const colMats = [];
  const baseSqMats = [];
  const baseDrumMats = [];
  const dummy = new THREE.Object3D();

  const pushCol = (x, z) => {
    dummy.position.set(x, height * 0.5, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    colMats.push(dummy.matrix.clone());

    dummy.position.set(x, 0.07, z);
    dummy.updateMatrix();
    baseSqMats.push(dummy.matrix.clone());

    dummy.position.set(x, 0.24, z);
    dummy.updateMatrix();
    baseDrumMats.push(dummy.matrix.clone());
  };

  for (let ix = 0; ix <= baysX; ix++) {
    const x = -width * 0.5 + (ix / baysX) * width;
    pushCol(x, depth * 0.5);
    pushCol(x, -depth * 0.5);
  }
  for (let iz = 1; iz < baysZ; iz++) {
    const z = -depth * 0.5 + (iz / baysZ) * depth;
    pushCol(-width * 0.5, z);
    pushCol(width * 0.5, z);
  }

  emitInstanced(THREE, g, colGeo, materials.crimsonTimber, colMats);
  emitInstanced(THREE, g, baseSqGeo, materials.songshanLimestone, baseSqMats);
  emitInstanced(THREE, g, baseDrumGeo, materials.whiteMarble, baseDrumMats);

  // Carved 3D `雀替` Spandrel Brackets under front colonnade lintel!
  const bayWCol = width / baysX;
  const quetiGeo = new THREE.BoxGeometry(0.56, 0.34, 0.14);
  const quetiMats = [];
  for (let ix = 0; ix < baysX; ix++) {
    const xL = -width * 0.5 + ix * bayWCol;
    const xR = xL + bayWCol;
    for (const [qx, tilt] of [
      [xL + 0.36, -0.22],
      [xR - 0.36, 0.22],
    ]) {
      dummy.position.set(qx, height - 0.56, depth * 0.5);
      dummy.rotation.set(0, 0, tilt);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      quetiMats.push(dummy.matrix.clone());
    }
  }
  emitInstanced(THREE, g, quetiGeo, materials.dougongGold, quetiMats);

  const wallZ = openFrontColonnade ? depth * 0.5 - 1.22 : depth * 0.5 - 0.18;
  const innerW = width - 0.36;
  const innerD = wallZ + depth * 0.5 - 0.18;

  if (rearSolid) {
    const rearW = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, height - 0.2, 0.42),
      materials.crimsonWall
    );
    rearW.position.set(0, (height - 0.2) * 0.5, -depth * 0.5 + 0.22);
    g.add(rearW);
  }

  for (const sx of [-1, 1]) {
    const sideW = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, height - 0.2, innerD),
      materials.crimsonWall
    );
    sideW.position.set(sx * (width * 0.5 - 0.22), (height - 0.2) * 0.5, (wallZ - depth * 0.5) * 0.5);
    g.add(sideW);

    const dado = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.98, innerD + 0.06),
      materials.greyBrick
    );
    dado.position.set(sx * (width * 0.5 - 0.22), 0.49, (wallZ - depth * 0.5) * 0.5);
    g.add(dado);
  }

  // Front facade: 3D Mullioned `六抹头隔扇门` Lattice Doors + Brass Knockers (`铺首衔环`)
  const bayW = innerW / baysX;
  const startDoor = Math.floor((baysX - doorBays) * 0.5);
  const endDoor = startDoor + doorBays;

  const stileGeo = new THREE.BoxGeometry(0.08, height - 0.92, 0.09);
  const railBarGeo = new THREE.BoxGeometry(bayW - 0.38, 0.08, 0.09);
  const ringGeo = new THREE.TorusGeometry(0.075, 0.018, 6, 10);
  const stileMats = [];
  const railBarMats = [];
  const ringMats = [];

  for (let i = 0; i < baysX; i++) {
    const bx = -innerW * 0.5 + (i + 0.5) * bayW;
    if (i >= startDoor && i < endDoor) {
      // Heavy timber door frame + upper transom header (`亮格横披`)
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(bayW - 0.14, height - 0.44, 0.24),
        materials.crimsonTimber
      );
      frame.position.set(bx, (height - 0.44) * 0.5, wallZ);
      g.add(frame);

      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(bayW - 0.40, height - 0.84, 0.26),
        materials.latticeDoor
      );
      leaf.position.set(bx, (height - 0.84) * 0.5 + 0.12, wallZ + 0.02);
      g.add(leaf);

      // 3D protruding timber door stiles dividing each bay into 4 crisp `隔扇` leaves
      for (const frac of [-0.36, -0.12, 0.12, 0.36]) {
        dummy.position.set(bx + frac * (bayW - 0.4), (height - 0.84) * 0.5 + 0.12, wallZ + 0.15);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        stileMats.push(dummy.matrix.clone());
      }
      // Horizontal `抹头` & transom dividing rails
      for (const hFrac of [0.28, 0.78]) {
        dummy.position.set(bx, height * hFrac, wallZ + 0.15);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        railBarMats.push(dummy.matrix.clone());
      }
      // Twin gilded bronze `铺首衔环` door-ring knockers
      for (const sx of [-1, 1]) {
        dummy.position.set(bx + sx * 0.18, 1.38, wallZ + 0.18);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        ringMats.push(dummy.matrix.clone());
      }
    } else {
      const dado = new THREE.Mesh(new THREE.BoxGeometry(bayW, 1.18, 0.38), materials.greyBrick);
      dado.position.set(bx, 0.59, wallZ);
      g.add(dado);

      const wall = new THREE.Mesh(new THREE.BoxGeometry(bayW, height - 1.38, 0.34), materials.crimsonWall);
      wall.position.set(bx, 1.18 + (height - 1.38) * 0.5, wallZ);
      g.add(wall);

      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(bayW * 0.64, height * 0.46, 0.42),
        materials.crimsonTimber
      );
      winFrame.position.set(bx, height * 0.56, wallZ);
      g.add(winFrame);

      const win = new THREE.Mesh(
        new THREE.BoxGeometry(bayW * 0.54, height * 0.38, 0.45),
        materials.latticeDoor
      );
      win.position.set(bx, height * 0.56, wallZ);
      g.add(win);
    }
  }

  emitInstanced(THREE, g, stileGeo, materials.crimsonTimber, stileMats, { cast: false, receive: true });
  emitInstanced(THREE, g, railBarGeo, materials.crimsonTimber, railBarMats, { cast: false, receive: true });
  emitInstanced(THREE, g, ringGeo, materials.gildedGold, ringMats, { cast: false, receive: false });

  return setShadowFlags(g);
}

export function createShaolinPlaque(THREE, materials, { plaqueMat, width = 2.6, height = 1.12 } = {}) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.26, height + 0.24, 0.18),
    materials.gildedGold
  );
  g.add(frame);

  const innerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.12, height + 0.10, 0.20),
    materials.crimsonTimber
  );
  g.add(innerFrame);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    plaqueMat || materials.plaqueShaolin
  );
  face.position.z = 0.11;
  g.add(face);
  return setShadowFlags(g);
}

/**
 * Sculpted Ming-Qing Guardian Stone Lion (`山门须弥座雕花石狮`)
 */
export function createStoneLion(THREE, materials, { scale = 1.0, withBall = true } = {}) {
  const g = new THREE.Group();
  const sMat = materials.whiteMarble;

  // Two-tier carved Sumeru pedestal
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.30, 1.62), materials.songshanLimestone);
  plinth1.position.y = 0.15;
  g.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.56, 1.42), sMat);
  plinth2.position.y = 0.58;
  g.add(plinth2);
  const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 1.54), sMat);
  plinthCap.position.y = 0.92;
  g.add(plinthCap);

  // Seated muscular haunches + upright proud chest
  const haunch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.62, 10), sMat);
  haunch.position.set(0, 1.24, -0.22);
  g.add(haunch);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.84, 10), sMat);
  chest.rotation.x = 0.22;
  chest.position.set(0, 1.44, 0.14);
  g.add(chest);

  // Sculpted lion head with curling mane collar (`螺髻鬃毛`)
  const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.40, 1), sMat);
  mane.position.set(0, 1.84, 0.26);
  g.add(mane);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.28), sMat);
  snout.position.set(0, 1.76, 0.54);
  g.add(snout);

  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.72, 8), sMat);
    leg.position.set(sx * 0.24, 1.28, 0.38);
    g.add(leg);
  }

  // Carved embroidered stone ball (`戏绣球`) under front paw
  if (withBall) {
    const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), sMat);
    ball.position.set(0.24, 1.14, 0.52);
    g.add(ball);
  }

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

export function createBronzeCenser(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const bMat = materials.ancientBronze;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.02, 0.58, 8), materials.whiteMarble);
  base.position.y = 0.29;
  g.add(base);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.68, 7), bMat);
    leg.position.set(Math.cos(a) * 0.42, 0.86, Math.sin(a) * 0.42);
    g.add(leg);
  }

  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.54, 0.70, 14), bMat);
  belly.position.y = 1.36;
  g.add(belly);

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.045, 6, 16), materials.gildedGold);
  band.rotation.x = Math.PI * 0.5;
  band.position.y = 1.36;
  g.add(band);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.08, 8, 16), bMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 1.70;
  g.add(rim);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 6, 10), bMat);
    ear.position.set(sx * 0.70, 1.84, 0);
    g.add(ear);
  }

  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.44, 8), bMat);
  lid.position.y = 2.04;
  g.add(lid);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), materials.gildedGold);
  finial.position.y = 2.30;
  g.add(finial);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

/**
 * Carved Hexagonal Stone Temple Courtyard Lantern (`禅院青石六角石灯笼`)
 */
export function createStoneTempleLantern(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const sMat = materials.songshanLimestone;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.34, 6), sMat);
  base.position.y = 0.17;
  g.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.08, 6), sMat);
  shaft.position.y = 0.86;
  g.add(shaft);

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.24, 0.20, 6), sMat);
  tray.position.y = 1.48;
  g.add(tray);

  // Warm glowing fire-box (`灯室`) with 6 corner stone mullions
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 6), materials.lanternGlow);
  glow.position.y = 1.78;
  g.add(glow);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 5), sMat);
    post.position.set(Math.cos(a) * 0.26, 1.78, Math.sin(a) * 0.26);
    g.add(post);
  }

  // Flared hexagonal stone canopy & lotus finial (`石灯盖`)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.36, 6), sMat);
  roof.position.y = 2.16;
  g.add(roof);

  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), sMat);
  jewel.scale.set(0.9, 1.35, 0.9);
  jewel.position.y = 2.40;
  g.add(jewel);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

/**
 * Faceted Mount Songshan Quartzite Stream / Hillside Boulder (`嵩山石英岩溪石`)
 */
export function createSongshanBoulder(THREE, materials, { scale = 1.0, seed = 0 } = {}) {
  const geo = new THREE.DodecahedronGeometry(1.0, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = 0.78 + 0.38 * hash2(vx * 3.1 + seed, vz * 4.7 + vy * 2.3);
    pos.setXYZ(i, vx * n * 1.25, vy * n * 0.68, vz * n * 1.08);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, materials.songshanCliff);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createTempleLantern(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 5), materials.gildedGold);
  cord.position.y = -0.22;
  g.add(cord);

  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.12, 6), materials.crimsonTimber);
  capTop.position.y = -0.46;
  g.add(capTop);

  const globe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.52, 6), materials.lanternGlow);
  globe.position.y = -0.78;
  g.add(globe);

  const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.12, 6), materials.crimsonTimber);
  capBot.position.y = -1.08;
  g.add(capBot);

  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.34, 5), materials.crimsonWall);
  tassel.position.y = -1.30;
  g.add(tassel);

  g.scale.setScalar(scale);
  return setShadowFlags(g, { cast: false, receive: false });
}
