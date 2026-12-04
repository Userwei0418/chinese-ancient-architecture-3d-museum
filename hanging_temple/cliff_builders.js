/**
 * Hanging Temple of Mount Heng (山西恒山悬空寺 · 北魏太和十五年 491)
 * Museum-Grade Cliffside Timber Architecture Builders
 *
 * Procedurally constructs the legendary "Half-Inserted Flying Beam" cliffside marvel (`半插飞梁为基`):
 *   1. Rock-Socketed Horizontal Cypress Cantilever Beams & Slender Stilt-Pillars (`半插飞梁与立木`)
 *   2. Multi-Story Cliffside Pavilions with Swept Concave Roofs, Glazed Ridge Beasts, 5-Part Dougong,
 *      Exposed Double Rafters, Straight-Mullion Doors & Historic Plaques (`南楼 / 北楼`)
 *   3. Two-Tier High-Altitude Suspended Sky-Bridge (`高空长线栈道与悬空飞桥`) with Carved Balustrades
 *   4. Iconic "Three Teachings in One Hall" Shrine (`三教殿`: 释迦牟尼、老子、孔子合祀)
 *   5. Cliffside Entrance Stone Stairway, Rock-Cut Tunnel Gate & Bell/Drum Pavilions (`入寺石阶与钟鼓楼`)
 */

import { createChineseHipRoofGeometry } from '../forbidden_city/roof_builder.js';

export function addCantileverBeamAndStiltAssembly(THREE, parent, mats, {
  xCenter = 0,
  width = 16,
  yDeck = 32,
  zCliff = -1.5,
  depth = 7.6,
  beamCount = 7,
  stiltIndices = [0, 2, 4, 6],
  stiltBottomY = 12,
  includeDiagonalBraces = true,
} = {}) {
  const dummy = new THREE.Object3D();

  const beamLen = depth + 4.0;
  const beamGeo = new THREE.BoxGeometry(0.34, 0.38, beamLen);
  const socketGeo = new THREE.BoxGeometry(0.64, 0.64, 0.62);
  const wedgeGeo = new THREE.BoxGeometry(0.46, 0.48, 0.24);
  const beamInst = new THREE.InstancedMesh(beamGeo, mats.beamTimber, beamCount);
  const socketInst = new THREE.InstancedMesh(socketGeo, mats.stoneBase, beamCount);
  const wedgeInst = new THREE.InstancedMesh(wedgeGeo, mats.castIron, beamCount);
  beamInst.castShadow = true;
  beamInst.receiveShadow = true;
  socketInst.receiveShadow = true;

  for (const dz of [depth * 0.32, depth * 0.84]) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.30, 0.28), mats.beamTimber);
    tie.position.set(xCenter, yDeck - 0.42, zCliff + dz);
    tie.castShadow = true;
    tie.receiveShadow = true;
    parent.add(tie);
  }

  const deck = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.28, depth + 0.4), mats.darkTimber);
  deck.position.set(xCenter, yDeck - 0.14, zCliff + depth * 0.5);
  deck.castShadow = true;
  deck.receiveShadow = true;
  parent.add(deck);

  // Carved timber fascia trim along front cantilever deck edge (`楼板挑檐封边`)
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(width + 0.72, 0.16, 0.14), mats.lacquerColumn);
  fascia.position.set(xCenter, yDeck - 0.12, zCliff + depth + 0.22);
  fascia.castShadow = true;
  parent.add(fascia);

  const stiltCoords = [];
  for (let i = 0; i < beamCount; i++) {
    const frac = beamCount === 1 ? 0 : (i / (beamCount - 1) - 0.5);
    const bx = xCenter + frac * (width - 0.8);

    dummy.position.set(bx, yDeck - 0.36, zCliff + depth * 0.5 - 1.5);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beamInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(bx, yDeck - 0.36, zCliff + 0.22);
    dummy.updateMatrix();
    socketInst.setMatrixAt(i, dummy.matrix);

    // Forged iron tightening collar & cypress wedge ring right where beam exits the cliff hole
    dummy.position.set(bx, yDeck - 0.36, zCliff + 0.62);
    dummy.updateMatrix();
    wedgeInst.setMatrixAt(i, dummy.matrix);

    if (stiltIndices.includes(i)) {
      stiltCoords.push(bx);
    }
  }

  for (const inst of [beamInst, socketInst, wedgeInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  if (includeDiagonalBraces) {
    const braceLen = Math.hypot(depth * 0.68, 3.6);
    const braceAng = Math.atan2(3.6, depth * 0.68);
    const braceGeo = new THREE.BoxGeometry(0.22, 0.22, braceLen);
    const braceInst = new THREE.InstancedMesh(braceGeo, mats.beamTimber, beamCount);
    braceInst.castShadow = true;
    for (let i = 0; i < beamCount; i++) {
      const frac = beamCount === 1 ? 0 : (i / (beamCount - 1) - 0.5);
      const bx = xCenter + frac * (width - 0.8);
      dummy.position.set(bx, yDeck - 2.1, zCliff + depth * 0.36);
      dummy.rotation.set(braceAng, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      braceInst.setMatrixAt(i, dummy.matrix);
    }
    braceInst.instanceMatrix.needsUpdate = true;
    braceInst.computeBoundingSphere();
    parent.add(braceInst);
  }

  if (stiltCoords.length > 0 && yDeck - stiltBottomY > 1.5) {
    const stiltH = yDeck - 0.42 - stiltBottomY;
    const stiltGeo = new THREE.CylinderGeometry(0.16, 0.21, stiltH, 12);
    const shoeGeo = new THREE.CylinderGeometry(0.32, 0.48, 0.68, 10);
    const capCollarGeo = new THREE.BoxGeometry(0.46, 0.24, 0.46);
    const stiltInst = new THREE.InstancedMesh(stiltGeo, mats.lacquerColumn, stiltCoords.length);
    const shoeInst = new THREE.InstancedMesh(shoeGeo, mats.whiteMarble, stiltCoords.length);
    const capInst = new THREE.InstancedMesh(capCollarGeo, mats.beamTimber, stiltCoords.length);
    stiltInst.castShadow = true;
    stiltInst.receiveShadow = true;
    shoeInst.receiveShadow = true;

    stiltCoords.forEach((sx, idx) => {
      const sz = zCliff + depth * 0.82;
      dummy.position.set(sx, stiltBottomY + stiltH * 0.5, sz);
      dummy.rotation.set(-0.022, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      stiltInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(sx, stiltBottomY + 0.28, sz - stiltH * 0.011);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      shoeInst.setMatrixAt(idx, dummy.matrix);

      // Timber bolster pad (`柱头替木`) wedged under the cantilever beam
      dummy.position.set(sx, yDeck - 0.56, sz + stiltH * 0.011);
      dummy.updateMatrix();
      capInst.setMatrixAt(idx, dummy.matrix);
    });
    for (const inst of [stiltInst, shoeInst, capInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      parent.add(inst);
    }

    if (stiltH > 10 && stiltCoords.length >= 2) {
      const spanW = stiltCoords[stiltCoords.length - 1] - stiltCoords[0];
      const midX = (stiltCoords[0] + stiltCoords[stiltCoords.length - 1]) * 0.5;
      for (const hFrac of [0.36, 0.68]) {
        const tiePole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.10, 0.10, spanW + 0.4, 8),
          mats.beamTimber
        );
        tiePole.rotation.z = Math.PI * 0.5;
        tiePole.position.set(midX, stiltBottomY + stiltH * hFrac, zCliff + depth * 0.82);
        tiePole.castShadow = true;
        parent.add(tiePole);
      }
    }
  }
}

export function addCliffsideBalustrade(THREE, parent, mats, {
  xCenter = 0,
  yDeck = 32,
  zEdge = 6.2,
  length = 16,
  railH = 1.05,
  includeLanterns = true,
  lanternList = null,
} = {}) {
  const dummy = new THREE.Object3D();

  for (const [ry, rh, rt] of [
    [railH * 0.95, 0.11, 0.18],
    [railH * 0.55, 0.08, 0.12],
    [railH * 0.12, 0.18, 0.14],
  ]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(length + 0.16, rh, rt), mats.lacquerColumn);
    bar.position.set(xCenter, yDeck + ry, zEdge);
    parent.add(bar);
  }

  const postCount = Math.max(3, Math.round(length / 2.2) + 1);
  const spindleCount = Math.max(8, Math.round(length * 2.4));

  const postGeo = new THREE.BoxGeometry(0.16, railH + 0.22, 0.16);
  const capGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const spindleGeo = new THREE.BoxGeometry(0.055, railH * 0.78, 0.055);

  const postInst = new THREE.InstancedMesh(postGeo, mats.lacquerColumn, postCount);
  const capInst = new THREE.InstancedMesh(capGeo, mats.dougongOchre, postCount);
  const spindleInst = new THREE.InstancedMesh(spindleGeo, mats.beamTimber, spindleCount);

  for (let i = 0; i < postCount; i++) {
    const frac = postCount === 1 ? 0 : (i / (postCount - 1) - 0.5);
    const px = xCenter + frac * length;
    dummy.position.set(px, yDeck + (railH + 0.22) * 0.5, zEdge);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, yDeck + railH + 0.26, zEdge);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);
  }

  for (let i = 0; i < spindleCount; i++) {
    const frac = (i + 0.5) / spindleCount - 0.5;
    const sx = xCenter + frac * (length - 0.3);
    dummy.position.set(sx, yDeck + railH * 0.52, zEdge);
    dummy.updateMatrix();
    spindleInst.setMatrixAt(i, dummy.matrix);
  }

  for (const inst of [postInst, capInst, spindleInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  if (includeLanterns && length >= 5) {
    const lanternCount = Math.max(2, Math.floor(length / 4.8));
    const lGeo = new THREE.SphereGeometry(0.28, 10, 8);
    lGeo.scale(1.0, 1.28, 1.0);
    const capG = new THREE.CylinderGeometry(0.18, 0.22, 0.09, 8);
    for (let i = 0; i < lanternCount; i++) {
      const frac = lanternCount === 1 ? 0 : (i / (lanternCount - 1) - 0.5);
      const lx = xCenter + frac * (length - 2.4);
      const lg = new THREE.Group();
      lg.position.set(lx, yDeck + 2.85, zEdge + 0.16);
      const body = new THREE.Mesh(lGeo, mats.lanternPaper);
      body.position.y = -0.45;
      const topC = new THREE.Mesh(capG, mats.gildedBronze);
      topC.position.y = -0.10;
      const botC = new THREE.Mesh(capG, mats.gildedBronze);
      botC.position.y = -0.80;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.34, 6), mats.lanternRedSilk);
      tassel.position.y = -1.04;
      lg.add(body, topC, botC, tassel);
      lg.userData.phase = lx * 0.4 + yDeck * 0.2;
      parent.add(lg);
      if (lanternList) lanternList.push(lg);
    }
  }
}

function buildTemplePlaque(THREE, mats, title, { isVertical = false, scale = 1.0 } = {}) {
  const pw = (isVertical ? 1.1 : 2.55) * scale;
  const ph = (isVertical ? 2.1 : 1.08) * scale;
  const pg = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.20, ph + 0.20, 0.16), mats.gildedBronze);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mats.getPlaque(title, { isVertical }));
  face.position.z = 0.09;
  pg.add(frame, face);
  return pg;
}

export function buildCliffsidePavilionStory(THREE, mats, {
  xCenter = 0,
  yBottom = 32,
  zBack = -1.0,
  width = 14,
  depth = 6.4,
  storyH = 4.2,
  roofH = 2.6,
  bays = 4,
  hasRoof = true,
  isTopCrown = false,
  openFrontSanctuary = false,
  hasBalcony = true,
  plaqueTitle = null,
  lanternList = null,
} = {}) {
  const g = new THREE.Group();
  const zFront = zBack + depth;
  const dummy = new THREE.Object3D();

  const deckExtra = hasBalcony ? 1.35 : 0.35;
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.8, 0.26, depth + deckExtra),
    mats.darkTimber
  );
  deck.position.set(xCenter, yBottom + 0.13, zBack + (depth + deckExtra) * 0.5);
  deck.receiveShadow = true;
  g.add(deck);

  if (hasBalcony) {
    addCliffsideBalustrade(THREE, g, mats, {
      xCenter,
      yDeck: yBottom + 0.24,
      zEdge: zFront + deckExtra - 0.12,
      length: width + 0.4,
      railH: 0.96,
      includeLanterns: true,
      lanternList,
    });
  }

  const colCount = bays + 1;
  const colGeo = new THREE.CylinderGeometry(0.18, 0.21, storyH, 10);
  const colBaseGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.22, 10);
  const colInst = new THREE.InstancedMesh(colGeo, mats.lacquerColumn, colCount * 2);
  const baseInst = new THREE.InstancedMesh(colBaseGeo, mats.whiteMarble, colCount);
  colInst.castShadow = true;

  let cIdx = 0;
  for (let i = 0; i < colCount; i++) {
    const frac = i / (colCount - 1) - 0.5;
    const cx = xCenter + frac * (width - 0.5);

    dummy.position.set(cx, yBottom + 0.24 + storyH * 0.5, zFront - 0.22);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    colInst.setMatrixAt(cIdx++, dummy.matrix);

    dummy.position.set(cx, yBottom + 0.34, zFront - 0.22);
    dummy.updateMatrix();
    baseInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(cx, yBottom + 0.24 + storyH * 0.5, zBack + 0.35);
    dummy.updateMatrix();
    colInst.setMatrixAt(cIdx++, dummy.matrix);
  }
  colInst.instanceMatrix.needsUpdate = true;
  baseInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  baseInst.computeBoundingSphere();
  g.add(colInst, baseInst);

  for (const dir of [-1, 1]) {
    const sideW = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, storyH - 0.65, depth - 0.4),
      mats.vermilionWall
    );
    sideW.position.set(xCenter + dir * (width * 0.5 - 0.25), yBottom + 0.24 + (storyH - 0.65) * 0.5, zBack + depth * 0.5);
    sideW.castShadow = true;
    g.add(sideW);
  }
  const backW = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, storyH - 0.3, 0.28), mats.limePlaster);
  backW.position.set(xCenter, yBottom + 0.24 + storyH * 0.5, zBack + 0.28);
  g.add(backW);

  const bayW = (width - 0.5) / bays;
  for (let b = 0; b < bays; b++) {
    const bx = xCenter + ((b + 0.5) / bays - 0.5) * (width - 0.5);
    const isCenterBay = Math.abs(b - (bays - 1) * 0.5) < 0.7;
    if (openFrontSanctuary && isCenterBay) continue;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(bayW - 0.24, storyH - 0.85, 0.20),
      isCenterBay ? mats.latticeDoor : mats.limePlaster
    );
    panel.position.set(bx, yBottom + 0.24 + (storyH - 0.85) * 0.5, zFront - 0.58);
    g.add(panel);
  }

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.72, 0.36), mats.hexiFrieze);
  frieze.position.set(xCenter, yBottom + 0.24 + storyH - 0.38, zFront - 0.16);
  const capBeam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.18, 0.50), mats.beamTimber);
  capBeam.position.set(xCenter, yBottom + 0.24 + storyH + 0.04, zFront - 0.14);
  g.add(frieze, capBeam);

  // 5-Part Sculpted Dougong Bracket Clusters + Exposed Rafters along Front Eave
  const dY = yBottom + 0.24 + storyH + 0.12;
  const clusterCount = bays * 2 + 1;
  const dCapGeo = new THREE.BoxGeometry(0.32, 0.22, 0.36);
  const dArmGeo = new THREE.BoxGeometry(0.88, 0.20, 0.30);
  const dAngGeo = new THREE.BoxGeometry(0.24, 0.20, 1.15);
  const dTipGeo = new THREE.BoxGeometry(0.30, 0.18, 0.32);

  const dCapInst = new THREE.InstancedMesh(dCapGeo, mats.beamTimber, clusterCount);
  const dArmInst = new THREE.InstancedMesh(dArmGeo, mats.dougongBlueGreen, clusterCount);
  const dAngInst = new THREE.InstancedMesh(dAngGeo, mats.beamTimber, clusterCount);
  const dTipInst = new THREE.InstancedMesh(dTipGeo, mats.dougongOchre, clusterCount);

  for (let i = 0; i < clusterCount; i++) {
    const frac = i / (clusterCount - 1) - 0.5;
    const dx = xCenter + frac * (width - 0.4);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(dx, dY + 0.12, zFront - 0.12);
    dummy.updateMatrix();
    dCapInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(dx, dY + 0.30, zFront + 0.06);
    dummy.updateMatrix();
    dArmInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(dx, dY + 0.46, zFront + 0.38);
    dummy.rotation.set(-0.18, 0, 0);
    dummy.updateMatrix();
    dAngInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(dx, dY + 0.56, zFront + 0.88);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    dTipInst.setMatrixAt(i, dummy.matrix);
  }
  for (const inst of [dCapInst, dArmInst, dAngInst, dTipInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    g.add(inst);
  }

  const rafterCount = Math.max(12, Math.round(width * 2.2));
  const rGeo = new THREE.BoxGeometry(0.11, 0.14, 1.95);
  const rInst = new THREE.InstancedMesh(rGeo, mats.rafterWood, rafterCount);
  for (let i = 0; i < rafterCount; i++) {
    const frac = i / (rafterCount - 1) - 0.5;
    dummy.position.set(xCenter + frac * (width + 1.2), dY + 0.72, zFront + 0.65);
    dummy.rotation.set(-0.08, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rInst.setMatrixAt(i, dummy.matrix);
  }
  rInst.instanceMatrix.needsUpdate = true;
  rInst.computeBoundingSphere();
  g.add(rInst);

  if (plaqueTitle && mats.getPlaque) {
    const pg = buildTemplePlaque(THREE, mats, plaqueTitle, { scale: 0.92 });
    pg.position.set(xCenter, dY - 0.08, zFront + 0.62);
    pg.rotation.x = 0.14;
    g.add(pg);
  }

  if (hasRoof) {
    const roofY = dY + 0.76;
    const roofBaseW = width + 2.8;
    const roofBaseD = depth + 2.8;
    const ridgeW = Math.max(1.2, width * (isTopCrown ? 0.66 : 0.78));

    const roofGeo = createChineseHipRoofGeometry(THREE, {
      baseW: roofBaseW,
      baseD: roofBaseD,
      ridgeW,
      height: roofH,
      eaveFlare: isTopCrown ? 1.05 : 0.78,
      cornerLift: isTopCrown ? 0.95 : 0.68,
      sag: 0.26,
      segU: 12,
      segV: 7,
    });
    const roofMesh = new THREE.Mesh(roofGeo, mats.goldTile);
    roofMesh.position.set(xCenter, roofY, zBack + depth * 0.5 + 0.35);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    g.add(roofMesh);

    // Dark recessed timber roof soffit (`挑檐板底`) so canyon-floor uplooking views show crisp architectural shadow depth
    const soffit = new THREE.Mesh(
      new THREE.BoxGeometry(width + 1.8, 0.12, depth + 1.8),
      mats.darkTimber
    );
    soffit.position.set(xCenter, roofY - 0.04, zBack + depth * 0.5 + 0.35);
    soffit.receiveShadow = true;
    g.add(soffit);

    if (isTopCrown) {
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(ridgeW + 0.35, 0.38, 0.32), mats.goldRidge);
      ridge.position.set(xCenter, roofY + roofH + 0.16, zBack + depth * 0.5 + 0.35);
      ridge.castShadow = true;
      g.add(ridge);

      // Central lotus ridge jewel finial (`脊刹宝珠`)
      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), mats.gildedBronze);
      jewel.scale.set(0.85, 1.35, 0.85);
      jewel.position.set(xCenter, roofY + roofH + 0.52, zBack + depth * 0.5 + 0.35);
      g.add(jewel);

      for (const dir of [-1, 1]) {
        const chiwen = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.84, 7), mats.goldRidge);
        chiwen.position.set(xCenter + dir * (ridgeW * 0.5 + 0.06), roofY + roofH + 0.48, zBack + depth * 0.5 + 0.35);
        chiwen.rotation.z = -dir * 0.18;
        chiwen.castShadow = true;
        g.add(chiwen);

        // Hanging bronze corner wind-bell (`飞檐风铎`) suspended beneath upturned front corners
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 7), mats.gildedBronze);
        bell.position.set(
          xCenter + dir * (roofBaseW * 0.5 + 0.45),
          roofY + 0.45,
          zBack + depth * 0.5 + 0.35 + roofBaseD * 0.5 + 0.45
        );
        g.add(bell);
      }

      const bGeo = new THREE.CylinderGeometry(0.09, 0.13, 0.34, 6);
      const bInst = new THREE.InstancedMesh(bGeo, mats.glazeAmber, 8);
      let bi = 0;
      for (const sx of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const t = 0.08 + k * 0.14;
          const bx = xCenter + sx * (roofBaseW * 0.5 + 0.55 - (roofBaseW * 0.5 - ridgeW * 0.5) * t);
          const bz = zBack + depth * 0.5 + 0.35 + (roofBaseD * 0.5 + 0.55) * (1 - t);
          const by = roofY + roofH * Math.pow(t, 1.5) + (1 - t) * (1 - t) * 0.95 + 0.24;
          dummy.position.set(bx, by, bz);
          dummy.rotation.set(0, sx > 0 ? Math.PI * 0.25 : -Math.PI * 0.25, 0);
          dummy.scale.setScalar(1 - k * 0.08);
          dummy.updateMatrix();
          bInst.setMatrixAt(bi++, dummy.matrix);
        }
      }
      bInst.instanceMatrix.needsUpdate = true;
      bInst.computeBoundingSphere();
      g.add(bInst);
    }
  }

  return { group: g, topY: dY + 0.76 + (hasRoof ? roofH : 0) };
}

export function buildThreeTeachingsShrine(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'three_teachings_shrine_buddha_laozi_confucius';

  // Two-tier carved lacquer & gilt shrine altar (`须弥佛坛`)
  const altar = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.92, 2.35), mats.lacquerColumn);
  altar.position.y = 0.46;
  altar.receiveShadow = true;
  const altarTrim = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.14, 2.52), mats.gildedBronze);
  altarTrim.position.y = 0.96;
  g.add(altar, altarTrim);

  const buildSage = (x, { hasHalo = false, hatType = 'buddha' }) => {
    const sg = new THREE.Group();
    // Double lotus-petal pedestal (`莲花宝座`)
    const pedBot = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.06, 0.30, 14), mats.gildedBronze);
    pedBot.position.y = 1.18;
    const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.80, 0.32, 14), mats.gildedBronze);
    pedTop.position.y = 1.48;
    const lap = new THREE.Mesh(new THREE.SphereGeometry(0.88, 14, 10), mats.gildedBronze);
    lap.scale.set(1.18, 0.56, 0.92);
    lap.position.y = 1.84;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.64, 1.28, 14), mats.gildedBronze);
    torso.position.y = 2.58;
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8), mats.gildedBronze);
    shoulders.scale.set(1.22, 0.48, 0.75);
    shoulders.position.y = 3.08;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), mats.gildedBronze);
    head.position.y = 3.52;
    sg.add(pedBot, pedTop, lap, torso, shoulders, head);

    if (hatType === 'buddha') {
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), mats.castIron);
      top.position.y = 3.88;
      sg.add(top);
    } else if (hatType === 'laozi') {
      const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.36, 10), mats.gildedBronze);
      bun.position.y = 3.96;
      sg.add(bun);
    } else {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.10, 0.50), mats.gildedBronze);
      cap.position.y = 3.90;
      sg.add(cap);
    }

    if (hasHalo) {
      // Double-ring openwork gilt mandorla (`背光`) behind Sakyamuni Buddha
      const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 8, 28), mats.gildedBronze);
      haloOuter.scale.set(0.92, 1.28, 1);
      haloOuter.position.set(0, 2.95, -0.58);
      const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.07, 8, 22), mats.gildedBronze);
      haloInner.position.set(0, 3.52, -0.46);
      sg.add(haloOuter, haloInner);
    }
    sg.position.x = x;
    g.add(sg);
  };

  buildSage(0.0, { hasHalo: true, hatType: 'buddha' });
  buildSage(-2.65, { hasHalo: false, hatType: 'laozi' });
  buildSage(2.65, { hasHalo: false, hatType: 'confucius' });

  // Carved offering table, bronze tripod censer (`鎏金三足香炉`) & flanking brass shrine candlesticks
  const table = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 0.88), mats.beamTimber);
  table.position.set(0, 0.425, 1.85);
  const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.46, 12), mats.gildedBronze);
  censer.position.set(0, 1.08, 1.85);
  const censerRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 6, 14), mats.gildedBronze);
  censerRim.rotation.x = Math.PI * 0.5;
  censerRim.position.set(0, 1.31, 1.85);
  g.add(table, censer, censerRim);

  for (const cx of [-1.45, 1.45]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.52, 8), mats.gildedBronze);
    stand.position.set(cx, 1.11, 1.85);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 8), mats.lanternRedSilk);
    candle.position.set(cx, 1.48, 1.85);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), mats.lanternPaper);
    flame.scale.set(0.7, 1.4, 0.7);
    flame.position.set(cx, 1.67, 1.85);
    g.add(stand, candle, flame);
  }

  return g;
}

export function buildHangingTempleArchitecture(THREE, mats) {
  const root = new THREE.Group();
  root.name = 'hanging_temple_491_architecture';
  const lanterns = [];

  // 1. Cantilevered Rock-Socket Beams & Slender Stilt-Pillars (`半插飞梁与立木`)
  const beamsAndStiltsGroup = new THREE.Group();
  beamsAndStiltsGroup.name = 'cantilever_beams_and_stilts';

  addCantileverBeamAndStiltAssembly(THREE, beamsAndStiltsGroup, mats, {
    xCenter: -19,
    width: 17.5,
    yDeck: 33.0,
    zCliff: -1.2,
    depth: 8.4,
    beamCount: 9,
    stiltIndices: [0, 2, 4, 6, 8],
    stiltBottomY: 11.0,
  });

  addCantileverBeamAndStiltAssembly(THREE, beamsAndStiltsGroup, mats, {
    xCenter: 0,
    width: 21.0,
    yDeck: 36.2,
    zCliff: -1.2,
    depth: 5.4,
    beamCount: 9,
    stiltIndices: [1, 3, 5, 7],
    stiltBottomY: 9.5,
  });

  addCantileverBeamAndStiltAssembly(THREE, beamsAndStiltsGroup, mats, {
    xCenter: 19.5,
    width: 18.0,
    yDeck: 34.5,
    zCliff: -1.2,
    depth: 8.6,
    beamCount: 9,
    stiltIndices: [0, 2, 4, 6, 8],
    stiltBottomY: 10.5,
  });

  addCantileverBeamAndStiltAssembly(THREE, beamsAndStiltsGroup, mats, {
    xCenter: -34.5,
    width: 15.0,
    yDeck: 23.5,
    zCliff: -0.5,
    depth: 7.4,
    beamCount: 7,
    stiltIndices: [0, 3, 6],
    stiltBottomY: 9.0,
  });

  beamsAndStiltsGroup.userData.restY = 0;
  root.add(beamsAndStiltsGroup);

  // 2. Cliffside Entrance Stairs, Stone Archway, Mountain Gate & Bell/Drum Pavilions
  const entranceGroup = new THREE.Group();
  entranceGroup.name = 'cliffside_entrance_and_bell_drum';

  const stairFlights = [
    { x1: -50, y1: 1.5, z1: 14.0, x2: -42, y2: 12.5, z2: 7.5, steps: 26 },
    { x1: -42, y1: 12.5, z1: 7.5, x2: -36, y2: 23.5, z2: 5.2, steps: 24 },
  ];
  for (const fl of stairFlights) {
    const postPoints = [];
    for (let s = 0; s <= fl.steps; s++) {
      const t = s / fl.steps;
      const sx = fl.x1 + (fl.x2 - fl.x1) * t;
      const sy = fl.y1 + (fl.y2 - fl.y1) * t;
      const sz = fl.z1 + (fl.z2 - fl.z1) * t;
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 2.2), mats.whiteMarble);
      step.position.set(sx, sy, sz);
      step.castShadow = true;
      step.receiveShadow = true;
      entranceGroup.add(step);

      if (s % 4 === 0) {
        const pierH = Math.max(1.5, sy - 0.5);
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, pierH, 1.8), mats.stoneBase);
        pier.position.set(sx, pierH * 0.5, sz - 0.1);
        pier.castShadow = true;
        pier.receiveShadow = true;
        entranceGroup.add(pier);
      }
      if (s % 3 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.22, 0.24), mats.marbleRelief);
        post.position.set(sx, sy + 0.76, sz + 0.98);
        post.castShadow = true;
        entranceGroup.add(post);
        postPoints.push(new THREE.Vector3(sx, sy + 1.18, sz + 0.98));
      }
    }
    // Forged iron cliffside safety chain (`铁链护栏`) linking stone posts along the dizzying stair ascent!
    if (postPoints.length >= 2) {
      const chainCurve = new THREE.CatmullRomCurve3(postPoints);
      const chainGeo = new THREE.TubeGeometry(chainCurve, 28, 0.045, 6, false);
      const chainMesh = new THREE.Mesh(chainGeo, mats.castIron);
      entranceGroup.add(chainMesh);
    }
  }

  const archWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.4, 1.4), mats.whiteMarble);
  archWall.position.set(-41.5, 25.7, 5.0);
  const archRoofGeo = createChineseHipRoofGeometry(THREE, {
    baseW: 5.8,
    baseD: 2.8,
    ridgeW: 3.4,
    height: 1.65,
    eaveFlare: 0.45,
    cornerLift: 0.45,
    sag: 0.24,
    segU: 8,
    segV: 5,
  });
  const archRoof = new THREE.Mesh(archRoofGeo, mats.goldTile);
  archRoof.position.set(-41.5, 27.9, 5.0);
  const entrancePlaque = buildTemplePlaque(THREE, mats, '悬空寺', { scale: 0.95 });
  entrancePlaque.position.set(-41.5, 27.1, 5.82);
  entranceGroup.add(archWall, archRoof, entrancePlaque);

  const bellTower = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: -34.5,
    yBottom: 23.5,
    zBack: -0.5,
    width: 11.2,
    depth: 5.6,
    storyH: 4.1,
    roofH: 2.5,
    bays: 3,
    hasRoof: true,
    isTopCrown: true,
    hasBalcony: true,
    plaqueTitle: '钟鼓楼',
    lanternList: lanterns,
  });
  entranceGroup.add(bellTower.group);

  for (let s = 0; s < 14; s++) {
    const t = s / 13;
    const gx = -29.0 + t * 4.5;
    const gy = 24.0 + t * 9.0;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 3.2), mats.darkTimber);
    step.position.set(gx, gy, 3.4);
    entranceGroup.add(step);
  }
  const stairRail = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.95, 0.16), mats.lacquerColumn);
  stairRail.position.set(-26.8, 29.2, 4.95);
  stairRail.rotation.z = 1.06;
  entranceGroup.add(stairRail);

  entranceGroup.userData.restY = 0;
  root.add(entranceGroup);

  // 3. South Three-Story Cliff Pavilion (`南楼: 三官殿 / 纯阳宫 / 雷音殿`)
  const southPavilionGroup = new THREE.Group();
  southPavilionGroup.name = 'south_three_story_pavilion';

  const s1 = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: -19.0,
    yBottom: 33.0,
    zBack: -1.2,
    width: 16.5,
    depth: 6.4,
    storyH: 4.5,
    roofH: 2.2,
    bays: 5,
    hasRoof: true,
    isTopCrown: false,
    hasBalcony: true,
    plaqueTitle: '三官殿',
    lanternList: lanterns,
  });
  const s2 = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: -19.0,
    yBottom: 39.2,
    zBack: -1.2,
    width: 15.2,
    depth: 6.0,
    storyH: 4.3,
    roofH: 2.1,
    bays: 5,
    hasRoof: true,
    isTopCrown: false,
    hasBalcony: true,
    plaqueTitle: '纯阳宫',
    lanternList: lanterns,
  });
  const s3 = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: -19.0,
    yBottom: 45.2,
    zBack: -1.2,
    width: 13.8,
    depth: 5.6,
    storyH: 4.2,
    roofH: 3.4,
    bays: 3,
    hasRoof: true,
    isTopCrown: true,
    hasBalcony: true,
    plaqueTitle: '雷音殿',
    lanternList: lanterns,
  });
  southPavilionGroup.add(s1.group, s2.group, s3.group);
  southPavilionGroup.userData.restY = 0;
  root.add(southPavilionGroup);

  // 4. Two-Tier High-Altitude Suspended Sky-Bridge (`高空长线栈道与悬空飞桥`)
  const skyBridgeGroup = new THREE.Group();
  skyBridgeGroup.name = 'suspended_cliff_sky_bridge';

  const lowerWalk = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: 0,
    yBottom: 36.2,
    zBack: -1.2,
    width: 20.6,
    depth: 3.6,
    storyH: 3.5,
    roofH: 1.7,
    bays: 6,
    hasRoof: true,
    isTopCrown: false,
    openFrontSanctuary: true,
    hasBalcony: true,
    lanternList: lanterns,
  });
  skyBridgeGroup.add(lowerWalk.group);

  addCantileverBeamAndStiltAssembly(THREE, skyBridgeGroup, mats, {
    xCenter: 0,
    width: 21.5,
    yDeck: 42.4,
    zCliff: -1.2,
    depth: 4.0,
    beamCount: 9,
    stiltIndices: [],
    includeDiagonalBraces: true,
  });
  addCliffsideBalustrade(THREE, skyBridgeGroup, mats, {
    xCenter: 0,
    yDeck: 42.4,
    zEdge: 2.75,
    length: 21.2,
    railH: 1.05,
    includeLanterns: true,
    lanternList: lanterns,
  });

  const midKiosk = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: 0,
    yBottom: 42.4,
    zBack: -1.2,
    width: 6.4,
    depth: 3.8,
    storyH: 3.8,
    roofH: 2.4,
    bays: 2,
    hasRoof: true,
    isTopCrown: true,
    openFrontSanctuary: true,
    hasBalcony: false,
    plaqueTitle: '悬空栈道',
    lanternList: lanterns,
  });
  skyBridgeGroup.add(midKiosk.group);

  skyBridgeGroup.userData.restY = 0;
  root.add(skyBridgeGroup);

  // 5. North Three-Story Pavilion & Three Teachings Hall (`北楼: 五佛殿 / 观音殿 / 三教殿`)
  const northPavilionGroup = new THREE.Group();
  northPavilionGroup.name = 'north_three_story_pavilion';

  const n1 = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: 19.5,
    yBottom: 34.5,
    zBack: -1.2,
    width: 17.0,
    depth: 6.6,
    storyH: 4.5,
    roofH: 2.2,
    bays: 5,
    hasRoof: true,
    isTopCrown: false,
    hasBalcony: true,
    plaqueTitle: '五佛殿',
    lanternList: lanterns,
  });
  const n2 = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: 19.5,
    yBottom: 40.8,
    zBack: -1.2,
    width: 15.6,
    depth: 6.2,
    storyH: 4.4,
    roofH: 2.1,
    bays: 5,
    hasRoof: true,
    isTopCrown: false,
    hasBalcony: true,
    plaqueTitle: '观音殿',
    lanternList: lanterns,
  });
  const n3 = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: 19.5,
    yBottom: 47.0,
    zBack: -1.2,
    width: 14.4,
    depth: 5.8,
    storyH: 4.6,
    roofH: 3.6,
    bays: 3,
    hasRoof: true,
    isTopCrown: true,
    openFrontSanctuary: true,
    hasBalcony: true,
    plaqueTitle: '三教殿',
    lanternList: lanterns,
  });

  const threeTeachings = buildThreeTeachingsShrine(THREE, mats);
  threeTeachings.position.set(19.5, 47.25, 1.0);
  northPavilionGroup.add(n1.group, n2.group, n3.group, threeTeachings);

  addCantileverBeamAndStiltAssembly(THREE, northPavilionGroup, mats, {
    xCenter: 32.5,
    width: 6.8,
    yDeck: 41.0,
    zCliff: -0.8,
    depth: 5.0,
    beamCount: 4,
    stiltIndices: [0, 3],
    stiltBottomY: 22.0,
  });
  const northKiosk = buildCliffsidePavilionStory(THREE, mats, {
    xCenter: 32.5,
    yBottom: 41.0,
    zBack: -0.8,
    width: 6.2,
    depth: 4.4,
    storyH: 3.6,
    roofH: 2.4,
    bays: 2,
    hasRoof: true,
    isTopCrown: true,
    hasBalcony: true,
    lanternList: lanterns,
  });
  northPavilionGroup.add(northKiosk.group);

  northPavilionGroup.userData.restY = 0;
  root.add(northPavilionGroup);

  // 6. Iconic Crimson Cliffside Calligraphy Inscriptions (`壮观` & `公输天巧`)
  const carvingsGroup = new THREE.Group();
  carvingsGroup.name = 'cliff_inscriptions_libai_xuxiake';

  const zhuangguan = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 3.6),
    mats.getCliffCarving('壮观', { isVertical: false })
  );
  zhuangguan.position.set(-22.0, 21.5, 1.35);
  carvingsGroup.add(zhuangguan);

  const gongshu = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 6.6),
    mats.getCliffCarving('公输天巧', { isVertical: true })
  );
  gongshu.position.set(36.5, 53.5, 1.25);
  carvingsGroup.add(gongshu);

  carvingsGroup.userData.restY = 0;
  root.add(carvingsGroup);

  root.userData = {
    beamsAndStiltsGroup,
    entranceGroup,
    southPavilionGroup,
    skyBridgeGroup,
    northPavilionGroup,
    carvingsGroup,
    lanterns,
  };
  return root;
}
