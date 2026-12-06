/**
 * Chinese Ancient Architecture 3D Museum — Shared Traditional Craft & Ritual Props Kit (`公共传统营造小品与理水工艺库`)
 *
 * Provides reusable, zero-z-fighting, museum-grade procedural architectural elements shared across
 * temples, palaces, academies, bridges, and gardens:
 *   - `buildSharedWaterNormalTexture` (`多层水波法线贴图`)
 *   - `buildSharedWatertightStairs` (`一体挤压零闪烁垂带踏跺石阶`)
 *   - `createSharedIncenseBurner` (`青铜/石雕双耳三足宝鼎香炉`)
 *   - `createSharedRoyalBixiStele` (`赑屃负重螭首御碑`)
 *   - `createSharedPalaceLantern` (`六角攒尖挑檐宫灯 / 廊灯`)
 *   - `createSharedDrumStonePair` (`门枕抱鼓石对`)
 */

function setShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

/**
 * Multi-harmonic tileable water normal map (`程序化水纹法线贴图`).
 */
export function buildSharedWaterNormalTexture(
  THREE,
  renderer = null,
  { size = 256, repeat = [12, 12] } = {}
) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        const v = (y / size) * Math.PI * 2;
        const dx = Math.cos(u * 4 + Math.sin(v * 2)) * 0.35 + Math.cos(u * 9 - v * 5) * 0.16;
        const dy = Math.sin(v * 6 + Math.cos(u * 3)) * 0.35 + Math.sin(v * 11 + u * 4) * 0.16;
        const o = (y * size + x) * 4;
        img.data[o] = Math.round((dx * 0.5 + 0.5) * 255);
        img.data[o + 1] = Math.round((dy * 0.5 + 0.5) * 255);
        img.data[o + 2] = 240;
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
    : 4;
  tex.anisotropy = Math.max(1, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Watertight extruded stone staircase with sloped cheek stones (`一体挤压垂带踏跺石阶 · 零共面闪烁`).
 * Climbs toward `-Z` from `+depth` at ground (`y = 0`) up to `0` at terrace top (`y = height`).
 */
export function buildSharedWatertightStairs(
  THREE,
  {
    width = 2.4,
    height = 1.0,
    depth = 1.6,
    steps = 6,
    stepMat,
    cheekMat = null,
    cheekWidth = 0.24,
  }
) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(depth, 0);
  const stepRun = depth / steps;
  const stepRise = height / steps;
  for (let i = 0; i < steps; i++) {
    const xCurr = depth - i * stepRun;
    const yNext = (i + 1) * stepRise;
    shape.lineTo(xCurr, yNext);
    shape.lineTo(xCurr - stepRun, yNext);
  }
  shape.lineTo(0, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI * 0.5);

  const group = new THREE.Group();
  group.name = 'shared_watertight_stairs';
  group.add(new THREE.Mesh(geo, stepMat));

  if (cheekWidth > 0) {
    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(0, 0);
    cheekShape.lineTo(depth + 0.12, 0);
    cheekShape.lineTo(depth + 0.12, 0.22);
    cheekShape.lineTo(0, height + 0.22);
    cheekShape.closePath();
    const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: cheekWidth, bevelEnabled: false });
    cheekGeo.translate(0, 0, -cheekWidth * 0.5);
    cheekGeo.rotateY(-Math.PI * 0.5);
    const cMat = cheekMat || stepMat;
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(cheekGeo, cMat);
      cheek.position.x = sx * (width * 0.5 + cheekWidth * 0.5);
      group.add(cheek);
    }
  }

  return setShadows(group, true, true);
}

/**
 * Tripod Bronze / Stone Temple Incense Burner (`双耳三足宝鼎香炉`).
 */
export function createSharedIncenseBurner(
  THREE,
  materials,
  { scale = 1.0, bodyMat = null, trimMat = null, plinthMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_incense_burner';

  const bronze = bodyMat || materials.agedBronze || materials.bronzeDark || materials.gildedBronze;
  const gilt = trimMat || materials.gildedBronze || bronze;
  const stone = plinthMat || materials.whiteMarble || materials.carvedWhiteMarble || materials.bluestone;

  // Carved octagonal stone pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.26, 8), stone);
  base.position.y = 0.13;
  g.add(base);

  // Three cabriole tripod legs (`三足鼎立`)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.08, 0.68, 8), bronze);
    leg.position.set(Math.cos(a) * 0.48, 0.56, Math.sin(a) * 0.48);
    leg.rotation.z = -Math.cos(a) * 0.12;
    leg.rotation.x = Math.sin(a) * 0.12;
    g.add(leg);
  }

  // Lathe-turned cauldron belly & neck
  const bellyPts = [
    new THREE.Vector2(0.02, 0.72),
    new THREE.Vector2(0.58, 0.80),
    new THREE.Vector2(0.74, 1.08),
    new THREE.Vector2(0.62, 1.40),
    new THREE.Vector2(0.70, 1.54),
    new THREE.Vector2(0.56, 1.56),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bellyPts, 16), bronze));

  // Twin upright loop handles (`朝天双耳`)
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.28), gilt);
    ear.position.set(sx * 0.72, 1.66, 0);
    g.add(ear);
  }

  // Openwork censer lid & lion/flaming-pearl finial (`镂空炉盖宝顶`)
  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.46, 12), bronze);
  lid.position.y = 1.78;
  g.add(lid);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.28, 10), gilt);
  finial.position.y = 2.12;
  g.add(finial);

  g.scale.setScalar(scale);
  return setShadows(g, true, true);
}

/**
 * Imperial Bixi Stone Tortoise Stele (`赑屃驮螭首御碑`).
 */
export function createSharedRoyalBixiStele(
  THREE,
  materials,
  { scale = 1.0, inscriptionMat = null, stoneMat = null, marbleMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_royal_bixi_stele';

  const marble = marbleMat || materials.whiteMarble || materials.carvedWhiteMarble;
  const tabletStone = stoneMat || materials.carvedSteleStone || materials.stoneBase || marble;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 2.35), marble);
  plinth.position.y = 0.11;
  g.add(plinth);

  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.94, 0.62, 12), marble);
  shell.scale.set(0.84, 1.0, 1.28);
  shell.position.set(0, 0.50, 0.06);
  g.add(shell);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.58), marble);
  head.position.set(0, 0.58, 1.12);
  g.add(head);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.55, 0.28), tabletStone);
  body.position.set(0, 2.02, 0);
  g.add(body);

  if (inscriptionMat) {
    for (const sz of [-1, 1]) {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.38), inscriptionMat);
      face.position.set(0, 2.02, sz * 0.148);
      if (sz < 0) face.rotation.y = Math.PI;
      g.add(face);
    }
  }

  // Coiled-dragon stele crown (`螭首碑额`)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.68, 0.34, 10), marble);
  cap.rotation.x = Math.PI * 0.5;
  cap.scale.set(1.0, 1.0, 0.74);
  cap.position.set(0, 3.42, 0);
  g.add(cap);

  g.scale.setScalar(scale);
  return setShadows(g, true, true);
}

/**
 * Hexagonal Eave Palace Lantern (`六角挑檐宫灯`).
 */
export function createSharedPalaceLantern(
  THREE,
  materials,
  { scale = 1.0, frameMat = null, paperMat = null, goldMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_palace_lantern';

  const wood = frameMat || materials.vermilionWood || materials.lacquerColumn || materials.darkTimber;
  const paper = paperMat || materials.lanternPaper || materials.warmGlow;
  const gilt = goldMat || materials.gildedBronze || wood;

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 6), gilt);
  cord.position.y = -0.16;
  g.add(cord);

  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.20, 6), wood);
  canopy.position.y = -0.38;
  g.add(canopy);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.44, 6), paper);
  core.position.y = -0.68;
  g.add(core);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.12, 0.12, 6), wood);
  base.position.y = -0.94;
  g.add(base);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 6), wood);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -1.12;
  g.add(tassel);

  g.scale.setScalar(scale);
  return setShadows(g, false, false);
}

/**
 * Traditional Gatehouse Carved Drum Stones (`门枕抱鼓石对`).
 */
export function createSharedDrumStonePair(
  THREE,
  materials,
  { spanX = 2.6, scale = 1.0, stoneMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_drum_stone_pair';
  const stone = stoneMat || materials.carvedWhiteMarble || materials.whiteMarble || materials.bluestone;

  for (const sx of [-1, 1]) {
    const unit = new THREE.Group();
    unit.position.x = sx * spanX * 0.5;

    const須弥 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.88), stone);
    須弥.position.y = 0.16;
    unit.add(須弥);

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.34, 16), stone);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(0, 0.66, 0.10);
    unit.add(drum);

    const backBlock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.36), stone);
    backBlock.position.set(0, 0.60, -0.24);
    unit.add(backBlock);

    unit.scale.setScalar(scale);
    g.add(unit);
  }

  return setShadows(g, true, true);
}
