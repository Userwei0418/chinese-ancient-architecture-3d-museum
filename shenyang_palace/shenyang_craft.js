/**
 * Shenyang Imperial Palace (`辽宁沈阳 · 沈阳故宫大政殿与十王亭 · 关东满汉合璧营造`)
 * High-Craft Sculptural Procedural Geometry & Imperial Architecture Library
 *
 * Includes:
 *   - `createOctagonalSumeruTerrace` (8-sided white marble Sumeru platform with `万字纹` balustrades & `螭首`)
 *   - `createImperialDragonStaircase` (stepped stairs + high-relief `游龙御路丹陛` + spiral `抱鼓石`)
 *   - `createGoldDragonColumn` (twin high-relief gilded wooden coiled-dragon front columns `殿前二金龙盘柱`)
 *   - `createOctagonalDougongRing` & `createRectDougongBand` (multi-component `坐斗/翘/斜昂嘴/槽升子/雀替`)
 *   - `createOctagonalGlazedRoof` (`黄琉璃瓦绿剪边` 8-sided concave roof + 8 glazed ridge dragons + 8 gilded chains + flame finial)
 *   - `createSquarePyramidalPavilionRoof` (`十王亭攒尖顶`) & `createSweptXieshanRoof` (`凤凰楼歇山顶`)
 *   - `createCarvedDragonPlaque`, `createEightBannerStandard`, `createGildedFireVat`, `createBronzeLion`, `createBronzeCenser`, `createPalaceLantern`
 */

import { createTaperedLimbGeometry } from '../shared_assets/botanical_kit.js';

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

/**
 * Computes the 8 vertex angles of an octagon whose FLAT facets face exact cardinal directions (S/N/E/W).
 * Facet `i = 0` faces South (`+Z`, normal angle = `+PI/2` in `(x, z)` where `x=cos, z=sin`).
 */
export function getOctagonCorners(circumRadius) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    pts.push({ x: Math.sin(a) * circumRadius, z: Math.cos(a) * circumRadius, a });
  }
  return pts;
}

// ============================================================================
// 1. OCTAGONAL TWO-TIER WHITE MARBLE SUMERU TERRACE (`八角汉白玉须弥座`)
// ============================================================================
export function createOctagonalSumeruTerrace(
  THREE,
  materials,
  {
    radius = 12.6,
    height = 1.85,
    balustrade = true,
    chishouSpouts = true,
    southStairGapWidth = 4.6,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'octagonal_sumeru_terrace';

  // Rotate regular 8-sided cylinder by PI/8 so flat faces align squarely to South/North/East/West
  const octRotY = Math.PI / 8;

  // 7-Layer Carved Sumeru Profile (`圭角 -> 下枋 -> 下枭 -> 束腰 -> 上枭 -> 上枋 -> 压面石`)
  const layers = [
    { rMult: 1.035, hFrac: 0.14, mat: materials.whiteMarble },
    { rMult: 1.012, hFrac: 0.10, mat: materials.carvedMarbleLight },
    { rMult: 0.968, hFrac: 0.12, mat: materials.whiteMarble },
    { rMult: 0.946, hFrac: 0.28, mat: materials.swastikaPanel },
    { rMult: 0.978, hFrac: 0.12, mat: materials.whiteMarble },
    { rMult: 1.014, hFrac: 0.14, mat: materials.carvedMarbleLight },
    { rMult: 1.028, hFrac: 0.10, mat: materials.whiteMarble },
  ];

  let curY = 0;
  for (const ly of layers) {
    const lh = height * ly.hFrac;
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * ly.rMult, radius * ly.rMult, lh, 8),
      ly.mat
    );
    mesh.rotation.y = octRotY;
    mesh.position.y = curY + lh * 0.5;
    g.add(mesh);
    curY += lh;
  }

  // Warm stone terrace top deck (`八角高台台面`)
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.985, radius * 0.985, 0.08, 8),
    materials.royalPathPaving
  );
  deck.rotation.y = octRotY;
  deck.position.y = height + 0.01;
  g.add(deck);

  // Octagonal Carved `万字纹` White Marble Balustrade + Sculpted 2-Part `螭首` Drainage Spouts!
  if (balustrade) {
    const railR = radius * 0.975;
    const corners = getOctagonCorners(railR);
    const postGeo = new THREE.BoxGeometry(0.24, 1.18, 0.24);
    const finialGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.14, 0.04),
        new THREE.Vector2(0.16, 0.16),
        new THREE.Vector2(0.11, 0.28),
        new THREE.Vector2(0.0, 0.36),
      ],
      8
    );
    const postMats = [];
    const finialMats = [];
    const dummy = new THREE.Object3D();

    const addPost = (x, z) => {
      dummy.position.set(x, height + 0.59, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postMats.push(dummy.matrix.clone());

      dummy.position.set(x, height + 1.18, z);
      dummy.updateMatrix();
      finialMats.push(dummy.matrix.clone());
    };

    for (let i = 0; i < 8; i++) {
      const p0 = corners[i];
      const p1 = corners[(i + 1) % 8];
      const dx = p1.x - p0.x;
      const dz = p1.z - p0.z;
      const edgeLen = Math.hypot(dx, dz);
      const yaw = Math.atan2(dx, dz);

      // Corner `望柱`
      addPost(p0.x, p0.z);

      // Corner sculpted 2-part `螭首` dragon drainage spout (`八角螭首吐水`)
      if (chishouSpouts) {
        const spoutAngle = Math.atan2(p0.x, p0.z);
        const spout = new THREE.Group();
        spout.position.set(p0.x, height - 0.06, p0.z);
        spout.rotation.y = spoutAngle;
        const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.72), materials.carvedMarbleLight);
        neck.position.z = 0.36;
        spout.add(neck);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), materials.whiteMarble);
        head.position.set(0, 0.03, 0.78);
        spout.add(head);
        g.add(spout);
      }

      // Facet `i === 7` connects angle `7*PI/4 + PI/8` (-PI/8) to `+PI/8` -> South face (+Z)!
      const isSouthFace = p0.z > 0 && p1.z > 0 && Math.abs(p0.z - p1.z) < 0.05;
      const subBays = 4;

      for (let s = 0; s < subBays; s++) {
        const t0 = s / subBays;
        const t1 = (s + 1) / subBays;
        const tm = (t0 + t1) * 0.5;
        const mx = p0.x + dx * tm;
        const mz = p0.z + dz * tm;

        // Leave central gap on South face for Imperial Dragon Staircase
        if (isSouthFace && Math.abs(mx) < southStairGapWidth * 0.5) {
          continue;
        }

        const segLen = edgeLen / subBays;
        // Intermediate post at start of segment (skip corner already placed)
        if (s > 0) {
          const px = p0.x + dx * t0;
          const pz = p0.z + dz * t0;
          if (!isSouthFace || Math.abs(px) >= southStairGapWidth * 0.48) {
            addPost(px, pz);
          }
        }

        // Top rail (`寻杖`), carved `万字纹` marble panel (`华板`), and bottom sill (`地栿`)
        const segGrp = new THREE.Group();
        segGrp.position.set(mx, height, mz);
        segGrp.rotation.y = yaw;

        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, segLen - 0.12), materials.whiteMarble);
        sill.position.y = 0.08;
        segGrp.add(sill);

        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, segLen - 0.24), materials.swastikaPanel);
        panel.position.y = 0.52;
        segGrp.add(panel);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, segLen - 0.06), materials.carvedMarbleLight);
        rail.position.y = 0.94;
        segGrp.add(rail);

        g.add(segGrp);
      }

      // Flanking end posts on either side of the South stair gap
      if (isSouthFace) {
        addPost(-southStairGapWidth * 0.5, p0.z);
        addPost(southStairGapWidth * 0.5, p0.z);
      }
    }

    emitInstanced(THREE, g, postGeo, materials.carvedMarbleLight, postMats);
    emitInstanced(THREE, g, finialGeo, materials.whiteMarble, finialMats);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 2. IMPERIAL STAIRCASE WITH `游龙御路丹陛` & SPIRAL `抱鼓石`
// ============================================================================
export function createImperialDragonStaircase(
  THREE,
  materials,
  { width = 4.6, rise = 1.85, run = 3.6, steps = 10, withDragonRamp = true, rampWidth = 1.85 } = {}
) {
  const g = new THREE.Group();
  const stepH = rise / steps;
  const stepD = run / steps;

  for (let i = 0; i < steps; i++) {
    const h = rise - i * stepH;
    const step = new THREE.Mesh(new THREE.BoxGeometry(width, h, stepD + 0.04), materials.whiteMarble);
    step.position.set(0, h * 0.5, i * stepD + stepD * 0.5);
    g.add(step);
  }

  const slopeLen = Math.hypot(rise, run);
  const slopePitch = Math.atan2(rise, run);

  if (withDragonRamp) {
    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(rampWidth, 0.22, slopeLen),
      materials.dragonRampMarble
    );
    ramp.position.set(0, rise * 0.5 + 0.08, run * 0.5);
    ramp.rotation.x = slopePitch;
    g.add(ramp);

    for (const sx of [-rampWidth * 0.54, rampWidth * 0.54]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, slopeLen + 0.1), materials.carvedMarbleLight);
      curb.position.set(sx, rise * 0.5 + 0.14, run * 0.5);
      curb.rotation.x = slopePitch;
      g.add(curb);
    }
  }

  // Outer stepped `垂带石` cheek walls + sculpted spiral `抱鼓石` drum-scrolls at foot
  for (const sx of [-width * 0.5 - 0.18, width * 0.5 + 0.18]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, slopeLen + 0.24), materials.whiteMarble);
    cheek.position.set(sx, rise * 0.5 + 0.24, run * 0.5);
    cheek.rotation.x = slopePitch;
    g.add(cheek);

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.36, 12), materials.carvedMarbleLight);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(sx, 0.38, run + 0.16);
    g.add(drum);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 3. SIGNATURE HERO: TWIN GILDED WOODEN COILED-DRAGON COLUMNS (`殿前二金龙盘柱`)
// ============================================================================
export function createGoldDragonColumn(
  THREE,
  materials,
  { height = 5.65, radius = 0.34, coilDir = 1 } = {}
) {
  const g = new THREE.Group();
  g.name = 'dazheng_gold_dragon_column';

  // 1. Stepped White Marble Drum Plinth + 14 Sculpted Lotus Petals (`莲花石柱础`)
  const sqBase = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.9, 0.22, radius * 2.9), materials.whiteMarble);
  sqBase.position.y = 0.11;
  g.add(sqBase);

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.24, radius * 1.46, 0.30, 14),
    materials.carvedMarbleLight
  );
  drum.position.y = 0.37;
  g.add(drum);

  for (let p = 0; p < 14; p++) {
    const pa = (p / 14) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.088, 6, 5), materials.whiteMarble);
    petal.scale.set(0.95, 1.35, 0.55);
    petal.position.set(Math.cos(pa) * (radius * 1.28), 0.34, Math.sin(pa) * (radius * 1.28));
    petal.rotation.y = -pa + Math.PI * 0.5;
    g.add(petal);
  }

  // 2. Crimson Lacquered Core Column Shaft (`朱漆巨柱身`)
  const shaftH = height - 0.52;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.94, radius, shaftH, 16),
    materials.crimsonTimber
  );
  shaft.position.y = 0.52 + shaftH * 0.5;
  g.add(shaft);

  // 3. High-Relief Gilded Sculpted Wooden Dragon Coiling Up the Shaft (`金漆盘龙抱柱`)
  const coilPts = [];
  const coilSteps = 34;
  const turns = 1.82;
  for (let i = 0; i <= coilSteps; i++) {
    const t = i / coilSteps;
    const theta = coilDir * (t * Math.PI * 2 * turns) + Math.PI * 0.35;
    const rOff = radius + 0.115 + Math.sin(t * Math.PI) * 0.04;
    const y = 0.78 + t * (shaftH - 0.82);
    coilPts.push(new THREE.Vector3(Math.cos(theta) * rOff, y, Math.sin(theta) * rOff));
  }
  const dragonCurve = new THREE.CatmullRomCurve3(coilPts);
  const dragonBodyGeo = createTaperedLimbGeometry(THREE, coilPts, 0.075, 0.135, 36, 9);
  g.add(new THREE.Mesh(dragonBodyGeo, materials.goldDragonWood));

  // Instanced 3D Gilded Dorsal Spine Crest Fins along the dragon's back (`金龙脊鳍`)
  const finGeo = new THREE.ConeGeometry(0.044, 0.15, 4);
  const finMats = [];
  const dummy = new THREE.Object3D();
  for (let f = 2; f < 30; f++) {
    const t = f / 32;
    const pt = dragonCurve.getPoint(t);
    const out = new THREE.Vector3(pt.x, 0, pt.z).normalize();
    dummy.position.copy(pt).addScaledVector(out, 0.11);
    dummy.lookAt(pt.x + out.x * 2, pt.y + 0.18, pt.z + out.z * 2);
    dummy.rotateX(Math.PI * 0.5);
    dummy.scale.set(0.85, 0.8 + Math.sin(t * Math.PI) * 0.45, 1.0);
    dummy.updateMatrix();
    finMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, finGeo, materials.gildedGold, finMats);

  // 4 Muscular Golden Legs + Splayed 4-Toed Claws (`金龙四爪`)
  for (const lt of [0.24, 0.44, 0.66, 0.82]) {
    const pt = dragonCurve.getPoint(lt);
    const out = new THREE.Vector3(pt.x, 0, pt.z).normalize();
    const side = new THREE.Vector3(-out.z, 0, out.x).multiplyScalar(lt > 0.5 ? coilDir : -coilDir);
    const pawPos = pt.clone().addScaledVector(out, 0.14).addScaledVector(side, 0.18);
    pawPos.y -= 0.12;
    const legGeo = createTaperedLimbGeometry(THREE, [pt, pawPos], 0.058, 0.042, 5, 6);
    g.add(new THREE.Mesh(legGeo, materials.goldDragonWood));
    for (let cl = -1.5; cl <= 1.5; cl += 1) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.10, 4), materials.gildedGold);
      claw.position.copy(pawPos).addScaledVector(side, cl * 0.028);
      claw.position.y -= 0.04;
      claw.rotation.z = cl * 0.28;
      g.add(claw);
    }
  }

  // Roaring Antlered Gilded Dragon Head (`昂首金龙头 + 鹿角 + 龙须`) descending toward front!
  const headPt = dragonCurve.getPoint(0.96);
  const headGrp = new THREE.Group();
  headGrp.position.set(headPt.x * 1.08, headPt.y + 0.08, headPt.z * 1.08);
  headGrp.rotation.y = Math.atan2(headPt.x, headPt.z) + coilDir * 0.35;
  g.add(headGrp);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.30), materials.goldDragonWood);
  headGrp.add(cranium);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.24), materials.gildedGold);
  snout.position.set(0, 0.03, 0.22);
  headGrp.add(snout);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.20), materials.gildedGold);
  jaw.position.set(0, -0.09, 0.19);
  jaw.rotation.x = 0.28;
  headGrp.add(jaw);

  for (const sx of [-1, 1]) {
    // Forked antlers (`鹿角`)
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.30, 5), materials.gildedGold);
    antler.position.set(sx * 0.09, 0.19, -0.06);
    antler.rotation.set(-0.42, 0, -sx * 0.32);
    headGrp.add(antler);

    // Flowing gilded dragon whiskers (`龙须`)
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.09, 0.0, 0.24),
      new THREE.Vector3(sx * 0.24, -0.06, 0.30),
      new THREE.Vector3(sx * 0.32, -0.18, 0.20),
    ]);
    headGrp.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.013, 5, false), materials.gildedGold));
  }

  // Crimson-and-Gold Flaming Pearl (`火焰宝珠`) suspended near the dragon jaws
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), materials.gildedGold);
  pearl.position.set(coilDir * 0.24, height - 1.15, radius + 0.32);
  g.add(pearl);

  // Sculpted Gilded Auspicious Cloud Scrolls (`金漆祥云`) around shaft
  const cloudGeo = new THREE.TorusGeometry(0.11, 0.04, 5, 8, Math.PI * 1.5);
  const cloudMats = [];
  for (let c = 0; c < 10; c++) {
    const a = c * 1.7 + coilDir;
    const cy = 1.0 + (c / 9) * (shaftH - 1.2);
    dummy.position.set(Math.cos(a) * (radius + 0.06), cy, Math.sin(a) * (radius + 0.06));
    dummy.rotation.set(0.3, -a + Math.PI * 0.5, c * 0.6);
    dummy.scale.setScalar(0.85 + (c % 3) * 0.18);
    dummy.updateMatrix();
    cloudMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, cloudGeo, materials.gildedGold, cloudMats);

  return setShadowFlags(g);
}

// ============================================================================
// 4. MULTI-COMPONENT OCTAGONAL & RECTANGULAR `和玺斗栱` BRACKET RINGS
// ============================================================================
function buildDougongUnitMatrices(
  THREE,
  bx,
  by,
  bz,
  yaw,
  dougongH,
  lists,
  dummy
) {
  const outX = Math.sin(yaw);
  const outZ = Math.cos(yaw);

  // 1. Trapezoidal `坐斗` bearing block
  dummy.position.set(bx, by + dougongH * 0.16, bz);
  dummy.rotation.set(0, yaw, 0);
  dummy.scale.set(1, 1, 1);
  dummy.updateMatrix();
  lists.zuodou.push(dummy.matrix.clone());

  // 2. Transverse `正心瓜栱` & `万栱` cross-arms
  dummy.position.set(bx, by + dougongH * 0.44, bz);
  dummy.rotation.set(0, yaw, 0);
  dummy.scale.set(1, 1, 1);
  dummy.updateMatrix();
  lists.gong.push(dummy.matrix.clone());

  // 3. Stepped outward-cantilevered `翘` & downward-beaked `斜昂嘴` lever arm
  dummy.position.set(bx + outX * 0.24, by + dougongH * 0.66, bz + outZ * 0.24);
  dummy.rotation.set(0.24, yaw, 0);
  dummy.scale.set(1, 1, 1);
  dummy.updateMatrix();
  lists.ang.push(dummy.matrix.clone());

  // 4. Gilded `槽升子` cap blocks
  dummy.position.set(bx + outX * 0.42, by + dougongH * 0.88, bz + outZ * 0.42);
  dummy.rotation.set(0, yaw, 0);
  dummy.scale.set(1, 1, 1);
  dummy.updateMatrix();
  lists.cap.push(dummy.matrix.clone());
}

export function createOctagonalDougongRing(
  THREE,
  materials,
  { radius = 9.4, yBase = 5.65, friezeH = 0.68, dougongH = 0.78, bracketsPerSide = 5 } = {}
) {
  const g = new THREE.Group();
  const corners = getOctagonCorners(radius);

  const zuodouGeo = new THREE.CylinderGeometry(0.14, 0.10, dougongH * 0.28, 4);
  zuodouGeo.rotateY(Math.PI * 0.25);
  const gongGeo = new THREE.BoxGeometry(0.68, dougongH * 0.22, 0.16);
  const angGeo = new THREE.BoxGeometry(0.14, dougongH * 0.24, 0.78);
  const capGeo = new THREE.BoxGeometry(0.24, dougongH * 0.20, 0.24);
  const lists = { zuodou: [], gong: [], ang: [], cap: [] };
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 8; i++) {
    const p0 = corners[i];
    const p1 = corners[(i + 1) % 8];
    const edgeLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    const mx = (p0.x + p1.x) * 0.5;
    const mz = (p0.z + p1.z) * 0.5;
    const outYaw = Math.atan2(mx, mz);

    // Painted `金龙和玺彩画` architrave beam
    const frieze = new THREE.Mesh(
      new THREE.BoxGeometry(edgeLen + 0.16, friezeH, 0.44),
      materials.hexiFrieze
    );
    frieze.position.set(mx, yBase + friezeH * 0.5, mz);
    frieze.rotation.y = outYaw;
    g.add(frieze);

    // Upper crimson `挑檐枋` purlin band
    const purlin = new THREE.Mesh(
      new THREE.BoxGeometry(edgeLen + 0.52, 0.20, 0.46),
      materials.crimsonTimber
    );
    purlin.position.set(mx * 1.045, yBase + friezeH + dougongH + 0.04, mz * 1.045);
    purlin.rotation.y = outYaw;
    g.add(purlin);

    // Multi-component `斗栱` sets along this octagonal facet
    for (let k = 0; k < bracketsPerSide; k++) {
      const t = (k + 0.5) / bracketsPerSide;
      const bx = p0.x + (p1.x - p0.x) * t;
      const bz = p0.z + (p1.z - p0.z) * t;
      buildDougongUnitMatrices(THREE, bx, yBase + friezeH, bz, outYaw, dougongH, lists, dummy);
    }
  }

  emitInstanced(THREE, g, zuodouGeo, materials.dougongBlue, lists.zuodou);
  emitInstanced(THREE, g, gongGeo, materials.dougongBlueGreen, lists.gong);
  emitInstanced(THREE, g, angGeo, materials.crimsonTimber, lists.ang);
  emitInstanced(THREE, g, capGeo, materials.dougongGoldAccent, lists.cap);

  return setShadowFlags(g);
}

export function createRectDougongBand(
  THREE,
  materials,
  { width = 8.0, depth = 8.0, yBase = 4.2, friezeH = 0.56, dougongH = 0.62, bayStep = 1.35 } = {}
) {
  const g = new THREE.Group();
  const hw = width * 0.5;
  const hd = depth * 0.5;

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(width, friezeH, depth), materials.hexiFrieze);
  frieze.position.y = yBase + friezeH * 0.5;
  g.add(frieze);

  const purlin = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.96, 0.18, depth + 0.96),
    materials.crimsonTimber
  );
  purlin.position.y = yBase + friezeH + dougongH + 0.04;
  g.add(purlin);

  const zuodouGeo = new THREE.CylinderGeometry(0.12, 0.09, dougongH * 0.28, 4);
  zuodouGeo.rotateY(Math.PI * 0.25);
  const gongGeo = new THREE.BoxGeometry(0.58, dougongH * 0.22, 0.14);
  const angGeo = new THREE.BoxGeometry(0.12, dougongH * 0.22, 0.66);
  const capGeo = new THREE.BoxGeometry(0.20, dougongH * 0.18, 0.20);
  const lists = { zuodou: [], gong: [], ang: [], cap: [] };
  const dummy = new THREE.Object3D();

  const xCount = Math.max(3, Math.round(width / bayStep));
  for (let i = 0; i <= xCount; i++) {
    const x = -hw + (i / xCount) * width;
    buildDougongUnitMatrices(THREE, x, yBase + friezeH, hd, 0, dougongH, lists, dummy);
    buildDougongUnitMatrices(THREE, x, yBase + friezeH, -hd, Math.PI, dougongH, lists, dummy);
  }
  const zCount = Math.max(3, Math.round(depth / bayStep));
  for (let i = 1; i < zCount; i++) {
    const z = -hd + (i / zCount) * depth;
    buildDougongUnitMatrices(THREE, hw, yBase + friezeH, z, Math.PI * 0.5, dougongH, lists, dummy);
    buildDougongUnitMatrices(THREE, -hw, yBase + friezeH, z, -Math.PI * 0.5, dougongH, lists, dummy);
  }

  emitInstanced(THREE, g, zuodouGeo, materials.dougongBlue, lists.zuodou);
  emitInstanced(THREE, g, gongGeo, materials.dougongBlueGreen, lists.gong);
  emitInstanced(THREE, g, angGeo, materials.crimsonTimber, lists.ang);
  emitInstanced(THREE, g, capGeo, materials.dougongGoldAccent, lists.cap);

  return setShadowFlags(g);
}

// ============================================================================
// 5. SIGNATURE `黄琉璃瓦绿剪边` OCTAGONAL CONCAVE ROOF + 8 RIDGE DRAGONS + CHAINS
// ============================================================================
function buildRoofBeastGroup(THREE, mat, scale = 1.0) {
  const b = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.20), mat);
  body.position.set(0, 0.09, 0);
  b.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.068, 0.18, 6), mat);
  neck.position.set(0, 0.22, 0.06);
  neck.rotation.x = 0.22;
  b.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.064, 6, 5), mat);
  head.position.set(0, 0.32, 0.09);
  b.add(head);
  b.scale.setScalar(scale);
  return b;
}

/**
 * Octagonal Double-Eave Glazed Roof (`黄琉璃瓦绿剪边八角重檐攒尖顶`)
 * Features:
 *   - Concave parabolic swept slopes with baked emerald-green glazed eave border (`绿剪边`)
 *   - Instanced 3D `筒瓦`, emerald `瓦当`, triangular emerald `滴水`, and `飞椽` rafters
 *   - 8 Emerald-and-Gold Glazed Coiling Ridge Dragons (`八面琉璃盘龙垂脊`) on upper tier
 *   - Monumental Gilded Flame-Pearl Finial (`鎏金火焰摩尼宝顶`) + 8 Tensioned Gilded Iron Chains (`八条鎏金铁索`)!
 */
export function createOctagonalGlazedRoof(
  THREE,
  materials,
  {
    eaveRadius = 12.2,
    topRadius = 0.0,
    height = 6.8,
    sag = 0.26,
    cornerLift = 0.72,
    withRidgeDragons = false,
    withFinialAndChains = false,
    withRafters = true,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'octagonal_yellow_green_roof';

  const outerCorners = getOctagonCorners(eaveRadius);
  const innerCorners = getOctagonCorners(topRadius);

  const evalFacetPt = (facetIdx, u, t) => {
    const o0 = outerCorners[facetIdx];
    const o1 = outerCorners[(facetIdx + 1) % 8];
    const i0 = innerCorners[facetIdx];
    const i1 = innerCorners[(facetIdx + 1) % 8];

    const tx = i0.x + (i1.x - i0.x) * u;
    const tz = i0.z + (i1.z - i0.z) * u;
    const ox = o0.x + (o1.x - o0.x) * u;
    const oz = o0.z + (o1.z - o0.z) * u;

    const x = tx + (ox - tx) * t;
    const z = tz + (oz - tz) * t;

    const s = u * 2 - 1;
    const curveY = height * Math.pow(1 - t, 1.0 + sag * 2.15);
    const lift = cornerLift * Math.pow(Math.abs(s), 2.8) * Math.pow(t, 2.0);
    return new THREE.Vector3(x, curveY + lift, z);
  };

  // 1. Build 8 Concave Parabolic Roof Facets + Painted Under-Eave Soffits
  const segU = 12;
  const segV = 12;
  for (let f = 0; f < 8; f++) {
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let j = 0; j <= segV; j++) {
      const t = j / segV;
      for (let i = 0; i <= segU; i++) {
        const u = i / segU;
        const p = evalFacetPt(f, u, t);
        verts.push(p.x, p.y, p.z);
        // UV.y = 1 - t so Canvas bottom (`y = S`, `绿剪边` emerald trim!) maps right to the eave (`t = 1`)!
        uvs.push(u, 1 - t);
      }
    }
    const stride = segU + 1;
    for (let j = 0; j < segV; j++) {
      for (let i = 0; i < segU; i++) {
        const a = j * stride + i;
        const b = (j + 1) * stride + i;
        const c = (j + 1) * stride + (i + 1);
        const d = j * stride + (i + 1);
        indices.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    g.add(new THREE.Mesh(geo, materials.yellowGreenRoof));

    const soffitGeo = geo.clone();
    soffitGeo.translate(0, -0.20, 0);
    g.add(new THREE.Mesh(soffitGeo, materials.dougongBlueGreen));
  }

  // 2. Instanced Emerald `瓦当`, Triangular Emerald `滴水` & Double-Tier Exposed Rafters
  const wadangGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.10, 8);
  wadangGeo.rotateX(Math.PI * 0.5);
  const dishuiGeo = new THREE.ConeGeometry(0.080, 0.16, 3);
  dishuiGeo.rotateX(Math.PI);
  const flyRafterGeo = new THREE.BoxGeometry(0.088, 0.088, 1.02);

  const wadangMats = [];
  const dishuiMats = [];
  const rafterMats = [];
  const dummy = new THREE.Object3D();

  for (let f = 0; f < 8; f++) {
    const o0 = outerCorners[f];
    const o1 = outerCorners[(f + 1) % 8];
    const edgeLen = Math.hypot(o1.x - o0.x, o1.z - o0.z);
    const outYaw = Math.atan2(o0.x + o1.x, o0.z + o1.z);
    const inVec = new THREE.Vector3(-Math.sin(outYaw), 0, -Math.cos(outYaw));
    const count = Math.max(8, Math.round(edgeLen / 0.54));

    for (let i = 1; i < count; i++) {
      const u = i / count;
      const pBot = evalFacetPt(f, u, 1.0);
      dummy.position.copy(pBot);
      dummy.position.y += 0.04;
      dummy.rotation.set(0, outYaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());

      if (i < count - 1) {
        const pMid = evalFacetPt(f, (i + 0.5) / count, 1.0);
        dummy.position.copy(pMid);
        dummy.position.y -= 0.06;
        dummy.rotation.set(0, outYaw, 0);
        dummy.updateMatrix();
        dishuiMats.push(dummy.matrix.clone());
      }

      if (withRafters && i % 2 === 0) {
        dummy.position.copy(pBot).addScaledVector(inVec, 0.44);
        dummy.position.y -= 0.14;
        dummy.rotation.set(0.18, outYaw, 0);
        dummy.updateMatrix();
        rafterMats.push(dummy.matrix.clone());
      }
    }
  }
  emitInstanced(THREE, g, wadangGeo, materials.emeraldGlazeTrim, wadangMats, { cast: false, receive: true });
  emitInstanced(THREE, g, dishuiGeo, materials.emeraldGlazeTrim, dishuiMats, { cast: false, receive: true });
  if (withRafters) {
    emitInstanced(THREE, g, flyRafterGeo, materials.dougongGoldAccent, rafterMats, { cast: false, receive: true });
  }

  // 3. Eight Sweeping Diagonal Hip Ridges (`八面绿琉璃垂脊`) + Glazed Coiling Ridge Dragons + Wind Bells
  const cornerTips = [];
  for (let c = 0; c < 8; c++) {
    const hipPts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14;
      const p = evalFacetPt(c, 0.0, t);
      p.y += 0.22;
      hipPts.push(p);
    }
    const hipCurve = new THREE.CatmullRomCurve3(hipPts);
    // Emerald-green glazed main hip ridge (`翡翠绿垂脊`) + golden cap bead
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hipCurve, 18, 0.16, 6, false), materials.emeraldGlazeTrim));

    const cornerPt = hipPts[hipPts.length - 1];
    cornerTips.push(cornerPt);
    const cornerYaw = Math.atan2(cornerPt.x, cornerPt.z);

    // Sculpted 3D Emerald-and-Gold Glazed Coiling Dragon riding down each of the 8 upper hip ridges!
    if (withRidgeDragons) {
      const drPts = [];
      for (let d = 0; d <= 12; d++) {
        const dt = 0.22 + (d / 12) * 0.52;
        const dp = hipCurve.getPoint(dt);
        const sideWiggle = Math.sin(d * 1.38) * 0.19;
        const sideX = Math.cos(cornerYaw) * sideWiggle;
        const sideZ = -Math.sin(cornerYaw) * sideWiggle;
        drPts.push(new THREE.Vector3(dp.x + sideX, dp.y + 0.24 + Math.abs(Math.sin(d * 0.88)) * 0.16, dp.z + sideZ));
      }
      const drCurve = new THREE.CatmullRomCurve3(drPts);
      g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, drPts, 0.088, 0.155, 16, 8), materials.emeraldDragonGlaze));

      // Gilded dorsal spine crest fins along the ridge dragon's back (`金脊鳍`)
      const rFinGeo = new THREE.ConeGeometry(0.036, 0.14, 4);
      const rFinMats = [];
      for (let k = 1; k < 12; k++) {
        const fp = drCurve.getPoint(k / 12);
        dummy.position.set(fp.x, fp.y + 0.13, fp.z);
        dummy.rotation.set(0.28, cornerYaw, 0);
        dummy.scale.set(0.9, 0.8 + Math.sin((k / 12) * Math.PI) * 0.5, 1.0);
        dummy.updateMatrix();
        rFinMats.push(dummy.matrix.clone());
      }
      emitInstanced(THREE, g, rFinGeo, materials.gildedGold, rFinMats, { cast: false, receive: true });

      // Sculpted roaring gilded dragon head + antlers at lower end of ridge dragon
      const headPt = drPts[drPts.length - 1];
      const hGrp = new THREE.Group();
      hGrp.position.set(headPt.x, headPt.y + 0.10, headPt.z);
      hGrp.rotation.y = cornerYaw;
      const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.19, 0.28), materials.emeraldDragonGlaze);
      hGrp.add(dHead);
      const dSnout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.22), materials.gildedGold);
      dSnout.position.set(0, 0.02, 0.18);
      hGrp.add(dSnout);
      for (const sx of [-0.08, 0.08]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.22, 5), materials.gildedGold);
        ant.position.set(sx, 0.16, -0.05);
        ant.rotation.set(-0.35, 0, -sx * 2.4);
        hGrp.add(ant);
      }
      g.add(hGrp);
    }

    // 5 Sculpted Imperial Roof Beasts marching toward the corner (`仙人走兽`)
    for (let b = 0; b < 5; b++) {
      const bt = 0.72 + (b / 4) * 0.25;
      const bp = hipCurve.getPoint(bt);
      const beast = buildRoofBeastGroup(
        THREE,
        b === 4 ? materials.gildedGold : materials.yellowGlazeTrim,
        b === 4 ? 1.08 : 0.84
      );
      beast.position.set(bp.x, bp.y + 0.12, bp.z);
      beast.rotation.y = cornerYaw;
      g.add(beast);
    }

    // Hanging bronze wind bell (`角梁风铃`) at every corner tip
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), materials.gildedGold);
    bell.position.set(cornerPt.x, cornerPt.y - 0.42, cornerPt.z);
    g.add(bell);
  }

  // 4. Monumental Octagonal Gilded Flame-Pearl Finial (`鎏金宝瓶火焰摩尼宝顶`) + 8 Beaded Gilded Chains (`八条鎏金铁索`)!
  if (withFinialAndChains) {
    const finialPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.02, 0.08),
      new THREE.Vector2(0.86, 0.38),
      new THREE.Vector2(0.54, 0.62),
      new THREE.Vector2(0.76, 1.08),
      new THREE.Vector2(0.58, 1.48),
      new THREE.Vector2(0.26, 1.78),
      new THREE.Vector2(0.46, 2.26),
      new THREE.Vector2(0.24, 2.66),
      new THREE.Vector2(0.32, 3.02),
      new THREE.Vector2(0.0, 3.68),
    ];
    const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 16), materials.gildedGold);
    finial.position.y = height - 0.12;
    g.add(finial);

    // Emerald glazed lotus base collar + 16 gilded lotus petals beneath the golden finial
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.42, 0.48, 8), materials.emeraldGlazeTrim);
    collar.rotation.y = Math.PI / 8;
    collar.position.y = height - 0.10;
    g.add(collar);

    const petalGeo = new THREE.ConeGeometry(0.18, 0.42, 4);
    const petalMats = [];
    for (let p = 0; p < 16; p++) {
      const pa = (p / 16) * Math.PI * 2;
      dummy.position.set(Math.sin(pa) * 1.18, height + 0.12, Math.cos(pa) * 1.18);
      dummy.rotation.set(0.35, pa, 0);
      dummy.scale.set(1.0, 1.0, 0.5);
      dummy.updateMatrix();
      petalMats.push(dummy.matrix.clone());
    }
    emitInstanced(THREE, g, petalGeo, materials.gildedGold, petalMats, { cast: false, receive: true });

    // Iconic Eight Tensioned Gilded Iron Chains (`八条鎏金铁索`) + decorative gilded chain beads!
    const anchorY = height + 1.56;
    const beadGeo = new THREE.OctahedronGeometry(0.068, 0);
    const beadMats = [];
    for (let c = 0; c < 8; c++) {
      const tip = cornerTips[c];
      const start = new THREE.Vector3(tip.x * 0.05, anchorY, tip.z * 0.05);
      const end = new THREE.Vector3(tip.x * 0.90, tip.y + 0.20, tip.z * 0.90);
      const mid = start.clone().lerp(end, 0.5);
      mid.y -= 0.48;
      const chainCurve = new THREE.CatmullRomCurve3([start, mid, end]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 12, 0.036, 5, false), materials.gildedGold));

      for (let b = 1; b <= 6; b++) {
        const bp = chainCurve.getPoint(b / 7);
        dummy.position.copy(bp);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        beadMats.push(dummy.matrix.clone());
      }
    }
    emitInstanced(THREE, g, beadGeo, materials.gildedGold, beadMats, { cast: false, receive: true });
  }

  return setShadowFlags(g);
}

// ============================================================================
// 6. SQUARE PYRAMIDAL PAVILION ROOF (`十王亭四角攒尖顶 · 黄瓦/布瓦绿剪边`)
// ============================================================================
export function createSquarePyramidalPavilionRoof(
  THREE,
  materials,
  { eaveW = 9.2, height = 3.4, sag = 0.26, cornerLift = 0.56, roofMat = null, withFinial = true } = {}
) {
  const g = new THREE.Group();
  const mat = roofMat || materials.greyGreenRoof;
  const hw = eaveW * 0.5;

  const evalPt = (face, s, t) => {
    const curveY = height * Math.pow(1 - t, 1.0 + sag * 2.1);
    const lift = cornerLift * Math.pow(Math.abs(s), 2.8) * Math.pow(t, 2.0);
    const y = curveY + lift;
    if (face === 'S') return new THREE.Vector3(s * hw * t, y, hw * t);
    if (face === 'N') return new THREE.Vector3(-s * hw * t, y, -hw * t);
    if (face === 'E') return new THREE.Vector3(hw * t, y, -s * hw * t);
    return new THREE.Vector3(-hw * t, y, s * hw * t);
  };

  for (const face of ['S', 'N', 'E', 'W']) {
    const segU = 10;
    const segV = 10;
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let j = 0; j <= segV; j++) {
      const t = j / segV;
      for (let i = 0; i <= segU; i++) {
        const u = i / segU;
        const p = evalPt(face, u * 2 - 1, t);
        verts.push(p.x, p.y, p.z);
        uvs.push(u, 1 - t);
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
    g.add(new THREE.Mesh(geo, mat));

    const sof = geo.clone();
    sof.translate(0, -0.16, 0);
    g.add(new THREE.Mesh(sof, materials.dougongBlueGreen));
  }

  // 4 Emerald-Green Glazed Hip Ridges + Corner Finials
  for (const [face, sSign] of [
    ['S', 1],
    ['S', -1],
    ['N', 1],
    ['N', -1],
  ]) {
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const p = evalPt(face, sSign, k / 10);
      p.y += 0.16;
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.13, 6, false), materials.emeraldGlazeTrim));

    const tip = pts[pts.length - 1];
    const beast = buildRoofBeastGroup(THREE, materials.emeraldGlazeTrim, 0.78);
    beast.position.set(tip.x * 0.94, tip.y + 0.08, tip.z * 0.94);
    beast.rotation.y = Math.atan2(tip.x, tip.z);
    g.add(beast);
  }

  if (withFinial) {
    const fPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.08),
      new THREE.Vector2(0.32, 0.36),
      new THREE.Vector2(0.38, 0.68),
      new THREE.Vector2(0.14, 0.98),
      new THREE.Vector2(0.0, 1.38),
    ];
    const fin = new THREE.Mesh(new THREE.LatheGeometry(fPts, 12), materials.gildedGold);
    fin.position.y = height - 0.06;
    g.add(fin);
  }

  return setShadowFlags(g);
}

// ============================================================================
// 7. SWEPT HIP / XIESHAN ROOF (`黄琉璃瓦绿剪边歇山顶` FOR PHOENIX TOWER & ARCHWAYS)
// ============================================================================
export function createSweptHipRoof(
  THREE,
  materials,
  {
    eaveW = 16.0,
    eaveD = 12.0,
    ridgeW = 8.4,
    ridgeD = 0.0,
    height = 3.8,
    sag = 0.24,
    cornerLift = 0.64,
    roofMat = null,
    withRidges = true,
    withEaveTrim = true,
    withBeasts = true,
    xieshanGable = false,
  } = {}
) {
  const g = new THREE.Group();
  const rMat = roofMat || materials.yellowGreenRoof;
  const hw = eaveW * 0.5;
  const hd = eaveD * 0.5;
  const rw = ridgeW * 0.5;
  const rd = ridgeD * 0.5;

  const evalPt = (face, s, t) => {
    const curveY = height * Math.pow(1 - t, 1.0 + sag * 2.1);
    const lift = cornerLift * Math.pow(Math.abs(s), 3.0) * Math.pow(t, 2.0);
    const y = curveY + lift;
    if (face === 'S') return new THREE.Vector3(s * (rw + (hw - rw) * t), y, rd + (hd - rd) * t);
    if (face === 'N') return new THREE.Vector3(-s * (rw + (hw - rw) * t), y, -(rd + (hd - rd) * t));
    if (face === 'E') return new THREE.Vector3(rw + (hw - rw) * t, y, -s * (rd + (hd - rd) * t));
    return new THREE.Vector3(-(rw + (hw - rw) * t), y, s * (rd + (hd - rd) * t));
  };

  for (const [face, segU] of [
    ['S', 14],
    ['N', 14],
    ['E', 10],
    ['W', 10],
  ]) {
    const segV = 10;
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let j = 0; j <= segV; j++) {
      const t = j / segV;
      for (let i = 0; i <= segU; i++) {
        const u = i / segU;
        const p = evalPt(face, u * 2 - 1, t);
        verts.push(p.x, p.y, p.z);
        uvs.push(u, 1 - t);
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
    g.add(new THREE.Mesh(geo, rMat));

    // Painted blue-green under-eave soffit (`檐下望板`)
    const soffitGeo = geo.clone();
    soffitGeo.translate(0, -0.18, 0);
    g.add(new THREE.Mesh(soffitGeo, materials.dougongBlueGreen));
  }

  // Instanced Emerald `瓦当`, `滴水` & Exposed Golden Rafters along all 4 eaves
  if (withEaveTrim) {
    const wadangGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.09, 8);
    wadangGeo.rotateX(Math.PI * 0.5);
    const dishuiGeo = new THREE.ConeGeometry(0.070, 0.14, 3);
    dishuiGeo.rotateX(Math.PI);
    const rafterGeo = new THREE.BoxGeometry(0.075, 0.075, 0.85);
    const wadangMats = [];
    const dishuiMats = [];
    const rafterMats = [];
    const dummy = new THREE.Object3D();

    const faceMeta = [
      { face: 'S', len: eaveW, yaw: 0, inV: [0, -1] },
      { face: 'N', len: eaveW, yaw: Math.PI, inV: [0, 1] },
      { face: 'E', len: eaveD, yaw: Math.PI * 0.5, inV: [-1, 0] },
      { face: 'W', len: eaveD, yaw: -Math.PI * 0.5, inV: [1, 0] },
    ];
    for (const fm of faceMeta) {
      const cnt = Math.max(6, Math.round(fm.len / 0.58));
      for (let i = 1; i < cnt; i++) {
        const s = (i / cnt) * 2 - 1;
        const p = evalPt(fm.face, s, 1.0);
        dummy.position.set(p.x, p.y + 0.04, p.z);
        dummy.rotation.set(0, fm.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        wadangMats.push(dummy.matrix.clone());

        if (i < cnt - 1) {
          const pm = evalPt(fm.face, ((i + 0.5) / cnt) * 2 - 1, 1.0);
          dummy.position.set(pm.x, pm.y - 0.05, pm.z);
          dummy.rotation.set(0, fm.yaw, 0);
          dummy.updateMatrix();
          dishuiMats.push(dummy.matrix.clone());
        }
        if (i % 2 === 0) {
          dummy.position.set(p.x + fm.inV[0] * 0.36, p.y - 0.12, p.z + fm.inV[1] * 0.36);
          dummy.rotation.set(0.18, fm.yaw, 0);
          dummy.updateMatrix();
          rafterMats.push(dummy.matrix.clone());
        }
      }
    }
    emitInstanced(THREE, g, wadangGeo, materials.emeraldGlazeTrim, wadangMats, { cast: false, receive: true });
    emitInstanced(THREE, g, dishuiGeo, materials.emeraldGlazeTrim, dishuiMats, { cast: false, receive: true });
    emitInstanced(THREE, g, rafterGeo, materials.dougongGoldAccent, rafterMats, { cast: false, receive: true });
  }

  // Optional Authentic Xieshan Gable Tympanums (`歇山山花板` + `博风板` + `悬鱼`) on East & West ends!
  if (xieshanGable && ridgeD <= 0.01 && ridgeW > 0.5) {
    const gableBaseY = height * 0.42;
    const gableH = height - gableBaseY;
    const gableSpan = eaveD * 0.42;

    const triShape = new THREE.Shape();
    triShape.moveTo(-gableSpan * 0.5, 0);
    triShape.lineTo(gableSpan * 0.5, 0);
    triShape.lineTo(0, gableH);
    triShape.closePath();
    const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.24, bevelEnabled: false });
    triGeo.translate(0, 0, -0.12);

    for (const sx of [-1, 1]) {
      const gGrp = new THREE.Group();
      gGrp.position.set(sx * (rw + 0.08), gableBaseY, 0);
      gGrp.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;

      // Recessed carved crimson & gold gable tympanum (`山花板`)
      gGrp.add(new THREE.Mesh(triGeo, materials.crimsonWall));

      // Swept gilded bargeboards (`博风板`) flanking the gable
      const slopeLen = Math.hypot(gableSpan * 0.5 + 0.4, gableH + 0.2);
      const slopeAng = Math.atan2(gableH, gableSpan * 0.5);
      for (const bs of [-1, 1]) {
        const barge = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.26, 0.34), materials.crimsonTimber);
        barge.position.set(bs * gableSpan * 0.25, gableH * 0.5 + 0.06, 0.06);
        barge.rotation.z = -bs * slopeAng;
        gGrp.add(barge);
      }

      // Carved gilded hanging fish pendant (`悬鱼`) at gable apex
      const fish = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.82, 4), materials.gildedGold);
      fish.rotation.x = Math.PI;
      fish.position.set(0, gableH - 0.52, 0.22);
      gGrp.add(fish);

      g.add(gGrp);
    }
  }

  if (withRidges) {
    if (ridgeD <= 0.01 && ridgeW > 0.2) {
      const mainRidge = new THREE.Mesh(
        new THREE.BoxGeometry(ridgeW + 0.44, 0.40, 0.38),
        materials.emeraldGlazeTrim
      );
      mainRidge.position.set(0, height + 0.20, 0);
      g.add(mainRidge);
      const goldCap = new THREE.Mesh(
        new THREE.BoxGeometry(ridgeW + 0.48, 0.16, 0.40),
        materials.gildedGold
      );
      goldCap.position.set(0, height + 0.46, 0);
      g.add(goldCap);

      // Sculpted two-part curling `正吻` dragon ridge-end finials
      for (const sx of [-1, 1]) {
        const cwGrp = new THREE.Group();
        cwGrp.position.set(sx * (rw + 0.12), height + 0.36, 0);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.34), materials.yellowGlazeTrim);
        body.position.y = 0.28;
        cwGrp.add(body);
        const curl = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.09, 6, 10, Math.PI * 1.2), materials.gildedGold);
        curl.position.set(-sx * 0.14, 0.72, 0);
        cwGrp.add(curl);
        g.add(cwGrp);
      }
    }

    for (const [face, sSign] of [
      ['S', 1],
      ['S', -1],
      ['N', 1],
      ['N', -1],
    ]) {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const p = evalPt(face, sSign, k / 10);
        p.y += 0.18;
        pts.push(p);
      }
      const hipCurve = new THREE.CatmullRomCurve3(pts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(hipCurve, 14, 0.14, 6, false), materials.emeraldGlazeTrim));

      if (withBeasts) {
        const tip = pts[pts.length - 1];
        const yaw = Math.atan2(tip.x, tip.z);
        for (let b = 0; b < 3; b++) {
          const bp = hipCurve.getPoint(0.76 + (b / 2) * 0.22);
          const beast = buildRoofBeastGroup(
            THREE,
            b === 2 ? materials.gildedGold : materials.yellowGlazeTrim,
            b === 2 ? 0.92 : 0.72
          );
          beast.position.set(bp.x, bp.y + 0.10, bp.z);
          beast.rotation.y = yaw;
          g.add(beast);
        }
      }
    }
  }

  return setShadowFlags(g);
}

// ============================================================================
// 8. CARVED NINE-DRAGON PLAQUE, EIGHT-BANNER STANDARD, FIRE VAT & BRONZE LION
// ============================================================================
export function createCarvedDragonPlaque(THREE, materials, faceMat, { width = 1.4, height = 2.4 } = {}) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.12), [
    materials.gildedGold,
    materials.gildedGold,
    materials.gildedGold,
    materials.gildedGold,
    faceMat,
    materials.crimsonTimber,
  ]);
  g.add(board);

  const frameT = 0.11;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + frameT * 2.2, frameT, 0.18), materials.gildedGold);
  topBar.position.y = height * 0.5 + frameT * 0.45;
  g.add(topBar);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + frameT * 2.2, frameT, 0.18), materials.gildedGold);
  botBar.position.y = -height * 0.5 - frameT * 0.45;
  g.add(botBar);
  for (const sx of [-1, 1]) {
    const sideBar = new THREE.Mesh(new THREE.BoxGeometry(frameT, height + frameT, 0.18), materials.gildedGold);
    sideBar.position.x = sx * (width * 0.5 + frameT * 0.45);
    g.add(sideBar);
  }
  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), materials.gildedGold);
  crest.scale.set(1.4, 0.85, 0.65);
  crest.position.set(0, height * 0.5 + frameT + 0.08, 0.04);
  g.add(crest);
  return g;
}

/**
 * Ceremonial Manchu Eight-Banner Flagpole & Animated Silk Banner (`满洲八旗军旗`)
 */
export function createEightBannerStandard(
  THREE,
  materials,
  { bannerMat, height = 9.2, flagW = 2.55, flagH = 1.85, phase = 0 } = {}
) {
  const g = new THREE.Group();

  // Carved marble drum socket (`旗杆石墩`)
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.65, 8), materials.whiteMarble);
  sock.position.y = 0.325;
  g.add(sock);

  // Tall crimson lacquered wooden flagpole + gilded spear finial (`鎏金缨枪旗顶`)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.105, height, 8), materials.crimsonTimber);
  pole.position.y = height * 0.5;
  g.add(pole);

  const spear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 6), materials.gildedGold);
  spear.position.y = height + 0.28;
  g.add(spear);

  const collar = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), materials.gildedGold);
  collar.position.y = height - 0.02;
  g.add(collar);

  // Subdivided silk banner cloth (anchored at x = 0 along pole, waves dynamically along +X!)
  const flagGeo = new THREE.PlaneGeometry(flagW, flagH, 12, 4);
  flagGeo.translate(flagW * 0.5 + 0.07, 0, 0);
  const baseZ = new Float32Array(flagGeo.attributes.position.count);
  const flagMesh = new THREE.Mesh(flagGeo, bannerMat);
  flagMesh.position.y = height - flagH * 0.5 - 0.18;
  g.add(flagMesh);

  return {
    group: setShadowFlags(g),
    flagEntry: { mesh: flagMesh, flagW, phase, baseZ },
  };
}

/**
 * Imperial Gilded Bronze Fire-Water Cauldron (`鎏金太平大铜缸`)
 */
export function createGildedFireVat(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.34, 12), materials.whiteMarble);
  ped.position.y = 0.17;
  g.add(ped);

  const vatPts = [
    new THREE.Vector2(0.0, 0.34),
    new THREE.Vector2(0.56, 0.38),
    new THREE.Vector2(0.84, 0.88),
    new THREE.Vector2(0.88, 1.24),
    new THREE.Vector2(0.76, 1.54),
    new THREE.Vector2(0.82, 1.62),
    new THREE.Vector2(0.70, 1.62),
    new THREE.Vector2(0.68, 1.46),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(vatPts, 18), materials.gildedVatBronze));

  // Twin beast-head bronze ring handles (`铺首衔环`)
  for (const sx of [-0.88, 0.88]) {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), materials.gildedGold);
    boss.position.set(sx, 1.16, 0);
    g.add(boss);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 12), materials.gildedGold);
    ring.position.set(sx * 1.04, 1.02, 0);
    ring.rotation.y = Math.PI * 0.5;
    g.add(ring);
  }
  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

/**
 * Sculpted Guarding Bronze Imperial Lion (`镇殿铜狮`)
 */
export function createBronzeLion(THREE, materials, { scale = 1.0, mirror = 1 } = {}) {
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.36, 1.72), materials.whiteMarble);
  base1.position.y = 0.18;
  g.add(base1);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.44, 1.48), materials.carvedMarbleLight);
  base2.position.y = 0.58;
  g.add(base2);

  const lion = new THREE.Group();
  lion.position.y = 0.80;
  lion.scale.x = mirror;
  g.add(lion);

  const mat = materials.gildedVatBronze;
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.40, 10, 8), mat);
  haunch.scale.set(0.95, 0.85, 1.15);
  haunch.position.set(0, 0.36, -0.24);
  lion.add(haunch);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), mat);
  chest.scale.set(1.02, 1.12, 0.95);
  chest.position.set(0, 0.68, 0.16);
  lion.add(chest);

  for (const sx of [-0.22, 0.22]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.64, 8), mat);
    leg.position.set(sx, 0.32, 0.34);
    lion.add(leg);
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 7), materials.gildedGold);
  ball.position.set(0.22, 0.16, 0.48);
  lion.add(ball);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 8), mat);
  head.position.set(0, 1.12, 0.22);
  lion.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.20), mat);
  snout.position.set(0, 1.06, 0.44);
  lion.add(snout);

  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

/**
 * Ceremonial Imperial Bronze Incense Censer (`铜鼎香炉`) & Hexagonal Palace Lantern (`鎏金宫灯`)
 */
export function createBronzeCenser(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.98, 0.42, 8), materials.whiteMarble);
  ped.position.y = 0.21;
  g.add(ped);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.72, 8), materials.ancientBronze);
    leg.position.set(Math.cos(a) * 0.40, 0.76, Math.sin(a) * 0.40);
    g.add(leg);
  }
  const bowlPts = [
    new THREE.Vector2(0.0, 0.94),
    new THREE.Vector2(0.54, 1.02),
    new THREE.Vector2(0.74, 1.38),
    new THREE.Vector2(0.68, 1.72),
    new THREE.Vector2(0.78, 1.84),
    new THREE.Vector2(0.56, 1.88),
    new THREE.Vector2(0.42, 2.34),
    new THREE.Vector2(0.0, 2.72),
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 16), materials.ancientBronze));
  for (const sx of [-0.72, 0.72]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.052, 6, 12, Math.PI * 1.45), materials.gildedGold);
    ear.position.set(sx, 1.62, 0);
    g.add(ear);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 7), materials.gildedGold);
  knob.position.y = 2.82;
  g.add(knob);
  g.scale.setScalar(scale);
  return setShadowFlags(g);
}

export function createPalaceLantern(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 5), materials.gildedGold);
  cord.position.y = -0.24;
  g.add(cord);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 6), materials.crimsonTimber);
  cap.position.y = -0.54;
  g.add(cap);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.52, 6), materials.lanternGlow);
  body.position.y = -0.90;
  g.add(body);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.12, 0.14, 6), materials.gildedGold);
  bot.position.y = -1.22;
  g.add(bot);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.38, 5), materials.crimsonTimber);
  tassel.position.y = -1.46;
  tassel.rotation.x = Math.PI;
  g.add(tassel);
  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// 9. HIGH-CRAFT PITCHED GLAZED PALACE WALL, VAULTED ARCHWAY & VERANDA RAILING
// ============================================================================

/**
 * Authentic Sloped `黄琉璃瓦绿剪边人字坡墙帽` Palace Wall Segment (zero flat LEGO boxes!)
 */
export function createPitchedPalaceWallSegment(
  THREE,
  materials,
  { length = 20.0, wallH = 4.2, thickness = 0.96 } = {}
) {
  const g = new THREE.Group();

  // 1. Stepped blue-grey brick plinth (`青砖墙碱`) + weathered stone drip course
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.78, thickness + 0.24),
    materials.greyBrickWall
  );
  plinth.position.y = 0.39;
  g.add(plinth);

  const dripLedge = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.06, 0.12, thickness + 0.30),
    materials.qiluLimestone
  );
  dripLedge.position.y = 0.80;
  g.add(dripLedge);

  // 2. Weathered cinnabar-oxblood palace plaster core + periodic wall pilasters (`壁柱`)
  const bodyH = wallH - 0.86;
  const body = new THREE.Mesh(new THREE.BoxGeometry(length, bodyH, thickness), materials.crimsonWall);
  body.position.y = 0.86 + bodyH * 0.5;
  g.add(body);

  const pilCount = Math.max(2, Math.floor(length / 7.5));
  for (let i = 0; i <= pilCount; i++) {
    const px = -length * 0.5 + (i / pilCount) * length;
    const pil = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, bodyH + 0.08, thickness + 0.14),
      materials.crimsonWall
    );
    pil.position.set(px, 0.86 + bodyH * 0.5, 0);
    g.add(pil);
  }

  // 3. Molded stone & painted `砖雕檐口` eave frieze beneath tile coping
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.12, 0.22, thickness + 0.36),
    materials.qiluLimestone
  );
  cornice.position.y = wallH + 0.08;
  g.add(cornice);

  // 4. True Double-Sloped Pitched `黄琉璃瓦绿剪边` Wall Roof Coping (`人字坡瓦顶`, modular bays keep clamped UVs crisp!)
  const slopeW = 0.96;
  const slopeAngle = 0.52;
  const totalLen = length + 0.24;
  const bayCount = Math.max(1, Math.round(totalLen / 6.2));
  const bayLen = totalLen / bayCount;
  const slopeGeo = new THREE.PlaneGeometry(bayLen + 0.02, slopeW, 4, 2);

  for (let b = 0; b < bayCount; b++) {
    const bx = -totalLen * 0.5 + (b + 0.5) * bayLen;
    for (const sz of [-1, 1]) {
      const plane = new THREE.Mesh(slopeGeo, materials.yellowGreenRoof);
      plane.position.set(bx, wallH + 0.42, sz * 0.39);
      plane.rotation.x = sz > 0 ? -(Math.PI * 0.5 - slopeAngle) : Math.PI * 0.5 - slopeAngle;
      if (sz < 0) plane.rotation.z = Math.PI;
      g.add(plane);
    }
  }

  // Emerald-green glazed central ridge + golden crest bead (`绿琉璃正脊`)
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.24, 0.24, 0.26),
    materials.emeraldGlazeTrim
  );
  ridge.position.y = wallH + 0.68;
  g.add(ridge);

  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.28, 0.09, 0.30),
    materials.yellowGlazeTrim
  );
  ridgeCap.position.y = wallH + 0.82;
  g.add(ridgeCap);

  return setShadowFlags(g);
}

/**
 * True Semicircular Stone-Voussoir Vaulted Archway (`圆拱青石券门与朱红铜钉宫门`)
 */
export function createVaultedBrickArchway(
  THREE,
  materials,
  { width = 3.2, wallH = 4.6, depth = 1.25 } = {}
) {
  const g = new THREE.Group();
  const hw = width * 0.5;
  const springH = wallH - hw - 0.55;

  // Outer carved stone surround frame with semicircular cutout via ExtrudeGeometry
  const frameW = width + 1.15;
  const shape = new THREE.Shape();
  shape.moveTo(-frameW * 0.5, 0);
  shape.lineTo(frameW * 0.5, 0);
  shape.lineTo(frameW * 0.5, wallH);
  shape.lineTo(-frameW * 0.5, wallH);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-hw, 0);
  hole.lineTo(-hw, springH);
  hole.absarc(0, springH, hw, Math.PI, 0, true);
  hole.lineTo(hw, 0);
  hole.closePath();
  shape.holes.push(hole);

  const archFrame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }),
    materials.whiteMarble
  );
  archFrame.position.z = -0.21;
  g.add(archFrame);

  // Radial carved stone voussoir blocks (`放射状券石`) + raised keystone around arch crown
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const isKey = i === 5;
    const vBlock = new THREE.Mesh(
      new THREE.BoxGeometry(isKey ? 0.34 : 0.24, isKey ? 0.52 : 0.36, 0.50),
      isKey ? materials.carvedMarbleLight : materials.qiluLimestone
    );
    vBlock.position.set(Math.cos(a) * (hw + 0.16), springH + Math.sin(a) * (hw + 0.16), 0.04);
    vBlock.rotation.z = a - Math.PI * 0.5;
    g.add(vBlock);
  }

  // Deep recessed barrel vault shadow cavity
  const vaultBack = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.1, wallH - 0.35, depth),
    materials.throneHallInterior
  );
  vaultBack.position.set(0, (wallH - 0.35) * 0.5, -depth * 0.52);
  g.add(vaultBack);

  // Recessed Imperial Crimson Studded Double Doors (`朱红九路铜钉宫门`) inside the arch
  const doorH = springH + hw * 0.72;
  for (const sx of [-1, 1]) {
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(hw - 0.06, doorH, 0.16),
      materials.crimsonTimber
    );
    leaf.position.set(sx * (hw * 0.5), doorH * 0.5, -0.42);
    g.add(leaf);

    // Gilded beast-head door knocker ring (`铺首衔环`)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 10), materials.gildedGold);
    ring.position.set(sx * 0.28, doorH * 0.44, -0.32);
    g.add(ring);
  }

  // Instanced gilded brass door studs (`门钉`)
  const studGeo = new THREE.SphereGeometry(0.036, 6, 5);
  const studMats = [];
  const dummy = new THREE.Object3D();
  for (const sx of [-1, 1]) {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        dummy.position.set(
          sx * (0.26 + c * 0.30),
          0.65 + r * 0.48,
          -0.33
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 0.6);
        dummy.updateMatrix();
        studMats.push(dummy.matrix.clone());
      }
    }
  }
  emitInstanced(THREE, g, studGeo, materials.gildedGold, studMats, { cast: false, receive: true });

  return setShadowFlags(g);
}

/**
 * Wrap-Around 3D Crimson & Gold Veranda Balustrade (`平座雕花木栏杆`)
 */
export function createVerandaBalustrade(
  THREE,
  materials,
  { width = 12.0, depth = 9.0, height = 0.88 } = {}
) {
  const g = new THREE.Group();
  const hw = width * 0.5;
  const hd = depth * 0.5;

  const postGeo = new THREE.BoxGeometry(0.14, height + 0.14, 0.14);
  const finialGeo = new THREE.SphereGeometry(0.085, 7, 6);
  const postMats = [];
  const finialMats = [];
  const dummy = new THREE.Object3D();

  const addSide = (x0, z0, x1, z1) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;

    const sideGrp = new THREE.Group();
    sideGrp.position.set(mx, 0, mz);
    sideGrp.rotation.y = yaw;

    // Top handrail (`扶手`), bottom sill (`地栿`), and middle carved fretwork rail
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, len), materials.crimsonTimber);
    topBar.position.y = height;
    sideGrp.add(topBar);

    const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, len), materials.dougongGoldAccent);
    midBar.position.y = height * 0.56;
    sideGrp.add(midBar);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, len), materials.crimsonTimber);
    botBar.position.y = 0.06;
    sideGrp.add(botBar);

    // Vertical crimson lattice pickets (`栏杆棂条`)
    const picketCount = Math.max(4, Math.round(len / 0.42));
    for (let i = 1; i < picketCount; i++) {
      const pz = -len * 0.5 + (i / picketCount) * len;
      const pk = new THREE.Mesh(new THREE.BoxGeometry(0.055, height - 0.16, 0.055), materials.crimsonTimber);
      pk.position.set(0, height * 0.5, pz);
      sideGrp.add(pk);
    }
    g.add(sideGrp);

    // Baluster posts & gilded finials
    const postCount = Math.max(2, Math.round(len / 2.2));
    for (let i = 0; i <= postCount; i++) {
      const t = i / postCount;
      const px = x0 + dx * t;
      const pz = z0 + dz * t;
      dummy.position.set(px, height * 0.5 + 0.04, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postMats.push(dummy.matrix.clone());

      dummy.position.set(px, height + 0.15, pz);
      dummy.updateMatrix();
      finialMats.push(dummy.matrix.clone());
    }
  };

  addSide(-hw, hd, hw, hd);
  addSide(hw, hd, hw, -hd);
  addSide(hw, -hd, -hw, -hd);
  addSide(-hw, -hd, -hw, hd);

  emitInstanced(THREE, g, postGeo, materials.crimsonTimber, postMats, { cast: false, receive: true });
  emitInstanced(THREE, g, finialGeo, materials.gildedGold, finialMats, { cast: false, receive: true });

  return setShadowFlags(g);
}
