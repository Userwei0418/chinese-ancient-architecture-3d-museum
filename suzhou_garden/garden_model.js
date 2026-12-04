/**
 * Suzhou Classical Garden — Master 3D Controller & Progressive Construction Rig
 * (`苏州园林 · 拙政园` 三维总控与渐进营建动画状态机)
 */

import {
  buildGardenWaterAndIslands,
  buildWhiteWallsAndCorridors,
  buildYuanxiangHall,
  buildXiaofeihongAndZigzagBridge,
  buildXiangzhouStoneBoat,
  buildTaihuRockeryAndPavilions,
  buildGardenLanternsAndMist,
  WATER_Y,
} from './garden_builders.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export class SuzhouGardenController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.root = new THREE.Group();
    this.root.name = 'suzhou_humble_administrators_garden';
    this.scene.add(this.root);

    // Build all 7 modular Jiangnan classical garden stages
    this.stage1 = buildGardenWaterAndIslands(THREE, materials);
    this.stage2 = buildWhiteWallsAndCorridors(THREE, materials);
    this.stage3 = buildYuanxiangHall(THREE, materials);
    this.stage4 = buildXiaofeihongAndZigzagBridge(THREE, materials);
    this.stage5 = buildXiangzhouStoneBoat(THREE, materials);
    this.stage6 = buildTaihuRockeryAndPavilions(THREE, materials);
    this.stage7 = buildGardenLanternsAndMist(THREE, materials);

    this.stages = [
      { obj: this.stage1.group, start: 0.0, span: 1.0, drop: 0 },
      { obj: this.stage2.group, start: 1.3, span: 1.0, drop: 6.5 },
      { obj: this.stage3.group, start: 2.5, span: 1.1, drop: 8.5 },
      { obj: this.stage4.group, start: 3.8, span: 1.1, drop: 7.0 },
      { obj: this.stage5.group, start: 5.1, span: 1.1, drop: 8.0 },
      { obj: this.stage6.group, start: 6.4, span: 1.1, drop: 8.5 },
      { obj: this.stage7.group, start: 7.7, span: 1.1, drop: 4.5 },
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
   * Continuous frame-rate independent Jiangnan garden motion:
   *   - Pond water ripple UV drift
   *   - Swimming koi fish with sinuous tail wagging along closed pond loops
   *   - Gentle breeze through weeping willow fronds & silk lanterns
   *   - Floating lotus water lanterns & Jiangnan morning mist
   */
  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Subtle emerald pond ripple drift
    if (this.textures?.pondWaterTex) {
      this.textures.pondWaterTex.offset.x = (t * 0.012) % 1;
      this.textures.pondWaterTex.offset.y = (t * 0.008) % 1;
    }
    if (this.textures?.pondWaterBump) {
      this.textures.pondWaterBump.offset.x = (-t * 0.015) % 1;
      this.textures.pondWaterBump.offset.y = (t * 0.011) % 1;
    }

    // 2. Swimming Koi Fish (`锦鲤戏莲`)
    for (const koi of this.stage1.koiAgents) {
      const ang = koi.phase + t * koi.speed;
      const nx = koi.cx + Math.cos(ang) * koi.rx;
      const nz = koi.cz + Math.sin(ang) * koi.rz;
      const dx = -Math.sin(ang) * koi.rx * koi.speed;
      const dz = Math.cos(ang) * koi.rz * koi.speed;
      koi.mesh.position.set(nx, WATER_Y - 0.14 + Math.sin(t * 2.1 + koi.phase) * 0.025, nz);
      koi.mesh.rotation.y = Math.atan2(dx, dz);
      if (koi.mesh.userData.tail) {
        koi.mesh.userData.tail.rotation.y = Math.sin(t * 7.5 + koi.phase * 3) * 0.36;
      }
    }

    // 3. Weeping Willow Breeze (`杨柳依依`)
    for (const wf of this.stage1.willowFronds) {
      wf.group.rotation.z = Math.sin(t * 1.15 + wf.phase) * 0.055;
      wf.group.rotation.x = Math.cos(t * 0.92 + wf.phase) * 0.042;
    }

    // 4. Hanging Silk Lanterns & Floating Water Lanterns
    if (this.stage7.group.visible) {
      for (const hl of this.stage7.hangingLanterns) {
        hl.mesh.rotation.z = Math.sin(t * 1.4 + hl.phase) * 0.04;
      }
      for (const fl of this.stage7.floatingLanterns) {
        fl.mesh.position.y = fl.baseY + Math.sin(t * 1.8 + fl.phase) * 0.025;
      }
      for (const mb of this.stage7.mistBands) {
        mb.mesh.position.x = mb.baseX + Math.sin(t * 0.08 * mb.speed + mb.phase) * 10.0;
      }
    }
  }
}
