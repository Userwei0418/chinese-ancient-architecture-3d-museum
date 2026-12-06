/**
 * Qufu Temple of Confucius (`山东曲阜 · 孔庙大成殿与杏坛`)
 * High-Craft Sculptural Procedural Geometry & Imperial Architecture Library (Refined Museum Edition)
 */

import {
  createTaperedLimbGeometry,
  createSharedBlossomTree,
  createSharedAncientCypress,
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
  if (!matrices || matrices.length === 0) return null;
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

// ============================================================================
// 1. SIGNATURE HIGH-RELIEF COILED-DRAGON STONE COLUMN (`十根高浮雕深镂空盘龙石柱`)
// ============================================================================

export function createDragonStoneColumn(
  THREE,
  materials,
  { height = 6.25, radius = 0.42, coilDir = 1, seed = 0 } = {}
) {
  const g = new THREE.Group();
  g.name = 'dragon_stone_column_refined';

  const shaftMat = materials.dragonColumnStone;
  const scaleMat = materials.dragonSculptStone;
  const trimMat = materials.dragonCarvedTrim;
  const pearlMat = materials.dragonPearlStone;
  const marbleMat = materials.whiteMarble;

  // 1. Stepped Sumeru Square Pedestal (`方须弥柱基`)
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(radius * 3.35, 0.16, radius * 3.35), marbleMat);
  p1.position.y = 0.08;
  g.add(p1);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.95, 0.14, radius * 2.95), trimMat);
  p2.position.y = 0.23;
  g.add(p2);

  // 2. Sculpted 16-Petal Inverted-Lotus Drum Plinth (`覆莲八角柱础`)
  const plinthPts = [
    new THREE.Vector2(radius * 1.48, 0.30),
    new THREE.Vector2(radius * 1.44, 0.42),
    new THREE.Vector2(radius * 1.32, 0.56),
    new THREE.Vector2(radius * 1.15, 0.68),
    new THREE.Vector2(radius * 1.04, 0.76),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(plinthPts, 16), trimMat));

  // 16 Individual 3D Sculpted Lotus Petals hugging the plinth (`立体仰覆莲瓣`)
  const petalGeo = new THREE.SphereGeometry(0.115, 6, 5);
  petalGeo.scale(0.85, 1.35, 0.48);
  const petalMats = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * (radius * 1.34), 0.50, Math.sin(a) * (radius * 1.34));
    dummy.rotation.set(0.32, -a + Math.PI * 0.5, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    petalMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, petalGeo, trimMat, petalMats);

  // 3. Monolithic Octagonal Carved Limestone Shaft (`八棱嘉祥青白整石柱身`)
  const shaftStart = 0.74;
  const shaftH = height - 1.06;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.95, radius * 1.02, shaftH, 8, 8),
    shaftMat
  );
  shaft.position.y = shaftStart + shaftH * 0.5;
  g.add(shaft);

  // Sculpted Sea-Wave Collar around column base (`柱脚海水江崖立体浪峰`)
  const waveGeo = new THREE.ConeGeometry(0.12, 0.36, 5);
  const waveMats = [];
  for (let w = 0; w < 12; w++) {
    const a = (w / 12) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * (radius * 1.05), shaftStart + 0.18 + (w % 2) * 0.08, Math.sin(a) * (radius * 1.05));
    dummy.rotation.set(0.18, -a, 0);
    dummy.scale.set(1.0, 0.85 + (w % 3) * 0.22, 0.65);
    dummy.updateMatrix();
    waveMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, waveGeo, trimMat, waveMats);

  // 4. Sculpted High-Relief Deep-Undercut Coiled Dragons (`深浮雕二龙戏珠`)
  const spineGeo = new THREE.ConeGeometry(0.048, 0.145, 4);
  const spineMats = [];
  const clawGeo = new THREE.ConeGeometry(0.022, 0.13, 5);
  const clawMats = [];

  const buildCoiledDragon = (y0, y1, turns, phaseOffset, headAtTop) => {
    const pts = [];
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = y0 + (y1 - y0) * t;
      const ang = phaseOffset + coilDir * t * Math.PI * 2 * turns;
      // Dramatic deep-undercut sculptural wave (`透雕深浮雕感`)
      const rOut = radius * (1.17 + Math.sin(t * Math.PI * 7) * 0.055);
      pts.push(new THREE.Vector3(Math.cos(ang) * rOut, y, Math.sin(ang) * rOut));
    }
    const dragonCurve = new THREE.CatmullRomCurve3(pts);

    // Muscular scaly tapered dragon body (`盘龙鳞身`)
    const bodyGeo = createTaperedLimbGeometry(
      THREE,
      pts,
      headAtTop ? 0.052 : 0.142,
      headAtTop ? 0.142 : 0.052,
      44,
      10
    );
    g.add(new THREE.Mesh(bodyGeo, scaleMat));

    // Row of sculpted 3D dorsal spine fins marching along the dragon's back (`龙背脊鳍`)
    for (let s = 2; s < steps - 1; s++) {
      const p = pts[s];
      const out = new THREE.Vector3(p.x, 0, p.z).normalize();
      dummy.position.set(p.x + out.x * 0.115, p.y + 0.03, p.z + out.z * 0.115);
      dummy.rotation.set(0.55, Math.atan2(out.x, out.z), 0);
      dummy.scale.setScalar(0.82 + Math.sin((s / steps) * Math.PI) * 0.42);
      dummy.updateMatrix();
      spineMats.push(dummy.matrix.clone());
    }

    // Two Muscular Dragon Legs with 5-Toed Claws gripping the shaft (`盘龙四爪`)
    for (const legT of [0.32, 0.74]) {
      const lp = dragonCurve.getPoint(legT);
      const out = new THREE.Vector3(lp.x, 0, lp.z).normalize();
      const tang = dragonCurve.getTangent(legT);
      const elbow = lp.clone().addScaledVector(out, 0.14).addScaledVector(tang, headAtTop ? 0.12 : -0.12);
      elbow.y += headAtTop ? 0.12 : -0.12;
      const paw = lp.clone().addScaledVector(out, 0.05).addScaledVector(tang, headAtTop ? 0.24 : -0.24);
      paw.y += headAtTop ? 0.22 : -0.22;

      const legGeo = createTaperedLimbGeometry(THREE, [lp, elbow, paw], 0.056, 0.038, 6, 6);
      g.add(new THREE.Mesh(legGeo, trimMat));

      // 4 Splayed Carved Dragon Claws (`龙爪`)
      for (let c = -1.5; c <= 1.5; c += 1.0) {
        dummy.position.copy(paw);
        dummy.position.x += out.x * 0.03 + c * 0.025;
        dummy.position.z += out.z * 0.03;
        dummy.rotation.set(0.85, Math.atan2(out.x, out.z) + c * 0.28, 0);
        dummy.scale.setScalar(1.0);
        dummy.updateMatrix();
        clawMats.push(dummy.matrix.clone());
      }
    }

    // Intricate Multi-Part Sculpted Roaring Dragon Head (`立体雕刻龙头`)
    const headPos = headAtTop ? pts[pts.length - 1] : pts[0];
    const headTang = dragonCurve.getTangent(headAtTop ? 0.98 : 0.02);
    if (!headAtTop) headTang.negate();

    const headGrp = new THREE.Group();
    headGrp.position.copy(headPos);
    headGrp.lookAt(headPos.clone().add(headTang));

    // Cranium & furrowed brow ridge
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.148, 10, 8), trimMat);
    cranium.scale.set(0.96, 0.86, 1.30);
    headGrp.add(cranium);

    // Upper roaring snout & flared nostrils
    const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.22), trimMat);
    upperJaw.position.set(0, 0.03, 0.15);
    headGrp.add(upperJaw);

    // Open lower jaw (`张口吐珠`)
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.06, 0.19), trimMat);
    lowerJaw.position.set(0, -0.075, 0.13);
    lowerJaw.rotation.x = 0.28;
    headGrp.add(lowerJaw);

    // Fangs, bulging eyes, swept forked antlers (`鹿角`) & curving dragon whiskers (`龙须`)
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), pearlMat);
      eye.position.set(side * 0.095, 0.065, 0.06);
      headGrp.add(eye);

      const antlerPts = [
        new THREE.Vector3(side * 0.07, 0.09, -0.04),
        new THREE.Vector3(side * 0.13, 0.21, -0.14),
        new THREE.Vector3(side * 0.16, 0.30, -0.26),
      ];
      headGrp.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, antlerPts, 0.028, 0.008, 6, 5), trimMat));

      const whiskerPts = [
        new THREE.Vector3(side * 0.075, 0.01, 0.20),
        new THREE.Vector3(side * 0.18, -0.02, 0.24),
        new THREE.Vector3(side * 0.24, 0.06, 0.12),
      ];
      headGrp.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, whiskerPts, 0.016, 0.006, 6, 5), trimMat));

      const mane = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 5), trimMat);
      mane.position.set(side * 0.12, 0.02, -0.08);
      mane.rotation.set(-0.75, 0, -side * 0.45);
      headGrp.add(mane);
    }
    g.add(headGrp);
  };

  const midY = shaftStart + shaftH * 0.54;
  const southAngle = Math.PI * 0.5;
  buildCoiledDragon(shaftStart + 0.34, midY - 0.28, 1.32, southAngle - coilDir * 1.32 * Math.PI * 2 + coilDir * 0.26, true);
  buildCoiledDragon(shaftStart + shaftH - 0.30, midY + 0.30, 1.22, southAngle - coilDir * 1.22 * Math.PI * 2 - coilDir * 0.24, false);

  emitInstanced(THREE, g, spineGeo, trimMat, spineMats);
  emitInstanced(THREE, g, clawGeo, trimMat, clawMats);

  // 5. Sculpted Flaming Pearl (`火焰宝珠`) + Multi-Tongued Stone Flames + Carved Cloud Scrolls
  const pearlX = Math.cos(southAngle) * (radius * 1.22);
  const pearlZ = Math.sin(southAngle) * (radius * 1.22);
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.128, 14, 12), pearlMat);
  pearl.position.set(pearlX, midY, pearlZ);
  g.add(pearl);

  for (let f = 0; f < 6; f++) {
    const fa = (f / 6) * Math.PI * 2;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 5), trimMat);
    flame.position.set(pearlX + Math.cos(fa) * 0.14, midY + Math.sin(fa) * 0.14 + 0.04, pearlZ - 0.02);
    flame.rotation.z = fa - Math.PI * 0.5;
    g.add(flame);
  }

  // Carved Ruyi Cloud Tufts (`如意祥云浮雕`) hugging the column between coils
  const cloudGeo = new THREE.TorusGeometry(0.13, 0.044, 6, 10, Math.PI * 1.48);
  const cloudMats = [];
  for (let c = 0; c < 18; c++) {
    const cy = shaftStart + 0.42 + (c / 17) * (shaftH - 0.85);
    const ca = c * 1.55 + seed * 1.3;
    dummy.position.set(Math.cos(ca) * (radius * 1.07), cy, Math.sin(ca) * (radius * 1.07));
    dummy.rotation.set(0.32 * Math.sin(c), -ca + Math.PI * 0.5, (c % 2 ? 0.45 : -0.45));
    dummy.scale.setScalar(0.76 + (c % 3) * 0.16);
    dummy.updateMatrix();
    cloudMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, cloudGeo, trimMat, cloudMats);

  // 6. Sculpted Lotus Stone Capital & Moulded Abacus (`莲花石柱头`)
  const capNeck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.22, radius * 1.0, 0.20, 8), trimMat);
  capNeck.position.y = height - 0.24;
  g.add(capNeck);
  const capAbacus = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.55, 0.16, radius * 2.55), trimMat);
  capAbacus.position.y = height - 0.08;
  g.add(capAbacus);

  return setShadowFlags(g);
}

export function createIncisedStoneColumn(THREE, materials, { height = 6.25, radius = 0.37 } = {}) {
  const g = new THREE.Group();
  const sq = new THREE.Mesh(new THREE.BoxGeometry(radius * 3.0, 0.22, radius * 3.0), materials.whiteMarble);
  sq.position.y = 0.11;
  g.add(sq);

  const drumPts = [
    new THREE.Vector2(radius * 1.38, 0.22),
    new THREE.Vector2(radius * 1.30, 0.42),
    new THREE.Vector2(radius * 1.06, 0.58),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(drumPts, 12), materials.dragonCarvedTrim));

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.94, radius * 1.0, height - 0.82, 8),
    materials.dragonColumnStone
  );
  shaft.position.y = 0.58 + (height - 0.82) * 0.5;
  g.add(shaft);

  const capRing = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.15, radius * 0.96, 0.16, 8), materials.dragonCarvedTrim);
  capRing.position.y = height - 0.20;
  g.add(capRing);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.40, 0.14, radius * 2.40), materials.dragonCarvedTrim);
  cap.position.y = height - 0.07;
  g.add(cap);

  return setShadowFlags(g);
}

// ============================================================================
// 2. REFINED WHITE MARBLE `须弥座` TERRACE, CARVED `望柱华板` & SCULPTED `螭首`
// ============================================================================

export function createSumeruTerrace(
  THREE,
  materials,
  {
    width = 36,
    depth = 26,
    height = 1.55,
    balustrade = true,
    chishouSpouts = true,
    stairGaps = [],
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'sumeru_marble_terrace_refined';

  const marble = materials.whiteMarble;
  const lightMarble = materials.carvedMarbleLight;
  const balPanelMat = materials.marbleBalustradePanel;
  const floorMat = materials.axialStonePath;

  // 1. Multi-stepped Carved Sumeru Profile (`圭脚 -> 下枋 -> 下枭 -> 束腰 -> 上枭 -> 上枋 -> 冰盘檐`)
  const layers = [
    { h: height * 0.18, dw: 0.52, dd: 0.52, mat: marble },
    { h: height * 0.10, dw: 0.30, dd: 0.30, mat: lightMarble },
    { h: height * 0.09, dw: 0.14, dd: 0.14, mat: marble },
    { h: height * 0.30, dw: -0.08, dd: -0.08, mat: marble }, // Deep crisp recessed `束腰`
    { h: height * 0.10, dw: 0.18, dd: 0.18, mat: lightMarble },
    { h: height * 0.10, dw: 0.34, dd: 0.34, mat: marble },
    { h: height * 0.13, dw: 0.48, dd: 0.48, mat: lightMarble }, // Overhanging `冰盘檐` cornice
  ];
  let curY = 0;
  for (const ly of layers) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width + ly.dw, ly.h, depth + ly.dd),
      ly.mat
    );
    mesh.position.y = curY + ly.h * 0.5;
    g.add(mesh);
    curY += ly.h;
  }

  // Flagstone paved top terrace deck (`露台御砖石面`)
  const topDeck = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.08, 0.08, depth - 0.08),
    floorMat
  );
  topDeck.position.y = height + 0.01;
  g.add(topDeck);

  if (!balustrade) {
    return setShadowFlags(g);
  }

  // 2. Multi-Part Carved Marble Balustrades (`望柱 + 莲花柱头 + 寻杖 + 净瓶 + 云龙华板 + 地栿`)
  // + Real Sculpted `螭首` Dragon Drainage Spouts!
  const hw = width * 0.5 - 0.12;
  const hd = depth * 0.5 - 0.12;
  const baySpan = 2.02;
  const railH = 1.08;

  const postShaftGeo = new THREE.CylinderGeometry(0.11, 0.115, railH, 8);
  const lotusPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.13, 0.02),
    new THREE.Vector2(0.155, 0.09),
    new THREE.Vector2(0.105, 0.17),
    new THREE.Vector2(0.135, 0.25),
    new THREE.Vector2(0.075, 0.34),
    new THREE.Vector2(0.0, 0.39),
  ];
  const postCapGeo = new THREE.LatheGeometry(lotusPts, 10);

  // Vase-shaped `净瓶` miniature baluster seated between top rail (`寻杖`) and relief panel (`华板`)
  const vasePts = [
    new THREE.Vector2(0.035, 0.0),
    new THREE.Vector2(0.068, 0.05),
    new THREE.Vector2(0.038, 0.12),
    new THREE.Vector2(0.055, 0.17),
    new THREE.Vector2(0.042, 0.20),
  ];
  const vaseGeo = new THREE.LatheGeometry(vasePts, 8);

  const railGeo = new THREE.BoxGeometry(1.0, 0.10, 0.14);
  const midBarGeo = new THREE.BoxGeometry(1.0, 0.065, 0.11);
  const panelGeo = new THREE.BoxGeometry(1.0, 0.52, 0.075);
  const sillGeo = new THREE.BoxGeometry(1.0, 0.15, 0.22);

  // Sculpted `螭首` Dragon Spout (tapered neck + sculpted dragon head + horns!)
  const spoutNeckGeo = new THREE.BoxGeometry(0.16, 0.15, 0.44);
  const spoutHeadGeo = new THREE.SphereGeometry(0.125, 8, 7);
  spoutHeadGeo.scale(0.95, 0.85, 1.38);

  const postMats = [];
  const capMats = [];
  const railMats = [];
  const midBarMats = [];
  const panelMats = [];
  const sillMats = [];
  const vaseMats = [];
  const spoutNeckMats = [];
  const spoutHeadMats = [];
  const dummy = new THREE.Object3D();

  const inGap = (edge, coord) => {
    for (const gap of stairGaps) {
      if (gap.edge === edge && coord > gap.min + 0.08 && coord < gap.max - 0.08) {
        return true;
      }
    }
    return false;
  };

  const addRun = (edge, startCoord, endCoord, fixedPos, isXAxis, outwardSign) => {
    const len = endCoord - startCoord;
    const count = Math.max(2, Math.round(len / baySpan));
    const step = len / count;

    for (let i = 0; i <= count; i++) {
      const c = startCoord + i * step;
      if (inGap(edge, c)) continue;

      const px = isXAxis ? c : fixedPos;
      const pz = isXAxis ? fixedPos : c;
      dummy.position.set(px, height + railH * 0.5, pz);
      dummy.rotation.set(0, Math.PI / 8, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postMats.push(dummy.matrix.clone());

      dummy.position.set(px, height + railH, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      capMats.push(dummy.matrix.clone());

      // Sculpted `螭首` dragon drainage spout beneath posts
      if (chishouSpouts && i > 0 && i < count) {
        const yaw = isXAxis ? (outwardSign > 0 ? 0 : Math.PI) : outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.position.set(
          isXAxis ? px : fixedPos + outwardSign * 0.34,
          height - 0.14,
          isXAxis ? fixedPos + outwardSign * 0.34 : pz
        );
        dummy.updateMatrix();
        spoutNeckMats.push(dummy.matrix.clone());

        dummy.position.set(
          isXAxis ? px : fixedPos + outwardSign * 0.58,
          height - 0.12,
          isXAxis ? fixedPos + outwardSign * 0.58 : pz
        );
        dummy.updateMatrix();
        spoutHeadMats.push(dummy.matrix.clone());
      }
    }

    for (let i = 0; i < count; i++) {
      const c0 = startCoord + i * step;
      const c1 = startCoord + (i + 1) * step;
      const mid = (c0 + c1) * 0.5;
      if (inGap(edge, mid)) continue;
      const segLen = step - 0.16;
      const px = isXAxis ? mid : fixedPos;
      const pz = isXAxis ? fixedPos : mid;
      const rotY = isXAxis ? 0 : Math.PI * 0.5;

      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(segLen, 1, 1);

      dummy.position.set(px, height + railH - 0.08, pz);
      dummy.updateMatrix();
      railMats.push(dummy.matrix.clone());

      dummy.position.set(px, height + 0.72, pz);
      dummy.updateMatrix();
      midBarMats.push(dummy.matrix.clone());

      dummy.position.set(px, height + 0.43, pz);
      dummy.updateMatrix();
      panelMats.push(dummy.matrix.clone());

      dummy.position.set(px, height + 0.09, pz);
      dummy.updateMatrix();
      sillMats.push(dummy.matrix.clone());

      // Two sculpted `净瓶` balusters per bay
      dummy.scale.set(1, 1, 1);
      for (const frac of [-0.26, 0.26]) {
        const vx = isXAxis ? mid + frac * segLen : fixedPos;
        const vz = isXAxis ? fixedPos : mid + frac * segLen;
        dummy.position.set(vx, height + 0.75, vz);
        dummy.updateMatrix();
        vaseMats.push(dummy.matrix.clone());
      }
    }
  };

  addRun('S', -hw, hw, hd, true, 1);
  addRun('N', -hw, hw, -hd, true, -1);
  addRun('E', -hd, hd, hw, false, 1);
  addRun('W', -hd, hd, -hw, false, -1);

  emitInstanced(THREE, g, postShaftGeo, lightMarble, postMats);
  emitInstanced(THREE, g, postCapGeo, lightMarble, capMats);
  emitInstanced(THREE, g, railGeo, lightMarble, railMats);
  emitInstanced(THREE, g, midBarGeo, lightMarble, midBarMats);
  emitInstanced(THREE, g, panelGeo, balPanelMat, panelMats);
  emitInstanced(THREE, g, sillGeo, marble, sillMats);
  emitInstanced(THREE, g, vaseGeo, lightMarble, vaseMats);
  if (chishouSpouts) {
    emitInstanced(THREE, g, spoutNeckGeo, marble, spoutNeckMats);
    emitInstanced(THREE, g, spoutHeadGeo, lightMarble, spoutHeadMats);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 3. IMPERIAL STAIRCASE WITH SLOPED `垂带石`, `抱鼓石` & `二龙戏珠丹陛石`
// ============================================================================

export function createImperialStaircase(
  THREE,
  materials,
  {
    width = 6.2,
    rise = 1.55,
    run = 3.2,
    steps = 10,
    withDragonRamp = true,
    rampWidth = 2.45,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'imperial_staircase_refined';

  const marble = materials.whiteMarble;
  const lightMarble = materials.carvedMarbleLight;

  // Stepped White Marble Treads with slight bullnose lip
  const stepH = rise / steps;
  const stepD = run / steps;
  for (let i = 0; i < steps; i++) {
    const h = rise - i * stepH;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.42, h, stepD + 0.04),
      i % 2 === 0 ? marble : lightMarble
    );
    mesh.position.set(0, h * 0.5, (i + 0.5) * stepD);
    g.add(mesh);
  }

  // Diagonally-Sloped `垂带石` Cheek Walls (`ExtrudeGeometry`) + Carved `抱鼓石` Drum Scrolls!
  const makeCheekWall = (xPos, wallW = 0.34, extraTop = 0.30, withDrum = true) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(run + 0.24, 0);
    shape.lineTo(run + 0.24, 0.38);
    shape.lineTo(0, rise + extraTop);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: wallW, bevelEnabled: false });
    geo.rotateY(-Math.PI * 0.5);
    geo.translate(xPos + wallW * 0.5, 0, 0);
    g.add(new THREE.Mesh(geo, lightMarble));

    // Bottom sculpted `望柱` newel post + lotus cap
    const post = new THREE.Mesh(new THREE.BoxGeometry(wallW * 1.08, 0.92, 0.36), lightMarble);
    post.position.set(xPos, 0.46, run + 0.24);
    g.add(post);
    const capPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.15, 0.04),
      new THREE.Vector2(0.12, 0.14),
      new THREE.Vector2(0.14, 0.22),
      new THREE.Vector2(0.0, 0.34),
    ];
    const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 10), lightMarble);
    cap.position.set(xPos, 0.92, run + 0.24);
    g.add(cap);

    // Carved spiral `抱鼓石` drum scroll buttressing the outer cheek foot
    if (withDrum) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, wallW * 0.85, 14), marble);
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(xPos, 0.36, run + 0.52);
      g.add(drum);
    }
  };

  makeCheekWall(-(width * 0.5 - 0.16), 0.36, 0.34, true);
  makeCheekWall(width * 0.5 - 0.16, 0.36, 0.34, true);

  if (withDragonRamp) {
    const slopeLen = Math.hypot(run, rise);
    const slopeAngle = Math.atan2(rise, run);

    makeCheekWall(-(rampWidth * 0.5 + 0.12), 0.22, 0.20, false);
    makeCheekWall(rampWidth * 0.5 + 0.12, 0.22, 0.20, false);

    const rampGeo = new THREE.BoxGeometry(rampWidth, 0.26, slopeLen);
    const rampMats = [
      lightMarble,
      lightMarble,
      materials.dragonRampMarble,
      lightMarble,
      lightMarble,
      lightMarble,
    ];
    const rampMesh = new THREE.Mesh(rampGeo, rampMats);
    rampMesh.position.set(0, rise * 0.5 + 0.09, run * 0.5);
    rampMesh.rotation.x = slopeAngle;
    g.add(rampMesh);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 4. TRUE MULTI-COMPONENT QING `七踩重昂斗栱`, `和玺额枋` & `雀替 / 挂落`
// ============================================================================

export function createDougongBand(
  THREE,
  materials,
  {
    width = 30.0,
    depth = 17.5,
    yBase = 6.15,
    friezeH = 0.78,
    dougongH = 0.84,
    bayStep = 1.50,
    withQueti = false,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'dougong_hexi_band_refined';

  // 1. Recessed 3-Tier Imperial Architrave Stack (`小额枋 + 由额垫板 + 大额枋 + 平板枋`)
  const lowerFrieze = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.14, friezeH * 0.34, depth - 0.14),
    materials.hexiFrieze
  );
  lowerFrieze.position.y = yBase + friezeH * 0.17;
  g.add(lowerFrieze);

  const dividerBoard = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.24, friezeH * 0.14, depth - 0.24),
    materials.crimsonTimber
  );
  dividerBoard.position.y = yBase + friezeH * 0.41;
  g.add(dividerBoard);

  const upperFrieze = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.04, friezeH * 0.52, depth + 0.04),
    materials.hexiFrieze
  );
  upperFrieze.position.y = yBase + friezeH * 0.74;
  g.add(upperFrieze);

  // Gilded `平板枋` bearing plank under the brackets
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.30, 0.14, depth + 0.30),
    materials.dougongGoldAccent
  );
  plate.position.y = yBase + friezeH + 0.07;
  g.add(plate);

  // 2. Authentic Multi-Component Qing `斗栱` (`坐斗 + 正心瓜栱 + 万栱 + 翘 + 斜昂嘴 + 升 + 耍头`)
  const dgY = yBase + friezeH + 0.14;

  // Tapered trapezoidal `坐斗` bearing block
  const capBlockGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.18, 4);
  capBlockGeo.rotateY(Math.PI * 0.25);
  // Cross arms (`瓜栱 / 万栱`)
  const guaGongGeo = new THREE.BoxGeometry(0.76, 0.14, 0.20);
  const wanGongGeo = new THREE.BoxGeometry(1.06, 0.15, 0.22);
  // Outward cantilevered `翘` arm
  const qiaoGeo = new THREE.BoxGeometry(0.18, 0.14, 0.68);
  // Downward-beaked tapered `斜昂嘴` lever arm (`ExtrudeGeometry`!)
  const angShape = new THREE.Shape();
  angShape.moveTo(-0.35, 0.14);
  angShape.lineTo(0.42, 0.06);
  angShape.lineTo(0.62, -0.09);
  angShape.lineTo(0.38, -0.08);
  angShape.lineTo(-0.35, 0.0);
  angShape.closePath();
  const angGeo = new THREE.ExtrudeGeometry(angShape, { depth: 0.14, bevelEnabled: false });
  angGeo.rotateY(-Math.PI * 0.5);
  angGeo.translate(0.07, 0, 0);

  // Small cap-blocks (`十八斗 / 槽升子`) seated on bracket arm tips
  const shengGeo = new THREE.BoxGeometry(0.16, 0.11, 0.16);

  const mCap = [];
  const mGua = [];
  const mWan = [];
  const mQiao = [];
  const mAng = [];
  const mSheng = [];
  const dummy = new THREE.Object3D();

  const hw = width * 0.5;
  const hd = depth * 0.5;

  const pushBracket = (x, z, rotY) => {
    const nx = Math.sin(rotY);
    const nz = Math.cos(rotY);
    const tx = Math.cos(rotY);
    const tz = -Math.sin(rotY);

    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);

    // `坐斗`
    dummy.position.set(x, dgY + 0.09, z);
    dummy.updateMatrix();
    mCap.push(dummy.matrix.clone());

    // `正心瓜栱` & `翘`
    dummy.position.set(x + nx * 0.04, dgY + 0.23, z + nz * 0.04);
    dummy.updateMatrix();
    mGua.push(dummy.matrix.clone());

    dummy.position.set(x + nx * 0.22, dgY + 0.24, z + nz * 0.22);
    dummy.updateMatrix();
    mQiao.push(dummy.matrix.clone());

    // `正心万栱`
    dummy.position.set(x + nx * 0.26, dgY + 0.42, z + nz * 0.26);
    dummy.updateMatrix();
    mWan.push(dummy.matrix.clone());

    // Sculpted downward-beaked `重昂` (`斜昂嘴`)
    dummy.position.set(x + nx * 0.34, dgY + 0.48, z + nz * 0.34);
    dummy.updateMatrix();
    mAng.push(dummy.matrix.clone());

    dummy.position.set(x + nx * 0.50, dgY + 0.66, z + nz * 0.50);
    dummy.updateMatrix();
    mAng.push(dummy.matrix.clone());

    // Two golden `槽升子` cap-blocks flanking every bracket arm
    for (const side of [-0.34, 0.34]) {
      dummy.position.set(
        x + nx * 0.26 + tx * side,
        dgY + 0.55,
        z + nz * 0.26 + tz * side
      );
      dummy.updateMatrix();
      mSheng.push(dummy.matrix.clone());
    }
  };

  const nxCount = Math.max(4, Math.round(width / bayStep));
  for (let i = 0; i <= nxCount; i++) {
    const x = -hw + (i / nxCount) * width;
    pushBracket(x, hd, 0);
    pushBracket(x, -hd, Math.PI);
  }
  const nzCount = Math.max(3, Math.round(depth / bayStep));
  for (let j = 1; j < nzCount; j++) {
    const z = -hd + (j / nzCount) * depth;
    pushBracket(hw, z, Math.PI * 0.5);
    pushBracket(-hw, z, -Math.PI * 0.5);
  }

  emitInstanced(THREE, g, capBlockGeo, materials.dougongBlue, mCap);
  emitInstanced(THREE, g, guaGongGeo, materials.dougongBlueGreen, mGua);
  emitInstanced(THREE, g, qiaoGeo, materials.crimsonTimber, mQiao);
  emitInstanced(THREE, g, wanGongGeo, materials.dougongBlueGreen, mWan);
  emitInstanced(THREE, g, angGeo, materials.dougongGoldAccent, mAng);
  emitInstanced(THREE, g, shengGeo, materials.gildedGold, mSheng);

  // Carved Gilded `雀替` Spandrel Brackets beneath the beam at regular column intervals
  if (withQueti) {
    const qtShape = new THREE.Shape();
    qtShape.moveTo(0, 0);
    qtShape.lineTo(0.85, 0);
    qtShape.quadraticCurveTo(0.45, -0.18, 0.28, -0.44);
    qtShape.lineTo(0, -0.56);
    qtShape.closePath();
    const qtGeo = new THREE.ExtrudeGeometry(qtShape, { depth: 0.16, bevelEnabled: false });
    qtGeo.translate(0, 0, -0.08);
    const qtMats = [];
    const colSteps = Math.max(3, Math.round(width / 3.4));
    for (let i = 0; i <= colSteps; i++) {
      const cx = -hw + (i / colSteps) * width;
      for (const zEdge of [hd, -hd]) {
        if (i < colSteps) {
          dummy.position.set(cx + 0.34, yBase, zEdge);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          qtMats.push(dummy.matrix.clone());
        }
        if (i > 0) {
          dummy.position.set(cx - 0.34, yBase, zEdge);
          dummy.rotation.set(0, Math.PI, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          qtMats.push(dummy.matrix.clone());
        }
      }
    }
    emitInstanced(THREE, g, qtGeo, materials.dougongGoldAccent, qtMats);
  }

  // Upper eave purlin (`挑檐檩` + `撩檐枋`)
  const purlin = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.56, 0.22, depth + 1.56),
    materials.crimsonTimber
  );
  purlin.position.y = dgY + dougongH + 0.04;
  g.add(purlin);

  return setShadowFlags(g);
}

/**
 * Carved Gilded & Crimson Fretwork Eave Valance (`倒挂楣子 / 挂落`) for Xingtan Pavilion!
 */
export function createGualuoValance(THREE, materials, { span = 3.2, height = 0.72 } = {}) {
  const g = new THREE.Group();
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(span, 0.10, 0.12), materials.crimsonTimber);
  topBar.position.y = -0.05;
  g.add(topBar);

  const botBar = new THREE.Mesh(new THREE.BoxGeometry(span - 0.16, 0.08, 0.10), materials.gildedGold);
  botBar.position.y = -height + 0.04;
  g.add(botBar);

  const cells = Math.max(4, Math.round(span / 0.42));
  const step = (span - 0.24) / cells;
  for (let i = 0; i <= cells; i++) {
    const x = -(span - 0.24) * 0.5 + i * step;
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.055, height - 0.12, 0.08), materials.crimsonTimber);
    stile.position.set(x, -height * 0.5, 0);
    g.add(stile);
    if (i < cells) {
      const fret = new THREE.Mesh(new THREE.TorusGeometry(step * 0.34, 0.024, 5, 8), materials.gildedGold);
      fret.position.set(x + step * 0.5, -height * 0.5, 0);
      g.add(fret);
    }
  }
  // Hanging carved lotus pendants (`垂莲柱`) at both ends
  for (const sx of [-span * 0.44, span * 0.44]) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), materials.gildedGold);
    drop.scale.set(0.85, 1.45, 0.85);
    drop.position.set(sx, -height - 0.06, 0);
    g.add(drop);
  }
  return g;
}

// ============================================================================
// 5. SWEPT CONCAVE IMPERIAL YELLOW GLAZED HIP ROOF (`重檐庑殿顶`)
//    WITH `筒瓦`, `瓦当`, `滴水`, `圆椽+飞椽`, SCULPTED `大吻` & `仙人走兽` + `风铃`
// ============================================================================

/**
 * Creates a sculpted Imperial Roof Beast (`仙人走兽`) silhouette mesh group
 * or shared BufferGeometry-like composite for crisp roofline ornamentation!
 */
function buildSculptedRoofBeastGroup(THREE, mat, scale = 1.0, isImmortal = false) {
  const b = new THREE.Group();
  // Seated haunches / body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.22), mat);
  body.position.set(0, 0.10, 0);
  b.add(body);
  // Arched chest & raised neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.20, 6), mat);
  neck.position.set(0, 0.24, 0.07);
  neck.rotation.x = 0.22;
  b.add(neck);
  // Sculpted head / riding immortal crest
  const head = new THREE.Mesh(new THREE.SphereGeometry(isImmortal ? 0.075 : 0.068, 7, 6), mat);
  head.position.set(0, isImmortal ? 0.38 : 0.34, 0.10);
  b.add(head);
  // Curled tail or phoenix wings
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 5), mat);
  tail.position.set(0, 0.20, -0.11);
  tail.rotation.x = -0.45;
  b.add(tail);

  b.scale.setScalar(scale);
  return b;
}

export function createSweptHipRoof(
  THREE,
  materials,
  {
    eaveW = 35.5,
    eaveD = 22.8,
    ridgeW = 19.5,
    ridgeD = 0.0,
    height = 6.2,
    sag = 0.24,
    cornerLift = 0.78,
    tileMat = null,
    trimMat = null,
    ribStep = 0.62,
    withRidges = true,
    withBeasts = true,
    withRafters = true,
    withWindBells = true,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'swept_imperial_hip_roof_refined';

  const rMat = tileMat || materials.yellowRoofTile;
  const tMat = trimMat || materials.yellowGlazeTrim;
  const ribMat = tileMat === materials.greyRoofTile ? materials.greyRoofTile : materials.yellowTileRib;

  const hw = eaveW * 0.5;
  const hd = eaveD * 0.5;
  const rw = ridgeW * 0.5;
  const rd = ridgeD * 0.5;

  const evalSlopePoint = (face, s, t) => {
    const curveY = height * Math.pow(1 - t, 1.0 + sag * 2.1);
    const cornerFactor = Math.pow(Math.abs(s), 3.2) * Math.pow(t, 2.1);
    const y = curveY + cornerLift * cornerFactor;

    if (face === 'S') {
      return new THREE.Vector3(s * (rw + (hw - rw) * t), y, rd + (hd - rd) * t);
    }
    if (face === 'N') {
      return new THREE.Vector3(-s * (rw + (hw - rw) * t), y, -(rd + (hd - rd) * t));
    }
    if (face === 'E') {
      return new THREE.Vector3(rw + (hw - rw) * t, y, -s * (rd + (hd - rd) * t));
    }
    return new THREE.Vector3(-(rw + (hw - rw) * t), y, s * (rd + (hd - rd) * t));
  };

  // 1. Build 4 Swept Concave Roof Slopes + Painted Under-Eave Soffits (`望板`)
  const buildSlopeMesh = (face, segU, segV) => {
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let j = 0; j <= segV; j++) {
      const t = j / segV;
      for (let i = 0; i <= segU; i++) {
        const u = i / segU;
        const s = u * 2 - 1;
        const p = evalSlopePoint(face, s, t);
        verts.push(p.x, p.y, p.z);
        const spanLen = face === 'S' || face === 'N' ? eaveW : eaveD;
        uvs.push(u * (spanLen / 5.5), t * 2.4);
      }
    }
    const stride = segU + 1;
    for (let j = 0; j < segV; j++) {
      for (let i = 0; i < segU; i++) {
        const a = j * stride + i;
        const b = (j + 1) * stride + i;
        const c = (j + 1) * stride + (i + 1);
        const d = j * stride + (i + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    const mesh = new THREE.Mesh(geo, rMat);
    mesh.material.side = THREE.DoubleSide;
    g.add(mesh);

    const soffitGeo = geo.clone();
    soffitGeo.translate(0, -0.22, 0);
    g.add(new THREE.Mesh(soffitGeo, materials.dougongBlueGreen));
  };

  buildSlopeMesh('S', 24, 12);
  buildSlopeMesh('N', 24, 12);
  buildSlopeMesh('E', 16, 12);
  buildSlopeMesh('W', 16, 12);

  // 2. Dense 3D `筒瓦` Ribs, Golden `瓦当` Discs, Triangular `滴水` Drip-Tiles & Double-Tier Rafters (`圆椽 + 飞椽`)
  const ribGeo = new THREE.CylinderGeometry(0.056, 0.064, 1.0, 5);
  const wadangGeo = new THREE.CylinderGeometry(0.092, 0.092, 0.10, 8);
  wadangGeo.rotateX(Math.PI * 0.5);
  // Pointed triangular `滴水` drip tile hanging between every pair of `瓦当`!
  const dishuiGeo = new THREE.ConeGeometry(0.082, 0.16, 3);
  dishuiGeo.rotateX(Math.PI);

  const roundRafterGeo = new THREE.CylinderGeometry(0.056, 0.056, 1.65, 6);
  roundRafterGeo.rotateX(Math.PI * 0.5);
  const flyingRafterGeo = new THREE.BoxGeometry(0.095, 0.095, 1.05);

  const ribMats = [];
  const wadangMats = [];
  const dishuiMats = [];
  const rafterMats = [];
  const flyRafterMats = [];
  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const segDir = new THREE.Vector3();

  const populateSlopeDetails = (face, edgeLen) => {
    const count = Math.max(6, Math.round(edgeLen / ribStep));
    const faceYaw =
      face === 'S' ? 0 : face === 'N' ? Math.PI : face === 'E' ? Math.PI * 0.5 : -Math.PI * 0.5;
    const inVec = new THREE.Vector3(
      face === 'E' ? -1 : face === 'W' ? 1 : 0,
      0,
      face === 'S' ? -1 : face === 'N' ? 1 : 0
    );

    for (let i = 1; i < count; i++) {
      const s = (i / count) * 2 - 1;
      const pTop = evalSlopePoint(face, s, 0.02);
      const pMid = evalSlopePoint(face, s, 0.50);
      const pBot = evalSlopePoint(face, s, 1.0);

      for (const [a, b] of [
        [pTop, pMid],
        [pMid, pBot],
      ]) {
        const len = a.distanceTo(b);
        segDir.subVectors(b, a).normalize();
        dummy.position.addVectors(a, b).multiplyScalar(0.5);
        dummy.position.y += 0.058;
        dummy.quaternion.setFromUnitVectors(upVec, segDir);
        dummy.scale.set(1, len, 1);
        dummy.updateMatrix();
        ribMats.push(dummy.matrix.clone());
      }

      // Golden glazed `瓦当`
      dummy.position.copy(pBot);
      dummy.position.y += 0.05;
      dummy.rotation.set(0, faceYaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());

      // Triangular `滴水` drip-tile centered in pan trough between ribs
      if (i < count - 1) {
        const sMid = ((i + 0.5) / count) * 2 - 1;
        const pDip = evalSlopePoint(face, sMid, 1.0);
        dummy.position.copy(pDip);
        dummy.position.y -= 0.06;
        dummy.rotation.set(0, faceYaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dishuiMats.push(dummy.matrix.clone());
      }

      // Double-tier exposed rafters: outer gilded-tip square `飞椽` + inner red `圆椽`!
      if (withRafters && i % 2 === 0) {
        dummy.position.copy(pBot).addScaledVector(inVec, 0.42);
        dummy.position.y -= 0.14;
        dummy.rotation.set(0.18, faceYaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        flyRafterMats.push(dummy.matrix.clone());

        dummy.position.copy(pBot).addScaledVector(inVec, 1.18);
        dummy.position.y -= 0.10;
        dummy.rotation.set(0.28, faceYaw, 0);
        dummy.updateMatrix();
        rafterMats.push(dummy.matrix.clone());
      }
    }
  };

  populateSlopeDetails('S', eaveW);
  populateSlopeDetails('N', eaveW);
  populateSlopeDetails('E', eaveD);
  populateSlopeDetails('W', eaveD);

  emitInstanced(THREE, g, ribGeo, ribMat, ribMats, { cast: false, receive: true });
  emitInstanced(THREE, g, wadangGeo, tMat, wadangMats, { cast: false, receive: true });
  emitInstanced(THREE, g, dishuiGeo, tMat, dishuiMats, { cast: false, receive: true });
  if (withRafters) {
    emitInstanced(THREE, g, flyingRafterGeo, materials.dougongGoldAccent, flyRafterMats, { cast: false, receive: true });
    emitInstanced(THREE, g, roundRafterGeo, materials.crimsonTimber, rafterMats, { cast: false, receive: true });
  }

  // 3. Main Ridge (`正脊`) + Monumental Sculpted `大吻 / 螭吻` + Curved `垂脊`, Sculpted `仙人走兽` & Hanging `风铃`
  if (withRidges) {
    if (ridgeD <= 0.01 && ridgeW > 0.2) {
      // Multi-tier Imperial Main Ridge (`正脊筒 + 脊身 + 鎏金压脊`)
      const ridgeBase = new THREE.Mesh(new THREE.BoxGeometry(ridgeW + 0.42, 0.34, 0.48), tMat);
      ridgeBase.position.set(0, height + 0.16, 0);
      g.add(ridgeBase);
      const ridgeMid = new THREE.Mesh(new THREE.BoxGeometry(ridgeW + 0.24, 0.34, 0.34), tMat);
      ridgeMid.position.set(0, height + 0.48, 0);
      g.add(ridgeMid);
      const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(ridgeW + 0.30, 0.16, 0.38), materials.gildedGold);
      ridgeCap.position.set(0, height + 0.72, 0);
      g.add(ridgeCap);

      // Monumental Sculpted `大吻 / 螭吻` Imperial Dragon Finials at East & West ends!
      for (const side of [-1, 1]) {
        const wen = new THREE.Group();
        wen.position.set(side * (rw + 0.06), height + 0.14, 0);
        if (side < 0) wen.rotation.y = Math.PI;

        // Open Dragon Jaw biting the ridge (`吞脊龙首`)
        const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.56), tMat);
        upperJaw.position.set(-0.14, 0.46, 0);
        wen.add(upperJaw);
        const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.52), tMat);
        lowerJaw.position.set(-0.10, 0.14, 0);
        wen.add(lowerJaw);

        // Sweeping C-Curved Dragon Tail with sculpted dorsal ridge (`高翘卷尾大吻`)
        const tailPts = [
          new THREE.Vector3(-0.08, 0.52, 0),
          new THREE.Vector3(0.36, 0.96, 0),
          new THREE.Vector3(0.28, 1.62, 0),
          new THREE.Vector3(-0.18, 1.92, 0),
          new THREE.Vector3(-0.44, 1.56, 0),
          new THREE.Vector3(-0.22, 1.24, 0),
        ];
        wen.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, tailPts, 0.26, 0.11, 16, 8), tMat));

        // Gilded `剑把` sword-hilt & carved dorsal studs
        const hilt = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 6), materials.gildedGold);
        hilt.position.set(0.34, 1.56, 0);
        hilt.rotation.z = -0.32;
        wen.add(hilt);

        // Small sculpted `背兽` guardian dragon gripping the back of the `大吻`!
        const backBeast = buildSculptedRoofBeastGroup(THREE, materials.gildedGold, 1.25, false);
        backBeast.position.set(0.42, 0.72, 0);
        backBeast.rotation.y = Math.PI * 0.5;
        wen.add(backBeast);

        g.add(wen);
      }
    }

    // 4 Sweeping Curved Diagonal Hip Ridges (`垂脊`) + Sculpted `骑凤仙人与九走兽` + Corner `套兽` & `风铃`
    const corners = [
      { sx: 1, sz: 1, face: 'S', sSign: 1 },
      { sx: -1, sz: 1, face: 'S', sSign: -1 },
      { sx: 1, sz: -1, face: 'N', sSign: -1 },
      { sx: -1, sz: -1, face: 'N', sSign: 1 },
    ];

    for (const c of corners) {
      const hipPts = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14;
        const p = evalSlopePoint(c.face, c.sSign, t);
        p.y += 0.24;
        hipPts.push(p);
      }
      const hipCurve = new THREE.CatmullRomCurve3(hipPts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(hipCurve, 18, 0.18, 6, false), tMat));

      const cornerYaw = Math.atan2(c.sx, c.sz);
      const tipPt = hipPts[hipPts.length - 1];

      // Sculpted `仙人走兽` (Immortal on Phoenix + 9 Imperial Roof Beasts) marching down the upturned corner!
      if (withBeasts) {
        const beastCount = 9;
        for (let b = 0; b < beastCount; b++) {
          const bt = 0.54 + (b / (beastCount - 1)) * 0.42;
          const bp = hipCurve.getPoint(bt);
          const isImm = b === beastCount - 1;
          const beast = buildSculptedRoofBeastGroup(
            THREE,
            isImm ? materials.gildedGold : tMat,
            isImm ? 1.15 : 0.85 + (b % 2) * 0.10,
            isImm
          );
          beast.position.set(bp.x, bp.y + 0.12, bp.z);
          beast.rotation.y = cornerYaw;
          g.add(beast);
        }
      }

      // Corner `套兽` dragon-head beam cover & hanging bronze `角梁风铃` wind bell!
      if (withWindBells) {
        const taoshou = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), materials.gildedGold);
        taoshou.scale.set(0.9, 0.9, 1.45);
        taoshou.position.set(tipPt.x, tipPt.y - 0.12, tipPt.z);
        taoshou.rotation.y = cornerYaw;
        g.add(taoshou);

        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 7), materials.gildedGold);
        bell.position.set(tipPt.x, tipPt.y - 0.44, tipPt.z);
        g.add(bell);
        const clapper = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.04, 0.24, 5), materials.crimsonTimber);
        clapper.position.set(tipPt.x, tipPt.y - 0.64, tipPt.z);
        g.add(clapper);
      }
    }
  }

  return setShadowFlags(g);
}

// ============================================================================
// 6. SWEPT PYRAMIDAL PAVILION ROOF (`杏坛重檐攒尖顶`)
// ============================================================================

export function createSweptPyramidalRoof(
  THREE,
  materials,
  {
    eaveW = 9.4,
    height = 3.8,
    sag = 0.26,
    cornerLift = 0.64,
    withFinial = true,
  } = {}
) {
  const g = createSweptHipRoof(THREE, materials, {
    eaveW,
    eaveD: eaveW,
    ridgeW: 0.08,
    ridgeD: 0.0,
    height,
    sag,
    cornerLift,
    ribStep: 0.52,
    withRidges: true,
    withBeasts: true,
    withRafters: true,
    withWindBells: true,
  });

  if (withFinial) {
    // Ornate Gilded Lotus-and-Flame Pavilion Finial (`鎏金重瓣莲花宝顶`)
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.62, 0.08),
      new THREE.Vector2(0.52, 0.26),
      new THREE.Vector2(0.34, 0.44),
      new THREE.Vector2(0.46, 0.76),
      new THREE.Vector2(0.24, 1.06),
      new THREE.Vector2(0.34, 1.38),
      new THREE.Vector2(0.16, 1.72),
      new THREE.Vector2(0.07, 2.08),
      new THREE.Vector2(0.0, 2.38),
    ];
    const finial = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), materials.gildedGold);
    finial.position.y = height - 0.05;
    g.add(finial);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 7. CARVED NINE-DRAGON GILDED IMPERIAL PLAQUE (`九龙雕金竖/横匾`)
// ============================================================================

export function createCarvedDragonPlaque(
  THREE,
  materials,
  faceMat,
  { width = 1.75, height = 3.35, vertical = true } = {}
) {
  const g = new THREE.Group();
  const gold = materials.gildedGold;

  // Main carved gilded box backing
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.22), gold);
  g.add(body);

  // Recessed calligraphic plaque face
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.24, height - 0.24), faceMat);
  face.position.z = 0.118;
  g.add(face);

  // Raised molded dragon-relief border bars (`雕龙立体匾框`)
  const barT = 0.14;
  for (const sy of [-height * 0.5 + barT * 0.5, height * 0.5 - barT * 0.5]) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, barT, 0.28), gold);
    hBar.position.set(0, sy, 0.03);
    g.add(hBar);
  }
  for (const sx of [-width * 0.5 + barT * 0.5, width * 0.5 - barT * 0.5]) {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(barT, height + 0.08, 0.28), gold);
    vBar.position.set(sx, 0, 0.03);
    g.add(vBar);
  }

  // Sculpted Dragon-Crest Crown (`龙首匾帽`) atop vertical plaques
  if (vertical) {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(width * 0.36, 0.11, 7, 14, Math.PI), gold);
    crown.position.set(0, height * 0.5, 0.04);
    g.add(crown);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), gold);
    pearl.position.set(0, height * 0.5 + width * 0.36, 0.06);
    g.add(pearl);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 8. SCULPTED `赑屃` STELE, GUARDING `石狮`, `辟邪` BEAST & ARCHED PAVILION WALL
// ============================================================================

/**
 * True Arched Masonry Wall with Semicircular `券门` Opening & Carved Marble Voussoir Arch!
 */
export function createArchedPavilionWall(
  THREE,
  materials,
  { width = 8.0, height = 4.65, thickness = 0.95, archW = 3.6, archH = 3.4 } = {}
) {
  const g = new THREE.Group();
  const hw = width * 0.5;
  const ahw = archW * 0.5;
  const springY = Math.max(0.6, archH - ahw);

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-ahw, 0);
  shape.lineTo(-ahw, springY);
  shape.absarc(0, springY, ahw, Math.PI, 0, true);
  shape.lineTo(ahw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.translate(0, 0, -thickness * 0.5);
  g.add(new THREE.Mesh(geo, materials.crimsonWall));

  // Carved White Marble Semicircular Arch Rim (`汉白玉券门石框`) & Keystone
  const archRim = new THREE.Mesh(
    new THREE.TorusGeometry(ahw + 0.06, 0.12, 7, 20, Math.PI),
    materials.carvedMarbleLight
  );
  archRim.position.set(0, springY, thickness * 0.46);
  g.add(archRim);
  const archRimBack = archRim.clone();
  archRimBack.position.z = -thickness * 0.46;
  g.add(archRimBack);

  // Carved marble jamb plinths flanking doorway
  for (const sx of [-ahw - 0.12, ahw + 0.12]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.24, springY, thickness + 0.12), materials.whiteMarble);
    jamb.position.set(sx, springY * 0.5, 0);
    g.add(jamb);
  }

  return setShadowFlags(g);
}

export function createBixiStele(THREE, materials, { scale = 1.0, faceMat = null } = {}) {
  const g = new THREE.Group();
  g.name = 'bixi_imperial_stele_refined';

  const stone = materials.bixiDarkStone;
  const lightStone = materials.qiluLimestone;
  const sFace = faceMat || materials.steleFace;

  // Carved Sumeru base slab
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.36, 3.35), materials.whiteMarble);
  base.position.y = 0.18;
  g.add(base);

  // Sculpted `赑屃` Dragon-Turtle with faceted hexagonal carapace plates
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 10, 7), stone);
  shell.scale.set(0.94, 0.56, 1.36);
  shell.position.set(0, 0.82, 0.0);
  g.add(shell);

  // Carved shell ridge skirt (`龟甲裙边`)
  const skirt = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.14, 6, 12), stone);
  skirt.rotation.x = Math.PI * 0.5;
  skirt.scale.set(0.96, 1.32, 1.0);
  skirt.position.set(0, 0.64, 0);
  g.add(skirt);

  // Muscular clawed legs
  for (const sx of [-0.76, 0.76]) {
    for (const sz of [-0.86, 0.86]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.56, 8), stone);
      leg.position.set(sx, 0.48, sz);
      g.add(leg);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 5), stone);
      paw.scale.set(1.1, 0.55, 1.25);
      paw.position.set(sx, 0.38, sz + (sz > 0 ? 0.14 : -0.14));
      g.add(paw);
    }
  }

  // Arched dragon neck & roaring Bixi head
  const neckPts = [
    new THREE.Vector3(0, 0.72, 0.98),
    new THREE.Vector3(0, 0.98, 1.40),
    new THREE.Vector3(0, 1.20, 1.66),
  ];
  g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, neckPts, 0.28, 0.20, 8, 8), stone));

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 7), stone);
  head.scale.set(0.95, 0.85, 1.32);
  head.position.set(0, 1.24, 1.82);
  g.add(head);
  for (const sx of [-0.16, 0.16]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.26, 5), stone);
    horn.position.set(sx, 1.46, 1.70);
    horn.rotation.set(-0.5, 0, -sx * 2.0);
    g.add(horn);
  }

  // Carved Lotus Stele Socket (`碑跌座`) on Bixi's back
  const socket = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.34, 0.64), lightStone);
  socket.position.set(0, 1.34, 0);
  g.add(socket);

  // Monumental Inscribed Stele Slab
  const slabMats = [lightStone, lightStone, lightStone, lightStone, sFace, sFace];
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 3.60, 0.40), slabMats);
  slab.position.set(0, 1.48 + 1.80, 0);
  g.add(slab);

  // Intricate `螭首` Intertwined Double-Dragon Stele Crown (`双龙缠绕碑首`)
  const crownCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 0.50, 14, 1, false, 0, Math.PI),
    lightStone
  );
  crownCore.rotation.z = Math.PI * 0.5;
  crownCore.rotation.y = Math.PI * 0.5;
  crownCore.scale.set(1.0, 1.0, 1.28);
  crownCore.position.set(0, 5.06, 0);
  g.add(crownCore);

  for (const side of [-1, 1]) {
    const coilPts = [
      new THREE.Vector3(side * 0.76, 5.06, 0.22),
      new THREE.Vector3(side * 0.62, 5.72, 0.26),
      new THREE.Vector3(side * 0.14, 5.96, 0.20),
    ];
    g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, coilPts, 0.15, 0.10, 10, 7), stone));
    const backPts = coilPts.map((p) => new THREE.Vector3(p.x, p.y, -p.z));
    g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, backPts, 0.15, 0.10, 10, 7), stone));
  }

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

/**
 * Sculpted Guarding Ming/Qing Imperial Stone Lion (`镇殿石狮`) for Dacheng Gate!
 */
export function createStoneLion(THREE, materials, { scale = 1.0, mirror = 1 } = {}) {
  const g = new THREE.Group();
  const stone = materials.dragonCarvedTrim;
  const marble = materials.whiteMarble;

  // Carved Sumeru pedestal
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.36, 1.75), marble);
  base1.position.y = 0.18;
  g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 1.50), stone);
  base2.position.y = 0.57;
  g.add(base2);
  const base3 = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.18, 1.66), marble);
  base3.position.y = 0.87;
  g.add(base3);

  const lion = new THREE.Group();
  lion.position.y = 0.96;
  lion.scale.x = mirror;
  g.add(lion);

  // Seated muscular haunches & broad lion chest
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), stone);
  haunch.scale.set(0.95, 0.85, 1.15);
  haunch.position.set(0, 0.38, -0.26);
  lion.add(haunch);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.40, 10, 8), stone);
  chest.scale.set(1.02, 1.12, 0.95);
  chest.position.set(0, 0.72, 0.16);
  lion.add(chest);

  // Front straight guarding forelegs
  for (const sx of [-0.24, 0.24]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 8), stone);
    leg.position.set(sx, 0.34, 0.36);
    lion.add(leg);
  }
  // Brocade sphere (`绣球`) under right paw
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 9, 8), marble);
  ball.position.set(0.24, 0.17, 0.50);
  lion.add(ball);

  // Sculpted Maned Lion Head (`卷毛狮首`)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), stone);
  head.position.set(0, 1.18, 0.24);
  lion.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.22), stone);
  snout.position.set(0, 1.12, 0.48);
  lion.add(snout);

  // Curled mane bosses ring
  for (let m = 0; m < 10; m++) {
    const a = (m / 10) * Math.PI * 2;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), stone);
    curl.position.set(Math.cos(a) * 0.26, 1.18 + Math.sin(a) * 0.24, 0.12);
    lion.add(curl);
  }

  // Sweeping S-curved tail up the back
  const tailPts = [
    new THREE.Vector3(0, 0.32, -0.62),
    new THREE.Vector3(0, 0.68, -0.74),
    new THREE.Vector3(0, 0.96, -0.52),
  ];
  lion.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, tailPts, 0.09, 0.05, 8, 6), stone));

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

/**
 * Sculpted Sky-Piercing Archway Mythical Beast (`冲天柱辟邪兽`) for `金声玉振坊`!
 */
export function createArchwayPixiu(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const stone = materials.dragonCarvedTrim;

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 9, 7), stone);
  body.scale.set(0.85, 0.85, 1.32);
  body.position.set(0, 0.28, -0.06);
  g.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 7), stone);
  chest.scale.set(0.92, 1.12, 0.90);
  chest.position.set(0, 0.48, 0.16);
  g.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 7), stone);
  head.position.set(0, 0.74, 0.22);
  g.add(head);

  for (const sx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.40, 6), stone);
    leg.position.set(sx, 0.20, 0.22);
    g.add(leg);
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 5), stone);
    wing.position.set(sx * 1.45, 0.50, 0.02);
    wing.rotation.set(-0.6, 0, -sx * 2.5);
    g.add(wing);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 6), stone);
  tail.position.set(0, 0.46, -0.34);
  tail.rotation.x = -0.35;
  g.add(tail);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

// ============================================================================
// 9. BRONZE CENSER, PALACE LANTERN, ANCIENT CYPRESS & APRICOT TREE
// ============================================================================

export function createBronzeCenser(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const bronze = materials.ancientBronze;
  const gold = materials.gildedGold;

  // Stepped octagonal carved marble pedestal
  const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.08, 0.26, 8), materials.whiteMarble);
  ped1.position.y = 0.13;
  g.add(ped1);
  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.36, 8), materials.carvedMarbleLight);
  ped2.position.y = 0.44;
  g.add(ped2);

  // Three cabriole dragon-knee bronze legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.78, 8), bronze);
    leg.position.set(Math.cos(a) * 0.44, 0.98, Math.sin(a) * 0.44);
    g.add(leg);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), gold);
    knee.position.set(Math.cos(a) * 0.46, 1.24, Math.sin(a) * 0.46);
    g.add(knee);
  }

  const bowlPts = [
    new THREE.Vector2(0.0, 1.12),
    new THREE.Vector2(0.56, 1.18),
    new THREE.Vector2(0.78, 1.54),
    new THREE.Vector2(0.70, 1.88),
    new THREE.Vector2(0.82, 2.02),
    new THREE.Vector2(0.60, 2.06),
    new THREE.Vector2(0.48, 2.52),
    new THREE.Vector2(0.24, 2.80),
    new THREE.Vector2(0.0, 2.94),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 18), bronze));

  for (const sx of [-0.76, 0.76]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.058, 7, 14, Math.PI * 1.45), gold);
    ear.position.set(sx, 1.78, 0);
    ear.rotation.z = sx > 0 ? -0.4 : 0.4;
    g.add(ear);
  }

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), gold);
  knob.position.y = 3.04;
  g.add(knob);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

export function createPalaceLantern(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 5), materials.gildedGold);
  cord.position.y = -0.26;
  g.add(cord);

  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.24, 6), materials.crimsonTimber);
  canopy.position.y = -0.58;
  g.add(canopy);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.032, 5, 6), materials.gildedGold);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = -0.69;
  g.add(rim);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.56, 6), materials.lanternGlow);
  body.position.y = -0.98;
  g.add(body);

  // 6 Vertical wooden lantern ribs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.03), materials.crimsonTimber);
    rib.position.set(Math.cos(a) * 0.27, -0.98, Math.sin(a) * 0.27);
    g.add(rib);
  }

  const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.14, 6), materials.gildedGold);
  bottomCap.position.y = -1.31;
  g.add(bottomCap);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.42, 5), materials.crimsonTimber);
  tassel.position.y = -1.58;
  tassel.rotation.x = Math.PI;
  g.add(tassel);

  g.scale.setScalar(scale);
  return g;
}

export function createQufuCypress(
  THREE,
  materials,
  { scale = 1.0, seed = 0, sacredTwisted = false } = {}
) {
  return createSharedAncientCypress(THREE, materials, { scale, seed, sacredTwisted });
}

export function createApricotTree(THREE, materials, { scale = 1.0, seed = 0 } = {}) {
  return createSharedBlossomTree(THREE, materials, {
    scale,
    seed,
    species: 'apricot',
  });
}
