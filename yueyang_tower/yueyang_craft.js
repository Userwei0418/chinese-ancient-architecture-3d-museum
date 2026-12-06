/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * Flagship Hu-Xiang Procedural Architectural, Helmet-Roof (`盔顶`),
 * 3D Instanced Tile-Rib, Blooming Ruyi-Dougong (`层叠如意斗拱`) & Timber Joinery Builders
 */

import {
  createSharedWeepingWillow,
  createSharedBroadleafTree,
  createSharedBambooGrove,
} from '../shared_assets/botanical_kit.js';

export function enableShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function finalizeInstanced(mesh) {
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function ringPoint(sideIdx, f, hx, hz) {
  const s = -1 + 2 * f;
  if (sideIdx === 0) return [s * hx, hz];
  if (sideIdx === 1) return [hx, -s * hz];
  if (sideIdx === 2) return [-s * hx, -hz];
  return [-hx, s * hz];
}

/**
 * Evaluates the iconic Yueyang Tower Helmet Roof (`将军盔顶`) S-inflection profile:
 *   v = 0 -> ridge crown (`y = 1.0`), high-shouldered convex warrior-helmet dome across upper/mid slope,
 *   inflecting gracefully around v ≈ 0.65 into a sweeping concave flying eave at v = 1 (`y = 0.0`).
 */
export function helmetProfileY(v) {
  const u = 1 - v;
  // Cubic Bezier with P0=1.0, P1=1.02 (fuller shoulder), P2=0.12 (sweeping concave eaves), P3=0.0
  return u * u * u * 1.0 + 3 * u * u * v * 1.02 + 3 * u * v * v * 0.12;
}

export function helmetBellyFlare(v) {
  // Distinctive outward helmet swell in mid-upper body (`盔腹浑圆隆起`)
  return 1.0 + Math.sin(v * Math.PI) * 0.088 * (1 - v * 0.30);
}

export function evalHelmetPoint(sideIdx, f, v, cfg) {
  const {
    ridgeHX = 0.52,
    ridgeHZ = 3.25,
    outerHX = 9.55,
    outerHZ = 11.55,
    yEave = 24.30,
    riseY = 5.15,
    cornerLift = 1.02,
  } = cfg;
  const [ix, iz] = ringPoint(sideIdx, f, ridgeHX, ridgeHZ);
  const [ox, oz] = ringPoint(sideIdx, f, outerHX, outerHZ);
  const belly = helmetBellyFlare(v);
  const px = (ix + (ox - ix) * v) * belly;
  const pz = (iz + (oz - iz) * v) * belly;

  const cornerDist = Math.min(f, 1 - f) * 2;
  const cornerWeight = Math.pow(1 - cornerDist, 2.3);
  const lift = cornerWeight * Math.pow(v, 1.85) * cornerLift;
  const cornerFlare = 1 + cornerWeight * Math.pow(v, 2.0) * 0.086;
  const py = yEave + riseY * helmetProfileY(v) + lift;
  return [px * cornerFlare, py, pz * cornerFlare];
}

export function evalSkirtPoint(sideIdx, f, v, cfg) {
  const {
    innerHX,
    innerHZ,
    outerHX,
    outerHZ,
    yInner,
    yOuter,
    sag = 0.24,
    cornerLift = 0.72,
  } = cfg;
  const [ix, iz] = ringPoint(sideIdx, f, innerHX, innerHZ);
  const [ox, oz] = ringPoint(sideIdx, f, outerHX, outerHZ);
  const px = ix + (ox - ix) * v;
  const pz = iz + (oz - iz) * v;
  const baseY = yInner + (yOuter - yInner) * v - Math.sin(v * Math.PI) * sag;

  const cornerDist = Math.min(f, 1 - f) * 2;
  const cornerWeight = Math.pow(1 - cornerDist, 2.25);
  const lift = cornerWeight * Math.pow(v, 1.8) * cornerLift;
  const flare = 1 + cornerWeight * Math.pow(v, 1.95) * 0.068;
  return [px * flare, baseY + lift, pz * flare];
}

/**
 * Builds the bespoke parametric General's Helmet Roof (`纯木将军盔顶`) shell geometry.
 */
export function createHelmetRoofGeometry(
  THREE,
  {
    ridgeHX = 0.52,
    ridgeHZ = 3.25,
    outerHX = 9.55,
    outerHZ = 11.55,
    yEave = 24.30,
    riseY = 5.15,
    cornerLift = 1.02,
    thickness = 0.16,
    uSegs = 20,
    vSegs = 16,
  }
) {
  const cfg = { ridgeHX, ridgeHZ, outerHX, outerHZ, yEave, riseY, cornerLift };
  const totalU = uSegs * 4;
  const positions = [];
  const uvs = [];
  const indices = [];
  const rows = vSegs + 1;
  const cols = totalU + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      for (let c = 0; c <= totalU; c++) {
        const sideIdx = Math.min(3, Math.floor(c / uSegs));
        const f = (c - sideIdx * uSegs) / uSegs;
        const [x, y, z] = evalHelmetPoint(sideIdx, f, v, cfg);
        positions.push(x, y + yOff, z);
        uvs.push((c / uSegs) * 2.8, v * 2.4);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);

      const ba = topCount + a;
      const bb = topCount + b;
      const bd = topCount + d;
      const be = topCount + e;
      indices.push(ba, bb, bd, bb, be, bd);
    }
  }

  // Outer drip fascia connecting top & bottom eave loops
  const lastRow = vSegs * cols;
  for (let c = 0; c < totalU; c++) {
    const t0 = lastRow + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = topCount + t1;
    indices.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Shared helper that populates 3D InstancedMesh cylindrical glazed tile ribs (`立体黄琉璃筒瓦垅`),
 * emerald-green glazed eave border tiles (`翡翠绿琉璃剪边`), gilded lotus `瓦当`, emerald `滴水`,
 * double-tier rafters (`朱漆方飞椽 + 老檐圆椽`), and upturned corner horn beams (`子角梁`)
 * along ANY parametric 4-sided curved roof evaluator (`evalHelmetPoint` or `evalSkirtPoint`).
 */
function populateInstancedRoofSurfaceDetails(THREE, parent, materials, evalFn, cfg, opts = {}) {
  const {
    ribsPerLongSide = 28,
    ribsPerShortSide = 22,
    vSteps = 6,
    ribRadius = 0.068,
    emeraldBorderStartV = 0.84,
    rafterCountLong = 34,
    rafterCountShort = 26,
    rafterVStart = 0.62,
    rafterVEnd = 0.99,
    rafterDrop = 0.22,
    isGreenRoof = false,
  } = opts;

  const goldRibTransforms = [];
  const greenRibTransforms = [];
  const wadangTransforms = [];
  const dishuiTransforms = [];
  const flyRafterTransforms = [];
  const roundRafterTransforms = [];

  const upAxis = new THREE.Vector3(0, 1, 0);
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();

  // 1. 3D Cylindrical Glazed Tile Ribs + Eave `瓦当` & `滴水`
  for (let sideIdx = 0; sideIdx < 4; sideIdx++) {
    const isLongSide = sideIdx === 1 || sideIdx === 3;
    const nRibs = isLongSide ? ribsPerLongSide : ribsPerShortSide;
    for (let i = 1; i < nRibs; i++) {
      const f = i / nRibs;
      for (let s = 0; s < vSteps; s++) {
        const v0 = s / vSteps;
        const v1 = (s + 1) / vSteps;
        const a = evalFn(sideIdx, f, v0, cfg);
        const b = evalFn(sideIdx, f, v1, cfg);
        p0.set(a[0], a[1] + 0.045, a[2]);
        p1.set(b[0], b[1] + 0.045, b[2]);
        dir.subVectors(p1, p0);
        const len = dir.length();
        if (len < 0.01) continue;
        mid.addVectors(p0, p1).multiplyScalar(0.5);
        quat.setFromUnitVectors(upAxis, dir.normalize());
        const m = new THREE.Matrix4().compose(mid, quat, scale.set(1, len * 1.03, 1));
        if (isGreenRoof || v0 >= emeraldBorderStartV) {
          greenRibTransforms.push(m);
        } else {
          goldRibTransforms.push(m);
        }
      }

      // Gilded circular `瓦当` faceplate & emerald pointed `滴水` lip at eave terminus (v = 1)
      const ePrev = evalFn(sideIdx, f, 0.92, cfg);
      const eTip = evalFn(sideIdx, f, 1.0, cfg);
      p0.set(ePrev[0], ePrev[1], ePrev[2]);
      p1.set(eTip[0], eTip[1], eTip[2]);
      dir.subVectors(p1, p0).normalize();
      quat.setFromUnitVectors(upAxis, dir);

      const wadPos = p1.clone().addScaledVector(dir, 0.04);
      wadPos.y += 0.04;
      wadangTransforms.push(new THREE.Matrix4().compose(wadPos, quat, scale.set(1, 1, 1)));

      // Drip lip sits slightly below and between adjacent tile ribs
      if (i < nRibs - 1) {
        const fMid = (i + 0.5) / nRibs;
        const dTip = evalFn(sideIdx, fMid, 1.0, cfg);
        const dripPos = new THREE.Vector3(dTip[0], dTip[1] - 0.06, dTip[2]).addScaledVector(dir, 0.06);
        const dQuat = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(0, sideIdx === 0 ? 0 : sideIdx === 1 ? Math.PI * 0.5 : sideIdx === 2 ? Math.PI : -Math.PI * 0.5, 0)
        );
        dishuiTransforms.push(new THREE.Matrix4().compose(dripPos, dQuat, scale.set(1, 1, 1)));
      }
    }

    // 2. Double-Tier Rafters (`朱漆方飞椽` + `老檐圆椽`) under eave soffit
    const nRaf = isLongSide ? rafterCountLong : rafterCountShort;
    for (let r = 1; r < nRaf; r++) {
      const f = r / nRaf;
      const rIn = evalFn(sideIdx, f, rafterVStart, cfg);
      const rMid = evalFn(sideIdx, f, (rafterVStart + rafterVEnd) * 0.54, cfg);
      const rOut = evalFn(sideIdx, f, rafterVEnd, cfg);

      // Inner round rafter (`老檐圆椽`)
      p0.set(rIn[0], rIn[1] - rafterDrop, rIn[2]);
      p1.set(rMid[0], rMid[1] - rafterDrop * 0.85, rMid[2]);
      dir.subVectors(p1, p0);
      const len1 = dir.length();
      if (len1 > 0.05) {
        mid.addVectors(p0, p1).multiplyScalar(0.5);
        quat.setFromUnitVectors(upAxis, dir.normalize());
        roundRafterTransforms.push(new THREE.Matrix4().compose(mid, quat, scale.set(1, len1, 1)));
      }

      // Outer square flying rafter (`朱漆方飞椽`) projecting crisply to the eave lip
      p0.set(rMid[0], rMid[1] - rafterDrop * 0.72, rMid[2]);
      p1.set(rOut[0], rOut[1] - rafterDrop * 0.62, rOut[2]);
      dir.subVectors(p1, p0);
      const len2 = dir.length();
      if (len2 > 0.05) {
        mid.addVectors(p0, p1).multiplyScalar(0.5);
        quat.setFromUnitVectors(upAxis, dir.normalize());
        flyRafterTransforms.push(new THREE.Matrix4().compose(mid, quat, scale.set(1, len2 * 1.04, 1)));
      }
    }
  }

  // Instantiate batched meshes (only 6 draw calls total for the entire roof!)
  if (goldRibTransforms.length > 0) {
    const geo = new THREE.CylinderGeometry(ribRadius, ribRadius, 1.0, 6, 1, true);
    const im = new THREE.InstancedMesh(geo, materials.goldRidgeGlaze, goldRibTransforms.length);
    goldRibTransforms.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  }
  if (greenRibTransforms.length > 0) {
    const geo = new THREE.CylinderGeometry(ribRadius * 1.04, ribRadius * 1.04, 1.0, 6, 1, true);
    const im = new THREE.InstancedMesh(geo, materials.greenRidgeGlaze, greenRibTransforms.length);
    greenRibTransforms.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  }
  if (wadangTransforms.length > 0) {
    const geo = new THREE.CylinderGeometry(ribRadius * 1.48, ribRadius * 1.48, 0.07, 10);
    const im = new THREE.InstancedMesh(geo, materials.gildedBronze, wadangTransforms.length);
    wadangTransforms.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  }
  if (dishuiTransforms.length > 0) {
    const geo = new THREE.ConeGeometry(ribRadius * 1.35, 0.16, 4);
    geo.rotateX(Math.PI);
    const im = new THREE.InstancedMesh(geo, materials.greenRidgeGlaze, dishuiTransforms.length);
    dishuiTransforms.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  }
  if (roundRafterTransforms.length > 0) {
    const geo = new THREE.CylinderGeometry(0.048, 0.052, 1.0, 6);
    const im = new THREE.InstancedMesh(geo, materials.darkEaveWood, roundRafterTransforms.length);
    roundRafterTransforms.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  }
  if (flyRafterTransforms.length > 0) {
    const geo = new THREE.BoxGeometry(0.088, 1.0, 0.082);
    const im = new THREE.InstancedMesh(geo, materials.crimsonPillar, flyRafterTransforms.length);
    flyRafterTransforms.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  }

  // 3. Four Upturned Carved Corner Horn Beams (`嫩戗发戗子角梁`) under the 4 flying eaves
  for (let sideIdx = 0; sideIdx < 4; sideIdx++) {
    const cIn = evalFn(sideIdx, 0, 0.55, cfg);
    const cMid = evalFn(sideIdx, 0, 0.85, cfg);
    const cOut = evalFn(sideIdx, 0, 1.04, cfg);
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cIn[0], cIn[1] - 0.24, cIn[2]),
      new THREE.Vector3(cMid[0], cMid[1] - 0.18, cMid[2]),
      new THREE.Vector3(cOut[0], cOut[1] + 0.04, cOut[2]),
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 10, 0.11, 6, false), materials.crimsonPillar);
    const tipCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), materials.gildedBronze);
    tipCap.position.set(cOut[0], cOut[1] + 0.05, cOut[2]);
    parent.add(horn, tipCap);
  }
}

export function addHelmetTileRibsAndEaveDetails(THREE, parent, materials, cfg, opts = {}) {
  populateInstancedRoofSurfaceDetails(THREE, parent, materials, evalHelmetPoint, cfg, {
    ribsPerLongSide: 32,
    ribsPerShortSide: 26,
    vSteps: 7,
    ribRadius: 0.074,
    emeraldBorderStartV: 0.85,
    rafterCountLong: 36,
    rafterCountShort: 28,
    rafterVStart: 0.68,
    rafterVEnd: 0.99,
    rafterDrop: 0.24,
    ...opts,
  });
}

export function addSkirtTileRibsAndEaveDetails(THREE, parent, materials, cfg, opts = {}) {
  populateInstancedRoofSurfaceDetails(THREE, parent, materials, evalSkirtPoint, cfg, {
    ribsPerLongSide: 30,
    ribsPerShortSide: 24,
    vSteps: 4,
    ribRadius: 0.066,
    emeraldBorderStartV: 0.78,
    rafterCountLong: 32,
    rafterCountShort: 26,
    rafterVStart: 0.12,
    rafterVEnd: 0.99,
    rafterDrop: 0.20,
    ...opts,
  });
}

/**
 * Builds a hollow four-sided upturned Chinese eave skirt (`重檐腰檐`) with concave curve & solid soffit.
 */
export function createHollowEaveSkirtGeometry(
  THREE,
  {
    innerHX,
    innerHZ,
    outerHX,
    outerHZ,
    yInner,
    yOuter,
    sag = 0.24,
    cornerLift = 0.72,
    thickness = 0.14,
    uSegs = 16,
    vSegs = 8,
  }
) {
  const cfg = { innerHX, innerHZ, outerHX, outerHZ, yInner, yOuter, sag, cornerLift };
  const totalU = uSegs * 4;
  const rows = vSegs + 1;
  const cols = totalU + 1;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      for (let c = 0; c <= totalU; c++) {
        const sideIdx = Math.min(3, Math.floor(c / uSegs));
        const f = (c - sideIdx * uSegs) / uSegs;
        const [x, y, z] = evalSkirtPoint(sideIdx, f, v, cfg);
        positions.push(x, y + yOff, z);
        uvs.push((c / uSegs) * 2.8, v * 1.4);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);

      const ba = topCount + a;
      const bb = topCount + b;
      const bd = topCount + d;
      const be = topCount + e;
      indices.push(ba, bb, bd, bb, be, bd);
    }
  }

  const lastRow = vSegs * cols;
  for (let c = 0; c < totalU; c++) {
    const t0 = lastRow + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = topCount + t1;
    indices.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Adds double-beaded emerald-green glazed eave border + golden lip molding (`翡翠绿琉璃剪边`).
 */
export function addEmeraldEaveTrimBand(
  THREE,
  parent,
  materials,
  { outerHX, outerHZ, yOuter, cornerLift = 0.72, flareScale = 0.068, tubeRadius = 0.125 }
) {
  for (let s = 0; s < 4; s++) {
    const pts = [];
    const goldPts = [];
    const segs = 16;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const [ox, oz] = ringPoint(s, f, outerHX, outerHZ);
      const cornerDist = Math.min(f, 1 - f) * 2;
      const cw = Math.pow(1 - cornerDist, 2.25);
      const fl = 1 + cw * flareScale;
      const y = yOuter + cw * cornerLift;
      pts.push(new THREE.Vector3(ox * fl, y + 0.03, oz * fl));
      goldPts.push(new THREE.Vector3(ox * fl * 1.008, y - 0.10, oz * fl * 1.008));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 22, tubeRadius, 8, false),
      materials.greenRidgeGlaze
    );
    const lipCurve = new THREE.CatmullRomCurve3(goldPts);
    const lip = new THREE.Mesh(
      new THREE.TubeGeometry(lipCurve, 22, tubeRadius * 0.45, 6, false),
      materials.darkEaveWood
    );
    parent.add(tube, lip);
  }
}

/**
 * 14-part Imperial Sculpted `龙吻鸱尾` Dragon-Fish Ridge Finial with coiled scaled body,
 * curled snout, open jaw, twin gilded horns, emerald dorsal crest, sword hilt & bronze tie-chains.
 */
export function createSculptedChiwen(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();

  // Base pedestal saddle clasping main ridge
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.62), materials.greenRidgeGlaze);
  base.position.set(0, 0.15, 0);

  // Coiled S-shaped dragon-fish body (`龙身盘曲`)
  const bodyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.24, -0.14),
    new THREE.Vector3(0, 0.62, -0.26),
    new THREE.Vector3(0, 1.04, -0.12),
    new THREE.Vector3(0, 1.32, 0.16),
    new THREE.Vector3(0, 1.12, 0.36),
  ]);
  const body = new THREE.Mesh(new THREE.TubeGeometry(bodyCurve, 16, 0.18, 8, false), materials.goldRidgeGlaze);

  // Flared dragon head & open mouth biting the ridge (`吞脊龙首`)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.32, 0.46), materials.goldRidgeGlaze);
  head.position.set(0, 0.38, 0.22);
  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.34), materials.goldRidgeGlaze);
  upperJaw.position.set(0, 0.50, 0.38);
  upperJaw.rotation.x = -0.22;
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), materials.gildedBronze);
  snout.position.set(0, 0.56, 0.48);

  // Twin gilded dragon horns & glowing eyes
  for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.32, 6), materials.gildedBronze);
    horn.position.set(sx * 0.14, 0.72, 0.12);
    horn.rotation.set(-0.45, 0, sx * -0.22);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), materials.gildedBronze);
    eye.position.set(sx * 0.20, 0.48, 0.28);
    g.add(horn, eye);
  }

  // Emerald glazed dorsal spines (`翠绿背鳍`)
  for (let i = 0; i < 5; i++) {
    const t = 0.18 + i * 0.16;
    const pt = bodyCurve.getPoint(t);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4), materials.greenRidgeGlaze);
    fin.position.set(0, pt.y + 0.08, pt.z - 0.16);
    fin.rotation.x = -0.85;
    g.add(fin);
  }

  // Curled phoenix-tail crest (`卷尾`) & upright ritual sword hilt (`背剑柄`)
  const tailCurl = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 6, 12, Math.PI * 1.4), materials.goldRidgeGlaze);
  tailCurl.position.set(0, 1.26, 0.22);
  tailCurl.rotation.y = Math.PI * 0.5;

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.52, 6), materials.gildedBronze);
  hilt.position.set(0, 1.08, -0.34);
  hilt.rotation.x = -0.35;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.09), materials.gildedBronze);
  guard.position.set(0, 0.94, -0.28);

  // Twin bronze tie-chains anchoring Chiwen to roof ridge
  for (const sx of [-1, 1]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 4), materials.agedBronze);
    chain.position.set(sx * 0.26, 0.62, 0.10);
    chain.rotation.set(0.32, 0, sx * 0.42);
    g.add(chain);
  }

  g.add(base, body, head, upperJaw, snout, tailCurl, hilt, guard);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Multi-part sculpted Ridge Beast (`骑凤仙人` / `走兽`) standing on a glazed tile plinth.
 */
export function createRidgeBeast(THREE, materials, scale = 1.0, isImmortal = false) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.24), materials.greenRidgeGlaze);
  plinth.position.y = 0.04;
  g.add(plinth);

  if (isImmortal) {
    // Phoenix mount (`凤鸟`) + Immortal rider (`仙人`)
    const bird = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), materials.goldRidgeGlaze);
    bird.scale.set(0.85, 0.85, 1.45);
    bird.position.set(0, 0.18, 0);
    const birdNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.16, 6), materials.goldRidgeGlaze);
    birdNeck.position.set(0, 0.28, 0.12);
    birdNeck.rotation.x = 0.4;
    const rider = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.26, 6), materials.gildedBronze);
    rider.position.set(0, 0.34, -0.02);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), materials.gildedBronze);
    head.position.set(0, 0.50, -0.02);
    g.add(bird, birdNeck, rider, head);
  } else {
    // Squatting mythical beast (`龙/凤/狮/天马/海马`)
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.18), materials.goldRidgeGlaze);
    body.position.set(0, 0.16, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 6), materials.goldRidgeGlaze);
    neck.position.set(0, 0.28, 0.06);
    neck.rotation.x = 0.25;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), materials.gildedBronze);
    head.position.set(0, 0.35, 0.09);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 5), materials.goldRidgeGlaze);
    tail.position.set(0, 0.24, -0.10);
    tail.rotation.x = -0.6;
    g.add(body, neck, head, tail);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Tiered Gilded `火焰宝瓶刹` Helmet Roof Finial with octagonal lotus-petal pedestal,
 * fluted gourd vase, collared rings, filigree flame halo & spire.
 */
export function createBaoDingFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();

  // Octagonal emerald-glazed Sumeru base
  const octBase = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.30, 8), materials.greenRidgeGlaze);
  octBase.position.y = 0.15;

  // Ring of 8 sculpted lotus petals (`仰莲宝座`)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 5), materials.gildedBronze);
    petal.scale.set(0.75, 1.35, 0.48);
    petal.position.set(Math.cos(a) * 0.44, 0.42, Math.sin(a) * 0.44);
    petal.rotation.y = -a + Math.PI * 0.5;
    petal.rotation.x = -0.25;
    g.add(petal);
  }

  // Lathe-turned gilded gourd & dew-bowl profile (`宝瓶葫芦顶`)
  const pts = [
    new THREE.Vector2(0.01, 0.26),
    new THREE.Vector2(0.46, 0.30),
    new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.52, 0.96),
    new THREE.Vector2(0.42, 1.36),
    new THREE.Vector2(0.20, 1.54),
    new THREE.Vector2(0.34, 1.84),
    new THREE.Vector2(0.18, 2.18),
    new THREE.Vector2(0.08, 2.52),
    new THREE.Vector2(0.02, 2.95),
  ];
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), materials.gildedBronze);

  // Decorative collar rings + open gilded flame halo (`火焰背光`)
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.042, 6, 18), materials.gildedBronze);
  ring1.rotation.x = Math.PI * 0.5;
  ring1.position.y = 1.54;
  const flameHalo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 6, 20), materials.gildedBronze);
  flameHalo.position.y = 1.92;
  const flameHalo2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 6, 20), materials.gildedBronze);
  flameHalo2.rotation.y = Math.PI * 0.5;
  flameHalo2.position.y = 1.92;

  g.add(octBase, lathe, ring1, flameHalo, flameHalo2);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Bronze corner wind bell (`檐角惊鸟铜铎`) suspended from upturned flying corner.
 */
export function addBronzeWindBell(THREE, parent, materials, x, y, z) {
  const g = new THREE.Group();
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.30, 5), materials.agedBronze);
  hook.position.y = -0.15;
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), materials.gildedBronze);
  crown.position.y = -0.28;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.13, 0.25, 10), materials.agedBronze);
  bell.position.y = -0.42;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.016, 6, 12), materials.gildedBronze);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = -0.54;
  const vane = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), materials.gildedBronze);
  vane.scale.set(0.28, 1.45, 0.95);
  vane.position.y = -0.68;
  g.add(hook, crown, bell, rim, vane);
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

/**
 * Flagship Multi-Tier Pure-Timber Blooming Ruyi Dougong Ring (`层叠绽放如意斗拱群`)
 * Built with batched InstancedMesh arrays (5 draw calls per tier) for dense, lush Chinese
 * carpentry detail: stepped `栌斗`, `交互斗`, `齐心斗`, multi-tier `华栱`, 45° diagonal
 * `如意斜栱` with gilded cloud tips, cantilevered `下昂` beaks, plus dramatic 45° corner `角科`.
 */
export function addRuyiDougongRing(
  THREE,
  parent,
  materials,
  { hx, hz, yBase, countX = 7, countZ = 9, scale = 1.0, tiers = 4 }
) {
  const crimsonBoxes = [];
  const tealBoxes = [];
  const blueBoxes = [];
  const goldBoxes = [];
  const goldCaps = [];

  const qRot = new THREE.Quaternion();
  const qTilt = new THREE.Quaternion();
  const qFinal = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();

  const pushBox = (arr, cx, cy, cz, yaw, lx, ly, lz, sx, sy, sz, tiltX = 0) => {
    qRot.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const local = new THREE.Vector3(lx * scale, ly * scale, lz * scale).applyQuaternion(qRot);
    pos.set(cx + local.x, cy + local.y, cz + local.z);
    if (tiltX !== 0) {
      qTilt.setFromAxisAngle(new THREE.Vector3(1, 0, 0), tiltX);
      qFinal.copy(qRot).multiply(qTilt);
    } else {
      qFinal.copy(qRot);
    }
    arr.push(new THREE.Matrix4().compose(pos, qFinal, scl.set(sx * scale, sy * scale, sz * scale)));
  };

  const addCluster = (cx, cy, cz, yaw, isCorner = false) => {
    const tCount = isCorner ? tiers + 1 : tiers;
    // Base capital block (`栌斗` + `平板枋垫`)
    pushBox(crimsonBoxes, cx, cy, cz, yaw, 0, 0.08, 0, 0.34, 0.16, 0.34);

    // Multi-tier outward-cantilevering Hua-gong (`华栱`), Ruyi diagonal arms (`如意斜栱`) & Ang (`下昂`)
    for (let t = 0; t < tCount; t++) {
      const ty = 0.22 + t * 0.155;
      const reach = 0.24 + t * 0.175;
      const span = 0.62 + t * 0.22;

      // Transverse cross-arm (`泥道栱 / 瓜子栱 / 慢栱`)
      pushBox(t % 2 === 0 ? tealBoxes : blueBoxes, cx, cy, cz, yaw, 0, ty, reach * 0.45, span, 0.11, 0.12);

      // Forward projecting bracket (`华栱`)
      pushBox(crimsonBoxes, cx, cy, cz, yaw, 0, ty, reach * 0.52, 0.13, 0.12, reach * 1.12);

      // Pair of 45° diagonal blooming Ruyi arms (`45° 如意斜栱` — Yueyang Tower's signature!)
      for (const sd of [-1, 1]) {
        const diagYaw = yaw + sd * 0.68;
        pushBox(
          t >= tCount - 2 ? goldBoxes : tealBoxes,
          cx,
          cy,
          cz,
          diagYaw,
          0,
          ty + 0.04,
          reach * 0.68,
          0.11,
          0.10,
          reach * 0.92
        );
        // Terminal `交互斗` bearing block & gilded Ruyi scroll tip
        pushBox(goldBoxes, cx, cy, cz, diagYaw, 0, ty + 0.12, reach * 1.08, 0.15, 0.09, 0.15);
      }

      // Twin side `散斗` blocks on transverse arm
      for (const sd of [-1, 1]) {
        pushBox(goldBoxes, cx, cy, cz, yaw, sd * (span * 0.42), ty + 0.09, reach * 0.45, 0.14, 0.08, 0.14);
      }
    }

    // Slanted cantilevered `下昂` dragon-beak & gilded `耍头` finial crowning the cluster
    const topY = 0.22 + (tCount - 1) * 0.155;
    const topReach = 0.24 + (tCount - 1) * 0.175;
    pushBox(goldBoxes, cx, cy, cz, yaw, 0, topY + 0.06, topReach * 0.85, 0.13, 0.11, topReach * 1.25, 0.28);
    pushBox(goldCaps, cx, cy, cz, yaw, 0, topY - 0.04, topReach * 1.48, 0.14, 0.14, 0.14);
  };

  // Perimeter bays along all 4 faces
  for (let i = 0; i < countX; i++) {
    const f = (i + 0.5) / countX;
    const x = -hx + f * hx * 2;
    addCluster(x, yBase, hz, 0, false);
    addCluster(x, yBase, -hz, Math.PI, false);
  }
  for (let i = 0; i < countZ; i++) {
    const f = (i + 0.5) / countZ;
    const z = -hz + f * hz * 2;
    addCluster(hx, yBase, z, Math.PI * 0.5, false);
    addCluster(-hx, yBase, z, -Math.PI * 0.5, false);
  }

  // Four dramatic 45° diagonal Corner Ruyi Dougong (`转角角科如意斗拱`)
  for (const [cx, cz, yaw] of [
    [hx, hz, Math.PI * 0.25],
    [hx, -hz, Math.PI * 0.75],
    [-hx, -hz, -Math.PI * 0.75],
    [-hx, hz, -Math.PI * 0.25],
  ]) {
    addCluster(cx, yBase, cz, yaw, true);
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCap = new THREE.OctahedronGeometry(0.65, 0);

  const emit = (arr, geo, mat) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(geo, mat, arr.length);
    arr.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  };
  emit(crimsonBoxes, unitBox, materials.crimsonPillar);
  emit(tealBoxes, unitBox, materials.ruyiDougongTeal);
  emit(blueBoxes, unitBox, materials.ruyiDougongBlue);
  emit(goldBoxes, unitBox, materials.ruyiDougongGold);
  emit(goldCaps, unitCap, materials.gildedBronze);
}

/**
 * Compatibility helper for simple straight-eave rafters (also uses InstancedMesh).
 */
export function addFourSideRafters(
  THREE,
  parent,
  materials,
  { innerHX, innerHZ, outerHX, outerHZ, yInner, yOuter, countX = 18, countZ = 22 }
) {
  const mats = [];
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();

  const pushRaf = (x0, z0, x1, z1) => {
    p0.set(x0, yInner, z0);
    p1.set(x1, yOuter, z1);
    dir.subVectors(p1, p0);
    const len = dir.length();
    if (len < 0.05) return;
    mid.addVectors(p0, p1).multiplyScalar(0.5);
    q.setFromUnitVectors(up, dir.normalize());
    mats.push(new THREE.Matrix4().compose(mid, q, sc.set(1, len, 1)));
  };

  for (let i = 0; i < countX; i++) {
    const f = (i + 0.5) / countX;
    const x0 = -innerHX + f * innerHX * 2;
    const x1 = -outerHX + f * outerHX * 2;
    pushRaf(x0, innerHZ, x1, outerHZ);
    pushRaf(x0, -innerHZ, x1, -outerHZ);
  }
  for (let i = 0; i < countZ; i++) {
    const f = (i + 0.5) / countZ;
    const z0 = -innerHZ + f * innerHZ * 2;
    const z1 = -outerHZ + f * outerHZ * 2;
    pushRaf(innerHX, z0, outerHX, z1);
    pushRaf(-innerHX, z0, -outerHX, z1);
  }
  if (!mats.length) return;
  const geo = new THREE.BoxGeometry(0.085, 1.0, 0.085);
  const im = new THREE.InstancedMesh(geo, materials.crimsonPillar, mats.length);
  mats.forEach((m, i) => im.setMatrixAt(i, m));
  parent.add(finalizeInstanced(im));
}

/**
 * Octagonal carved white-marble `覆盆莲瓣柱础` column drum base.
 */
export function createLotusColumnBase(THREE, materials, radius = 0.34) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.48, radius * 1.62, radius * 0.52, 8),
    materials.whiteMarble
  );
  plinth.position.y = radius * 0.26;

  const drumPts = [
    new THREE.Vector2(radius * 1.38, radius * 0.50),
    new THREE.Vector2(radius * 1.34, radius * 0.72),
    new THREE.Vector2(radius * 1.18, radius * 0.94),
    new THREE.Vector2(radius * 1.02, radius * 1.08),
  ];
  const drum = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 14), materials.whiteMarble);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.02, radius * 0.08, 6, 14), materials.gildedBronze);
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = radius * 1.08;
  g.add(plinth, drum, ring);
  return g;
}

/**
 * Builds true 3D per-bay Chinese timber `格扇门窗` facade around all 4 sides of a story,
 * with distinct framed door/window bays, carved kickboard `裙板`, transom `横披亮格`,
 * 3D mullions over warm rice-paper lattice panels, AND optional wide-open central doors
 * (`openCenterX: true`) with swung-open carved door leaves so the interior pillars and
 * `〈岳阳楼记〉` rosewood screen are clearly visible!
 */
export function buildCarvedBayFacade(
  THREE,
  parent,
  materials,
  { hx, hz, yBase, height, baysX = 3, baysZ = 5, openCenterX = false }
) {
  const g = new THREE.Group();
  const kickH = height * 0.28;
  const transomH = height * 0.17;
  const latticeH = height - kickH - transomH;

  const addBayPanel = (cx, cz, bayW, rotY, isOpenDoor = false) => {
    const bay = new THREE.Group();
    bay.position.set(cx, yBase, cz);
    bay.rotation.y = rotY;

    // Top transom (`横披亮格`) spans across the entire bay (even over open doorway)
    const transomFrame = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.10, 0.16), materials.crimsonPillar);
    transomFrame.position.y = height - transomH;
    const transomGlass = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.14, transomH - 0.12, 0.08), materials.latticeWindow);
    transomGlass.position.y = height - transomH * 0.5;
    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.12, 0.18), materials.crimsonPillar);
    topLintel.position.y = height - 0.06;
    bay.add(transomFrame, transomGlass, topLintel);

    // Side bay vertical jambs (`抱框`)
    for (const sx of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, height, 0.18), materials.crimsonPillar);
      jamb.position.set(sx * (bayW * 0.5 - 0.055), height * 0.5, 0);
      bay.add(jamb);
    }

    if (isOpenDoor) {
      // Threshold sill (`门槛`) + pair of swung-open carved door leaves (`敞开雕花格扇门`)
      const sill = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.16, 0.20), materials.crimsonPillar);
      sill.position.y = 0.08;
      bay.add(sill);

      const leafW = (bayW - 0.26) * 0.48;
      const leafH = height - transomH - 0.14;
      for (const sx of [-1, 1]) {
        const pivot = new THREE.Group();
        pivot.position.set(sx * (bayW * 0.5 - 0.11), 0.12, 0);
        pivot.rotation.y = sx * -1.18; // Swung gracefully inward toward the hall!
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.08), materials.latticeWindow);
        leaf.position.set(-sx * leafW * 0.5, leafH * 0.5, 0);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(leafW + 0.04, 0.10, 0.10), materials.crimsonPillar);
        frame.position.set(-sx * leafW * 0.5, kickH, 0);
        pivot.add(leaf, frame);
        bay.add(pivot);
      }
    } else {
      // Closed 3D carved `格扇` bay (two tall leaves with kickboard `裙板` + 3D mullions)
      const panel = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.16, latticeH + kickH, 0.08), materials.latticeWindow);
      panel.position.y = (latticeH + kickH) * 0.5;

      // 3D protruding kickboard & gilt relief border
      const kick = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.14, kickH, 0.13), materials.crimsonPillar);
      kick.position.y = kickH * 0.5;
      const giltTrim = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.42, kickH * 0.56, 0.15), materials.ruyiDougongGold);
      giltTrim.position.y = kickH * 0.5;
      const giltInner = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.52, kickH * 0.44, 0.16), materials.crimsonPillar);
      giltInner.position.y = kickH * 0.5;

      // Vertical center leaf stile & horizontal waist rail
      const centerStile = new THREE.Mesh(new THREE.BoxGeometry(0.085, height - transomH, 0.14), materials.crimsonPillar);
      centerStile.position.y = (height - transomH) * 0.5;
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.12, 0.09, 0.14), materials.crimsonPillar);
      midRail.position.y = kickH + 0.04;

      bay.add(panel, kick, giltTrim, giltInner, centerStile, midRail);
    }

    g.add(bay);
  };

  // West (-X) and East (+X) facades (facing Dongting Lake & East Plaza)
  const bayWZ = (hz * 2) / baysZ;
  const centerIdxZ = Math.floor(baysZ / 2);
  for (let i = 0; i < baysZ; i++) {
    const cz = -hz + (i + 0.5) * bayWZ;
    const isCenter = openCenterX && i === centerIdxZ;
    addBayPanel(-hx, cz, bayWZ, -Math.PI * 0.5, isCenter);
    addBayPanel(hx, cz, bayWZ, Math.PI * 0.5, isCenter);
  }

  // North (-Z) and South (+Z) facades
  const bayWX = (hx * 2) / baysX;
  for (let i = 0; i < baysX; i++) {
    const cx = -hx + (i + 0.5) * bayWX;
    addBayPanel(cx, hz, bayWX, 0, false);
    addBayPanel(cx, -hz, bayWX, Math.PI, false);
  }

  parent.add(g);
  return g;
}

/**
 * True Open-Work `美人靠` (Swan-Neck Veranda Balustrade & Bench) — zero solid red slabs!
 */
export function buildMeirenkaoRailing(
  THREE,
  parent,
  materials,
  { hx, hz, yBase, height = 0.96, gapCenterX = 0 }
) {
  const crimsonMats = [];
  const nanmuMats = [];
  const goldMats = [];
  const capMats = [];

  const qYaw = new THREE.Quaternion();
  const qTilt = new THREE.Quaternion();
  const qFinal = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const zAxis = new THREE.Vector3(0, 0, 1);

  const pushBox = (arr, cx, cz, yaw, lx, ly, lz, sx, sy, sz, rotZ = 0) => {
    qYaw.setFromAxisAngle(yAxis, yaw);
    const local = new THREE.Vector3(lx, ly, lz).applyQuaternion(qYaw);
    pos.set(cx + local.x, yBase + local.y, cz + local.z);
    if (rotZ !== 0) {
      qTilt.setFromAxisAngle(zAxis, rotZ);
      qFinal.copy(qYaw).multiply(qTilt);
    } else {
      qFinal.copy(qYaw);
    }
    arr.push(new THREE.Matrix4().compose(pos, qFinal, scl.set(sx, sy, sz)));
  };

  const addRun = (x0, z0, x1, z1, outX, outZ) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.35) return;
    const yaw = Math.atan2(dx, dz);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;

    const localOut = new THREE.Vector3(outX, 0, outZ).applyAxisAngle(yAxis, -yaw);
    const sOut = localOut.x >= 0 ? 1 : -1;

    pushBox(crimsonMats, cx, cz, yaw, 0, 0.05, 0, 0.14, 0.10, len);
    pushBox(nanmuMats, cx, cz, yaw, -sOut * 0.14, 0.36, 0, 0.36, 0.06, len);
    pushBox(crimsonMats, cx, cz, yaw, 0, 0.42, 0, 0.08, 0.07, len);
    pushBox(crimsonMats, cx, cz, yaw, sOut * 0.14, height, 0, 0.11, 0.08, len + 0.08);
    pushBox(goldMats, cx, cz, yaw, sOut * 0.07, height * 0.72, 0, 0.05, 0.04, len);

    const nSpindles = Math.max(3, Math.round(len / 0.42));
    for (let i = 0; i <= nSpindles; i++) {
      const f = i / nSpindles;
      const lz = -len * 0.5 + f * len;
      const isPost = i === 0 || i === nSpindles || i % 4 === 0;
      if (isPost) {
        pushBox(crimsonMats, cx, cz, yaw, 0, (height + 0.08) * 0.5, lz, 0.11, height + 0.08, 0.11);
        pushBox(capMats, cx, cz, yaw, 0, height + 0.12, lz, 0.15, 0.15, 0.15);
      } else {
        pushBox(crimsonMats, cx, cz, yaw, 0, 0.21, lz, 0.045, 0.42, 0.045);
        pushBox(crimsonMats, cx, cz, yaw, sOut * 0.07, 0.38 + (height - 0.36) * 0.5, lz, 0.045, height - 0.36, 0.045, -sOut * 0.22);
      }
    }
  };

  if (gapCenterX > 0.2) {
    addRun(-hx, -hz, -hx, -gapCenterX, -1, 0);
    addRun(-hx, gapCenterX, -hx, hz, -1, 0);
    addRun(hx, -hz, hx, -gapCenterX, 1, 0);
    addRun(hx, gapCenterX, hx, hz, 1, 0);
  } else {
    addRun(-hx, -hz, -hx, hz, -1, 0);
    addRun(hx, -hz, hx, hz, 1, 0);
  }
  addRun(-hx, -hz, hx, -hz, 0, -1);
  addRun(-hx, hz, hx, hz, 0, 1);

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitSph = new THREE.SphereGeometry(0.5, 6, 5);
  const emit = (arr, geo, mat) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(geo, mat, arr.length);
    arr.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  };
  emit(crimsonMats, unitBox, materials.crimsonPillar);
  emit(nanmuMats, unitBox, materials.nanmuPillar);
  emit(goldMats, unitBox, materials.ruyiDougongGold);
  emit(capMats, unitSph, materials.gildedBronze);
}

/**
 * Carved Filigree Hanging Valances (`挂落`) & Curved Sparrow-Brace Brackets (`雀替`)
 * spanning under perimeter eave beams between columns (InstancedMesh batched).
 */
export function buildQuetiAndGualuo(THREE, parent, materials, { colX, colZ, yBeam }) {
  const crimsonMats = [];
  const goldMats = [];
  const tealMats = [];

  const qYaw = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);

  const pushBox = (arr, cx, cz, yaw, lx, ly, lz, sx, sy, sz) => {
    qYaw.setFromAxisAngle(yAxis, yaw);
    const local = new THREE.Vector3(lx, ly, lz).applyQuaternion(qYaw);
    pos.set(cx + local.x, yBeam + local.y, cz + local.z);
    arr.push(new THREE.Matrix4().compose(pos, qYaw, scl.set(sx, sy, sz)));
  };

  const addSpan = (x0, z0, x1, z1) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.8) return;
    const yaw = Math.atan2(dx, dz);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;

    pushBox(goldMats, cx, cz, yaw, 0, -0.34, 0, 0.08, 0.06, len - 0.36);
    const nDrops = Math.max(3, Math.floor(len / 0.55));
    for (let i = 0; i < nDrops; i++) {
      const lz = -(len - 0.65) * 0.5 + (i / Math.max(1, nDrops - 1)) * (len - 0.65);
      pushBox(crimsonMats, cx, cz, yaw, 0, -0.17, lz, 0.05, 0.32, 0.05);
    }
    for (const sd of [-1, 1]) {
      pushBox(goldMats, cx, cz, yaw, 0, -0.22, sd * (len * 0.5 - 0.38), 0.11, 0.36, 0.52);
      pushBox(tealMats, cx, cz, yaw, 0, -0.44, sd * (len * 0.5 - 0.24), 0.09, 0.24, 0.24);
    }
  };

  const hx = colX[colX.length - 1];
  const hz = colZ[colZ.length - 1];
  for (let i = 0; i < colZ.length - 1; i++) {
    addSpan(-hx, colZ[i], -hx, colZ[i + 1]);
    addSpan(hx, colZ[i], hx, colZ[i + 1]);
  }
  for (let i = 0; i < colX.length - 1; i++) {
    addSpan(colX[i], -hz, colX[i + 1], -hz);
    addSpan(colX[i], hz, colX[i + 1], hz);
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const emit = (arr, mat) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(unitBox, mat, arr.length);
    arr.forEach((m, i) => im.setMatrixAt(i, m));
    parent.add(finalizeInstanced(im));
  };
  emit(crimsonMats, materials.crimsonPillar);
  emit(goldMats, materials.ruyiDougongGold);
  emit(tealMats, materials.ruyiDougongTeal);
}

/**
 * Ornate Lacquered & Gilded Dragon-Frame Imperial Plaque (`雕龙金边巨匾`).
 */
export function createOrnatePlaque(THREE, materials, faceMat, width = 3.6, height = 1.38) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.12, height, width), faceMat);
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, width + 0.24), materials.gildedBronze);
  frameTop.position.y = height * 0.5 + 0.05;
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, width + 0.24), materials.gildedBronze);
  frameBot.position.y = -height * 0.5 - 0.05;
  for (const sz of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.20, height + 0.16, 0.14), materials.gildedBronze);
    side.position.z = sz * (width * 0.5 + 0.05);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), materials.gildedBronze);
    boss.position.set(0, height * 0.5 + 0.08, sz * (width * 0.5 + 0.08));
    g.add(side, boss);
  }
  // Crown cresting cloud
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 6), materials.gildedBronze);
  crown.scale.set(0.55, 0.85, 2.2);
  crown.position.y = height * 0.5 + 0.18;
  g.add(face, frameTop, frameBot, crown);
  return g;
}

/**
 * Vertical Gilded Pillar Couplet Board (`楹联抱柱联`).
 */
export function createCoupletBoard(THREE, materials, faceMat, width = 0.44, height = 2.65) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, width), faceMat);
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, width + 0.06), materials.gildedBronze);
  topCap.position.y = height * 0.5 + 0.02;
  const botCap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, width + 0.06), materials.gildedBronze);
  botCap.position.y = -height * 0.5 - 0.02;
  g.add(board, topCap, botCap);
  return g;
}

/**
 * Open-Work Carved White-Marble Balustrade Run (`汉白玉透雕栏板 + 莲花望柱 + 寻杖`).
 */
export function buildOpenMarbleBalustrade(
  THREE,
  parent,
  materials,
  x0,
  z0,
  x1,
  z1,
  yBase,
  { height = 0.96, postSpacing = 2.0 } = {}
) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.4) return;
  const yaw = Math.atan2(dx, dz);
  const run = new THREE.Group();
  run.position.set((x0 + x1) * 0.5, yBase, (z0 + z1) * 0.5);
  run.rotation.y = yaw;

  const whiteBoxMats = [];
  const lotusMats = [];
  const panelMats = [];
  const qId = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const push = (arr, x, y, z, sx, sy, sz) => {
    arr.push(new THREE.Matrix4().compose(pos.set(x, y, z), qId, scl.set(sx, sy, sz)));
  };

  // Ground curb (`地栿石`) + top handrail (`寻杖`)
  push(whiteBoxMats, 0, 0.08, 0, 0.24, 0.16, len);
  push(whiteBoxMats, 0, height - 0.05, 0, 0.18, 0.11, len);

  const nSegs = Math.max(1, Math.round(len / postSpacing));
  const segLen = len / nSegs;
  for (let i = 0; i <= nSegs; i++) {
    const lz = -len * 0.5 + i * segLen;
    push(whiteBoxMats, 0, (height + 0.18) * 0.5, lz, 0.24, height + 0.18, 0.24);
    push(lotusMats, 0, height + 0.30, lz, 0.24, 0.34, 0.24);

    if (i < nSegs) {
      const midZ = lz + segLen * 0.5;
      push(panelMats, 0, 0.22 + height * 0.26, midZ, 0.11, height * 0.52, segLen - 0.30);
      for (const sd of [-0.32, 0.32]) {
        push(whiteBoxMats, 0, height * 0.5, midZ + sd * segLen, 0.08, height - 0.22, 0.08);
      }
    }
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitSph = new THREE.SphereGeometry(0.5, 8, 6);
  const emit = (arr, geo, mat) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(geo, mat, arr.length);
    arr.forEach((m, i) => im.setMatrixAt(i, m));
    run.add(finalizeInstanced(im));
  };
  emit(whiteBoxMats, unitBox, materials.whiteMarble);
  emit(lotusMats, unitSph, materials.whiteMarble);
  emit(panelMats, unitBox, materials.carvedMarbleRelief);
  parent.add(run);
}

/**
 * Sculpted Antique Three-Legged Bronze Tripod Incense Burner (`巴陵青铜宝鼎香炉`).
 */
export function createBronzeIncenseBurner(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const stonePed = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.02, 0.45, 8), materials.whiteMarble);
  stonePed.position.y = 0.225;

  // Three curved bronze tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.72, 8), materials.agedBronze);
    leg.position.set(Math.cos(a) * 0.42, 0.78, Math.sin(a) * 0.42);
    leg.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14);
    g.add(leg);
  }
  // Cauldron belly & rim
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10), materials.agedBronze);
  belly.scale.set(1.0, 0.78, 1.0);
  belly.position.y = 1.24;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.065, 8, 16), materials.gildedBronze);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 1.62;
  // Twin upright cloud handles (`冲天耳`)
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.036, 6, 12, Math.PI), materials.agedBronze);
    ear.position.set(sx * 0.48, 1.72, 0);
    g.add(ear);
  }
  // Pierced conical lid & lotus knob
  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.38, 12), materials.agedBronze);
  lid.position.y = 1.82;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), materials.gildedBronze);
  knob.position.y = 2.04;

  g.add(stonePed, belly, rim, lid, knob);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Upgraded Hexagonal Concave Spire Roof (`六角攒尖顶` for `仙梅亭` & `怀甫亭`)
 * with 3D InstancedMesh cylindrical tile ribs, `瓦当`, `滴水`, radial rafters,
 * sinuous hip ridges with ridge beasts, and gilded lotus-gourd finial.
 */
export function createHexagonalSpireRoof(
  THREE,
  materials,
  { radius = 4.2, height = 3.1, sag = 0.28, cornerLift = 0.48, roofMat, trimMat }
) {
  const g = new THREE.Group();
  const sides = 6;
  const uSegs = 6;
  const vSegs = 8;
  const totalU = sides * uSegs;
  const cols = totalU + 1;
  const positions = [];
  const uvs = [];
  const indices = [];

  const hexEval = (sideIdx, f, v) => {
    const a0 = (sideIdx / sides) * Math.PI * 2;
    const a1 = ((sideIdx + 1) / sides) * Math.PI * 2;
    const ox = Math.cos(a0) * radius * (1 - f) + Math.cos(a1) * radius * f;
    const oz = Math.sin(a0) * radius * (1 - f) + Math.sin(a1) * radius * f;
    const cornerDist = Math.min(f, 1 - f) * 2;
    const cw = Math.pow(1 - cornerDist, 2.2);
    const flare = 1 + cw * Math.pow(v, 1.9) * 0.085;
    const lift = cw * Math.pow(v, 1.8) * cornerLift;
    const py = height * (1 - v) - Math.sin(v * Math.PI) * sag + lift;
    return [ox * v * flare, py, oz * v * flare];
  };

  for (let r = 0; r <= vSegs; r++) {
    const v = r / vSegs;
    for (let c = 0; c <= totalU; c++) {
      const s = Math.min(sides - 1, Math.floor(c / uSegs));
      const f = (c - s * uSegs) / uSegs;
      const [px, py, pz] = hexEval(s, f, v);
      positions.push(px, py, pz);
      uvs.push((c / uSegs) * 1.5, v * 1.8);
    }
  }

  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const shell = new THREE.Mesh(geo, roofMat || materials.greenGlazedTile);
  g.add(shell);

  // 3D InstancedMesh cylindrical tile ribs, `瓦当` & rafters on all 6 facets
  const ribMats = [];
  const wadMats = [];
  const rafMats = [];
  const up = new THREE.Vector3(0, 1, 0);
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();

  for (let s = 0; s < sides; s++) {
    for (let i = 1; i < 9; i++) {
      const f = i / 9;
      for (let k = 1; k < 5; k++) {
        const a = hexEval(s, f, k / 5);
        const b = hexEval(s, f, (k + 1) / 5);
        p0.set(a[0], a[1] + 0.035, a[2]);
        p1.set(b[0], b[1] + 0.035, b[2]);
        dir.subVectors(p1, p0);
        const len = dir.length();
        if (len < 0.01) continue;
        mid.addVectors(p0, p1).multiplyScalar(0.5);
        q.setFromUnitVectors(up, dir.normalize());
        ribMats.push(new THREE.Matrix4().compose(mid, q, sc.set(1, len * 1.03, 1)));
      }
      const e0 = hexEval(s, f, 0.90);
      const e1 = hexEval(s, f, 1.0);
      p0.set(e0[0], e0[1], e0[2]);
      p1.set(e1[0], e1[1], e1[2]);
      dir.subVectors(p1, p0).normalize();
      q.setFromUnitVectors(up, dir);
      wadMats.push(new THREE.Matrix4().compose(p1.clone().addScaledVector(dir, 0.03), q, sc.set(1, 1, 1)));

      const r0 = hexEval(s, f, 0.45);
      p0.set(r0[0], r0[1] - 0.14, r0[2]);
      p1.set(e1[0], e1[1] - 0.12, e1[2]);
      dir.subVectors(p1, p0);
      const rLen = dir.length();
      if (rLen > 0.05) {
        mid.addVectors(p0, p1).multiplyScalar(0.5);
        q.setFromUnitVectors(up, dir.normalize());
        rafMats.push(new THREE.Matrix4().compose(mid, q, sc.set(1, rLen, 1)));
      }
    }
  }
  const ribMat = trimMat || materials.greenRidgeGlaze;
  if (ribMats.length) {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.052, 0.052, 1, 6, 1, true), ribMat, ribMats.length);
    ribMats.forEach((m, i) => im.setMatrixAt(i, m));
    g.add(finalizeInstanced(im));
  }
  if (wadMats.length) {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8), materials.gildedBronze, wadMats.length);
    wadMats.forEach((m, i) => im.setMatrixAt(i, m));
    g.add(finalizeInstanced(im));
  }
  if (rafMats.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.065, 1, 0.065), materials.crimsonPillar, rafMats.length);
    rafMats.forEach((m, i) => im.setMatrixAt(i, m));
    g.add(finalizeInstanced(im));
  }

  // Six sinuous hip ridges, ridge beasts & perimeter eave trim
  for (let s = 0; s < sides; s++) {
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const [rx, ry, rz] = hexEval(s, 0, k / 8);
      pts.push(new THREE.Vector3(rx, ry + 0.07, rz));
    }
    const rCurve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 14, 0.085, 6, false), ribMat));

    const bPos = rCurve.getPoint(0.86);
    const beast = createRidgeBeast(THREE, materials, 0.62, true);
    beast.position.set(bPos.x, bPos.y + 0.04, bPos.z);
    beast.rotation.y = Math.atan2(bPos.x, bPos.z);
    g.add(beast);

    // Eave edge tube
    const ePts = [];
    for (let k = 0; k <= 6; k++) {
      const [ex, ey, ez] = hexEval(s, k / 6, 1.0);
      ePts.push(new THREE.Vector3(ex, ey + 0.02, ez));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ePts), 10, 0.075, 6, false), ribMat));
  }

  // Lotus-gourd spire finial (`攒尖鎏金宝顶`)
  const finial = createBaoDingFinial(THREE, materials, 0.52);
  finial.position.y = height - 0.10;
  g.add(finial);
  return g;
}

/**
 * Upgraded `歇山顶` (Hip-and-Gable Roof for `三醉亭` & `巴陵胜状` Paifang)
 * with 3D cylindrical tile ribs, `瓦当`, rafters, carved `山花博风/悬鱼`, sculpted `鸱尾` & ridge beasts.
 */
export function createXieshanRoof(
  THREE,
  materials,
  { hx = 3.8, hz = 4.6, height = 2.4, ridgeZ = 1.9, cornerLift = 0.42, roofMat, ridgeMat }
) {
  const g = new THREE.Group();
  const cfg = {
    ridgeHX: 0.14,
    ridgeHZ: ridgeZ,
    outerHX: hx,
    outerHZ: hz,
    yEave: 0,
    riseY: height,
    cornerLift,
    thickness: 0.11,
    uSegs: 12,
    vSegs: 10,
  };
  const geo = createHelmetRoofGeometry(THREE, cfg);
  const mesh = new THREE.Mesh(geo, roofMat || materials.greenGlazedTile);
  g.add(mesh);

  const isGreen = !roofMat || roofMat === materials.greenGlazedTile;
  populateInstancedRoofSurfaceDetails(THREE, g, materials, evalHelmetPoint, cfg, {
    ribsPerLongSide: Math.max(12, Math.round(hz * 4.5)),
    ribsPerShortSide: Math.max(10, Math.round(hx * 4.5)),
    vSteps: 4,
    ribRadius: 0.052,
    emeraldBorderStartV: 0.80,
    rafterCountLong: Math.max(14, Math.round(hz * 5)),
    rafterCountShort: Math.max(10, Math.round(hx * 5)),
    rafterVStart: 0.62,
    rafterVEnd: 0.99,
    rafterDrop: 0.16,
    isGreenRoof: isGreen,
  });

  const rMat = ridgeMat || materials.greenRidgeGlaze;
  // Main ridge (`正脊`) + gilded spine bar
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, ridgeZ * 2.08), rMat);
  ridge.position.y = height + 0.10;
  const ridgeGold = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, ridgeZ * 2.0), materials.gildedBronze);
  ridgeGold.position.y = height + 0.26;
  g.add(ridge, ridgeGold);

  // Carved gable `山花` & hanging lotus ornament (`悬鱼`) at both ±Z gable ends
  for (const sz of [-1, 1]) {
    const cw = createSculptedChiwen(THREE, materials, 0.48);
    cw.position.set(0, height + 0.18, sz * ridgeZ * 1.02);
    if (sz < 0) cw.rotation.y = Math.PI;
    g.add(cw);

    const xuanYu = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), materials.gildedBronze);
    xuanYu.scale.set(0.65, 1.45, 0.45);
    xuanYu.position.set(0, height - 0.32, sz * (ridgeZ + 0.32));
    g.add(xuanYu);
  }

  // Four curved hip ridges (`垂脊`) + marching ridge beasts
  for (let s = 0; s < 4; s++) {
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const [rx, ry, rz] = evalHelmetPoint(s, 0, k / 8, cfg);
      pts.push(new THREE.Vector3(rx, ry + 0.06, rz));
    }
    const rCurve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 12, 0.08, 6, false), rMat));

    const bPos = rCurve.getPoint(0.84);
    const beast = createRidgeBeast(THREE, materials, 0.54, true);
    beast.position.set(bPos.x, bPos.y + 0.04, bPos.z);
    beast.rotation.y = Math.atan2(bPos.x, bPos.z);
    g.add(beast);
  }

  return g;
}

/**
 * Hexagonal Crimson-and-Gold Palace Lantern (`六角描金宫灯`).
 */
export function createPalaceLantern(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 5), materials.agedBronze);
  cord.position.y = -0.14;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.14, 6), materials.gildedBronze);
  roof.position.y = -0.32;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 0.36, 6), materials.lanternGlow);
  body.position.y = -0.56;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.10, 6), materials.gildedBronze);
  base.position.y = -0.78;
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.014, 0.24, 5), materials.crimsonPillar);
  tassel.position.y = -0.94;
  g.add(cord, roof, body, base, tassel);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Traditional Dongting Lake Ribbed-Sail Fishing Boat (`洞庭硬篷风帆渔舟`)
 * with planked hull, raised gunwales, ribbed bamboo cabin, sculling oar (`摇橹`),
 * mast shrouds & stitched weathered canvas sail with horizontal bamboo battens.
 */
export function createDongtingSailboat(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();

  // Planked curved hull with flared prow & raised gunwales
  const hullLen = 7.4;
  const hullW = 1.85;
  const hullGeo = new THREE.BoxGeometry(hullW, 0.56, hullLen, 4, 2, 10);
  const pos = hullGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const zn = z / (hullLen * 0.5);
    const taper = Math.max(0.10, 1.0 - Math.pow(Math.abs(zn), 1.85) * 0.90);
    const sheer = Math.pow(Math.abs(zn), 2.15) * 0.68;
    const belly = y < 0 ? 0.72 : 1.0;
    pos.setXYZ(i, x * taper * belly, y + sheer, z);
  }
  hullGeo.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeo, materials.boatHull);
  hull.position.y = 0.26;
  g.add(hull);

  // Dark gunwale trim rails along port & starboard
  for (const sx of [-1, 1]) {
    const gunwaleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.14, 1.15, -hullLen * 0.48),
      new THREE.Vector3(sx * 0.88, 0.62, -hullLen * 0.18),
      new THREE.Vector3(sx * 0.92, 0.56, 0),
      new THREE.Vector3(sx * 0.86, 0.62, hullLen * 0.18),
      new THREE.Vector3(sx * 0.14, 1.18, hullLen * 0.48),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(gunwaleCurve, 14, 0.055, 5, false), materials.darkEaveWood));
  }

  // Arched bamboo mat cabin (`乌篷舱`) with visible structural bamboo hoops
  const cabin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.84, 2.35, 10, 1, false, 0, Math.PI),
    materials.boatHull
  );
  cabin.rotation.z = Math.PI * 0.5;
  cabin.rotation.y = Math.PI * 0.5;
  cabin.position.set(0, 0.58, -0.75);
  g.add(cabin);
  for (const hz of [-1.85, -1.15, -0.45, 0.25]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.032, 5, 12, Math.PI), materials.darkEaveWood);
    hoop.position.set(0, 0.58, hz);
    g.add(hoop);
  }

  // Stern sculling oar (`摇橹`) & bow lantern
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.4, 5), materials.nanmuPillar);
  oar.position.set(0.55, 0.68, -3.4);
  oar.rotation.set(-0.72, 0, -0.18);
  const bowLantern = createPalaceLantern(THREE, materials, 0.42);
  bowLantern.position.set(0, 1.48, 3.35);
  g.add(oar, bowLantern);

  // Tall wooden mast, shrouds & billowing stitched Dongting batten sail (`硬篷风帆`)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.088, 6.2, 7), materials.nanmuPillar);
  mast.position.set(0, 3.45, 0.92);
  g.add(mast);

  const sailGeo = new THREE.PlaneGeometry(2.55, 4.35, 6, 8);
  const sp = sailGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const sx = sp.getX(i);
    const sy = sp.getY(i);
    const billow = Math.cos((sy / 2.2) * Math.PI * 0.48) * Math.cos((sx / 1.3) * Math.PI * 0.45) * 0.56;
    const topNarrow = 1.0 - Math.max(0, sy / 2.2) * 0.16;
    sp.setXYZ(i, sx * topNarrow, sy, billow);
  }
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, materials.boatSail);
  sail.position.set(0.18, 3.88, 0.92);
  sail.rotation.y = Math.PI * 0.34;
  g.add(sail);

  // Horizontal bamboo sail battens (`竹篷骨`)
  for (let b = -3; b <= 3; b++) {
    const bw = 2.45 * (1 - Math.max(0, b / 3.5) * 0.15);
    const batten = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, bw, 5), materials.darkEaveWood);
    batten.rotation.z = Math.PI * 0.5;
    batten.position.set(0, b * 0.64, 0.42 - Math.abs(b) * 0.08);
    sail.add(batten);
  }

  // Mast rigging shrouds
  for (const sx of [-1, 1]) {
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 5.2, 4), materials.darkEaveWood);
    shroud.position.set(sx * 0.42, 3.1, 0.65);
    shroud.rotation.set(0.08, 0, sx * 0.15);
    g.add(shroud);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Soaring Dongting Lake Gull (`洞庭沙鸥`) with articulated flapping wing pivots.
 */
export function createLakeGull(THREE, materials) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 4, 6), materials.gullWhite);
  body.rotation.x = Math.PI * 0.5;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), materials.gullWhite);
  tail.rotation.x = -Math.PI * 0.5;
  tail.position.z = -0.34;
  g.add(body, tail);

  const wings = [];
  for (const sign of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 0.06, 0.02, 0.04);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.024, 0.22), materials.gullWhite);
    inner.position.set(sign * 0.34, 0, -0.02);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.020, 0.14), materials.gullTip);
    tip.position.set(sign * 0.86, -0.02, -0.07);
    tip.rotation.y = sign * 0.18;
    pivot.add(inner, tip);
    g.add(pivot);
    wings.push({ pivot, sign });
  }
  return { mesh: g, wings };
}

/**
 * Organic Gnarled Hu-Xiang Ancient Camphor Tree (`巴陵古香樟`) — powered by Shared Botanical Kit
 * with fluted root-buttressed trunk, tapered curving boughs & airy alpha-cutout broadleaf sprays.
 */
export function createAncientCamphor(THREE, materials, scale = 1.0, seed = 0) {
  return createSharedBroadleafTree(THREE, materials, { scale: scale * 1.15, seed });
}

/**
 * Museum-Grade Dongting Lakeside Weeping Willow (`洞庭烟柳 · 万条垂下绿丝绦`) — powered by Shared Botanical Kit
 * with fluted roots, leaning fissured trunk, arching boughs, whip-shoots, airy crown sprays & 28 curved 3D willow curtains.
 */
export function createLakesideWillow(THREE, materials, scale = 1.0, seed = 0, opts = {}) {
  return createSharedWeepingWillow(THREE, materials, {
    scale: scale * 1.48,
    leanX: opts.leanX !== undefined ? opts.leanX : -0.85,
    leanZ: opts.leanZ !== undefined ? opts.leanZ : Math.sin(seed) * 0.25,
    walkwaySideX: opts.walkwaySideX || 0,
    seed,
  });
}

/**
 * Spotted Xiangfei Bamboo Grove (`湘妃斑竹林`) — powered by Shared Botanical Kit
 * with arched powdery-node culms & feathered ink-wash bamboo leaf sprays.
 */
export function createXiangfeiBambooGrove(THREE, materials, opts = {}) {
  return createSharedBambooGrove(THREE, materials, opts);
}
