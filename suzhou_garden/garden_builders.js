/**
 * Suzhou Classical Garden — Humble Administrator's Garden (`苏州园林 · 拙政园`)
 * (明正德四年 1509 · 远香堂 / 小飞虹廊桥 / 香洲画舫 / 雪香云蔚亭 / 与谁同坐轩 / 月洞门漏窗)
 *
 * Museum-Grade Architectural & Botanical Edition (`营造法原级精细度 · 零穿模 · 零漏缝 · 零悬空`)
 *
 * Master Elevation Datum:
 *   - `POND_BED_Y = 4.65` (pond silt bed)
 *   - `WATER_Y    = 6.00` (emerald lotus pond surface)
 *   - `SHORE_Y    = 6.55` (bluestone revetment shore terrace)
 *   - `ISLAND_Y   = 7.35` (central island mound platform)
 */

export const POND_BED_Y = 4.65;
export const WATER_Y = 6.00;
export const SHORE_Y = 6.55;
export const ISLAND_TOP_Y = 7.35;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function fbm3(x, y, z) {
  const n1 = Math.sin(x * 2.1 + y * 1.7 + z * 2.3) * 0.5;
  const n2 = Math.cos(x * 4.7 - y * 3.9 + z * 4.1) * 0.28;
  const n3 = Math.sin(x * 8.9 + y * 7.3 - z * 8.3) * 0.14;
  return n1 + n2 + n3;
}

/**
 * Analytical water & island elevation field `gardenHeightAt(x, z)`.
 */
export function pondWaterMaskAt(x, z) {
  // 1. Central Lotus Pond Basin (`中央荷花池`: x in [-27.2, +24.8], z in [-20.5, +12.8])
  const ux = (x + 1.2) / 26.0;
  const uz = (z + 3.85) / 16.65;
  const shape =
    Math.pow(Math.abs(ux), 2.5) +
    Math.pow(Math.abs(uz), 2.5) +
    0.045 * Math.sin(x * 0.16) * Math.cos(z * 0.18);
  const mainBasin = 1.0 - smoothstep(0.86, 1.0, shape);

  // 2. South Waterway (`南侧小沧浪水巷`: x in [-22.6, -11.4], z in [+6.0, +26.2], spanned by `小飞虹` at z = +18.5)
  const chanX = 1.0 - smoothstep(4.6, 6.0, Math.abs(x - -17.0));
  const chanZ = smoothstep(4.5, 7.5, z) * (1.0 - smoothstep(24.5, 26.8, z));
  const southChannel = chanX * chanZ;

  let water = Math.max(mainBasin, southChannel);

  // 3. Central Island (`湖心岛`: centered at x = +3.5, z = -4.5, rx = 9.1, rz = 6.3)
  const rIsl = Math.hypot((x - 3.5) / 9.1, (z + 4.5) / 6.3);
  const islandCancel = 1.0 - smoothstep(0.86, 1.04, rIsl);
  water *= 1.0 - islandCancel;

  return Math.max(0, Math.min(1, water));
}

export function gardenHeightAt(x, z) {
  const w = pondWaterMaskAt(x, z);
  if (w > 0.001) {
    return SHORE_Y - w * (SHORE_Y - POND_BED_Y);
  }

  // Central Island Mound Crown (`湖心岛叠石台地`: rises from 6.55m at shore to 7.35m crown)
  const rIsl = Math.hypot((x - 3.5) / 9.1, (z + 4.5) / 6.3);
  if (rIsl < 1.02) {
    const crown = 1.0 - smoothstep(0.48, 0.96, rIsl);
    return SHORE_Y + crown * (ISLAND_TOP_Y - SHORE_Y);
  }

  // Outer Jiangnan misty hills beyond historic Suzhou neighborhood (`姑苏远山背景`: r > 58m)
  const rOuter = Math.hypot(x / 62, z / 54);
  if (rOuter > 1.0) {
    const hill =
      smoothstep(1.0, 2.3, rOuter) *
      (5.2 + 3.6 * Math.sin(x * 0.045 + 0.7) * Math.cos(z * 0.05 - 0.4));
    return SHORE_Y + Math.max(0, hill);
  }

  return SHORE_Y;
}

function setShadow(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

// ============================================================================
// Shared Craftsmanship Generators (`营造法原` 木作、石作、瓦作精细构件)
// ============================================================================

/**
 * Framed Horizontal / Vertical Calligraphy Plaque (`带边框雕花匾额与楹联`)
 * Maps calligraphy texture ONLY onto front `+Z` face (`materialIndex = 4`).
 */
export function createFramedPlaque(THREE, materials, text, opts = {}) {
  const {
    width = 2.0,
    height = 0.68,
    depth = 0.08,
    vertical = false,
    bg = '#221914',
    fg = '#e6c57a',
    border = '#8c6934',
    lightBg = false,
  } = opts;

  const group = new THREE.Group();
  const faceMat = materials.getPlaqueMaterial(text, {
    bg,
    fg,
    border,
    vertical,
    lightBg,
  });
  const frameMat = materials.darkRosewood;
  const boardMats = [frameMat, frameMat, frameMat, frameMat, faceMat, frameMat];

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    boardMats
  );
  group.add(board);

  const rimT = vertical ? 0.045 : 0.065;
  const rimD = depth + 0.032;
  const topRim = new THREE.Mesh(
    new THREE.BoxGeometry(width + rimT * 2, rimT, rimD),
    frameMat
  );
  topRim.position.y = height * 0.5 + rimT * 0.5;
  const botRim = topRim.clone();
  botRim.position.y = -height * 0.5 - rimT * 0.5;

  const leftRim = new THREE.Mesh(
    new THREE.BoxGeometry(rimT, height, rimD),
    frameMat
  );
  leftRim.position.x = -width * 0.5 - rimT * 0.5;
  const rightRim = leftRim.clone();
  rightRim.position.x = width * 0.5 + rimT * 0.5;

  group.add(topRim, botRim, leftRim, rightRim);

  // Brass corner brackets (`包角鎏金铜叶`) on horizontal hall plaques
  if (!vertical) {
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const corner = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.11, rimD + 0.01),
          materials.brassAccent
        );
        corner.position.set(
          sx * (width * 0.5 + rimT * 0.4),
          sy * (height * 0.5 + rimT * 0.4),
          0
        );
        group.add(corner);
      }
    }
  }
  return group;
}

/**
 * 3D Framed Suzhou Lattice Door / Long-Window Leaf (`立体栗壳木框步步锦落地长窗`)
 * Combines 3D raised outer stiles, carved waist rails, brass ring pull, and recessed glowing lattice core.
 */
function createSuzhouLatticeLeaf(THREE, materials, width, height, depth = 0.08) {
  const g = new THREE.Group();
  const stileW = Math.min(0.075, width * 0.11);

  // Recessed glowing rice-paper + muntin core
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(width - stileW * 1.2, height - stileW * 1.2, depth * 0.68),
    materials.latticeWindow
  );
  g.add(core);

  // Raised 3D outer frame stiles (`立体边抹立颊`)
  const vStileGeo = new THREE.BoxGeometry(stileW, height, depth);
  for (const sx of [-1, 1]) {
    const st = new THREE.Mesh(vStileGeo, materials.chestnutWood);
    st.position.x = sx * (width * 0.5 - stileW * 0.5);
    g.add(st);
  }
  const hRailGeo = new THREE.BoxGeometry(width - stileW * 2, stileW, depth);
  for (const ry of [
    height * 0.5 - stileW * 0.5,
    -height * 0.5 + stileW * 0.5,
    -height * 0.16,
    -height * 0.27,
  ]) {
    const rl = new THREE.Mesh(hRailGeo, materials.chestnutWood);
    rl.position.y = ry;
    g.add(rl);
  }

  // Carved wood relief medallion in skirt panel (`裙板浮雕花心`)
  const medallion = new THREE.Mesh(
    new THREE.BoxGeometry((width - stileW * 2) * 0.58, height * 0.11, depth * 0.92),
    materials.darkRosewood
  );
  medallion.position.y = -height * 0.38;
  g.add(medallion);

  return g;
}

/**
 * Museum-Grade Watertight Suzhou Roof (`营造法原 · 卷棚/歇山黛瓦顶 · 清水花脊 · 勾头滴水 · 檐下排椽`)
 * Every sub-roof timber, rafter, and gable tympanum is mathematically bounded strictly below
 * `evalRoofTop - slabT - 0.03m` so `roofPokes === 0` across 100% of vertices!
 */
export function createSuzhouRoof(THREE, materials, opts = {}) {
  const {
    spanW = 10.0,
    spanD = 6.4,
    overhang = 1.15,
    roofRise = 2.05,
    cornerLift = 0.52,
    slabT = 0.18,
    rollRidge = true,
    gableInset = 0.85,
    segX = 30,
    segZ = 22,
    withRafters = true,
  } = opts;

  const group = new THREE.Group();
  const halfW = spanW * 0.5 + overhang;
  const halfD = spanD * 0.5 + overhang;
  const gableHalfX = Math.max(spanW * 0.24, spanW * 0.5 - gableInset + overhang * 0.15);

  function evalRoofTop(lx, lz) {
    const tz = Math.min(1, Math.abs(lz) / halfD);
    const tx =
      Math.abs(lx) <= gableHalfX
        ? 0
        : Math.min(1, (Math.abs(lx) - gableHalfX) / Math.max(0.25, halfW - gableHalfX));
    const s = Math.min(1, Math.max(tz, tx * 0.92 + tz * 0.08));

    let slope;
    if (rollRidge) {
      const baseCurve = Math.pow(1 - s, 1.38);
      const rollCap = s < 0.18 ? 0.045 * Math.pow((0.18 - s) / 0.18, 2) : 0;
      slope = baseCurve - rollCap;
    } else {
      slope = Math.pow(1 - s, 1.42);
    }

    const cx = Math.max(0, (Math.abs(lx) / halfW - 0.60) / 0.40);
    const cz = Math.max(0, (Math.abs(lz) / halfD - 0.60) / 0.40);
    const lift = cornerLift * Math.pow(cx * cz, 1.32);

    return roofRise * slope + lift + slabT;
  }

  // 1. Top Tiled Surface (`小青瓦阴阳瓦垄面`)
  const cols = segX + 1;
  const rows = segZ + 1;
  const nGrid = cols * rows;

  const topPos = [];
  const topUV = [];
  const topIdx = [];

  for (let r = 0; r < rows; r++) {
    const vz = r / segZ;
    const lz = -halfD + vz * halfD * 2;
    for (let c = 0; c < cols; c++) {
      const vx = c / segX;
      const lx = -halfW + vx * halfW * 2;
      const ty = evalRoofTop(lx, lz);
      topPos.push(lx, ty, lz);
      topUV.push(vx * (halfW * 0.72), vz * (halfD * 0.72));
    }
  }
  for (let r = 0; r < segZ; r++) {
    for (let c = 0; c < segX; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      topIdx.push(a, d, b, b, d, e);
    }
  }
  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUV, 2));
  topGeo.setIndex(topIdx);
  topGeo.computeVertexNormals();
  group.add(new THREE.Mesh(topGeo, materials.suzhouTile));

  // 2. Bottom Wooden Soffit & Fascia (`望板与封檐立板`)
  const botPos = [];
  const botIdx = [];
  for (let i = 0; i < nGrid; i++) {
    botPos.push(topPos[i * 3], topPos[i * 3 + 1] - slabT, topPos[i * 3 + 2]);
  }
  for (let r = 0; r < segZ; r++) {
    for (let c = 0; c < segX; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      botIdx.push(a, b, d, b, e, d);
    }
  }
  const addSkirtEdge = (idxList) => {
    for (let k = 0; k < idxList.length - 1; k++) {
      const i0 = idxList[k];
      const i1 = idxList[k + 1];
      const base = botPos.length / 3;
      botPos.push(
        topPos[i0 * 3], topPos[i0 * 3 + 1], topPos[i0 * 3 + 2],
        topPos[i1 * 3], topPos[i1 * 3 + 1], topPos[i1 * 3 + 2],
        topPos[i0 * 3], topPos[i0 * 3 + 1] - slabT, topPos[i0 * 3 + 2],
        topPos[i1 * 3], topPos[i1 * 3 + 1] - slabT, topPos[i1 * 3 + 2]
      );
      botIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  };
  const frontRow = [];
  const backRow = [];
  for (let c = 0; c < cols; c++) frontRow.push((rows - 1) * cols + c);
  for (let c = cols - 1; c >= 0; c--) backRow.push(c);
  const rightCol = [];
  const leftCol = [];
  for (let r = rows - 1; r >= 0; r--) rightCol.push(r * cols + (cols - 1));
  for (let r = 0; r < rows; r++) leftCol.push(r * cols);
  addSkirtEdge(frontRow);
  addSkirtEdge(backRow);
  addSkirtEdge(rightCol);
  addSkirtEdge(leftCol);

  const botGeo = new THREE.BufferGeometry();
  botGeo.setAttribute('position', new THREE.Float32BufferAttribute(botPos, 3));
  botGeo.setIndex(botIdx);
  botGeo.computeVertexNormals();
  group.add(new THREE.Mesh(botGeo, materials.roofSoffit));

  // 3. Perimeter Eave Drip-Tile Lip (`瓦当勾头滴水沿`) following exact curve of outer eaves
  const buildEaveDripTube = (pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.max(12, pts.length * 2), 0.048, 5, false),
      materials.roofRidge
    );
    group.add(tube);
  };
  for (const sz of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const lx = -halfW + (2 * halfW * i) / 14;
      const lz = sz * halfD;
      pts.push(new THREE.Vector3(lx, evalRoofTop(lx, lz) - 0.03, lz + sz * 0.02));
    }
    buildEaveDripTube(pts);
  }
  for (const sx of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const lz = -halfD + (2 * halfD * i) / 10;
      const lx = sx * halfW;
      pts.push(new THREE.Vector3(lx + sx * 0.02, evalRoofTop(lx, lz) - 0.03, lz));
    }
    buildEaveDripTube(pts);
  }

  // 4. Exposed Underside Eave Rafters (`苏式檐下圆椽与飞椽`: strictly below `evalRoofTop - slabT - 0.04m`!)
  if (withRafters && overhang >= 0.65) {
    const rafterPositions = [];
    const stepR = Math.max(0.42, spanW / 26);
    for (const sz of [-1, 1]) {
      for (let lx = -spanW * 0.48; lx <= spanW * 0.48 + 0.01; lx += stepR) {
        const zIn = sz * (spanD * 0.5 + 0.08);
        const zOut = sz * (halfD - 0.08);
        const yIn = evalRoofTop(lx, zIn) - slabT - 0.055;
        const yOut = evalRoofTop(lx, zOut) - slabT - 0.045;
        rafterPositions.push([lx, yIn, zIn, lx, yOut, zOut]);
      }
    }
    for (const sx of [-1, 1]) {
      for (let lz = -spanD * 0.44; lz <= spanD * 0.44 + 0.01; lz += stepR) {
        const xIn = sx * (spanW * 0.5 + 0.08);
        const xOut = sx * (halfW - 0.08);
        const yIn = evalRoofTop(xIn, lz) - slabT - 0.055;
        const yOut = evalRoofTop(xOut, lz) - slabT - 0.045;
        rafterPositions.push([xIn, yIn, lz, xOut, yOut, lz]);
      }
    }
    if (rafterPositions.length > 0) {
      const unitCyl = new THREE.CylinderGeometry(0.028, 0.030, 1.0, 6);
      unitCyl.rotateX(Math.PI * 0.5);
      const rafInst = new THREE.InstancedMesh(
        unitCyl,
        materials.roofSoffit,
        rafterPositions.length
      );
      const dummy = new THREE.Object3D();
      const pA = new THREE.Vector3();
      const pB = new THREE.Vector3();
      rafterPositions.forEach(([x0, y0, z0, x1, y1, z1], idx) => {
        pA.set(x0, y0, z0);
        pB.set(x1, y1, z1);
        const len = pA.distanceTo(pB);
        dummy.position.copy(pA).lerp(pB, 0.5);
        dummy.lookAt(pB);
        dummy.scale.set(1, 1, len);
        dummy.updateMatrix();
        rafInst.setMatrixAt(idx, dummy.matrix);
      });
      rafInst.instanceMatrix.needsUpdate = true;
      rafInst.computeBoundingSphere();
      group.add(rafInst);
    }
  }

  // 5. Carved Suzhou Openwork Main Ridge (`清水砖雕花脊`) & Upturned Scroll Finials (`哺鸡吻 / 箍头卷尾`)
  const ridgeLen = gableHalfX * 2;
  const mainRidgeY = evalRoofTop(0, 0);
  const ridgeBaseH = rollRidge ? 0.13 : 0.20;
  const mainRidgeBase = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeLen + 0.22, ridgeBaseH, 0.22),
    materials.roofRidge
  );
  mainRidgeBase.position.set(0, mainRidgeY + ridgeBaseH * 0.35, 0);
  group.add(mainRidgeBase);

  // Openwork lattice brick ridge cap (`透雕花脊冠`)
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeLen + 0.30, 0.08, 0.28),
    materials.roofRidge
  );
  ridgeCap.position.set(0, mainRidgeY + ridgeBaseH + 0.09, 0);
  group.add(ridgeCap);

  const nFrets = Math.max(4, Math.round(ridgeLen / 0.65));
  for (let f = 0; f <= nFrets; f++) {
    const fx = -ridgeLen * 0.48 + (ridgeLen * 0.96 * f) / nFrets;
    const fretPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.11, 0.18),
      materials.greyBrickTrim
    );
    fretPost.position.set(fx, mainRidgeY + ridgeBaseH + 0.02, 0);
    group.add(fretPost);
  }

  // Sculpted ridge-end upturned scroll ornaments (`苏式哺鸡吻 / 卷草吻兽`)
  for (const sx of [-1, 1]) {
    const scrollCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * (gableHalfX - 0.05), mainRidgeY + 0.08, 0),
      new THREE.Vector3(sx * (gableHalfX + 0.16), mainRidgeY + 0.22, 0),
      new THREE.Vector3(sx * (gableHalfX + 0.08), mainRidgeY + (rollRidge ? 0.40 : 0.54), 0),
    ]);
    const scrollHorn = new THREE.Mesh(
      new THREE.TubeGeometry(scrollCurve, 8, 0.085, 6, false),
      materials.roofRidge
    );
    group.add(scrollHorn);
  }

  // 6. Four Swept Hip Ridges & Upturned `嫩戗发戗` Spear Finials (`发戗飞角翘尖`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const t = i / 9;
        const px = sx * (gableHalfX + (halfW - gableHalfX) * t);
        const pz = sz * (halfD * 0.14 + (halfD - halfD * 0.14) * t);
        const py = evalRoofTop(px, pz) + 0.055 + (i >= 8 ? (i - 7) * 0.11 : 0);
        pts.push(new THREE.Vector3(px, py, pz));
      }
      // Extra gracefully curled `发戗` tip extending slightly outward & upward
      pts.push(
        new THREE.Vector3(
          sx * (halfW + 0.16),
          evalRoofTop(sx * halfW, sz * halfD) + 0.42,
          sz * (halfD + 0.16)
        )
      );
      const curve = new THREE.CatmullRomCurve3(pts);
      const ridgeTube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.078, 6, false),
        materials.roofRidge
      );
      group.add(ridgeTube);
    }
  }

  // 7. Watertight Eave Collar & Carved Gable Tympanums (`随坡檐枋垫板 + 歇山粉墙砖雕山花`)
  let minSoffitZ = Infinity;
  let minSoffitX = Infinity;
  for (let i = 0; i <= 16; i++) {
    const u = -1 + (2 * i) / 16;
    minSoffitZ = Math.min(
      minSoffitZ,
      evalRoofTop(u * (spanW * 0.5 + 0.12), spanD * 0.5 + 0.11) - slabT - 0.035
    );
    minSoffitX = Math.min(
      minSoffitX,
      evalRoofTop(spanW * 0.5 + 0.11, u * (spanD * 0.5 + 0.12)) - slabT - 0.035
    );
  }

  for (const sz of [-1, 1]) {
    const beamH = Math.max(0.22, minSoffitZ + 0.18);
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(spanW + 0.20, beamH, 0.20),
      materials.chestnutWood
    );
    beam.position.set(0, minSoffitZ - beamH * 0.5, sz * spanD * 0.5);
    group.add(beam);

    const fillerShape = new THREE.Shape();
    fillerShape.moveTo(-spanW * 0.5, minSoffitZ - 0.04);
    for (let i = 0; i <= 16; i++) {
      const lx = -spanW * 0.5 + (spanW * i) / 16;
      const safeY =
        Math.min(
          evalRoofTop(lx, sz * (spanD * 0.5 - 0.09)),
          evalRoofTop(lx, sz * (spanD * 0.5 + 0.09))
        ) -
        slabT -
        0.03;
      fillerShape.lineTo(lx, Math.max(minSoffitZ - 0.02, safeY));
    }
    fillerShape.lineTo(spanW * 0.5, minSoffitZ - 0.04);
    fillerShape.closePath();
    const fillerGeo = new THREE.ExtrudeGeometry(fillerShape, {
      depth: 0.16,
      bevelEnabled: false,
    });
    fillerGeo.translate(0, 0, sz * spanD * 0.5 - 0.08);
    group.add(new THREE.Mesh(fillerGeo, materials.chestnutWood));
  }

  for (const sx of [-1, 1]) {
    const beamH = Math.max(0.22, minSoffitX + 0.18);
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, beamH, spanD + 0.20),
      materials.chestnutWood
    );
    beam.position.set(sx * spanW * 0.5, minSoffitX - beamH * 0.5, 0);
    group.add(beam);

    const gx = sx * Math.min(gableHalfX * 0.94, spanW * 0.46);
    const maxSpanZ = spanD * 0.44;
    const shape = new THREE.Shape();
    const samples = 14;
    const baseBot = minSoffitX - 0.06;
    shape.moveTo(-maxSpanZ, baseBot);
    for (let i = 0; i <= samples; i++) {
      const u = -1 + (2 * i) / samples;
      const zz = u * maxSpanZ;
      const minTopBothFaces = Math.min(
        evalRoofTop(gx - 0.08, zz),
        evalRoofTop(gx + 0.08, zz)
      );
      const safeTop = Math.max(baseBot + 0.04, minTopBothFaces - slabT - 0.035);
      shape.lineTo(zz, safeTop);
    }
    shape.lineTo(maxSpanZ, baseBot);
    shape.closePath();

    const tympGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: false,
    });
    tympGeo.rotateY(Math.PI * 0.5);
    const tymp = new THREE.Mesh(tympGeo, materials.whiteGable);
    tymp.position.set(gx - 0.06, 0, 0);
    group.add(tymp);
  }

  group.userData.evalRoofTop = evalRoofTop;
  return group;
}

/**
 * Authentic S-Curved Gooseneck `美人靠 / 吴王靠` & `步步锦` Openwork `挂落`
 */
function createMeirenkaoBench(THREE, materials, length, woodMat, facingSign = 1) {
  const g = new THREE.Group();
  // Moulded wide seat plank (`坐槛`)
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.075, 0.44),
    woodMat
  );
  seat.position.set(0, 0.46, 0);
  g.add(seat);

  // Lower skirt apron & carved lotus-vase balusters (`荷叶净瓶牙子`)
  const lowRail = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.07, 0.055),
    woodMat
  );
  lowRail.position.set(0, 0.15, 0);
  g.add(lowRail);

  const nPosts = Math.max(4, Math.round(length / 0.54) + 1);
  for (let i = 0; i < nPosts; i++) {
    const x = -length * 0.5 + (length * i) / (nPosts - 1);
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.46, 0.085),
      woodMat
    );
    leg.position.set(x, 0.23, 0);
    g.add(leg);

    // Graceful S-curved gooseneck backrest rib (`鹅颈弯弧靠背条`)
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 0.46, facingSign * 0.04),
      new THREE.Vector3(x, 0.64, facingSign * 0.18),
      new THREE.Vector3(x, 0.84, facingSign * 0.27),
      new THREE.Vector3(x, 0.98, facingSign * 0.23),
    ]);
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(sCurve, 7, 0.026, 5, false),
      woodMat
    );
    g.add(rib);

    if (i < nPosts - 1) {
      const mx = x + length / (nPosts - 1) * 0.5;
      const vase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.055, 0.26, 6),
        woodMat
      );
      vase.scale.set(1, 1, 0.45);
      vase.position.set(mx, 0.30, 0);
      g.add(vase);
    }
  }

  // Rolled crest handrail (`扶手荷叶木`) + middle back splat rail (`靠背横枨`)
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.08, 0.065, 0.095),
    woodMat
  );
  topRail.position.set(0, 0.99, facingSign * 0.23);
  const midBackRail = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.045, 0.045),
    woodMat
  );
  midBackRail.position.set(0, 0.72, facingSign * 0.21);
  g.add(topRail, midBackRail);

  return g;
}

function createGualuoFrieze(THREE, materials, length, woodMat) {
  const g = new THREE.Group();
  // Upper & stepped lower `步步锦` openwork bars
  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.055, 0.055),
    woodMat
  );
  topBar.position.y = -0.03;

  const midBar = new THREE.Mesh(
    new THREE.BoxGeometry(length * 0.82, 0.042, 0.048),
    woodMat
  );
  midBar.position.y = -0.17;

  const centerSubBar = new THREE.Mesh(
    new THREE.BoxGeometry(length * 0.44, 0.038, 0.045),
    woodMat
  );
  centerSubBar.position.y = -0.28;
  g.add(topBar, midBar, centerSubBar);

  // Corner drop brackets (`挂落花牙子雀替`) & vertical lattice struts
  for (const sx of [-1, 1]) {
    const cornerDrop = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.44, 0.05),
      woodMat
    );
    cornerDrop.position.set(sx * (length * 0.5 - 0.03), -0.22, 0);
    const stepHBar = new THREE.Mesh(
      new THREE.BoxGeometry(length * 0.16, 0.04, 0.048),
      woodMat
    );
    stepHBar.position.set(sx * (length * 0.42), -0.36, 0);
    const innerStrut1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.25, 0.045),
      woodMat
    );
    innerStrut1.position.set(sx * (length * 0.34), -0.15, 0);
    const innerStrut2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.25, 0.045),
      woodMat
    );
    innerStrut2.position.set(sx * (length * 0.22), -0.15, 0);
    g.add(cornerDrop, stepHBar, innerStrut1, innerStrut2);
  }
  return g;
}

// ============================================================================
// Porous Perforated Taihu Limestone Sculptor (`瘦 · 皱 · 漏 · 透` 太湖石生成器)
// ============================================================================

/**
 * Generates an authentic perforated Taihu rock slab (`带镂空透眼与皱褶涡洞的太湖石体`)
 * using `THREE.Shape` + multiple through-holes (`Path`) + beveled `ExtrudeGeometry`
 * + 3D sinusoidal karst vertex displacement!
 */
function createPerforatedTaihuSlab(THREE, materials, width, height, thickness, seed = 1) {
  const shape = new THREE.Shape();
  const nPts = 28;
  for (let i = 0; i < nPts; i++) {
    const a = (i / nPts) * Math.PI * 2;
    // Narrow waist near bottom (`下瘦上丰、昂首悬挑`), wide billowing cloud head near top!
    const yNorm = (Math.sin(a) + 1) * 0.5;
    const waistFactor = 0.62 + 0.52 * Math.pow(yNorm, 0.85);
    const lobe =
      1.0 +
      0.18 * Math.sin(a * 3 + seed * 1.7) +
      0.11 * Math.cos(a * 5 - seed * 2.3) +
      0.06 * Math.sin(a * 8 + seed);
    const rx = width * 0.5 * waistFactor * lobe;
    const ry = height * 0.5 * (0.92 + 0.12 * Math.cos(a * 3 + seed));
    const px = Math.cos(a) * rx + (yNorm - 0.4) * width * 0.14 * Math.sin(seed * 3.1);
    const py = height * 0.5 + Math.sin(a) * ry;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  shape.closePath();

  // Punch 3 genuine `漏透` karst holes right through the limestone!
  const holeSpecs = [
    { cx: -width * 0.10, cy: height * 0.58, rx: width * 0.13, ry: height * 0.11 },
    { cx: width * 0.14, cy: height * 0.72, rx: width * 0.11, ry: height * 0.09 },
    { cx: 0.03 * width, cy: height * 0.34, rx: width * 0.10, ry: height * 0.085 },
  ];
  holeSpecs.forEach((hs, hi) => {
    const hole = new THREE.Path();
    const hSegs = 14;
    for (let k = 0; k < hSegs; k++) {
      // Clockwise for hole
      const a = -(k / hSegs) * Math.PI * 2;
      const wob = 1 + 0.18 * Math.sin(a * 3 + seed + hi * 2.1);
      const hx = hs.cx + Math.cos(a) * hs.rx * wob;
      const hy = hs.cy + Math.sin(a) * hs.ry * wob;
      if (k === 0) hole.moveTo(hx, hy);
      else hole.lineTo(hx, hy);
    }
    hole.closePath();
    shape.holes.push(hole);
  });

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    steps: 3,
    bevelEnabled: true,
    bevelThickness: Math.min(0.24, thickness * 0.38),
    bevelSize: Math.min(0.20, width * 0.08),
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -thickness * 0.5);

  // Sculpt 3D karst wrinkles (`瘦皱石骨凹凸`) onto vertices
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = fbm3(vx * 1.35 + seed, vy * 1.15, vz * 1.55 - seed);
    pos.setXYZ(
      i,
      vx + n * 0.14 * width * 0.4,
      Math.max(-0.05, vy + n * 0.09),
      vz + n * 0.18 * thickness
    );
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, materials.taihuRock);
}

function createTaihuScholarPeak(THREE, materials, scale = 1.0, height = 3.4, seed = 1) {
  const g = new THREE.Group();

  // Two-tier carved octagonal Sumeru stone pedestal (`束腰仰覆莲青石须弥石座`)
  const basePlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06 * scale, 1.18 * scale, 0.24, 8),
    materials.bluestone
  );
  basePlinth.position.y = 0.12;
  const waist = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84 * scale, 0.84 * scale, 0.18, 8),
    materials.greyBrickTrim
  );
  waist.position.y = 0.33;
  const upperCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.04 * scale, 0.90 * scale, 0.18, 8),
    materials.bluestone
  );
  upperCap.position.y = 0.51;
  g.add(basePlinth, waist, upperCap);

  // Primary & cross-interlocked perforated karst slabs (`瑞云峰式双层玲珑透漏湖石峰`)
  const mainSlab = createPerforatedTaihuSlab(
    THREE,
    materials,
    1.85 * scale,
    height,
    0.62 * scale,
    seed
  );
  mainSlab.position.y = 0.52;
  g.add(mainSlab);

  const crossSlab = createPerforatedTaihuSlab(
    THREE,
    materials,
    1.45 * scale,
    height * 0.82,
    0.52 * scale,
    seed + 3.7
  );
  crossSlab.position.y = 0.52;
  crossSlab.rotation.y = 1.18;
  g.add(crossSlab);

  // Accompanying low foot rocks (`伴峰抱脚石`)
  for (const [fx, fz, fs] of [
    [-0.62 * scale, 0.32 * scale, 0.48],
    [0.58 * scale, -0.28 * scale, 0.42],
  ]) {
    const footGeo = createCraggyBoulderGeo(THREE, fs * scale, seed + fx * 5);
    const footMesh = new THREE.Mesh(footGeo, materials.taihuRock);
    footMesh.position.set(fx, 0.58 + fs * 0.32, fz);
    g.add(footMesh);
  }

  return setShadow(g, true, true);
}

function createCraggyBoulderGeo(THREE, radius = 0.7, seed = 1) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    // Horizontal cleft bedding strata + craggy karst pits
    const strata = Math.sin(vy * 6.5 + seed) * 0.08;
    const disp = 1.0 + fbm3(vx * 1.9 + seed, vy * 2.1, vz * 1.9) * 0.34 + strata;
    pos.setXYZ(i, vx * disp, vy * disp * 0.78, vz * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// STAGE 1: 理水浚池 · 叠石驳岸、花街曲径、垂柳红枫芭蕉与荷风锦鲤
// ============================================================================

/**
 * Feathery Jiangnan Weeping Willow (`临水垂柳 · 万条垂下绿丝绦`)
 * Uses curved arched ribbon drapes with alpha-cutout `willowCurtain` foliage!
 */
function createWeepingWillow(THREE, materials, seed = 1) {
  const g = new THREE.Group();
  const frondGroups = [];

  const leanX = (hash2(seed, 1.1) - 0.5) * 0.28;
  const leanZ = 0.22 + hash2(seed, 2.3) * 0.16;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.3, 0),
    new THREE.Vector3(leanX * 1.5, 1.6, leanZ * 1.6),
    new THREE.Vector3(leanX * 2.7, 3.4, leanZ * 3.1),
    new THREE.Vector3(leanX * 3.4, 4.75, leanZ * 4.2),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 14, 0.25, 8, false),
    materials.willowBark
  );
  const rootBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.42, 0.55, 8),
    materials.willowBark
  );
  rootBase.position.y = 0.12;
  g.add(trunk, rootBase);

  const crownCenter = new THREE.Vector3(leanX * 3.4, 4.75, leanZ * 4.2);

  // Shared curved drape ribbon geometry (`弯曲垂柳丝绦片`)
  const createDrapeGeo = (w, h) => {
    const geo = new THREE.PlaneGeometry(w, h, 4, 8);
    geo.translate(0, -h * 0.5, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const yNorm = Math.abs(p.getY(i)) / h;
      const archZ = Math.sin(yNorm * Math.PI * 0.85) * 0.34;
      p.setZ(i, p.getZ(i) + archZ);
    }
    geo.computeVertexNormals();
    return geo;
  };
  const drapeGeo = createDrapeGeo(1.85, 3.45);
  const upperDrapeGeo = createDrapeGeo(1.55, 2.35);

  // Shared gently domed alpha-cutout crown leaf-cluster card (`垂柳树冠镂空浓荫叶簇片 · 无圆球团块`)
  const crownCardGeo = new THREE.PlaneGeometry(1.95, 1.65, 3, 3);
  {
    const cp = crownCardGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const x = cp.getX(i);
      const y = cp.getY(i);
      const r2 = (x * x) / 0.95 + (y * y) / 0.72;
      cp.setZ(i, 0.22 * Math.max(0, 1 - r2 * 0.65));
    }
    crownCardGeo.computeVertexNormals();
  }

  // Central upper dome of layered alpha-cutout willow foliage cards
  for (let c = 0; c < 7; c++) {
    const ca = (c / 7) * Math.PI * 2 + seed * 0.4;
    const card = new THREE.Mesh(crownCardGeo, materials.willowCrown);
    card.position.set(
      crownCenter.x + Math.cos(ca) * 0.55,
      crownCenter.y + 0.72 + (c % 2) * 0.22,
      crownCenter.z + Math.sin(ca) * 0.55
    );
    card.rotation.order = 'YXZ';
    card.rotation.y = -ca + Math.PI * 0.5;
    card.rotation.x = -0.92 + (c % 3) * 0.16;
    const sc = 0.95 + hash2(seed, c + 19) * 0.24;
    card.scale.setScalar(sc);
    g.add(card);
  }

  const nBoughs = 7;
  for (let b = 0; b < nBoughs; b++) {
    const ang = (b / nBoughs) * Math.PI * 2 + seed * 0.65;
    const rad = 1.48 + hash2(seed, b + 5) * 0.62;
    const tip = new THREE.Vector3(
      crownCenter.x + Math.cos(ang) * rad,
      crownCenter.y + 0.58 + hash2(b, seed) * 0.38,
      crownCenter.z + Math.sin(ang) * rad
    );
    const bCurve = new THREE.CatmullRomCurve3([
      crownCenter.clone().add(new THREE.Vector3(0, -0.35, 0)),
      crownCenter.clone().lerp(tip, 0.55).add(new THREE.Vector3(0, 0.48, 0)),
      tip,
    ]);
    const bough = new THREE.Mesh(
      new THREE.TubeGeometry(bCurve, 8, 0.088, 6, false),
      materials.willowBark
    );
    g.add(bough);

    const curtain = new THREE.Group();
    curtain.position.copy(tip);

    // 4 crossed & fanned long lacy alpha-cutout willow curtains per bough
    for (let f = 0; f < 4; f++) {
      const drape = new THREE.Mesh(drapeGeo, materials.willowCurtain);
      drape.rotation.y = (f / 4) * Math.PI + hash2(b, f) * 0.42;
      drape.position.set(
        Math.cos((f / 4) * Math.PI * 2) * 0.28,
        0.16,
        Math.sin((f / 4) * Math.PI * 2) * 0.28
      );
      const sc = 0.86 + hash2(seed + b, f) * 0.30;
      drape.scale.set(sc, sc, sc);
      curtain.add(drape);
    }

    // Upper intermediate willow drapes & 3 multi-angle alpha-cutout `willowCrown` cards (ZERO solid spheres!)
    for (let u = 0; u < 2; u++) {
      const uDrape = new THREE.Mesh(upperDrapeGeo, materials.willowCurtain);
      uDrape.position.set(-Math.cos(ang) * 0.42, 0.42, -Math.sin(ang) * 0.42);
      uDrape.rotation.y = ang + u * Math.PI * 0.5 + 0.3;
      curtain.add(uDrape);
    }
    for (let p = 0; p < 3; p++) {
      const cCard = new THREE.Mesh(crownCardGeo, materials.willowCrown);
      const pa = ang + (p - 1) * 0.95;
      cCard.position.set((p - 1) * 0.28, 0.28 + (p % 2) * 0.16, ((p + 1) % 2 - 0.5) * 0.24);
      cCard.rotation.order = 'YXZ';
      cCard.rotation.y = -pa + Math.PI * 0.5;
      cCard.rotation.x = p === 1 ? -1.12 : -0.62;
      cCard.scale.setScalar(0.84 + (p % 2) * 0.16);
      curtain.add(cCard);
    }

    g.add(curtain);
    frondGroups.push({ group: curtain, phase: seed * 1.7 + b * 0.9 });
  }

  return { group: setShadow(g, true, true), frondGroups };
}

/**
 * Segmented Scholar Bamboo Grove (`潇湘修竹 · 竹节分明与翠叶纷披`)
 */
function createBambooClump(THREE, materials, culmCount = 9, seed = 1) {
  const g = new THREE.Group();
  const leafPlane = new THREE.PlaneGeometry(0.92, 0.92);

  for (let i = 0; i < culmCount; i++) {
    const ang = (i / culmCount) * Math.PI * 2 + hash2(seed, i) * 0.5;
    const r = i === 0 ? 0.06 : 0.24 + hash2(i, seed) * 0.56;
    const h = 4.2 + hash2(seed + i, 4.2) * 2.4;

    const culmGroup = new THREE.Group();
    culmGroup.position.set(Math.cos(ang) * r, -0.08, Math.sin(ang) * r);
    culmGroup.rotation.z = (hash2(i, 8.1) - 0.5) * 0.11;
    culmGroup.rotation.x = (hash2(i, 9.7) - 0.5) * 0.11;

    const culm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.052, h, 7),
      materials.bambooCulm
    );
    culm.position.y = h * 0.5;
    culmGroup.add(culm);

    // Explicit raised bamboo nodal rings (`竹节环`)
    const nNodes = Math.floor(h / 0.58);
    for (let nd = 1; nd <= nNodes; nd++) {
      const ny = nd * 0.56;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.046 - (ny / h) * 0.012, 0.009, 5, 8),
        materials.bambooNode
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = ny;
      culmGroup.add(ring);
    }

    // Crossed alpha-cutout bamboo leaf sprays along upper culm
    for (let k = 0; k < 4; k++) {
      const ly = h * (0.52 + k * 0.14);
      const sideA = k * 1.9 + i;
      for (let cr = 0; cr < 2; cr++) {
        const card = new THREE.Mesh(leafPlane, materials.bambooLeaf);
        card.position.set(Math.cos(sideA) * 0.28, ly, Math.sin(sideA) * 0.28);
        card.rotation.set(0.35 * (cr === 0 ? 1 : -1), sideA + cr * 1.2, 0.25);
        culmGroup.add(card);
      }
    }
    g.add(culmGroup);
  }
  return setShadow(g, true, true);
}

/**
 * Jiangnan Crimson Japanese Maple (`鸡爪槭 · 层叠五裂红枫镂空云片`)
 */
function createCrimsonMapleTree(THREE, materials, scale = 1.0, seed = 1) {
  const g = new THREE.Group();
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.15, 0),
    new THREE.Vector3(0.18 * scale, 1.05 * scale, 0.12 * scale),
    new THREE.Vector3(-0.10 * scale, 2.05 * scale, 0.20 * scale),
    new THREE.Vector3(0.20 * scale, 2.95 * scale, 0.08 * scale),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 12, 0.12 * scale, 7, false),
    materials.willowBark
  );
  const rootFlare = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 0.36 * scale, 7),
    materials.willowBark
  );
  rootFlare.position.y = 0.08 * scale;
  g.add(trunk, rootFlare);

  // Gently arched botanical maple spray card (`微拱鸡爪槭镂空枝叶簇片`)
  const sprayGeo = new THREE.PlaneGeometry(1.52 * scale, 1.36 * scale, 3, 3);
  {
    const sp = sprayGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i) / (0.76 * scale);
      const y = sp.getY(i) / (0.68 * scale);
      sp.setZ(i, 0.16 * scale * Math.max(0, 1 - (x * x + y * y) * 0.55));
    }
    sprayGeo.computeVertexNormals();
  }

  // Tiered horizontal scholar-maple cloud pads built of multi-angle 5-lobed leaf sprays
  const pads = [
    { x: 0.22, y: 3.12, z: 0.08, r: 1.18 },
    { x: -0.72, y: 2.52, z: 0.36, r: 1.05 },
    { x: 0.84, y: 2.34, z: -0.30, r: 1.02 },
    { x: 0.04, y: 3.58, z: -0.18, r: 0.94 },
    { x: -0.38, y: 1.94, z: -0.46, r: 0.90 },
    { x: 0.42, y: 2.78, z: 0.58, r: 0.88 },
  ];
  pads.forEach((pd, idx) => {
    const forkStart = new THREE.Vector3(
      (idx % 2 === 0 ? 0.06 : -0.06) * scale,
      Math.max(0.95, pd.y * 0.58) * scale,
      0.08 * scale
    );
    const padCenter = new THREE.Vector3(pd.x * scale, pd.y * scale, pd.z * scale);
    const midPt = forkStart.clone().lerp(padCenter, 0.55);
    midPt.y -= 0.12 * scale;
    const bCurve = new THREE.CatmullRomCurve3([forkStart, midPt, padCenter]);
    g.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(bCurve, 7, 0.048 * scale, 5, false),
        materials.willowBark
      )
    );

    const padGroup = new THREE.Group();
    padGroup.position.copy(padCenter);

    // 7 layered leaf-cluster cards at shallow horizontal & oblique angles for rich 3D volume from all views
    for (let c = 0; c < 7; c++) {
      const ca = (c / 7) * Math.PI * 2 + seed * 0.7 + idx * 1.1;
      const card = new THREE.Mesh(sprayGeo, materials.mapleLeaf);
      const offR = (c === 0 ? 0 : 0.34 + (c % 2) * 0.16) * pd.r * scale;
      card.position.set(
        Math.cos(ca) * offR,
        ((c % 3) - 1) * 0.11 * scale,
        Math.sin(ca) * offR
      );
      card.rotation.order = 'YXZ';
      card.rotation.y = -ca + hash2(idx, c) * 0.5;
      // Mix near-horizontal cloud-pad cards (`-1.22 rad`) and 40-deg oblique volume cards (`-0.68 rad`)
      card.rotation.x = c % 2 === 0 ? -1.24 : -0.68;
      card.rotation.z = (hash2(c, seed + idx) - 0.5) * 0.35;
      const sc = pd.r * (0.78 + hash2(idx + c, seed) * 0.26);
      card.scale.setScalar(sc);
      padGroup.add(card);
    }
    g.add(padGroup);
  });

  return setShadow(g, true, true);
}

/**
 * Sculpted Overhanging Scholar Pine (`太湖石迎客黑松 · 苍松镂空松针翠盖`)
 */
function createScholarPine(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.2, 0),
    new THREE.Vector3(-0.35 * scale, 1.1 * scale, 0.15 * scale),
    new THREE.Vector3(-1.25 * scale, 1.95 * scale, 0.45 * scale),
    new THREE.Vector3(-2.15 * scale, 2.25 * scale, 0.65 * scale),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 14, 0.16 * scale, 7, false),
    materials.willowBark
  );
  g.add(trunk);

  const needleCardGeo = new THREE.PlaneGeometry(1.28 * scale, 1.12 * scale, 2, 2);
  {
    const np = needleCardGeo.attributes.position;
    for (let i = 0; i < np.count; i++) {
      const x = np.getX(i) / (0.64 * scale);
      const y = np.getY(i) / (0.56 * scale);
      np.setZ(i, 0.14 * scale * Math.max(0, 1 - (x * x + y * y) * 0.5));
    }
    needleCardGeo.computeVertexNormals();
  }

  const cloudPads = [
    [-0.55, 2.35, 0.15, 1.02],
    [-1.45, 2.25, 0.48, 1.18],
    [-2.35, 2.42, 0.72, 1.08],
    [-1.05, 2.78, -0.15, 0.92],
  ];
  cloudPads.forEach(([px, py, pz, r], idx) => {
    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(px * 0.55 * scale, (py - 0.45) * scale, pz * 0.55 * scale),
      new THREE.Vector3(px * scale, py * scale, pz * scale),
    ]);
    g.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(branchCurve, 5, 0.06 * scale, 5, false),
        materials.willowBark
      )
    );
    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * Math.PI * 2 + idx * 0.8;
      const card = new THREE.Mesh(needleCardGeo, materials.pineNeedle);
      const off = (c === 0 ? 0 : 0.30 * r * scale);
      card.position.set(
        px * scale + Math.cos(ca) * off,
        (py + (c % 2) * 0.10) * scale,
        pz * scale + Math.sin(ca) * off
      );
      card.rotation.order = 'YXZ';
      card.rotation.y = -ca;
      card.rotation.x = c % 2 === 0 ? -1.30 : -0.78;
      card.scale.setScalar(r * (0.85 + (c % 3) * 0.1));
      g.add(card);
    }
  });

  return setShadow(g, true, true);
}

/**
 * Courtyard Banana Clump (`粉墙芭蕉 · 雨打芭蕉`)
 */
function createBananaClump(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const pseudostem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10 * scale, 0.15 * scale, 1.35 * scale, 8),
    materials.bambooCulm
  );
  pseudostem.position.y = 0.65 * scale;
  g.add(pseudostem);

  // Broad arching ribbed banana leaves (`宽大垂拱芭蕉叶`)
  const leafGeo = new THREE.PlaneGeometry(0.46 * scale, 1.75 * scale, 3, 8);
  leafGeo.translate(0, 0.875 * scale, 0);
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const u = Math.max(0, Math.min(1, ly / (1.75 * scale)));
    // Arch outward & fold slightly in V-rib
    const droopY = Math.max(0, ly) * (1 - 0.28 * u * u);
    const outZ = Math.pow(u, 1.45) * 1.05 * scale + Math.abs(lx) * 0.18;
    const taper = Math.sin(Math.min(1, u * 1.12) * Math.PI * 0.88 + 0.15);
    pos.setXYZ(i, lx * taper, droopY, outZ);
  }
  leafGeo.computeVertexNormals();

  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(leafGeo, materials.bananaLeaf);
    leaf.position.y = (1.05 + (i % 3) * 0.14) * scale;
    leaf.rotation.y = (i / 7) * Math.PI * 2 + 0.3;
    const sc = 0.82 + (i % 3) * 0.14;
    leaf.scale.setScalar(sc);
    g.add(leaf);
  }
  return setShadow(g, true, true);
}

/**
 * Continuous Curbed Suzhou `花街铺地` Pebble-Mosaic Garden Walkway (`冰裂海棠花街步道 + 青石道牙`)
 */
function createHuajieWalkway(THREE, materials, waypoints, width = 1.75) {
  const g = new THREE.Group();
  const pts3 = waypoints.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(pts3);
  const totalLen = curve.getLength();
  const segs = Math.max(16, Math.round(totalLen / 0.75));
  const spaced = curve.getSpacedPoints(segs);

  const pPos = [];
  const pUV = [];
  const pIdx = [];
  const cPos = [];
  const cIdx = [];

  const halfW = width * 0.5;
  const curbW = 0.11;
  let distAcc = 0;

  for (let i = 0; i <= segs; i++) {
    const pt = spaced[i];
    if (i > 0) distAcc += pt.distanceTo(spaced[i - 1]);
    const tan = curve.getTangent(i / segs);
    const nx = -tan.z;
    const nz = tan.x;
    const gy = gardenHeightAt(pt.x, pt.z);

    // Path ribbon vertices (`+0.032m` above garden ground to prevent Z-fighting)
    const lx = pt.x - nx * halfW;
    const lz = pt.z - nz * halfW;
    const rx = pt.x + nx * halfW;
    const rz = pt.z + nz * halfW;
    const py = gy + 0.032;

    pPos.push(lx, py, lz, rx, py, rz);
    pUV.push(0, distAcc * 0.45, 1, distAcc * 0.45);

    if (i < segs) {
      const b = i * 2;
      pIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }

    // Raised bluestone curbstones (`两侧青石收边道牙`)
    for (const side of [-1, 1]) {
      const cxIn = pt.x + nx * side * halfW;
      const czIn = pt.z + nz * side * halfW;
      const cxOut = pt.x + nx * side * (halfW + curbW);
      const czOut = pt.z + nz * side * (halfW + curbW);
      cPos.push(cxIn, gy + 0.058, czIn, cxOut, gy + 0.058, czOut);
    }
    if (i < segs) {
      for (let s = 0; s < 2; s++) {
        const base = i * 4 + s * 2;
        const next = (i + 1) * 4 + s * 2;
        if (s === 0) {
          cIdx.push(base, base + 1, next, base + 1, next + 1, next);
        } else {
          cIdx.push(base, next, base + 1, base + 1, next, next + 1);
        }
      }
    }
  }

  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
  pathGeo.setAttribute('uv', new THREE.Float32BufferAttribute(pUV, 2));
  pathGeo.setIndex(pIdx);
  pathGeo.computeVertexNormals();
  const pathMesh = new THREE.Mesh(pathGeo, materials.huajiePaving);
  pathMesh.receiveShadow = true;
  g.add(pathMesh);

  const curbGeo = new THREE.BufferGeometry();
  curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
  curbGeo.setIndex(cIdx);
  curbGeo.computeVertexNormals();
  const curbMesh = new THREE.Mesh(curbGeo, materials.bluestone);
  curbMesh.receiveShadow = true;
  g.add(curbMesh);

  return g;
}

function createKoiMesh(THREE, matPrimary, matAccent) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    matPrimary
  );
  body.scale.set(0.72, 0.62, 2.38);
  g.add(body);

  const patch = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    matAccent
  );
  patch.scale.set(0.75, 0.56, 1.38);
  patch.position.set(0, 0.05, 0.06);
  g.add(patch);

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.36, 5),
    matPrimary
  );
  tail.rotation.x = Math.PI * 0.5;
  tail.scale.set(0.32, 1.0, 1.2);
  tail.position.set(0, 0, -0.49);
  g.add(tail);

  for (const sx of [-1, 1]) {
    const fin = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.24, 4),
      matAccent
    );
    fin.position.set(sx * 0.13, -0.02, 0.08);
    fin.rotation.z = sx * 1.15;
    fin.rotation.y = -sx * 0.35;
    g.add(fin);
  }
  g.userData.tail = tail;
  return g;
}

/**
 * Cupped Scalloped Lotus Pad Geometry (`波浪卷边放射脉荷叶`)
 */
function createCuppedLotusPadGeo(THREE) {
  const segR = 18;
  const rings = 4;
  const pos = [];
  const uv = [];
  const idx = [];

  for (let ri = 0; ri <= rings; ri++) {
    const t = ri / rings;
    for (let si = 0; si <= segR; si++) {
      const a = (si / segR) * Math.PI * 1.94;
      const wave = t * t * 0.042 * Math.sin(a * 7);
      const cup = 0.055 * t * t + wave;
      const r = 0.58 * t;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      pos.push(x, cup, z);
      uv.push(0.5 + (x / 1.16), 0.5 + (z / 1.16));
    }
  }
  const stride = segR + 1;
  for (let ri = 0; ri < rings; ri++) {
    for (let si = 0; si < segR; si++) {
      const a = ri * stride + si;
      const b = a + 1;
      const d = (ri + 1) * stride + si;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export function buildGardenWaterAndIslands(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_water_and_islands';

  // 1. Sculpted Pond Basin, Island & Surrounding Jiangnan Terrain (`190m × 170m`)
  const terrainGeo = new THREE.PlaneGeometry(190, 170, 144, 132);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, gardenHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, materials.gardenGround);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Emerald Pond Water Surface (`WATER_Y = 6.00m`)
  const waterGeo = new THREE.PlaneGeometry(66, 56, 36, 32);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.pondWater);
  waterMesh.position.set(-2.0, WATER_Y, 1.5);
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // 3. Winding `花街铺地` Pebble-Mosaic Garden Walkways (`曲径通幽全园步道网`)
  const pathRoutes = [
    // South Promenade (`远香堂南庭 -> 小飞虹东桥头`)
    [
      [4.5, 25.4], [-2.5, 25.0], [-7.5, 21.8], [-9.8, 18.5],
    ],
    // Southeast Moon Gate Promenade (`远香堂东侧 -> 梧竹幽居月洞门 -> 临水游廊南端`)
    [
      [14.2, 23.8], [20.5, 21.2], [24.6, 15.8], [27.2, 13.0],
    ],
    // West Shoreline Stroll (`小飞虹西桥头 -> 香洲画舫岸阶 -> 与谁同坐扇面亭`)
    [
      [-24.5, 18.5], [-29.8, 14.5], [-31.2, 6.0], [-29.8, -3.0],
      [-30.5, -12.5], [-24.5, -19.8], [-20.2, -22.2],
    ],
    // North Bamboo & Plum Path (`与谁同坐扇面亭 -> 北岸竹径 -> 临水游廊北端`)
    [
      [-15.0, -23.8], [-4.0, -24.6], [8.5, -24.2], [21.0, -22.8], [27.8, -16.2],
    ],
  ];
  pathRoutes.forEach((wp) => {
    group.add(createHuajieWalkway(THREE, materials, wp, 1.72));
  });

  // 4. Craggy Cleft Limestone Revetment Boulders along Pond & Island Shorelines (`叠石驳岸与矶石`)
  const boulderCandidates = [];
  for (let gz = -23; gz <= 26.5; gz += 1.25) {
    for (let gx = -29; gx <= 27; gx += 1.25) {
      const w = pondWaterMaskAt(gx, gz);
      if (w > 0.08 && w < 0.52) {
        const nearXiaofeihong = Math.abs(gz - 18.5) < 2.2 && gx > -25.2 && gx < -8.8;
        const nearZigzag = Math.abs(gz - -4.5) < 2.3 && gx > 10.6 && gx < 26.8;
        const nearXiangzhou = Math.abs(gz - -3.0) < 3.6 && gx < -13.0;
        const nearYuanxiangTerrace = gz > 12.2 && gx > 2.6 && gx < 13.4;
        if (!nearXiaofeihong && !nearZigzag && !nearXiangzhou && !nearYuanxiangTerrace) {
          boulderCandidates.push([gx, gz]);
        }
      }
    }
  }
  if (boulderCandidates.length > 0) {
    const rockGeo = createCraggyBoulderGeo(THREE, 0.72, 2.7);
    const revetInst = new THREE.InstancedMesh(
      rockGeo,
      materials.naturalStone,
      boulderCandidates.length
    );
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    boulderCandidates.forEach(([bx, bz], idx) => {
      const gy = gardenHeightAt(bx, bz);
      dummy.position.set(
        bx + (hash2(idx, 1.3) - 0.5) * 0.32,
        Math.max(WATER_Y + 0.06, gy + 0.15),
        bz + (hash2(idx, 2.9) - 0.5) * 0.32
      );
      dummy.rotation.set(
        hash2(idx, 4.1) * 0.3,
        hash2(idx, 5.7) * Math.PI * 2,
        hash2(idx, 7.3) * 0.3
      );
      dummy.scale.set(
        0.92 + hash2(idx, 8.9) * 0.58,
        0.48 + hash2(idx, 10.1) * 0.36,
        0.88 + hash2(idx, 11.7) * 0.54
      );
      dummy.updateMatrix();
      revetInst.setMatrixAt(idx, dummy.matrix);
      const v = 0.84 + hash2(idx, 13.5) * 0.26;
      tint.setRGB(v, v * 1.02, v * 0.99);
      revetInst.setColorAt(idx, tint);
    });
    revetInst.instanceMatrix.needsUpdate = true;
    if (revetInst.instanceColor) revetInst.instanceColor.needsUpdate = true;
    revetInst.castShadow = true;
    revetInst.receiveShadow = true;
    revetInst.computeBoundingSphere();
    group.add(revetInst);
  }

  // 5. Cupped Veined Lotus Pads & Multi-Tiered Lotus Blossoms (`接天莲叶 · 双层重瓣荷花`)
  const lotusClusters = [
    { cx: 6.5, cz: 8.6, r: 4.5, count: 26 },
    { cx: 14.8, cz: 7.2, r: 4.0, count: 22 },
    { cx: -18.2, cz: 6.8, r: 3.9, count: 22 },
    { cx: 16.0, cz: -13.8, r: 4.6, count: 26 },
    { cx: -10.5, cz: -14.2, r: 3.9, count: 20 },
  ];
  const padSpots = [];
  lotusClusters.forEach((cl, ci) => {
    for (let i = 0; i < cl.count; i++) {
      const ang = i * 2.39996 + ci;
      const rad = Math.sqrt((i + 0.5) / cl.count) * cl.r;
      const lx = cl.cx + Math.cos(ang) * rad;
      const lz = cl.cz + Math.sin(ang) * rad;
      if (pondWaterMaskAt(lx, lz) > 0.62) {
        padSpots.push({ x: lx, z: lz, seed: ci * 31 + i });
      }
    }
  });

  if (padSpots.length > 0) {
    const padGeo = createCuppedLotusPadGeo(THREE);
    const padInst = new THREE.InstancedMesh(padGeo, materials.lotusLeaf, padSpots.length);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    // Shared curved spoon-shaped lotus petal geometry (`荷花弧形花瓣`)
    const petalGeo = new THREE.SphereGeometry(0.095, 7, 6, 0, Math.PI, 0, Math.PI * 0.68);
    petalGeo.scale(0.68, 1.65, 0.38);

    padSpots.forEach((p, idx) => {
      const elevated = idx % 3 === 0 ? 0.16 + hash2(idx, 2.2) * 0.28 : 0.018;
      dummy.position.set(p.x, WATER_Y + elevated, p.z);
      dummy.rotation.set(
        (hash2(idx, 3.1) - 0.5) * 0.14,
        hash2(idx, 4.7) * Math.PI * 2,
        (hash2(idx, 6.3) - 0.5) * 0.14
      );
      const sc = 0.72 + hash2(idx, 8.5) * 0.65;
      dummy.scale.set(sc, 1, sc);
      dummy.updateMatrix();
      padInst.setMatrixAt(idx, dummy.matrix);
      const g = 0.86 + hash2(idx, 9.9) * 0.26;
      col.setRGB(g * 0.94, g * 1.05, g * 0.90);
      padInst.setColorAt(idx, col);

      if (elevated > 0.06) {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.022, elevated + 0.35, 5),
          materials.lotusStem || materials.bambooCulm
        );
        stem.position.set(p.x, WATER_Y + (elevated - 0.35) * 0.5, p.z);
        group.add(stem);
      }

      // Rich 12-petal two-ring lotus blossoms + golden seedpod (`重瓣荷花与莲蓬`)
      if (idx % 3 === 1) {
        const bloom = new THREE.Group();
        const bh = 0.28 + hash2(idx, 12.1) * 0.32;
        bloom.position.set(p.x + 0.14, WATER_Y + bh, p.z - 0.12);
        const fStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.020, bh + 0.32, 5),
          materials.lotusStem || materials.bambooCulm
        );
        fStem.position.y = -bh * 0.5 - 0.12;
        bloom.add(fStem);

        const petalMat = idx % 6 === 1 ? materials.lotusPetalPink : materials.lotusPetalWhite;
        // Outer open ring (7 petals) + Inner cupped ring (5 petals)
        for (let pt = 0; pt < 7; pt++) {
          const pa = (pt / 7) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeo, petalMat);
          petal.position.set(Math.cos(pa) * 0.075, 0.04, Math.sin(pa) * 0.075);
          petal.rotation.y = -pa + Math.PI * 0.5;
          petal.rotation.x = 0.62;
          bloom.add(petal);
        }
        for (let pt = 0; pt < 5; pt++) {
          const pa = (pt / 5) * Math.PI * 2 + 0.3;
          const petal = new THREE.Mesh(petalGeo, petalMat);
          petal.scale.setScalar(0.78);
          petal.position.set(Math.cos(pa) * 0.045, 0.07, Math.sin(pa) * 0.045);
          petal.rotation.y = -pa + Math.PI * 0.5;
          petal.rotation.x = 0.28;
          bloom.add(petal);
        }
        const seedpod = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.028, 0.075, 7),
          materials.lotusStamen
        );
        seedpod.position.y = 0.08;
        bloom.add(seedpod);
        group.add(bloom);
      }
    });
    padInst.instanceMatrix.needsUpdate = true;
    if (padInst.instanceColor) padInst.instanceColor.needsUpdate = true;
    padInst.receiveShadow = true;
    padInst.computeBoundingSphere();
    group.add(padInst);
  }

  // 6. Animated Swimming Koi Fish (`锦鲤游弋`)
  const koiLoops = [
    { cx: -6.5, cz: 4.8, rx: 4.2, rz: 2.6, speed: 0.34, count: 4 },
    { cx: 10.5, cz: 4.5, rx: 4.5, rz: 2.2, speed: -0.29, count: 4 },
    { cx: -6.0, cz: -13.0, rx: 4.0, rz: 2.1, speed: 0.31, count: 3 },
    { cx: -17.0, cz: 15.0, rx: 1.8, rz: 2.4, speed: 0.38, count: 3 },
  ];
  const koiAgents = [];
  koiLoops.forEach((loop, li) => {
    for (let k = 0; k < loop.count; k++) {
      const isCalico = (li + k) % 3 === 1;
      const mesh = createKoiMesh(
        THREE,
        isCalico ? materials.koiCalicoWhite : materials.koiRedGold,
        isCalico ? materials.koiRedGold : materials.koiCalicoWhite
      );
      const sc = 0.78 + ((li * 5 + k) % 4) * 0.12;
      mesh.scale.setScalar(sc);
      group.add(mesh);
      koiAgents.push({
        mesh,
        cx: loop.cx,
        cz: loop.cz,
        rx: loop.rx * (0.82 + (k % 3) * 0.12),
        rz: loop.rz * (0.82 + ((k + 1) % 3) * 0.12),
        speed: loop.speed * (0.9 + k * 0.06),
        phase: (k / loop.count) * Math.PI * 2 + li * 1.1,
      });
    }
  });

  // 7. Rich Multi-Species Botanicals: Willows, Crimson Maples, Bamboo & Banana Clumps
  const willowSpots = [
    { x: -3.8, z: 14.2, rotY: 3.0, seed: 1 },
    { x: 20.5, z: 14.0, rotY: -2.6, seed: 2 },
    { x: -25.8, z: 9.2, rotY: 1.35, seed: 3 },
    { x: 9.2, z: -2.2, rotY: 0.4, seed: 4 },
    { x: -2.2, z: -21.8, rotY: 0.15, seed: 5 },
    { x: 22.8, z: -19.8, rotY: -0.65, seed: 6 },
  ];
  const willowFronds = [];
  willowSpots.forEach((ws) => {
    const { group: wTree, frondGroups } = createWeepingWillow(THREE, materials, ws.seed);
    wTree.position.set(ws.x, gardenHeightAt(ws.x, ws.z), ws.z);
    wTree.rotation.y = ws.rotY;
    group.add(wTree);
    willowFronds.push(...frondGroups);
  });

  // Crimson Jiangnan Maples (`鸡爪槭红枫 · 丹枫点染粉墙`)
  const mapleSpots = [
    { x: -11.5, z: 23.2, sc: 1.05, seed: 2 }, // East of Xiaofeihong
    { x: -27.2, z: 21.5, sc: 0.95, seed: 5 }, // West of Xiaofeihong
    { x: 17.8, z: 19.6, sc: 1.08, seed: 8 },  // East of Yuanxiang Hall
    { x: -25.6, z: -16.8, sc: 1.0, seed: 11 }, // Behind Fan Pavilion
    { x: 24.5, z: -9.8, sc: 0.92, seed: 14 }, // Beside East Waterside Corridor
  ];
  mapleSpots.forEach((ms) => {
    const maple = createCrimsonMapleTree(THREE, materials, ms.sc, ms.seed);
    maple.position.set(ms.x, gardenHeightAt(ms.x, ms.z), ms.z);
    group.add(maple);
  });

  // Scholar Bamboo Groves (`潇湘修竹`)
  const bambooSpots = [
    [22.5, 22.8],
    [32.5, 16.5],
    [33.0, -12.0],
    [-32.8, -14.0],
    [-32.2, 22.5],
    [12.5, -24.8],
    [28.5, 24.0],
  ];
  bambooSpots.forEach(([bx, bz], idx) => {
    const clump = createBambooClump(THREE, materials, 9, idx + 10);
    clump.position.set(bx, gardenHeightAt(bx, bz), bz);
    group.add(clump);
  });

  // Courtyard Banana Clumps (`粉墙芭蕉`: flanking Moon Gate & Yuanxiang Forecourt!)
  const bananaSpots = [
    [26.8, 18.8, 1.05],
    [21.6, 13.8, 0.95],
    [14.8, 25.8, 1.0],
    [1.2, 26.2, 0.96],
    [-33.5, 2.5, 1.05],
  ];
  bananaSpots.forEach(([bx, bz, sc]) => {
    const banana = createBananaClump(THREE, materials, sc);
    banana.position.set(bx, gardenHeightAt(bx, bz), bz);
    group.add(banana);
  });

  return {
    group,
    waterMesh,
    koiAgents,
    willowFronds,
  };
}

// ============================================================================
// STAGE 2: 粉墙漏窗 · 云墙压顶、梧竹幽居圆洞月洞门、临水曲廊与姑苏马头墙背景
// ============================================================================

function createGardenWallSegment(THREE, materials, len, height = 3.25, opts = {}) {
  const { hasWindow = false, windowStyle = 0 } = opts;
  const g = new THREE.Group();
  const thick = 0.34;

  // Chiselled bluestone base plinth (`青石墙基勒脚`) + grey brick water-table molding (`砖雕腰线`)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(len, 0.44, thick + 0.09),
    materials.bluestone
  );
  plinth.position.y = 0.22;
  const brickSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(len + 0.02, 0.08, thick + 0.05),
    materials.greyBrickTrim
  );
  brickSkirt.position.y = 0.48;
  g.add(plinth, brickSkirt);

  const bodyH = height - 0.52;
  if (!hasWindow || len < 2.8) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(len, bodyH, thick),
      materials.whiteWall
    );
    wall.position.y = 0.52 + bodyH * 0.5;
    g.add(wall);
  } else {
    const shape = new THREE.Shape();
    shape.moveTo(-len * 0.5, 0);
    shape.lineTo(len * 0.5, 0);
    shape.lineTo(len * 0.5, bodyH);
    shape.lineTo(-len * 0.5, bodyH);
    shape.closePath();

    const winCy = bodyH * 0.52;
    const hole = new THREE.Path();
    if (windowStyle % 3 === 0) {
      // Octagonal Begonia open window (`海棠八角漏窗`)
      const hw = 0.84;
      const hh = 0.70;
      const c = 0.28;
      hole.moveTo(-hw + c, winCy - hh);
      hole.lineTo(hw - c, winCy - hh);
      hole.lineTo(hw, winCy - hh + c);
      hole.lineTo(hw, winCy + hh - c);
      hole.lineTo(hw - c, winCy + hh);
      hole.lineTo(-hw + c, winCy + hh);
      hole.lineTo(-hw, winCy + hh - c);
      hole.lineTo(-hw, winCy - hh + c);
      hole.closePath();
    } else if (windowStyle % 3 === 1) {
      // Circular Full-Moon scholar window (`满月什锦漏窗`)
      hole.absarc(0, winCy, 0.76, 0, Math.PI * 2, true);
    } else {
      // Fan-leaf scholar window (`折扇形什锦漏窗`)
      hole.absarc(0, winCy - 0.48, 1.18, 0.42, Math.PI - 0.42, false);
      hole.absarc(0, winCy - 0.48, 0.36, Math.PI - 0.42, 0.42, true);
      hole.closePath();
    }
    shape.holes.push(hole);

    const wallGeo = new THREE.ExtrudeGeometry(shape, {
      depth: thick,
      bevelEnabled: false,
      curveSegments: 20,
    });
    wallGeo.translate(0, 0.52, -thick * 0.5);
    g.add(new THREE.Mesh(wallGeo, materials.whiteWall));

    // Intricate Suzhou clay-tile `冰裂纹 / 海棠十字` openwork tracery inside window!
    const wy = 0.52 + winCy;
    const barMat = materials.greyBrickTrim;
    // Recessed dark brick window liner
    if (windowStyle % 3 === 1) {
      const liner = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.045, 6, 24),
        barMat
      );
      liner.scale.set(1, 1, 3.5);
      liner.position.set(0, wy, 0);
      g.add(liner);
    }
    for (const off of [-0.26, 0.26]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.042, 0.11), barMat);
      hBar.position.set(0, wy + off, 0);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 1.32, 0.11), barMat);
      vBar.position.set(off, wy, 0);
      g.add(hBar, vBar);
    }
    for (const rot of [Math.PI * 0.25, -Math.PI * 0.25]) {
      const dBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.038, 0.10), barMat);
      dBar.position.set(0, wy, 0);
      dBar.rotation.z = rot;
      g.add(dBar);
    }
    // Center diamond rosette (`海棠花心`)
    const centerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.20, 0.032, 6, 12),
      barMat
    );
    centerRing.position.set(0, wy, 0);
    g.add(centerRing);
  }

  // Layered Suzhou dark-tile wall coping (`砖雕压线 + 双坡小青瓦滴水墙帽`)
  const friezeLine = new THREE.Mesh(
    new THREE.BoxGeometry(len + 0.08, 0.08, thick + 0.16),
    materials.greyBrickTrim
  );
  friezeLine.position.y = height - 0.02;
  const copingBase = new THREE.Mesh(
    new THREE.BoxGeometry(len + 0.14, 0.09, thick + 0.30),
    materials.suzhouTile
  );
  copingBase.position.y = height + 0.06;
  const copingRidge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, len + 0.16, 4),
    materials.suzhouTile
  );
  copingRidge.rotation.z = Math.PI * 0.5;
  copingRidge.rotation.x = Math.PI * 0.25;
  copingRidge.scale.set(1, 0.85, 1.38);
  copingRidge.position.y = height + 0.17;
  const topSpine = new THREE.Mesh(
    new THREE.BoxGeometry(len + 0.18, 0.08, 0.10),
    materials.roofRidge
  );
  topSpine.position.y = height + 0.28;
  g.add(friezeLine, copingBase, copingRidge, topSpine);

  return setShadow(g, true, true);
}

/**
 * Genuine Walkable Circular Moon Gate (`梧竹幽居 · 圆洞月洞门云墙`)
 */
function createWalkableMoonGateWall(THREE, materials, width = 9.2, height = 4.15) {
  const g = new THREE.Group();
  const thick = 0.42;
  const holeR = 1.48;
  const holeCy = 1.44;

  const doorHalfFloor = Math.sqrt(holeR * holeR - Math.pow(holeCy - 0.10, 2));
  const aLeft = Math.atan2(0.10 - holeCy, -doorHalfFloor);
  const aRight = Math.atan2(0.10 - holeCy, doorHalfFloor);

  const outer = new THREE.Shape();
  outer.moveTo(-width * 0.5, 0);
  outer.lineTo(width * 0.5, 0);
  outer.lineTo(width * 0.5, height);
  outer.lineTo(2.4, height);
  outer.lineTo(2.1, height + 0.48);
  outer.lineTo(-2.1, height + 0.48);
  outer.lineTo(-2.4, height);
  outer.lineTo(-width * 0.5, height);
  outer.closePath();

  const moonHole = new THREE.Path();
  moonHole.moveTo(-doorHalfFloor, 0.10);
  const segs = 36;
  const angLeftPos = aLeft + Math.PI * 2;
  for (let i = 0; i <= segs; i++) {
    const ang = angLeftPos + ((aRight - angLeftPos) * i) / segs;
    moonHole.lineTo(Math.cos(ang) * holeR, holeCy + Math.sin(ang) * holeR);
  }
  moonHole.closePath();
  outer.holes.push(moonHole);

  for (const sx of [-1, 1]) {
    const win = new THREE.Path();
    const wx = sx * 3.15;
    const wy = 2.05;
    win.absarc(wx, wy, 0.62, 0, Math.PI * 2, true);
    outer.holes.push(win);
  }

  const wallGeo = new THREE.ExtrudeGeometry(outer, {
    depth: thick,
    bevelEnabled: false,
  });
  wallGeo.translate(0, 0, -thick * 0.5);
  g.add(new THREE.Mesh(wallGeo, materials.whiteWall));

  // Side lattice tracery inside the 2 flanking circular windows (`月洞门两侧什锦花窗芯`)
  for (const sx of [-1, 1]) {
    const wx = sx * 3.15;
    const wy = 2.05;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.045, 6, 20),
      materials.greyBrickTrim
    );
    rim.scale.set(1, 1, 3.8);
    rim.position.set(wx, wy, 0);
    g.add(rim);
    for (const rot of [0, Math.PI * 0.5, Math.PI * 0.25, -Math.PI * 0.25]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.036, 0.10),
        materials.greyBrickTrim
      );
      bar.position.set(wx, wy, 0);
      bar.rotation.z = rot;
      g.add(bar);
    }
  }

  // Carved Grey-Brick Circular Arch Molding (`青砖水磨月洞门抱框`)
  const ringArc = angLeftPos - aRight;
  const ringGeo = new THREE.TorusGeometry(holeR + 0.08, 0.09, 10, 40, ringArc);
  const ringMesh = new THREE.Mesh(ringGeo, materials.greyBrickTrim);
  ringMesh.rotation.z = aRight;
  ringMesh.scale.set(1, 1, 2.9);
  ringMesh.position.set(0, holeCy, 0);
  g.add(ringMesh);

  // Bluestone base plinths flanking the open portal
  for (const sx of [-1, 1]) {
    const sideW = width * 0.5 - doorHalfFloor - 0.08;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(sideW, 0.42, thick + 0.10),
      materials.bluestone
    );
    base.position.set(sx * (doorHalfFloor + 0.08 + sideW * 0.5), 0.21, 0);
    g.add(base);
  }

  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(doorHalfFloor * 2 + 0.9, 0.10, 1.9),
    materials.jinzhuanFloor
  );
  threshold.position.set(0, 0.05, 0);
  g.add(threshold);

  // Cloud-wall stepped dark-tile copings + upturned corner scrolls (`云墙黛瓦飞角帽`)
  const centerCoping = new THREE.Mesh(
    new THREE.BoxGeometry(4.45, 0.22, thick + 0.30),
    materials.suzhouTile
  );
  centerCoping.position.set(0, height + 0.56, 0);
  const centerRidge = new THREE.Mesh(
    new THREE.BoxGeometry(4.55, 0.10, 0.14),
    materials.roofRidge
  );
  centerRidge.position.set(0, height + 0.70, 0);
  g.add(centerCoping, centerRidge);

  for (const sx of [-1, 1]) {
    const wingLen = width * 0.5 - 2.3;
    const wingCoping = new THREE.Mesh(
      new THREE.BoxGeometry(wingLen + 0.18, 0.20, thick + 0.26),
      materials.suzhouTile
    );
    wingCoping.position.set(sx * (2.35 + wingLen * 0.5), height + 0.08, 0);
    g.add(wingCoping);
  }

  const plaque = createFramedPlaque(THREE, materials, '梧竹幽居', {
    width: 1.56,
    height: 0.46,
    depth: 0.06,
    bg: '#e8e4da',
    fg: '#26292c',
    border: '#545a60',
    lightBg: true,
  });
  plaque.position.set(0, 3.52, thick * 0.5 + 0.05);
  g.add(plaque);

  const plaqueBack = createFramedPlaque(THREE, materials, '竹坞寻幽', {
    width: 1.56,
    height: 0.46,
    depth: 0.06,
    bg: '#e8e4da',
    fg: '#26292c',
    border: '#545a60',
    lightBg: true,
  });
  plaqueBack.rotation.y = Math.PI;
  plaqueBack.position.set(0, 3.52, -thick * 0.5 - 0.05);
  g.add(plaqueBack);

  return setShadow(g, true, true);
}

/**
 * Waterside Covered Winding Gallery (`东岸临水复廊 · 鹅颈美人靠与卷棚黛瓦廊顶`)
 */
function createWatersideCorridor(THREE, materials) {
  const g = new THREE.Group();
  const bays = 8;
  const totalLen = 28.8;
  const bayLen = totalLen / bays;
  const corrW = 2.6;
  const baseH = 0.38;
  const colH = 2.68;

  const basePlinth = new THREE.Mesh(
    new THREE.BoxGeometry(corrW + 0.38, baseH, totalLen + 0.6),
    materials.bluestone
  );
  basePlinth.position.set(0, baseH * 0.5, 0);
  const floorTop = new THREE.Mesh(
    new THREE.BoxGeometry(corrW + 0.16, 0.06, totalLen + 0.4),
    materials.jinzhuanFloor
  );
  floorTop.position.set(0, baseH + 0.03, 0);
  g.add(basePlinth, floorTop);

  const floorY = baseH + 0.06;

  for (let i = 0; i <= bays; i++) {
    const z = -totalLen * 0.5 + i * bayLen;
    for (const sx of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.105, 0.118, colH, 12),
        materials.chestnutWood
      );
      col.position.set(sx * (corrW * 0.5), floorY + colH * 0.5, z);
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.18, 0.19, 12),
        materials.bluestone
      );
      drum.position.set(sx * (corrW * 0.5), floorY + 0.095, z);
      g.add(col, drum);
    }

    // Transverse arched Suzhou `轩梁 / 月梁` tie beam across every bay column pair!
    const tieBeam = new THREE.Mesh(
      new THREE.BoxGeometry(corrW - 0.16, 0.16, 0.13),
      materials.chestnutWood
    );
    tieBeam.position.set(0, floorY + colH - 0.14, z);
    g.add(tieBeam);

    if (i < bays) {
      const midZ = z + bayLen * 0.5;
      const isBridgeBay = Math.abs(midZ - -3.0) < 2.2;
      const gualuo = createGualuoFrieze(THREE, materials, bayLen - 0.22, materials.chestnutWood);
      gualuo.rotation.y = Math.PI * 0.5;
      gualuo.position.set(-corrW * 0.5, floorY + colH - 0.06, midZ);
      g.add(gualuo);

      if (!isBridgeBay) {
        const bench = createMeirenkaoBench(
          THREE,
          materials,
          bayLen - 0.24,
          materials.chestnutWood,
          1
        );
        bench.rotation.y = -Math.PI * 0.5;
        bench.position.set(-corrW * 0.5, floorY, midZ);
        g.add(bench);
      } else {
        const step = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, baseH * 0.65, bayLen - 0.2),
          materials.bluestone
        );
        step.position.set(-corrW * 0.5 - 0.48, baseH * 0.325, midZ);
        g.add(step);
      }

      const backSeg = createGardenWallSegment(THREE, materials, bayLen - 0.22, colH - 0.08, {
        hasWindow: i % 2 === 1,
        windowStyle: i,
      });
      // Hide top wall coping meshes so corridor wall tucks cleanly under corridor roof
      backSeg.children.slice(-4).forEach((c) => (c.visible = false));
      backSeg.rotation.y = Math.PI * 0.5;
      backSeg.position.set(corrW * 0.5, floorY, midZ);
      g.add(backSeg);
    }
  }

  const roof = createSuzhouRoof(THREE, materials, {
    spanW: totalLen,
    spanD: corrW,
    overhang: 0.74,
    roofRise: 0.98,
    cornerLift: 0.30,
    slabT: 0.14,
    rollRidge: true,
    gableInset: 0.5,
    segX: 34,
    segZ: 12,
  });
  roof.rotation.y = Math.PI * 0.5;
  roof.position.y = floorY + colH;
  g.add(roof);

  g.position.set(28.8, SHORE_Y, -1.5);
  return setShadow(g, true, true);
}

/**
 * Historic Suzhou Neighborhood Horse-Head Gable House (`园外姑苏粉墙黛瓦马头墙院落借景`)
 * Grounds the garden inside Ming-dynasty Suzhou rather than an empty plain!
 */
function createSuzhouMatouHouse(THREE, materials, w = 8.4, d = 5.4, h = 4.2) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    materials.whiteWall
  );
  body.position.y = h * 0.5;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.2, 0.5, d + 0.2),
    materials.bluestone
  );
  plinth.position.y = 0.25;
  g.add(body, plinth);

  // Dual-pitched dark-tile Suzhou roof (`硬山小青瓦屋顶`)
  const roofH = 1.65;
  for (const sz of [-1, 1]) {
    const slopeLen = Math.hypot(d * 0.5 + 0.45, roofH);
    const slopeAng = Math.atan2(roofH, d * 0.5 + 0.45);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.16, slopeLen),
      materials.suzhouTile
    );
    slab.position.set(0, h + roofH * 0.46, sz * (d * 0.25 + 0.18));
    slab.rotation.x = sz * slopeAng;
    g.add(slab);
  }
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.4, 0.24, 0.24),
    materials.roofRidge
  );
  ridge.position.y = h + roofH + 0.04;
  g.add(ridge);

  // Iconic Stepped Whitewashed Horse-Head Gables (`三叠五岳朝天马头墙`) on both ends!
  for (const sx of [-1, 1]) {
    const tiers = [
      { zSpan: d + 0.5, topY: h + 0.55 },
      { zSpan: d * 0.66, topY: h + 1.25 },
      { zSpan: d * 0.34, topY: h + 1.95 },
    ];
    tiers.forEach((tr) => {
      const gableWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, tr.topY, tr.zSpan),
        materials.whiteGable
      );
      gableWall.position.set(sx * (w * 0.5 + 0.08), tr.topY * 0.5, 0);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.15, tr.zSpan + 0.24),
        materials.suzhouTile
      );
      cap.position.set(sx * (w * 0.5 + 0.08), tr.topY + 0.07, 0);
      g.add(gableWall, cap);
    });
  }
  return setShadow(g, true, true);
}

export function buildWhiteWallsAndCorridors(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_white_walls_and_corridors';

  // 1. Perimeter Whitewashed Cloud Walls (`四周粉墙黛瓦什锦漏窗围墙`)
  const buildWallRun = (x0, z0, x1, z1, segCount, winOffset = 0) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const total = Math.hypot(dx, dz);
    const segLen = total / segCount;
    const ang = Math.atan2(dx, dz) - Math.PI * 0.5;
    for (let i = 0; i < segCount; i++) {
      const t = (i + 0.5) / segCount;
      const wx = x0 + dx * t;
      const wz = z0 + dz * t;
      const h = 3.18 + (i % 3 === 1 ? 0.30 : 0);
      const seg = createGardenWallSegment(THREE, materials, segLen + 0.06, h, {
        hasWindow: (i + winOffset) % 2 === 1,
        windowStyle: i + winOffset,
      });
      seg.position.set(wx, gardenHeightAt(wx, wz), wz);
      seg.rotation.y = -ang;
      group.add(seg);
    }
  };

  buildWallRun(-36.75, -27.5, 35.75, -27.5, 11, 0);
  buildWallRun(-37, 30.25, -37, -27.25, 9, 1);
  buildWallRun(-36.75, 30.5, 35.75, 30.5, 11, 0);
  buildWallRun(36, -27.25, 36, 30.25, 9, 1);

  // Crisp Whitewashed Brick-and-Tile Corner Piers (`粉墙黛瓦四角转角柱墩` · 消除围墙转角叠合)
  for (const [cx, cz] of [
    [-37, -27.5],
    [-37, 30.5],
    [36, 30.5],
    [36, -27.5],
  ]) {
    const pier = new THREE.Group();
    const gy = gardenHeightAt(cx, cz);
    const pFoot = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.48, 0.68),
      materials.bluestone
    );
    pFoot.position.y = 0.24;
    const pBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 3.08, 0.58),
      materials.whiteWall
    );
    pBody.position.y = 0.48 + 1.54;
    const pFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.10, 0.72),
      materials.greyBrickTrim
    );
    pFrieze.position.y = 3.58;
    const pCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 0.32, 4),
      materials.suzhouTile
    );
    pCap.rotation.y = Math.PI * 0.25;
    pCap.position.y = 3.78;
    const pFinial = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.14),
      materials.roofRidge
    );
    pFinial.position.y = 3.96;
    pier.add(pFoot, pBody, pFrieze, pCap, pFinial);
    pier.position.set(cx, gy, cz);
    group.add(setShadow(pier, true, true));
  }

  // 2. Walkable Circular Moon Gate Courtyard Partition (`梧竹幽居圆洞月洞门`)
  const moonGate = createWalkableMoonGateWall(THREE, materials, 8.8, 4.05);
  moonGate.position.set(24.6, SHORE_Y, 15.8);
  moonGate.rotation.y = -0.28;
  group.add(moonGate);

  // 3. East Waterside Covered Winding Gallery (`临水游廊`)
  const corridor = createWatersideCorridor(THREE, materials);
  group.add(corridor);

  // 4. Borrowed-Scenery Suzhou Horse-Head Gable Houses outside Garden Walls (`姑苏城郭粉墙黛瓦借景`)
  const outerHouses = [
    { x: -24, z: -36.5, w: 9.2, d: 5.6, h: 4.3, rot: 0.05 },
    { x: -10, z: -37.8, w: 7.8, d: 5.2, h: 3.9, rot: -0.04 },
    { x: 18, z: -36.8, w: 9.6, d: 5.8, h: 4.5, rot: 0.02 },
    { x: 44.5, z: -8.0, w: 8.6, d: 5.4, h: 4.2, rot: Math.PI * 0.5 },
    { x: 44.8, z: 12.0, w: 7.8, d: 5.0, h: 3.8, rot: Math.PI * 0.5 },
    { x: -45.5, z: 6.5, w: 8.8, d: 5.6, h: 4.1, rot: Math.PI * 0.5 },
    { x: -22, z: 39.0, w: 9.0, d: 5.4, h: 4.2, rot: 0 },
  ];
  outerHouses.forEach((oh) => {
    const house = createSuzhouMatouHouse(THREE, materials, oh.w, oh.d, oh.h);
    house.position.set(oh.x, gardenHeightAt(oh.x, oh.z), oh.z);
    house.rotation.y = oh.rot;
    group.add(house);
  });

  return { group, moonGate };
}

// ============================================================================
// STAGE 3: 远香四面厅 · 立体长窗、堂内明式家具陈设、临水雕栏露台与瑞云奇峰
// ============================================================================

export function buildYuanxiangHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_yuanxiang_hall';

  const hallGroup = new THREE.Group();
  hallGroup.position.set(8.0, SHORE_Y, 20.8);

  const hallW = 13.6;
  const hallD = 8.4;
  const coreW = 10.6;
  const coreD = 5.6;
  const plinthH = 0.70;
  const eaveColH = 3.85;

  // 1. Moulded Sumeru Bluestone Platform (`束腰青石须弥台基与金砖地面`)
  const baseFoot = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 2.3, 0.24, hallD + 2.3),
    materials.bluestone
  );
  baseFoot.position.y = 0.12;
  const waistTier = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 1.4, 0.22, hallD + 1.4),
    materials.greyBrickTrim
  );
  waistTier.position.y = 0.35;
  const capTier = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 1.7, 0.24, hallD + 1.7),
    materials.bluestone
  );
  capTier.position.y = 0.58;
  const floorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 1.3, 0.06, hallD + 1.3),
    materials.jinzhuanFloor
  );
  floorSlab.position.y = plinthH + 0.03;
  hallGroup.add(baseFoot, waistTier, capTier, floorSlab);

  // South Courtyard `垂带踏跺` Steps with Cheek Stones & Carved Drum Stones (`南庭抱鼓石踏跺`)
  {
    const sz = 1;
    const stepW = 4.2;
    for (let st = 0; st < 3; st++) {
      const stepH = (plinthH / 3) * (3 - st);
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(stepW, stepH, 0.46),
        materials.bluestone
      );
      step.position.set(0, stepH * 0.5, sz * (hallD * 0.5 + 0.85 + st * 0.44));
      hallGroup.add(step);
    }
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.46, 1.45),
        materials.bluestone
      );
      cheek.position.set(sx * (stepW * 0.5 + 0.14), 0.23, sz * (hallD * 0.5 + 1.28));
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14),
        materials.bluestone
      );
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(sx * (stepW * 0.5 + 0.14), 0.52, sz * (hallD * 0.5 + 1.82));
      hallGroup.add(cheek, drum);
    }
  }

  // North Waterside Viewing Terrace (`北侧临水赏荷月台` — flush step transition from Hall veranda, zero buried drum stones!)
  {
    const tz = -hallD * 0.5 - 2.75; // centered at -6.95, spanning [-8.85, -5.05] flush with baseFoot!
    const terrace = new THREE.Mesh(
      new THREE.BoxGeometry(9.8, 0.44, 3.8),
      materials.bluestone
    );
    terrace.position.set(0, 0.22, tz);
    const terracePave = new THREE.Mesh(
      new THREE.BoxGeometry(9.3, 0.05, 3.3),
      materials.jinzhuanFloor
    );
    terracePave.position.set(0, 0.465, tz);
    hallGroup.add(terrace, terracePave);

    // Clean 2-riser step transition from Hall veranda (`y = 0.76`) down onto Terrace (`y = 0.49`)
    const northUpperStep = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.15, 0.44),
      materials.bluestone
    );
    northUpperStep.position.set(0, 0.49 + 0.075, -hallD * 0.5 - 1.05);
    hallGroup.add(northUpperStep);

    // Waterside landing steps at the North opening of the Terrace (`[-2.2, +2.2]`)
    for (let ws = 0; ws < 2; ws++) {
      const wh = 0.44 * ((2 - ws) / 2);
      const wStep = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, wh, 0.42),
        materials.bluestone
      );
      wStep.position.set(0, wh * 0.5, tz - 1.90 - ws * 0.40);
      hallGroup.add(wStep);
    }

    // Carved stone balustrades (`青石寻杖望柱栏杆`) along West, East & outer North terrace corners
    const addStoneBalustrade = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const ang = Math.atan2(x1 - x0, z1 - z0) - Math.PI * 0.5;
      const mx = (x0 + x1) * 0.5;
      const mz = (z0 + z1) * 0.5;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(len - 0.18, 0.38, 0.10),
        materials.bluestone
      );
      panel.position.set(mx, 0.44 + 0.24, mz);
      panel.rotation.y = -ang;
      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.09, 0.16),
        materials.bluestone
      );
      topRail.position.set(mx, 0.44 + 0.52, mz);
      topRail.rotation.y = -ang;
      hallGroup.add(panel, topRail);
      for (const [px, pz] of [[x0, z0], [x1, z1]]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.68, 0.18),
          materials.bluestone
        );
        post.position.set(px, 0.44 + 0.34, pz);
        const finial = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 6),
          materials.bluestone
        );
        finial.position.set(px, 0.44 + 0.74, pz);
        hallGroup.add(post, finial);
      }
    };
    addStoneBalustrade(-4.65, tz + 1.65, -4.65, tz - 1.65);
    addStoneBalustrade(4.65, tz + 1.65, 4.65, tz - 1.65);
    addStoneBalustrade(-4.65, tz - 1.65, -2.2, tz - 1.65);
    addStoneBalustrade(2.2, tz - 1.65, 4.65, tz - 1.65);

    // Pair of Ming Blue-and-White Porcelain Lotus Vats (`青花缠枝莲荷花缸`) on Terrace!
    for (const sx of [-1, 1]) {
      const vat = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.01, 0),
            new THREE.Vector2(0.28, 0.04),
            new THREE.Vector2(0.42, 0.34),
            new THREE.Vector2(0.39, 0.52),
            new THREE.Vector2(0.44, 0.56),
          ],
          16
        ),
        materials.bluePorcelain
      );
      vat.position.set(sx * 3.55, 0.49, tz + 0.85);
      const miniLeaf = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.22, 0.02, 12),
        materials.lotusLeaf
      );
      miniLeaf.position.set(sx * 3.55, 1.08, tz + 0.85);
      hallGroup.add(vat, miniLeaf);
    }
  }

  const floorY = plinthH + 0.06;

  // 2. Outer Veranda Columns (`四周步柱`), `扁作月梁` Tie Beams, `挂落` & `美人靠`
  const xCols = [-hallW * 0.5, -hallW * 0.26, 0, hallW * 0.26, hallW * 0.5];
  xCols.forEach((cx) => {
    for (const cz of [-hallD * 0.5, hallD * 0.5]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.165, eaveColH, 14),
        materials.chestnutWood
      );
      col.position.set(cx, floorY + eaveColH * 0.5, cz);
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.20, 0.24, 0.24, 14),
        materials.bluestone
      );
      base.position.set(cx, floorY + 0.12, cz);
      hallGroup.add(col, base);
    }
    // Interior veranda crescent tie-beams (`廊步轩梁`) linking outer columns to inner window ring
    for (const sz of [-1, 1]) {
      const tie = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.20, (hallD - coreD) * 0.5),
        materials.chestnutWood
      );
      tie.position.set(cx, floorY + eaveColH - 0.22, sz * (coreD * 0.5 + (hallD - coreD) * 0.25));
      hallGroup.add(tie);
    }
  });
  for (const cx of [-hallW * 0.5, hallW * 0.5]) {
    const midCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.165, eaveColH, 14),
      materials.chestnutWood
    );
    midCol.position.set(cx, floorY + eaveColH * 0.5, 0);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.24, 0.24, 14),
      materials.bluestone
    );
    base.position.set(cx, floorY + 0.12, 0);
    hallGroup.add(midCol, base);
  }

  for (let b = 0; b < xCols.length - 1; b++) {
    const span = xCols[b + 1] - xCols[b];
    const mx = (xCols[b] + xCols[b + 1]) * 0.5;
    for (const sz of [-1, 1]) {
      const gualuo = createGualuoFrieze(THREE, materials, span - 0.28, materials.chestnutWood);
      gualuo.position.set(mx, floorY + eaveColH - 0.08, sz * hallD * 0.5);
      hallGroup.add(gualuo);

      if (b === 0 || b === xCols.length - 2) {
        const bench = createMeirenkaoBench(
          THREE,
          materials,
          span - 0.52,
          materials.chestnutWood,
          sz
        );
        bench.position.set(mx, floorY, sz * hallD * 0.5);
        hallGroup.add(bench);
      }
    }
  }
  // East & West Veranda `挂落` & `美人靠` (trimmed cleanly inside corner columns)
  for (const sx of [-1, 1]) {
    for (const mz of [-hallD * 0.25, hallD * 0.25]) {
      const sideGualuo = createGualuoFrieze(
        THREE,
        materials,
        hallD * 0.5 - 0.32,
        materials.chestnutWood
      );
      sideGualuo.rotation.y = Math.PI * 0.5;
      sideGualuo.position.set(sx * hallW * 0.5, floorY + eaveColH - 0.08, mz);
      const sideBench = createMeirenkaoBench(
        THREE,
        materials,
        hallD * 0.5 - 0.52,
        materials.chestnutWood,
        1
      );
      sideBench.rotation.y = sx * Math.PI * 0.5;
      sideBench.position.set(sx * hallW * 0.5, floorY, mz);
      hallGroup.add(sideGualuo, sideBench);
    }
  }

  // 3. 3D Framed Four-Sided Floor-to-Ceiling Lattice Doors (`四面立体槅扇长窗`)
  const winH = eaveColH - 0.14;
  const innerX = [-coreW * 0.5, -coreW * 0.26, -coreW * 0.10, coreW * 0.10, coreW * 0.26, coreW * 0.5];
  for (const sz of [-1, 1]) {
    for (let i = 0; i < innerX.length - 1; i++) {
      if (i === 2) {
        const openSpan = innerX[3] - innerX[2];
        const transom = createSuzhouLatticeLeaf(THREE, materials, openSpan, 0.68, 0.09);
        transom.position.set(0, floorY + winH - 0.34, sz * coreD * 0.5);
        hallGroup.add(transom);
        for (const sx of [-1, 1]) {
          const leaf = createSuzhouLatticeLeaf(THREE, materials, 0.62, winH - 0.72, 0.075);
          leaf.position.set(
            sx * (openSpan * 0.5 - 0.14),
            floorY + (winH - 0.72) * 0.5,
            sz * (coreD * 0.5 - 0.26)
          );
          leaf.rotation.y = sx * sz * 0.96;
          hallGroup.add(leaf);
        }
      } else {
        const wSpan = innerX[i + 1] - innerX[i];
        // Split each wide bay into 2 authentic tall Suzhou `槅扇` leaves!
        for (let lf = 0; lf < 2; lf++) {
          const lw = wSpan * 0.5 - 0.02;
          const lx = innerX[i] + lw * 0.5 + lf * (wSpan * 0.5) + 0.01;
          const panel = createSuzhouLatticeLeaf(THREE, materials, lw, winH, 0.085);
          panel.position.set(lx, floorY + winH * 0.5, sz * coreD * 0.5);
          hallGroup.add(panel);
        }
      }
    }
  }
  for (const sx of [-1, 1]) {
    for (let b = 0; b < 4; b++) {
      const lw = coreD * 0.25 - 0.02;
      const lz = -coreD * 0.5 + (b + 0.5) * (coreD * 0.25);
      const sidePanel = createSuzhouLatticeLeaf(THREE, materials, lw, winH, 0.085);
      sidePanel.rotation.y = Math.PI * 0.5;
      sidePanel.position.set(sx * coreW * 0.5, floorY + winH * 0.5, lz);
      hallGroup.add(sidePanel);
    }
  }

  // 4. Ming-Style Interior Scholar Furnishings (`堂内紫檀大理石大插屏、翘头案、青花瓶与太师椅`)
  const screenBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.52, 0.44),
    materials.darkRosewood
  );
  screenBase.position.set(0, floorY + 0.26, 0.65);
  const screenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.15, 2.15, 0.12),
    materials.darkRosewood
  );
  screenFrame.position.set(0, floorY + 1.48, 0.65);
  const marbleInlay = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 0.14, 24),
    materials.taihuRock
  );
  marbleInlay.rotation.x = Math.PI * 0.5;
  marbleInlay.position.set(0, floorY + 1.56, 0.65);
  hallGroup.add(screenBase, screenFrame, marbleInlay);

  // Carved Qiaotou Altar Table (`紫檀翘头案`) + Blue-and-white vase & bronze censer
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.08, 0.72),
    materials.darkRosewood
  );
  tableTop.position.set(0, floorY + 0.86, -0.35);
  hallGroup.add(tableTop);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.84, 0.56),
      materials.darkRosewood
    );
    leg.position.set(sx * 0.98, floorY + 0.42, -0.35);
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.11, 0.74),
      materials.darkRosewood
    );
    wing.position.set(sx * 1.28, floorY + 0.91, -0.35);
    wing.rotation.z = -sx * 0.28;
    hallGroup.add(leg, wing);
  }
  const scholarVase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.10, 0.03),
        new THREE.Vector2(0.15, 0.18),
        new THREE.Vector2(0.07, 0.34),
        new THREE.Vector2(0.10, 0.44),
      ],
      14
    ),
    materials.bluePorcelain
  );
  scholarVase.position.set(-0.68, floorY + 0.90, -0.35);
  const censer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.10, 0.18, 12),
    materials.brassAccent
  );
  censer.position.set(0.58, floorY + 0.99, -0.35);
  hallGroup.add(scholarVase, censer);

  // Flanking Rosewood Taishi Chairs (`太师椅与茶几`)
  for (const sx of [-1, 1]) {
    const chair = new THREE.Group();
    chair.position.set(sx * 2.55, floorY, 0.15);
    chair.rotation.y = -sx * Math.PI * 0.5;
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.52), materials.darkRosewood);
    cSeat.position.y = 0.23;
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.06), materials.darkRosewood);
    cBack.position.set(0, 0.74, -0.23);
    chair.add(cSeat, cBack);
    hallGroup.add(chair);
  }

  // 5. Framed Plaque `"远香堂"` & Poetic Couplets
  const plaqueNorth = createFramedPlaque(THREE, materials, '远香堂', {
    width: 2.38,
    height: 0.76,
    depth: 0.09,
    bg: '#1f1612',
    fg: '#e8c77b',
  });
  plaqueNorth.rotation.y = Math.PI;
  plaqueNorth.position.set(0, floorY + eaveColH - 0.54, -hallD * 0.5 - 0.16);
  hallGroup.add(plaqueNorth);

  const coupletR = createFramedPlaque(THREE, materials, '荷风四面来', {
    width: 0.28,
    height: 2.18,
    depth: 0.05,
    vertical: true,
    bg: '#231813',
    fg: '#e5c376',
  });
  coupletR.rotation.y = Math.PI;
  coupletR.position.set(-hallW * 0.26, floorY + 2.05, -hallD * 0.5 - 0.18);
  const coupletL = createFramedPlaque(THREE, materials, '净水一池清', {
    width: 0.28,
    height: 2.18,
    depth: 0.05,
    vertical: true,
    bg: '#231813',
    fg: '#e5c376',
  });
  coupletL.rotation.y = Math.PI;
  coupletL.position.set(hallW * 0.26, floorY + 2.05, -hallD * 0.5 - 0.18);
  hallGroup.add(coupletR, coupletL);

  // 6. Museum-Grade Suzhou Roll-Ridge Hip-Gable Roof (`卷棚歇山黛瓦飞檐顶`)
  const mainRoof = createSuzhouRoof(THREE, materials, {
    spanW: hallW,
    spanD: hallD,
    overhang: 1.42,
    roofRise: 2.52,
    cornerLift: 0.65,
    slabT: 0.20,
    rollRidge: true,
    gableInset: 1.35,
    segX: 34,
    segZ: 24,
  });
  mainRoof.position.y = floorY + eaveColH;
  hallGroup.add(mainRoof);

  group.add(setShadow(hallGroup, true, true));

  // 7. Perforated `瘦皱漏透` Taihu Scholar Peak on South Forecourt (`远香堂南庭瑞云太湖奇峰`)
  const southPeak = createTaihuScholarPeak(THREE, materials, 1.32, 3.65, 2.4);
  southPeak.position.set(8.0, SHORE_Y, 27.5);
  group.add(southPeak);

  return { group, hallGroup };
}

// ============================================================================
// STAGE 4: 飞虹九曲 · 小飞虹三孔石梁朱栏廊桥与东岸九曲青石雕花平桥
// ============================================================================

export function buildXiaofeihongAndZigzagBridge(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_xiaofeihong_and_zigzag_bridge';

  // -------------------------------------------------------------------------
  // A. Xiaofeihong Covered Rainbow Bridge (`小飞虹 · 朱栏飞虹廊桥`)
  // Spans South Waterway at z = +18.5 from West Bank (-24.0) to East Bank (-10.0)
  // -------------------------------------------------------------------------
  const xfh = new THREE.Group();
  xfh.position.set(-17.0, 0, 18.5);

  const bridgeHalfSpan = 7.0;
  const midSpanHalf = 2.9;
  const bankDeckY = SHORE_Y + 0.06;  // 6.61m
  const crownDeckY = SHORE_Y + 0.90; // 7.45m
  const deckW = 2.72;

  // 1. Stone Abutments, Stepped Approach Ramps & Vermilion Lotus-Post Balustrades
  for (const sx of [-1, 1]) {
    const abut = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.45, deckW + 0.56),
      materials.bluestone
    );
    abut.position.set(sx * (bridgeHalfSpan + 0.35), SHORE_Y - 0.62, 0);
    xfh.add(abut);

    const rampLen = bridgeHalfSpan - midSpanHalf;
    const rampSlope = Math.atan2(crownDeckY - bankDeckY, rampLen);
    const rampHyp = Math.hypot(rampLen, crownDeckY - bankDeckY);

    // Arched stone cheek-beam (`青石券脸桥帮石`)
    const stoneBeam = new THREE.Mesh(
      new THREE.BoxGeometry(rampHyp + 0.22, 0.34, deckW + 0.22),
      materials.bluestone
    );
    stoneBeam.position.set(
      sx * (midSpanHalf + rampLen * 0.5),
      (crownDeckY + bankDeckY) * 0.5 - 0.14,
      0
    );
    stoneBeam.rotation.z = -sx * rampSlope;
    xfh.add(stoneBeam);

    const nSteps = 7;
    for (let s = 0; s < nSteps; s++) {
      const t = (s + 0.5) / nSteps;
      const sxPos = sx * (bridgeHalfSpan - t * rampLen);
      const syPos = bankDeckY + t * (crownDeckY - bankDeckY);
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen / nSteps + 0.06, 0.13, deckW - 0.14),
        materials.jinzhuanFloor
      );
      tread.position.set(sxPos, syPos, 0);
      xfh.add(tread);
    }

    // Intricate Vermilion Approach Balustrades (`朱漆卧棂栏杆与望柱`)
    for (const sz of [-1, 1]) {
      const zRail = sz * (deckW * 0.5 - 0.08);
      for (const hOff of [0.74, 0.38, 0.18]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(rampHyp, hOff > 0.6 ? 0.075 : 0.045, 0.085),
          materials.vermilionLacquer
        );
        rail.position.set(
          sx * (midSpanHalf + rampLen * 0.5),
          (crownDeckY + bankDeckY) * 0.5 + hOff,
          zRail
        );
        rail.rotation.z = -sx * rampSlope;
        xfh.add(rail);
      }

      for (const [px, py] of [
        [sx * bridgeHalfSpan, bankDeckY],
        [sx * (midSpanHalf + rampLen * 0.5), (crownDeckY + bankDeckY) * 0.5],
      ]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.13, 0.88, 0.13),
          materials.vermilionLacquer
        );
        post.position.set(px, py + 0.44, zRail);
        const lotusCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 8, 6),
          materials.brassAccent
        );
        lotusCap.scale.set(1, 1.3, 1);
        lotusCap.position.set(px, py + 0.93, zRail);
        xfh.add(post, lotusCap);
      }
    }
  }

  // 2. Cutwater Bluestone Piers (`分水尖青石桥墩`) + Central Arch Soffit + Dragon-Head Spouts (`螭首`)
  const pierH = crownDeckY - 0.18 - (POND_BED_Y - 0.30);
  for (const sx of [-1, 1]) {
    // Hexagonal cutwater stone pier (`船形分水石墩`)
    const pier = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.54, pierH, 6),
      materials.bluestone
    );
    pier.scale.set(1.0, 1.0, (deckW + 0.55) / 0.92);
    pier.position.set(sx * midSpanHalf, POND_BED_Y - 0.30 + pierH * 0.5, 0);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.24, deckW + 0.54),
      materials.bluestone
    );
    cap.position.set(sx * midSpanHalf, crownDeckY - 0.22, 0);
    xfh.add(pier, cap);
  }

  // Sculpted stone arch spandrel under central span (`桥腹券洞石梁`)
  const archShape = new THREE.Shape();
  archShape.moveTo(-midSpanHalf, crownDeckY - 0.52);
  archShape.quadraticCurveTo(0, crownDeckY - 0.08, midSpanHalf, crownDeckY - 0.52);
  archShape.lineTo(midSpanHalf, crownDeckY + 0.02);
  archShape.lineTo(-midSpanHalf, crownDeckY + 0.02);
  archShape.closePath();
  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: deckW + 0.24,
    bevelEnabled: false,
  });
  archGeo.translate(0, 0, -(deckW + 0.24) * 0.5);
  xfh.add(new THREE.Mesh(archGeo, materials.bluestone));

  // Carved stone water-spout gargoyles (`桥侧青石吸水兽螭首`)
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const spout = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.16, 0.42),
        materials.bluestone
      );
      spout.position.set(sx * midSpanHalf, crownDeckY - 0.12, sz * (deckW * 0.5 + 0.24));
      xfh.add(spout);
    }
  }

  const centerFloor = new THREE.Mesh(
    new THREE.BoxGeometry(midSpanHalf * 2 + 0.14, 0.06, deckW - 0.06),
    materials.jinzhuanFloor
  );
  centerFloor.position.set(0, crownDeckY + 0.03, 0);
  xfh.add(centerFloor);

  // 3. Vermilion Covered Gallery (`朱漆廊柱 + 鹅颈美人靠 + 步步锦挂落 + 轩梁`)
  const galleryTopY = crownDeckY + 0.06;
  const xfhColH = 2.64;
  const xfhCols = [-midSpanHalf + 0.12, -0.96, 0.96, midSpanHalf - 0.12];

  xfhCols.forEach((cx) => {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.125, xfhColH, 12),
        materials.vermilionLacquer
      );
      col.position.set(cx, galleryTopY + xfhColH * 0.5, sz * (deckW * 0.5 - 0.12));
      const stoneBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.18, 0.17, 12),
        materials.bluestone
      );
      stoneBase.position.set(cx, galleryTopY + 0.085, sz * (deckW * 0.5 - 0.12));
      xfh.add(col, stoneBase);
    }
    const crossTie = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.16, deckW - 0.28),
      materials.vermilionLacquer
    );
    crossTie.position.set(cx, galleryTopY + xfhColH - 0.15, 0);
    xfh.add(crossTie);
  });

  for (let i = 0; i < xfhCols.length - 1; i++) {
    const bSpan = xfhCols[i + 1] - xfhCols[i];
    const mx = (xfhCols[i] + xfhCols[i + 1]) * 0.5;
    for (const sz of [-1, 1]) {
      const bench = createMeirenkaoBench(
        THREE,
        materials,
        bSpan - 0.20,
        materials.vermilionLacquer,
        sz
      );
      bench.position.set(mx, galleryTopY, sz * (deckW * 0.5 - 0.12));
      const gualuo = createGualuoFrieze(
        THREE,
        materials,
        bSpan - 0.20,
        materials.vermilionLacquer
      );
      gualuo.position.set(mx, galleryTopY + xfhColH - 0.06, sz * (deckW * 0.5 - 0.12));
      xfh.add(bench, gualuo);
    }
  }

  const xfhPlaque = createFramedPlaque(THREE, materials, '小飞虹', {
    width: 1.48,
    height: 0.48,
    depth: 0.07,
    bg: '#231612',
    fg: '#eccb82',
  });
  xfhPlaque.rotation.y = Math.PI;
  xfhPlaque.position.set(0, galleryTopY + xfhColH - 0.42, -(deckW * 0.5 + 0.06));
  xfh.add(xfhPlaque);

  const xfhRoof = createSuzhouRoof(THREE, materials, {
    spanW: (midSpanHalf - 0.12) * 2,
    spanD: deckW - 0.24,
    overhang: 0.80,
    roofRise: 1.22,
    cornerLift: 0.44,
    slabT: 0.15,
    rollRidge: true,
    gableInset: 0.65,
    segX: 24,
    segZ: 14,
  });
  xfhRoof.position.y = galleryTopY + xfhColH;
  xfh.add(xfhRoof);

  group.add(setShadow(xfh, true, true));

  // -------------------------------------------------------------------------
  // B. East Nine-Turn Bluestone Zigzag Bridge (`九曲青石雕栏贴水平桥` · 精确斜接无穿模无缺口)
  // -------------------------------------------------------------------------
  const zigGroup = new THREE.Group();
  const zigDeckY = SHORE_Y + 0.12;
  const zigW = 1.64;
  const zigPts = [
    [25.6, -4.5],
    [22.2, -2.3],
    [18.5, -6.5],
    [14.8, -2.5],
    [11.2, -4.5],
  ];

  // Shore & Island octagonal stone landing pads tucked cleanly beneath deck top
  for (const [endX, endZ] of [zigPts[0], zigPts[zigPts.length - 1]]) {
    const gy = gardenHeightAt(endX, endZ);
    const padTopY = zigDeckY - 0.02;
    const padH = Math.max(0.22, padTopY - gy + 0.24);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.30, padH, 8),
      materials.bluestone
    );
    pad.position.set(endX, padTopY - padH * 0.5, endZ);
    zigGroup.add(pad);
  }

  // Compute exact 2D angle-bisector miter vectors `m_k` at all 5 vertices of `zigPts`
  const segNormals = [];
  for (let i = 0; i < zigPts.length - 1; i++) {
    const dx = zigPts[i + 1][0] - zigPts[i][0];
    const dz = zigPts[i + 1][1] - zigPts[i][1];
    const len = Math.hypot(dx, dz);
    segNormals.push([-dz / len, dx / len]);
  }
  const miterVecs = zigPts.map((_, k) => {
    if (k === 0) return segNormals[0];
    if (k === zigPts.length - 1) return segNormals[segNormals.length - 1];
    const nPrev = segNormals[k - 1];
    const nNext = segNormals[k];
    const denom = Math.max(0.25, 1 + nPrev[0] * nNext[0] + nPrev[1] * nNext[1]);
    return [(nPrev[0] + nNext[0]) / denom, (nPrev[1] + nNext[1]) / denom];
  });

  // Helper: extrude a seamless mitered horizontal slab with uniform world-space UVs
  const buildMiteredBridgeSlab = (halfWidth, yBottom, thickness, uvScale, mat) => {
    const leftLoop = zigPts.map(([px, pz], k) => [
      px + miterVecs[k][0] * halfWidth,
      pz + miterVecs[k][1] * halfWidth,
    ]);
    const rightLoop = zigPts.map(([px, pz], k) => [
      px - miterVecs[k][0] * halfWidth,
      pz - miterVecs[k][1] * halfWidth,
    ]);
    const shape = new THREE.Shape();
    // Remember: after `rotateX(-Math.PI * 0.5)`, `(sx, sy)` maps to world `(sx, -sy)`!
    leftLoop.forEach(([wx, wz], idx) => {
      if (idx === 0) shape.moveTo(wx, -wz);
      else shape.lineTo(wx, -wz);
    });
    for (let idx = rightLoop.length - 1; idx >= 0; idx--) {
      shape.lineTo(rightLoop[idx][0], -rightLoop[idx][1]);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI * 0.5);
    const uvAttr = geo.attributes.uv;
    if (uvAttr) {
      for (let u = 0; u < uvAttr.count; u++) {
        uvAttr.setXY(u, uvAttr.getX(u) * uvScale, uvAttr.getY(u) * uvScale);
      }
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    return mesh;
  };

  // 1. Seamless mitered bluestone bridge deck + recessed Jinzhuan brick walkway inlay
  const deckSlabMesh = buildMiteredBridgeSlab(
    zigW * 0.5,
    zigDeckY - 0.22,
    0.22,
    0.16,
    materials.bluestone
  );
  const deckInlayMesh = buildMiteredBridgeSlab(
    zigW * 0.5 - 0.21,
    zigDeckY + 0.002,
    0.028,
    0.14,
    materials.jinzhuanFloor
  );
  zigGroup.add(deckSlabMesh, deckInlayMesh);

  // 2. Mitered Left & Right Stone Railings (`青石罗汉栏板`) + Single Corner Posts (`莲瓣望柱`)
  const railOff = zigW * 0.5 - 0.10;
  const leftPosts = zigPts.map(([px, pz], k) => [
    px + miterVecs[k][0] * railOff,
    pz + miterVecs[k][1] * railOff,
  ]);
  const rightPosts = zigPts.map(([px, pz], k) => [
    px - miterVecs[k][0] * railOff,
    pz - miterVecs[k][1] * railOff,
  ]);

  // Exactly ONE stone post (`望柱`) at every left and right miter corner/endpoint
  for (let k = 0; k < zigPts.length; k++) {
    const bisAng = Math.atan2(miterVecs[k][1], miterVecs[k][0]);
    for (const [px, pz] of [leftPosts[k], rightPosts[k]]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.17, 0.36, 0.17),
        materials.bluestone
      );
      post.position.set(px, zigDeckY + 0.18, pz);
      post.rotation.y = -bisAng;
      const capCollar = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.045, 0.20),
        materials.bluestone
      );
      capCollar.position.set(px, zigDeckY + 0.37, pz);
      capCollar.rotation.y = -bisAng;
      const lotusBud = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 8, 6),
        materials.bluestone
      );
      lotusBud.scale.set(1, 1.18, 1);
      lotusBud.position.set(px, zigDeckY + 0.44, pz);
      zigGroup.add(post, capCollar, lotusBud);
    }

    // Interior bluestone piers tucked strictly beneath `zigDeckY - 0.22` deck soffit
    if (k > 0 && k < zigPts.length - 1) {
      const [kx, kz] = zigPts[k];
      const soffitY = zigDeckY - 0.22;
      const pierH2 = soffitY - (POND_BED_Y - 0.25);
      const pier = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.54, pierH2, 8),
        materials.bluestone
      );
      pier.position.set(kx, POND_BED_Y - 0.25 + pierH2 * 0.5, kz);
      const drumCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.86, 0.78, 0.20, 8),
        materials.bluestone
      );
      drumCap.position.set(kx, soffitY - 0.10, kz);
      zigGroup.add(pier, drumCap);
    }
  }

  // Non-crossing curb spans running strictly from `L_i -> L_{i+1}` and `R_i -> R_{i+1}`
  const addCurbSpan = (p0, p1) => {
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    const span = Math.hypot(dx, dz);
    const clearLen = Math.max(0.2, span - 0.15);
    const ang = Math.atan2(dz, dx);
    const mx = (p0[0] + p1[0]) * 0.5;
    const mz = (p0[1] + p1[1]) * 0.5;

    const curbBody = new THREE.Mesh(
      new THREE.BoxGeometry(clearLen, 0.19, 0.11),
      materials.bluestone
    );
    curbBody.position.set(mx, zigDeckY + 0.105, mz);
    curbBody.rotation.y = -ang;

    const curbCoping = new THREE.Mesh(
      new THREE.BoxGeometry(clearLen + 0.02, 0.055, 0.15),
      materials.bluestone
    );
    curbCoping.position.set(mx, zigDeckY + 0.225, mz);
    curbCoping.rotation.y = -ang;
    zigGroup.add(curbBody, curbCoping);
  };
  for (let i = 0; i < zigPts.length - 1; i++) {
    addCurbSpan(leftPosts[i], leftPosts[i + 1]);
    addCurbSpan(rightPosts[i], rightPosts[i + 1]);
  }

  group.add(setShadow(zigGroup, true, true));
  return { group, xiaofeihong: xfh, zigzagBridge: zigGroup };
}

// ============================================================================
// STAGE 5: 香洲画舫 · 浮雕青石舫身、船头古琴敞轩、什锦中舱与二层凭栏澄观楼
// ============================================================================

export function buildXiangzhouStoneBoat(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_xiangzhou_stone_boat';

  const boat = new THREE.Group();
  boat.position.set(-21.2, 0, -3.0);

  const deckY = SHORE_Y + 0.22; // 6.77m
  const hullBaseY = POND_BED_Y - 0.25;
  const hullH = deckY - hullBaseY;

  // 1. Sculpted Bluestone Pleasure-Boat Hull (`青石须弥浮雕石舫船体` · 全宽包覆前轩廊柱不悬挑)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-7.85, -2.55);
  hullShape.lineTo(6.48, -2.55);
  hullShape.quadraticCurveTo(7.78, -2.18, 8.58, 0);
  hullShape.quadraticCurveTo(7.78, 2.18, 6.48, 2.55);
  hullShape.lineTo(-7.85, 2.55);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: hullH,
    bevelEnabled: false,
  });
  hullGeo.rotateX(-Math.PI * 0.5);
  const hullMesh = new THREE.Mesh(hullGeo, materials.bluestone);
  hullMesh.position.y = hullBaseY;
  boat.add(hullMesh);

  // Raised Bluestone Rub-Rails & Wave-Relief Hull Mouldings (`石舫水浪纹束腰线脚`)
  for (const bandY of [WATER_Y + 0.14, deckY - 0.06]) {
    const bandGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.07,
      bevelSegments: 2,
    });
    bandGeo.rotateX(-Math.PI * 0.5);
    const bandMesh = new THREE.Mesh(bandGeo, materials.bluestone);
    bandMesh.position.y = bandY;
    boat.add(bandMesh);
  }

  // Carved Prow Cloud-Scroll Gunwale & Brass Mooring Rings (`昂首卷云青石船头与系缆铜环`)
  const prowLip = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.26, 3.4),
    materials.bluestone
  );
  prowLip.position.set(7.42, deckY + 0.14, 0);
  prowLip.rotation.z = 0.14;
  boat.add(prowLip);

  for (const sz of [-1, 1]) {
    const prowRail = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.34, 0.18),
      materials.bluestone
    );
    prowRail.position.set(7.38, deckY + 0.36, sz * 1.62);
    prowRail.rotation.z = 0.14;
    prowRail.rotation.y = -sz * 0.30;
    const brassRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.028, 6, 14),
      materials.brassAccent
    );
    brassRing.position.set(7.68, WATER_Y + 0.42, sz * 1.82);
    boat.add(prowRail, brassRing);
  }

  // Hull-conforming Jinzhuan deck floor (`随船体弧度内缩的金砖甲板` · 零尖角外露)
  const deckShape = new THREE.Shape();
  deckShape.moveTo(-7.68, -2.38);
  deckShape.lineTo(6.35, -2.38);
  deckShape.quadraticCurveTo(7.48, -1.98, 8.18, 0);
  deckShape.quadraticCurveTo(7.48, 1.98, 6.35, 2.38);
  deckShape.lineTo(-7.68, 2.38);
  deckShape.closePath();
  const deckFloorGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: 0.06,
    bevelEnabled: false,
  });
  deckFloorGeo.rotateX(-Math.PI * 0.5);
  {
    const duv = deckFloorGeo.attributes.uv;
    if (duv) {
      for (let u = 0; u < duv.count; u++) {
        duv.setXY(u, duv.getX(u) * 0.14, duv.getY(u) * 0.14);
      }
    }
  }
  const deckFloor = new THREE.Mesh(deckFloorGeo, materials.jinzhuanFloor);
  deckFloor.position.y = deckY;
  boat.add(deckFloor);

  // Carved Stone Gangway & Balustrades at Boat Stern (`岸边青石跳板桥`)
  const sternStep = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.36, 3.5),
    materials.bluestone
  );
  sternStep.position.set(-8.38, SHORE_Y + 0.06, 0);
  boat.add(sternStep);

  const bFloorY = deckY + 0.06;

  // 2. Front Open Prow Tea Pavilion (`船头四面敞轩 + 古琴茶席`)
  const prowW = 3.0;
  const prowD = 4.1;
  const prowCx = 4.8;
  const prowColH = 2.88;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.13, prowColH, 12),
        materials.chestnutWood
      );
      col.position.set(prowCx + sx * prowW * 0.5, bFloorY + prowColH * 0.5, sz * prowD * 0.5);
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.18, 0.16, 12),
        materials.bluestone
      );
      drum.position.set(prowCx + sx * prowW * 0.5, bFloorY + 0.08, sz * prowD * 0.5);
      boat.add(col, drum);
    }
    const bench = createMeirenkaoBench(THREE, materials, prowW - 0.22, materials.chestnutWood, sx);
    bench.position.set(prowCx, bFloorY, sx * prowD * 0.5);
    const breezeBench = createMeirenkaoBench(THREE, materials, 1.45, materials.chestnutWood, sx);
    breezeBench.position.set(2.5, bFloorY, sx * prowD * 0.5);
    const gualuo = createGualuoFrieze(THREE, materials, prowW - 0.22, materials.chestnutWood);
    gualuo.position.set(prowCx, bFloorY + prowColH - 0.06, sx * prowD * 0.5);
    boat.add(bench, breezeBench, gualuo);
  }
  const frontGualuo = createGualuoFrieze(THREE, materials, prowD - 0.24, materials.chestnutWood);
  frontGualuo.rotation.y = Math.PI * 0.5;
  frontGualuo.position.set(prowCx + prowW * 0.5, bFloorY + prowColH - 0.06, 0);
  boat.add(frontGualuo);

  // Scholar Guqin & Porcelain Tea Table inside Open Prow Pavilion (`船头抚琴煮茗雅席`)
  const teaTable = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.68, 1.48),
    materials.darkRosewood
  );
  teaTable.position.set(prowCx, bFloorY + 0.34, 0);
  const guqin = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.05, 1.16),
    materials.chestnutWood
  );
  guqin.position.set(prowCx + 0.18, bFloorY + 0.71, 0);
  const teapot = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 8),
    materials.bluePorcelain
  );
  teapot.position.set(prowCx - 0.18, bFloorY + 0.74, -0.25);
  boat.add(teaTable, guqin, teapot);
  for (const sz of [-0.95, 0.95]) {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.22, 0.44, 10),
      materials.bluePorcelain
    );
    stool.position.set(prowCx, bFloorY + 0.22, sz);
    boat.add(stool);
  }

  const xzPlaque = createFramedPlaque(THREE, materials, '香洲', {
    width: 1.42,
    height: 0.52,
    depth: 0.07,
    bg: '#1f1713',
    fg: '#e8c77a',
  });
  xzPlaque.rotation.y = Math.PI * 0.5;
  xzPlaque.position.set(prowCx + prowW * 0.5 + 0.14, bFloorY + prowColH - 0.44, 0);
  boat.add(xzPlaque);

  const prowRoof = createSuzhouRoof(THREE, materials, {
    spanW: prowW,
    spanD: prowD,
    overhang: 0.76,
    roofRise: 1.42,
    cornerLift: 0.44,
    slabT: 0.16,
    rollRidge: true,
    gableInset: 0.58,
    segX: 18,
    segZ: 18,
  });
  prowRoof.position.set(prowCx, bFloorY + prowColH, 0);
  boat.add(prowRoof);

  // 3. Mid-Boat Cabin (`中舱立体槅扇曲室`)
  const cabW = 3.4;
  const cabD = 4.2;
  const cabCx = 0.0;
  const cabH = 3.02;

  for (const sz of [-1, 1]) {
    for (let lf = 0; lf < 3; lf++) {
      const lw = (cabW - 0.24) / 3;
      const lx = cabCx - (cabW - 0.24) * 0.5 + (lf + 0.5) * lw;
      const leaf = createSuzhouLatticeLeaf(THREE, materials, lw - 0.02, cabH - 0.14, 0.08);
      leaf.position.set(lx, bFloorY + (cabH - 0.14) * 0.5, sz * (cabD * 0.5 - 0.06));
      boat.add(leaf);
    }
  }
  for (const sx of [-1, 1]) {
    // Flanking lattice panels + central open walkthrough doorway with transom (`中舱前后穿堂敞门`)
    for (const lz of [-cabD * 0.34, cabD * 0.34]) {
      const leaf = createSuzhouLatticeLeaf(THREE, materials, cabD * 0.26, cabH - 0.14, 0.08);
      leaf.rotation.y = Math.PI * 0.5;
      leaf.position.set(cabCx + sx * (cabW * 0.5 - 0.06), bFloorY + (cabH - 0.14) * 0.5, lz);
      boat.add(leaf);
    }
    const cabTransom = createSuzhouLatticeLeaf(THREE, materials, cabD * 0.38, 0.58, 0.08);
    cabTransom.rotation.y = Math.PI * 0.5;
    cabTransom.position.set(cabCx + sx * (cabW * 0.5 - 0.06), bFloorY + cabH - 0.43, 0);
    boat.add(cabTransom);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.135, cabH, 12),
        materials.chestnutWood
      );
      col.position.set(cabCx + sx * cabW * 0.5, bFloorY + cabH * 0.5, sz * cabD * 0.5);
      boat.add(col);
    }
  }
  const cabRoof = createSuzhouRoof(THREE, materials, {
    spanW: cabW,
    spanD: cabD,
    overhang: 0.68,
    roofRise: 1.28,
    cornerLift: 0.34,
    slabT: 0.16,
    rollRidge: true,
    gableInset: 0.55,
    segX: 18,
    segZ: 18,
  });
  cabRoof.position.set(cabCx, bFloorY + cabH, 0);
  boat.add(cabRoof);

  // 4. Two-Story Stern Belvedere (`船尾二层澄观楼 + 穿堂门洞 + 环形腰檐 + 二层雕花栏杆`)
  const sternW = 4.0;
  const sternD = 4.4;
  const sternCx = -5.2;
  const sternF1H = 2.95;
  const sternF2H = 2.55;

  // Split F1 masonry cabin around central walkthrough corridor (`z in [-0.72, +0.72]`) so stern gangway opens onto deck!
  for (const sz of [-1, 1]) {
    const sideBlock = new THREE.Mesh(
      new THREE.BoxGeometry(sternW - 0.16, sternF1H, 1.36),
      materials.whiteWall
    );
    sideBlock.position.set(sternCx, bFloorY + sternF1H * 0.5, sz * 1.44);
    boat.add(sideBlock);
  }
  const topLintelBlock = new THREE.Mesh(
    new THREE.BoxGeometry(sternW - 0.16, 0.68, 1.56),
    materials.whiteWall
  );
  topLintelBlock.position.set(sternCx, bFloorY + sternF1H - 0.34, 0);
  boat.add(topLintelBlock);
  for (const sx of [-1, 1]) {
    const portalFrame = createGualuoFrieze(THREE, materials, 1.44, materials.chestnutWood);
    portalFrame.rotation.y = Math.PI * 0.5;
    portalFrame.position.set(sternCx + sx * (sternW * 0.5 - 0.08), bFloorY + sternF1H - 0.68, 0);
    boat.add(portalFrame);
  }

  // Carved F1 circular scholar windows on North & South boat hull cabin walls (`船尾白墙圆景花窗`)
  for (const sz of [-1, 1]) {
    const cRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.055, 8, 22),
      materials.greyBrickTrim
    );
    cRim.position.set(sternCx, bFloorY + 1.56, sz * (sternD * 0.5 - 0.06));
    const cPanel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20),
      materials.latticeWindow
    );
    cPanel.rotation.x = Math.PI * 0.5;
    cPanel.position.set(sternCx, bFloorY + 1.56, sz * (sternD * 0.5 - 0.07));
    boat.add(cRim, cPanel);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.14, sternF1H, 12),
        materials.chestnutWood
      );
      col1.position.set(sternCx + sx * sternW * 0.5, bFloorY + sternF1H * 0.5, sz * sternD * 0.5);
      boat.add(col1);
    }
  }

  // F1 annular waist-eave skirt roof (`一层回字形披水腰檐`)
  const f2BaseY = bFloorY + sternF1H;
  const sternW2 = sternW - 0.48;
  const sternD2 = sternD - 0.48;
  {
    const inHW = sternW2 * 0.5 + 0.08;
    const inHD = sternD2 * 0.5 + 0.08;
    const outHW = sternW * 0.5 + 0.68;
    const outHD = sternD * 0.5 + 0.74;
    const wRise = 0.62;
    const wSlab = 0.13;
    const rings = 5;
    const segsPerSide = 8;
    const totalSegs = segsPerSide * 4;

    const rectPt = (hw, hd, idx) => {
      const side = Math.min(3, Math.floor(idx / segsPerSide));
      const u = -1 + (2 * (idx - side * segsPerSide)) / segsPerSide;
      if (side === 0) return [u * hw, hd];
      if (side === 1) return [hw, -u * hd];
      if (side === 2) return [-u * hw, -hd];
      return [-hw, u * hd];
    };

    const wTopP = [];
    const wTopU = [];
    const wTopI = [];
    const wBotP = [];
    const wBotI = [];

    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      for (let c = 0; c <= totalSegs; c++) {
        const [ix, iz] = rectPt(inHW, inHD, c % totalSegs);
        const [ox, oz] = rectPt(outHW, outHD, c % totalSegs);
        const px = ix + (ox - ix) * t;
        const pz = iz + (oz - iz) * t;
        const cx = Math.max(0, (Math.abs(px) / outHW - 0.68) / 0.32);
        const cz = Math.max(0, (Math.abs(pz) / outHD - 0.68) / 0.32);
        const lift = 0.32 * Math.pow(cx * cz, 1.35) * Math.pow(t, 1.6);
        const py = f2BaseY + wRise * Math.pow(1 - t, 1.35) + lift + wSlab;
        wTopP.push(px, py, pz);
        wTopU.push((c / totalSegs) * 8, t * 1.4);
        wBotP.push(px, py - wSlab, pz);
      }
    }
    const stride = totalSegs + 1;
    for (let r = 0; r < rings; r++) {
      for (let c = 0; c < totalSegs; c++) {
        const a = r * stride + c;
        const b = a + 1;
        const d = (r + 1) * stride + c;
        const e = d + 1;
        wTopI.push(a, b, d, b, e, d);
        wBotI.push(a, d, b, b, d, e);
      }
    }
    const wTopGeo = new THREE.BufferGeometry();
    wTopGeo.setAttribute('position', new THREE.Float32BufferAttribute(wTopP, 3));
    wTopGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wTopU, 2));
    wTopGeo.setIndex(wTopI);
    wTopGeo.computeVertexNormals();
    const wTopMesh = new THREE.Mesh(wTopGeo, materials.suzhouTile);
    wTopMesh.position.set(sternCx, 0, 0);
    boat.add(wTopMesh);

    const wBotGeo = new THREE.BufferGeometry();
    wBotGeo.setAttribute('position', new THREE.Float32BufferAttribute(wBotP, 3));
    wBotGeo.setIndex(wBotI);
    wBotGeo.computeVertexNormals();
    const wBotMesh = new THREE.Mesh(wBotGeo, materials.roofSoffit);
    wBotMesh.position.set(sternCx, 0, 0);
    boat.add(wBotMesh);
  }

  // F2 Upper Belvedere with 3D Framed Lattice Windows & Upper Window Sill Railings (`澄观楼二层寻丈栏杆`)
  for (const sz of [-1, 1]) {
    for (let lf = 0; lf < 3; lf++) {
      const lw = (sternW2 - 0.24) / 3;
      const lx = sternCx - (sternW2 - 0.24) * 0.5 + (lf + 0.5) * lw;
      const leaf2 = createSuzhouLatticeLeaf(THREE, materials, lw - 0.02, sternF2H - 0.14, 0.075);
      leaf2.position.set(lx, f2BaseY + (sternF2H - 0.14) * 0.5, sz * (sternD2 * 0.5 - 0.06));
      boat.add(leaf2);
    }
  }
  for (const sx of [-1, 1]) {
    for (let lf = 0; lf < 3; lf++) {
      const lw = (sternD2 - 0.24) / 3;
      const lz = -(sternD2 - 0.24) * 0.5 + (lf + 0.5) * lw;
      const leaf2 = createSuzhouLatticeLeaf(THREE, materials, lw - 0.02, sternF2H - 0.14, 0.075);
      leaf2.rotation.y = Math.PI * 0.5;
      leaf2.position.set(sternCx + sx * (sternW2 * 0.5 - 0.06), f2BaseY + (sternF2H - 0.14) * 0.5, lz);
      boat.add(leaf2);
    }
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, sternF2H - 0.04, 12),
        materials.chestnutWood
      );
      col2.position.set(
        sternCx + sx * sternW2 * 0.5,
        f2BaseY + (sternF2H - 0.04) * 0.5,
        sz * sternD2 * 0.5
      );
      boat.add(col2);
    }
  }

  const cgPlaque = createFramedPlaque(THREE, materials, '澄观楼', {
    width: 1.38,
    height: 0.44,
    depth: 0.06,
    bg: '#231813',
    fg: '#e7c578',
  });
  cgPlaque.rotation.y = Math.PI * 0.5;
  cgPlaque.position.set(sternCx + sternW2 * 0.5 + 0.10, f2BaseY + sternF2H - 0.38, 0);
  boat.add(cgPlaque);

  const sternTopRoof = createSuzhouRoof(THREE, materials, {
    spanW: sternW2,
    spanD: sternD2,
    overhang: 0.98,
    roofRise: 1.68,
    cornerLift: 0.54,
    slabT: 0.16,
    rollRidge: false,
    gableInset: 0.72,
    segX: 20,
    segZ: 20,
  });
  sternTopRoof.position.set(sternCx, f2BaseY + sternF2H, 0);
  boat.add(sternTopRoof);

  group.add(setShadow(boat, true, true));
  return { group, boat };
}

// ============================================================================
// STAGE 6: 叠山扇亭 · 湖心玲珑太湖石假山洞壑、雪香云蔚六角亭与与谁同坐扇面亭
// ============================================================================

function createHexagonalSuzhouPavilion(THREE, materials) {
  const g = new THREE.Group();
  const radius = 2.38;
  const plinthH = 0.50;
  const colH = 2.86;

  // Moulded hexagonal Sumeru bluestone plinth & Jinzhuan floor
  const baseFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.46, radius + 0.56, plinthH * 0.52, 6),
    materials.bluestone
  );
  baseFoot.position.y = plinthH * 0.26;
  const baseCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.48, radius + 0.42, plinthH * 0.48, 6),
    materials.bluestone
  );
  baseCap.position.y = plinthH * 0.76;
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.36, radius + 0.36, 0.06, 6),
    materials.jinzhuanFloor
  );
  floor.position.y = plinthH + 0.03;
  g.add(baseFoot, baseCap, floor);

  // Carved scholar stone chess table (`青石围棋石桌与四座石鼓凳`)
  const floorY = plinthH + 0.06;
  const sPed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.34, 0.62, 10),
    materials.bluestone
  );
  sPed.position.y = floorY + 0.31;
  const sTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.64, 0.09, 16),
    materials.bluestone
  );
  sTop.position.y = floorY + 0.66;
  g.add(sPed, sTop);
  for (let s = 0; s < 4; s++) {
    const sa = (s / 4) * Math.PI * 2 + 0.4;
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.20, 0.42, 12),
      materials.bluestone
    );
    stool.position.set(Math.cos(sa) * 0.96, floorY + 0.21, Math.sin(sa) * 0.96);
    g.add(stool);
  }

  const verts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    verts.push([Math.cos(a) * radius, Math.sin(a) * radius]);
  }
  verts.forEach(([vx, vz]) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.132, colH, 12),
      materials.chestnutWood
    );
    col.position.set(vx, floorY + colH * 0.5, vz);
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.19, 0.19, 12),
      materials.bluestone
    );
    drum.position.set(vx, floorY + 0.095, vz);
    g.add(col, drum);
  });

  for (let i = 0; i < 6; i++) {
    const [x0, z0] = verts[i];
    const [x1, z1] = verts[(i + 1) % 6];
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const sideLen = Math.hypot(x1 - x0, z1 - z0);
    const outAng = Math.atan2(mx, mz);

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(sideLen + 0.12, 0.26, 0.20),
      materials.chestnutWood
    );
    beam.position.set(mx, floorY + colH - 0.06, mz);
    beam.rotation.y = outAng;
    g.add(beam);

    const gualuo = createGualuoFrieze(THREE, materials, sideLen - 0.24, materials.chestnutWood);
    gualuo.position.set(mx, floorY + colH - 0.18, mz);
    gualuo.rotation.y = outAng;
    g.add(gualuo);

    if (i !== 0 && i !== 5) {
      const bench = createMeirenkaoBench(
        THREE,
        materials,
        sideLen - 0.26,
        materials.chestnutWood,
        1
      );
      bench.position.set(mx, floorY, mz);
      bench.rotation.y = outAng;
      g.add(bench);
    } else {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(sideLen * 0.78, plinthH * 0.55, 0.55),
        materials.bluestone
      );
      step.position.set(mx * 1.18, plinthH * 0.275, mz * 1.18);
      step.rotation.y = outAng;
      g.add(step);
    }
  }

  const sMidX = (verts[5][0] + verts[0][0]) * 0.5;
  const sMidZ = (verts[5][1] + verts[0][1]) * 0.5;
  const sAng = Math.atan2(sMidX, sMidZ);
  const plaque = createFramedPlaque(THREE, materials, '雪香云蔚', {
    width: 1.46,
    height: 0.46,
    depth: 0.07,
    bg: '#1f1612',
    fg: '#e8c77b',
  });
  plaque.position.set(sMidX * 1.07, floorY + colH - 0.42, sMidZ * 1.07);
  plaque.rotation.y = sAng;
  g.add(plaque);

  // Watertight 6-Sided Concave Upturned-Eave Roof (`六角攒尖高翘嫩戗发戗顶`)
  const eaveY = floorY + colH;
  const outerR = radius + 1.32;
  const roofRise = 2.52;
  const slabT = 0.16;
  const rings = 12;
  const sides = 6;
  const sub = 6;
  const totalCols = sides * sub;

  const rPos = [];
  const rUV = [];
  const rIdx = [];
  const bPos = [];
  const bIdx = [];

  for (let ri = 0; ri <= rings; ri++) {
    const t = ri / rings;
    for (let ci = 0; ci <= totalCols; ci++) {
      const sideIdx = Math.min(sides - 1, Math.floor(ci / sub));
      const localU = (ci - sideIdx * sub) / sub;
      const a0 = (sideIdx / 6) * Math.PI * 2 + Math.PI / 6;
      const a1 = ((sideIdx + 1) / 6) * Math.PI * 2 + Math.PI / 6;
      const ex = (Math.cos(a0) * (1 - localU) + Math.cos(a1) * localU) * outerR * t;
      const ez = (Math.sin(a0) * (1 - localU) + Math.sin(a1) * localU) * outerR * t;

      const cornerFactor = Math.pow(Math.abs(localU - 0.5) * 2, 1.8) * Math.pow(t, 2.2);
      const yTop = eaveY + roofRise * Math.pow(1 - t, 1.48) + 0.64 * cornerFactor + slabT;

      rPos.push(ex, yTop, ez);
      rUV.push((ci / totalCols) * 6, t * 2.8);
      bPos.push(ex, yTop - slabT, ez);
    }
  }
  const stride = totalCols + 1;
  for (let ri = 0; ri < rings; ri++) {
    for (let ci = 0; ci < totalCols; ci++) {
      const a = ri * stride + ci;
      const b = a + 1;
      const d = (ri + 1) * stride + ci;
      const e = d + 1;
      rIdx.push(a, d, b, b, d, e);
      bIdx.push(a, b, d, b, e, d);
    }
  }
  for (let ci = 0; ci < totalCols; ci++) {
    const i0 = rings * stride + ci;
    const i1 = i0 + 1;
    const baseIdx = bPos.length / 3;
    bPos.push(
      rPos[i0 * 3], rPos[i0 * 3 + 1], rPos[i0 * 3 + 2],
      rPos[i1 * 3], rPos[i1 * 3 + 1], rPos[i1 * 3 + 2],
      rPos[i0 * 3], rPos[i0 * 3 + 1] - slabT, rPos[i0 * 3 + 2],
      rPos[i1 * 3], rPos[i1 * 3 + 1] - slabT, rPos[i1 * 3 + 2]
    );
    bIdx.push(baseIdx, baseIdx + 2, baseIdx + 1, baseIdx + 1, baseIdx + 2, baseIdx + 3);
  }

  const hexTopGeo = new THREE.BufferGeometry();
  hexTopGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  hexTopGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUV, 2));
  hexTopGeo.setIndex(rIdx);
  hexTopGeo.computeVertexNormals();
  g.add(new THREE.Mesh(hexTopGeo, materials.suzhouTile));

  const hexBotGeo = new THREE.BufferGeometry();
  hexBotGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
  hexBotGeo.setIndex(bIdx);
  hexBotGeo.computeVertexNormals();
  g.add(new THREE.Mesh(hexBotGeo, materials.roofSoffit));

  // 6 Swept Corner Ridges (`六条高翘发戗翼角脊`) & Gilded Lotus-Gourd Finial (`攒尖宝葫芦顶`)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const rx = Math.cos(a) * outerR * t;
      const rz = Math.sin(a) * outerR * t;
      const ry =
        eaveY +
        roofRise * Math.pow(1 - t, 1.48) +
        0.64 * Math.pow(t, 2.2) +
        slabT +
        0.05 +
        (k === 8 ? 0.18 : 0);
      pts.push(new THREE.Vector3(rx, ry, rz));
    }
    pts.push(
      new THREE.Vector3(
        Math.cos(a) * (outerR + 0.22),
        eaveY + 0.64 + slabT + 0.44,
        Math.sin(a) * (outerR + 0.22)
      )
    );
    const rTube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.075, 6, false),
      materials.roofRidge
    );
    g.add(rTube);
  }

  const finialBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.32, 0.30, 8),
    materials.roofRidge
  );
  finialBase.position.y = eaveY + roofRise + slabT + 0.13;
  const finialBulb1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 12, 10),
    materials.brassAccent
  );
  finialBulb1.position.y = eaveY + roofRise + slabT + 0.38;
  const finialBulb2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    materials.brassAccent
  );
  finialBulb2.position.y = eaveY + roofRise + slabT + 0.64;
  const finialSpire = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.26, 8),
    materials.brassAccent
  );
  finialSpire.position.y = eaveY + roofRise + slabT + 0.84;
  g.add(finialBase, finialBulb1, finialBulb2, finialSpire);

  return setShadow(g, true, true);
}

/**
 * Waterside Fan-Shaped Pavilion (`与谁同坐轩 · 扇面亭`)
 */
function createFanPavilion(THREE, materials) {
  const g = new THREE.Group();
  const rInner = 2.2;
  const rOuter = 4.95;
  const rRoofIn = 1.62;
  const rRoofOut = 5.72;
  const halfAng = (38 * Math.PI) / 180;
  const plinthH = 0.54;
  const colH = 2.74;

  const sectorShape = new THREE.Shape();
  sectorShape.absarc(0, 0, rOuter + 0.30, -halfAng - 0.04, halfAng + 0.04, false);
  sectorShape.absarc(0, 0, rInner - 0.30, halfAng + 0.04, -halfAng - 0.04, true);
  sectorShape.closePath();

  const fanPlinthGeo = new THREE.ExtrudeGeometry(sectorShape, {
    depth: plinthH,
    bevelEnabled: false,
    curveSegments: 26,
  });
  fanPlinthGeo.rotateX(-Math.PI * 0.5);
  g.add(new THREE.Mesh(fanPlinthGeo, materials.bluestone));

  const fanFloorGeo = new THREE.ExtrudeGeometry(sectorShape, {
    depth: 0.06,
    bevelEnabled: false,
    curveSegments: 26,
  });
  fanFloorGeo.rotateX(-Math.PI * 0.5);
  const fanFloor = new THREE.Mesh(fanFloorGeo, materials.jinzhuanFloor);
  fanFloor.position.y = plinthH;
  g.add(fanFloor);

  const floorY = plinthH + 0.06;
  const ptAt = (r, a) => [Math.cos(a) * r, -Math.sin(a) * r];

  for (let i = 0; i < 4; i++) {
    const a = -halfAng + (2 * halfAng * i) / 3;
    const [ox, oz] = ptAt(rOuter, a);
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.125, colH, 12),
      materials.chestnutWood
    );
    col.position.set(ox, floorY + colH * 0.5, oz);
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.18, 0.17, 12),
      materials.bluestone
    );
    drum.position.set(ox, floorY + 0.085, oz);
    g.add(col, drum);
  }
  for (let i = 0; i < 3; i++) {
    const a = -halfAng + halfAng * i;
    const [ix, iz] = ptAt(rInner, a);
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.12, colH, 12),
      materials.chestnutWood
    );
    col.position.set(ix, floorY + colH * 0.5, iz);
    g.add(col);
  }

  // Fan-shaped stone scholar table & stools inside (`扇面石桌与扇形石凳` — iconic detail of 与谁同坐轩!)
  const fanTableShape = new THREE.Shape();
  fanTableShape.absarc(0, 0, 4.05, -0.22, 0.22, false);
  fanTableShape.absarc(0, 0, 3.25, 0.22, -0.22, true);
  fanTableShape.closePath();
  const fanTableGeo = new THREE.ExtrudeGeometry(fanTableShape, {
    depth: 0.09,
    bevelEnabled: false,
    curveSegments: 12,
  });
  fanTableGeo.rotateX(-Math.PI * 0.5);
  const fanTableTop = new THREE.Mesh(fanTableGeo, materials.bluestone);
  fanTableTop.position.y = floorY + 0.64;
  const fanTablePed = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.64, 0.85),
    materials.bluestone
  );
  fanTablePed.position.set(3.65, floorY + 0.32, 0);
  g.add(fanTableTop, fanTablePed);

  const wallH = colH - 0.12;
  for (let s = 0; s < 6; s++) {
    const a0 = -halfAng + (2 * halfAng * s) / 6;
    const a1 = -halfAng + (2 * halfAng * (s + 1)) / 6;
    const am = (a0 + a1) * 0.5;
    const [wx, wz] = ptAt(rInner, am);
    const chord = 2 * rInner * Math.sin((a1 - a0) * 0.5) + 0.08;

    if (s === 0) {
      // Open scholar entrance bay + bluestone approach step (`与谁同坐轩后廊入亭踏跺`)
      const gualuoIn = createGualuoFrieze(THREE, materials, chord - 0.12, materials.chestnutWood);
      gualuoIn.position.set(wx, floorY + colH - 0.08, wz);
      gualuoIn.rotation.y = am + Math.PI * 0.5;
      const [sxPos, szPos] = ptAt(rInner - 0.52, am);
      const inStep = new THREE.Mesh(
        new THREE.BoxGeometry(chord * 0.92, plinthH * 0.56, 0.52),
        materials.bluestone
      );
      inStep.position.set(sxPos, plinthH * 0.28, szPos);
      inStep.rotation.y = am + Math.PI * 0.5;
      g.add(gualuoIn, inStep);
      continue;
    }

    const seg = createGardenWallSegment(THREE, materials, chord, wallH, {
      hasWindow: s === 2 || s === 3,
      windowStyle: 2,
    });
    seg.children.slice(-4).forEach((c) => (c.visible = false));
    seg.position.set(wx, floorY, wz);
    seg.rotation.y = am + Math.PI * 0.5;
    g.add(seg);
  }

  for (let b = 0; b < 3; b++) {
    const a0 = -halfAng + (2 * halfAng * b) / 3;
    const a1 = -halfAng + (2 * halfAng * (b + 1)) / 3;
    const am = (a0 + a1) * 0.5;
    const [bx, bz] = ptAt(rOuter, am);
    const chord = 2 * rOuter * Math.sin((a1 - a0) * 0.5);
    const bench = createMeirenkaoBench(THREE, materials, chord - 0.36, materials.chestnutWood, 1);
    bench.position.set(bx, floorY, bz);
    bench.rotation.y = am + Math.PI * 0.5;
    const gualuo = createGualuoFrieze(THREE, materials, chord - 0.26, materials.chestnutWood);
    gualuo.position.set(bx, floorY + colH - 0.08, bz);
    gualuo.rotation.y = am + Math.PI * 0.5;
    g.add(bench, gualuo);
  }

  const plaque = createFramedPlaque(THREE, materials, '与谁同坐', {
    width: 1.48,
    height: 0.46,
    depth: 0.06,
    bg: '#211713',
    fg: '#e8c77a',
  });
  plaque.rotation.y = Math.PI * 0.5;
  plaque.position.set(rOuter + 0.14, floorY + colH - 0.42, 0);
  g.add(plaque);

  // Custom Annular-Sector Concave Suzhou Fan Roof
  const eaveY = floorY + colH;
  const rMid = (rInner + rOuter) * 0.5;
  const roofRise = 1.28;
  const slabT = 0.15;
  const radSegs = 16;
  const angSegs = 22;
  const spanAng = halfAng + 0.14;

  const topP = [];
  const topU = [];
  const topI = [];
  const botP = [];
  const botI = [];

  for (let ri = 0; ri <= radSegs; ri++) {
    const vr = ri / radSegs;
    const r = rRoofIn + (rRoofOut - rRoofIn) * vr;
    const distMid = Math.abs(r - rMid) / ((rRoofOut - rRoofIn) * 0.5);
    const slope = Math.pow(Math.max(0, 1 - distMid), 1.35);

    for (let ai = 0; ai <= angSegs; ai++) {
      const va = ai / angSegs;
      const a = -spanAng + 2 * spanAng * va;
      const [px, pz] = ptAt(r, a);
      const cornerA = Math.max(0, (Math.abs(va - 0.5) * 2 - 0.62) / 0.38);
      const cornerR = Math.max(0, (Math.abs(vr - 0.5) * 2 - 0.58) / 0.42);
      const lift = 0.44 * Math.pow(cornerA * cornerR, 1.28);
      const py = eaveY + roofRise * slope + lift + slabT;
      topP.push(px, py, pz);
      topU.push(va * 4.5, vr * 2.8);
      botP.push(px, py - slabT, pz);
    }
  }
  const stride = angSegs + 1;
  for (let ri = 0; ri < radSegs; ri++) {
    for (let ai = 0; ai < angSegs; ai++) {
      const a = ri * stride + ai;
      const b = a + 1;
      const d = (ri + 1) * stride + ai;
      const e = d + 1;
      topI.push(a, b, d, b, e, d);
      botI.push(a, d, b, b, d, e);
    }
  }
  const fTopGeo = new THREE.BufferGeometry();
  fTopGeo.setAttribute('position', new THREE.Float32BufferAttribute(topP, 3));
  fTopGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topU, 2));
  fTopGeo.setIndex(topI);
  fTopGeo.computeVertexNormals();
  g.add(new THREE.Mesh(fTopGeo, materials.suzhouTile));

  const fBotGeo = new THREE.BufferGeometry();
  fBotGeo.setAttribute('position', new THREE.Float32BufferAttribute(botP, 3));
  fBotGeo.setIndex(botI);
  fBotGeo.computeVertexNormals();
  g.add(new THREE.Mesh(fBotGeo, materials.roofSoffit));

  const ridgePts = [];
  for (let ai = 0; ai <= 16; ai++) {
    const a = -spanAng + (2 * spanAng * ai) / 16;
    const [rx, rz] = ptAt(rMid, a);
    ridgePts.push(new THREE.Vector3(rx, eaveY + roofRise + slabT + 0.06, rz));
  }
  const ridgeTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ridgePts), 22, 0.095, 6, false),
    materials.roofRidge
  );
  g.add(ridgeTube);

  return setShadow(g, true, true);
}

export function buildTaihuRockeryAndPavilions(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_taihu_rockery_and_pavilions';

  // 1. Sculpted Perforated Taihu Rockery & Karst Grotto on Central Island (`湖心岛玲珑太湖石叠山与石洞`)
  const rockery = new THREE.Group();
  rockery.position.set(3.5, 0, -4.5);

  // Genuine Perforated Karst Crags (`瘦皱漏透叠山主峰与次峰`) framing West & North faces of Island!
  const karstPeaks = [
    { x: -4.4, z: -1.4, w: 3.1, h: 3.6, t: 0.95, rot: 0.32, seed: 3.1 },
    { x: -3.2, z: -2.8, w: 2.6, h: 3.1, t: 0.85, rot: 1.15, seed: 6.4 },
    { x: -5.5, z: 0.9, w: 2.5, h: 2.6, t: 0.82, rot: -0.45, seed: 9.2 },
    { x: 3.1, z: -3.4, w: 2.2, h: 2.3, t: 0.75, rot: 0.78, seed: 12.7 },
  ];
  karstPeaks.forEach((kp) => {
    const base = gardenHeightAt(3.5 + kp.x, -4.5 + kp.z);
    const slab = createPerforatedTaihuSlab(THREE, materials, kp.w, kp.h, kp.t, kp.seed);
    slab.position.set(kp.x, base - 0.18, kp.z);
    slab.rotation.y = kp.rot;
    rockery.add(slab);
  });

  // Craggy stacked horizontal rockery ledges (`叠石岩层与护坡奇石`)
  const ledges = [
    { x: -3.8, z: 2.2, r: 1.15, seed: 2 },
    { x: -1.8, z: 3.3, r: 1.05, seed: 5 },
    { x: 4.4, z: 2.5, r: 1.08, seed: 8 },
    { x: -5.8, z: -1.8, r: 1.12, seed: 11 },
    { x: 0.6, z: -3.8, r: 1.02, seed: 14 },
  ];
  ledges.forEach((lg) => {
    const base = gardenHeightAt(3.5 + lg.x, -4.5 + lg.z);
    const m = new THREE.Mesh(
      createCraggyBoulderGeo(THREE, lg.r, lg.seed),
      materials.taihuRock
    );
    m.position.set(lg.x, base + lg.r * 0.42, lg.z);
    m.scale.set(1.35, 0.72, 1.15);
    rockery.add(m);
  });

  // Overhanging Gnarled Island Scholar Pine (`太湖石悬崖迎客黑松`) & Island Crimson Maple!
  const islandPine = createScholarPine(THREE, materials, 1.12);
  islandPine.position.set(-4.2, gardenHeightAt(3.5 - 4.2, -4.5 + 0.4) + 0.35, 0.4);
  islandPine.rotation.y = 0.25;
  rockery.add(islandPine);

  const islandMaple = createCrimsonMapleTree(THREE, materials, 0.82, 19);
  islandMaple.position.set(3.6, gardenHeightAt(3.5 + 3.6, -4.5 + 2.2), 2.2);
  rockery.add(islandMaple);

  // Stepped bluestone rockery trail climbing from Zigzag Bridge Island Landing (`+7.7, 0`) to Pavilion
  for (let st = 0; st < 6; st++) {
    const t = st / 5;
    const sx = 7.2 - t * 4.2;
    const sz = 0.18 * Math.sin(t * Math.PI);
    const gy = gardenHeightAt(3.5 + sx, -4.5 + sz);
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.22, 1.42),
      materials.bluestone
    );
    tread.position.set(sx, gy + 0.05, sz);
    rockery.add(tread);
  }
  group.add(setShadow(rockery, true, true));

  // 2. Xuexiang Yunwei Hexagonal Pavilion (`雪香云蔚六角攒尖飞檐亭`)
  const hexPavilion = createHexagonalSuzhouPavilion(THREE, materials);
  hexPavilion.position.set(3.5, ISLAND_TOP_Y, -4.5);
  group.add(hexPavilion);

  // 3. Waterside Fan-Shaped Pavilion (`与谁同坐轩 · 扇面亭`)
  const fanPavilion = createFanPavilion(THREE, materials);
  const fanX = -17.5;
  const fanZ = -21.2;
  fanPavilion.position.set(fanX, gardenHeightAt(fanX, fanZ), fanZ);
  fanPavilion.rotation.y = -0.82;
  group.add(fanPavilion);

  return { group, hexPavilion, fanPavilion };
}

// ============================================================================
// STAGE 7: 宫灯烟雨 · 苏式雕花六角纱灯、青石庭院灯笼、荷池河灯与江南轻岚
// ============================================================================

function createSuzhouSilkLantern(THREE, materials) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5),
    materials.darkRosewood
  );
  cord.position.y = -0.17;
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.12, 6),
    materials.darkRosewood
  );
  canopy.position.y = -0.36;
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.15, 0.40, 6),
    materials.lanternGlow
  );
  body.position.y = -0.60;
  // 6 carved wooden ribs along hexagonal lantern cage (`苏式宫灯六棱木骨`)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.42, 0.022),
      materials.darkRosewood
    );
    rib.position.set(Math.cos(a) * 0.168, -0.60, Math.sin(a) * 0.168);
    g.add(rib);
  }
  const capBot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.10, 0.08, 6),
    materials.darkRosewood
  );
  capBot.position.y = -0.83;
  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 6, 5),
    materials.brassAccent
  );
  bead.position.y = -0.90;
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.042, 0.24, 6),
    materials.vermilionLacquer
  );
  tassel.rotation.x = Math.PI;
  tassel.position.y = -1.03;
  g.add(cord, canopy, body, capBot, bead, tassel);
  return g;
}

/**
 * Carved Bluestone Waterside Garden Stone Lantern (`江南青石石灯笼`)
 */
function createStoneGardenLantern(THREE, materials) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.20, 6),
    materials.bluestone
  );
  base.position.y = 0.10;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.15, 0.78, 6),
    materials.bluestone
  );
  shaft.position.y = 0.58;
  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.18, 0.12, 6),
    materials.bluestone
  );
  tray.position.y = 1.02;
  const fireBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.28, 6),
    materials.lanternGlow
  );
  fireBox.position.y = 1.22;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.26, 6),
    materials.bluestone
  );
  roof.position.y = 1.48;
  const jewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 6),
    materials.bluestone
  );
  jewel.position.y = 1.65;
  g.add(base, shaft, tray, fireBox, roof, jewel);
  return setShadow(g, true, true);
}

export function buildGardenLanternsAndMist(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_lanterns_and_mist';

  const hangingLanterns = [];
  const addLantern = (x, y, z, phase = 0) => {
    const l = createSuzhouSilkLantern(THREE, materials);
    l.position.set(x, y, z);
    group.add(l);
    hangingLanterns.push({ mesh: l, phase });
  };

  // Yuanxiang Hall North & South Eave Silk Lanterns (`远香堂宫灯`)
  for (const lx of [-5.2, -2.0, 2.0, 5.2]) {
    addLantern(8.0 + lx, SHORE_Y + 4.45, 20.8 - 4.35, lx);
  }
  for (const lx of [-3.5, 3.5]) {
    addLantern(8.0 + lx, SHORE_Y + 4.45, 20.8 + 4.35, lx + 1.5);
  }

  // Xiaofeihong Covered Bridge Lanterns (`小飞虹朱廊宫灯`)
  for (const lx of [-18.9, -15.1]) {
    addLantern(lx, SHORE_Y + 3.50, 18.5 - 1.26, lx * 0.4);
    addLantern(lx, SHORE_Y + 3.50, 18.5 + 1.26, lx * 0.4 + 1.1);
  }

  // Xiangzhou Pleasure Boat Prow & Stern Lanterns (`香洲画舫纱灯`)
  addLantern(-14.65, SHORE_Y + 3.14, -3.0 - 2.05, 0.6);
  addLantern(-14.65, SHORE_Y + 3.14, -3.0 + 2.05, 1.8);
  addLantern(-24.25, SHORE_Y + 5.76, -3.0 - 1.98, 2.4);
  addLantern(-24.25, SHORE_Y + 5.76, -3.0 + 1.98, 3.1);

  // Island Hexagonal Pavilion & Waterside Corridor Lanterns
  addLantern(3.5 - 1.35, ISLAND_TOP_Y + 3.25, -4.5 + 1.95, 0.9);
  addLantern(3.5 + 1.35, ISLAND_TOP_Y + 3.25, -4.5 + 1.95, 2.1);
  for (const lz of [-11.5, -4.5, 2.5, 9.5]) {
    addLantern(28.8 - 1.32, SHORE_Y + 2.98, lz, lz * 0.3);
  }

  // Waterside Carved Bluestone Garden Lanterns (`临水与小径青石灯笼`)
  const stoneLanternSpots = [
    [26.2, -6.2],   // Zigzag bridge east approach
    [10.2, -3.2],   // Island landing
    [-9.2, 16.8],   // Xiaofeihong east bank
    [-25.2, 16.8],  // Xiaofeihong west bank
    [22.8, 17.8],   // Moon gate garden path
    [-29.2, -5.8],  // Xiangzhou shore approach
  ];
  stoneLanternSpots.forEach(([sx, sz]) => {
    const sl = createStoneGardenLantern(THREE, materials);
    sl.position.set(sx, gardenHeightAt(sx, sz), sz);
    group.add(sl);
  });

  // Floating Lotus Water Lanterns on the Pond (`荷花河灯`)
  const waterLanternSpots = [
    [-2.5, 8.2],
    [3.8, 10.4],
    [-12.6, 2.4],
    [13.8, -0.8],
    [-17.0, 13.8],
    [7.8, 12.2],
    [-8.5, -9.5],
  ];
  const floatingLanterns = [];
  const lanternPadGeo = createCuppedLotusPadGeo(THREE);
  lanternPadGeo.scale(0.52, 0.52, 0.52);
  const lanternPetalGeo = new THREE.SphereGeometry(0.085, 7, 6, 0, Math.PI, 0, Math.PI * 0.68);
  lanternPetalGeo.scale(0.68, 1.62, 0.38);

  waterLanternSpots.forEach(([wx, wz], idx) => {
    const fl = new THREE.Group();
    const pad = new THREE.Mesh(lanternPadGeo, materials.lotusLeaf);
    fl.add(pad);
    // Outer + inner cupped lotus petals (`双层弧形粉荷花瓣河灯`)
    for (let p = 0; p < 7; p++) {
      const a = (p / 7) * Math.PI * 2;
      const pet = new THREE.Mesh(lanternPetalGeo, materials.lotusPetalPink);
      pet.position.set(Math.cos(a) * 0.085, 0.035, Math.sin(a) * 0.085);
      pet.rotation.y = -a + Math.PI * 0.5;
      pet.rotation.x = 0.65;
      fl.add(pet);
    }
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + 0.3;
      const pet = new THREE.Mesh(lanternPetalGeo, materials.lotusPetalWhite);
      pet.scale.setScalar(0.78);
      pet.position.set(Math.cos(a) * 0.052, 0.06, Math.sin(a) * 0.052);
      pet.rotation.y = -a + Math.PI * 0.5;
      pet.rotation.x = 0.30;
      fl.add(pet);
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 8),
      materials.lanternGlow
    );
    core.position.y = 0.08;
    fl.add(core);
    fl.position.set(wx, WATER_Y + 0.025, wz);
    group.add(fl);
    floatingLanterns.push({ mesh: fl, baseY: WATER_Y + 0.025, phase: idx * 1.4 });
  });

  // Soft Drifting Jiangnan Rain-Mist Ribbons (`江南烟雨轻岚`)
  const mistBands = [];
  const mistSpecs = [
    { x: -18, y: 21.5, z: -34, sx: 38, sy: 3.2, sz: 14, speed: 0.32 },
    { x: 24, y: 23.0, z: -38, sx: 42, sy: 3.6, sz: 16, speed: -0.26 },
    { x: -30, y: 22.0, z: 35, sx: 34, sy: 3.0, sz: 14, speed: 0.24 },
  ];
  mistSpecs.forEach((ms, idx) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 8),
      materials.cloudMist
    );
    puff.position.set(ms.x, ms.y, ms.z);
    puff.scale.set(ms.sx, ms.sy, ms.sz);
    group.add(puff);
    mistBands.push({
      mesh: puff,
      baseX: ms.x,
      speed: ms.speed,
      phase: idx * 2.1,
    });
  });

  return {
    group,
    hangingLanterns,
    floatingLanterns,
    mistBands,
  };
}
