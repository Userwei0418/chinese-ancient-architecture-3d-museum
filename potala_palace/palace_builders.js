/**
 * Potala Palace of Lhasa (拉萨布达拉宫 · 玛布日红山 · 631 / 1645)
 * Museum-Grade Tibetan Fortress-Palace Architectural Builders (High-Detail Edition)
 *
 * Procedurally constructs the monumental tiered architecture crowning Marpo Ri (Red Hill):
 *   1. True Battered Inward-Sloping Tibetan Masonry Blocks (`收分夯石墙体`) with:
 *      - Polychrome painted timber architraves & 3D projecting rafter-ends (`彩绘梁枋与挑檐椽头`)
 *      - Bianma Grass Parapet Friezes inlaid with 3D gilded copper mirror medallions (`边玛草与立体鎏金铜镜`)
 *      - 3D overhanging Tibetan window hoods & pleated tri-color Xiangbu valances (`立体窗楣雨搭与香布窗幔`)
 *      - Lotus-pedestal gilded bronze Victory Banners (`莲座鎏金胜利幢`)
 *   2. Seven Dazzling Gilded Bronze Tibetan Golden Roofs (`七座鎏金铜瓦金顶群`) with open red-lacquered
 *      colonnaded galleries, polychrome bracket eaves, corner wind-bells, Makara ridge finials,
 *      and an 8-spoke Dharma Wheel flanked by sculpted reclining Golden Deer (`八辐法轮与双鹿听法`)
 *   3. Stepped Zig-Zag South Cliff Stairways (`之字形踏步石阶`) with switchback landing towers,
 *      Deyangsha colonnaded East Courtyard (`德阳厦列柱回廊`), Sunlight Hall Loggia (`日光殿敞廊`),
 *      Red Palace yak-hair brocade tapestry (`红宫巨幅织锦经幢`), Shol Gate Portico & Plaque (`雪城南宫门匾额`),
 *      spinning Mani Prayer Wheel Corridor (`鎏金转经筒长廊`), Sang-Incense Kilns (`煨桑炉`),
 *      multi-ring White Chorten Stupas (`十三天拉萨白塔`) & wooden-mast Five-Color Prayer Flags (`五彩经幡`)
 */

import { createChineseHipRoofGeometry } from '../forbidden_city/roof_builder.js';

/**
 * Creates a true inward-sloping Tibetan battered masonry box (`收分梯形台体`),
 * wider at the base (`w, d`) and narrower at the crown (`w * topRatioX, d * topRatioZ`).
 */
export function createBatteredBoxGeometry(THREE, w, h, d, batter = 0.085) {
  const geo = new THREE.BoxGeometry(w, h, d, 1, 1, 1);
  const pos = geo.attributes.position;
  const rx = Math.max(0.68, 1 - (h * batter * 2) / Math.max(2, w));
  const rz = Math.max(0.68, 1 - (h * batter * 2) / Math.max(2, d));
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0) {
      pos.setX(i, pos.getX(i) * rx);
      pos.setZ(i, pos.getZ(i) * rz);
    }
  }
  geo.computeVertexNormals();
  return { geo, topW: w * rx, topD: d * rz };
}

/**
 * Builds a finely sculpted lotus-pedestal gilded Tibetan Victory Banner (`莲座鎏金胜利幢`).
 */
function buildVictoryBanner(THREE, mats, scale = 1.0) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.34, 8), mats.gildedBronze);
  base.position.y = 0.17;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 1.25, 10), mats.gildedBronze);
  drum.position.y = 0.94;
  const collar1 = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.055, 6, 12), mats.gildedBronze);
  collar1.rotation.x = Math.PI * 0.5;
  collar1.position.y = 0.62;
  const collar2 = collar1.clone();
  collar2.position.y = 1.24;
  const parasol = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.38, 10), mats.gildedBronze);
  parasol.position.y = 1.72;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 8), mats.gildedBronze);
  finial.position.y = 2.18;
  g.add(base, drum, collar1, collar2, parasol, finial);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Adds a row of 3D overhanging Tibetan window hoods (`立体窗楣雨搭`), dark timber frames &
 * pleated tri-color Xiangbu valances (`立体香布窗幔`) along a palace south elevation.
 */
function addHeroSouthWindowCanopies(THREE, parent, mats, {
  topW, topD, wallH, rows = 1, cols = 5, startYRatio = 0.72, batter = 0.085,
}) {
  const hoodGeo = new THREE.BoxGeometry(2.35, 0.36, 0.85);
  const valanceGeo = new THREE.BoxGeometry(1.95, 0.58, 0.32);
  const sillGeo = new THREE.BoxGeometry(1.85, 0.24, 0.52);

  for (let r = 0; r < rows; r++) {
    const yRatio = startYRatio - r * 0.26;
    if (yRatio < 0.22) continue;
    const y = wallH * yRatio;
    const zFace = (topD * 0.5) + (wallH - y) * batter;
    const spanW = topW * 0.78;

    for (let c = 0; c < cols; c++) {
      const frac = cols === 1 ? 0 : (c / (cols - 1)) - 0.5;
      const wx = frac * spanW;

      const hood = new THREE.Mesh(hoodGeo, mats.paintedTimber);
      hood.position.set(wx, y + 1.05, zFace + 0.32);
      hood.castShadow = true;

      const capGold = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.12, 0.94), mats.gildedBronze);
      capGold.position.set(wx, y + 1.26, zFace + 0.34);

      const valance = new THREE.Mesh(valanceGeo, mats.xiangbuCanopy);
      valance.position.set(wx, y + 0.62, zFace + 0.16);

      const sill = new THREE.Mesh(sillGeo, mats.darkTimber);
      sill.position.set(wx, y - 0.82, zFace + 0.18);

      parent.add(hood, capGold, valance, sill);
    }
  }
}

/**
 * Builds a complete tiered Tibetan palace block (`藏式收分宫殿单体`) with high-detail architectural trim:
 *   - Battered masonry wall mass (White Palace, Red Palace, or Ochre Terrace)
 *   - Polychrome painted timber architrave + 3D projecting rafter-end frieze (`彩绘梁枋与立体挑檐椽头`)
 *   - Iconic dark burgundy `边玛草` (Bianma grass) parapet frieze inlaid with 3D gilded copper mirrors
 *   - Stepped overhanging white stone coping cornice & Arga-earth roof deck
 *   - Optional lotus-pedestal gilded bronze Victory Banners (`鎏金胜利幢`) & 3D window canopies
 */
export function buildTibetanBlock(THREE, mats, {
  x = 0,
  yBase = 0,
  z = 0,
  w = 24,
  h = 16,
  d = 16,
  batter = 0.085,
  style = 'white', // 'white' | 'whitePlain' | 'red' | 'redPlain' | 'ochre'
  hasBianma = true,
  bianmaH = 1.65,
  hasCornerBanners = false,
  detailLevel = 'standard', // 'standard' | 'major' | 'hero'
  windowHoodCols = 0,
  windowHoodRows = 1,
  castShadow = true,
} = {}) {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);

  const wallMat =
    style === 'red' ? mats.redPalaceWall
      : style === 'redPlain' ? mats.redWallPlain
        : style === 'ochre' ? mats.ochreWall
          : style === 'whitePlain' ? mats.whiteWallPlain
            : mats.whitePalaceWall;

  const { geo, topW, topD } = createBatteredBoxGeometry(THREE, w, h, d, batter);
  const body = new THREE.Mesh(geo, wallMat);
  body.position.y = h * 0.5;
  body.castShadow = castShadow;
  body.receiveShadow = true;
  g.add(body);

  // Iconic Tibetan Bianma Grass (`边玛草`) deep maroon parapet frieze band crowning the wall
  if (hasBianma && bianmaH > 0.2) {
    // Polychrome painted timber architrave beam directly below the Bianma band (`藏式彩绘托梁`)
    if (detailLevel === 'major' || detailLevel === 'hero') {
      const architrave = new THREE.Mesh(
        new THREE.BoxGeometry(topW + 0.56, 0.52, topD + 0.56),
        mats.paintedTimber
      );
      architrave.position.y = h - bianmaH - 0.16;
      architrave.castShadow = true;
      g.add(architrave);

      // Rhythmic 3D projecting wooden rafter-ends (`挑檐木椽头`) on the south & east/west eaves
      const rafterCountX = Math.max(4, Math.min(18, Math.floor(topW / 2.2)));
      const rafterGeo = new THREE.BoxGeometry(0.32, 0.28, 0.72);
      for (let i = 0; i < rafterCountX; i++) {
        const rx = -topW * 0.46 + (i / Math.max(1, rafterCountX - 1)) * topW * 0.92;
        const rfSouth = new THREE.Mesh(rafterGeo, mats.darkTimber);
        rfSouth.position.set(rx, h - bianmaH + 0.08, topD * 0.5 + 0.22);
        g.add(rfSouth);
      }
    }

    const friezeGeo = new THREE.BoxGeometry(topW + 0.44, bianmaH, topD + 0.44);
    const frieze = new THREE.Mesh(friezeGeo, mats.bianmaFrieze);
    frieze.position.y = h - bianmaH * 0.44;
    frieze.castShadow = true;
    frieze.receiveShadow = true;
    g.add(frieze);

    // 3D Gleaming Gilded Copper Mirror Medallions (`立体鎏金铜镜`) mounted along the south & side parapets
    if (detailLevel === 'major' || detailLevel === 'hero') {
      const mirrorRad = detailLevel === 'hero' ? 0.52 : 0.42;
      const mirrorGeo = new THREE.CylinderGeometry(mirrorRad, mirrorRad * 1.08, 0.16, 12);
      const countX = Math.max(2, Math.min(9, Math.floor(topW / 4.8)));
      for (let i = 0; i < countX; i++) {
        const mx = countX === 1 ? 0 : -topW * 0.42 + (i / (countX - 1)) * topW * 0.84;
        const discS = new THREE.Mesh(mirrorGeo, mats.gildedBronze);
        discS.rotation.x = Math.PI * 0.5;
        discS.position.set(mx, h - bianmaH * 0.44, topD * 0.5 + 0.28);
        g.add(discS);
      }
      if (detailLevel === 'hero') {
        const countZ = Math.max(2, Math.min(5, Math.floor(topD / 5.5)));
        for (const side of [-1, 1]) {
          for (let i = 0; i < countZ; i++) {
            const mz = -topD * 0.38 + (i / Math.max(1, countZ - 1)) * topD * 0.76;
            const discSide = new THREE.Mesh(mirrorGeo, mats.gildedBronze);
            discSide.rotation.z = Math.PI * 0.5;
            discSide.position.set(side * (topW * 0.5 + 0.28), h - bianmaH * 0.44, mz);
            g.add(discSide);
          }
        }
      }
    }

    // Crisp double-stepped overhanging white stone coping cornice atop the Bianma band (`叠涩白顶线`)
    const copingLower = new THREE.Mesh(
      new THREE.BoxGeometry(topW + 0.58, 0.22, topD + 0.58),
      mats.whiteWallPlain
    );
    copingLower.position.y = h + 0.08;
    const copingUpper = new THREE.Mesh(
      new THREE.BoxGeometry(topW + 0.78, 0.26, topD + 0.78),
      mats.whiteWallPlain
    );
    copingUpper.position.y = h + 0.28;
    copingUpper.receiveShadow = true;
    g.add(copingLower, copingUpper);
  }

  // Flat Arga-earth roof terrace slab (`阿嘎土平顶`)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(1, topW - 0.3), 0.24, Math.max(1, topD - 0.3)),
    mats.argaRoofDeck
  );
  deck.position.y = h + 0.14;
  deck.receiveShadow = true;
  g.add(deck);

  // Optional 3D overhanging Tibetan window hoods & pleated Xiangbu valances on hero south elevations
  if (windowHoodCols > 0) {
    addHeroSouthWindowCanopies(THREE, g, mats, {
      topW, topD, wallH: h,
      rows: windowHoodRows,
      cols: windowHoodCols,
      batter,
    });
  }

  // Optional gilded bronze lotus-pedestal Victory Banners (`莲座鎏金胜利幢`) at the 4 corners
  if (hasCornerBanners) {
    const sc = detailLevel === 'hero' ? 1.15 : 0.92;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const bx = sx * (topW * 0.5 - 0.35);
        const bz = sz * (topD * 0.5 - 0.35);
        const banner = buildVictoryBanner(THREE, mats, sc);
        banner.position.set(bx, h + 0.36, bz);
        g.add(banner);
      }
    }
  }

  return { group: g, topY: yBase + h, topW, topD };
}

/**
 * Builds an iconic Potala Palace Gilded Bronze Tibetan Golden Roof (`布达拉宫鎏金铜瓦歇山金顶`):
 *   - Open red-lacquered timber colonnaded gallery wrapping a recessed crimson sanctuary core
 *   - Polychrome Tibetan bracket frieze & gilded eave cornice
 *   - Swept concave double-curve gilded bronze tile roof (`createChineseHipRoofGeometry`)
 *   - 3D diagonal corner hip ridges, sculpted Makara dragon-fish finials & hanging gilded wind-bells
 *   - Ornate 8-spoke Dharma Wheel flanked by sculpted reclining Golden Deer (`八辐法轮与双鹿听法`)
 */
export function buildTibetanGoldenRoof(THREE, mats, {
  x = 0,
  yBase = 70,
  z = 0,
  w = 13.5,
  d = 9.5,
  clerestoryH = 2.6,
  roofH = 3.8,
  withDharmaWheel = true,
  doubleTier = false,
} = {}) {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);

  // Stepped stone-and-crimson sanctuary plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.55, d + 0.4), mats.redWallPlain);
  plinth.position.y = 0.27;
  g.add(plinth);

  // Recessed inner crimson clerestory sanctuary core
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(w - 2.3, clerestoryH, d - 2.3),
    mats.redPalaceWall
  );
  core.position.y = clerestoryH * 0.5 + 0.35;
  core.castShadow = true;
  core.receiveShadow = true;
  g.add(core);

  // Open perimeter red-lacquered Tibetan colonnade pillars (`金顶红漆列柱回廊`)
  const colGeo = new THREE.CylinderGeometry(0.18, 0.22, clerestoryH, 8);
  const capGeo = new THREE.BoxGeometry(0.56, 0.24, 0.56);
  const colsX = Math.max(3, Math.round(w / 3.2));
  const colsZ = Math.max(3, Math.round(d / 3.2));
  for (let ix = 0; ix < colsX; ix++) {
    const px = -w * 0.44 + (ix / (colsX - 1)) * w * 0.88;
    for (const sz of [-1, 1]) {
      const pz = sz * (d * 0.44);
      const col = new THREE.Mesh(colGeo, mats.darkTimber);
      col.position.set(px, clerestoryH * 0.5 + 0.35, pz);
      col.castShadow = true;
      const cap = new THREE.Mesh(capGeo, mats.gildedBronze);
      cap.position.set(px, clerestoryH + 0.26, pz);
      g.add(col, cap);
    }
  }
  for (let iz = 1; iz < colsZ - 1; iz++) {
    const pz = -d * 0.44 + (iz / (colsZ - 1)) * d * 0.88;
    for (const sx of [-1, 1]) {
      const px = sx * (w * 0.44);
      const col = new THREE.Mesh(colGeo, mats.darkTimber);
      col.position.set(px, clerestoryH * 0.5 + 0.35, pz);
      const cap = new THREE.Mesh(capGeo, mats.gildedBronze);
      cap.position.set(px, clerestoryH + 0.26, pz);
      g.add(col, cap);
    }
  }

  // Polychrome painted Tibetan bracket frieze & gilded horizontal cornice beam
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.68, d - 0.2), mats.paintedTimber);
  frieze.position.y = clerestoryH + 0.32;
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.28, d + 0.45), mats.gildedBronze);
  goldTrim.position.y = clerestoryH + 0.72;
  g.add(frieze, goldTrim);

  // Primary sweeping gilded bronze barrel-tile roof
  const roofY = clerestoryH + 0.78;
  const ridgeW = Math.max(1.8, w * 0.56);
  const mainRoofGeo = createChineseHipRoofGeometry(THREE, {
    baseW: w + 2.4,
    baseD: d + 2.4,
    ridgeW,
    height: roofH,
    eaveFlare: 1.0,
    cornerLift: 0.96,
    sag: 0.28,
    segU: 14,
    segV: 8,
  });
  const mainRoof = new THREE.Mesh(mainRoofGeo, mats.goldTile);
  mainRoof.position.y = roofY;
  mainRoof.castShadow = true;
  mainRoof.receiveShadow = true;
  g.add(mainRoof);

  // Optional lower skirt eave for the central Grand Stupa Hall (`五世达赖灵塔殿重檐金顶`)
  if (doubleTier) {
    const skirtGeo = createChineseHipRoofGeometry(THREE, {
      baseW: w + 4.8,
      baseD: d + 4.8,
      ridgeW: w + 0.4,
      height: roofH * 0.45,
      eaveFlare: 0.76,
      cornerLift: 0.72,
      sag: 0.24,
      segU: 12,
      segV: 5,
    });
    const skirt = new THREE.Mesh(skirtGeo, mats.goldTile);
    skirt.position.y = clerestoryH * 0.45;
    skirt.castShadow = true;
    g.add(skirt);
  }

  // Gleaming solid gilded bronze main ridge (`鎏金正脊`) with decorative bead cresting
  const ridgeTopY = roofY + roofH;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(ridgeW + 0.65, 0.52, 0.48), mats.gildedBronze);
  ridge.position.y = ridgeTopY + 0.24;
  ridge.castShadow = true;
  g.add(ridge);

  // Sculpted upturned gilded Makara dragon-fish ridge finials (`鎏金摩羯鱼吻兽`) & corner spires + wind-bells
  for (const dir of [-1, 1]) {
    // Makara curved tail + open-jaw crest
    const finBody = new THREE.Mesh(new THREE.ConeGeometry(0.40, 1.45, 8), mats.gildedBronze);
    finBody.position.set(dir * (ridgeW * 0.5 + 0.14), ridgeTopY + 0.88, 0);
    finBody.rotation.z = -dir * 0.24;
    const finCurl = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 12, Math.PI * 1.4), mats.gildedBronze);
    finCurl.position.set(dir * (ridgeW * 0.5 + 0.34), ridgeTopY + 1.48, 0);
    g.add(finBody, finCurl);

    // 4 Corner Victory Spires + Hanging Gilded Wind-Bells (`四角宝瓶与惊鸟风铃`)
    for (const sz of [-1, 1]) {
      const cx = dir * (w * 0.5 + 1.15);
      const cz = sz * (d * 0.5 + 1.15);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.96, 8), mats.gildedBronze);
      spire.position.set(cx, roofY + 0.98, cz);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mats.gildedBronze);
      orb.position.set(cx, roofY + 0.54, cz);
      // Hanging gilded bronze bell beneath the upturned eave tip
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), mats.gildedBronze);
      bell.position.set(cx * 0.98, roofY + 0.06, cz * 0.98);
      g.add(spire, orb, bell);
    }
  }

  // Iconic Tibetan 8-Spoke Dharma Wheel flanked by sculpted kneeling Golden Deer (`八辐法轮与双鹿听法`)
  if (withDharmaWheel) {
    const lotusPad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.26, 10), mats.gildedBronze);
    lotusPad.position.set(0, ridgeTopY + 0.54, 0);
    const wheelY = ridgeTopY + 1.38;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.11, 8, 24), mats.gildedBronze);
    wheel.position.set(0, wheelY, 0);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mats.gildedBronze);
    hub.position.set(0, wheelY, 0);
    g.add(lotusPad, wheel, hub);

    // 8 radiant golden spokes inside the Dharma Wheel
    const spokeGeo = new THREE.CylinderGeometry(0.038, 0.038, 1.44, 6);
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(spokeGeo, mats.gildedBronze);
      spoke.position.set(0, wheelY, 0);
      spoke.rotation.z = (s * Math.PI) / 4;
      g.add(spoke);
    }
    const crownJewel = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.78, 8), mats.gildedBronze);
    crownJewel.position.set(0, wheelY + 1.08, 0);
    g.add(crownJewel);

    // Sculpted Twin Kneeling Golden Deer (`双鹿听法`) facing the Dharma Wheel
    for (const dir of [-1, 1]) {
      const deerGroup = new THREE.Group();
      deerGroup.position.set(dir * 1.38, ridgeTopY + 0.56, 0);
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.44, 6, 8), mats.gildedBronze);
      torso.rotation.z = Math.PI * 0.5;
      torso.position.set(0, 0.24, 0);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 6), mats.gildedBronze);
      neck.position.set(-dir * 0.28, 0.56, 0);
      neck.rotation.z = -dir * 0.24;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mats.gildedBronze);
      head.scale.set(1.35, 0.9, 0.85);
      head.position.set(-dir * 0.42, 0.84, 0);
      const antler = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 5), mats.gildedBronze);
      antler.position.set(-dir * 0.34, 1.04, 0);
      deerGroup.add(torso, neck, head, antler);
      g.add(deerGroup);
    }
  } else {
    // Tiered Golden Stupa Vase (`鎏金三层宝瓶`)
    const vasePad = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.24, 10), mats.gildedBronze);
    vasePad.position.set(0, ridgeTopY + 0.54, 0);
    const vase = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mats.gildedBronze);
    vase.position.set(0, ridgeTopY + 0.96, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.45, 8), mats.gildedBronze);
    neck.position.set(0, ridgeTopY + 1.48, 0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.98, 8), mats.gildedBronze);
    tip.position.set(0, ridgeTopY + 2.08, 0);
    g.add(vasePad, vase, neck, tip);
  }

  return g;
}

/**
 * Builds an authentic Lhasa Tibetan White Chorten Stupa (`拉萨藏式十三天白塔`):
 *   - Multi-stepped Sumeru Lotus Throne (`莲花须弥台座`)
 *   - Rounded bell dome (`覆钵塔肚`) with recessed south Buddha niche (`塔龛`)
 *   - Gilded Harmika (`方盒塔脖`) + 13 stacked gilded rings (`十三天相轮`) + Parasol & Sun-Moon Jewel (`日月宝珠`)
 */
export function buildTibetanStupa(THREE, mats, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const base0 = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.72, 5.0), mats.plazaStone);
  base0.position.y = 0.36;
  base0.receiveShadow = true;

  const base1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 4.4), mats.stupaWhite);
  base1.position.y = 1.24;
  base1.castShadow = true;
  base1.receiveShadow = true;

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, 3.6), mats.stupaWhite);
  base2.position.y = 2.18;

  const base3 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.58, 3.0), mats.stupaWhite);
  base3.position.y = 2.86;

  const redBand = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.24, 3.75), mats.redWallPlain);
  redBand.position.y = 2.62;

  const lotusRing = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.42, 0.42, 14), mats.gildedBronze);
  lotusRing.position.y = 3.30;

  const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.54, 2.25, 16), mats.stupaWhite);
  dome.position.y = 4.58;
  dome.castShadow = true;

  // Recessed arched sacred niche on south face of the dome (`佛龛`)
  const nicheFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.15, 0.32), mats.gildedBronze);
  nicheFrame.position.set(0, 4.60, 1.32);
  const nicheCore = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.88, 0.36), mats.darkTimber);
  nicheCore.position.set(0, 4.56, 1.34);

  const harmika = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.68, 1.42), mats.gildedBronze);
  harmika.position.y = 6.02;

  // 13 distinct stacked gilded enlightenment rings (`十三天相轮`)
  const spireCore = new THREE.Mesh(new THREE.ConeGeometry(0.54, 2.35, 12), mats.gildedBronze);
  spireCore.position.y = 7.45;
  for (let r = 0; r < 9; r++) {
    const frac = r / 8;
    const rad = 0.64 - frac * 0.42;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.055, 6, 14), mats.gildedBronze);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 6.52 + frac * 1.95;
    g.add(ring);
  }

  // Ceremonial Parasol Canopy (`鎏金宝盖`) + Crescent Moon & Sun Jewel (`仰月托日`)
  const parasol = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.16, 12), mats.gildedBronze);
  parasol.position.y = 8.68;
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 6, 12, Math.PI), mats.gildedBronze);
  crescent.rotation.z = Math.PI;
  crescent.position.y = 9.02;
  const sunJewel = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), mats.gildedBronze);
  sunJewel.position.y = 9.18;

  g.add(base0, base1, base2, base3, redBand, lotusRing, dome, nicheFrame, nicheCore, harmika, spireCore, parasol, crescent, sunJewel);
  g.scale.setScalar(scale * 0.88);
  return g;
}

/**
 * Builds a traditional Tibetan white lime-washed Sang-Incense Burner Kiln (`藏式煨桑炉`)
 * with stepped base, crimson Bianma cornice, glowing ember grate & arched smoke flue.
 */
function buildSangBurner(THREE, mats, x, y, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 3.6), mats.plazaStone);
  plinth.position.y = 0.45;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 2.4, 8), mats.stupaWhite);
  body.position.y = 2.05;
  body.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.24, 0.36, 8), mats.bianmaFrieze);
  band.position.y = 3.10;
  const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.10, 1.15, 8), mats.stupaWhite);
  flue.position.y = 3.78;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.70, 0.24, 8), mats.gildedBronze);
  crown.position.y = 4.40;
  const fireGrate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.35), mats.lanternGlow);
  fireGrate.position.set(0, 1.85, 1.28);

  g.add(plinth, body, band, flue, crown, fireGrate);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Builds an open Tibetan Red-Lacquered Colonnaded Veranda Gallery (`德阳厦回廊 / 日光殿列柱廊`).
 */
function buildTibetanColonnade(THREE, mats, {
  x = 0, y = 0, z = 0, length = 22, depth = 3.2, height = 4.2, bays = 6, rotY = 0, withValance = true,
}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const colGeo = new THREE.CylinderGeometry(0.18, 0.22, height, 8);
  const capGeo = new THREE.BoxGeometry(0.68, 0.26, 0.54);
  for (let i = 0; i <= bays; i++) {
    const px = -length * 0.5 + (i / bays) * length;
    const col = new THREE.Mesh(colGeo, mats.darkTimber);
    col.position.set(px, height * 0.5, depth * 0.5 - 0.35);
    col.castShadow = true;
    const cap = new THREE.Mesh(capGeo, mats.paintedTimber);
    cap.position.set(px, height - 0.14, depth * 0.5 - 0.35);
    g.add(col, cap);
  }

  // Painted Tibetan lintel beam & overhanging roof slab
  const beam = new THREE.Mesh(new THREE.BoxGeometry(length + 0.6, 0.68, depth + 0.3), mats.paintedTimber);
  beam.position.set(0, height + 0.28, 0);
  beam.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(length + 0.9, 0.32, depth + 0.65), mats.bianmaFrieze);
  roof.position.set(0, height + 0.72, 0);
  g.add(beam, roof);

  // Carved timber balcony balustrade along lower third
  const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.92, 0.24), mats.darkTimber);
  rail.position.set(0, 0.55, depth * 0.5 - 0.32);
  g.add(rail);

  if (withValance) {
    const valance = new THREE.Mesh(new THREE.BoxGeometry(length - 0.4, 0.66, 0.12), mats.xiangbuCanopy);
    valance.position.set(0, height - 0.34, depth * 0.5 - 0.10);
    g.add(valance);
  }

  return g;
}

/**
 * Creates a vertical-end sheared sloped prism (`竖直端面斜坡棱柱`) so sloped stairways, parapets,
 * and Bianma copings join cleanly into vertical switchback landing towers with zero diagonal spikes.
 */
function createShearedRampBoxGeometry(THREE, w, h, horizLen, dy, { batter = 0, segZ = 8 } = {}) {
  const geo = new THREE.BoxGeometry(w, h, horizLen, 1, 1, segZ);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const t = horizLen > 0.001 ? vz / horizLen : 0; // -0.5 .. +0.5
    let outX = vx;
    if (batter > 0 && vy < 0) {
      // Authentic ~10° Tibetan outward wall batter widening toward the cliff foundation
      const expand = 1 + (h * batter) / Math.max(1.2, w * 0.5);
      outX = vx * expand;
    }
    pos.setXYZ(i, outX, vy + t * dy, vz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a monumental ramped Tibetan stone stairway segment with actual stepped granite treads,
 * sloped battered white masonry retaining rampart plunging solidly into Red Hill, plumb-ended
 * white parapet walls, crimson Bianma coping, and projecting stone waterspouts (`之字形登宫石阶`).
 */
function addMonumentalStairFlight(THREE, parent, mats, {
  x1, y1, z1, x2, y2, z2, width = 5.2, wallH = 2.6, baseDrop = 14,
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dz = z2 - z1;
  const horizLen = Math.hypot(dx, dz);
  const totalLen = Math.hypot(horizLen, dy);
  const yaw = Math.atan2(dx, dz);

  const g = new THREE.Group();
  g.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
  g.rotation.y = yaw;

  // 1. Sloped battered white masonry retaining wall (`夯石斜坡护壁`) flush under the ramp deck
  //    and plunging deep into Marpo Ri rock with vertical ends and authentic outward batter!
  const subGeo = new THREE.BoxGeometry(width + 1.15, 1.0, horizLen + 0.6, 1, 1, 12);
  const sPos = subGeo.attributes.position;
  const bottomY = -Math.abs(dy) * 0.5 - baseDrop;
  for (let i = 0; i < sPos.count; i++) {
    const vx = sPos.getX(i);
    const vy = sPos.getY(i);
    const vz = sPos.getZ(i);
    const t = Math.max(-0.5, Math.min(0.5, vz / Math.max(0.01, horizLen)));
    const topY = t * dy - 0.15;
    if (vy > 0) {
      sPos.setXYZ(i, vx, topY, vz);
    } else {
      const wallDepth = Math.max(1, topY - bottomY);
      const batterFactor = 1 + (wallDepth * 0.095) / Math.max(1.5, width * 0.5);
      sPos.setXYZ(i, vx * batterFactor, bottomY, vz);
    }
  }
  subGeo.computeVertexNormals();
  const subWall = new THREE.Mesh(subGeo, mats.whiteWallPlain);
  subWall.castShadow = true;
  subWall.receiveShadow = true;
  g.add(subWall);

  // 2. Sloped stone stair foundation deck (vertical ends)
  const deckGeo = createShearedRampBoxGeometry(THREE, width, 0.65, horizLen + 0.3, dy, { segZ: 8 });
  const ramp = new THREE.Mesh(deckGeo, mats.plazaStone);
  ramp.position.y = -0.05;
  ramp.receiveShadow = true;
  g.add(ramp);

  // 3. Crisp 3D granite stair steps rising cleanly along the ramp (`登宫石阶踏步`)
  const stepCount = Math.max(16, Math.min(38, Math.floor(totalLen / 1.45)));
  const stepDepth = (horizLen / stepCount) * 0.96;
  const stepRise = Math.max(0.28, Math.abs(dy) / stepCount + 0.12);
  const stepGeo = new THREE.BoxGeometry(width - 0.25, stepRise, stepDepth);
  for (let s = 0; s < stepCount; s++) {
    const frac = (s + 0.5) / stepCount - 0.5;
    const stepMesh = new THREE.Mesh(stepGeo, mats.plazaStone);
    stepMesh.position.set(0, frac * dy + 0.28, frac * horizLen);
    stepMesh.receiveShadow = true;
    g.add(stepMesh);
  }

  // 4. Vertical-ended white parapet side walls + crimson Bianma top coping + stone waterspouts
  const parapetGeo = createShearedRampBoxGeometry(THREE, 0.82, wallH, horizLen + 0.4, dy, { segZ: 8 });
  const capGeo = createShearedRampBoxGeometry(THREE, 0.92, 0.48, horizLen + 0.46, dy, { segZ: 8 });
  const copingGeo = createShearedRampBoxGeometry(THREE, 1.02, 0.16, horizLen + 0.52, dy, { segZ: 8 });

  for (const side of [-1, 1]) {
    const sx = side * (width * 0.5 + 0.28);
    const parapet = new THREE.Mesh(parapetGeo, mats.whiteWallPlain);
    parapet.position.set(sx, wallH * 0.46, 0);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    g.add(parapet);

    const cap = new THREE.Mesh(capGeo, mats.bianmaFrieze);
    cap.position.set(sx, wallH * 0.96 + 0.12, 0);
    g.add(cap);

    const whiteTop = new THREE.Mesh(copingGeo, mats.whiteWallPlain);
    whiteTop.position.set(sx, wallH * 0.96 + 0.42, 0);
    g.add(whiteTop);

    // Traditional Tibetan stone drainage waterspouts (`石砌吐水口`) protruding along outer parapet
    for (let sp = -2; sp <= 2; sp++) {
      const frac = sp * 0.18;
      const spout = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.30), mats.charcoalTrim);
      spout.position.set(side * (width * 0.5 + 0.82), frac * dy - 0.32, frac * horizLen);
      g.add(spout);
    }
  }

  parent.add(g);
}

/**
 * Adds a catenary line of fluttering five-color Tibetan prayer flags (`五彩经幡`) cleanly anchored
 * between two tapered wooden prayer-flag masts (`经幡木杆`) topped with gilded finials!
 */
function addPrayerFlagSpan(THREE, parent, mats, flagList, p1, p2, sag = 2.2, { withMasts = true } = {}) {
  const segs = 14;
  const ribbonH = 0.98;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = p1[0] + (p2[0] - p1[0]) * t;
    const y = p1[1] + (p2[1] - p1[1]) * t - Math.sin(t * Math.PI) * sag;
    const z = p1[2] + (p2[2] - p1[2]) * t;

    positions.push(x, y, z);
    positions.push(x, y - ribbonH, z);
    uvs.push(t * 2.5, 1);
    uvs.push(t * 2.5, 0);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, d, a, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mats.prayerFlags);
  mesh.userData = {
    baseY: Float32Array.from(positions),
    phase: p1[0] * 0.12 + p1[2] * 0.08,
  };
  parent.add(mesh);
  if (flagList) flagList.push(mesh);

  // Anchor prayer-flag endpoints with authentic tapered Tibetan cypress masts + gilded spear tips
  if (withMasts) {
    for (const pt of [p1, p2]) {
      const mastH = 5.4;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, mastH, 6), mats.bark);
      mast.position.set(pt[0], pt[1] - mastH * 0.5 + 0.45, pt[2]);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), mats.gildedBronze);
      tip.position.set(pt[0], pt[1] + 0.68, pt[2]);
      parent.add(mast, tip);
    }
  }
}

/**
 * Master Assembly: Constructs the complete high-detail Potala Palace (`拉萨布达拉宫`) organized into
 * 6 chronologically animated architectural groups for the 8-stage walkthrough!
 */
export function buildPotalaPalaceArchitecture(THREE, mats, { sampleHillHeight = () => 0 } = {}) {
  const root = new THREE.Group();
  root.name = 'potala_palace_lhasa_architecture';
  const prayerFlags = [];
  const prayerWheels = [];
  const sangBurnerCoords = [];

  // =========================================================================
  // 1. Shol Foothill Fortress Wall (`雪城宫墙`), Grand South Gate Portico,
  //    Mani Prayer Wheel Corridor (`转经筒长廊`), Sang Kilns (`煨桑炉`), Watchtowers & Stupas
  // =========================================================================
  const foothillWallGroup = new THREE.Group();
  foothillWallGroup.name = 'shol_fortress_wall_and_stupas';

  // Long fortified south foothill perimeter walls flanking the South Gate (`雪城南大门`)
  for (const [wx, wz, ww, wd, wh] of [
    [-58, 60, 74, 3.6, 8.8],
    [58, 60, 74, 3.6, 8.8],
    [-95, 22, 3.8, 76, 8.2],
    [95, 22, 3.8, 76, 8.2],
  ]) {
    const wall = buildTibetanBlock(THREE, mats, {
      x: wx, yBase: 0.2, z: wz, w: ww, h: wh, d: wd,
      batter: 0.06, style: 'whitePlain', hasBianma: true, bianmaH: 1.05,
    });
    foothillWallGroup.add(wall.group);
  }

  // Monumental South Ceremonial Gatehouse (`雪城南宫门`) with 3D timber portico, plaque & entrance steps
  const southGate = buildTibetanBlock(THREE, mats, {
    x: 0, yBase: 0.2, z: 60.5, w: 22.5, h: 11.4, d: 9.5,
    batter: 0.08, style: 'white', hasBianma: true, bianmaH: 1.55,
    hasCornerBanners: true, detailLevel: 'major', windowHoodCols: 3, windowHoodRows: 1,
  });
  const gateVoid = new THREE.Mesh(new THREE.BoxGeometry(5.8, 6.4, 10.2), mats.charcoalTrim);
  gateVoid.position.set(0, 3.4, 60.5);
  const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(6.6, 7.0, 10.0), mats.darkTimber);
  gateFrame.position.set(0, 3.7, 60.5);
  // 4-column projecting south portico & imperial gilded plaque (`布达拉宫匾额`)
  const gatePortico = buildTibetanColonnade(THREE, mats, {
    x: 0, y: 0.5, z: 66.2, length: 9.8, depth: 3.4, height: 5.8, bays: 3, withValance: true,
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.55, 0.24), mats.gatePlaque);
  plaque.position.set(0, 7.6, 66.8);
  const gateSteps = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.45, 3.2), mats.plazaStone);
  gateSteps.position.set(0, 0.25, 68.4);
  foothillWallGroup.add(southGate.group, gateFrame, gateVoid, gatePortico, plaque, gateSteps);

  // Sacred Mani Prayer Wheel Corridor (`雪城转经筒长廊`) along the south outer wall (east & west wings)
  const wheelGeo = new THREE.CylinderGeometry(0.56, 0.56, 1.48, 12);
  const wheelCapGeo = new THREE.ConeGeometry(0.58, 0.28, 12);
  for (const side of [-1, 1]) {
    const corrX = side * 46;
    const corridor = buildTibetanColonnade(THREE, mats, {
      x: corrX, y: 0.3, z: 63.4, length: 24, depth: 2.6, height: 3.4, bays: 6, withValance: false,
    });
    foothillWallGroup.add(corridor);

    // 9 gleaming embossed golden Mani prayer wheels per side (18 spinning wheels total!)
    for (let i = 0; i < 9; i++) {
      const wx = corrX - 10.0 + i * 2.5;
      const wg = new THREE.Group();
      wg.position.set(wx, 1.75, 63.2);
      const drum = new THREE.Mesh(wheelGeo, mats.prayerWheelGold);
      const topC = new THREE.Mesh(wheelCapGeo, mats.gildedBronze);
      topC.position.y = 0.86;
      const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), mats.gildedBronze);
      wg.add(drum, topC, spindle);
      foothillWallGroup.add(wg);
      prayerWheels.push(wg);
    }
  }

  // Twin Tibetan White Sang-Incense Burner Kilns (`煨桑炉`) flanking the South Gate ceremonial court
  for (const sx of [-16.5, 16.5]) {
    const burner = buildSangBurner(THREE, mats, sx, 0.3, 69.5, 0.95);
    foothillWallGroup.add(burner);
    sangBurnerCoords.push([sx, 4.9, 69.5]);
  }

  // Iconic Tapered Fortress Corner Watchtowers (`东/西角楼`) with gilded corner victory banners
  for (const [tx, tz, tw, th] of [
    [-94, 59, 13.5, 16.5],
    [94, 59, 13.5, 16.5],
    [-94, -14, 12.0, 15.0],
    [94, -14, 12.0, 15.0],
  ]) {
    const tower = buildTibetanBlock(THREE, mats, {
      x: tx, yBase: 0.2, z: tz, w: tw, h: th, d: tw,
      batter: 0.10, style: 'white', hasBianma: true, bianmaH: 1.45,
      hasCornerBanners: true, detailLevel: 'major',
    });
    foothillWallGroup.add(tower.group);
  }

  // Shol Historic Courtyard Pavilions (`雪城旧衙署、印经院与藏式石屋群`) inside the southern foothill precinct
  for (const [sx, sz, sw, sh, sd, st] of [
    [-46, 46, 22, 8.2, 12, 'white'],
    [-22, 48, 16, 7.6, 11, 'ochre'],
    [24, 48, 18, 7.8, 11, 'white'],
    [52, 46, 24, 8.4, 12, 'white'],
    [-72, 44, 16, 7.2, 10, 'white'],
    [74, 44, 16, 7.2, 10, 'white'],
  ]) {
    const hall = buildTibetanBlock(THREE, mats, {
      x: sx, yBase: 0.5, z: sz, w: sw, h: sh, d: sd,
      batter: 0.075, style: st, hasBianma: true, bianmaH: 1.15,
    });
    foothillWallGroup.add(hall.group);
  }

  // Sacred Lhasa White Stupas (`布达拉宫十三天白塔群`) flanking the foothill entrance & east terrace
  const eastStupaGroundY = Math.max(1.0, sampleHillHeight(78, 22));
  const eastStupaPlinth = buildTibetanBlock(THREE, mats, {
    x: 78, yBase: Math.max(0, eastStupaGroundY - 6.0), z: 22, w: 8.6, h: 7.4, d: 8.6,
    batter: 0.08, style: 'whitePlain', hasBianma: true, bianmaH: 0.85,
  });
  foothillWallGroup.add(eastStupaPlinth.group);

  for (const [bx, by, bz, sc] of [
    [-26, 0.5, 67.5, 1.38],
    [26, 0.5, 67.5, 1.38],
    [-68, 0.8, 67.5, 1.18],
    [68, 0.8, 67.5, 1.18],
    [78, eastStupaPlinth.topY + 0.1, 22, 1.24],
  ]) {
    const stupa = buildTibetanStupa(THREE, mats, { scale: sc });
    stupa.position.set(bx, by, bz);
    foothillWallGroup.add(stupa);
  }

  foothillWallGroup.userData.restY = 0;
  root.add(foothillWallGroup);

  // =========================================================================
  // 2. Monumental Zig-Zag White Stone Stairways (`之字形登宫石阶`),
  //    Switchback Landing Towers (`转角石砌堡台`) & Retaining Bastions
  // =========================================================================
  const zigZagStairsGroup = new THREE.Group();
  zigZagStairsGroup.name = 'zigzag_palace_stairways';

  // Iconic sweeping 3-tier zig-zag stepped climb proudly proud of Red Hill's south granite cliff (`之字形马道石阶`)
  addMonumentalStairFlight(THREE, zigZagStairsGroup, mats, {
    x1: -26, y1: 6.2, z1: 37.8,
    x2: 26, y2: 16.8, z2: 29.8,
    width: 5.2, wallH: 2.6, baseDrop: 12,
  });
  addMonumentalStairFlight(THREE, zigZagStairsGroup, mats, {
    x1: 26, y1: 16.8, z1: 28.4,
    x2: -32, y2: 26.8, z2: 22.4,
    width: 4.8, wallH: 2.6, baseDrop: 14,
  });
  addMonumentalStairFlight(THREE, zigZagStairsGroup, mats, {
    x1: -32, y1: 26.8, z1: 20.8,
    x2: 24, y2: 34.8, z2: 18.0,
    width: 4.6, wallH: 2.5, baseDrop: 16,
  });
  // East Entrance Ramp leading from East Foothill Gatehouse up to the East Gate (`平措堆朗门`)
  addMonumentalStairFlight(THREE, zigZagStairsGroup, mats, {
    x1: 65, y1: 5.5, z1: 35.8,
    x2: 34, y2: 28.5, z2: 22.8,
    width: 4.6, wallH: 2.5, baseDrop: 14,
  });

  // Fortified Square Switchback Landing Bastions & Entry Gatehouses (`之字石阶转角堡台与过街门楼`)
  for (const [lx, ly, lz, lw, lh] of [
    [-27.5, 0.0, 38.0, 9.2, 9.6],
    [27.5, 2.5, 29.2, 9.6, 17.8],
    [-33.5, 9.0, 21.8, 9.4, 21.8],
    [66.5, 0.0, 36.2, 8.6, 9.4],
  ]) {
    const landing = buildTibetanBlock(THREE, mats, {
      x: lx, yBase: ly, z: lz, w: lw, h: lh, d: lw,
      batter: 0.08, style: 'white', hasBianma: true, bianmaH: 1.25, detailLevel: 'major',
    });
    zigZagStairsGroup.add(landing.group);
  }

  // Grand White Retaining Bastion Terrace (`南坡巨型夯石护壁`) seated cleanly behind the upper stair flight
  const southBastion = buildTibetanBlock(THREE, mats, {
    x: 0, yBase: 14.0, z: 11.2, w: 68, h: 19.5, d: 14.0,
    batter: 0.10, style: 'whitePlain', hasBianma: true, bianmaH: 1.55, detailLevel: 'major',
  });
  zigZagStairsGroup.add(southBastion.group);

  // Five-color prayer flag spans cleanly anchored to cypress masts well above the sculpted granite cliff!
  const hillAt = (hx, hz) => Math.max(0.5, sampleHillHeight(hx, hz));
  addPrayerFlagSpan(
    THREE, zigZagStairsGroup, mats, prayerFlags,
    [-27.5, 13.8, 38.0],
    [-58.0, hillAt(-58.0, 36.0) + 5.6, 36.0],
    1.8
  );
  addPrayerFlagSpan(
    THREE, zigZagStairsGroup, mats, prayerFlags,
    [27.5, 24.4, 29.2],
    [58.0, hillAt(58.0, 31.0) + 5.8, 31.0],
    2.0
  );
  addPrayerFlagSpan(
    THREE, zigZagStairsGroup, mats, prayerFlags,
    [-33.5, 34.8, 21.8],
    [-64.0, hillAt(-64.0, 21.5) + 6.0, 21.5],
    2.0
  );

  zigZagStairsGroup.userData.restY = 0;
  root.add(zigZagStairsGroup);

  // =========================================================================
  // 3. White Palace East Wing (`白宫东翼 · 德阳厦列柱广场、措钦夏东大殿与日光殿敞廊`)
  // =========================================================================
  const whitePalaceEastGroup = new THREE.Group();
  whitePalaceEastGroup.name = 'white_palace_east_wing';

  // East Courtyard Platform (`德阳厦` — joyful ceremonial dance courtyard, ~1,600 sqm)
  const deyangBase = buildTibetanBlock(THREE, mats, {
    x: 42, yBase: 10.0, z: 10.0, w: 46, h: 24.5, d: 28,
    batter: 0.095, style: 'white', hasBianma: true, bianmaH: 1.75,
    detailLevel: 'major', windowHoodCols: 5, windowHoodRows: 1,
  });
  whitePalaceEastGroup.add(deyangBase.group);

  // Deyangsha East Courtyard Colonnaded Verandas (`德阳厦红漆回廊`) & East Gate Pavilion (`平措堆朗门`)
  const deyangSouthGallery = buildTibetanColonnade(THREE, mats, {
    x: 42, y: 34.6, z: 20.6, length: 24, depth: 3.0, height: 4.0, bays: 6, withValance: true,
  });
  const eastGatePavilion = buildTibetanBlock(THREE, mats, {
    x: 34, yBase: 12.0, z: 22.8, w: 10.5, h: 24.5, d: 8.2,
    batter: 0.075, style: 'white', hasBianma: true, bianmaH: 1.25, hasCornerBanners: true,
  });
  whitePalaceEastGroup.add(deyangSouthGallery, eastGatePavilion.group);

  // Iconic Yellow-Ochre Tibetan Monastic Wing (`黄房 · 僧官学院`) flanking East Courtyard
  const yellowWing = buildTibetanBlock(THREE, mats, {
    x: 56, yBase: 34.0, z: 6.0, w: 18, h: 12.5, d: 24,
    batter: 0.08, style: 'ochre', hasBianma: true, bianmaH: 1.45,
    hasCornerBanners: true, detailLevel: 'major', windowHoodCols: 3, windowHoodRows: 1,
  });
  whitePalaceEastGroup.add(yellowWing.group);

  // Main White Palace Towering Tiered Mass (`白宫主体 · 措钦夏东大殿与东日光殿`)
  const whiteEastMain = buildTibetanBlock(THREE, mats, {
    x: 24, yBase: 28.0, z: 4.5, w: 34, h: 25.5, d: 28,
    batter: 0.088, style: 'white', hasBianma: true, bianmaH: 2.05,
    hasCornerBanners: true, detailLevel: 'hero', windowHoodCols: 5, windowHoodRows: 2,
  });
  const whiteEastUpper = buildTibetanBlock(THREE, mats, {
    x: 22, yBase: 53.0, z: 2.0, w: 24, h: 11.2, d: 20,
    batter: 0.082, style: 'white', hasBianma: true, bianmaH: 1.75,
    hasCornerBanners: true, detailLevel: 'hero', windowHoodCols: 4, windowHoodRows: 1,
  });
  // Iconic Sunlight Hall Open Colonnade Loggia (`东日光殿开放式列柱廊`) crowning White Palace!
  const sunlightLoggia = buildTibetanColonnade(THREE, mats, {
    x: 22, y: 64.2, z: 9.8, length: 16.5, depth: 3.4, height: 4.4, bays: 5, withValance: true,
  });

  // East Rampart Buttress (`东大墙`) plunging down the eastern cliff shoulder
  const eastShoulder = buildTibetanBlock(THREE, mats, {
    x: 72, yBase: 5.0, z: 4.0, w: 26, h: 28.0, d: 24,
    batter: 0.10, style: 'whitePlain', hasBianma: true, bianmaH: 1.45,
  });
  whitePalaceEastGroup.add(
    whiteEastMain.group,
    whiteEastUpper.group,
    sunlightLoggia,
    eastShoulder.group
  );

  whitePalaceEastGroup.userData.restY = 0;
  root.add(whitePalaceEastGroup);

  // =========================================================================
  // 4. White Palace West Wing (`白宫西翼 · 僧舍、藏经库与西防御峭壁`)
  // =========================================================================
  const whitePalaceWestGroup = new THREE.Group();
  whitePalaceWestGroup.name = 'white_palace_west_wing';

  const whiteWestLower = buildTibetanBlock(THREE, mats, {
    x: -44, yBase: 10.0, z: 7.5, w: 44, h: 26.0, d: 26,
    batter: 0.095, style: 'white', hasBianma: true, bianmaH: 1.65,
    detailLevel: 'major', windowHoodCols: 5, windowHoodRows: 1,
  });
  const whiteWestMid = buildTibetanBlock(THREE, mats, {
    x: -36, yBase: 35.5, z: 3.5, w: 32, h: 19.5, d: 26,
    batter: 0.085, style: 'white', hasBianma: true, bianmaH: 1.85,
    hasCornerBanners: true, detailLevel: 'hero', windowHoodCols: 4, windowHoodRows: 2,
  });
  const whiteWestUpper = buildTibetanBlock(THREE, mats, {
    x: -32, yBase: 54.5, z: 0.5, w: 22, h: 10.5, d: 19,
    batter: 0.08, style: 'white', hasBianma: true, bianmaH: 1.65,
    hasCornerBanners: true, detailLevel: 'major', windowHoodCols: 3, windowHoodRows: 1,
  });
  // West cliff bastion descending steeply toward Yaowangshan (`药王山侧西护墙`)
  const westShoulder = buildTibetanBlock(THREE, mats, {
    x: -74, yBase: 5.0, z: 6.0, w: 28, h: 26.5, d: 24,
    batter: 0.105, style: 'whitePlain', hasBianma: true, bianmaH: 1.45,
  });
  // North Rear White Fortress Walls (`北面护崖宫墙`) so full 360° orbit looks authentic & complete!
  const northRearEast = buildTibetanBlock(THREE, mats, {
    x: 24, yBase: 26.0, z: -20.0, w: 42, h: 26.0, d: 18,
    batter: 0.09, style: 'white', hasBianma: true, bianmaH: 1.75, detailLevel: 'major',
  });
  const northRearWest = buildTibetanBlock(THREE, mats, {
    x: -26, yBase: 26.0, z: -20.0, w: 42, h: 26.0, d: 18,
    batter: 0.09, style: 'white', hasBianma: true, bianmaH: 1.75, detailLevel: 'major',
  });

  whitePalaceWestGroup.add(
    whiteWestLower.group,
    whiteWestMid.group,
    whiteWestUpper.group,
    westShoulder.group,
    northRearEast.group,
    northRearWest.group
  );

  whitePalaceWestGroup.userData.restY = 0;
  root.add(whitePalaceWestGroup);

  // =========================================================================
  // 5. The Commanding Sacred Red Palace (`红宫 · 颇章玛波`, 1690–1693)
  // =========================================================================
  const redPalaceGroup = new THREE.Group();
  redPalaceGroup.name = 'red_palace_sacred_summit';

  // Massive Crimson-Ochre Red Palace Main Sanctuary (`红宫主体 · 西大殿与灵塔殿群`)
  const redMain = buildTibetanBlock(THREE, mats, {
    x: -2.0, yBase: 31.0, z: 3.5, w: 40.0, h: 36.5, d: 28.0,
    batter: 0.088, style: 'red', hasBianma: true, bianmaH: 2.40,
    hasCornerBanners: true, detailLevel: 'hero', windowHoodCols: 6, windowHoodRows: 2,
  });
  // Towering Upper Red Sanctuary Crown (`殊胜三界殿与法王洞顶层`)
  const redCrownCenter = buildTibetanBlock(THREE, mats, {
    x: -2.0, yBase: 67.0, z: 1.0, w: 28.0, h: 9.2, d: 20.5,
    batter: 0.075, style: 'red', hasBianma: true, bianmaH: 1.90,
    hasCornerBanners: true, detailLevel: 'hero', windowHoodCols: 5, windowHoodRows: 1,
  });
  // Red Palace East & West Flanking Stupa Chambers (`东/西灵塔红宫翼殿`)
  const redFlankWest = buildTibetanBlock(THREE, mats, {
    x: -23.0, yBase: 46.0, z: 2.5, w: 16.5, h: 21.0, d: 21.5,
    batter: 0.082, style: 'red', hasBianma: true, bianmaH: 1.85,
    detailLevel: 'major', windowHoodCols: 3, windowHoodRows: 1,
  });
  const redFlankEast = buildTibetanBlock(THREE, mats, {
    x: 19.5, yBase: 46.0, z: 3.0, w: 14.5, h: 19.5, d: 20.0,
    batter: 0.082, style: 'red', hasBianma: true, bianmaH: 1.80,
    detailLevel: 'major', windowHoodCols: 3, windowHoodRows: 1,
  });
  // Red Palace Rear North Pavilion (`红宫北翼佛殿`)
  const redNorth = buildTibetanBlock(THREE, mats, {
    x: -2.0, yBase: 44.0, z: -13.0, w: 32.0, h: 25.0, d: 15.0,
    batter: 0.085, style: 'red', hasBianma: true, bianmaH: 1.90, detailLevel: 'major',
  });

  // Dramatic Ceremonial Yak-Hair Brocade Tapestry (`红宫巨幅织锦经幢垂幔`) with gilded lotus canopy & bottom bar
  const tapestryGroup = new THREE.Group();
  tapestryGroup.position.set(-2.0, 51.0, 16.35);
  // Match the ~5° inward wall batter so the tapestry hugs the Red Palace south wall naturally!
  tapestryGroup.rotation.x = -0.082;
  const tapestrySheet = new THREE.Mesh(new THREE.BoxGeometry(5.6, 22.8, 0.24), mats.tibetanTapestry);
  tapestrySheet.castShadow = true;
  const tapestryCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.85, 0.95), mats.gildedBronze);
  tapestryCanopy.position.set(0, 11.75, 0.26);
  const tapestryValance = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.95, 0.45), mats.xiangbuCanopy);
  tapestryValance.position.set(0, 10.95, 0.24);
  const tapestryWeightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6.0, 8), mats.gildedBronze);
  tapestryWeightBar.rotation.z = Math.PI * 0.5;
  tapestryWeightBar.position.set(0, -11.45, 0.14);
  tapestryGroup.add(tapestrySheet, tapestryCanopy, tapestryValance, tapestryWeightBar);

  redPalaceGroup.add(
    redMain.group,
    redCrownCenter.group,
    redFlankWest.group,
    redFlankEast.group,
    redNorth.group,
    tapestryGroup
  );

  redPalaceGroup.userData.restY = 0;
  root.add(redPalaceGroup);

  // =========================================================================
  // 6. Seven Dazzling Gilded Bronze Tibetan Golden Roofs (`布达拉宫七座金顶群`)
  // =========================================================================
  const goldenRoofsGroup = new THREE.Group();
  goldenRoofsGroup.name = 'seven_gilded_golden_roofs';

  // 1. Supreme Central Golden Roof (`五世达赖灵塔殿重檐大金顶`, highest crown at Y ≈ 85m!)
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: -2.0, yBase: 76.2, z: 1.2,
    w: 14.8, d: 10.6, clerestoryH: 2.9, roofH: 4.5,
    withDharmaWheel: true, doubleTier: true,
  }));

  // 2 & 3. Twin Flanking Red Palace Golden Roofs (`七世、八世、九世灵塔金顶`)
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: -13.2, yBase: 76.2, z: 1.8,
    w: 8.6, d: 7.4, clerestoryH: 2.2, roofH: 3.1,
    withDharmaWheel: false,
  }));
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: 9.2, yBase: 76.2, z: 1.8,
    w: 8.6, d: 7.4, clerestoryH: 2.2, roofH: 3.1,
    withDharmaWheel: false,
  }));

  // 4 & 5. West & East Stupa Wing Golden Roofs (`十三世灵塔殿与殊胜三界殿金顶`)
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: -23.5, yBase: 67.1, z: 2.5,
    w: 10.8, d: 8.4, clerestoryH: 2.4, roofH: 3.4,
    withDharmaWheel: true,
  }));
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: 20.5, yBase: 65.5, z: 2.5,
    w: 11.2, d: 8.6, clerestoryH: 2.3, roofH: 3.3,
    withDharmaWheel: true,
  }));

  // 6. North Summit Sanctuary Golden Roof (`法王洞与北殿金顶`)
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: -2.0, yBase: 69.1, z: -12.5,
    w: 11.5, d: 7.8, clerestoryH: 2.2, roofH: 3.2,
    withDharmaWheel: false,
  }));

  // 7. West White Palace Sutra Hall Golden Roof (`白宫西翼小金顶`)
  goldenRoofsGroup.add(buildTibetanGoldenRoof(THREE, mats, {
    x: -32.0, yBase: 65.1, z: 0.5,
    w: 9.2, d: 7.2, clerestoryH: 2.0, roofH: 2.9,
    withDharmaWheel: false,
  }));

  // Rooftop Prayer Flag Spans cleanly anchored with cypress masts linking high palace terraces
  addPrayerFlagSpan(THREE, goldenRoofsGroup, mats, prayerFlags, [-23, 71.0, 12], [-12, 77.2, 12], 1.6);
  addPrayerFlagSpan(THREE, goldenRoofsGroup, mats, prayerFlags, [12, 77.2, 12], [24, 68.5, 11], 1.6);

  goldenRoofsGroup.userData.restY = 0;
  root.add(goldenRoofsGroup);

  root.userData = {
    foothillWallGroup,
    zigZagStairsGroup,
    whitePalaceEastGroup,
    whitePalaceWestGroup,
    redPalaceGroup,
    goldenRoofsGroup,
    prayerFlags,
    prayerWheels,
    sangBurnerCoords,
  };
  return root;
}
