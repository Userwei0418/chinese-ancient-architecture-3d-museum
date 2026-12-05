/**
 * Dunhuang Mogao Caves — Master 3D Controller & Progressive Construction Rig
 * (`敦煌莫高窟 · 九层楼与千佛洞窟` 三维总控与渐进营造动画状态机)
 */

import {
  buildMingshaCliffAndOasis,
  buildThousandBuddhaGrottoes,
  buildColossalMaitreyaBuddha,
  buildNineStoryLowerTiers,
  buildNineStoryUpperCrown,
  buildSongEavesAndLibraryPavilion,
  buildArchwayBridgeAndLanterns,
} from './mogao_builders.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export class MogaoCavesController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.root = new THREE.Group();
    this.root.name = 'dunhuang_mogao_caves_exhibition';
    this.scene.add(this.root);

    // Build all 7 chronological Silk Road grotto & timber architecture stages
    this.stage1 = buildMingshaCliffAndOasis(THREE, materials);
    this.stage2 = buildThousandBuddhaGrottoes(THREE, materials);
    this.stage3 = buildColossalMaitreyaBuddha(THREE, materials);
    this.stage4 = buildNineStoryLowerTiers(THREE, materials);
    this.stage5 = buildNineStoryUpperCrown(THREE, materials);
    this.stage6 = buildSongEavesAndLibraryPavilion(THREE, materials);
    this.stage7 = buildArchwayBridgeAndLanterns(THREE, materials);

    this.stages = [
      { obj: this.stage1.group, start: 0.0, span: 1.0, drop: 0 },
      { obj: this.stage2.group, start: 1.3, span: 1.0, drop: 6.0 },
      { obj: this.stage3.group, start: 2.5, span: 1.1, drop: 12.0 },
      { obj: this.stage4.group, start: 3.8, span: 1.1, drop: 9.5 },
      { obj: this.stage5.group, start: 5.1, span: 1.1, drop: 11.0 },
      { obj: this.stage6.group, start: 6.4, span: 1.1, drop: 8.5 },
      { obj: this.stage7.group, start: 7.7, span: 1.1, drop: 5.5 },
    ];

    this.stages.forEach((st) => this.root.add(st.obj));

    this.elapsed = 0;
    this.currentStep = 10.0;
    this.setStep(10.0);
    this.update(0.016);
  }

  /**
   * Smooth progressive construction reveal (`step` from `1.0` to `10.0`).
   */
  setStep(stepValue) {
    this.currentStep = stepValue;
    for (let i = 0; i < this.stages.length; i++) {
      const st = this.stages[i];
      if (i === 0) {
        st.obj.visible = true;
        st.obj.position.y = 0;
        continue;
      }
      const raw = (stepValue - st.start) / st.span;
      const p = easeOutCubic(raw);
      st.obj.visible = p > 0.005;
      st.obj.position.y = -(1 - p) * st.drop;
    }
  }

  /**
   * Continuous frame-rate independent Silk Road oasis motion:
   *   - Dangquan oasis stream ripple drift
   *   - Golden Euphrates poplar canopy breeze (`胡杨秋风`)
   *   - Gentle sway of Silk Road palace lanterns & desert golden haze
   */
  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Dangquan stream water flow along +Z
    if (this.textures?.oasisWaterTex) {
      this.textures.oasisWaterTex.offset.y = (t * 0.022) % 1;
      this.textures.oasisWaterTex.offset.x = Math.sin(t * 0.25) * 0.015;
    }
    if (this.textures?.oasisWaterBump) {
      this.textures.oasisWaterBump.offset.y = (t * 0.028) % 1;
    }

    // 2. Golden Euphrates Poplar Breeze (`大漠胡杨风动`)
    for (const pc of this.stage1.poplarCanopies) {
      pc.group.rotation.z = Math.sin(t * 1.18 + pc.phase) * 0.038;
      pc.group.rotation.x = Math.cos(t * 0.94 + pc.phase) * 0.028;
    }

    // 3. Silk Road Hanging Lanterns & Drifting Desert Mist
    if (this.stage7.group.visible) {
      for (const hl of this.stage7.hangingLanterns) {
        hl.mesh.rotation.z = Math.sin(t * 1.35 + hl.phase) * 0.045;
      }
      for (const hb of this.stage7.hazeBands) {
        hb.mesh.position.z = hb.baseZ + Math.sin(t * 0.07 * hb.speed + hb.phase) * 9.0;
      }
    }
  }
}
