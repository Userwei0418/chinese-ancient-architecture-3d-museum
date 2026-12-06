/**
 * Dengfeng Shaolin Temple & Pagoda Forest (`河南登封 · 嵩山少林寺常住院与少林塔林 · 中原流派`)
 * 7-Stage Master Assembly & Ambient Motion Controller (`shaolin_model.js`)
 */

import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';
import {
  buildStage1SongshanLandscape,
  buildStage2ShanmenAndArchways,
  buildStage3SteleAndBellDrum,
  buildStage4TianwangAndCloisters,
  buildStage5DaxiongAndSutra,
  buildStage6PagodaForest,
  buildStage7LivingShaolin,
} from './shaolin_builders.js';

export class ShaolinTempleController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.elapsed = 0;
    this.currentStep = 7;

    this.root = new THREE.Group();
    this.root.name = 'shaolin_temple_monument';
    scene.add(this.root);

    this.stages = [];
    this.stage1 = buildStage1SongshanLandscape(THREE, materials);
    this.stage2 = buildStage2ShanmenAndArchways(THREE, materials);
    this.stage3 = buildStage3SteleAndBellDrum(THREE, materials);
    this.stage4 = buildStage4TianwangAndCloisters(THREE, materials);
    this.stage5 = buildStage5DaxiongAndSutra(THREE, materials);
    this.stage6 = buildStage6PagodaForest(THREE, materials);

    const living = buildStage7LivingShaolin(THREE, materials);
    this.stage7 = living.group;
    this.swayTargets = living.swayTargets || [];
    this.lanternPivots = living.lanternPivots || [];
    this.incenseWisps = living.incenseWisps || [];
    this.ginkgoLeaves = living.ginkgoLeaves || null;
    this._leafDummy = new THREE.Object3D();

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

    this.stageVis = this.stages.map(() => 1);
    this.setStep(7);
  }

  setStep(stepNum) {
    const clamped = Math.max(1, Math.min(7, Number(stepNum) || 7));
    this.currentStep = clamped;
    this.stages.forEach((st, idx) => {
      const visible = idx + 1 <= clamped;
      st.visible = visible;
      if (visible && this.stageVis[idx] < 0.05) {
        this.stageVis[idx] = 0.05;
        st.scale.set(1, 0.92, 1);
      } else if (!visible) {
        this.stageVis[idx] = 0;
      }
    });
  }

  update(dt) {
    const stepDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    this.elapsed += stepDt;
    const t = this.elapsed;

    // 1. Smooth grounded vertical settle animation on newly revealed stages
    for (let i = 0; i < this.stages.length; i++) {
      const st = this.stages[i];
      if (!st.visible) continue;
      if (this.stageVis[i] < 1) {
        this.stageVis[i] = Math.min(1, this.stageVis[i] + stepDt * 3.4);
        const eased = 1 - Math.pow(1 - this.stageVis[i], 3);
        st.scale.set(1, 0.92 + 0.08 * eased, 1);
      }
    }

    // 2. Shared Zero-Sphere Botanical Canopy Sway (`千年古银杏与嵩山古柏轻摇`)
    if (this.stage7 && this.stage7.visible) {
      animateBotanicalSway(this.swayTargets, t);

      // Swaying crimson temple lanterns
      for (const lp of this.lanternPivots) {
        lp.node.rotation.z = Math.sin(t * 1.35 + lp.phase) * 0.055;
        lp.node.rotation.x = Math.cos(t * 1.05 + lp.phase) * 0.032;
      }

      // Gently rising & curling bronze-censer incense wisps
      for (const w of this.incenseWisps) {
        const cycle = (t * 0.28 + w.phase) % 1.0;
        w.mesh.position.set(
          w.baseX + Math.sin(t * 1.1 + w.phase) * 0.32 * cycle,
          w.baseY + cycle * 2.8,
          w.baseZ + Math.cos(t * 0.9 + w.phase) * 0.24 * cycle
        );
        const s = 0.65 + cycle * 1.55;
        w.mesh.scale.set(s, s * 0.85, s);
      }

      // Gently drifting golden autumn ginkgo leaves across courtyards & Pagoda Forest
      if (this.ginkgoLeaves && this.ginkgoLeaves.mesh) {
        const { mesh, items } = this.ginkgoLeaves;
        const d = this._leafDummy;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const fall = (it.by - t * it.speedY) % 12.5;
          const y = fall < 0.3 ? fall + 12.5 : fall;
          const swayX = Math.sin(t * 0.85 + it.phase) * it.drift;
          const swayZ = Math.cos(t * 0.68 + it.phase * 1.2) * it.drift;
          d.position.set(it.bx + swayX, y, it.bz + swayZ);
          d.rotation.set(
            t * 0.9 + it.phase,
            t * 1.25 + it.phase * 0.6,
            Math.sin(t + it.phase) * 0.8
          );
          d.scale.setScalar(0.92 + (i % 3) * 0.14);
          d.updateMatrix();
          mesh.setMatrixAt(i, d.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }
}
