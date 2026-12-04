/**
 * Forbidden City (紫禁城) Sculpted Imperial Courtyard & Ceremonial Props
 *
 * Every prop is a rich 5–12 part composite `THREE.Group` grounded at bottom-center (y = 0):
 *   1. `buildHuabiaoColumn`   — Ornamental White Marble Huabiao (汉白玉华表: 须弥座、八角莲座、盘龙柱、云板、承露盘、望天吼)
 *   2. `buildBronzeLion`      — Guarding Imperial Bronze Lion (太和门鎏金铜狮: 须弥座、踞身、鬃首、踏球)
 *   3. `buildGildedVat`       — Gilded Bronze Fire-Prevention Vat (鎏金铜缸: 石莲座、鼓腹缸体、卷沿、双兽首铺首衔环)
 *   4. `buildBronzeCrane`     — Sculpted Bronze Crane on Marble Pedestal (丹陛铜鹤)
 *   5. `buildBronzeTortoise`  — Sculpted Bronze Dragon-Tortoise on Marble Pedestal (丹陛铜龟)
 *   6. `buildIncenseTripod`   — Imperial Bronze Incense Tripod (三足双耳铜鼎香炉)
 *   7. `buildSundial`         — Imperial White Marble Sundial (汉白玉日晷与铜指针)
 *   8. `buildJialiang`        — Imperial Standard Grain Measure Pavilion (汉白玉嘉量与鎏金亭盖)
 *   9. `buildScholarRock`     — Taihu Scholar Rockery (御花园太湖石假山)
 */

export function buildHuabiaoColumn(THREE, mats, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  g.name = 'imperial_huabiao';

  // 1. Octagonal stone railing enclosure base
  const fenceBase = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.55, 8), mats.whiteMarble);
  fenceBase.position.y = 0.275;
  fenceBase.castShadow = true;
  fenceBase.receiveShadow = true;
  g.add(fenceBase);

  // 2. Stepped Sumeru octagonal pedestal (须弥座)
  const pedLower = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.75, 8), mats.marbleRelief);
  pedLower.position.y = 0.92;
  const pedWaist = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.65, 8), mats.whiteMarble);
  pedWaist.position.y = 1.62;
  const pedLotus = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.18, 0.45, 8), mats.marbleRelief);
  pedLotus.position.y = 2.16;
  g.add(pedLower, pedWaist, pedLotus);

  // 3. Octagonal dragon-carved column shaft (盘龙柱身)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.68, 7.6, 8), mats.marbleRelief);
  shaft.position.y = 6.18;
  shaft.castShadow = true;
  g.add(shaft);

  // Sculpted spiral dragon ridge coil wrapping the shaft
  const coilPts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const ang = t * Math.PI * 4.5;
    const r = 0.68 - t * 0.12;
    coilPts.push(new THREE.Vector3(Math.cos(ang) * r, 2.8 + t * 6.4, Math.sin(ang) * r));
  }
  const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 28, 0.11, 5, false);
  g.add(new THREE.Mesh(coilGeo, mats.whiteMarble));

  // 4. Pierced horizontal cloud-wing board (云板)
  const cloudBoard = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.68, 0.26), mats.marbleRelief);
  cloudBoard.position.y = 9.05;
  cloudBoard.castShadow = true;
  g.add(cloudBoard);

  // 5. Circular Dew-Receiving Basin (承露盘)
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.68, 0.42, 12), mats.whiteMarble);
  basin.position.y = 10.18;
  g.add(basin);

  // 6. Crouching Mythical Beast (望天吼 / 蹲兽)
  const beastBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.85), mats.marbleRelief);
  beastBody.position.set(0, 10.85, 0);
  const beastHead = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), mats.whiteMarble);
  beastHead.position.set(0, 11.45, 0.25);
  g.add(beastBody, beastHead);

  g.scale.setScalar(scale);
  return g;
}

export function buildBronzeLion(THREE, mats, { isMale = true } = {}) {
  const g = new THREE.Group();
  g.name = isMale ? 'bronze_lion_male' : 'bronze_lion_female';

  // Multi-tier carved Sumeru marble pedestal
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 4.2), mats.whiteMarble);
  base1.position.y = 0.275;
  const waist = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.25, 3.5), mats.marbleRelief);
  waist.position.y = 1.18;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.42, 3.9), mats.whiteMarble);
  cap.position.y = 2.02;
  base1.castShadow = waist.castShadow = cap.castShadow = true;
  g.add(base1, waist, cap);

  const y0 = 2.24;
  // Seated bronze lion haunches & muscular chest
  const haunch = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.25, 1.85), mats.gildedBronze);
  haunch.position.set(0, y0 + 0.62, -0.35);
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 1.85, 10), mats.gildedBronze);
  chest.position.set(0, y0 + 1.42, 0.35);
  chest.rotation.x = 0.22;

  // Forelegs
  for (const dir of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.55, 8), mats.gildedBronze);
    leg.position.set(dir * 0.56, y0 + 0.78, 0.92);
    g.add(leg);
  }

  // Sculpted lion head with spiral mane
  const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.86, 1), mats.gildedBronze);
  mane.position.set(0, y0 + 2.48, 0.65);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.64), mats.gildedBronze);
  snout.position.set(0, y0 + 2.34, 1.24);

  // Embroidered globe (绣球) under right paw of male lion, or cub under female lion
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(isMale ? 0.38 : 0.32, 10, 8),
    mats.gildedBronze
  );
  orb.position.set(isMale ? -0.58 : 0.58, y0 + 0.36, 1.32);

  haunch.castShadow = chest.castShadow = mane.castShadow = true;
  g.add(haunch, chest, mane, snout, orb);
  return g;
}

export function buildGildedVat(THREE, mats, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  g.name = 'gilded_bronze_vat';

  // Carved marble lotus pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.28, 0.52, 12), mats.whiteMarble);
  ped.position.y = 0.26;
  ped.receiveShadow = true;
  g.add(ped);

  // Lathe-turned imperial belly vat silhouette (鼓腹大缸)
  const pts = [
    new THREE.Vector2(0.0, 0.52),
    new THREE.Vector2(0.86, 0.52),
    new THREE.Vector2(1.22, 1.05),
    new THREE.Vector2(1.28, 1.48),
    new THREE.Vector2(1.16, 1.85),
    new THREE.Vector2(1.30, 1.98),
    new THREE.Vector2(1.08, 2.02),
    new THREE.Vector2(1.02, 1.80),
  ];
  const vatGeo = new THREE.LatheGeometry(pts, 18);
  const vat = new THREE.Mesh(vatGeo, mats.gildedBronze);
  vat.castShadow = true;
  vat.receiveShadow = true;
  g.add(vat);

  // Pair of Beast-Head Ring Handles (兽首衔环)
  for (const dir of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 14), mats.gildedBronze);
    ring.position.set(dir * 1.28, 1.38, 0);
    ring.rotation.y = Math.PI * 0.5;
    g.add(ring);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildBronzeCrane(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'bronze_crane';

  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.25, 1.55), mats.whiteMarble);
  ped.position.y = 0.625;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.28, 1.72), mats.marbleRelief);
  plinth.position.y = 1.22;
  ped.castShadow = true;
  g.add(ped, plinth);

  const y0 = 1.36;
  // Slender bronze legs
  for (const dx of [-0.16, 0.16]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.15, 6), mats.agedBronze);
    leg.position.set(dx, y0 + 0.58, 0);
    g.add(leg);
  }
  // Sculpted plumed body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), mats.agedBronze);
  body.scale.set(0.78, 0.92, 1.45);
  body.position.set(0, y0 + 1.35, -0.05);
  body.rotation.x = -0.22;

  // S-curved crane neck & upturned beak
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, y0 + 1.55, 0.45),
    new THREE.Vector3(0, y0 + 2.05, 0.62),
    new THREE.Vector3(0, y0 + 2.55, 0.36),
    new THREE.Vector3(0, y0 + 2.82, 0.58),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.11, 6, false), mats.agedBronze);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.48, 6), mats.gildedBronze);
  beak.rotation.x = Math.PI * 0.42;
  beak.position.set(0, y0 + 2.84, 0.84);

  body.castShadow = neck.castShadow = true;
  g.add(body, neck, beak);
  return g;
}

export function buildBronzeTortoise(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'bronze_tortoise';

  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.15, 1.95), mats.whiteMarble);
  ped.position.y = 0.575;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.24, 2.12), mats.marbleRelief);
  plinth.position.y = 1.12;
  g.add(ped, plinth);

  const y0 = 1.24;
  // Domed hexagonal tortoise carapace
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.agedBronze);
  shell.scale.set(0.92, 0.82, 1.25);
  shell.position.set(0, y0 + 0.25, 0);
  shell.castShadow = true;
  g.add(shell);

  // Dragon-head neck reaching forward
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.78, 8), mats.agedBronze);
  neck.rotation.x = 0.65;
  neck.position.set(0, y0 + 0.65, 0.92);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.48), mats.agedBronze);
  head.position.set(0, y0 + 0.96, 1.18);
  g.add(neck, head);

  return g;
}

export function buildIncenseTripod(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'bronze_incense_tripod';

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.45, 8), mats.whiteMarble);
  ped.position.y = 0.225;
  g.add(ped);

  // Three tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 1.05, 7), mats.agedBronze);
    leg.position.set(Math.cos(a) * 0.52, 0.95, Math.sin(a) * 0.52);
    g.add(leg);
  }

  // Cauldron belly & perforated incense lid
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.68, 0.85, 12), mats.agedBronze);
  bowl.position.y = 1.65;
  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.72, 12), mats.agedBronze);
  lid.position.y = 2.42;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.gildedBronze);
  finial.position.y = 2.86;
  bowl.castShadow = lid.castShadow = true;
  g.add(bowl, lid, finial);

  // Two upright ceremonial handles (双冲耳)
  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 6, 10, Math.PI), mats.agedBronze);
    ear.position.set(dir * 0.72, 2.08, 0);
    g.add(ear);
  }

  return g;
}

export function buildSundial(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'imperial_sundial';

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 2.8), mats.whiteMarble);
  base.position.y = 0.21;
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.12, 1.65, 8), mats.marbleRelief);
  waist.position.y = 1.24;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.92, 0.35, 8), mats.whiteMarble);
  cap.position.y = 2.22;

  // Tilted equatorial sundial stone disc + bronze pointer needle (晷针)
  const discGroup = new THREE.Group();
  discGroup.position.set(0, 3.05, 0);
  discGroup.rotation.x = 0.69; // Beijing 40° latitude alignment
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.22, 20), mats.marbleRelief);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.05, 8, 20), mats.gildedBronze);
  rim.rotation.x = Math.PI * 0.5;
  const gnomon = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 6), mats.gildedBronze);
  discGroup.add(disc, rim, gnomon);

  base.castShadow = waist.castShadow = disc.castShadow = true;
  g.add(base, waist, cap, discGroup);
  return g;
}

export function buildJialiang(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'imperial_jialiang';

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 2.8), mats.whiteMarble);
  base.position.y = 0.21;
  const ped = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.65, 2.1), mats.marbleRelief);
  ped.position.y = 1.24;

  // Miniature marble pavilion housing the gilded standard grain measure
  const y0 = 2.08;
  for (const dx of [-0.72, 0.72]) {
    for (const dz of [-0.72, 0.72]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.45, 8), mats.whiteMarble);
      col.position.set(dx, y0 + 0.72, dz);
      g.add(col);
    }
  }
  const measure = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.65, 12), mats.gildedBronze);
  measure.position.y = y0 + 0.45;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 1.15, 4), mats.goldRidge);
  roof.rotation.y = Math.PI * 0.25;
  roof.position.y = y0 + 1.98;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mats.gildedBronze);
  finial.position.y = y0 + 2.62;

  ped.castShadow = roof.castShadow = true;
  g.add(base, ped, measure, roof, finial);
  return g;
}

export function buildScholarRock(THREE, mats, { scale = 1.0, seed = 1 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 0.6, 8), mats.whiteMarble);
  base.position.y = 0.3;
  g.add(base);

  const rockA = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), mats.scholarRock);
  rockA.scale.set(0.82, 1.65, 0.72);
  rockA.position.set(0, 1.8, 0);
  rockA.rotation.set(0.2 * seed, seed, -0.15);

  const rockB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), mats.scholarRock);
  rockB.scale.set(1.1, 1.2, 0.75);
  rockB.position.set(0.7, 1.3, 0.3);

  const rockC = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), mats.scholarRock);
  rockC.scale.set(0.75, 1.45, 0.85);
  rockC.position.set(-0.65, 2.3, -0.2);

  rockA.castShadow = true;
  g.add(rockA, rockB, rockC);
  g.scale.setScalar(scale);
  return g;
}
