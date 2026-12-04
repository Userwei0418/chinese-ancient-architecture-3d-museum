/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Chronological Architectural Assembly Controller & Ambient Animation Loop
 */

import {
  yanshanHeightAt,
  buildGreatWallBranch,
  buildGrandPassFortress,
  buildHollowWatchtower,
  buildBeaconTower,
  buildYanshanLandscape,
} from './wall_builders.js';

function easeOutCubic(t) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function phaseProgress(step, start, end) {
  return easeOutCubic((step - start) / Math.max(0.001, end - start));
}

export class GreatWallController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;

    this.root = new THREE.Group();
    this.root.name = 'great_wall_exhibition_root';
    scene.add(this.root);

    this.flags = [];
    this.smokePuffs = [];
    this.clouds = [];
    this.fireGroup = null;
    this.beaconLight = null;
    this.elapsed = 0;

    this._buildAll();
    this.setStep(10.0);
  }

  _buildAll() {
    const { THREE, materials } = this;

    // 1. Define dramatic West & East Great Wall Spline Ridge Routes (strictly starting outside Pass Gatehouse x = ±13.2!)
    const westWallPoints = [
      [-13.0, 0.0],
      [-28.0, -5.5],
      [-56.0, -18.0],
      [-84.0, -4.0],
      [-108.0, 12.0],
      [-138.0, -6.0],
      [-166.0, -28.0],
    ];
    const eastWallPoints = [
      [13.0, 0.0],
      [24.0, -5.0],
      [38.0, -12.0],
      [58.0, -21.0],
      [76.0, -24.0],
      [100.0, -14.0],
      [126.0, -12.0],
      [158.0, -32.0],
    ];

    // Exact Watchtower Coordinates along West & East Splines
    const westTowerSpecs = [
      { x: -56.0, z: -18.0, width: 13.4, depth: 11.0, bodyH: 10.2, hasSentryPavilion: true, hasCannons: true, hasBanner: true },
      { x: -108.0, z: 12.0, width: 13.0, depth: 10.8, bodyH: 10.4, hasSentryPavilion: true, hasCannons: false, hasBanner: true },
    ];
    const eastTowerSpecs = [
      { x: 38.0, z: -12.0, width: 13.0, depth: 10.8, bodyH: 9.8, hasSentryPavilion: false, hasCannons: true, hasBanner: true },
      // Iconic Hero-Slope Summit Main Watchtower (`北八楼`)
      { x: 76.0, z: -24.0, width: 14.8, depth: 12.2, bodyH: 11.4, hasSentryPavilion: true, hasCannons: true, hasBanner: true },
      { x: 126.0, z: -12.0, width: 12.8, depth: 10.6, bodyH: 10.0, hasSentryPavilion: false, hasCannons: false, hasBanner: true },
    ];

    // Build West & East Curtain Wall Branches
    const westBranch = buildGreatWallBranch(THREE, materials, {
      controlPointsXZ: westWallPoints,
      watchtowerCentersXZ: westTowerSpecs.map((t) => [t.x, t.z]),
      wallHeight: 8.6,
      baseWidth: 6.8,
      topWidth: 5.3,
      samples: 76,
      outerNormalSign: 1, // faces North (-Z) along westward tangent (-X)
    });

    const eastBranch = buildGreatWallBranch(THREE, materials, {
      controlPointsXZ: eastWallPoints,
      watchtowerCentersXZ: eastTowerSpecs.map((t) => [t.x, t.z]),
      wallHeight: 8.6,
      baseWidth: 6.8,
      topWidth: 5.3,
      samples: 82,
      outerNormalSign: -1, // faces North (-Z) along eastward tangent (+X)
    });

    // Helper to align each Watchtower accurately to its local ridge wall tangent
    function tangentYawNear(frames, tx, tz) {
      let best = frames[0];
      let bestD = Infinity;
      for (const f of frames) {
        const d = Math.hypot(f.x - tx, f.z - tz);
        if (d < bestD) {
          bestD = d;
          best = f;
        }
      }
      return Math.atan2(best.tx, best.tz) - Math.PI * 0.5;
    }

    // 2. Yanshan Mountain Range, Caravan Pass Road, Autumn Maples & Alpine Pines
    const landscape = buildYanshanLandscape(THREE, materials, {
      wallCurves: [westBranch.curve, eastBranch.curve],
    });
    this.landscapeGroup = landscape.group;
    this.cloudGroup = landscape.cloudGroup;
    this.clouds = landscape.clouds;
    this.root.add(this.landscapeGroup);

    // 3. Stage Groups for Chronological Construction Storytelling
    this.wallBodyGroup = new THREE.Group();
    this.wallBodyGroup.add(westBranch.wallBodyGroup, eastBranch.wallBodyGroup);

    this.crenellationGroup = new THREE.Group();
    this.crenellationGroup.add(westBranch.crenellationGroup, eastBranch.crenellationGroup);

    this.lanternGroup = new THREE.Group();
    this.lanternGroup.add(westBranch.lanternGroup, eastBranch.lanternGroup);

    // 4. Grand Pass Gatehouse (`居庸关 · 天下第一雄关城楼`) at (0, 10.0, 0)
    const pass = buildGrandPassFortress(THREE, materials, { baseY: yanshanHeightAt(0, 0) });
    this.passFortressGroup = pass.group;
    this.flags.push(...pass.flags);

    // 5. Five Straddling Hollow Brick Watchtowers (`空心敌台群`)
    this.watchtowersGroup = new THREE.Group();
    for (const spec of westTowerSpecs) {
      const wt = buildHollowWatchtower(THREE, materials, {
        ...spec,
        yaw: tangentYawNear(westBranch.frames, spec.x, spec.z),
      });
      this.watchtowersGroup.add(wt.group);
      if (wt.flag) this.flags.push(wt.flag);
    }
    for (const spec of eastTowerSpecs) {
      const wt = buildHollowWatchtower(THREE, materials, {
        ...spec,
        yaw: tangentYawNear(eastBranch.frames, spec.x, spec.z),
      });
      this.watchtowersGroup.add(wt.group);
      if (wt.flag) this.flags.push(wt.flag);
    }

    // 6. Independent Northern Peak Beacon Signal Tower (`孤峰烽火台`)
    const beacon = buildBeaconTower(THREE, materials, { x: -34, z: -68 });
    this.beaconGroup = beacon.group;
    this.fireGroup = beacon.fireGroup;
    this.smokePuffs = beacon.smokePuffs;

    // Warm animated firelight right above the beacon firebox
    this.beaconLight = new THREE.PointLight(0xff7828, 18, 56, 1.5);
    this.beaconLight.position.copy(beacon.worldFirePos);
    this.beaconGroup.add(this.beaconLight);
    // Position relative to beaconGroup local coords
    this.beaconLight.position.set(0, 18.8, 0);

    this.root.add(
      this.wallBodyGroup,
      this.crenellationGroup,
      this.passFortressGroup,
      this.watchtowersGroup,
      this.beaconGroup,
      this.lanternGroup
    );
  }

  setStep(step) {
    const applyReveal = (grp, start, end, dropDist = 14) => {
      const p = phaseProgress(step, start, end);
      grp.visible = p > 0.005;
      grp.position.y = (1 - p) * -dropDist;
    };

    applyReveal(this.wallBodyGroup, 1.4, 2.7, 14);
    applyReveal(this.crenellationGroup, 3.1, 4.2, 6);
    applyReveal(this.passFortressGroup, 4.6, 5.8, 18);
    applyReveal(this.watchtowersGroup, 6.2, 7.4, 16);
    applyReveal(this.beaconGroup, 7.8, 8.8, 18);

    const lanternP = phaseProgress(step, 9.0, 9.7);
    this.lanternGroup.visible = lanternP > 0.01;
    this.lanternGroup.position.y = (1 - lanternP) * -4;
    if (this.cloudGroup) {
      this.cloudGroup.visible = lanternP > 0.01 || step >= 8.4;
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Gently flutter Ming military banners in the mountain breeze
    for (let f = 0; f < this.flags.length; f++) {
      const flag = this.flags[f];
      const pos = flag.geometry.attributes.position;
      const base = flag.userData.basePositions;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const wave = Math.sin(t * 4.2 - bx * 2.6 + f * 1.3) * 0.14 * (bx / 1.75);
        pos.setZ(i, wave + Math.cos(t * 2.7 + by * 1.8) * 0.04 * (bx / 1.75));
      }
      pos.needsUpdate = true;
    }

    // 2. Animate Beacon Tower Flames & Rising Billowing Wolf-Smoke Plumes (`千里狼烟`)
    if (this.fireGroup && this.beaconGroup.visible) {
      const flicker = 0.92 + Math.sin(t * 9.5) * 0.10 + Math.cos(t * 14.3) * 0.06;
      this.fireGroup.scale.set(0.96 + Math.sin(t * 7.2) * 0.06, flicker, 0.96 + Math.cos(t * 6.8) * 0.06);
      if (this.beaconLight) {
        this.beaconLight.intensity = 16 + Math.sin(t * 8.4) * 4.5;
      }
    }

    for (let i = 0; i < this.smokePuffs.length; i++) {
      const puff = this.smokePuffs[i];
      const cyc = (puff.userData.phase + t * 0.12) % 1.0;
      const rise = cyc * 24.0;
      const driftX = Math.pow(cyc, 1.35) * 14.0 + Math.sin(t * 1.4 + i) * 0.9;
      const driftZ = Math.pow(cyc, 1.25) * 6.5;
      puff.position.set(driftX, puff.userData.baseY + rise, driftZ);
      const sc = 0.55 + cyc * 2.15;
      puff.scale.set(sc * 1.15, sc * 0.85, sc);
      puff.rotation.y = t * 0.35 + i;
    }

    // 3. Softly drift Yanshan mountain sea-of-clouds across the valley ridges
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      const u = c.userData;
      let nx = u.baseX + ((t * u.speed) % 340);
      if (nx > 170) nx -= 340;
      c.position.set(nx, u.baseY + Math.sin(t * 0.3 + i) * 0.9, u.baseZ);
    }
  }
}
