/**
 * Turpan Emin Minaret & Oasis Mosque (`新疆吐鲁番 · 苏公塔（额敏塔）与绿洲礼拜寺 · 西域流派`)
 * Museum-Grade Western Regions Procedural Architectural Craft & Oasis Botanical Primitives v2 (`emin_craft.js`)
 *
 * Close-Up Sculptural Craftsmanship:
 *   - 37.4m Tapering Emin Minaret (`底径10m → 顶径2.8m`) with 15 deeply carved brick-relief bands,
 *     multi-motif 3D instanced brick bosses/chevrons/flutes & 45° corner-tooth sawtooth dentils,
 *     double-arched brick entrance porch with Girih mosaic plaque, carved doors & inner spiral newel,
 *     14 extruded pointed-arch Mashrabiya light slits, 5-tier corbeled cornice, 8-window belvedere & 16-ribbed dome.
 *   - Triple-Recessed Pishtaq Gatehouse with 3-tier muqarnas vault, Girih mosaic spandrels,
 *     stepped arrowhead merlon battlements, fluted lantern corner turrets & bronze-studded carved doors.
 *   - Bilingual Chronicle Stele Pavilion with two-tier carved limestone Sumeru base & wooden guardrail.
 *   - 24-Column Carved Populus Timber Aywan (stepped stalactite capitals, cross-axis scroll brackets,
 *     coffered beam grid, scalloped timber fascia valance & carpets) + 9-Dome Winter Prayer Hall
 *     (semi-octagonal buttress pilasters, projecting wooden rainwater spouts, 8-window clerestory central dome,
 *     ribbed brick domes, shaded South Cloister & 8-spout stone ablution pool with stools).
 *   - Perforated 3D Honeycomb Turpan Yinfang with corner mud-brick pinnacles, harvest ladder & drying racks,
 *     plus gnarled TubeGeometry grapevine pergola with multi-berry faceted grape clusters.
 *   - Zero-Sphere Botanicals: Xinjiang White Poplars, Gnarled Desert Huyangs & Karez Oasis Reed Clusters.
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
 * Helper: creates an extruded wall panel pierced by an authentic Islamic pointed arch opening.
 */
export function createPointedArchOpeningWall(
  THREE,
  { width, height, depth, archWidth, archHeight, springY, material }
) {
  const shape = new THREE.Shape();
  const hw = width * 0.5;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const hole = new THREE.Path();
  const ahw = archWidth * 0.5;
  hole.moveTo(-ahw, 0);
  hole.lineTo(-ahw, springY);
  hole.quadraticCurveTo(-ahw * 0.92, archHeight * 0.88, 0, archHeight);
  hole.quadraticCurveTo(ahw * 0.92, archHeight * 0.88, ahw, springY);
  hole.lineTo(ahw, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth * 0.5);
  return new THREE.Mesh(geo, material);
}

/**
 * Helper: extruded Islamic stepped-arrowhead parapet merlon (`西域阶梯箭垛女儿墙垛口`)
 */
export function createSteppedArrowheadMerlonGeometry(THREE, width = 0.54, height = 0.62, depth = 0.34) {
  const s = new THREE.Shape();
  const hw = width * 0.5;
  s.moveTo(-hw, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, height * 0.34);
  s.lineTo(hw * 0.66, height * 0.34);
  s.lineTo(hw * 0.66, height * 0.64);
  s.lineTo(hw * 0.34, height * 0.64);
  s.lineTo(0, height);
  s.lineTo(-hw * 0.34, height * 0.64);
  s.lineTo(-hw * 0.66, height * 0.64);
  s.lineTo(-hw * 0.66, height * 0.34);
  s.lineTo(-hw, height * 0.34);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

/**
 * Helper: creates an instanced row of stepped-arrowhead Islamic parapet battlements along X or Z.
 */
function createMerlonRow(THREE, material, { length, count, merlonW = 0.54, merlonH = 0.58, depth = 0.34, alongZ = false }) {
  const geo = createSteppedArrowheadMerlonGeometry(THREE, merlonW, merlonH, depth);
  const inst = new THREE.InstancedMesh(geo, material, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) - 0.5 : 0;
    const offset = t * length;
    if (alongZ) {
      dummy.position.set(0, 0, offset);
      dummy.rotation.set(0, Math.PI * 0.5, 0);
    } else {
      dummy.position.set(offset, 0, 0);
      dummy.rotation.set(0, 0, 0);
    }
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

/**
 * Helper: sculpted LatheGeometry Islamic pointed brick dome (`瓜棱砖砌尖穹窿顶`)
 * Supports optional raised meridian brick ribs (`瓜棱肋条`) and glowing drum clerestory windows!
 */
export function createIslamicBrickDome(
  THREE,
  materials,
  {
    radius = 2.6,
    height = 2.4,
    drumHeight = 0.75,
    drumSides = 16,
    finialScale = 1.0,
    ribCount = 12,
    clerestoryWindows = 0,
  } = {}
) {
  const group = new THREE.Group();
  group.name = 'islamic_brick_dome';

  if (drumHeight > 0) {
    // Stepped octagonal/polygonal transition plinth under drum
    const drumBase = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.06, radius * 1.12, Math.min(0.32, drumHeight * 0.35), drumSides),
      materials.turpanBrickDark
    );
    drumBase.position.y = Math.min(0.16, drumHeight * 0.175);
    group.add(drumBase);

    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.01, radius * 1.05, drumHeight, drumSides),
      materials.turpanBrick
    );
    drum.position.y = drumHeight * 0.5;
    group.add(drum);

    // Double corbel cornice ring crowning the drum
    const cornice1 = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.06, radius * 1.02, 0.14, drumSides),
      materials.turpanBrickDark
    );
    cornice1.position.y = drumHeight - 0.04;
    group.add(cornice1);

    const cornice2 = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.09, radius * 1.05, 0.14, drumSides),
      materials.turpanBrick
    );
    cornice2.position.y = drumHeight + 0.08;
    group.add(cornice2);

    // Optional glowing pointed-arch Mashrabiya clerestory windows around tall main dome drum
    if (clerestoryWindows > 0) {
      const winH = Math.min(drumHeight * 0.66, 1.02);
      const winW = Math.min((radius * 2 * Math.PI) / (clerestoryWindows * 2.1), 0.92);
      const frameMeshProto = createPointedArchOpeningWall(THREE, {
        width: winW + 0.34,
        height: winH + 0.24,
        depth: 0.22,
        archWidth: winW * 0.78,
        archHeight: winH * 0.92,
        springY: winH * 0.52,
        material: materials.turpanBrickDark,
      });
      const frameGeo = frameMeshProto.geometry;
      for (let w = 0; w < clerestoryWindows; w++) {
        const a = (w / clerestoryWindows) * Math.PI * 2;
        const winG = new THREE.Group();
        winG.position.set(Math.cos(a) * (radius * 1.02), drumHeight * 0.18, Math.sin(a) * (radius * 1.02));
        winG.rotation.y = -a + Math.PI * 0.5;
        const fMesh = new THREE.Mesh(frameGeo, materials.turpanBrickDark);
        winG.add(fMesh);
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(winW * 0.72, winH * 0.82, 0.08),
          materials.windowGlow
        );
        pane.position.set(0, winH * 0.44, -0.02);
        winG.add(pane);
        group.add(winG);
      }
    }
  }

  // Ogee-pointed Islamic dome silhouette via LatheGeometry
  const domePoint = (t) => {
    const angle = t * (Math.PI * 0.5);
    const r = radius * Math.pow(Math.cos(angle), 0.86);
    const y = Math.sin(angle) * height + Math.pow(t, 3.2) * (height * 0.16);
    return { r: Math.max(0.015, r), y };
  };

  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const p = domePoint(i / steps);
    pts.push(new THREE.Vector2(p.r, p.y));
  }
  const domeGeo = new THREE.LatheGeometry(pts, Math.max(24, ribCount * 2));
  const dome = new THREE.Mesh(domeGeo, materials.mudPlasterWarm);
  dome.position.y = drumHeight;
  group.add(dome);

  // Sculpted raised brick meridian ribs (`瓜棱砖砌穹窿肋条`) via instanced curved tubes
  if (ribCount > 0) {
    const ribPts = [];
    for (let s = 0; s <= 12; s++) {
      const p = domePoint((s / 12) * 0.94);
      ribPts.push(new THREE.Vector3(p.r + 0.015, p.y, 0));
    }
    const ribCurve = new THREE.CatmullRomCurve3(ribPts);
    const ribRad = Math.max(0.032, radius * 0.026);
    const ribGeo = new THREE.TubeGeometry(ribCurve, 12, ribRad, 5, false);
    const ribInst = new THREE.InstancedMesh(ribGeo, materials.turpanBrick, ribCount);
    const dummy = new THREE.Object3D();
    for (let r = 0; r < ribCount; r++) {
      dummy.position.set(0, drumHeight, 0);
      dummy.rotation.set(0, (r / ribCount) * Math.PI * 2, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ribInst.setMatrixAt(r, dummy.matrix);
    }
    ribInst.instanceMatrix.needsUpdate = true;
    ribInst.computeBoundingSphere();
    group.add(ribInst);
  }

  // Sculpted lotus base cap at dome apex
  const apexCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * finialScale, 0.34 * finialScale, 0.16 * finialScale, 12),
    materials.agedBronze
  );
  apexCollar.position.y = drumHeight + height * 1.13;
  group.add(apexCollar);

  // Hammered bronze Islamic bottle & crescent finial (`锻铜宝瓶月牙刹`)
  const finial = createBronzeCrescentFinial(THREE, materials, finialScale);
  finial.position.y = drumHeight + height * 1.15;
  group.add(finial);

  return setShadows(group);
}

/**
 * Chased hammered-bronze Islamic bottle & crescent finial (`锻铜三宝瓶月牙塔刹`) using LatheGeometry.
 */
export function createBronzeCrescentFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  // Sculpted multi-tiered bronze bottle spire profile via LatheGeometry
  const spirePts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.22 * s, 0.04 * s),
    new THREE.Vector2(0.10 * s, 0.16 * s),
    new THREE.Vector2(0.20 * s, 0.34 * s), // Bottom orb
    new THREE.Vector2(0.07 * s, 0.50 * s),
    new THREE.Vector2(0.15 * s, 0.68 * s), // Mid orb
    new THREE.Vector2(0.055 * s, 0.84 * s),
    new THREE.Vector2(0.10 * s, 0.96 * s), // Upper bead
    new THREE.Vector2(0.032 * s, 1.14 * s),
    new THREE.Vector2(0.012 * s, 1.48 * s),
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 14), materials.agedBronze);
  g.add(spire);

  // Crescent moon arc (`新月`)
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.20 * s, 0.034 * s, 8, 20, Math.PI * 1.42),
    materials.piercedBrass
  );
  crescent.position.y = 1.24 * s;
  crescent.rotation.z = Math.PI * 0.79;
  g.add(crescent);

  return g;
}

/**
 * Ornate Pierced Brass Hanging Uyghur Mosque Lantern (`西域镂空雕花黄铜吊灯`)
 */
export function createUyghurHangingLantern(THREE, materials, chainLen = 1.15) {
  const g = new THREE.Group();
  g.name = 'uyghur_hanging_lantern';

  // Ceiling rosette + suspension chain
  const rosette = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.06, 0.07, 8),
    materials.agedBronze
  );
  rosette.position.y = -0.035;
  g.add(rosette);

  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, chainLen, 6),
    materials.agedBronze
  );
  chain.position.y = -chainLen * 0.5;
  g.add(chain);

  // Scalloped ogee brass cupola cap
  const capPts = [
    new THREE.Vector2(0.02, 0.28),
    new THREE.Vector2(0.09, 0.22),
    new THREE.Vector2(0.18, 0.12),
    new THREE.Vector2(0.26, 0.0),
  ];
  const topCap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 6), materials.piercedBrass);
  topCap.position.y = -chainLen - 0.24;
  g.add(topCap);

  // Upper & lower chased brass collar rings
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 6, 6), materials.agedBronze);
  ringTop.rotation.x = Math.PI * 0.5;
  ringTop.position.y = -chainLen - 0.25;
  g.add(ringTop);

  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 6), materials.agedBronze);
  ringBot.rotation.x = Math.PI * 0.5;
  ringBot.position.y = -chainLen - 0.68;
  g.add(ringBot);

  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.125, 0.43, 6),
    materials.lanternGlow
  );
  core.position.y = -chainLen - 0.46;
  g.add(core);

  // 6 pierced corner ribs framing the hexagonal glowing body
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.46, 0.028),
      materials.piercedBrass
    );
    rib.position.set(Math.cos(a) * 0.165, -chainLen - 0.46, Math.sin(a) * 0.165);
    g.add(rib);
  }

  const botCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.22, 6),
    materials.piercedBrass
  );
  botCap.rotation.x = Math.PI;
  botCap.position.y = -chainLen - 0.79;
  g.add(botCap);

  // Hanging bronze drop pendant (`铜坠`)
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.036, 0.16, 6),
    materials.agedBronze
  );
  tassel.rotation.x = Math.PI;
  tassel.position.y = -chainLen - 0.96;
  g.add(tassel);

  return g;
}

/**
 * ============================================================================
 * HERO STRUCTURE 1: EMIN MINARET BASE & 15-BAND GEOMETRIC BRICK SHAFT (Stage 3)
 * True proportions: Base diameter 10.0m (R=5.0m), Top diameter 2.8m (R=1.4m), Shaft top y=31.8m
 * ============================================================================
 */
export function createEminMinaretBaseAndShaft(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'emin_minaret_shaft';

  const baseY = 0;
  const plinthH = 2.24;
  const shaftStartY = plinthH;
  const shaftEndY = 31.8;
  const rStart = 5.02;
  const rEnd = 1.46;

  // 1. Multi-Tier Sculpted Octagonal-to-Circular Masonry Plinth (`阶梯石砖基座`)
  const step0 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.88, 6.08, 0.34, 16),
    materials.stonePlinth
  );
  step0.position.y = baseY + 0.17;
  group.add(step0);

  const step1 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.52, 5.72, 0.48, 24),
    materials.turpanBrickDark
  );
  step1.position.y = baseY + 0.56;
  group.add(step1);

  const step2 = new THREE.Mesh(
    new THREE.CylinderGeometry(5.26, 5.44, 0.52, 32),
    materials.turpanBrick
  );
  step2.position.y = baseY + 1.04;
  group.add(step2);

  // Lower battered drum dado with beveled brick molding collar
  const drumBase = new THREE.Mesh(
    new THREE.CylinderGeometry(rStart + 0.06, 5.24, 0.96, 48),
    materials.turpanBrick
  );
  drumBase.position.y = baseY + 1.76;
  group.add(drumBase);

  const baseCollar = new THREE.Mesh(
    new THREE.TorusGeometry(rStart + 0.08, 0.085, 8, 48),
    materials.turpanBrickDark
  );
  baseCollar.rotation.x = Math.PI * 0.5;
  baseCollar.position.y = shaftStartY - 0.02;
  group.add(baseCollar);

  // Sculpted South-Facing Double-Arched Minaret Entrance Porch (`苏公塔重券尖拱塔门`)
  const entryGroup = new THREE.Group();
  entryGroup.position.set(0, 0.55, 5.05);

  // Outer recessed pointed-arch brick porch wall
  const entryOuter = createPointedArchOpeningWall(THREE, {
    width: 3.45,
    height: 4.35,
    depth: 0.98,
    archWidth: 1.98,
    archHeight: 3.25,
    springY: 2.02,
    material: materials.turpanBrick,
  });
  entryGroup.add(entryOuter);

  // Nested recessed inner pointed arch (`重券内拱`)
  const entryInner = createPointedArchOpeningWall(THREE, {
    width: 2.28,
    height: 3.4,
    depth: 0.52,
    archWidth: 1.48,
    archHeight: 2.65,
    springY: 1.75,
    material: materials.turpanBrickDark,
  });
  entryInner.position.set(0, 0, -0.14);
  entryGroup.add(entryInner);

  // Radial arch voussoir keystone bricks highlighting the outer arch curve (`放射砖券`)
  for (let v = -4; v <= 4; v++) {
    const t = v / 4;
    const vx = t * 1.02;
    const vy = 2.05 + (1 - Math.abs(t) * 0.85) * 1.24;
    const voussoir = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.24, 0.14),
      v === 0 ? materials.turquoiseGlaze : materials.turpanBrickDark
    );
    voussoir.position.set(vx, vy, 0.51);
    voussoir.rotation.z = -t * 0.72;
    entryGroup.add(voussoir);
  }

  // Carved brick frame enclosing Girih turquoise mosaic spandrel plaque (`门额西域八角星琉璃嵌板`)
  const plaqueFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.78, 0.14),
    materials.turpanBrickDark
  );
  plaqueFrame.position.set(0, 3.74, 0.48);
  entryGroup.add(plaqueFrame);

  const plaqueMosaic = new THREE.Mesh(
    new THREE.BoxGeometry(2.58, 0.54, 0.12),
    materials.pishtaqMosaic
  );
  plaqueMosaic.position.set(0, 3.74, 0.53);
  entryGroup.add(plaqueMosaic);

  // Porch stepped cornice + arrowhead merlons crowning the entrance porch
  const porchCornice = new THREE.Mesh(
    new THREE.BoxGeometry(3.68, 0.26, 1.18),
    materials.turpanBrickDark
  );
  porchCornice.position.set(0, 4.46, 0.04);
  entryGroup.add(porchCornice);

  const porchMerlons = createMerlonRow(THREE, materials.turpanBrick, {
    length: 3.05,
    count: 6,
    merlonW: 0.42,
    merlonH: 0.42,
    depth: 0.26,
  });
  porchMerlons.position.set(0, 4.58, 0.42);
  entryGroup.add(porchMerlons);

  // Dark inner staircase chamber + authentic cylindrical brick central newel column + 7 spiral steps!
  const innerChamber = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 2.75, 1.15),
    materials.darkInterior
  );
  innerChamber.position.set(0, 1.38, -0.52);
  entryGroup.add(innerChamber);

  const centralNewel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 2.75, 12),
    materials.turpanBrick
  );
  centralNewel.position.set(0, 1.38, -0.68);
  entryGroup.add(centralNewel);

  for (let s = 0; s < 7; s++) {
    const a = -0.75 + s * 0.42;
    const stair = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.16, 0.34),
      materials.turpanBrickDark
    );
    stair.position.set(Math.sin(a) * 0.42, 0.2 + s * 0.24, -0.66 + Math.cos(a) * 0.42);
    stair.rotation.y = a;
    entryGroup.add(stair);
  }

  // Half-open carved Populus wood tower doors with forged brass knockers & studs
  const doorLeafL = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 2.28, 0.11),
    materials.uyghurDoorPanel
  );
  doorLeafL.position.set(-0.38, 1.15, 0.08);
  entryGroup.add(doorLeafL);

  const doorLeafR = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 2.28, 0.11),
    materials.uyghurDoorPanel
  );
  doorLeafR.position.set(0.45, 1.15, -0.1);
  doorLeafR.rotation.y = -0.64;
  entryGroup.add(doorLeafR);

  for (const [leaf, sign] of [[doorLeafL, 1], [doorLeafR, -1]]) {
    const knocker = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.018, 8, 14),
      materials.agedBronze
    );
    knocker.position.set(sign * 0.22, -0.04, 0.07);
    leaf.add(knocker);
  }

  // Stone threshold steps with stepped brick cheek walls (`青石踏步与垂带`)
  for (let st = 0; st < 3; st++) {
    const sMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.45 + st * 0.25, 0.18, 0.44),
      materials.stonePlinth
    );
    sMesh.position.set(0, -0.09 - st * 0.16, 0.65 + st * 0.38);
    entryGroup.add(sMesh);
  }
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.66, 1.32),
      materials.turpanBrickDark
    );
    cheek.position.set(side * 1.48, -0.16, 0.98);
    entryGroup.add(cheek);
  }
  group.add(entryGroup);

  // 2. 15 Distinct Tapering Brick-Relief Pattern Bands (`十五种深浮雕砖雕几何花纹分段塔身`)
  const bandCount = 15;
  const totalShaftH = shaftEndY - shaftStartY;
  const bandH = totalShaftH / bandCount;

  const dentilMatrices = [];
  const reliefLightMatrices = [];
  const reliefDarkMatrices = [];
  const dummy = new THREE.Object3D();

  const radiusAtY = (y) => {
    const t = Math.max(0, Math.min(1, (y - shaftStartY) / totalShaftH));
    // Authentic gentle convex-to-conical entasis taper (`柔和圆锥收分`)
    return rStart + (rEnd - rStart) * Math.pow(t, 0.94);
  };

  for (let i = 0; i < bandCount; i++) {
    const y0 = shaftStartY + i * bandH;
    const y1 = y0 + bandH;
    const r0 = radiusAtY(y0);
    const r1 = radiusAtY(y1);
    const midY = (y0 + y1) * 0.5;
    const midR = (r0 + r1) * 0.5;

    const bandMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(r1, r0, bandH + 0.015, 52, 1, false),
      materials.brickBandMats[i]
    );
    bandMesh.position.y = midY;
    bandMesh.name = `minaret_brick_band_${i + 1}`;
    group.add(bandMesh);

    // Dual protruding horizontal brick molding collars separating every pattern band
    const collarY = y1;
    const collarR = r1;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(collarR + 0.038, 0.068, 6, 44),
      i % 2 === 0 ? materials.turpanBrickDark : materials.turpanBrick
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = collarY;
    group.add(ring);

    const subRing = new THREE.Mesh(
      new THREE.TorusGeometry(collarR + 0.028, 0.036, 5, 40),
      materials.turpanBrick
    );
    subRing.rotation.x = Math.PI * 0.5;
    subRing.position.y = collarY - 0.19;
    group.add(subRing);

    // 45°-rotated corner-tooth sawtooth dentil bricks ringing every band separator (`立体菱角砖牙`)
    const toothCount = Math.max(20, Math.round(collarR * 13.5));
    for (let k = 0; k < toothCount; k++) {
      const a = (k / toothCount) * Math.PI * 2;
      const rad = collarR + 0.06;
      dummy.position.set(Math.cos(a) * rad, collarY - 0.1, Math.sin(a) * rad);
      dummy.rotation.set(0, -a + Math.PI * 0.25, 0);
      dummy.scale.set(0.15, 0.11, 0.15);
      dummy.updateMatrix();
      dentilMatrices.push(dummy.matrix.clone());
    }

    // Distinct 3D sculptural brick relief geometry per band motif so sunlight rakes across real relief!
    const motif = i % 4;
    if (motif === 0) {
      // Vertical fluted brick pilasters (`立柱瓦楞砖雕`)
      const ribCount = Math.max(14, Math.round(midR * 6.5));
      for (let k = 0; k < ribCount; k++) {
        const a = (k / ribCount) * Math.PI * 2;
        const slopeTilt = Math.atan2(r0 - r1, bandH);
        dummy.position.set(Math.cos(a) * (midR + 0.048), midY, Math.sin(a) * (midR + 0.048));
        dummy.rotation.set(0, -a, slopeTilt);
        dummy.scale.set(0.10, bandH * 0.72, 0.15);
        dummy.updateMatrix();
        reliefLightMatrices.push(dummy.matrix.clone());
      }
    } else if (motif === 1) {
      // Zigzag / chevron raised brick bars (`人字斜砌波浪纹`)
      const chevCount = Math.max(12, Math.round(midR * 5.2));
      for (let k = 0; k < chevCount; k++) {
        const a = (k / chevCount) * Math.PI * 2 + i * 0.17;
        for (const dir of [-1, 1]) {
          const da = a + dir * (Math.PI / chevCount) * 0.42;
          dummy.position.set(Math.cos(da) * (midR + 0.052), midY, Math.sin(da) * (midR + 0.052));
          dummy.rotation.set(0, -da, 0);
          dummy.rotateX(dir * 0.62);
          dummy.scale.set(0.095, 0.11, 0.56);
          dummy.updateMatrix();
          reliefDarkMatrices.push(dummy.matrix.clone());
        }
      }
    } else if (motif === 2) {
      // Nested double-stepped diamond relief medallions (`叠涩重菱格花砖`)
      const diaCount = Math.max(10, Math.round(midR * 4.2));
      for (let k = 0; k < diaCount; k++) {
        const a = (k / diaCount) * Math.PI * 2 + i * 0.25;
        dummy.position.set(Math.cos(a) * (midR + 0.048), midY, Math.sin(a) * (midR + 0.048));
        dummy.rotation.set(0, -a, 0);
        dummy.rotateX(Math.PI * 0.25);
        dummy.scale.set(0.11, 0.44, 0.44);
        dummy.updateMatrix();
        reliefDarkMatrices.push(dummy.matrix.clone());

        // Inner raised diamond boss protruding further out
        dummy.position.set(Math.cos(a) * (midR + 0.088), midY, Math.sin(a) * (midR + 0.088));
        dummy.scale.set(0.08, 0.22, 0.22);
        dummy.updateMatrix();
        reliefLightMatrices.push(dummy.matrix.clone());
      }
    } else {
      // Dual-row interlocking cross/floral brick reliefs (`双排十字团花砖雕`)
      const flCount = Math.max(10, Math.round(midR * 4.5));
      for (let k = 0; k < flCount; k++) {
        const a = (k / flCount) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * (midR + 0.052), midY, Math.sin(a) * (midR + 0.052));
        dummy.rotation.set(0, -a, 0);
        dummy.scale.set(0.10, 0.52, 0.14);
        dummy.updateMatrix();
        reliefLightMatrices.push(dummy.matrix.clone());

        dummy.scale.set(0.10, 0.14, 0.52);
        dummy.updateMatrix();
        reliefDarkMatrices.push(dummy.matrix.clone());
      }
    }
  }

  // Batch-instance all 3D dentils & multi-motif brick reliefs
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  if (dentilMatrices.length > 0) {
    const dentilInst = new THREE.InstancedMesh(boxGeo, materials.turpanBrick, dentilMatrices.length);
    dentilMatrices.forEach((m, idx) => dentilInst.setMatrixAt(idx, m));
    dentilInst.instanceMatrix.needsUpdate = true;
    dentilInst.computeBoundingSphere();
    group.add(dentilInst);
  }
  if (reliefLightMatrices.length > 0) {
    const lightInst = new THREE.InstancedMesh(boxGeo, materials.turpanBrick, reliefLightMatrices.length);
    reliefLightMatrices.forEach((m, idx) => lightInst.setMatrixAt(idx, m));
    lightInst.instanceMatrix.needsUpdate = true;
    lightInst.computeBoundingSphere();
    group.add(lightInst);
  }
  if (reliefDarkMatrices.length > 0) {
    const darkInst = new THREE.InstancedMesh(boxGeo, materials.turpanBrickDark, reliefDarkMatrices.length);
    reliefDarkMatrices.forEach((m, idx) => darkInst.setMatrixAt(idx, m));
    darkInst.instanceMatrix.needsUpdate = true;
    darkInst.computeBoundingSphere();
    group.add(darkInst);
  }

  // 3. Exactly 14 Sculpted Spiraling Pointed-Arch Light Slits (`十四处尖拱花窗螺旋采光窗`)
  const slitFrameProto = createPointedArchOpeningWall(THREE, {
    width: 0.68,
    height: 1.18,
    depth: 0.26,
    archWidth: 0.40,
    archHeight: 0.94,
    springY: 0.56,
    material: materials.turpanBrickDark,
  });
  const slitFrameGeo = slitFrameProto.geometry;

  for (let w = 0; w < 14; w++) {
    const wy = 4.6 + w * 1.88;
    const wr = radiusAtY(wy);
    const angle = 0.55 + w * 1.48;
    const winGroup = new THREE.Group();
    winGroup.name = `minaret_light_slit_${w + 1}`;
    winGroup.position.set(Math.cos(angle) * (wr - 0.01), wy, Math.sin(angle) * (wr - 0.01));
    winGroup.rotation.y = -angle + Math.PI * 0.5;

    // Extruded miniature pointed-arch brick window casing
    const casing = new THREE.Mesh(slitFrameGeo, materials.turpanBrickDark);
    casing.position.y = -0.54;
    winGroup.add(casing);

    // Projecting beveled stone sill
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.11, 0.34),
      materials.stonePlinth
    );
    sill.position.set(0, -0.58, 0.04);
    winGroup.add(sill);

    // Recessed Mashrabiya lattice window pane glowing warmly at dusk
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.84, 0.10),
      materials.windowGlow
    );
    glass.position.set(0, -0.08, -0.02);
    winGroup.add(glass);

    // Fine carved wooden vertical + cross muntin bars
    const mullionV = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.84, 0.14),
      materials.carvedPoplarWood
    );
    mullionV.position.set(0, -0.08, 0.02);
    winGroup.add(mullionV);

    const mullionH = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.036, 0.14),
      materials.carvedPoplarWood
    );
    mullionH.position.set(0, -0.04, 0.02);
    winGroup.add(mullionH);

    group.add(winGroup);
  }

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 2: EMIN MINARET 8-WINDOW BELVEDERE & 16-RIBBED DOME CROWN (Stage 4)
 * Elevates tower from y = 31.65m to total height ~37.4m
 * ============================================================================
 */
export function createEminMinaretCrown(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'emin_minaret_crown';

  const startY = 31.62;

  // 1. 5-Tier Progressive Sawtooth Corbeled Brick Cornice (`五层叠涩菱角牙子挑檐`)
  const corbelDentils = [];
  const dummy = new THREE.Object3D();

  for (let t = 0; t < 5; t++) {
    const rBot = 1.46 + t * 0.095;
    const rTop = rBot + 0.098;
    const tierH = 0.18;
    const ty = startY + t * tierH + tierH * 0.5;
    const tier = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, tierH, 28),
      t % 2 === 0 ? materials.turpanBrickDark : materials.turpanBrick
    );
    tier.position.y = ty;
    group.add(tier);

    // 45°-rotated protruding corner-tooth dentil bricks on tiers 1 & 3
    if (t === 1 || t === 3) {
      const count = 24;
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * (rTop + 0.045), ty, Math.sin(a) * (rTop + 0.045));
        dummy.rotation.set(0, -a + Math.PI * 0.25, 0);
        dummy.scale.set(0.14, 0.14, 0.14);
        dummy.updateMatrix();
        corbelDentils.push(dummy.matrix.clone());
      }
    }
  }

  if (corbelDentils.length > 0) {
    const dInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      materials.turpanBrick,
      corbelDentils.length
    );
    corbelDentils.forEach((m, i) => dInst.setMatrixAt(i, m));
    dInst.instanceMatrix.needsUpdate = true;
    dInst.computeBoundingSphere();
    group.add(dInst);
  }

  // Paired Turquoise & Lapis Glazed Ceramic Collar Rings beneath the belvedere gallery
  const glazeRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.94, 0.052, 8, 32),
    materials.turquoiseGlaze
  );
  glazeRing1.rotation.x = Math.PI * 0.5;
  glazeRing1.position.y = startY + 0.94;
  group.add(glazeRing1);

  const glazeRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.88, 0.038, 8, 32),
    materials.lapisGlaze
  );
  glazeRing2.rotation.x = Math.PI * 0.5;
  glazeRing2.position.y = startY + 0.84;
  group.add(glazeRing2);

  const deckY = startY + 0.98; // ~32.6m
  const belvedereH = 2.48;
  const belvedereR = 1.66;

  // Molded brick gallery parapet plinth
  const parapet = new THREE.Mesh(
    new THREE.CylinderGeometry(belvedereR + 0.14, belvedereR + 0.2, 0.56, 16),
    materials.turpanBrick
  );
  parapet.position.y = deckY + 0.28;
  group.add(parapet);

  // Visible interior brick spiral staircase central core & warm dusk lantern glow inside the belvedere!
  const innerCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, belvedereH - 0.15, 12),
    materials.turpanBrickDark
  );
  innerCore.position.y = deckY + belvedereH * 0.5;
  group.add(innerCore);

  const glowCore = new THREE.Mesh(
    new THREE.CylinderGeometry(belvedereR * 0.64, belvedereR * 0.64, belvedereH - 0.52, 16),
    materials.lanternGlow
  );
  glowCore.position.y = deckY + belvedereH * 0.52;
  group.add(glowCore);

  // 8 Chamfered Brick Piers with Bases & Impost Capitals + 8 Open Pointed Arches + Carved Wooden Window Balustrades
  const archWallProto = createPointedArchOpeningWall(THREE, {
    width: 1.18,
    height: 1.96,
    depth: 0.34,
    archWidth: 0.82,
    archHeight: 1.66,
    springY: 1.05,
    material: materials.turpanBrickDark,
  });
  const archWallGeo = archWallProto.geometry;

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.cos(a) * belvedereR;
    const pz = Math.sin(a) * belvedereR;

    const pier = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.27, belvedereH, 8),
      materials.turpanBrick
    );
    pier.position.set(px, deckY + belvedereH * 0.5, pz);
    pier.rotation.y = -a + Math.PI / 8;
    group.add(pier);

    // Impost capital ring on each belvedere pier
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.18, 8),
      materials.turpanBrickDark
    );
    cap.position.set(px, deckY + 1.56, pz);
    group.add(cap);

    const midA = a + Math.PI / 8;
    const dist = belvedereR * Math.cos(Math.PI / 8);
    const archWall = new THREE.Mesh(archWallGeo, materials.turpanBrickDark);
    archWall.position.set(Math.cos(midA) * dist, deckY + 0.52, Math.sin(midA) * dist);
    archWall.rotation.y = -midA + Math.PI * 0.5;
    group.add(archWall);

    // Carved wooden Mashrabiya balustrade screen at lower half of each open window
    const bal = new THREE.Mesh(
      new THREE.BoxGeometry(0.80, 0.44, 0.08),
      materials.carvedPoplarWood
    );
    bal.position.set(Math.cos(midA) * dist, deckY + 0.74, Math.sin(midA) * dist);
    bal.rotation.y = -midA + Math.PI * 0.5;
    group.add(bal);
  }

  // Stepped crown eave collar
  const topCollar1 = new THREE.Mesh(
    new THREE.CylinderGeometry(belvedereR + 0.22, belvedereR + 0.14, 0.18, 16),
    materials.turpanBrickDark
  );
  topCollar1.position.y = deckY + belvedereH + 0.08;
  group.add(topCollar1);

  const topCollar2 = new THREE.Mesh(
    new THREE.CylinderGeometry(belvedereR + 0.30, belvedereR + 0.20, 0.20, 16),
    materials.turpanBrick
  );
  topCollar2.position.y = deckY + belvedereH + 0.26;
  group.add(topCollar2);

  // 16-Ribbed Fluted Brick Dome (`十六瓣瓜棱砖砌穹窿顶`) + Chased Bronze Crescent Finial (~37.4m total height)
  const dome = createIslamicBrickDome(THREE, materials, {
    radius: 1.58,
    height: 1.52,
    drumHeight: 0.24,
    drumSides: 16,
    finialScale: 0.94,
    ribCount: 16,
  });
  dome.position.y = deckY + belvedereH + 0.34;
  group.add(dome);

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 3: PISHTAQ POINTED-ARCH ENTRANCE GATEHOUSE (Stage 2)
 * Triple-recessed pointed iwan, 3-tier muqarnas vault, Girih mosaic spandrels,
 * stepped arrowhead battlements, fluted lantern corner turrets & bronze-studded carved doors!
 * ============================================================================
 */
export function createPishtaqEntranceGate(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'pishtaq_entrance_gate';

  const W = 11.6;
  const H = 10.4;
  const D = 3.6;

  // Two-tier stepped stone & brick threshold plinth
  const plinthLower = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.8, 0.24, D + 1.6),
    materials.stonePlinth
  );
  plinthLower.position.y = 0.12;
  group.add(plinthLower);

  const plinthUpper = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.1, 0.26, D + 0.9),
    materials.turpanBrickDark
  );
  plinthUpper.position.y = 0.36;
  group.add(plinthUpper);

  // 1. Main Outer Pointed-Arch Pishtaq Facade Wall
  const outerPortal = createPointedArchOpeningWall(THREE, {
    width: W,
    height: H,
    depth: D,
    archWidth: 5.1,
    archHeight: 7.55,
    springY: 4.35,
    material: materials.turpanBrick,
  });
  outerPortal.position.y = 0.46;
  group.add(outerPortal);

  // 2. Stepped Mid-Arch Lining inside the Iwan (`中层重券尖拱`)
  const midPortal = createPointedArchOpeningWall(THREE, {
    width: 5.4,
    height: 7.8,
    depth: 1.5,
    archWidth: 4.3,
    archHeight: 6.75,
    springY: 3.9,
    material: materials.turpanBrickDark,
  });
  midPortal.position.set(0, 0.46, 0.18);
  group.add(midPortal);

  // 3-Tier Stepped Muqarnas Corbel Honeycombing inside the upper Iwan vault (`叠涩钟乳券顶`)
  for (let tier = 0; tier < 3; tier++) {
    const ty = 5.45 + tier * 0.56;
    const span = 2.05 - tier * 0.48;
    const cells = 5 - tier;
    for (let c = 0; c < cells; c++) {
      const f = cells > 1 ? c / (cells - 1) - 0.5 : 0;
      const cx = f * span * 2;
      const cz = 0.15 + Math.cos(f * Math.PI) * (0.48 - tier * 0.08);
      const cell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.34, 0.48, 6),
        tier % 2 === 0 ? materials.mudPlasterWarm : materials.turpanBrick
      );
      cell.position.set(cx, ty, cz);
      group.add(cell);
    }
  }

  // 3. Recessed Inner Doorway Wall + Transom Wooden Mashrabiya Fanlight
  const innerDoorWall = createPointedArchOpeningWall(THREE, {
    width: 5.1,
    height: 7.4,
    depth: 0.72,
    archWidth: 3.15,
    archHeight: 4.35,
    springY: 2.7,
    material: materials.turpanBrickDark,
  });
  innerDoorWall.position.set(0, 0.46, -0.58);
  group.add(innerDoorWall);

  // Carved wooden transom lattice screen glowing softly above the door lintel
  const transom = new THREE.Mesh(
    new THREE.BoxGeometry(2.95, 1.05, 0.14),
    materials.windowGlow
  );
  transom.position.set(0, 4.18, -0.62);
  group.add(transom);

  // Carved Double-Leaf Populus Wood Doors (`胡杨木雕花双扇大门`) with forged bronze studs & ring knockers
  const leftDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 3.85, 0.15),
    materials.uyghurDoorPanel
  );
  leftDoor.position.set(-0.95, 2.38, -0.74);
  leftDoor.rotation.y = 0.48;
  group.add(leftDoor);

  const rightDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 3.85, 0.15),
    materials.uyghurDoorPanel
  );
  rightDoor.position.set(0.95, 2.38, -0.74);
  rightDoor.rotation.y = -0.48;
  group.add(rightDoor);

  const studGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.04, 6);
  studGeo.rotateX(Math.PI * 0.5);
  for (const leaf of [leftDoor, rightDoor]) {
    const isLeft = leaf === leftDoor;
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.03, 8),
      materials.piercedBrass
    );
    plate.rotation.x = Math.PI * 0.5;
    plate.position.set(isLeft ? 0.36 : -0.36, -0.08, 0.085);
    leaf.add(plate);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.024, 8, 16),
      materials.agedBronze
    );
    ring.position.set(isLeft ? 0.36 : -0.36, -0.14, 0.11);
    leaf.add(ring);

    // 2 rows of 4 forged bronze door studs
    for (let ry = 0; ry < 3; ry++) {
      for (let rx = -1; rx <= 1; rx++) {
        const stud = new THREE.Mesh(studGeo, materials.agedBronze);
        stud.position.set(rx * 0.44, -1.25 + ry * 1.25, 0.085);
        leaf.add(stud);
      }
    }
  }

  // 4. Sculpted Brick Molding Frames + Silk Road Girih Mosaic Brow Plaque (`皮什塔克琉璃砖雕门额`)
  const browFrame = new THREE.Mesh(
    new THREE.BoxGeometry(W - 1.2, 1.56, 0.20),
    materials.turpanBrickDark
  );
  browFrame.position.set(0, H - 0.62, D * 0.5 + 0.03);
  group.add(browFrame);

  const browMosaic = new THREE.Mesh(
    new THREE.BoxGeometry(W - 1.65, 1.18, 0.16),
    materials.pishtaqMosaic
  );
  browMosaic.position.set(0, H - 0.62, D * 0.5 + 0.09);
  group.add(browMosaic);

  // Outer rectangular framing pilasters outlining the tall Pishtaq facade
  for (const side of [-1, 1]) {
    const outerPilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, H, 0.24),
      materials.turpanBrickDark
    );
    outerPilaster.position.set(side * (W * 0.5 - 0.24), H * 0.5 + 0.46, D * 0.5 + 0.06);
    group.add(outerPilaster);

    const innerPilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 7.8, 0.22),
      materials.turpanBrickDark
    );
    innerPilaster.position.set(side * 2.86, 4.35, D * 0.5 + 0.05);
    group.add(innerPilaster);
  }

  // Twin recessed pointed-arch blind niches & Girih mosaic inlays on both flanking piers
  const pierNicheProto = createPointedArchOpeningWall(THREE, {
    width: 1.85,
    height: 2.65,
    depth: 0.28,
    archWidth: 1.16,
    archHeight: 2.05,
    springY: 1.25,
    material: materials.turpanBrickDark,
  });
  const pierNicheGeo = pierNicheProto.geometry;

  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 2; tier++) {
      const ny = 0.85 + tier * 3.45;
      const niche = new THREE.Mesh(pierNicheGeo, materials.turpanBrickDark);
      niche.position.set(side * 4.18, ny, D * 0.5 + 0.02);
      group.add(niche);

      const inset = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 1.58, 0.10),
        tier === 1 ? materials.pishtaqMosaic : materials.turpanBrick
      );
      inset.position.set(side * 4.18, ny + 0.86, D * 0.5 - 0.06);
      group.add(inset);

      const star = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.48, 0.12),
        tier === 1 ? materials.turquoiseGlaze : materials.lapisGlaze
      );
      star.rotation.z = Math.PI * 0.25;
      star.position.set(side * 4.18, ny + 2.38, D * 0.5 + 0.12);
      group.add(star);
    }

    // 5. Fluted Engaged Corner Brick Turrets with Miniature 6-Pier Lantern Drums & Ribbed Cupolas!
    const turretX = side * (W * 0.5 + 0.42);
    const turretZ = D * 0.22;
    const turretH = H + 1.1;

    const turretPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.96, 1.2, 12),
      materials.turpanBrickDark
    );
    turretPlinth.position.set(turretX, 0.65, turretZ);
    group.add(turretPlinth);

    const turretShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.80, turretH, 18),
      materials.brickBandMats[side === 1 ? 6 : 2]
    );
    turretShaft.position.set(turretX, turretH * 0.5 + 0.46, turretZ);
    group.add(turretShaft);

    // 3 decorative corbel + turquoise glaze collar bands ringing each turret
    for (const [ry, mat] of [
      [4.2, materials.turpanBrickDark],
      [7.8, materials.turpanBrickDark],
      [H + 1.32, materials.turquoiseGlaze],
    ]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 6, 20), mat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(turretX, ry, turretZ);
      group.add(ring);
    }

    // Miniature 6-pier open arched lantern drum atop each corner turret
    const lDrumY = H + 1.48;
    const lDrumH = 1.05;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const lPier = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.09, lDrumH, 6),
        materials.turpanBrick
      );
      lPier.position.set(turretX + Math.cos(a) * 0.54, lDrumY + lDrumH * 0.5, turretZ + Math.sin(a) * 0.54);
      group.add(lPier);
    }
    const lCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, lDrumH * 0.78, 8),
      materials.lanternGlow
    );
    lCore.position.set(turretX, lDrumY + lDrumH * 0.48, turretZ);
    group.add(lCore);

    const cupola = createIslamicBrickDome(THREE, materials, {
      radius: 0.66,
      height: 0.92,
      drumHeight: 0.22,
      drumSides: 12,
      finialScale: 0.48,
      ribCount: 12,
    });
    cupola.position.set(turretX, lDrumY + lDrumH, turretZ);
    group.add(cupola);
  }

  // Stepped brick crown cornice + instanced stepped arrowhead merlon battlements (`阶梯箭垛女儿墙`)
  const topCornice = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.64, 0.42, D + 0.46),
    materials.turpanBrickDark
  );
  topCornice.position.y = H + 0.62;
  group.add(topCornice);

  const frontMerlons = createMerlonRow(THREE, materials.turpanBrick, {
    length: W - 0.8,
    count: 17,
    merlonW: 0.52,
    merlonH: 0.62,
    depth: 0.34,
  });
  frontMerlons.position.set(0, H + 0.82, D * 0.5 - 0.16);
  group.add(frontMerlons);

  const backMerlons = frontMerlons.clone();
  backMerlons.position.z = -D * 0.5 + 0.16;
  group.add(backMerlons);

  // Hanging pierced brass lantern centered inside the high Pishtaq iwan vault
  const lantern = createUyghurHangingLantern(THREE, materials, 1.48);
  lantern.position.set(0, 7.15, 0.62);
  group.add(lantern);

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 4: CHINESE & CHAGATAI UYGHUR BILINGUAL STELE PAVILION (Stage 2)
 * ============================================================================
 */
export function createBilingualStelePavilion(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'bilingual_stele_pavilion';

  // Two-tier stepped stone & brick pavilion dais
  const base1 = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.24, 4.9),
    materials.stonePlinth
  );
  base1.position.y = 0.12;
  group.add(base1);

  const base2 = new THREE.Mesh(
    new THREE.BoxGeometry(4.45, 0.32, 4.45),
    materials.turpanBrickDark
  );
  base2.position.y = 0.38;
  group.add(base2);

  // 4 Open Pointed-Arch Brick Sides + 4 Chamfered Corner Piers with Impost Moldings
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5;
    const wall = createPointedArchOpeningWall(THREE, {
      width: 3.64,
      height: 4.18,
      depth: 0.48,
      archWidth: 2.24,
      archHeight: 3.3,
      springY: 2.08,
      material: materials.turpanBrick,
    });
    wall.position.set(Math.sin(a) * 1.68, 0.52, Math.cos(a) * 1.68);
    wall.rotation.y = a;
    group.add(wall);

    // Merlon battlements along each face
    const row = createMerlonRow(THREE, materials.turpanBrick, {
      length: 3.3,
      count: 6,
      merlonW: 0.42,
      merlonH: 0.44,
      depth: 0.26,
    });
    row.position.set(Math.sin(a) * 1.82, 4.78, Math.cos(a) * 1.82);
    row.rotation.y = a;
    group.add(row);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.32, 4.25, 8),
        materials.turpanBrickDark
      );
      col.position.set(sx * 1.88, 2.65, sz * 1.88);
      group.add(col);
    }
  }

  // Cornice + 12-ribbed brick dome + turquoise collar crowning the stele pavilion
  const pavCornice = new THREE.Mesh(
    new THREE.BoxGeometry(4.15, 0.24, 4.15),
    materials.turpanBrickDark
  );
  pavCornice.position.y = 4.68;
  group.add(pavCornice);

  const dome = createIslamicBrickDome(THREE, materials, {
    radius: 1.56,
    height: 1.48,
    drumHeight: 0.42,
    drumSides: 12,
    finialScale: 0.54,
    ribCount: 12,
  });
  dome.position.y = 4.78;
  group.add(dome);

  const glazeRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.62, 0.045, 6, 24),
    materials.turquoiseGlaze
  );
  glazeRing.rotation.x = Math.PI * 0.5;
  glazeRing.position.y = 5.14;
  group.add(glazeRing);

  // Two-tier Carved Limestone Sumeru Pedestal (`双层青石须弥碑座`)
  const pedLower = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 0.26, 0.88),
    materials.stonePlinth
  );
  pedLower.position.y = 0.66;
  group.add(pedLower);

  const pedWaist = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.22, 0.64),
    materials.turpanBrickDark
  );
  pedWaist.position.y = 0.88;
  group.add(pedWaist);

  const pedUpper = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.20, 0.78),
    materials.stonePlinth
  );
  pedUpper.position.y = 1.08;
  group.add(pedUpper);

  // The historic 1777 Bilingual Chronicle Stele (Chinese on +Z face, Chagatai Uyghur on -Z face)
  const steleBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 2.38, 0.24),
    [
      materials.stonePlinth,
      materials.stonePlinth,
      materials.stonePlinth,
      materials.stonePlinth,
      materials.bilingualSteleChinese,
      materials.bilingualSteleUyghur,
    ]
  );
  steleBody.position.y = 2.36;
  steleBody.name = 'emin_bilingual_stele_slab';
  group.add(steleBody);

  // Carved pointed-arch limestone stele crown (`尖拱青石碑额`)
  const capShape = new THREE.Shape();
  capShape.moveTo(-0.62, 0);
  capShape.lineTo(0.62, 0);
  capShape.quadraticCurveTo(0.56, 0.42, 0, 0.66);
  capShape.quadraticCurveTo(-0.56, 0.42, -0.62, 0);
  const capGeo = new THREE.ExtrudeGeometry(capShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  capGeo.translate(0, 0, -0.14);
  const cap = new THREE.Mesh(capGeo, materials.stonePlinth);
  cap.position.y = 3.52;
  group.add(cap);

  // Low carved wooden protective corner bollards around the stele
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.86, 6),
        materials.carvedPoplarWood
      );
      post.position.set(sx * 1.15, 0.95, sz * 1.15);
      group.add(post);
    }
  }

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 5: THOUSAND-WORSHIPPER OASIS MOSQUE (Stage 5)
 *   - East Open Summer Aywan (`二十四柱阿以旺夏殿`): stepped stone plinths, lotus bases,
 *     stalactite carved capitals, orthogonal cross-axis scroll brackets (`十字雀替`),
 *     coffered beam grid (`井字穿枋`), protruding poplar rafter tails, scalloped fascia valance & carpets.
 *   - West 9-Dome Winter Prayer Hall (`九连穹顶冬季大殿`): semi-octagonal mud-brick buttress pilasters,
 *     stepped arrowhead battlements, projecting wooden rainwater spouts (`胡杨木伸出排水槽`),
 *     8-window clerestory central dome + 16-ribbed brick domes, Mashrabiya lattice doors & Mihrab apse.
 *   - Shaded South Cloister & 8-Spout Octagonal Stone Ablution Pool with Stone Stools.
 * ============================================================================
 */
export function createOasisMosqueComplex(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'oasis_mosque_complex';
  const lanternPivots = [];

  // Shared raised terracotta brick terrace with stone curb edge (`礼拜寺高台基座`)
  const terrace = new THREE.Mesh(
    new THREE.BoxGeometry(31.8, 0.68, 25.4),
    materials.turpanBrickDark
  );
  terrace.position.set(-7.6, 0.34, -3.5);
  group.add(terrace);

  const terraceCurb = new THREE.Mesh(
    new THREE.BoxGeometry(32.05, 0.14, 25.65),
    materials.stonePlinth
  );
  terraceCurb.position.set(-7.6, 0.64, -3.5);
  group.add(terraceCurb);

  // Three wide stone-edged brick steps along the east front
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.22, 23.8),
      s === 0 ? materials.stonePlinth : materials.turpanBrick
    );
    step.position.set(8.46 + s * 0.44, 0.56 - s * 0.22, -3.5);
    group.add(step);
  }

  // -------------------------------------------------------------------------
  // A. EAST OPEN SUMMER AYWAN COLONNADE (`二十四柱雕刻胡杨木阿以旺夏殿`)
  // -------------------------------------------------------------------------
  const aywanBaseY = 0.71;
  const colH = 5.25;
  const colXs = [-0.6, 2.2, 5.0, 7.4];
  const colZs = [-14.2, -9.9, -5.6, -1.3, 3.0, 7.3]; // 4 x 6 = 24 columns!

  const countCols = colXs.length * colZs.length;
  const plinthLowGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.24, 8);
  const plinthHighGeo = new THREE.CylinderGeometry(0.24, 0.30, 0.24, 8);
  const lotusBaseGeo = new THREE.CylinderGeometry(0.21, 0.27, 0.22, 8);
  const shaftGeo = new THREE.CylinderGeometry(0.165, 0.205, colH - 1.24, 8);
  const capTier1Geo = new THREE.CylinderGeometry(0.28, 0.175, 0.22, 8);
  const capTier2Geo = new THREE.CylinderGeometry(0.40, 0.26, 0.26, 8);
  const capTier3Geo = new THREE.BoxGeometry(0.56, 0.14, 0.56);
  const bracketZGeo = new THREE.BoxGeometry(0.20, 0.28, 1.56);
  const bracketXGeo = new THREE.BoxGeometry(1.42, 0.26, 0.20);

  const instPlinthLow = new THREE.InstancedMesh(plinthLowGeo, materials.stonePlinth, countCols);
  const instPlinthHigh = new THREE.InstancedMesh(plinthHighGeo, materials.stonePlinth, countCols);
  const instLotus = new THREE.InstancedMesh(lotusBaseGeo, materials.carvedPoplarWood, countCols);
  const instShaft = new THREE.InstancedMesh(shaftGeo, materials.carvedPoplarWood, countCols);
  const instCap1 = new THREE.InstancedMesh(capTier1Geo, materials.carvedPoplarWood, countCols);
  const instCap2 = new THREE.InstancedMesh(capTier2Geo, materials.timberBeamLight, countCols);
  const instCap3 = new THREE.InstancedMesh(capTier3Geo, materials.carvedPoplarWood, countCols);
  const instBracketZ = new THREE.InstancedMesh(bracketZGeo, materials.timberBeamLight, countCols);
  const instBracketX = new THREE.InstancedMesh(bracketXGeo, materials.timberBeamLight, countCols);

  const dummy = new THREE.Object3D();
  let cIdx = 0;
  for (const cx of colXs) {
    for (const cz of colZs) {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.set(cx, aywanBaseY + 0.12, cz);
      dummy.updateMatrix();
      instPlinthLow.setMatrixAt(cIdx, dummy.matrix);

      dummy.position.set(cx, aywanBaseY + 0.34, cz);
      dummy.updateMatrix();
      instPlinthHigh.setMatrixAt(cIdx, dummy.matrix);

      dummy.position.set(cx, aywanBaseY + 0.55, cz);
      dummy.updateMatrix();
      instLotus.setMatrixAt(cIdx, dummy.matrix);

      dummy.position.set(cx, aywanBaseY + 0.66 + (colH - 1.24) * 0.5, cz);
      dummy.updateMatrix();
      instShaft.setMatrixAt(cIdx, dummy.matrix);

      // 3-tier stalactite stepped Uyghur capital (`三层叠涩木柱头`)
      dummy.position.set(cx, aywanBaseY + colH - 0.52, cz);
      dummy.updateMatrix();
      instCap1.setMatrixAt(cIdx, dummy.matrix);

      dummy.position.set(cx, aywanBaseY + colH - 0.29, cz);
      dummy.updateMatrix();
      instCap2.setMatrixAt(cIdx, dummy.matrix);

      dummy.position.set(cx, aywanBaseY + colH - 0.10, cz);
      dummy.updateMatrix();
      instCap3.setMatrixAt(cIdx, dummy.matrix);

      // Orthogonal cross-axis carved scroll brackets (`十字木雕雀替`)
      dummy.position.set(cx, aywanBaseY + colH - 0.02, cz);
      dummy.updateMatrix();
      instBracketZ.setMatrixAt(cIdx, dummy.matrix);
      instBracketX.setMatrixAt(cIdx, dummy.matrix);

      cIdx++;
    }
  }
  for (const inst of [
    instPlinthLow, instPlinthHigh, instLotus, instShaft,
    instCap1, instCap2, instCap3, instBracketZ, instBracketX,
  ]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  }

  // Coffered Timber Beam Grid (`阿以旺井字木大梁穿枋`) beneath painted coffered ceiling
  const aywanRoofY = aywanBaseY + colH + 0.18;
  for (const cx of colXs) {
    const longBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.32, 23.6),
      materials.carvedPoplarWood
    );
    longBeam.position.set(cx, aywanRoofY - 0.14, -3.5);
    group.add(longBeam);
  }
  for (const cz of colZs) {
    const crossBeam = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.28, 0.22),
      materials.carvedPoplarWood
    );
    crossBeam.position.set(3.2, aywanRoofY - 0.14, cz);
    group.add(crossBeam);
  }

  // Painted Uyghur Coffered Timber Ceiling (`彩绘平棋藻井天花`) & Earthen Roof Deck
  const ceilingUnderside = new THREE.Mesh(
    new THREE.BoxGeometry(10.3, 0.18, 24.4),
    materials.cofferedCeiling
  );
  ceilingUnderside.position.set(3.15, aywanRoofY + 0.04, -3.5);
  group.add(ceilingUnderside);

  const aywanRoofDeck = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.54, 24.6),
    materials.mudPlaster
  );
  aywanRoofDeck.position.set(3.15, aywanRoofY + 0.39, -3.5);
  group.add(aywanRoofDeck);

  // Carved East Eave Frieze + Protruding Poplar Rafter Tails (`挑檐圆木椽头`) + Scalloped Hanging Valance (`木雕垂莲牙板`)
  const friezeBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.44, 24.7),
    materials.carvedPoplarWood
  );
  friezeBeam.position.set(8.2, aywanRoofY + 0.16, -3.5);
  group.add(friezeBeam);

  // 34 protruding carved poplar rafter tails along the east Aywan eave
  const rafterCount = 34;
  const rafterGeo = new THREE.CylinderGeometry(0.065, 0.072, 1.15, 7);
  rafterGeo.rotateZ(Math.PI * 0.5);
  const rafterInst = new THREE.InstancedMesh(rafterGeo, materials.timberBeamLight, rafterCount);
  for (let r = 0; r < rafterCount; r++) {
    const rz = -15.2 + (r / (rafterCount - 1)) * 23.4;
    dummy.position.set(8.22, aywanRoofY + 0.22, rz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rafterInst.setMatrixAt(r, dummy.matrix);
  }
  rafterInst.instanceMatrix.needsUpdate = true;
  rafterInst.computeBoundingSphere();
  group.add(rafterInst);

  // Scalloped wooden hanging fascia drops along the outer east Aywan colonnade (`维吾尔雕花木垂莲`)
  const dropGeo = new THREE.ConeGeometry(0.11, 0.34, 4);
  dropGeo.rotateX(Math.PI);
  const dropCount = 30;
  const dropInst = new THREE.InstancedMesh(dropGeo, materials.timberBeamLight, dropCount);
  for (let d = 0; d < dropCount; d++) {
    const dz = -14.8 + (d / (dropCount - 1)) * 22.6;
    dummy.position.set(8.28, aywanRoofY - 0.18, dz);
    dummy.rotation.set(0, Math.PI * 0.25, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dropInst.setMatrixAt(d, dummy.matrix);
  }
  dropInst.instanceMatrix.needsUpdate = true;
  dropInst.computeBoundingSphere();
  group.add(dropInst);

  // Turquoise glazed trim + brick parapet + stepped arrowhead merlons crowning the Aywan east eave
  const aywanParapetE = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.56, 24.7),
    materials.turpanBrick
  );
  aywanParapetE.position.set(8.18, aywanRoofY + 0.90, -3.5);
  group.add(aywanParapetE);

  const aywanTileTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.18, 24.2),
    materials.turquoiseGlaze
  );
  aywanTileTrim.position.set(8.38, aywanRoofY + 0.72, -3.5);
  group.add(aywanTileTrim);

  const aywanMerlons = createMerlonRow(THREE, materials.turpanBrick, {
    length: 23.6,
    count: 30,
    merlonW: 0.50,
    merlonH: 0.48,
    depth: 0.28,
    alongZ: true,
  });
  aywanMerlons.position.set(8.18, aywanRoofY + 1.16, -3.5);
  group.add(aywanMerlons);

  // Woven Hotan / Turpan Prayer Carpets (`和田花毡礼拜毯`) laid across the Aywan floor
  for (let row = 0; row < 3; row++) {
    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.25, 20.8),
      materials.prayerCarpet
    );
    carpet.rotation.x = -Math.PI * 0.5;
    carpet.position.set(0.75 + row * 2.75, aywanBaseY + 0.025, -3.5);
    group.add(carpet);
  }

  // 5 Hanging pierced brass mosque lanterns inside the east Aywan bays (animated sway!)
  for (let i = 0; i < 5; i++) {
    const lz = -12.05 + i * 4.3;
    const pivot = new THREE.Group();
    pivot.position.set(6.25, aywanRoofY - 0.04, lz);
    const lantern = createUyghurHangingLantern(THREE, materials, 1.08);
    pivot.add(lantern);
    group.add(pivot);
    lanternPivots.push({ pivot, phase: i * 1.15 });
  }

  // -------------------------------------------------------------------------
  // B. WEST 9-DOME WINTER PRAYER HALL (`九连穹顶冬季祈祷大殿`)
  // -------------------------------------------------------------------------
  const hallW = 21.0;
  const hallL = 24.2;
  const hallH = 6.85;
  const hallCX = -12.3;
  const hallCZ = -3.5;

  const hallBody = new THREE.Mesh(
    new THREE.BoxGeometry(hallW, hallH, hallL),
    materials.mudPlaster
  );
  hallBody.position.set(hallCX, aywanBaseY + hallH * 0.5, hallCZ);
  hallBody.name = 'winter_prayer_hall_body';
  group.add(hallBody);

  // Battered lower mud-brick dado skirting around the winter hall base
  const hallSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 0.58, 1.62, hallL + 0.58),
    materials.turpanBrickDark
  );
  hallSkirt.position.set(hallCX, aywanBaseY + 0.81, hallCZ);
  group.add(hallSkirt);

  // Crown parapet molding + stepped arrowhead merlons ringing the entire Winter Hall roof!
  const roofRim = new THREE.Mesh(
    new THREE.BoxGeometry(hallW + 0.46, 0.58, hallL + 0.46),
    materials.turpanBrick
  );
  roofRim.position.set(hallCX, aywanBaseY + hallH + 0.24, hallCZ);
  group.add(roofRim);

  const hallMerlonY = aywanBaseY + hallH + 0.52;
  for (const side of [-1, 1]) {
    const nsRow = createMerlonRow(THREE, materials.turpanBrick, {
      length: hallW - 0.6,
      count: 26,
      merlonW: 0.50,
      merlonH: 0.52,
      depth: 0.30,
    });
    nsRow.position.set(hallCX, hallMerlonY, hallCZ + side * (hallL * 0.5 + 0.08));
    group.add(nsRow);

    const ewRow = createMerlonRow(THREE, materials.turpanBrick, {
      length: hallL - 0.6,
      count: 30,
      merlonW: 0.50,
      merlonH: 0.52,
      depth: 0.30,
      alongZ: true,
    });
    ewRow.position.set(hallCX + side * (hallW * 0.5 + 0.08), hallMerlonY, hallCZ);
    group.add(ewRow);
  }

  // Projecting Semi-Octagonal Mud-Brick Buttress Pilasters (`半八角生土扶壁柱`) & Wooden Rainwater Spouts (`胡杨木排水槽`)
  for (const side of [-1, 1]) {
    const fz = hallCZ + side * (hallL * 0.5 + 0.16);
    for (let k = -3; k <= 3; k++) {
      const px = hallCX + k * 3.45;
      const buttress = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.44, hallH + 0.52, 6),
        materials.turpanBrickDark
      );
      buttress.position.set(px, aywanBaseY + (hallH + 0.52) * 0.5, fz + side * 0.08);
      group.add(buttress);
    }

    // 4 Authentic projecting carved Populus timber rainwater spouts along north & south roof eaves
    for (let sp = -1.5; sp <= 1.5; sp += 1) {
      const spout = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.18, 1.35),
        materials.carvedPoplarWood
      );
      spout.position.set(hallCX + sp * 5.2, aywanBaseY + hallH + 0.14, fz + side * 0.58);
      group.add(spout);
    }

    // Blind pointed-arch wall arcades + recessed glowing Mashrabiya clerestory windows
    for (let k = -2; k <= 2; k++) {
      const kx = hallCX + k * 3.45;
      const blindArch = createPointedArchOpeningWall(THREE, {
        width: 3.1,
        height: 4.55,
        depth: 0.36,
        archWidth: 1.85,
        archHeight: 3.35,
        springY: 2.05,
        material: materials.turpanBrick,
      });
      blindArch.position.set(kx, aywanBaseY + 1.55, fz);
      group.add(blindArch);

      if (Math.abs(k) !== 1) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(1.18, 1.68, 0.16),
          materials.windowGlow
        );
        win.position.set(kx, aywanBaseY + 3.25, fz - side * 0.08);
        group.add(win);
      }
    }
  }

  // 3 Grand Recessed Pointed-Arch Entrance Portals linking Aywan -> Winter Hall (with Girih mosaic spandrels & Mashrabiya doors)
  for (let p = -1; p <= 1; p++) {
    const pz = hallCZ + p * 6.4;
    const portalFrame = createPointedArchOpeningWall(THREE, {
      width: 4.35,
      height: 5.1,
      depth: 0.68,
      archWidth: 2.45,
      archHeight: 3.85,
      springY: 2.4,
      material: materials.turpanBrick,
    });
    portalFrame.rotation.y = Math.PI * 0.5;
    portalFrame.position.set(-1.62, aywanBaseY, pz);
    group.add(portalFrame);

    // Girih mosaic spandrel plaque crowning the central mosque portal
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.68, 3.6),
      materials.pishtaqMosaic
    );
    plaque.position.set(-1.28, aywanBaseY + 4.46, pz);
    group.add(plaque);

    // Warm dusk-glowing carved Uyghur Mashrabiya lattice screen inside each portal
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 3.7, 2.38),
      materials.windowGlow
    );
    screen.position.set(-1.82, aywanBaseY + 1.88, pz);
    group.add(screen);
  }

  // West Qibla Wall projecting Mihrab Sanctuary Apse (`西墙米哈拉布圣龛`) with exterior blind arches & ribbed half-dome
  const apseX = hallCX - hallW * 0.5;
  const mihrabApse = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.98, 6.25, 12, 1, false, Math.PI * 0.5, Math.PI),
    materials.turpanBrick
  );
  mihrabApse.position.set(apseX, aywanBaseY + 3.12, hallCZ);
  group.add(mihrabApse);

  const mihrabCollar = new THREE.Mesh(
    new THREE.TorusGeometry(2.82, 0.08, 6, 18, Math.PI),
    materials.turquoiseGlaze
  );
  mihrabCollar.rotation.x = Math.PI * 0.5;
  mihrabCollar.rotation.z = Math.PI * 0.5;
  mihrabCollar.position.set(apseX, aywanBaseY + 6.18, hallCZ);
  group.add(mihrabCollar);

  // Sculpted LatheGeometry half-dome crowning the Mihrab apse (zero SphereGeometry)
  const mhPts = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 0.5;
    mhPts.push(new THREE.Vector2(Math.max(0.02, 2.74 * Math.cos(a)), 2.45 * Math.sin(a)));
  }
  const mihrabHalfDome = new THREE.Mesh(
    new THREE.LatheGeometry(mhPts, 14, Math.PI * 0.5, Math.PI),
    materials.mudPlasterWarm
  );
  mihrabHalfDome.position.set(apseX, aywanBaseY + 6.24, hallCZ);
  group.add(mihrabHalfDome);

  // 9 Sculpted Ribbed Brick Domes crowning the Winter Prayer Hall (`九连瓜棱生土砖砌穹窿顶`)
  const domeBaseY = aywanBaseY + hallH + 0.48;
  const domeGridX = [-18.4, -12.3, -6.2];
  const domeGridZ = [-11.2, -3.5, 4.2];

  for (let ix = 0; ix < 3; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      const isCenter = ix === 1 && iz === 1;
      const dome = createIslamicBrickDome(THREE, materials, {
        radius: isCenter ? 4.22 : 2.42,
        height: isCenter ? 3.92 : 2.18,
        drumHeight: isCenter ? 1.82 : 0.72,
        drumSides: isCenter ? 16 : 12,
        finialScale: isCenter ? 1.08 : 0.60,
        ribCount: isCenter ? 16 : 12,
        clerestoryWindows: isCenter ? 8 : 0, // 8 glowing pointed-arch clerestory drum windows on grand central dome!
      });
      dome.position.set(domeGridX[ix], domeBaseY, domeGridZ[iz]);
      dome.name = isCenter ? 'mosque_central_dome' : `mosque_dome_${ix}_${iz}`;
      group.add(dome);

      if (isCenter) {
        const centralGlaze1 = new THREE.Mesh(
          new THREE.TorusGeometry(4.46, 0.095, 8, 32),
          materials.turquoiseGlaze
        );
        centralGlaze1.rotation.x = Math.PI * 0.5;
        centralGlaze1.position.set(domeGridX[ix], domeBaseY + 1.72, domeGridZ[iz]);
        group.add(centralGlaze1);

        const centralGlaze2 = new THREE.Mesh(
          new THREE.TorusGeometry(4.42, 0.06, 8, 32),
          materials.lapisGlaze
        );
        centralGlaze2.rotation.x = Math.PI * 0.5;
        centralGlaze2.position.set(domeGridX[ix], domeBaseY + 1.54, domeGridZ[iz]);
        group.add(centralGlaze2);
      }
    }
  }

  // -------------------------------------------------------------------------
  // C. SHADED SOUTH CLOISTER ARCADE & 8-SPOUT OCTAGONAL ABLUTION POOL (`南厢拱廊与八角净水池`)
  // -------------------------------------------------------------------------
  const cloisterGroup = new THREE.Group();
  cloisterGroup.name = 'mosque_south_cloister';
  const clZ = 15.8;

  // Shaded recessed cloister back wall + wooden cell doors + floor plinth
  const clPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(20.8, 0.32, 4.5),
    materials.turpanBrickDark
  );
  clPlinth.position.set(-4.2, 0.16, clZ + 1.35);
  cloisterGroup.add(clPlinth);

  const clBack = new THREE.Mesh(
    new THREE.BoxGeometry(20.4, 4.15, 1.45),
    materials.mudPlaster
  );
  clBack.position.set(-4.2, 2.24, clZ + 2.75);
  cloisterGroup.add(clBack);

  // Dark shadowed corridor interior ceiling & end walls
  for (const ex of [-14.3, 5.9]) {
    const endW = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.15, 4.1), materials.mudPlaster);
    endW.position.set(ex, 2.24, clZ + 1.35);
    cloisterGroup.add(endW);
  }

  // 6-Bay pointed-arch brick arcade facing north into the courtyard + interior wooden doors & lanterns
  for (let b = 0; b < 6; b++) {
    const bx = -12.7 + b * 3.4;
    const arch = createPointedArchOpeningWall(THREE, {
      width: 3.4,
      height: 4.15,
      depth: 0.48,
      archWidth: 2.25,
      archHeight: 3.18,
      springY: 1.98,
      material: materials.turpanBrick,
    });
    arch.position.set(bx, 0.30, clZ - 0.52);
    cloisterGroup.add(arch);

    // Carved wooden study/imam chamber door recessed inside the shadowed cloister
    if (b % 2 === 0) {
      const cellDoor = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 2.35, 0.12),
        materials.uyghurDoorPanel
      );
      cellDoor.position.set(bx, 1.48, clZ + 2.02);
      cloisterGroup.add(cellDoor);
    } else {
      const cellWin = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 1.28, 0.12),
        materials.windowGlow
      );
      cellWin.position.set(bx, 2.15, clZ + 2.02);
      cloisterGroup.add(cellWin);

      // Hanging brass cloister lantern
      const cLantern = createUyghurHangingLantern(THREE, materials, 0.62);
      cLantern.position.set(bx, 3.88, clZ + 0.45);
      cLantern.scale.setScalar(0.76);
      cloisterGroup.add(cLantern);
    }
  }

  const clRoof = new THREE.Mesh(
    new THREE.BoxGeometry(20.9, 0.38, 4.6),
    materials.turpanBrickDark
  );
  clRoof.position.set(-4.2, 4.52, clZ + 1.35);
  cloisterGroup.add(clRoof);

  // Stepped arrowhead merlons & wooden rainwater spouts along South Cloister roof
  const clMerlons = createMerlonRow(THREE, materials.turpanBrick, {
    length: 19.6,
    count: 25,
    merlonW: 0.48,
    merlonH: 0.48,
    depth: 0.28,
  });
  clMerlons.position.set(-4.2, 4.70, clZ - 0.65);
  cloisterGroup.add(clMerlons);

  for (let sp = 0; sp < 4; sp++) {
    const spout = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.16, 1.05),
      materials.carvedPoplarWood
    );
    spout.position.set(-11.4 + sp * 4.8, 4.42, clZ - 1.05);
    cloisterGroup.add(spout);
  }
  group.add(cloisterGroup);

  // Octagonal Stone Ablution Pool (`庭院八角青石净水池`) with 8 Bronze Spouts & 8 Carved Stone Stools!
  const poolGroup = new THREE.Group();
  poolGroup.name = 'ablution_fountain_pool';
  poolGroup.position.set(11.6, 0, 10.6);

  const poolStep = new THREE.Mesh(
    new THREE.CylinderGeometry(3.05, 3.18, 0.16, 8),
    materials.turpanBrickDark
  );
  poolStep.position.y = 0.08;
  poolGroup.add(poolStep);

  const poolRim = new THREE.Mesh(
    new THREE.CylinderGeometry(2.38, 2.55, 0.58, 8),
    materials.stonePlinth
  );
  poolRim.position.y = 0.38;
  poolGroup.add(poolRim);

  const poolCoping = new THREE.Mesh(
    new THREE.TorusGeometry(2.38, 0.11, 6, 8),
    materials.stonePlinth
  );
  poolCoping.rotation.x = Math.PI * 0.5;
  poolCoping.rotation.z = Math.PI / 8;
  poolCoping.position.y = 0.68;
  poolGroup.add(poolCoping);

  const poolWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.02, 2.02, 0.48, 8),
    materials.karezWater
  );
  poolWater.position.y = 0.36;
  poolGroup.add(poolWater);

  // Sculpted LatheGeometry carved limestone lotus central fountain column (`莲花石泉柱`)
  const spirePts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.46, 0.06),
    new THREE.Vector2(0.28, 0.38),
    new THREE.Vector2(0.42, 0.66),
    new THREE.Vector2(0.18, 0.92),
    new THREE.Vector2(0.28, 1.18),
    new THREE.Vector2(0.06, 1.48),
  ];
  const fountainSpire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 10), materials.stonePlinth);
  fountainSpire.position.y = 0.24;
  poolGroup.add(fountainSpire);

  // 8 Bronze Ablution Spouts (`八方铜龙头`) + 8 Carved Stone Ablution Stools (`八方青石洗礼凳`)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.042, 0.34, 6),
      materials.agedBronze
    );
    spout.rotation.z = Math.PI * 0.42;
    spout.rotation.y = -a;
    spout.position.set(Math.cos(a) * 0.38, 0.88, Math.sin(a) * 0.38);
    poolGroup.add(spout);

    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.34, 8),
      materials.stonePlinth
    );
    stool.position.set(Math.cos(a) * 2.95, 0.25, Math.sin(a) * 2.95);
    poolGroup.add(stool);
  }
  group.add(poolGroup);

  setShadows(group);
  return { group, lanternPivots };
}

/**
 * Helper: builds a multi-berry faceted grape bunch geometry (`多粒立体葡萄串`) using IcosahedronGeometry (ZERO SphereGeometry!).
 */
function createGrapeBunchGeometry(THREE) {
  const dummy = new THREE.Object3D();
  const berry = new THREE.IcosahedronGeometry(0.048, 0);
  const srcPos = berry.attributes.position;
  const srcNorm = berry.attributes.normal;
  const srcIdx = berry.index;

  // 14 berries arranged in a natural tapering conical bunch
  const offsets = [
    [0, 0, 0, 1.15],
    [0.06, -0.03, 0.04, 1.05], [-0.06, -0.03, 0.04, 1.05], [0, -0.03, -0.07, 1.05],
    [0.07, -0.10, -0.03, 1.0], [-0.07, -0.10, -0.03, 1.0], [0, -0.10, 0.07, 1.0],
    [0.045, -0.17, 0.035, 0.92], [-0.045, -0.17, 0.035, 0.92], [0, -0.17, -0.05, 0.92],
    [0.035, -0.24, -0.02, 0.85], [-0.035, -0.24, -0.02, 0.85],
    [0, -0.29, 0.015, 0.8], [0, -0.35, 0, 0.72],
  ];

  const positions = [];
  const normals = [];
  const indices = [];
  let vOff = 0;
  const v = new THREE.Vector3();

  for (const [ox, oy, oz, sc] of offsets) {
    dummy.position.set(ox, oy, oz);
    dummy.scale.set(sc, sc * 1.15, sc);
    dummy.updateMatrix();
    for (let i = 0; i < srcPos.count; i++) {
      v.fromBufferAttribute(srcPos, i).applyMatrix4(dummy.matrix);
      positions.push(v.x, v.y, v.z);
      normals.push(srcNorm.getX(i), srcNorm.getY(i), srcNorm.getZ(i));
    }
    if (srcIdx) {
      for (let i = 0; i < srcIdx.count; i++) indices.push(srcIdx.getX(i) + vOff);
    } else {
      for (let i = 0; i < srcPos.count; i++) indices.push(vOff + i);
    }
    vOff += srcPos.count;
  }

  berry.dispose();
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setIndex(indices);
  return merged;
}

/**
 * ============================================================================
 * HERO STRUCTURE 6: TURPAN PERFORATED-BRICK GRAPE-DRYING HOUSE (`吐鲁番葡萄荫房`, Stage 6)
 * Battered tapered corner piers + mud-brick corner pinnacles, true 3D honeycomb ventilation walls,
 * leaning wooden harvest ladder, protruding poplar roof joists & interior multi-berry grape racks!
 * ============================================================================
 */
export function createTurpanYinfang(THREE, materials, { width = 7.4, depth = 5.2, height = 4.6 } = {}) {
  const group = new THREE.Group();
  group.name = 'turpan_grape_yinfang';

  // Battered solid adobe base plinth
  const baseH = 0.78;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.34, baseH, depth + 0.34),
    materials.turpanBrickDark
  );
  plinth.position.y = baseH * 0.5;
  group.add(plinth);

  // 4 Battered Tapered Corner Mud-Brick Piers topped with Iconic Turpan Corner Pinnacles (`四角生土尖垛`)
  const pierW = 0.64;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * (width * 0.5 - pierW * 0.46);
      const pz = sz * (depth * 0.5 - pierW * 0.46);
      const pier = new THREE.Mesh(
        new THREE.CylinderGeometry(pierW * 0.62, pierW * 0.78, height + 0.15, 4),
        materials.mudPlaster
      );
      pier.rotation.y = Math.PI * 0.25;
      pier.position.set(px, height * 0.5, pz);
      group.add(pier);

      // Authentic tapering mud-brick corner pinnacle crowning each corner
      const pinnacle = new THREE.Mesh(
        new THREE.ConeGeometry(pierW * 0.56, 0.72, 4),
        materials.mudPlasterWarm
      );
      pinnacle.rotation.y = Math.PI * 0.25;
      pinnacle.position.set(px, height + 0.42, pz);
      group.add(pinnacle);
    }
  }

  // True 3D Staggered Honeycomb Ventilation Brick Walls (`真三维蜂窝镂空通风花墙`) via InstancedMesh
  const brickMats = [];
  const dummy = new THREE.Object3D();
  const wallStartY = baseH + 0.08;
  const wallEndY = height - 0.56;
  const courseH = 0.27;
  const courses = Math.floor((wallEndY - wallStartY) / courseH);

  const xSpan = width - pierW * 2;
  const xCols = 11;
  const xPitch = xSpan / xCols;
  for (const sz of [-1, 1]) {
    const zPos = sz * (depth * 0.5 - 0.18);
    for (let r = 0; r < courses; r++) {
      const y = wallStartY + r * courseH + courseH * 0.5;
      const offset = (r % 2) * (xPitch * 0.5);
      for (let c = 0; c < xCols; c++) {
        const x = -xSpan * 0.5 + c * xPitch + offset;
        if (x < -xSpan * 0.5 + 0.1 || x > xSpan * 0.5 - 0.1) continue;
        if (sz === 1 && Math.abs(x) < 0.75 && y < 2.28) continue;
        dummy.position.set(x, y, zPos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(xPitch * 0.54, courseH * 0.84, 0.36);
        dummy.updateMatrix();
        brickMats.push(dummy.matrix.clone());
      }
    }
  }

  const zSpan = depth - pierW * 2;
  const zCols = 7;
  const zPitch = zSpan / zCols;
  for (const sx of [-1, 1]) {
    const xPos = sx * (width * 0.5 - 0.18);
    for (let r = 0; r < courses; r++) {
      const y = wallStartY + r * courseH + courseH * 0.5;
      const offset = (r % 2) * (zPitch * 0.5);
      for (let c = 0; c < zCols; c++) {
        const z = -zSpan * 0.5 + c * zPitch + offset;
        if (z < -zSpan * 0.5 + 0.1 || z > zSpan * 0.5 - 0.1) continue;
        dummy.position.set(xPos, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.36, courseH * 0.84, zPitch * 0.54);
        dummy.updateMatrix();
        brickMats.push(dummy.matrix.clone());
      }
    }
  }

  const brickGeo = new THREE.BoxGeometry(1, 1, 1);
  const brickInst = new THREE.InstancedMesh(brickGeo, materials.turpanBrick, brickMats.length);
  brickMats.forEach((m, i) => brickInst.setMatrixAt(i, m));
  brickInst.instanceMatrix.needsUpdate = true;
  brickInst.computeBoundingSphere();
  group.add(brickInst);

  // Carved wooden doorway frame & recessed plank door on south wall
  const doorPostL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.25, 0.42), materials.carvedPoplarWood);
  doorPostL.position.set(-0.76, 1.18, depth * 0.5 - 0.18);
  group.add(doorPostL);
  const doorPostR = doorPostL.clone();
  doorPostR.position.x = 0.76;
  group.add(doorPostR);
  const doorLint = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.20, 0.44), materials.carvedPoplarWood);
  doorLint.position.set(0, 2.34, depth * 0.5 - 0.18);
  group.add(doorLint);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.12, 0.10), materials.uyghurDoorPanel);
  doorPanel.position.set(0, 1.14, depth * 0.5 - 0.26);
  group.add(doorPanel);

  // Upper solid earthen parapet cornice + flat mud roof + overhanging mud-brick coping
  const topBand = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.16, 0.58, depth + 0.16),
    materials.mudPlaster
  );
  topBand.position.y = height - 0.24;
  group.add(topBand);

  // Protruding round poplar roof-joist poles (`圆木挑檐椽头`)
  const joistCount = 10;
  for (let j = 0; j < joistCount; j++) {
    const jx = -width * 0.42 + (j / (joistCount - 1)) * (width * 0.84);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.078, depth + 0.88, 7),
      materials.timberBeamLight
    );
    pole.rotation.x = Math.PI * 0.5;
    pole.position.set(jx, height - 0.52, 0);
    group.add(pole);
  }

  // Leaning Turpan Wooden Harvest Ladder (`晾房外靠木梯`) resting against the east wall
  const ladder = new THREE.Group();
  const ladH = height + 0.45;
  for (const sx of [-0.28, 0.28]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.048, ladH, 6),
      materials.timberBeamLight
    );
    rail.position.set(sx, ladH * 0.5, 0);
    ladder.add(rail);
  }
  for (let r = 0; r < 9; r++) {
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.026, 0.62, 5),
      materials.carvedPoplarWood
    );
    rung.rotation.z = Math.PI * 0.5;
    rung.position.set(0, 0.45 + r * 0.48, 0);
    ladder.add(rung);
  }
  ladder.position.set(width * 0.5 + 0.68, 0, 0.72);
  ladder.rotation.y = Math.PI * 0.5;
  ladder.rotation.x = -0.24;
  group.add(ladder);

  // Interior multi-tier wooden drying racks (`晾挂葡萄木架`) loaded with faceted grape clusters!
  const bunchGeo = createGrapeBunchGeometry(THREE);
  for (let rx = -1; rx <= 1; rx++) {
    const rackPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, height - 0.8, 6),
      materials.carvedPoplarWood
    );
    rackPost.position.set(rx * 1.9, (height - 0.8) * 0.5 + 0.4, 0);
    group.add(rackPost);

    for (let tier = 0; tier < 2; tier++) {
      const peg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 1.25, 5),
        materials.timberBeamLight
      );
      peg.rotation.z = Math.PI * 0.5;
      peg.position.set(rx * 1.9, 1.9 + tier * 1.05, 0);
      group.add(peg);

      for (let g = 0; g < 3; g++) {
        const bunch = new THREE.Mesh(
          bunchGeo,
          (g + tier) % 2 === 0 ? materials.grapeGreen : materials.grapePurple
        );
        bunch.position.set(rx * 1.9 + (g - 1) * 0.36, 1.92 + tier * 1.05, (g - 1) * 0.28);
        bunch.scale.setScalar(1.22);
        group.add(bunch);
      }
    }
  }

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 7: TURPAN WOODEN GRAPEVINE PERGOLA (`吐鲁番木构老藤葡萄长廊`, Stage 6)
 * Carved posts on stone footings, diagonal knee-braces, winding TubeGeometry vine trunks,
 * dense volumetric grapevine leaf canopy & multi-berry faceted grape clusters! ZERO SphereGeometry!
 * ============================================================================
 */
export function createGrapevinePergola(THREE, materials, { length = 17.5, width = 4.2, height = 3.1 } = {}) {
  const group = new THREE.Group();
  group.name = 'turpan_grapevine_pergola';

  const bays = 5;
  for (let i = 0; i <= bays; i++) {
    const x = -length * 0.5 + (i / bays) * length;
    for (const sz of [-1, 1]) {
      const z = sz * (width * 0.5);
      // Stone post footing (`青石柱础`)
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.24, 6),
        materials.stonePlinth
      );
      foot.position.set(x, 0.12, z);
      group.add(foot);

      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.115, height, 7),
        materials.carvedPoplarWood
      );
      post.position.set(x, height * 0.5 + 0.1, z);
      post.rotation.z = (hash1(i * 7 + sz) - 0.5) * 0.04;
      group.add(post);

      // Diagonal timber knee-brace (`木斜撑`)
      const brace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.05, 0.92, 6),
        materials.timberBeamLight
      );
      brace.position.set(x, height - 0.32, z - sz * 0.34);
      brace.rotation.x = sz * 0.78;
      group.add(brace);

      // Gnarled winding TubeGeometry grapevine trunk climbing alternating posts up onto the trellis!
      if (i % 2 === 0 || sz === -1) {
        const vinePts = [
          new THREE.Vector3(x + sz * 0.22, 0.05, z + sz * 0.28),
          new THREE.Vector3(x - sz * 0.16, height * 0.34, z + sz * 0.12),
          new THREE.Vector3(x + sz * 0.18, height * 0.68, z - sz * 0.12),
          new THREE.Vector3(x, height + 0.04, z - sz * 0.32),
          new THREE.Vector3(x + (hash1(i * 19 + sz) - 0.5) * 1.4, height + 0.14, z * 0.25),
        ];
        const vineCurve = new THREE.CatmullRomCurve3(vinePts);
        const vine = new THREE.Mesh(
          new THREE.TubeGeometry(vineCurve, 14, 0.055, 5, false),
          materials.huyangBark
        );
        group.add(vine);
      }
    }
    const crossBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.082, width + 1.0, 7),
      materials.timberBeamLight
    );
    crossBeam.rotation.x = Math.PI * 0.5;
    crossBeam.position.set(x, height + 0.06, 0);
    group.add(crossBeam);
  }

  // Longitudinal trellis poles + finer cross-lath lattice
  for (let p = -2; p <= 2; p++) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.058, length + 0.9, 6),
      materials.timberBeamLight
    );
    rail.rotation.z = Math.PI * 0.5;
    rail.position.set(0, height + 0.14, p * (width * 0.24));
    group.add(rail);
  }

  // Dense volumetric multi-plane grapevine leaf canopy (`立体交叉葡萄藤叶簇`, ZERO spheres!)
  const leafGeo = createCrossedFoliageCardGeometry(THREE, 1.42, 1.18);
  const leafCount = 112;
  const leafInst = new THREE.InstancedMesh(leafGeo, materials.grapeLeafSpray, leafCount);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < leafCount; i++) {
    const lx = -length * 0.52 + hash1(i * 3.1) * (length * 1.04);
    const lz = (hash1(i * 5.7) - 0.5) * (width + 0.95);
    const ly = height + 0.22 + (hash1(i * 8.3) - 0.4) * 0.44;
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(
      (hash1(i * 9.1) - 0.5) * 0.65,
      hash1(i * 11.3) * Math.PI * 2,
      (hash1(i * 13.7) - 0.5) * 0.55
    );
    const s = 0.76 + hash1(i * 17.1) * 0.56;
    dummy.scale.set(s, s * 0.82, s);
    dummy.updateMatrix();
    leafInst.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.27 + (hash1(i * 19.3) - 0.5) * 0.05, 0.48, 0.42 + hash1(i * 23.1) * 0.16);
    leafInst.setColorAt(i, tint);
  }
  leafInst.instanceMatrix.needsUpdate = true;
  if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
  leafInst.computeBoundingSphere();
  group.add(leafInst);

  // Hanging multi-berry faceted Turpan grape clusters (`无核白与马奶子多粒葡萄串`, ZERO spheres!)
  const bunchGeo = createGrapeBunchGeometry(THREE);
  const greenCount = 30;
  const purpleCount = 20;

  const greenInst = new THREE.InstancedMesh(bunchGeo, materials.grapeGreen, greenCount);
  const purpleInst = new THREE.InstancedMesh(bunchGeo, materials.grapePurple, purpleCount);
  for (let i = 0; i < greenCount; i++) {
    dummy.position.set(
      -length * 0.46 + hash1(i * 29.1) * (length * 0.92),
      height + 0.02 - hash1(i * 31.7) * 0.16,
      (hash1(i * 37.3) - 0.5) * (width * 0.84)
    );
    dummy.rotation.set(0, hash1(i * 41.1) * Math.PI * 2, 0);
    const sc = 0.95 + hash1(i * 43.3) * 0.45;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    greenInst.setMatrixAt(i, dummy.matrix);
  }
  for (let i = 0; i < purpleCount; i++) {
    dummy.position.set(
      -length * 0.45 + hash1(i * 53.1) * (length * 0.9),
      height + 0.02 - hash1(i * 59.3) * 0.16,
      (hash1(i * 61.7) - 0.5) * (width * 0.84)
    );
    dummy.rotation.set(0, hash1(i * 67.1) * Math.PI * 2, 0);
    const sc = 0.92 + hash1(i * 71.3) * 0.48;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    purpleInst.setMatrixAt(i, dummy.matrix);
  }
  greenInst.instanceMatrix.needsUpdate = true;
  greenInst.computeBoundingSphere();
  purpleInst.instanceMatrix.needsUpdate = true;
  purpleInst.computeBoundingSphere();
  group.add(greenInst, purpleInst);

  return setShadows(group);
}

/**
 * Helper: 3D Volumetric Crossed-Plane Leaf Spray Cluster Geometry (Zero-Sphere Botanical Standard)
 * Transfers outward hemispherical normals so cross-planes shade softly without dark knife-edge seams.
 */
function createCrossedFoliageCardGeometry(THREE, w = 1.6, h = 1.6) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const planes = [
    { rotY: 0, tiltX: 0.14 },
    { rotY: Math.PI / 3, tiltX: -0.14 },
    { rotY: (Math.PI * 2) / 3, tiltX: 0.1 },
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
      const n = v.clone().add(new THREE.Vector3(0, h * 0.32, 0)).normalize();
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

/**
 * ============================================================================
 * OASIS BOTANICAL 1: XINJIANG WHITE POPLAR (`新疆钻天白杨`, Stage 7)
 * Sculpted root flares, slender silver-white trunk, 18 steeply ascending branches & ~58 layered volumetric leaf clusters!
 * ZERO SphereGeometry!
 * ============================================================================
 */
export function createXinjiangWhitePoplar(THREE, materials, { height = 16.5, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'xinjiang_white_poplar';

  const trunkR = 0.25 + (height / 16.5) * 0.1;

  // 4 Sculpted root buttresses flaring cleanly into the oasis soil
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + seed * 0.7;
    const root = new THREE.Mesh(
      new THREE.CylinderGeometry(trunkR * 0.22, trunkR * 0.44, 0.95, 5),
      materials.whitePoplarBark
    );
    root.position.set(Math.cos(a) * trunkR * 0.72, 0.32, Math.sin(a) * trunkR * 0.72);
    root.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55);
    group.add(root);
  }

  // Slightly sinuous tall silvery trunk (3 stacked tapered segments)
  const segH = height * 0.285;
  let curX = 0;
  let curZ = 0;
  let curY = 0;
  for (let s = 0; s < 3; s++) {
    const rBot = trunkR * (1 - s * 0.22);
    const rTop = trunkR * (1 - (s + 1) * 0.24);
    const leanX = (hash1(seed * 11 + s) - 0.5) * 0.05;
    const leanZ = (hash1(seed * 17 + s) - 0.5) * 0.05;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, segH + 0.16, 8),
      materials.whitePoplarBark
    );
    seg.position.set(curX + leanX * segH * 0.5, curY + segH * 0.5, curZ + leanZ * segH * 0.5);
    seg.rotation.set(leanZ, 0, -leanX);
    group.add(seg);
    curX += leanX * segH;
    curZ += leanZ * segH;
    curY += segH;
  }

  // 18 Steeply ascending columnar branches (`紧束上挺钻天分枝`) + lush volumetric leaf clusters
  const leafPoints = [];
  const branchCount = 18;
  for (let b = 0; b < branchCount; b++) {
    const t = b / (branchCount - 1);
    const by = height * (0.22 + t * 0.66);
    const a = b * 2.39996 + seed * 1.7;
    const bLen = (2.15 + (1 - Math.abs(t - 0.45) * 1.38) * 2.25) * (height / 16.5);
    const tilt = 0.26 + (1 - t) * 0.22;

    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.030, 0.074, bLen, 5),
      materials.whitePoplarBark
    );
    const baseRatio = by / (curY || 1);
    const bx0 = curX * baseRatio;
    const bz0 = curZ * baseRatio;
    const tipX = bx0 + Math.cos(a) * Math.sin(tilt) * bLen;
    const tipY = by + Math.cos(tilt) * bLen;
    const tipZ = bz0 + Math.sin(a) * Math.sin(tilt) * bLen;

    branch.position.set((bx0 + tipX) * 0.5, (by + tipY) * 0.5, (bz0 + tipZ) * 0.5);
    branch.lookAt(tipX, tipY, tipZ);
    branch.rotateX(Math.PI * 0.5);
    group.add(branch);

    for (let k = 0; k < 3; k++) {
      const f = 0.52 + k * 0.26;
      leafPoints.push({
        x: bx0 + Math.cos(a) * Math.sin(tilt) * bLen * f + (hash1(seed + b * 7 + k) - 0.5) * 0.58,
        y: by + Math.cos(tilt) * bLen * f + (hash1(seed + b * 9 + k) - 0.5) * 0.46,
        z: bz0 + Math.sin(a) * Math.sin(tilt) * bLen * f + (hash1(seed + b * 13 + k) - 0.5) * 0.58,
        s: (1.08 + (1 - t * 0.45) * 0.65) * (height / 16.5),
        sunlit: t * 0.6 + k * 0.2,
      });
    }
  }
  for (let top = 0; top < 5; top++) {
    leafPoints.push({
      x: curX + (hash1(seed * 31 + top) - 0.5) * 0.42,
      y: height * (0.90 + top * 0.028),
      z: curZ + (hash1(seed * 37 + top) - 0.5) * 0.42,
      s: (0.96 - top * 0.12) * (height / 16.5),
      sunlit: 0.96,
    });
  }

  const cardGeo = createCrossedFoliageCardGeometry(THREE, 2.05, 2.25);
  const foliageInst = new THREE.InstancedMesh(cardGeo, materials.poplarLeafSpray, leafPoints.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  leafPoints.forEach((pt, idx) => {
    dummy.position.set(pt.x, pt.y, pt.z);
    dummy.rotation.set(
      (hash1(seed + idx * 3.1) - 0.5) * 0.4,
      hash1(seed + idx * 5.7) * Math.PI * 2,
      (hash1(seed + idx * 7.3) - 0.5) * 0.4
    );
    dummy.scale.set(pt.s, pt.s * 1.12, pt.s);
    dummy.updateMatrix();
    foliageInst.setMatrixAt(idx, dummy.matrix);
    color.setHSL(0.25 + (hash1(idx * 11.1 + seed) - 0.5) * 0.04, 0.35, 0.40 + pt.sunlit * 0.18);
    foliageInst.setColorAt(idx, color);
  });
  foliageInst.instanceMatrix.needsUpdate = true;
  if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
  foliageInst.computeBoundingSphere();
  group.add(foliageInst);

  return setShadows(group);
}

/**
 * ============================================================================
 * OASIS BOTANICAL 2: ANCIENT DESERT HUYANG (`苍劲古胡杨`, Stage 7)
 * Gnarled root claws, curved TubeGeometry twisting Populus euphratica limbs & golden-olive volumetric leaf pads!
 * ZERO SphereGeometry!
 * ============================================================================
 */
export function createDesertHuyang(THREE, materials, { scale = 1.0, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'desert_huyang_tree';

  // Sculpted gnarled root flare claws (`胡杨老根盘爪`)
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + seed * 1.3;
    const rootPts = [
      new THREE.Vector3(0, 0.72 * scale, 0),
      new THREE.Vector3(Math.cos(a) * 0.55 * scale, 0.32 * scale, Math.sin(a) * 0.55 * scale),
      new THREE.Vector3(Math.cos(a) * 1.15 * scale, -0.04 * scale, Math.sin(a) * 1.15 * scale),
    ];
    const root = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rootPts), 8, 0.14 * scale, 5, false),
      materials.huyangBark
    );
    group.add(root);
  }

  // Twisted lower trunk via TubeGeometry
  const trunkPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((hash1(seed * 2.1) - 0.5) * 0.45 * scale, 1.35 * scale, (hash1(seed * 3.7) - 0.5) * 0.45 * scale),
    new THREE.Vector3((hash1(seed * 5.3) - 0.5) * 0.55 * scale, 2.75 * scale, (hash1(seed * 7.1) - 0.5) * 0.55 * scale),
  ];
  const trunkTop = trunkPts[2];
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunkPts), 10, 0.38 * scale, 7, false),
    materials.huyangBark
  );
  group.add(trunk);

  const leafPoints = [];
  const mainLimbs = 6;
  for (let i = 0; i < mainLimbs; i++) {
    const a = (i / mainLimbs) * Math.PI * 2 + seed * 0.9;
    const limbLen = (2.6 + hash1(seed * 7 + i) * 1.55) * scale;
    const spread = 0.62 + hash1(seed * 11 + i) * 0.34;
    const midX = trunkTop.x + Math.cos(a + 0.18) * Math.sin(spread) * limbLen * 0.55;
    const midY = trunkTop.y + Math.cos(spread) * limbLen * 0.62;
    const midZ = trunkTop.z + Math.sin(a + 0.18) * Math.sin(spread) * limbLen * 0.55;
    const tipX = trunkTop.x + Math.cos(a) * Math.sin(spread) * limbLen;
    const tipY = trunkTop.y + Math.cos(spread) * limbLen;
    const tipZ = trunkTop.z + Math.sin(a) * Math.sin(spread) * limbLen;

    const limbCurve = new THREE.CatmullRomCurve3([
      trunkTop.clone(),
      new THREE.Vector3(midX, midY, midZ),
      new THREE.Vector3(tipX, tipY, tipZ),
    ]);
    const limb = new THREE.Mesh(
      new THREE.TubeGeometry(limbCurve, 10, 0.15 * scale, 6, false),
      materials.huyangBark
    );
    group.add(limb);

    for (let j = 0; j < 5; j++) {
      const subA = a + (j - 2) * 0.52;
      const dist = (0.68 + hash1(seed + i * 13 + j) * 1.22) * scale;
      leafPoints.push({
        x: tipX + Math.cos(subA) * dist,
        y: tipY + (0.22 + hash1(seed + i * 17 + j) * 1.05) * scale,
        z: tipZ + Math.sin(subA) * dist,
        s: (1.28 + hash1(seed + i * 23 + j) * 0.72) * scale,
      });
    }
  }

  const cardGeo = createCrossedFoliageCardGeometry(THREE, 2.25, 1.9);
  const foliageInst = new THREE.InstancedMesh(cardGeo, materials.huyangLeafSpray, leafPoints.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  leafPoints.forEach((pt, idx) => {
    dummy.position.set(pt.x, pt.y, pt.z);
    dummy.rotation.set(
      (hash1(seed + idx * 4.3) - 0.5) * 0.45,
      hash1(seed + idx * 8.1) * Math.PI * 2,
      (hash1(seed + idx * 6.7) - 0.5) * 0.45
    );
    dummy.scale.set(pt.s, pt.s * 0.86, pt.s);
    dummy.updateMatrix();
    foliageInst.setMatrixAt(idx, dummy.matrix);
    col.setHSL(0.12 + (hash1(seed + idx * 9.7) - 0.5) * 0.05, 0.56, 0.46 + hash1(idx * 3.9) * 0.16);
    foliageInst.setColorAt(idx, col);
  });
  foliageInst.instanceMatrix.needsUpdate = true;
  if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
  foliageInst.computeBoundingSphere();
  group.add(foliageInst);

  return setShadows(group);
}

/**
 * ============================================================================
 * OASIS BOTANICAL 3: KAREZ CANAL REEDS & TAMARISK CLUSTER (`坎儿井芦苇与红柳丛`, Stage 7)
 * Volumetric crossed-plane alpha-cutout desert canal reeds & feathery plumes! ZERO SphereGeometry!
 * ============================================================================
 */
export function createOasisReedCluster(THREE, materials, { scale = 1.0, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'oasis_reed_cluster';

  const cardGeo = createCrossedFoliageCardGeometry(THREE, 1.65 * scale, 1.75 * scale);
  const tuft = new THREE.Mesh(cardGeo, materials.oasisReedSpray);
  tuft.position.y = 0.78 * scale;
  tuft.rotation.y = hash1(seed * 4.7) * Math.PI * 2;
  group.add(tuft);

  return setShadows(group, { cast: false, receive: true });
}
