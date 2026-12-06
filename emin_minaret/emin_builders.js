/**
 * Turpan Emin Minaret & Oasis Mosque (`新疆吐鲁番 · 苏公塔（额敏塔）与绿洲礼拜寺 · 西域流派`)
 * 7-Stage Progressive Monument & Oasis Landscape Builders v2 (`emin_builders.js`)
 *
 * Upgraded Environmental & Vernacular Craft:
 *   - Sculpted pointed-arch Karez tunnel emergence portal with splayed masonry wing walls,
 *     timber sluice gate, white-water emergence foam & 6 authentic Karez vertical well crater mounds.
 *   - Buttressed adobe compound walls with brick coping, arched timber-and-stone Karez footbridge,
 *     28 oasis reed & tamarisk bank clusters, shaded Uyghur tea kang under the grape pergola,
 *     woven grape harvest baskets & sculpted octagonal courtyard lantern posts.
 */

import {
  createPointedArchOpeningWall,
  createEminMinaretBaseAndShaft,
  createEminMinaretCrown,
  createPishtaqEntranceGate,
  createBilingualStelePavilion,
  createOasisMosqueComplex,
  createTurpanYinfang,
  createGrapevinePergola,
  createXinjiangWhitePoplar,
  createDesertHuyang,
  createOasisReedCluster,
  createUyghurHangingLantern,
} from './emin_craft.js';

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Karez canal center Z coordinate as a smooth meandering oasis curve along the north edge.
 */
export function karezCenterZ(x) {
  return -29.8 + Math.sin(x * 0.048) * 2.8 + Math.cos(x * 0.022) * 1.4;
}

/**
 * Continuous Turpan Oasis & Basin Terrain Height Function (`y = 0` across main mosque precinct).
 */
export function turpanHeightAt(x, z) {
  // Karez canal depression along northern oasis border
  const kz = karezCenterZ(x);
  const distKarez = Math.abs(z - kz);
  let canalCut = 0;
  if (x > -58 && x < 42 && distKarez < 4.6) {
    const t = Math.cos((distKarez / 4.6) * Math.PI * 0.5);
    canalCut = -1.28 * t * t;
  }

  // Flat precinct zone covering mosque, minaret, courtyard, gatehouse & Yinfang terraces
  const inPrecinct = x >= -42 && x <= 36 && z >= -23 && z <= 31;
  if (inPrecinct) {
    return canalCut;
  }

  // Smooth transition outside precinct into gentle Turpan loess swells & northern foothills
  const dx = Math.max(0, -42 - x, x - 36);
  const dz = Math.max(0, -23 - z, z - 31);
  const edgeDist = Math.hypot(dx, dz);
  const blend = Math.min(1, edgeDist / 22);
  const smooth = blend * blend * (3 - 2 * blend);

  let undulation =
    (Math.sin(x * 0.036) * Math.cos(z * 0.032) * 1.85 +
      Math.sin(x * 0.075 + z * 0.055) * 0.65) *
    smooth;

  // Gradual rise toward Flaming Mountains foothills north of Karez canal (z < -38)
  if (z < -38) {
    const ft = Math.min(1, (-38 - z) / 55);
    undulation += ft * ft * 12.5;
  }

  return undulation + canalCut;
}

/**
 * ============================================================================
 * STAGE 1: FLAMING MOUNTAINS, KAREZ OASIS CANAL, VERTICAL WELLS & LOESS PRECINCT
 * ============================================================================
 */
export function buildStage1FlamingKarezLandscape(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_flaming_karez_oasis';

  // 1. Continuous Turpan Basin Ground Terrain (`290m × 290m` with oasis-to-gobi vertex colors)
  const terrainSize = 290;
  const segs = 110;
  const tGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs);
  tGeo.rotateX(-Math.PI * 0.5);
  const pos = tGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cOasis = new THREE.Color(0xc5aa7d);
  const cBank = new THREE.Color(0x6d794c);
  const cGobi = new THREE.Color(0xb87c54);
  const cFoot = new THREE.Color(0xa95a3b);
  const tmpC = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = turpanHeightAt(x, z);
    pos.setY(i, y);

    const kz = karezCenterZ(x);
    const dk = Math.abs(z - kz);
    if (x > -55 && x < 42 && dk < 6.8) {
      const bt = Math.max(0, 1 - dk / 6.8);
      tmpC.copy(cOasis).lerp(cBank, bt * 0.68);
    } else if (z < -42) {
      const ft = Math.min(1, (-42 - z) / 50);
      tmpC.copy(cGobi).lerp(cFoot, ft);
    } else {
      const r = Math.hypot(x, z);
      const gt = Math.min(1, Math.max(0, (r - 36) / 68));
      tmpC.copy(cOasis).lerp(cGobi, gt * 0.82);
    }
    cols[i * 3] = tmpC.r;
    cols[i * 3 + 1] = tmpC.g;
    cols[i * 3 + 2] = tmpC.b;
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  tGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(tGeo, materials.gobiTerrain);
  terrain.receiveShadow = true;
  terrain.name = 'turpan_basin_terrain';
  group.add(terrain);

  // 2. Sculpted Flaming Mountains Range (`火焰山赤红褶皱峰峦`) spanning north horizon
  const fmWidth = 380;
  const fmDepth = 112;
  const fmGeo = new THREE.PlaneGeometry(fmWidth, fmDepth, 130, 36);
  fmGeo.rotateX(-Math.PI * 0.5);
  const fPos = fmGeo.attributes.position;
  const fCols = new Float32Array(fPos.count * 3);
  const cBase = new THREE.Color(0x9a4b2d);
  const cRidge = new THREE.Color(0xd27041);
  const cGully = new THREE.Color(0x6e2b19);
  const cPeak = new THREE.Color(0xe39659);

  for (let i = 0; i < fPos.count; i++) {
    const lx = fPos.getX(i);
    const lz = fPos.getZ(i);
    const u = (lx + fmWidth * 0.5) / fmWidth;
    const v = (lz + fmDepth * 0.5) / fmDepth;

    const spine = Math.sin(v * Math.PI);
    const endFade = Math.sin(u * Math.PI);
    const mainPeaks =
      0.56 +
      0.28 * Math.sin(lx * 0.032 + 0.6) +
      0.22 * Math.cos(lx * 0.068 - 1.1) +
      0.14 * Math.sin(lx * 0.13);

    const gullyWave = Math.sin(lx * 0.34 + Math.sin(lz * 0.08) * 1.4);
    const gullyCarve = Math.pow(Math.max(0, gullyWave), 1.8) * 5.2 * spine;

    const h = Math.max(0, spine * Math.pow(endFade, 0.35) * mainPeaks * 58.0 - gullyCarve);
    fPos.setY(i, h - 1.5);

    tmpC.copy(cBase);
    if (gullyWave > 0.35) tmpC.lerp(cGully, (gullyWave - 0.35) * 0.72);
    else tmpC.lerp(cRidge, Math.min(1, h / 34));
    if (h > 36) tmpC.lerp(cPeak, Math.min(1, (h - 36) / 24));
    fCols[i * 3] = tmpC.r;
    fCols[i * 3 + 1] = tmpC.g;
    fCols[i * 3 + 2] = tmpC.b;
  }
  fmGeo.setAttribute('color', new THREE.BufferAttribute(fCols, 3));
  fmGeo.computeVertexNormals();
  const flamingMountains = new THREE.Mesh(fmGeo, materials.flamingRock);
  flamingMountains.position.set(-8, 0, -112);
  flamingMountains.name = 'flaming_mountains_range';
  flamingMountains.receiveShadow = true;
  group.add(flamingMountains);

  // 3. Karez Snowmelt Irrigation Canal (`坎儿井明渠与砖石拱券出水闸口`)
  const waterRibbonGeo = new THREE.PlaneGeometry(94, 4.1, 64, 4);
  waterRibbonGeo.rotateX(-Math.PI * 0.5);
  const wPos = waterRibbonGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const wx = wPos.getX(i) - 9;
    const wzLocal = wPos.getZ(i);
    wPos.setX(i, wx);
    wPos.setZ(i, karezCenterZ(wx) + wzLocal);
  }
  waterRibbonGeo.computeVertexNormals();
  const karezWater = new THREE.Mesh(waterRibbonGeo, materials.karezWater);
  karezWater.position.y = -0.46;
  karezWater.name = 'karez_canal_water';
  karezWater.receiveShadow = true;
  group.add(karezWater);

  // Sculpted Pointed-Arch Brick & Stone Karez Emergence Portal (`坎儿井暗渠砖石拱券出水口与木闸门`)
  const outletZ = karezCenterZ(36.5);
  const outletGroup = new THREE.Group();
  outletGroup.name = 'karez_tunnel_outlet';
  outletGroup.position.set(37.2, -1.05, outletZ);

  const outletHeadwall = createPointedArchOpeningWall(THREE, {
    width: 6.2,
    height: 3.65,
    depth: 1.45,
    archWidth: 2.5,
    archHeight: 2.45,
    springY: 1.25,
    material: materials.turpanBrick,
  });
  outletHeadwall.rotation.y = Math.PI * 0.5;
  outletHeadwall.castShadow = true;
  outletHeadwall.receiveShadow = true;
  outletGroup.add(outletHeadwall);

  const outletBackVault = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 3.3, 5.8),
    materials.mudPlaster
  );
  outletBackVault.position.set(2.1, 1.65, 0);
  outletBackVault.castShadow = true;
  outletBackVault.receiveShadow = true;
  outletGroup.add(outletBackVault);

  const outletDarkTunnel = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.25, 2.35),
    materials.darkInterior
  );
  outletDarkTunnel.position.set(0.35, 1.15, 0);
  outletGroup.add(outletDarkTunnel);

  const outletCope = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.28, 6.55),
    materials.stonePlinth
  );
  outletCope.position.set(0, 3.74, 0);
  outletGroup.add(outletCope);

  // Splayed masonry wing walls (`八字砖石护坡挡墙`) & stone water steps (`亲水青石踏步`)
  for (const sz of [-1, 1]) {
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.1, 0.56),
      materials.turpanBrickDark
    );
    wing.position.set(-2.05, 1.05, sz * 2.75);
    wing.rotation.y = sz * -0.34;
    wing.castShadow = true;
    wing.receiveShadow = true;
    outletGroup.add(wing);
  }
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.22, 0.45),
      materials.stonePlinth
    );
    step.position.set(-1.6 - s * 0.36, 0.52 - s * 0.22, 2.15 + s * 0.14);
    outletGroup.add(step);
  }

  // Timber sluice gate posts & cross-beam (`坎儿井分水木闸门`)
  for (const sz of [-1.22, 1.22]) {
    const gPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.85, 0.18),
      materials.carvedPoplarWood
    );
    gPost.position.set(-0.85, 1.48, sz);
    outletGroup.add(gPost);
  }
  const gBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 2.85),
    materials.carvedPoplarWood
  );
  gBeam.position.set(-0.85, 2.85, 0);
  outletGroup.add(gBeam);
  const gPlank = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.92, 2.38),
    materials.timberBeamLight
  );
  gPlank.position.set(-0.85, 1.38, 0);
  outletGroup.add(gPlank);

  // Translucent white-water foam ripples surging from the Karez tunnel mouth (`暗渠涌水浪花`)
  for (let f = 0; f < 4; f++) {
    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1 + f * 0.42, 1.85 - f * 0.18),
      materials.waterFoam
    );
    foam.rotation.x = -Math.PI * 0.5;
    foam.position.set(-1.35 - f * 1.18, 0.62, Math.sin(f * 1.4) * 0.18);
    outletGroup.add(foam);
  }
  group.add(outletGroup);

  // 6 Authentic Karez Vertical Inspection Well Crater Mounds (`坎儿井竖井环堆土墩链`)
  // Marching northeast from the emergence portal up toward the Flaming Mountains foothills!
  const wellRimPts = [
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.56, 0.85),
    new THREE.Vector2(0.88, 1.05),
    new THREE.Vector2(1.45, 0.72),
    new THREE.Vector2(2.45, 0.0),
  ];
  const wellGeo = new THREE.LatheGeometry(wellRimPts, 18);
  const wellCapGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.22, 14);
  for (let w = 0; w < 6; w++) {
    const wx = 44.0 + w * 11.2;
    const wz = outletZ - 3.6 - w * 6.8;
    const wy = turpanHeightAt(wx, wz);
    const wellGroup = new THREE.Group();
    wellGroup.name = `karez_vertical_well_${w + 1}`;
    wellGroup.position.set(wx, wy - 0.1, wz);

    const mound = new THREE.Mesh(wellGeo, materials.mudPlasterWarm);
    mound.scale.setScalar(0.95 + (w % 2) * 0.16);
    mound.castShadow = true;
    mound.receiveShadow = true;
    wellGroup.add(mound);

    const pit = new THREE.Mesh(wellCapGeo, materials.darkInterior);
    pit.position.y = 0.62;
    wellGroup.add(pit);
    group.add(wellGroup);
  }

  // Sculpted Arched Stone-and-Timber Karez Footbridge (`坎儿井砖墩木石拱桥`) at x = 6.5
  const bridgeZ = karezCenterZ(6.5);
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'karez_footbridge';
  bridgeGroup.position.set(6.5, -0.05, bridgeZ);

  // Brick bridge abutments anchoring both canal banks
  for (const sz of [-2.85, 2.85]) {
    const abut = new THREE.Mesh(
      new THREE.BoxGeometry(3.65, 1.15, 0.95),
      materials.turpanBrickDark
    );
    abut.position.set(0, -0.35, sz);
    abut.castShadow = true;
    abut.receiveShadow = true;
    bridgeGroup.add(abut);
  }

  // 11 slightly arched wooden deck planks (`弧形胡杨木桥板`)
  for (let p = -5; p <= 5; p++) {
    const pz = p * 0.52;
    const archY = Math.cos((p / 5.5) * Math.PI * 0.5) * 0.34;
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 0.14, 0.44),
      p % 2 === 0 ? materials.carvedPoplarWood : materials.timberBeamLight
    );
    plank.position.set(0, 0.08 + archY, pz);
    plank.rotation.x = -(p / 5.5) * 0.12;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }

  for (const sx of [-1.52, 1.52]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.12, 5.75),
      materials.timberBeamLight
    );
    rail.position.set(sx, 1.12, 0);
    bridgeGroup.add(rail);

    const midRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.08, 5.6),
      materials.timberBeamLight
    );
    midRail.position.set(sx, 0.72, 0);
    bridgeGroup.add(midRail);

    for (let k = -2; k <= 2; k++) {
      const sz = k * 1.32;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.095, 1.12, 6),
        materials.carvedPoplarWood
      );
      post.position.set(sx, 0.68, sz);
      bridgeGroup.add(post);

      const finial = new THREE.Mesh(
        new THREE.ConeGeometry(0.10, 0.18, 6),
        materials.carvedPoplarWood
      );
      finial.position.set(sx, 1.32, sz);
      bridgeGroup.add(finial);
    }
  }
  group.add(bridgeGroup);

  // Instanced smooth Karez river cobbles lining both canal banks (`坎儿井卵石渠岸`)
  const cobbleGeo = new THREE.DodecahedronGeometry(0.32, 1);
  cobbleGeo.scale(1.3, 0.62, 1.0);
  const cobbleCount = 148;
  const cobbleInst = new THREE.InstancedMesh(cobbleGeo, materials.stonePlinth, cobbleCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < cobbleCount; i++) {
    const cx = -52 + (i / cobbleCount) * 88;
    const bankSide = i % 2 === 0 ? -1 : 1;
    const cz = karezCenterZ(cx) + bankSide * (2.15 + hash2(i, 3.1) * 0.98);
    const cy = turpanHeightAt(cx, cz) + 0.08;
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(hash2(i, 4.2) * 0.5, hash2(i, 5.1) * Math.PI, hash2(i, 6.3) * 0.5);
    const s = 0.72 + hash2(i, 7.9) * 0.85;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    cobbleInst.setMatrixAt(i, dummy.matrix);
  }
  cobbleInst.instanceMatrix.needsUpdate = true;
  cobbleInst.computeBoundingSphere();
  group.add(cobbleInst);

  // 4. Herringbone Brick-Paved Mosque & Minaret Courtyard Plaza (`清真寺与苏公塔人字方砖庭院广场`)
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(56.0, 0.14, 43.0),
    materials.courtyardFlagstone
  );
  plaza.position.set(2.0, 0.04, 1.5);
  plaza.receiveShadow = true;
  plaza.name = 'mosque_courtyard_plaza';
  group.add(plaza);

  // Stone perimeter curbing edging the paved plaza
  const causeway = new THREE.Mesh(
    new THREE.BoxGeometry(22.5, 0.12, 7.8),
    materials.courtyardFlagstone
  );
  causeway.position.set(32.5, 0.03, 16.0);
  causeway.rotation.y = -0.22;
  causeway.receiveShadow = true;
  group.add(causeway);

  // 5. Buttressed Turpan Adobe Compound Enclosure Walls (`生土扶壁砖围墙与墙垛`)
  const buildWallSeg = (x, z, len, rotY = 0) => {
    const wg = new THREE.Group();
    const basePlinth = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.12, 0.52, 0.78),
      materials.turpanBrickDark
    );
    basePlinth.position.y = 0.26;
    wg.add(basePlinth);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(len, 2.65, 0.62),
      materials.mudPlaster
    );
    body.position.y = 1.325;
    body.castShadow = true;
    body.receiveShadow = true;
    wg.add(body);

    const cope = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.14, 0.30, 0.78),
      materials.turpanBrickDark
    );
    cope.position.y = 2.75;
    wg.add(cope);

    // Periodic engaged mud-brick buttress piers dividing the compound wall into bays
    const bayCount = Math.max(2, Math.floor(len / 5.4));
    for (let b = 0; b <= bayCount; b++) {
      const bx = -len * 0.5 + (b / bayCount) * len;
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 3.05, 0.92),
        materials.turpanBrick
      );
      pier.position.set(bx, 1.52, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      wg.add(pier);
    }

    wg.position.set(x, 0, z);
    wg.rotation.y = rotY;
    group.add(wg);
  };

  buildWallSeg(0.5, -19.8, 54.0, 0);
  buildWallSeg(27.5, -6.4, 26.8, Math.PI * 0.5);
  buildWallSeg(-4.5, 20.4, 42.0, 0);
  buildWallSeg(-26.2, -11.5, 16.5, Math.PI * 0.5);

  return group;
}

/**
 * ============================================================================
 * STAGE 2: EAST PISHTAQ GATEHOUSE & CHINESE-CHAGATAI BILINGUAL STELE PAVILION
 * ============================================================================
 */
export function buildStage2PishtaqAndStele(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_pishtaq_bilingual_stele';

  const gate = createPishtaqEntranceGate(THREE, materials);
  gate.position.set(24.2, 0.08, 14.5);
  gate.rotation.y = Math.PI * 0.36;
  group.add(gate);

  const stelePavilion = createBilingualStelePavilion(THREE, materials);
  stelePavilion.position.set(18.2, 0.08, 7.6);
  stelePavilion.rotation.y = 0.14;
  group.add(stelePavilion);

  const linkN = new THREE.Mesh(new THREE.BoxGeometry(0.64, 2.75, 5.4), materials.mudPlaster);
  linkN.position.set(27.2, 1.38, 8.6);
  linkN.castShadow = true;
  linkN.receiveShadow = true;
  group.add(linkN);

  const linkS = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.75, 0.64), materials.mudPlaster);
  linkS.position.set(19.6, 1.38, 20.1);
  linkS.castShadow = true;
  linkS.receiveShadow = true;
  group.add(linkS);

  return group;
}

/**
 * ============================================================================
 * STAGE 3: EMIN MINARET BASE & 15-PATTERN TAPERING GEOMETRIC BRICK SHAFT
 * ============================================================================
 */
export function buildStage3MinaretShaft(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_minaret_brick_shaft';

  const shaft = createEminMinaretBaseAndShaft(THREE, materials);
  shaft.position.set(18.2, 0.08, -2.2);
  group.add(shaft);

  return group;
}

/**
 * ============================================================================
 * STAGE 4: EMIN MINARET 8-WINDOW BELVEDERE & 16-RIBBED DOME CROWN (Top at +37.4m)
 * ============================================================================
 */
export function buildStage4MinaretCrown(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_minaret_lantern_crown';

  const crown = createEminMinaretCrown(THREE, materials);
  crown.position.set(18.2, 0.08, -2.2);
  group.add(crown);

  return group;
}

/**
 * ============================================================================
 * STAGE 5: WEST THOUSAND-WORSHIPPER OASIS MOSQUE (AYWAN + 9 DOMES + CLOISTER)
 * ============================================================================
 */
export function buildStage5OasisMosque(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_oasis_mosque';

  const built = createOasisMosqueComplex(THREE, materials);
  built.group.position.set(0, 0.08, 0);
  group.add(built.group);

  return { group, lanternPivots: built.lanternPivots };
}

/**
 * ============================================================================
 * STAGE 6: TURPAN PERFORATED GRAPE-DRYING HOUSES (`荫房`), PERGOLA & UYGHUR KANG
 * ============================================================================
 */
export function buildStage6YinfangAndOasis(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_yinfang_grape_oasis';

  // Primary South-West Turpan Grape-Drying House (`南侧蜂窝花墙葡萄荫房`)
  const yinfang1 = createTurpanYinfang(THREE, materials, {
    width: 7.8,
    depth: 5.4,
    height: 4.8,
  });
  yinfang1.position.set(-32.4, turpanHeightAt(-32.4, 12.2), 12.2);
  yinfang1.rotation.y = 0.24;
  group.add(yinfang1);

  // Secondary North-West Turpan Grape-Drying House (`北侧葡萄荫房`)
  const yinfang2 = createTurpanYinfang(THREE, materials, {
    width: 6.8,
    depth: 4.8,
    height: 4.4,
  });
  yinfang2.position.set(-33.8, turpanHeightAt(-33.8, -14.2), -14.2);
  yinfang2.rotation.y = -0.18;
  group.add(yinfang2);

  // Shaded Wooden Grapevine Pergola (`木构老藤葡萄长廊`) along southern oasis walk
  const pergola = createGrapevinePergola(THREE, materials, {
    length: 18.2,
    width: 4.4,
    height: 3.15,
  });
  pergola.position.set(-14.2, turpanHeightAt(-14.2, 25.4), 25.4);
  group.add(pergola);

  // Authentic Turpan Shaded Rest Kang (`葡萄架下维吾尔土炕凉床、花毡与铜茶壶`) beneath the pergola!
  const kangGroup = new THREE.Group();
  kangGroup.name = 'turpan_shaded_tea_kang';
  kangGroup.position.set(-14.2, turpanHeightAt(-14.2, 25.4), 25.4);

  const kangBase = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.52, 2.75),
    materials.mudPlasterWarm
  );
  kangBase.position.y = 0.26;
  kangBase.castShadow = true;
  kangBase.receiveShadow = true;
  kangGroup.add(kangBase);

  const kangRug = new THREE.Mesh(
    new THREE.BoxGeometry(4.15, 0.05, 2.52),
    materials.prayerCarpet
  );
  kangRug.position.y = 0.54;
  kangGroup.add(kangRug);

  // Low carved wooden tea table + chased brass Uyghur ewer (`长嘴黄铜茶壶`)
  const teaTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.34, 0.78),
    materials.carvedPoplarWood
  );
  teaTable.position.set(0, 0.72, 0);
  teaTable.castShadow = true;
  kangGroup.add(teaTable);

  const ewerPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.11, 0.04),
    new THREE.Vector2(0.14, 0.16),
    new THREE.Vector2(0.05, 0.30),
    new THREE.Vector2(0.09, 0.38),
    new THREE.Vector2(0.02, 0.46),
  ];
  const ewer = new THREE.Mesh(new THREE.LatheGeometry(ewerPts, 10), materials.piercedBrass);
  ewer.position.set(0.12, 0.89, 0.04);
  kangGroup.add(ewer);
  group.add(kangGroup);

  // Sun-drying raisin platform (`晒果土坯晾台`), woven reed mats & grape harvest baskets (`葡萄柳条筐`)
  const dryPlatform = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.38, 4.6),
    materials.mudPlasterWarm
  );
  dryPlatform.position.set(-28.8, 0.19, 22.8);
  dryPlatform.castShadow = true;
  dryPlatform.receiveShadow = true;
  group.add(dryPlatform);

  for (let m = 0; m < 2; m++) {
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.04, 3.45),
      materials.reedMat
    );
    mat.position.set(-30.3 + m * 3.0, 0.40, 22.8);
    group.add(mat);
  }

  // Woven harvest baskets brimming with faceted jade-green & ruby-purple grapes (IcosahedronGeometry, ZERO spheres!)
  const basketGeo = new THREE.CylinderGeometry(0.46, 0.34, 0.42, 10);
  const moundGeo = new THREE.IcosahedronGeometry(0.36, 1);
  moundGeo.scale(1.12, 0.56, 1.12);
  const basketSpots = [
    [-27.6, 21.4, true],
    [-26.6, 22.2, false],
    [-29.2, 16.5, true],
    [-28.3, 17.2, false],
  ];
  for (const [bx, bz, isGreen] of basketSpots) {
    const bg = new THREE.Group();
    const by = turpanHeightAt(bx, bz);
    bg.position.set(bx, by + 0.04, bz);
    const basket = new THREE.Mesh(basketGeo, materials.reedMat);
    basket.position.y = 0.21;
    basket.castShadow = true;
    bg.add(basket);
    const fruitPile = new THREE.Mesh(
      moundGeo,
      isGreen ? materials.grapeGreen : materials.grapePurple
    );
    fruitPile.position.y = 0.42;
    bg.add(fruitPile);
    group.add(bg);
  }

  // Sculpted LatheGeometry Turpan earthenware water amphorae (`吐鲁番彩陶水罐`)
  const potPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.32, 0.62),
    new THREE.Vector2(0.15, 0.82),
    new THREE.Vector2(0.23, 0.96),
  ];
  const potGeo = new THREE.LatheGeometry(potPts, 16);
  const potSpots = [
    [-25.0, 21.8, 1.05],
    [-24.2, 22.4, 0.85],
    [13.8, 11.4, 0.95],
    [14.5, 10.6, 0.78],
    [-27.8, 15.2, 1.1],
  ];
  for (const [px, pz, sc] of potSpots) {
    const pot = new THREE.Mesh(potGeo, materials.terracottaPot);
    pot.position.set(px, turpanHeightAt(px, pz) + 0.04, pz);
    pot.scale.setScalar(sc);
    pot.castShadow = true;
    pot.receiveShadow = true;
    group.add(pot);
  }

  return group;
}

/**
 * ============================================================================
 * STAGE 7: LIVING TURPAN OASIS — WHITE POPLARS, HUYANGS, KAREZ REEDS, LANTERNS & DUST
 * ============================================================================
 */
export function buildStage7LivingTurpanOasis(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_living_turpan_oasis';
  const swayTargets = [];

  // 1. 16 Towering Xinjiang White Poplars (`新疆钻天白杨`) lining Karez canal & oasis windbreaks
  const poplarPlacements = [
    [-40, -24.8, 16.5, 1],
    [-33, -25.4, 18.2, 2],
    [-25, -24.2, 15.8, 3],
    [-16, -24.8, 17.6, 4],
    [-6, -24.4, 19.0, 5],
    [14, -24.6, 17.2, 6],
    [24, -25.2, 16.4, 7],
    [32, -23.8, 15.2, 8],
    [-29, -35.8, 18.5, 9],
    [-12, -36.2, 17.4, 10],
    [18, -35.5, 16.8, 11],
    [29, -35.0, 15.6, 12],
    [-40.5, 2.5, 16.2, 13],
    [-41.2, 18.5, 17.8, 14],
    [-38.5, -21.5, 15.4, 15],
    [35.5, 23.5, 15.8, 16],
  ];

  for (const [px, pz, h, seed] of poplarPlacements) {
    const poplar = createXinjiangWhitePoplar(THREE, materials, { height: h, seed });
    const py = turpanHeightAt(px, pz);
    poplar.position.set(px, py - 0.1, pz);
    group.add(poplar);
    swayTargets.push({ node: poplar, phase: seed * 0.85, amp: 0.011 });
  }

  // 2. 7 Gnarled Ancient Desert Huyang (`苍劲古胡杨`) framing courtyard & approach
  const huyangPlacements = [
    [29.5, 4.2, 1.08, 21],
    [33.0, -9.8, 1.15, 22],
    [11.0, 23.8, 1.05, 23],
    [22.5, 26.2, 0.96, 24],
    [-3.5, 24.8, 1.02, 25],
    [-25.5, -24.5, 1.12, 26],
    [-39.5, 26.5, 1.18, 27],
  ];

  for (const [hx, hz, sc, seed] of huyangPlacements) {
    const huyang = createDesertHuyang(THREE, materials, { scale: sc, seed });
    const hy = turpanHeightAt(hx, hz);
    huyang.position.set(hx, hy - 0.08, hz);
    group.add(huyang);
    swayTargets.push({ node: huyang, phase: seed * 1.1, amp: 0.007 });
  }

  // 3. 28 Volumetric Oasis Reed & Desert Tamarisk Clusters (`坎儿井芦苇与红柳丛`) lining canal banks!
  for (let r = 0; r < 28; r++) {
    const rx = -46 + (r / 27) * 80;
    // Skip direct footbridge collision zone
    if (Math.abs(rx - 6.5) < 3.2) continue;
    const bankSide = r % 2 === 0 ? -1 : 1;
    const rz = karezCenterZ(rx) + bankSide * (2.35 + hash2(r, 9.1) * 1.15);
    const ry = turpanHeightAt(rx, rz);
    const reed = createOasisReedCluster(THREE, materials, {
      scale: 0.78 + hash2(r, 4.3) * 0.62,
      seed: 100 + r,
    });
    reed.position.set(rx, ry - 0.08, rz);
    group.add(reed);
    swayTargets.push({ node: reed, phase: r * 0.72, amp: 0.022 });
  }

  // 4. 10 Sculpted Octagonal Brick-and-Stone Courtyard Lantern Posts (`西域砖柱卷草铜灯`)
  const lanternPosts = [
    [13.5, 5.2],
    [13.5, -2.5],
    [13.5, -10.2],
    [21.5, 2.6],
    [28.5, 19.2],
    [33.5, 15.0],
    [4.5, 13.8],
    [-6.5, 13.8],
    [-24.2, 19.2],
    [-5.5, 25.4],
  ];
  for (const [lx, lz] of lanternPosts) {
    const postGroup = new THREE.Group();
    postGroup.name = 'turpan_courtyard_lantern_post';
    const ly = turpanHeightAt(lx, lz);
    postGroup.position.set(lx, ly + 0.04, lz);

    // Stepped stone footing + chamfered octagonal brick shaft + brick capital
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.28, 8),
      materials.stonePlinth
    );
    foot.position.y = 0.14;
    postGroup.add(foot);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.21, 2.15, 8),
      materials.turpanBrick
    );
    pillar.position.y = 1.32;
    pillar.castShadow = true;
    postGroup.add(pillar);

    const capital = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.17, 0.22, 8),
      materials.turpanBrickDark
    );
    capital.position.y = 2.42;
    postGroup.add(capital);

    const capSpire = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.24, 8),
      materials.turpanBrick
    );
    capSpire.position.y = 2.64;
    postGroup.add(capSpire);

    // Wrought-bronze bracket arm + diagonal scroll brace
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.065, 0.065),
      materials.agedBronze
    );
    arm.position.set(0.26, 2.40, 0);
    postGroup.add(arm);

    const scroll = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.045, 0.045),
      materials.agedBronze
    );
    scroll.position.set(0.20, 2.22, 0);
    scroll.rotation.z = 0.72;
    postGroup.add(scroll);

    const lantern = createUyghurHangingLantern(THREE, materials, 0.26);
    lantern.position.set(0.48, 2.38, 0);
    lantern.scale.setScalar(0.74);
    postGroup.add(lantern);

    group.add(postGroup);
  }

  // 5. Sunlit Drifting Turpan Golden Sand/Light Motes (`盆地暖光浮尘`)
  const moteCount = 110;
  const moteGeo = new THREE.PlaneGeometry(0.14, 0.14);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xffe2a8,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const dustMotes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  dustMotes.frustumCulled = false;
  dustMotes.name = 'turpan_golden_dust_motes';

  const moteSeeds = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < moteCount; i++) {
    const mx = (hash2(i, 1.3) - 0.5) * 84;
    const my = 1.2 + hash2(i, 2.7) * 28.0;
    const mz = (hash2(i, 4.1) - 0.5) * 62;
    const speed = 0.55 + hash2(i, 5.9) * 0.85;
    const phase = hash2(i, 7.3) * Math.PI * 2;
    moteSeeds.push({ x: mx, y: my, z: mz, speed, phase });
    dummy.position.set(mx, my, mz);
    dummy.updateMatrix();
    dustMotes.setMatrixAt(i, dummy.matrix);
  }
  dustMotes.instanceMatrix.needsUpdate = true;
  group.add(dustMotes);

  return { group, swayTargets, dustMotes, moteSeeds };
}
