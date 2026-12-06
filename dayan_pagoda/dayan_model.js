/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺`)
 * Progressive 7-Stage Architectural Controller & Ambient Kinematics
 */

import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';
import {
  buildGuanzhongSiteAndTrees,
  buildPagodaPlinthAndSteles,
  buildPagodaLowerStories,
  buildPagodaUpperStoriesAndFinial,
  buildSouthHallAndBellDrumTowers,
  buildSanzangCourtAndCloisters,
  buildTangAtmosphereProps,
} from './dayan_builders.js';

export class DayanController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'dayan_pagoda_root';
    scene.add(this.root);

    const s1 = buildGuanzhongSiteAndTrees(THREE, materials);
    const s2 = buildPagodaPlinthAndSteles(THREE, materials);
    const s3 = buildPagodaLowerStories(THREE, materials);
    const s4 = buildPagodaUpperStoriesAndFinial(THREE, materials);
    const s5 = buildSouthHallAndBellDrumTowers(THREE, materials);
    const s6 = buildSanzangCourtAndCloisters(THREE, materials);
    const s7 = buildTangAtmosphereProps(THREE, materials);

    this.stages = [
      { group: s1.group, threshold: 0.0, riseOffset: 0 },
      { group: s2.group, threshold: 1.0, riseOffset: -4.2 },
      { group: s3.group, threshold: 2.0, riseOffset: -8.5 },
      { group: s4.group, threshold: 3.0, riseOffset: 9.0 },
      { group: s5.group, threshold: 4.0, riseOffset: 5.5 },
      { group: s6.group, threshold: 5.0, riseOffset: 4.8 },
      { group: s7.group, threshold: 6.0, riseOffset: 3.0 },
    ];

    for (const st of this.stages) {
      this.root.add(st.group);
    }

    this.swayTargets = s1.swayTargets || [];
    this.windBells = [...(s3.windBells || []), ...(s4.windBells || [])];
    this.animatedLanterns = s7.animatedLanterns || [];
    this.smokeGroups = s7.smokeGroups || [];
    this.mistPlanes = s7.mistPlanes || [];
    this.geese = s7.geese || [];

    this.setStep(10.0);
  }

  setStep(stepFloat) {
    for (let i = 0; i < this.stages.length; i++) {
      const st = this.stages[i];
      if (i === 0) {
        st.group.visible = true;
        st.group.position.y = 0;
        continue;
      }
      const progress = Math.max(0, Math.min(1, stepFloat - st.threshold + 0.85));
      if (progress <= 0.01) {
        st.group.visible = false;
      } else {
        st.group.visible = true;
        const eased = 1 - Math.pow(1 - progress, 3);
        st.group.position.y = st.riseOffset * (1 - eased);
      }
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Shared grounded-trunk breeze sway on Ancient Tang Scholar Trees, Qujiang Willows & Bamboo
    animateBotanicalSway(this.swayTargets, t);

    // 2. Gentle Guanzhong wind chime sway on the 28 Corner Bronze Wind-Bells (`四角铜风铎`)
    for (let i = 0; i < this.windBells.length; i++) {
      const wb = this.windBells[i];
      wb.mesh.rotation.z = Math.sin(t * 2.1 + wb.phase) * 0.095;
      wb.mesh.rotation.x = Math.cos(t * 1.7 + wb.phase * 0.8) * 0.06;
    }

    // 3. Soft pendulum sway on Tang Crimson Palace Lanterns (`大慈恩寺红灯笼`)
    for (let i = 0; i < this.animatedLanterns.length; i++) {
      const l = this.animatedLanterns[i];
      l.mesh.rotation.z = Math.sin(t * 1.45 + l.phase) * 0.042;
      l.mesh.rotation.x = Math.cos(t * 1.15 + l.phase) * 0.026;
    }

    // 4. Slow rising curl of Bronze Censer Incense Smoke (`袅袅檀香`)
    for (let i = 0; i < this.smokeGroups.length; i++) {
      const sg = this.smokeGroups[i];
      sg.group.rotation.y = t * 0.22 + sg.phase;
      sg.group.position.y = 2.05 + Math.sin(t * 0.85 + sg.phase) * 0.16;
    }

    // 5. Slow Guanzhong valley mist drift
    for (let i = 0; i < this.mistPlanes.length; i++) {
      const m = this.mistPlanes[i];
      m.mesh.position.x = m.baseX + Math.sin(t * 0.11 + m.phase) * 9.5;
    }

    // 6. High-altitude circling & flapping Wild Geese (`大雁绕塔归飞`)
    for (let i = 0; i < this.geese.length; i++) {
      const g = this.geese[i];
      const ang = t * g.speed + g.phase;
      const nx = Math.cos(ang) * g.orbitRadius;
      const nz = Math.sin(ang) * g.orbitRadius;
      const ny = g.altitude + Math.sin(t * 0.9 + g.phase * 2.0) * 1.1;
      g.bird.position.set(nx, ny, nz);
      // Face tangent direction of circular flight
      g.bird.rotation.y = -ang;
      const flap = Math.sin(t * g.flapSpeed + g.phase * 3.0) * 0.42;
      g.wingL.rotation.z = flap;
      g.wingR.rotation.z = -flap;
    }
  }
}
