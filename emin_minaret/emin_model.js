/**
 * Turpan Emin Minaret & Oasis Mosque (`新疆吐鲁番 · 苏公塔（额敏塔）与绿洲礼拜寺 · 西域流派`)
 * 7-Stage Master Assembly & Oasis Ambient Motion Controller (`emin_model.js`)
 */

import {
  buildStage1FlamingKarezLandscape,
  buildStage2PishtaqAndStele,
  buildStage3MinaretShaft,
  buildStage4MinaretCrown,
  buildStage5OasisMosque,
  buildStage6YinfangAndOasis,
  buildStage7LivingTurpanOasis,
} from './emin_builders.js';

export class EminMinaretController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.elapsed = 0;
    this.currentStep = 7;

    this.root = new THREE.Group();
    this.root.name = 'emin_minaret_monument';
    scene.add(this.root);

    this.stage1 = buildStage1FlamingKarezLandscape(THREE, materials);
    this.stage2 = buildStage2PishtaqAndStele(THREE, materials);
    this.stage3 = buildStage3MinaretShaft(THREE, materials);
    this.stage4 = buildStage4MinaretCrown(THREE, materials);

    const mosqueBuilt = buildStage5OasisMosque(THREE, materials);
    this.stage5 = mosqueBuilt.group;
    this.lanternPivots = mosqueBuilt.lanternPivots || [];

    this.stage6 = buildStage6YinfangAndOasis(THREE, materials);

    const living = buildStage7LivingTurpanOasis(THREE, materials);
    this.stage7 = living.group;
    this.swayTargets = living.swayTargets || [];
    this.dustMotes = living.dustMotes || null;
    this.moteSeeds = living.moteSeeds || [];
    this._moteDummy = new THREE.Object3D();

    this.stages = [
      this.stage1,
      this.stage2,
      this.stage3,
      this.stage4,
      this.stage5,
      this.stage6,
      this.stage7,
    ];

    for (const st of this.stages) {
      this.root.add(st);
    }

    this.setStep(7);
  }

  setStep(step) {
    const clamped = Math.max(1, Math.min(this.stages.length, Math.round(step)));
    this.currentStep = clamped;
    for (let i = 0; i < this.stages.length; i++) {
      this.stages[i].visible = i < clamped;
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Subtle Karez snowmelt canal ripple scroll
    if (this.materials?.karezWater?.bumpMap) {
      this.materials.karezWater.bumpMap.offset.x = (t * 0.045) % 1;
      this.materials.karezWater.bumpMap.offset.y = Math.sin(t * 0.25) * 0.06;
    }

    // 2. Gentle Turpan desert breeze swaying Xinjiang white poplars & Huyang trees
    if (this.stage7.visible) {
      for (const item of this.swayTargets) {
        const w = Math.sin(t * 1.15 + item.phase) * item.amp;
        item.node.rotation.z = w;
        item.node.rotation.x = Math.cos(t * 0.85 + item.phase) * item.amp * 0.55;
      }

      // 3. Drifting warm sunlight dust motes across the oasis
      if (this.dustMotes && this.moteSeeds.length > 0) {
        const d = this._moteDummy;
        for (let i = 0; i < this.moteSeeds.length; i++) {
          const s = this.moteSeeds[i];
          const dx = Math.sin(t * 0.28 * s.speed + s.phase) * 2.4 + ((t * 0.65 * s.speed) % 16) - 8;
          const dy = Math.sin(t * 0.42 + s.phase * 1.3) * 0.9;
          const dz = Math.cos(t * 0.24 * s.speed + s.phase) * 1.8;
          d.position.set(s.x + dx, s.y + dy, s.z + dz);
          d.rotation.set(t * 0.5 + s.phase, t * 0.7 + s.phase, 0);
          d.updateMatrix();
          this.dustMotes.setMatrixAt(i, d.matrix);
        }
        this.dustMotes.instanceMatrix.needsUpdate = true;
      }
    }

    // 4. Gentle pendulum motion on pierced-brass hanging Aywan mosque lanterns
    if (this.stage5.visible) {
      for (const item of this.lanternPivots) {
        item.pivot.rotation.z = Math.sin(t * 1.35 + item.phase) * 0.035;
        item.pivot.rotation.x = Math.cos(t * 1.05 + item.phase) * 0.022;
      }
    }
  }
}
