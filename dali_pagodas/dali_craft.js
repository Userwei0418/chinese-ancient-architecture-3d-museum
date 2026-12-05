/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * High-Precision Procedural 3D Architectural Craft Library
 *
 * Key Monuments & Regional Typologies:
 *   1. `createQianxunSquarePagoda`: 16-tier Tang-Nanzhao Square Multi-Eave Pagoda (`千寻塔`, 69.13m prototype)
 *      - Two-tier carved Cangshan marble Sumeru pedestal (`双层仰覆莲须弥座`) with perimeter lotus balustrade
 *      - Vaulted East Shakyamuni portal shrine (`东向券门佛龛`) & West奉塔 shrine
 *      - Entasis-curved limewashed brick shaft (`梭形收分空心方塔`)
 *      - 16 stepped corbelled tiers (`叠涩砖檐`) + 16 concave upturned `BufferGeometry` eaves + 64 bronze wind-bells
 *      - 64 recessed arched Buddhist niches (`四面佛龛与透气券窗`)
 *      - 12-part Gilded Bronze Spire (`山花蕉叶 · 覆钵 · 十三天相轮 · 华盖 · 鎏金大鹏金翅鸟塔刹`)
 *   2. `createOctagonalTwinPagoda`: 10-tier Song Octagonal Leaning Twin Pagodas (`南北八角十级密檐双塔`, 42.19m prototype)
 *      - Grounded horizontal two-tier octagonal lotus Sumeru pedestal + authentic `~1.22°` historical lean (`斜塔奇观`)
 *      - 10 concave upturned octagonal `BufferGeometry` eaves + sculpted `斗栱` friezes + gilded three-gourd spire
 *   3. `createNanzhaoHipGableHall`: Grounded single/double-eave Tang-Song `歇山顶` halls (`山门殿`, `雨铜观音殿`, `白族配殿`)
 *      - Concave curved `BufferGeometry` roofs, cylindrical ridge & corner finials, multi-jump `斗栱`, ZERO floating columns
 *   4. `createBaiSanfangScreenWall`: Authentic Dali Bai `"三滴水"` whitewashed stepped screen wall (`金翅鸟三滴水照壁`)
 *   5. `createFourPillarDaliPaifang`, `createOctagonalBellPavilion`, `createYongzhenSteleMonument`,
 *      `createLotusMarbleBridge`, `createYunnanPineTree`, `createDaliCamelliaBush`, `createCangshanSnowPeak`
 */

// ============================================================================
// 1. Concave Curved Square & Octagonal Pagoda Eave Skirts (`凹曲飞翘密檐 BufferGeometry`)
// ============================================================================

export function createConcavePolygonEaveGeo(
  THREE,
  {
    sides = 4,
    innerRadius = 4.0,
    outerRadius = 5.8,
    dropY = 0.62,
    thickness = 0.16,
    cornerLift = 0.34,
    radialSegs = 6,
    sideSubdivs = 6,
    rotationOffset = Math.PI / 4,
  }
) {
  const ringCount = sides * sideSubdivs;
  const positions = [];
  const uvs = [];
  const indices = [];

  // Sample polygon perimeter in polar angles so 4-sided = exact square, 8-sided = exact octagon, with corner upturn!
  const verticesRing = [];
  for (let s = 0; s < sides; s++) {
    const a0 = rotationOffset + (s / sides) * Math.PI * 2;
    const a1 = rotationOffset + ((s + 1) / sides) * Math.PI * 2;
    const x0 = Math.cos(a0);
    const z0 = Math.sin(a0);
    const x1 = Math.cos(a1);
    const z1 = Math.sin(a1);
    for (let k = 0; k < sideSubdivs; k++) {
      const u = k / sideSubdivs;
      const dx = x0 * (1 - u) + x1 * u;
      const dz = z0 * (1 - u) + z1 * u;
      // Corner factor: 1.0 at polygon corners (`u = 0` or `u = 1`), 0.0 at mid-edge (`u = 0.5`)
      const cornerness = Math.pow(Math.abs(u - 0.5) * 2.0, 1.85);
      verticesRing.push({ dx, dz, cornerness, uGlobal: (s + u) / sides });
    }
  }

  // Top & bottom surface rings from t=0 (inner wall) to t=1 (outer drip eave)
  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= radialSegs; r++) {
      const t = r / radialSegs;
      const rad = innerRadius + (outerRadius - innerRadius) * t;
      // Concave catenary droop (`举折凹曲`) + dramatic corner wing lift (`翼角起翘`) at outer edge
      const sag = -dropY * (0.72 * t + 0.28 * t * t) + Math.sin(t * Math.PI) * (-dropY * 0.14);
      for (let i = 0; i <= ringCount; i++) {
        const pt = verticesRing[i % ringCount];
        const flare = 1.0 + pt.cornerness * Math.pow(t, 1.7) * 0.075;
        const lift = pt.cornerness * Math.pow(t, 2.0) * cornerLift;
        const vx = pt.dx * rad * flare;
        const vz = pt.dz * rad * flare;
        const vy = sag + lift + yOff;
        positions.push(vx, vy, vz);
        uvs.push(i / sideSubdivs, t);
      }
    }
  }

  const stride = ringCount + 1;
  const layerVerts = (radialSegs + 1) * stride;

  // Top surface triangles
  for (let r = 0; r < radialSegs; r++) {
    for (let i = 0; i < ringCount; i++) {
      const a = r * stride + i;
      const b = (r + 1) * stride + i;
      const c = (r + 1) * stride + i + 1;
      const d = r * stride + i + 1;
      indices.push(a, c, b, a, d, c);
    }
  }

  // Bottom soffit triangles (reversed winding)
  for (let r = 0; r < radialSegs; r++) {
    for (let i = 0; i < ringCount; i++) {
      const a = layerVerts + r * stride + i;
      const b = layerVerts + (r + 1) * stride + i;
      const c = layerVerts + (r + 1) * stride + i + 1;
      const d = layerVerts + r * stride + i + 1;
      indices.push(a, b, c, a, c, d);
    }
  }

  // Outer eave drip fascia (`瓦当滴水檐口`) stitching top outer ring to bottom outer ring
  const topOuterBase = radialSegs * stride;
  const botOuterBase = layerVerts + radialSegs * stride;
  for (let i = 0; i < ringCount; i++) {
    const a = topOuterBase + i;
    const b = botOuterBase + i;
    const c = botOuterBase + i + 1;
    const d = topOuterBase + i + 1;
    indices.push(a, d, c, a, c, b);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// ============================================================================
// 2. Concave Curved Hip-Gable Roof (`歇山顶曲面屋盖 BufferGeometry`)
// ============================================================================

export function createHipGableRoofGroup(
  THREE,
  materials,
  {
    spanX = 18.0,
    spanZ = 11.0,
    roofHeight = 3.6,
    overhang = 1.95,
    cornerLift = 0.56,
    isSkirtOnly = false,
    innerCutX = 0,
    innerCutZ = 0,
    tileMat = null,
    ridgeMat = null,
    finialMat = null,
  }
) {
  const group = new THREE.Group();
  const useTileMat = tileMat || materials.dianxiGreyTile;
  const useRidgeMat = ridgeMat || materials.dianxiRidgeTile;
  const useFinialMat = finialMat || materials.gildedSpireBronze;

  const halfW = spanX * 0.5 + overhang;
  const halfD = spanZ * 0.5 + overhang;
  const ridgeHalfX = isSkirtOnly ? innerCutX * 0.5 : spanX * 0.27;
  const ridgeHalfZ = isSkirtOnly ? innerCutZ * 0.5 : 0.0;

  const segU = 18;
  const segV = 10;
  const positions = [];
  const uvs = [];
  const indices = [];

  // Build 4 curved roof slopes (`前后两坡 + 左右两山坡`) seamlessly stitched around perimeter
  function evalRoofPoint(sideIdx, s, t) {
    // s in [-1, 1] along side, t in [0, 1] from ridge/inner to outer eave
    let ix = 0;
    let iz = 0;
    let ox = 0;
    let oz = 0;
    if (sideIdx === 0) {
      // East (+X) slope (`前坡` when hall faces East, or gable if long axis is Z)
      ix = ridgeHalfX;
      iz = ridgeHalfZ * s;
      ox = halfW;
      oz = halfD * s;
    } else if (sideIdx === 1) {
      // West (-X)
      ix = -ridgeHalfX;
      iz = -ridgeHalfZ * s;
      ox = -halfW;
      oz = -halfD * s;
    } else if (sideIdx === 2) {
      // South (+Z)
      ix = -ridgeHalfX * s;
      iz = ridgeHalfZ;
      ox = -halfW * s;
      oz = halfD;
    } else {
      // North (-Z)
      ix = ridgeHalfX * s;
      iz = -ridgeHalfZ;
      ox = halfW * s;
      oz = -halfD;
    }

    const cornerness = Math.pow(Math.abs(s), 2.1);
    const flare = 1.0 + cornerness * Math.pow(t, 1.8) * 0.055;
    const x = (ix * (1 - t) + ox * t) * flare;
    const z = (iz * (1 - t) + oz * t) * flare;
    // Concave catenary roof curve (`举折`)
    const baseCurve = Math.pow(1 - t, 1.52) * roofHeight;
    const lift = cornerness * Math.pow(t, 2.1) * cornerLift;
    const y = baseCurve + lift;
    return [x, y, z];
  }

  // Note: hall width is along Z (`面阔沿南北Z轴`) and depth along X (`进深沿东西X轴`, facing East +X!)
  // Re-orient inner ridge along Z when spanZ >= spanX
  const longAlongZ = spanZ >= spanX;
  const rHX = isSkirtOnly ? innerCutX * 0.5 : longAlongZ ? 0.0 : spanX * 0.28;
  const rHZ = isSkirtOnly ? innerCutZ * 0.5 : longAlongZ ? spanZ * 0.28 : 0.0;

  function evalOrientedPoint(sideIdx, s, t) {
    let ix = 0;
    let iz = 0;
    let ox = 0;
    let oz = 0;
    if (sideIdx === 0) {
      // East (+X front slope)
      ix = rHX;
      iz = rHZ * s;
      ox = halfW;
      oz = halfD * s;
    } else if (sideIdx === 1) {
      // South (+Z side slope)
      ix = rHX * -s;
      iz = rHZ;
      ox = halfW * -s;
      oz = halfD;
    } else if (sideIdx === 2) {
      // West (-X rear slope)
      ix = -rHX;
      iz = -rHZ * s;
      ox = -halfW;
      oz = -halfD * s;
    } else {
      // North (-Z side slope)
      ix = rHX * s;
      iz = -rHZ;
      ox = halfW * s;
      oz = -halfD;
    }
    const cornerness = Math.pow(Math.abs(s), 2.15);
    const flare = 1.0 + cornerness * Math.pow(t, 1.8) * 0.055;
    const x = (ix * (1 - t) + ox * t) * flare;
    const z = (iz * (1 - t) + oz * t) * flare;
    const y = Math.pow(1 - t, 1.50) * roofHeight + cornerness * Math.pow(t, 2.05) * cornerLift;
    return [x, y, z];
  }

  const thick = 0.20;
  for (let side = 0; side < 4; side++) {
    const baseIdx = positions.length / 3;
    for (let layer = 0; layer < 2; layer++) {
      const yOff = layer === 0 ? 0 : -thick;
      for (let v = 0; v <= segV; v++) {
        const t = v / segV;
        for (let u = 0; u <= segU; u++) {
          const s = (u / segU) * 2 - 1;
          const [px, py, pz] = evalOrientedPoint(side, s, t);
          positions.push(px, py + yOff, pz);
          uvs.push((u / segU) * 3, t * 2);
        }
      }
    }
    const stride = segU + 1;
    const halfCount = (segV + 1) * stride;
    for (let v = 0; v < segV; v++) {
      for (let u = 0; u < segU; u++) {
        const a = baseIdx + v * stride + u;
        const b = baseIdx + (v + 1) * stride + u;
        const c = baseIdx + (v + 1) * stride + u + 1;
        const d = baseIdx + v * stride + u + 1;
        indices.push(a, b, c, a, c, d);

        const a2 = a + halfCount;
        const b2 = b + halfCount;
        const c2 = c + halfCount;
        const d2 = d + halfCount;
        indices.push(a2, c2, b2, a2, d2, c2);
      }
    }
    // Outer eave fascia
    const topEave = baseIdx + segV * stride;
    const botEave = baseIdx + halfCount + segV * stride;
    for (let u = 0; u < segU; u++) {
      indices.push(
        topEave + u,
        botEave + u,
        botEave + u + 1,
        topEave + u,
        botEave + u + 1,
        topEave + u + 1
      );
    }
  }

  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roofGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roofGeo.setIndex(indices);
  roofGeo.computeVertexNormals();
  roofGeo.computeBoundingSphere();

  const roofMesh = new THREE.Mesh(roofGeo, useTileMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);

  // Main Ridge (`正脊` + `鸱吻` finials) when full roof
  if (!isSkirtOnly) {
    const ridgeLen = (longAlongZ ? rHZ : rHX) * 2.04;
    const mainRidge = new THREE.Mesh(
      new THREE.BoxGeometry(longAlongZ ? 0.42 : ridgeLen, 0.46, longAlongZ ? ridgeLen : 0.42),
      useRidgeMat
    );
    mainRidge.position.set(0, roofHeight + 0.18, 0);
    mainRidge.castShadow = true;
    group.add(mainRidge);

    // Gilded / Glazed Chiwen (`正脊两端鸱吻/鳌鱼吻兽`)
    for (const sign of [-1, 1]) {
      const chiwen = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.48), useFinialMat);
      body.position.y = 0.32;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.68, 6), useFinialMat);
      tail.position.set(0, 0.78, sign * 0.12);
      tail.rotation.x = -sign * 0.35;
      chiwen.add(body, tail);
      if (longAlongZ) {
        chiwen.position.set(0, roofHeight + 0.14, sign * (rHZ + 0.08));
      } else {
        chiwen.rotation.y = Math.PI * 0.5;
        chiwen.position.set(sign * (rHX + 0.08), roofHeight + 0.14, 0);
      }
      group.add(chiwen);
    }

    // Triangular Hip-Gable Pediment Panels (`歇山山花博风板`)
    const gableSpan = (longAlongZ ? halfW : halfD) * 0.72;
    for (const sign of [-1, 1]) {
      const gPanel = new THREE.Mesh(
        new THREE.ConeGeometry(gableSpan * 0.58, roofHeight * 0.52, 3),
        materials.dianxiChestnutTimber
      );
      if (longAlongZ) {
        gPanel.rotation.y = Math.PI * 0.5;
        gPanel.position.set(0, roofHeight * 0.66, sign * (rHZ + 0.16));
      } else {
        gPanel.position.set(sign * (rHX + 0.16), roofHeight * 0.66, 0);
      }
      group.add(gPanel);
    }
  }

  // 4 Curved Hip Corner Ridges (`戗脊`) + Upturned Corner Finials
  const cornerSigns = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (const [sx, sz] of cornerSigns) {
    const startPt = new THREE.Vector3(sx * rHX, roofHeight + 0.05, sz * rHZ);
    const endPt = new THREE.Vector3(
      sx * halfW * 1.055,
      cornerLift + 0.08,
      sz * halfD * 1.055
    );
    const midPt = startPt.clone().lerp(endPt, 0.55);
    midPt.y -= roofHeight * 0.18;
    const curve = new THREE.QuadraticBezierCurve3(startPt, midPt, endPt);
    const tubeGeo = new THREE.TubeGeometry(curve, 10, 0.12, 6, false);
    const ridgeTube = new THREE.Mesh(tubeGeo, useRidgeMat);
    group.add(ridgeTube);

    // Corner ridge guardian beast finial (`角兽翘尖`)
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.44, 6), useFinialMat);
    finial.position.copy(endPt).add(new THREE.Vector3(0, 0.22, 0));
    finial.rotation.z = -sx * 0.26;
    finial.rotation.x = sz * 0.26;
    group.add(finial);
  }

  return group;
}

// ============================================================================
// 3. Centerpiece #1: Tang-Nanzhao 16-Tier `千寻塔` (`Qianxun Square Pagoda`)
// ============================================================================

export function createQianxunSquarePagoda(THREE, materials, { windBellList = [] } = {}) {
  const root = new THREE.Group();
  root.name = 'qianxun-square-pagoda';

  // -------------------------------------------------------------------------
  // A. Two-Tier Carved Cangshan Marble Sumeru Platform (`双层汉白玉须弥座台基`)
  //    Anchored cleanly at local y = 0 (with a -0.8m foundation skirt below y=0!)
  // -------------------------------------------------------------------------
  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(20.6, 0.8, 20.6),
    materials.cangshanAshlarWall
  );
  skirt.position.y = -0.4;
  root.add(skirt);

  // Lower Sumeru Platform (`下层须弥座`: 19.6m × 19.6m, y = 0 .. 1.35)
  const lowFoot = new THREE.Mesh(
    new THREE.BoxGeometry(19.6, 0.34, 19.6),
    materials.daliWhiteMarble
  );
  lowFoot.position.y = 0.17;
  lowFoot.receiveShadow = true;
  root.add(lowFoot);

  const lowWaist = new THREE.Mesh(
    new THREE.BoxGeometry(18.7, 0.64, 18.7),
    materials.carvedLotusMarble
  );
  lowWaist.position.y = 0.66;
  root.add(lowWaist);

  const lowCap = new THREE.Mesh(
    new THREE.BoxGeometry(19.4, 0.37, 19.4),
    materials.daliWhiteMarble
  );
  lowCap.position.y = 1.165;
  lowCap.receiveShadow = true;
  root.add(lowCap);

  // Perimeter Marble Lotus Balustrades around Lower Sumeru Deck (`须弥座汉白玉望柱栏杆`)
  const railR = 9.25;
  const postMat = materials.daliWhiteMarble;
  const postGeo = new THREE.BoxGeometry(0.22, 0.96, 0.22);
  const finialGeo = new THREE.SphereGeometry(0.15, 8, 8);

  for (const sign of [-1, 1]) {
    // North & South full balustrades
    const barZ = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.12, 0.14), postMat);
    barZ.position.set(0, 2.08, sign * railR);
    const panelZ = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.48, 0.09), materials.carvedLotusMarble);
    panelZ.position.set(0, 1.66, sign * railR);
    root.add(barZ, panelZ);

    for (let i = -4; i <= 4; i++) {
      const px = i * 2.28;
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(px, 1.83, sign * railR);
      const cap = new THREE.Mesh(finialGeo, postMat);
      cap.position.set(px, 2.38, sign * railR);
      root.add(post, cap);
    }

    // East & West balustrades split around 3.6m stairways
    for (const segSign of [-1, 1]) {
      const segLen = 7.15;
      const segCenterZ = segSign * (1.85 + segLen * 0.5);
      const barX = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, segLen), postMat);
      barX.position.set(sign * railR, 2.08, segCenterZ);
      const panelX = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.48, segLen),
        materials.carvedLotusMarble
      );
      panelX.position.set(sign * railR, 1.66, segCenterZ);
      root.add(barX, panelX);

      for (let k = 0; k <= 3; k++) {
        const pz = segSign * (1.85 + (k / 3) * segLen);
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(sign * railR, 1.83, pz);
        const cap = new THREE.Mesh(finialGeo, postMat);
        cap.position.set(sign * railR, 2.38, pz);
        root.add(post, cap);
      }
    }

    // East & West Stepped Marble `踏跺` Stairs (`y = 0 -> 1.35`)
    for (let st = 0; st < 6; st++) {
      const sh = (st + 1) * (1.35 / 6);
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, sh, 3.6),
        materials.daliWhiteMarble
      );
      step.position.set(sign * (11.55 - st * 0.40), sh * 0.5, 0);
      root.add(step);
    }
    for (const sideZ of [-1.92, 1.92]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.46, 0.24),
        materials.carvedLotusMarble
      );
      cheek.position.set(sign * 10.55, 0.85, sideZ);
      cheek.rotation.z = sign * 0.48;
      root.add(cheek);
    }
  }

  // Upper Sumeru Pedestal directly supporting the Pagoda Shaft (`上层仰覆莲须弥座`: 13.6m × 13.6m, y = 1.35 .. 2.75)
  const upFoot = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 0.36, 13.8),
    materials.daliWhiteMarble
  );
  upFoot.position.y = 1.53;
  root.add(upFoot);

  const upWaist = new THREE.Mesh(
    new THREE.BoxGeometry(12.8, 0.68, 12.8),
    materials.carvedLotusMarble
  );
  upWaist.position.y = 2.05;
  root.add(upWaist);

  // Corner Guardian Pilasters (`须弥座四角力士隅柱`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pilaster = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.72, 0.56),
        materials.daliWhiteMarble
      );
      pilaster.position.set(sx * 6.32, 2.05, sz * 6.32);
      root.add(pilaster);
    }
  }

  const upLotusCap = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 0.38, 13.5),
    materials.daliWhiteMarble
  );
  upLotusCap.position.y = 2.58;
  root.add(upLotusCap);

  // -------------------------------------------------------------------------
  // B. First-Story Tall Tang Pagoda Body (`第一层高敞塔身`, y = 2.75 .. 11.45, width = 9.90m)
  // -------------------------------------------------------------------------
  const baseBodyY = 2.75;
  const tier1H = 8.70;
  const tier1W = 9.90;

  const tier1Core = new THREE.Mesh(
    new THREE.BoxGeometry(tier1W, tier1H, tier1W),
    materials.pagodaLimewash
  );
  tier1Core.position.y = baseBodyY + tier1H * 0.5;
  tier1Core.castShadow = true;
  tier1Core.receiveShadow = true;
  root.add(tier1Core);

  // Corner Limewashed Brick Pilasters (`塔身四角倚柱`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cp = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, tier1H, 0.52),
        materials.pagodaCorbelBrick
      );
      cp.position.set(sx * (tier1W * 0.5 - 0.14), baseBodyY + tier1H * 0.5, sz * (tier1W * 0.5 - 0.14));
      root.add(cp);
    }
  }

  // East (+X) & West (-X) Monumental Vaulted Buddhist Portal Shrines (`东西向券门佛龛与贴金坐佛`)
  for (const signX of [1, -1]) {
    const portalGroup = new THREE.Group();
    portalGroup.position.set(signX * (tier1W * 0.5 + 0.08), baseBodyY, 0);
    if (signX < 0) portalGroup.rotation.y = Math.PI;

    // Carved stone portal frame + archivolts (`石雕火焰券门`)
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 4.2, 0.54), materials.carvedLotusMarble);
    jambL.position.set(0.12, 2.1, -1.45);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 4.2, 0.54), materials.carvedLotusMarble);
    jambR.position.set(0.12, 2.1, 1.45);

    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.28, 10, 20, Math.PI),
      materials.carvedLotusMarble
    );
    archRing.rotation.y = Math.PI * 0.5;
    archRing.position.set(0.18, 4.18, 0);

    // Dark recessed shrine alcove + gilded seated Buddha (`龛内鎏金释迦坐佛`)
    const alcove = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 4.1, 2.36),
      materials.dianxiChestnutTimber
    );
    alcove.position.set(-0.04, 2.05, 0);

    const lotusSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.86, 0.48, 14),
      materials.gildedSpireBronze
    );
    lotusSeat.position.set(0.12, 0.65, 0);

    const buddhaTorso = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 1.55, 12),
      materials.shrineGildedBuddha
    );
    buddhaTorso.position.set(0.12, 1.56, 0);

    const buddhaHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      materials.shrineGildedBuddha
    );
    buddhaHead.position.set(0.14, 2.48, 0);

    const mandorla = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 18),
      materials.gildedSpireBronze
    );
    mandorla.rotation.y = Math.PI * 0.5;
    mandorla.position.set(0.02, 1.92, 0);

    portalGroup.add(jambL, jambR, archRing, alcove, lotusSeat, buddhaTorso, buddhaHead, mandorla);

    // Inscribed Plaque `"佛都"` on East front (`+X`), `"永镇山川"` on West (`-X`)
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.88, 2.35),
      signX > 0 ? materials.plaqueFodu : materials.plaqueYongzhen
    );
    plaque.position.set(0.32, 6.25, 0);
    portalGroup.add(plaque);

    root.add(portalGroup);
  }

  // North & South First-Story False Lattice Windows (`南北直棂假窗`)
  for (const signZ of [-1, 1]) {
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.2, 0.26),
      materials.dianxiChestnutTimber
    );
    winFrame.position.set(0, baseBodyY + 3.6, signZ * (tier1W * 0.5 + 0.04));
    const winCore = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 2.76, 0.30),
      materials.nanzhaoLatticeDoor
    );
    winCore.position.set(0, baseBodyY + 3.6, signZ * (tier1W * 0.5 + 0.05));
    root.add(winFrame, winCore);
  }

  // -------------------------------------------------------------------------
  // C. Lower 8 Tiers (Stage 3 group) & Upper 8 Tiers + Spire (Stage 4 group)
  //    So progressive construction can reveal lower vs upper pagoda cleanly!
  // -------------------------------------------------------------------------
  const lowerEavesGroup = new THREE.Group();
  const upperTiersGroup = new THREE.Group();
  root.add(lowerEavesGroup, upperTiersGroup);

  // Shared Wind-Bell Geometry (`唐式青铜风铎`)
  const bellCupGeo = new THREE.CylinderGeometry(0.06, 0.11, 0.24, 8);
  const bellLeafGeo = new THREE.BoxGeometry(0.02, 0.20, 0.12);

  let curY = baseBodyY + tier1H; // 11.45m

  for (let tier = 1; tier <= 16; tier++) {
    const targetParent = tier <= 8 ? lowerEavesGroup : upperTiersGroup;
    const u = (tier - 1) / 15; // 0 .. 1

    // Authentic Tang-Nanzhao Entasis Curve (`梭形收分`):
    // Slight graceful swell around tier 3–5, then parabolic taper to tier 16!
    const entasisW =
      9.90 * (1.0 + 0.045 * Math.sin(u * Math.PI * 0.88) - 0.39 * Math.pow(u, 1.58));
    const nextU = tier / 15;
    const nextCoreW =
      tier < 16
        ? 9.90 * (1.0 + 0.045 * Math.sin(nextU * Math.PI * 0.88) - 0.39 * Math.pow(nextU, 1.58))
        : entasisW * 0.78;

    const eaveOverhang = 1.62 * (1.0 - 0.34 * u);
    const corbelTotalH = 0.72 * (1.0 - 0.26 * u);
    const shaftStepH = tier < 16 ? (1.88 - 0.62 * u) : 0.92;

    // 1. Stepped Corbelled Brick Courses (`五层叠涩挑砖`)
    const corbelSteps = 4;
    for (let c = 0; c < corbelSteps; c++) {
      const ct = (c + 1) / corbelSteps;
      const cw = entasisW + eaveOverhang * 1.15 * ct;
      const ch = corbelTotalH / corbelSteps;
      const corbelMesh = new THREE.Mesh(
        new THREE.BoxGeometry(cw, ch, cw),
        materials.pagodaCorbelBrick
      );
      corbelMesh.position.y = curY + (c + 0.5) * ch;
      corbelMesh.castShadow = true;
      corbelMesh.receiveShadow = true;
      targetParent.add(corbelMesh);
    }

    const eaveTopY = curY + corbelTotalH + 0.14;
    // Square radius from center to corner (`r = halfSide * sqrt(2)`)
    const innerDiagR = (entasisW * 0.49) * Math.SQRT2;
    const outerDiagR = ((entasisW * 0.5 + eaveOverhang) * Math.SQRT2);

    // 2. Concave Curved Upturned Square Eave (`凹曲翼角起翘密檐`)
    const eaveGeo = createConcavePolygonEaveGeo(THREE, {
      sides: 4,
      innerRadius: innerDiagR,
      outerRadius: outerDiagR,
      dropY: 0.48 * (1 - 0.25 * u),
      thickness: 0.14,
      cornerLift: 0.34 * (1 - 0.22 * u),
      radialSegs: 5,
      sideSubdivs: 6,
      rotationOffset: Math.PI / 4,
    });
    const eaveMesh = new THREE.Mesh(eaveGeo, materials.dianxiGreyTile);
    eaveMesh.position.y = eaveTopY;
    eaveMesh.castShadow = true;
    eaveMesh.receiveShadow = true;
    targetParent.add(eaveMesh);

    // 3. Four Corner Hip Ridges & Hanging Bronze Wind-Bells (`四角戗脊与青铜风铎`)
    const outerHalf = entasisW * 0.5 + eaveOverhang;
    const bellTipY = eaveTopY - 0.48 * (1 - 0.25 * u) + 0.34 * (1 - 0.22 * u) - 0.12;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const bellPivot = new THREE.Group();
        bellPivot.position.set(sx * outerHalf * 1.04, bellTipY, sz * outerHalf * 1.04);

        const cup = new THREE.Mesh(bellCupGeo, materials.patinaBronze);
        cup.position.y = -0.14;
        const leaf = new THREE.Mesh(bellLeafGeo, materials.gildedSpireBronze);
        leaf.position.y = -0.34;
        bellPivot.add(cup, leaf);
        targetParent.add(bellPivot);
        windBellList.push({ pivot: bellPivot, phase: tier * 0.7 + sx * 0.5 + sz * 0.9 });
      }
    }

    // 4. Recessed Shaft Core Above This Eave + 4-Sided Buddhist Shrine Niches (`塔心室与四面佛龛`)
    const nextShaftParent = tier < 8 ? lowerEavesGroup : upperTiersGroup;
    const shaftY = curY + corbelTotalH;
    const shaftMesh = new THREE.Mesh(
      new THREE.BoxGeometry(nextCoreW, shaftStepH + 0.28, nextCoreW),
      materials.pagodaLimewash
    );
    shaftMesh.position.y = shaftY + shaftStepH * 0.5;
    shaftMesh.castShadow = true;
    shaftMesh.receiveShadow = true;
    nextShaftParent.add(shaftMesh);

    if (tier < 16) {
      const nicheW = Math.max(0.62, 1.24 * (1 - 0.38 * u));
      const nicheH = Math.max(0.68, shaftStepH * 0.66);
      const isStatueTier = tier % 2 === 1;
      for (let side = 0; side < 4; side++) {
        const ang = (side * Math.PI) / 2;
        const nicheGrp = new THREE.Group();
        nicheGrp.rotation.y = ang;
        nicheGrp.position.set(
          Math.cos(ang) * (nextCoreW * 0.5 + 0.02),
          shaftY + shaftStepH * 0.48,
          -Math.sin(ang) * (nextCoreW * 0.5 + 0.02)
        );

        const recess = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, nicheH, nicheW),
          materials.dianxiChestnutTimber
        );
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(0.10, nicheH + 0.14, nicheW + 0.18),
          materials.pagodaCorbelBrick
        );
        frame.position.x = -0.02;
        nicheGrp.add(frame, recess);

        if (isStatueTier) {
          const miniBuddha = new THREE.Mesh(
            new THREE.ConeGeometry(nicheW * 0.24, nicheH * 0.62, 8),
            materials.shrineGildedBuddha
          );
          miniBuddha.position.set(0.06, -nicheH * 0.06, 0);
          const miniHead = new THREE.Mesh(
            new THREE.SphereGeometry(nicheW * 0.12, 8, 8),
            materials.shrineGildedBuddha
          );
          miniHead.position.set(0.06, nicheH * 0.28, 0);
          nicheGrp.add(miniBuddha, miniHead);
        }
        nextShaftParent.add(nicheGrp);
      }
    }

    curY += corbelTotalH + shaftStepH;
  }

  // -------------------------------------------------------------------------
  // D. 12-Part Gilded Bronze Spire (`鎏金铜塔刹 · 覆钵 · 十三天相轮 · 华盖 · 金翅鸟`)
  // -------------------------------------------------------------------------
  const spireGroup = new THREE.Group();
  spireGroup.position.y = curY;
  upperTiersGroup.add(spireGroup);

  // 1. Stepped Brick & Carved Marble Spire Pedestal (`刹座须弥座`)
  const spireBase1 = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.55, 4.4),
    materials.pagodaCorbelBrick
  );
  spireBase1.position.y = 0.275;
  const spireBase2 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 2.05, 0.56, 8),
    materials.gildedSpireBronze
  );
  spireBase2.position.y = 0.82;
  spireGroup.add(spireBase1, spireBase2);

  // 2. Inverted Alms Bowl (`覆钵`) + 8 Upturned Flame Leaves (`八角山花蕉叶`)
  const fubo = new THREE.Mesh(
    new THREE.SphereGeometry(1.52, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    materials.gildedSpireBronze
  );
  fubo.position.y = 1.05;
  spireGroup.add(fubo);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 1.15, 5),
      materials.gildedSpireBronze
    );
    leaf.position.set(Math.cos(a) * 1.62, 1.55, Math.sin(a) * 1.62);
    leaf.rotation.z = -Math.cos(a) * 0.22;
    leaf.rotation.x = Math.sin(a) * 0.22;
    spireGroup.add(leaf);
  }

  // 3. Central Mast (`刹杆`) + 11 Graduated Dharma Rings (`相轮 / 十三天`)
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.30, 8.6, 12),
    materials.gildedSpireBronze
  );
  mast.position.y = 5.2;
  spireGroup.add(mast);

  for (let r = 0; r < 11; r++) {
    const rt = r / 10;
    const ringR = 1.28 * (1.0 - 0.46 * rt);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(ringR, 0.085, 8, 22),
      materials.gildedSpireBronze
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 2.48 + r * 0.36;
    spireGroup.add(ring);
  }

  // 4. Pierced Octagonal Filigree Canopy (`鎏金八角宝盖`)
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 1.38, 0.48, 8),
    materials.gildedSpireBronze
  );
  canopy.position.y = 6.68;
  spireGroup.add(canopy);

  // 5. Sacred Treasure Vase & Flaming Pearl (`宝瓶与摩尼宝珠`)
  const vasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.58, 0.52),
    new THREE.Vector2(0.28, 0.92),
    new THREE.Vector2(0.38, 1.12),
    new THREE.Vector2(0.12, 1.24),
  ];
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(vasePts, 16),
    materials.gildedSpireBronze
  );
  vase.position.y = 6.95;
  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 14, 14),
    materials.gildedSpireBronze
  );
  pearl.position.y = 8.48;
  spireGroup.add(vase, pearl);

  // 6. Soaring Gilded Garuda (`大鹏金翅鸟镇水宝顶`) crowning the apex!
  const garuda = createGarudaSculpture(THREE, materials, 0.82);
  garuda.position.y = 9.05;
  spireGroup.add(garuda);

  // 4 Diagonal Bronze Guy Chains from Canopy to Top Eave Corners (`四隅稳刹铁链`)
  const topEaveCorner = 3.65;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 1.18, curY + 6.55, sz * 1.18),
        new THREE.Vector3(sx * 2.35, curY + 2.6, sz * 2.35),
        new THREE.Vector3(sx * topEaveCorner, curY - 0.22, sz * topEaveCorner)
      );
      const chain = new THREE.Mesh(
        new THREE.TubeGeometry(cCurve, 10, 0.032, 5, false),
        materials.patinaBronze
      );
      upperTiersGroup.add(chain);
    }
  }

  root.userData = {
    lowerEavesGroup,
    upperTiersGroup,
    apexHeight: curY + 9.8,
  };
  return root;
}

// ============================================================================
// 4. Sacred Dali Winged Garuda Sculpture (`大鹏金翅鸟鎏金圆雕`)
// ============================================================================

export function createGarudaSculpture(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const mat = materials.gildedSpireBronze;

  // Cloud-lotus perch
  const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.22, 12), mat);
  perch.position.y = 0.11;

  // Proud chest & torso
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.46, 6, 12), mat);
  body.position.set(0.06, 0.56, 0);
  body.rotation.z = -0.18;

  // Crowned head & curved beak facing East (+X) toward Erhai!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 12), mat);
  head.position.set(0.18, 0.98, 0);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 6), mat);
  crown.position.set(0.14, 1.26, 0);
  crown.rotation.z = 0.18;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), mat);
  beak.position.set(0.38, 0.96, 0);
  beak.rotation.z = -Math.PI * 0.48;

  // Outspread feathered wings (`展翅欲飞`)
  for (const sz of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(0.02, 0.72, sz * 0.18);
    for (let f = 0; f < 5; f++) {
      const feather = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.76 - f * 0.10, 0.08),
        mat
      );
      feather.position.set(-f * 0.07, 0.28 + f * 0.05, sz * (0.28 + f * 0.18));
      feather.rotation.x = sz * (0.55 + f * 0.12);
      feather.rotation.z = 0.22;
      wing.add(feather);
    }
    g.add(wing);
  }

  // Upturned flame tail plumes (`火焰尾羽`)
  for (let t = -1; t <= 1; t++) {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.72, 6), mat);
    plume.position.set(-0.28, 0.78 + (1 - Math.abs(t)) * 0.12, t * 0.14);
    plume.rotation.z = 0.45;
    plume.rotation.x = t * 0.18;
    g.add(plume);
  }

  g.add(perch, body, head, crown, beak);
  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// 5. Centerpieces #2 & #3: Song 10-Tier Octagonal Twin Pagodas (`南北八角十级斜塔`)
// ============================================================================

export function createOctagonalTwinPagoda(
  THREE,
  materials,
  { leanRadX = 0.014, leanRadZ = -0.018, windBellList = [] } = {}
) {
  const root = new THREE.Group();
  const octRot = Math.PI / 8;

  // -------------------------------------------------------------------------
  // A. Grounded Level Two-Tier Octagonal Marble Sumeru Pedestal (`水平落地的八角须弥座`)
  //    Subsurface skirt (-0.75m .. 0) guarantees zero overhang on stepped terrace!
  // -------------------------------------------------------------------------
  const subSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(5.95, 6.15, 0.75, 8),
    materials.cangshanAshlarWall
  );
  subSkirt.rotation.y = octRot;
  subSkirt.position.y = -0.375;
  root.add(subSkirt);

  const pedFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(5.65, 5.85, 0.42, 8),
    materials.daliWhiteMarble
  );
  pedFoot.rotation.y = octRot;
  pedFoot.position.y = 0.21;
  pedFoot.receiveShadow = true;
  root.add(pedFoot);

  const pedWaist = new THREE.Mesh(
    new THREE.CylinderGeometry(5.15, 5.15, 0.76, 8),
    materials.carvedLotusMarble
  );
  pedWaist.rotation.y = octRot;
  pedWaist.position.y = 0.80;
  root.add(pedWaist);

  const pedTop = new THREE.Mesh(
    new THREE.CylinderGeometry(5.52, 5.32, 0.40, 8),
    materials.daliWhiteMarble
  );
  pedTop.rotation.y = octRot;
  pedTop.position.y = 1.38;
  root.add(pedTop);

  // Carved Octagonal Lotus Cushion (`八角仰莲承塔座`, y = 1.58 .. 2.28)
  const lotusCushion = new THREE.Mesh(
    new THREE.CylinderGeometry(4.05, 4.48, 0.72, 16),
    materials.carvedLotusMarble
  );
  lotusCushion.position.y = 1.92;
  root.add(lotusCushion);

  // -------------------------------------------------------------------------
  // B. Subtle Historical Lean Pivot (`斜塔微倾枢轴`, ~1.25° leaning toward Qianxun!)
  //    Embedded 0.25m inside `lotusCushion` so the leaning shaft never exposes a gap!
  // -------------------------------------------------------------------------
  const leanGroup = new THREE.Group();
  leanGroup.position.y = 2.15;
  leanGroup.rotation.x = leanRadX;
  leanGroup.rotation.z = leanRadZ;
  root.add(leanGroup);

  // First-story octagonal shaft (`第一层八角塔身`, h = 5.4m, r = 3.55m)
  const baseR = 3.55;
  const tier1H = 5.35;
  const shaft1 = new THREE.Mesh(
    new THREE.CylinderGeometry(baseR * 0.98, baseR, tier1H + 0.35, 8),
    materials.pagodaLimewash
  );
  shaft1.rotation.y = octRot;
  shaft1.position.y = tier1H * 0.5 - 0.15;
  shaft1.castShadow = true;
  shaft1.receiveShadow = true;
  leanGroup.add(shaft1);

  // Sculpted Song `斗栱` Relief Frieze & 4 Cardinal Shrine Doors on Tier 1
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const faceDist = baseR * Math.cos(Math.PI / 8);
    if (s % 2 === 0) {
      const shrine = new THREE.Group();
      shrine.rotation.y = -a;
      shrine.position.set(Math.cos(a) * (faceDist + 0.03), 2.35, Math.sin(a) * (faceDist + 0.03));

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 2.35, 1.32),
        materials.carvedLotusMarble
      );
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 2.02, 1.02),
        materials.nanzhaoLatticeDoor
      );
      shrine.add(frame, door);
      leanGroup.add(shrine);
    }
  }

  // 10 Multi-Eave Octagonal Tiers (`十级八角叠涩飞檐`)
  const bellGeo = new THREE.CylinderGeometry(0.045, 0.085, 0.18, 7);
  let curY = tier1H;

  for (let tier = 1; tier <= 10; tier++) {
    const u = (tier - 1) / 9;
    const coreR = baseR * (1.0 + 0.03 * Math.sin(u * Math.PI) - 0.42 * Math.pow(u, 1.48));
    const nextU = tier / 9;
    const nextR =
      tier < 10
        ? baseR * (1.0 + 0.03 * Math.sin(nextU * Math.PI) - 0.42 * Math.pow(nextU, 1.48))
        : coreR * 0.74;

    const corbelH = 0.54 * (1 - 0.25 * u);
    const eaveOver = 1.08 * (1 - 0.32 * u);
    const stepShaftH = tier < 10 ? 1.56 * (1 - 0.28 * u) : 0.78;

    // 3-course octagonal brick corbels + sculpted `普柏枋斗栱` band
    for (let c = 0; c < 3; c++) {
      const ct = (c + 1) / 3;
      const cr = coreR + eaveOver * 0.58 * ct;
      const ch = corbelH / 3;
      const cm = new THREE.Mesh(
        new THREE.CylinderGeometry(cr, cr * 0.97, ch, 8),
        materials.pagodaCorbelBrick
      );
      cm.rotation.y = octRot;
      cm.position.y = curY + (c + 0.5) * ch;
      leanGroup.add(cm);
    }

    const eaveY = curY + corbelH + 0.10;
    const octEaveGeo = createConcavePolygonEaveGeo(THREE, {
      sides: 8,
      innerRadius: coreR * 0.96,
      outerRadius: coreR + eaveOver,
      dropY: 0.36 * (1 - 0.24 * u),
      thickness: 0.12,
      cornerLift: 0.24 * (1 - 0.2 * u),
      radialSegs: 4,
      sideSubdivs: 4,
      rotationOffset: octRot,
    });
    const octEave = new THREE.Mesh(octEaveGeo, materials.dianxiGreyTile);
    octEave.position.y = eaveY;
    octEave.castShadow = true;
    octEave.receiveShadow = true;
    leanGroup.add(octEave);

    // 8 Corner Bronze Wind-Bells (`八隅风铎`)
    const tipR = (coreR + eaveOver) * 1.03;
    const tipY = eaveY - 0.36 * (1 - 0.24 * u) + 0.24 * (1 - 0.2 * u) - 0.10;
    for (let k = 0; k < 8; k++) {
      const ka = octRot + (k / 8) * Math.PI * 2;
      const bp = new THREE.Group();
      bp.position.set(Math.cos(ka) * tipR, tipY, Math.sin(ka) * tipR);
      const bm = new THREE.Mesh(bellGeo, materials.patinaBronze);
      bm.position.y = -0.10;
      bp.add(bm);
      leanGroup.add(bp);
      windBellList.push({ pivot: bp, phase: tier * 0.8 + k * 0.6 });
    }

    // Upper octagonal shaft core + alternating Buddhist niches (`八角佛龛`)
    const shaftY = curY + corbelH;
    const shaftM = new THREE.Mesh(
      new THREE.CylinderGeometry(nextR, coreR * 0.96, stepShaftH + 0.22, 8),
      materials.pagodaLimewash
    );
    shaftM.rotation.y = octRot;
    shaftM.position.y = shaftY + stepShaftH * 0.5;
    shaftM.castShadow = true;
    leanGroup.add(shaftM);

    if (tier < 10) {
      const faceDist = ((coreR + nextR) * 0.5) * Math.cos(Math.PI / 8);
      for (let s = 0; s < 4; s++) {
        const a = ((s * 2 + (tier % 2)) / 8) * Math.PI * 2;
        const nBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, stepShaftH * 0.58, Math.max(0.42, coreR * 0.28)),
          tier % 2 === 0 ? materials.shrineGildedBuddha : materials.dianxiChestnutTimber
        );
        nBox.rotation.y = -a;
        nBox.position.set(
          Math.cos(a) * (faceDist + 0.02),
          shaftY + stepShaftH * 0.48,
          Math.sin(a) * (faceDist + 0.02)
        );
        leanGroup.add(nBox);
      }
    }

    curY += corbelH + stepShaftH;
  }

  // Gilded Song Lotus & Triple-Gourd Spire (`宋式仰莲覆钵三葫芦金刹`)
  const spire = new THREE.Group();
  spire.position.y = curY;
  leanGroup.add(spire);

  const lotusSeat = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.62, 0.44, 8),
    materials.carvedLotusMarble
  );
  lotusSeat.rotation.y = octRot;
  lotusSeat.position.y = 0.22;

  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    materials.gildedSpireBronze
  );
  bowl.position.y = 0.46;

  // Lathe Gourd Finial (`鎏金宝葫芦刹顶`)
  const gourdPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.72, 0.35),
    new THREE.Vector2(0.82, 0.95),
    new THREE.Vector2(0.36, 1.55),
    new THREE.Vector2(0.58, 2.18),
    new THREE.Vector2(0.24, 2.78),
    new THREE.Vector2(0.38, 3.25),
    new THREE.Vector2(0.12, 3.85),
    new THREE.Vector2(0.0, 4.45),
  ];
  const gourd = new THREE.Mesh(
    new THREE.LatheGeometry(gourdPts, 18),
    materials.gildedSpireBronze
  );
  gourd.position.y = 1.25;

  spire.add(lotusSeat, bowl, gourd);
  return root;
}

// ============================================================================
// 6. Grounded Tang-Nanzhao / Bai Hip-Gable Hall (`山门殿 · 雨铜观音殿 · 白族配殿`)
//    Oriented facing East (`+X`) by default; 100% grounded columns & plinths!
// ============================================================================

export function createNanzhaoHipGableHall(
  THREE,
  materials,
  {
    baysZ = 5,
    bayWidthZ = 3.8,
    depthX = 10.6,
    stylobateH = 1.15,
    colHeight = 4.6,
    doubleEave = true,
    upperColHeight = 2.75,
    openFrontArcade = false,
    baiGableWalls = false,
    plaqueMat = null,
    hasGuanyinStatue = false,
    hasFrontBackStairs = true,
    hasSideBalustrade = true,
  } = {}
) {
  const group = new THREE.Group();
  const spanZ = baysZ * bayWidthZ;
  const spanX = depthX;

  // 1. Solid Grounded Cangshan Stone Stylobate (`台基`, extends -0.6m underground to +stylobateH)
  const platW = spanX + 3.2;
  const platD = spanZ + 3.4;
  const baseBody = new THREE.Mesh(
    new THREE.BoxGeometry(platW, stylobateH + 0.6, platD),
    materials.daliWhiteMarble
  );
  baseBody.position.y = (stylobateH - 0.6) * 0.5;
  baseBody.receiveShadow = true;
  group.add(baseBody);

  const topPaving = new THREE.Mesh(
    new THREE.BoxGeometry(platW + 0.24, 0.16, platD + 0.24),
    materials.cangshanFlagstone
  );
  topPaving.position.y = stylobateH - 0.08;
  topPaving.receiveShadow = true;
  group.add(topPaving);

  // Ceremonial Stepped Stairs (`踏跺`)
  if (hasFrontBackStairs) {
    const stairSides = openFrontArcade ? [1] : [1, -1];
    const stairSteps = Math.max(4, Math.round(stylobateH / 0.22));
    for (const sx of stairSides) {
      for (let s = 0; s < stairSteps; s++) {
        const sh = ((s + 1) / stairSteps) * stylobateH;
        const step = new THREE.Mesh(
          new THREE.BoxGeometry(0.40, sh + 0.25, bayWidthZ * 1.18),
          materials.daliWhiteMarble
        );
        step.position.set(
          sx * (platW * 0.5 + (stairSteps - s) * 0.38 - 0.12),
          (sh - 0.25) * 0.5,
          0
        );
        group.add(step);
      }
      for (const sz of [-1, 1]) {
        const cheek = new THREE.Mesh(
          new THREE.BoxGeometry(stairSteps * 0.40 + 0.3, 0.38, 0.24),
          materials.carvedLotusMarble
        );
        cheek.position.set(
          sx * (platW * 0.5 + stairSteps * 0.19),
          stylobateH * 0.52,
          sz * (bayWidthZ * 0.64)
        );
        cheek.rotation.z = sx * 0.42;
        group.add(cheek);
      }
    }
  }

  // Perimeter Marble Balustrades on Elevated Stylobate (`台基汉白玉栏杆`)
  if (hasSideBalustrade && stylobateH >= 0.9) {
    const rx = platW * 0.5 - 0.22;
    const rz = platD * 0.5 - 0.22;
    for (const sz of [-1, 1]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(platW - 0.44, 0.62, 0.12),
        materials.carvedLotusMarble
      );
      rail.position.set(0, stylobateH + 0.31, sz * rz);
      group.add(rail);
    }
  }

  // 2. Grounded Perimeter Columns & Plinths (`檐柱与覆盆莲花柱础` — strictly resting on y = stylobateH!)
  const floorY = stylobateH;
  const colR = doubleEave ? 0.28 : 0.23;
  const plinthH = 0.26;
  const zCoords = [];
  for (let i = 0; i <= baysZ; i++) {
    zCoords.push(-spanZ * 0.5 + i * bayWidthZ);
  }
  const xCoords = [-spanX * 0.5, -spanX * 0.22, spanX * 0.22, spanX * 0.5];

  function addGroundedColumn(cx, cz, baseY, totalH, radius) {
    const plinthSq = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 2.9, plinthH * 0.55, radius * 2.9),
      materials.daliWhiteMarble
    );
    plinthSq.position.set(cx, baseY + plinthH * 0.275, cz);

    const plinthDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.25, radius * 1.42, plinthH * 0.5, 14),
      materials.carvedLotusMarble
    );
    plinthDrum.position.set(cx, baseY + plinthH * 0.78, cz);

    const shaftH = totalH - plinthH;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.93, radius, shaftH, 14),
      materials.templeCinnabarColumn
    );
    col.position.set(cx, baseY + plinthH + shaftH * 0.5, cz);
    col.castShadow = true;
    col.receiveShadow = true;

    group.add(plinthSq, plinthDrum, col);
  }

  for (const cz of zCoords) {
    addGroundedColumn(spanX * 0.5, cz, floorY, colHeight, colR);
    addGroundedColumn(-spanX * 0.5, cz, floorY, colHeight, colR);
  }
  for (const cx of [xCoords[1], xCoords[2]]) {
    addGroundedColumn(cx, -spanZ * 0.5, floorY, colHeight, colR);
    addGroundedColumn(cx, spanZ * 0.5, floorY, colHeight, colR);
  }

  // 3. Recessed Sanctuary Wall Core + Lattice Doors (`殿身墙体与隔扇门`)
  const wallInsetX = openFrontArcade ? spanX * 0.34 : spanX * 0.40;
  const wallSpanZ = spanZ - 0.6;
  const wallSpanX = wallInsetX * 2;

  // Rear & side whitewashed Bai/Tang masonry walls
  const rearWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, colHeight - 0.35, wallSpanZ),
    materials.baiWhiteWall
  );
  rearWall.position.set(-wallInsetX, floorY + (colHeight - 0.35) * 0.5, 0);
  group.add(rearWall);

  for (const sz of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallSpanX, colHeight - 0.35, 0.38),
      materials.baiWhiteWall
    );
    sideWall.position.set(0, floorY + (colHeight - 0.35) * 0.5, sz * (wallSpanZ * 0.5));
    group.add(sideWall);

    // Authentic Bai Stepped Ear-Gable Wall (`白族翘角封火耳墙`) for side halls
    if (baiGableWalls) {
      const earWall = new THREE.Mesh(
        new THREE.BoxGeometry(spanX + 0.5, colHeight + 1.15, 0.34),
        materials.baiWhiteWall
      );
      earWall.position.set(0, floorY + (colHeight + 1.15) * 0.5, sz * (spanZ * 0.5 + 0.08));
      const earCoping = new THREE.Mesh(
        new THREE.BoxGeometry(spanX + 0.9, 0.24, 0.52),
        materials.dianxiGreyTile
      );
      earCoping.position.set(0, floorY + colHeight + 1.24, sz * (spanZ * 0.5 + 0.08));
      group.add(earWall, earCoping);
    }
  }

  // Front East-facing Lattice Doors (`东向金木雕花格子门`)
  for (let b = 0; b < baysZ; b++) {
    const bz = -spanZ * 0.5 + (b + 0.5) * bayWidthZ;
    const isCenterPortal = hasGuanyinStatue && b === Math.floor(baysZ / 2);
    if (isCenterPortal) {
      // Open central portal framing the luminous Gilded Rain-Copper Guanyin (`南诏雨铜观音`)!
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.85, bayWidthZ - 0.32),
        materials.dianxiChestnutTimber
      );
      lintel.position.set(wallInsetX, floorY + colHeight - 0.78, bz);
      group.add(lintel);
    } else {
      const doorPanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, colHeight - 0.52, bayWidthZ - 0.36),
        materials.nanzhaoLatticeDoor
      );
      doorPanel.position.set(wallInsetX, floorY + (colHeight - 0.52) * 0.5, bz);
      group.add(doorPanel);
    }
  }

  // Standing Gilded Rain-Copper Guanyin (`南诏雨铜观音圣像`) inside `雨铜观音殿`
  if (hasGuanyinStatue) {
    const altar = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.05, 3.2),
      materials.carvedLotusMarble
    );
    altar.position.set(0.4, floorY + 0.525, 0);
    const lotus = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.12, 0.46, 16),
      materials.gildedSpireBronze
    );
    lotus.position.set(0.4, floorY + 1.28, 0);
    const robe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.68, 2.35, 14),
      materials.shrineGildedBuddha
    );
    robe.position.set(0.4, floorY + 2.65, 0);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      materials.shrineGildedBuddha
    );
    head.position.set(0.44, floorY + 4.02, 0);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.06, 8, 20),
      materials.gildedSpireBronze
    );
    halo.rotation.y = Math.PI * 0.5;
    halo.position.set(0.18, floorY + 3.85, 0);
    group.add(altar, lotus, robe, head, halo);
  }

  // 4. Architrave Ring Beam (`阑额普柏枋`) + Multi-Jump Bracket Sets (`斗栱铺作层`)
  const eaveBeamY = floorY + colHeight;
  const ringBeam = new THREE.Mesh(
    new THREE.BoxGeometry(spanX + 0.36, 0.44, spanZ + 0.36),
    materials.paintedBracketBeam
  );
  ringBeam.position.y = eaveBeamY - 0.18;
  group.add(ringBeam);

  // Bracket sets (`柱头与补间斗栱`) around all 4 sides
  const bracketGeo1 = new THREE.BoxGeometry(0.68, 0.22, 0.52);
  const bracketGeo2 = new THREE.BoxGeometry(0.98, 0.22, 0.68);
  for (let i = 0; i <= baysZ * 2; i++) {
    const bz = -spanZ * 0.5 + (i / (baysZ * 2)) * spanZ;
    for (const sx of [-1, 1]) {
      const b1 = new THREE.Mesh(bracketGeo1, materials.dianxiChestnutTimber);
      b1.position.set(sx * (spanX * 0.5), eaveBeamY + 0.12, bz);
      const b2 = new THREE.Mesh(bracketGeo2, materials.templeCinnabarColumn);
      b2.position.set(sx * (spanX * 0.5 + 0.12), eaveBeamY + 0.34, bz);
      group.add(b1, b2);
    }
  }

  // 5. Single-Eave vs Double-Eave Roof Assembly (100% grounded upper core on solid deck!)
  if (!doubleEave) {
    const roof = createHipGableRoofGroup(THREE, materials, {
      spanX,
      spanZ,
      roofHeight: 3.15,
      overhang: 1.75,
      cornerLift: 0.48,
      isSkirtOnly: false,
    });
    roof.position.y = eaveBeamY + 0.45;
    group.add(roof);

    if (plaqueMat) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 2.85), plaqueMat);
      pl.position.set(spanX * 0.5 + 0.24, eaveBeamY - 0.12, 0);
      group.add(pl);
    }
  } else {
    // Lower Skirt Eave (`重檐下层飞檐`) + Solid Structural Ring Deck at `eaveBeamY + 0.48`
    const upperSpanX = spanX * 0.76;
    const upperSpanZ = spanZ * 0.82;

    const structuralDeck = new THREE.Mesh(
      new THREE.BoxGeometry(spanX + 0.25, 0.48, spanZ + 0.25),
      materials.dianxiChestnutTimber
    );
    structuralDeck.position.y = eaveBeamY + 0.24;
    group.add(structuralDeck);

    const lowerSkirt = createHipGableRoofGroup(THREE, materials, {
      spanX,
      spanZ,
      roofHeight: 1.72,
      overhang: 1.85,
      cornerLift: 0.48,
      isSkirtOnly: true,
      innerCutX: upperSpanX - 0.2,
      innerCutZ: upperSpanZ - 0.2,
    });
    lowerSkirt.position.y = eaveBeamY + 0.44;
    group.add(lowerSkirt);

    // Upper-Tier Core & Grounded Upper Columns (`上檐柱` resting flush on `structuralDeck` top `y = eaveBeamY + 0.48`!)
    const upperFloorY = eaveBeamY + 0.48;
    const upperCore = new THREE.Mesh(
      new THREE.BoxGeometry(upperSpanX - 0.45, upperColHeight, upperSpanZ - 0.45),
      materials.baiInkFrieze
    );
    upperCore.position.y = upperFloorY + upperColHeight * 0.5;
    group.add(upperCore);

    const upBays = Math.max(3, baysZ - 1);
    for (let i = 0; i <= upBays; i++) {
      const uz = -upperSpanZ * 0.5 + (i / upBays) * upperSpanZ;
      addGroundedColumn(upperSpanX * 0.5, uz, upperFloorY, upperColHeight, colR * 0.84);
      addGroundedColumn(-upperSpanX * 0.5, uz, upperFloorY, upperColHeight, colR * 0.84);
    }

    const upperBeamY = upperFloorY + upperColHeight;
    const upperBeam = new THREE.Mesh(
      new THREE.BoxGeometry(upperSpanX + 0.32, 0.42, upperSpanZ + 0.32),
      materials.paintedBracketBeam
    );
    upperBeam.position.y = upperBeamY - 0.14;
    group.add(upperBeam);

    for (let i = 0; i <= upBays * 2; i++) {
      const uz = -upperSpanZ * 0.5 + (i / (upBays * 2)) * upperSpanZ;
      for (const sx of [-1, 1]) {
        const ub = new THREE.Mesh(bracketGeo2, materials.templeCinnabarColumn);
        ub.position.set(sx * (upperSpanX * 0.5 + 0.10), upperBeamY + 0.22, uz);
        group.add(ub);
      }
    }

    if (plaqueMat) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.08, 3.35), plaqueMat);
      pl.position.set(upperSpanX * 0.5 + 0.26, upperBeamY - 0.35, 0);
      group.add(pl);
    }

    const upperRoof = createHipGableRoofGroup(THREE, materials, {
      spanX: upperSpanX,
      spanZ: upperSpanZ,
      roofHeight: 3.45,
      overhang: 1.92,
      cornerLift: 0.58,
      isSkirtOnly: false,
      finialMat: hasGuanyinStatue ? materials.gildedSpireBronze : materials.dianxiRidgeTile,
    });
    upperRoof.position.y = upperBeamY + 0.36;
    group.add(upperRoof);
  }

  return group;
}

// ============================================================================
// 7. Authentic Dali Bai `"三滴水"` Sacred Garuda Screen Wall (`金翅鸟三滴水照壁`)
// ============================================================================

export function createBaiSanfangScreenWall(THREE, materials) {
  const group = new THREE.Group();

  // Grounded Cangshan Marble Sumeru Base (`照壁须弥座`, -0.5m .. +0.95m)
  const subBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.55, 20.4),
    materials.cangshanAshlarWall
  );
  subBase.position.y = -0.275;
  const sumeruBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.95, 19.8),
    materials.carvedLotusMarble
  );
  sumeruBase.position.y = 0.475;
  group.add(subBase, sumeruBase);

  // Central Tall Wall Section (`三滴水中滴`, z = -4.6 .. +4.6, h = 5.4m)
  const centerWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 5.4, 9.2),
    materials.baiWhiteWall
  );
  centerWall.position.y = 0.95 + 2.7;
  centerWall.castShadow = true;
  centerWall.receiveShadow = true;

  // Bai Ink-Wash Frieze Panels on West & East faces (`白族水墨彩绘壁心`)
  for (const sx of [-1, 1]) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.85, 7.6),
      materials.baiInkFrieze
    );
    panel.position.set(sx * 0.72, 0.95 + 2.75, 0);
    group.add(panel);
  }

  // Gilded Sacred Garuda Medallion (`金翅鸟镇海浮雕圆光`) facing West (-X) toward the Temple Gate
  const medallionRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 0.14, 24),
    materials.carvedLotusMarble
  );
  medallionRing.rotation.z = Math.PI * 0.5;
  medallionRing.position.set(-0.75, 0.95 + 2.85, 0);
  const garudaRelief = createGarudaSculpture(THREE, materials, 0.76);
  garudaRelief.rotation.y = Math.PI;
  garudaRelief.position.set(-0.98, 0.95 + 2.15, 0);
  group.add(centerWall, medallionRing, garudaRelief);

  // Center Curved Upturned Tile Eave (`中滴飞檐`)
  const centerRoof = createHipGableRoofGroup(THREE, materials, {
    spanX: 1.5,
    spanZ: 9.4,
    roofHeight: 0.92,
    overhang: 0.88,
    cornerLift: 0.34,
  });
  centerRoof.position.y = 0.95 + 5.38;
  group.add(centerRoof);

  // Two Flanking Lower Stepped Wings (`左右两滴水耳壁`, z = ±6.85, h = 4.15m)
  for (const sz of [-1, 1]) {
    const wingWall = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 4.15, 4.6),
      materials.baiWhiteWall
    );
    wingWall.position.set(0, 0.95 + 2.075, sz * 6.85);
    wingWall.castShadow = true;

    const wingFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(1.30, 1.95, 3.5),
      materials.baiInkFrieze
    );
    wingFrieze.position.set(0, 0.95 + 2.15, sz * 6.85);

    const wingRoof = createHipGableRoofGroup(THREE, materials, {
      spanX: 1.35,
      spanZ: 4.8,
      roofHeight: 0.76,
      overhang: 0.78,
      cornerLift: 0.28,
    });
    wingRoof.position.set(0, 0.95 + 4.12, sz * 6.85);
    group.add(wingWall, wingFrieze, wingRoof);
  }

  return group;
}

// ============================================================================
// 8. Four-Pillar Dali Marble Stone Archway (`四柱三间冲天石牌坊`)
// ============================================================================

export function createFourPillarDaliPaifang(THREE, materials) {
  const group = new THREE.Group();
  const zPillars = [-6.8, -2.5, 2.5, 6.8];
  const heights = [7.6, 9.4, 9.4, 7.6];

  // Grounded stone threshold curb
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.5, 15.8),
    materials.cangshanFlagstone
  );
  curb.position.y = -0.20;
  group.add(curb);

  zPillars.forEach((pz, idx) => {
    const ph = heights[idx];
    // Carved Drum Clamping Stones (`抱鼓石夹杆石` flush on y = 0)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.52, 1.05),
      materials.daliWhiteMarble
    );
    plinth.position.set(0, 0.26, pz);

    for (const sx of [-1, 1]) {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.34, 16),
        materials.carvedLotusMarble
      );
      drum.rotation.x = Math.PI * 0.5;
      drum.position.set(sx * 0.68, 0.68, pz);
      group.add(drum);
    }

    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, ph, 0.52),
      materials.daliWhiteMarble
    );
    pillar.position.set(0, ph * 0.5, pz);
    pillar.castShadow = true;

    const cloudCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.34, 0.76),
      materials.carvedLotusMarble
    );
    cloudCap.position.set(0, ph + 0.17, pz);
    const lionFinial = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      materials.gildedSpireBronze
    );
    lionFinial.position.set(0, ph + 0.48, pz);

    group.add(plinth, pillar, cloudCap, lionFinial);
  });

  // Center Bay Lintels, Inscribed Plaque `"崇圣寺"` & Curved Roof
  const cBeam1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.48, 5.0),
    materials.carvedLotusMarble
  );
  cBeam1.position.set(0, 5.55, 0);
  const cBeam2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.46, 5.0),
    materials.carvedLotusMarble
  );
  cBeam2.position.set(0, 7.15, 0);
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 1.02, 3.1),
    materials.plaqueChongsheng
  );
  plaque.position.set(0, 6.35, 0);

  const centerEave = createHipGableRoofGroup(THREE, materials, {
    spanX: 1.5,
    spanZ: 5.2,
    roofHeight: 1.05,
    overhang: 0.96,
    cornerLift: 0.38,
  });
  centerEave.position.set(0, 7.42, 0);
  group.add(cBeam1, cBeam2, plaque, centerEave);

  // Side Bay Lintels & Curved Eaves
  for (const sz of [-1, 1]) {
    const midZ = sz * 4.65;
    const sBeam1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 4.3),
      materials.carvedLotusMarble
    );
    sBeam1.position.set(0, 4.55, midZ);
    const sBeam2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.40, 4.3),
      materials.carvedLotusMarble
    );
    sBeam2.position.set(0, 5.85, midZ);
    const sideEave = createHipGableRoofGroup(THREE, materials, {
      spanX: 1.35,
      spanZ: 4.4,
      roofHeight: 0.88,
      overhang: 0.84,
      cornerLift: 0.32,
    });
    sideEave.position.set(0, 6.12, midZ);
    group.add(sBeam1, sBeam2, sideEave);
  }

  return group;
}

// ============================================================================
// 9. Double-Eave Octagonal Bell / Stele Pavilion (`南诏建极大钟楼与御碑重檐八角亭`)
// ============================================================================

export function createOctagonalBellPavilion(THREE, materials, { hasGiantBell = true } = {}) {
  const group = new THREE.Group();
  const octRot = Math.PI / 8;

  // Grounded Octagonal Stone Stylobate (-0.5m .. +0.92m)
  const sub = new THREE.Mesh(
    new THREE.CylinderGeometry(5.1, 5.3, 0.55, 8),
    materials.cangshanAshlarWall
  );
  sub.rotation.y = octRot;
  sub.position.y = -0.275;
  const stylobate = new THREE.Mesh(
    new THREE.CylinderGeometry(4.85, 5.05, 0.92, 8),
    materials.daliWhiteMarble
  );
  stylobate.rotation.y = octRot;
  stylobate.position.y = 0.46;
  stylobate.receiveShadow = true;
  group.add(sub, stylobate);

  // East & West 4-step access stairs
  for (const sx of [-1, 1]) {
    for (let s = 0; s < 4; s++) {
      const sh = ((s + 1) / 4) * 0.92;
      const st = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, sh + 0.2, 2.0),
        materials.daliWhiteMarble
      );
      st.position.set(sx * (5.75 - s * 0.34), (sh - 0.2) * 0.5, 0);
      group.add(st);
    }
  }

  // 8 Grounded Outer Columns (`y = 0.92 .. 4.52`) + 8 Grounded Inner Full-Height Columns (`y = 0.92 .. 6.82`)
  const floorY = 0.92;
  const colR = 3.85;
  const innerR = 2.55;
  const lowH = 3.60;
  const upH = 6.05;

  for (let i = 0; i < 8; i++) {
    const a = octRot + (i / 8) * Math.PI * 2;
    const ox = Math.cos(a) * colR;
    const oz = Math.sin(a) * colR;
    const ix = Math.cos(a) * innerR;
    const iz = Math.sin(a) * innerR;

    const pOut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.24, 12),
      materials.carvedLotusMarble
    );
    pOut.position.set(ox, floorY + 0.12, oz);
    const cOut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.22, lowH - 0.24, 12),
      materials.templeCinnabarColumn
    );
    cOut.position.set(ox, floorY + 0.24 + (lowH - 0.24) * 0.5, oz);
    cOut.castShadow = true;

    const pIn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.34, 0.24, 12),
      materials.carvedLotusMarble
    );
    pIn.position.set(ix, floorY + 0.12, iz);
    const cIn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.23, upH - 0.24, 12),
      materials.templeCinnabarColumn
    );
    cIn.position.set(ix, floorY + 0.24 + (upH - 0.24) * 0.5, iz);
    cIn.castShadow = true;

    group.add(pOut, cOut, pIn, cIn);
  }

  // Lower Octagonal Ring Beam + Concave Eave Skirt (`下檐八角飞檐`)
  const lowRing = new THREE.Mesh(
    new THREE.CylinderGeometry(colR + 0.18, colR + 0.18, 0.38, 8),
    materials.paintedBracketBeam
  );
  lowRing.rotation.y = octRot;
  lowRing.position.y = floorY + lowH;
  const lowEave = new THREE.Mesh(
    createConcavePolygonEaveGeo(THREE, {
      sides: 8,
      innerRadius: innerR * 0.96,
      outerRadius: colR + 1.48,
      dropY: 0.55,
      thickness: 0.14,
      cornerLift: 0.36,
      radialSegs: 5,
      sideSubdivs: 4,
      rotationOffset: octRot,
    }),
    materials.dianxiGreyTile
  );
  lowEave.position.y = floorY + lowH + 0.36;
  lowEave.castShadow = true;
  group.add(lowRing, lowEave);

  // Upper Octagonal Ring Beam, Plaque & Pointed Octagonal Roof (`上檐八角攒尖顶`)
  const upRing = new THREE.Mesh(
    new THREE.CylinderGeometry(innerR + 0.18, innerR + 0.18, 0.42, 8),
    materials.paintedBracketBeam
  );
  upRing.rotation.y = octRot;
  upRing.position.y = floorY + upH;

  const upEave = new THREE.Mesh(
    createConcavePolygonEaveGeo(THREE, {
      sides: 8,
      innerRadius: 0.16,
      outerRadius: innerR + 1.65,
      dropY: 2.35,
      thickness: 0.16,
      cornerLift: 0.44,
      radialSegs: 6,
      sideSubdivs: 4,
      rotationOffset: octRot,
    }),
    materials.dianxiGreyTile
  );
  upEave.position.y = floorY + upH + 2.48;
  upEave.castShadow = true;

  const finialTop = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.45, 0.18),
        new THREE.Vector2(0.32, 0.55),
        new THREE.Vector2(0.40, 0.88),
        new THREE.Vector2(0.08, 1.42),
        new THREE.Vector2(0, 1.65),
      ],
      14
    ),
    materials.gildedSpireBronze
  );
  finialTop.position.y = floorY + upH + 2.42;
  group.add(upRing, upEave, finialTop);

  if (hasGiantBell) {
    // Suspended Cast-Bronze Nanzhao Jianji Bell (`南诏建极大钟`)
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.72, 2.05),
      materials.plaqueJianji
    );
    plaque.position.set(innerR + 0.22, floorY + upH - 0.35, 0);

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 3.6),
      materials.dianxiChestnutTimber
    );
    beam.position.set(0, floorY + 4.25, 0);

    const bellPts = [
      new THREE.Vector2(0.96, 0.0),
      new THREE.Vector2(0.88, 0.45),
      new THREE.Vector2(0.82, 1.25),
      new THREE.Vector2(0.68, 1.95),
      new THREE.Vector2(0.28, 2.22),
      new THREE.Vector2(0.0, 2.25),
    ];
    const bellMesh = new THREE.Mesh(
      new THREE.LatheGeometry(bellPts, 20),
      materials.antiqueCastBronze
    );
    bellMesh.position.set(0, floorY + 1.55, 0);
    bellMesh.castShadow = true;

    const dragonLoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.07, 8, 14),
      materials.gildedSpireBronze
    );
    dragonLoop.position.set(0, floorY + 3.92, 0);

    group.add(plaque, beam, bellMesh, dragonLoop);
  } else {
    // Imperial Bixi Tortoise & Inscribed Stele (`龟趺御碑`)
    const stele = createYongzhenSteleMonument(THREE, materials, 0.84);
    stele.position.y = floorY;
    group.add(stele);
  }

  return group;
}

// ============================================================================
// 10. Ming-Dynasty `"永镇山川"` Bixi Tortoise Monument (`赑屃驼“永镇山川”巨碑`)
// ============================================================================

export function createYongzhenSteleMonument(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.34, 3.2),
    materials.daliWhiteMarble
  );
  plinth.position.y = 0.17;

  // Sculpted Bixi Dragon-Tortoise (`赑屃龟趺`)
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    materials.carvedLotusMarble
  );
  shell.scale.set(1.18, 0.72, 0.92);
  shell.position.set(0, 0.32, 0);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.48, 0.46),
    materials.carvedLotusMarble
  );
  head.position.set(1.22, 0.68, 0);

  // Upright Carved Stone Stele (`永镇山川碑身` facing East +X)
  const tabletBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 3.35, 1.56),
    materials.cangshanAshlarWall
  );
  tabletBody.position.set(-0.08, 2.52, 0);
  tabletBody.castShadow = true;

  const tabletFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 3.12),
    materials.yongzhenSteleFace
  );
  tabletFace.rotation.y = Math.PI * 0.5;
  tabletFace.position.set(0.12, 2.52, 0);

  // Coiled Dragon Cap (`盘龙碑首`)
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.86, 0.42, 12, 1, false, 0, Math.PI),
    materials.carvedLotusMarble
  );
  cap.rotation.z = Math.PI * 0.5;
  cap.rotation.y = Math.PI * 0.5;
  cap.position.set(-0.08, 4.20, 0);

  g.add(plinth, shell, head, tabletBody, tabletFace, cap);
  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// 11. Arched Cangshan Marble Lotus Bridge (`聚影池汉白玉拱桥`)
// ============================================================================

export function createLotusMarbleBridge(THREE, materials, { length = 15.0, width = 3.6, archRise = 1.65 } = {}) {
  const group = new THREE.Group();
  const segs = 16;

  // Grounded Stone Bridge Abutments (`两岸落地石桥台`)
  for (const sz of [-1, 1]) {
    const abutment = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.6, 2.2, 2.2),
      materials.daliWhiteMarble
    );
    abutment.position.set(0, -0.85, sz * (length * 0.5 - 0.6));
    group.add(abutment);
  }

  // Curved Arch Slabs + Carved Lotus Balustrades along Z
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const tm = (t0 + t1) * 0.5;
    const z0 = (t0 - 0.5) * length;
    const z1 = (t1 - 0.5) * length;
    const y0 = Math.sin(t0 * Math.PI) * archRise;
    const y1 = Math.sin(t1 * Math.PI) * archRise;
    const segLen = Math.hypot(z1 - z0, y1 - y0) + 0.06;
    const pitch = -Math.atan2(y1 - y0, z1 - z0);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.34, segLen),
      materials.daliWhiteMarble
    );
    deck.position.set(0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    deck.rotation.x = pitch;
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);

    if (i % 2 === 0) {
      for (const sx of [-1, 1]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.92, 0.18),
          materials.daliWhiteMarble
        );
        post.position.set(sx * (width * 0.5 - 0.14), Math.sin(tm * Math.PI) * archRise + 0.52, (z0 + z1) * 0.5);
        const lotus = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 8, 8),
          materials.carvedLotusMarble
        );
        lotus.position.set(post.position.x, post.position.y + 0.52, post.position.z);
        group.add(post, lotus);
      }
    }

    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.44, segLen),
        materials.carvedLotusMarble
      );
      rail.position.set(sx * (width * 0.5 - 0.14), (y0 + y1) * 0.5 + 0.42, (z0 + z1) * 0.5);
      rail.rotation.x = pitch;
      group.add(rail);
    }
  }

  return group;
}

// ============================================================================
// 12. Tang-Nanzhao Stone Lantern, Bronze Censer, Yunnan Pines & Dali Camellias
// ============================================================================

export function createDaliStoneLantern(THREE, materials) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 0.36, 6),
    materials.daliWhiteMarble
  );
  base.position.y = 0.18;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.24, 1.35, 6),
    materials.carvedLotusMarble
  );
  shaft.position.y = 1.03;
  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.32, 0.22, 6),
    materials.daliWhiteMarble
  );
  tray.position.y = 1.80;
  const lampCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.30, 0.52, 6),
    materials.lanternGlow
  );
  lampCore.position.y = 2.16;
  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 0.52, 6),
    materials.dianxiGreyTile
  );
  cap.position.y = 2.66;
  const jewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    materials.gildedSpireBronze
  );
  jewel.position.y = 2.98;
  g.add(base, shaft, tray, lampCore, cap, jewel);
  return g;
}

export function createBronzeRitualCenser(THREE, materials) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.04, 0.32, 8),
    materials.daliWhiteMarble
  );
  plinth.position.y = 0.16;

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.08, 0.72, 8),
      materials.antiqueCastBronze
    );
    leg.position.set(Math.cos(a) * 0.48, 0.66, Math.sin(a) * 0.48);
    g.add(leg);
  }

  const cauldron = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 16, 12),
    materials.antiqueCastBronze
  );
  cauldron.scale.set(1.0, 0.74, 1.0);
  cauldron.position.y = 1.28;

  const spireLid = new THREE.Mesh(
    new THREE.ConeGeometry(0.58, 0.75, 8),
    materials.patinaBronze
  );
  spireLid.position.y = 1.98;

  g.add(plinth, cauldron, spireLid);
  return g;
}

export function createYunnanPineTree(THREE, materials, { height = 9.5, seed = 1.0 } = {}) {
  const g = new THREE.Group();
  const bend = Math.sin(seed * 3.7) * 0.65;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.35, 0),
    new THREE.Vector3(bend * 0.3, height * 0.35, bend * 0.2),
    new THREE.Vector3(bend * 0.8, height * 0.68, -bend * 0.25),
    new THREE.Vector3(bend * 0.45, height * 0.94, 0.1),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 10, 0.28, 7, false),
    materials.pineBark
  );
  trunk.castShadow = true;
  g.add(trunk);

  // Layered Flat-Topped Yunnan Pine Cloud Pads (`滇松层云冠`)
  const pads = [
    { x: bend * 0.45, y: height * 0.98, z: 0.1, r: 2.35, sy: 0.42 },
    { x: bend * 0.8 + 1.15, y: height * 0.78, z: 0.65, r: 1.95, sy: 0.38 },
    { x: bend * 0.6 - 1.25, y: height * 0.72, z: -0.75, r: 2.05, sy: 0.38 },
    { x: bend * 0.3 + 0.85, y: height * 0.56, z: -1.05, r: 1.65, sy: 0.36 },
  ];
  for (const p of pads) {
    const pad = new THREE.Mesh(
      new THREE.DodecahedronGeometry(p.r, 1),
      materials.yunnanPineNeedles
    );
    pad.scale.set(1.15, p.sy, 1.05);
    pad.position.set(p.x, p.y, p.z);
    pad.castShadow = true;
    g.add(pad);
  }
  return g;
}

export function createDaliCamelliaBush(THREE, materials, { scale = 1.0, pink = false } = {}) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.16, 0.72, 6),
    materials.pineBark
  );
  stem.position.y = 0.22;
  g.add(stem);

  const mounds = [
    [0, 0.82, 0, 0.92],
    [0.52, 0.68, 0.36, 0.68],
    [-0.48, 0.66, -0.34, 0.72],
    [0.24, 0.64, -0.52, 0.64],
  ];
  for (const [mx, my, mz, mr] of mounds) {
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(mr, 1),
      materials.camelliaLeaf
    );
    foliage.scale.set(1.08, 0.82, 1.08);
    foliage.position.set(mx, my, mz);
    foliage.castShadow = true;
    g.add(foliage);
  }

  // Famous Dali Camellia Blossoms (`大理山茶花 · 恨天高 / 朱砂紫袍`)
  const bloomMat = pink ? materials.camelliaPinkBloom : materials.camelliaCrimsonBloom;
  for (let b = 0; b < 9; b++) {
    const a = (b / 9) * Math.PI * 2 + 0.3;
    const br = 0.58 + (b % 3) * 0.22;
    const by = 0.72 + ((b * 5) % 4) * 0.16;
    const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), bloomMat);
    blossom.position.set(Math.cos(a) * br, by, Math.sin(a) * br);
    g.add(blossom);
  }

  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// 13. Snow-Capped Cangshan Mountain Peak (`点苍山十九峰积雪山峦`)
// ============================================================================

export function createCangshanSnowPeak(
  THREE,
  materials,
  { radius = 64, height = 82, snowLine = 0.64, seed = 1.0 } = {}
) {
  const geo = new THREE.ConeGeometry(radius, height, 28, 14, true);
  geo.translate(0, height * 0.5 - 2.0, 0);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colBase = new THREE.Color(0x284338); // Deep Cangshan fir green
  const colMid = new THREE.Color(0x4a5e63); // Alpine slate granite
  const colSnow = new THREE.Color(0xf1f5fa); // Eternal Cangshan snow (`苍山雪`)
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, (vy + 2.0) / height));
    const ang = Math.atan2(vz, vx);

    // Sculpted alpine ridges & glacial ravines (`十八溪沟壑与山脊棱线`)
    const ridgeNoise =
      Math.sin(ang * 5.0 + seed * 2.1) * 0.16 +
      Math.cos(ang * 9.0 - seed * 1.4) * 0.09 +
      Math.sin(hNorm * 8.0 + ang * 3.0) * 0.06;
    const radialScale = 1.0 + ridgeNoise * (1.0 - hNorm * 0.45);
    vx *= radialScale;
    vz *= radialScale;
    pos.setXYZ(i, vx, vy, vz);

    const snowThreshold = snowLine + Math.sin(ang * 6.0 + seed) * 0.07;
    if (hNorm < snowThreshold - 0.16) {
      tmpCol.copy(colBase).lerp(colMid, hNorm / Math.max(0.1, snowThreshold - 0.16));
    } else if (hNorm < snowThreshold) {
      const st = (hNorm - (snowThreshold - 0.16)) / 0.16;
      tmpCol.copy(colMid).lerp(colSnow, st * st);
    } else {
      tmpCol.copy(colSnow);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.cangshanPeakVertex);
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================================
// 14. Erhai White-Sail Wooden Boat & Soaring Waterfowl (`洱海白帆木船与白鹭`)
// ============================================================================

export function createErhaiSailboat(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();

  // Traditional Bai curved wooden hull (`洱海木船`)
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.55, 5.4),
    materials.sailboatHull
  );
  hull.position.y = 0.22;
  const prowF = new THREE.Mesh(
    new THREE.ConeGeometry(0.86, 1.55, 4),
    materials.sailboatHull
  );
  prowF.rotation.x = Math.PI * 0.44;
  prowF.rotation.y = Math.PI * 0.25;
  prowF.position.set(0, 0.42, 3.15);

  const prowB = prowF.clone();
  prowB.rotation.x = -Math.PI * 0.44;
  prowB.position.set(0, 0.40, -3.15);

  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 2.0, 8, 1, false, 0, Math.PI),
    materials.dianxiChestnutTimber
  );
  canopy.rotation.z = Math.PI * 0.5;
  canopy.rotation.y = Math.PI * 0.5;
  canopy.position.set(0, 0.50, -0.35);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 5.8, 8),
    materials.dianxiChestnutTimber
  );
  mast.position.set(0, 3.05, 0.55);

  // Billowing Bai lugsail (`洱海风帆`)
  const sailGeo = new THREE.PlaneGeometry(2.3, 4.4, 6, 8);
  const sPos = sailGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const sy = sPos.getY(i);
    const sx = sPos.getX(i);
    const billow = Math.cos((sy / 2.2) * Math.PI * 0.45) * Math.cos((sx / 1.15) * Math.PI * 0.45) * 0.42;
    sPos.setZ(i, billow);
  }
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, materials.sailboatCanvas);
  sail.position.set(0.15, 3.25, 0.55);
  sail.rotation.y = 0.36;

  // Bow lantern
  const bowLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    materials.lanternGlow
  );
  bowLamp.position.set(0, 0.92, 3.45);

  g.add(hull, prowF, prowB, canopy, mast, sail, bowLamp);
  g.scale.setScalar(scale);
  return g;
}

export function createErhaiEgretBird(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, 0.52, 4, 8),
    materials.egretWhite
  );
  body.rotation.x = Math.PI * 0.5;

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 0.36, 6),
    materials.egretWhite
  );
  neck.position.set(0, 0.12, 0.34);
  neck.rotation.x = 0.55;

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.035, 0.22, 5),
    materials.gildedSpireBronze
  );
  beak.position.set(0, 0.22, 0.54);
  beak.rotation.x = Math.PI * 0.48;

  const wingL = new THREE.Group();
  const wMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.03, 0.34), materials.egretWhite);
  wMeshL.position.x = -0.44;
  wingL.add(wMeshL);

  const wingR = new THREE.Group();
  const wMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.03, 0.34), materials.egretWhite);
  wMeshR.position.x = 0.44;
  wingR.add(wMeshR);

  g.add(body, neck, beak, wingL, wingR);
  g.scale.setScalar(scale);
  g.userData = { wingL, wingR };
  return g;
}
