/**
 * Dujiangyan Exhibition Model Controller (`都江堰七幕渐进营造与江流白鹭垂柳动力学控制器`)
 */

import {
  buildMinshanAndMinjiangLandscape,
  buildYuzuiFeishayanAndBaopingkou,
  buildLiduiAndFulongguan,
  buildAnlanSuspensionBridge,
  buildErwangTempleAndQinyanTower,
  buildYuleiPassAndNanqiaoStreet,
  buildRaftsEgretsWaterfallsAndLanterns,
} from './dujiangyan_builders.js';

export class DujiangyanController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;

    this.animLists = {
      swayTargets: [],
      fishList: [],
      waterfallSheets: [],
      lanternPivots: [],
      rafts: [],
      flyingEgrets: [],
      bridgeSpanGroup: null,
    };

    this.root = new THREE.Group();
    this.root.name = 'dujiangyan_world_root';
    this.scene.add(this.root);

    this.stages = [
      {
        threshold: 0.0,
        group: buildMinshanAndMinjiangLandscape(THREE, materials, this.animLists),
      },
      {
        threshold: 1.5,
        group: buildYuzuiFeishayanAndBaopingkou(THREE, materials, this.animLists),
      },
      {
        threshold: 3.0,
        group: buildLiduiAndFulongguan(THREE, materials, this.animLists),
      },
      {
        threshold: 4.5,
        group: buildAnlanSuspensionBridge(THREE, materials, this.animLists),
      },
      {
        threshold: 6.0,
        group: buildErwangTempleAndQinyanTower(THREE, materials, this.animLists),
      },
      {
        threshold: 7.5,
        group: buildYuleiPassAndNanqiaoStreet(THREE, materials, this.animLists),
      },
      {
        threshold: 9.0,
        group: buildRaftsEgretsWaterfallsAndLanterns(THREE, materials, this.animLists),
      },
    ];

    for (const st of this.stages) {
      this.root.add(st.group);
    }

    this.setStep(10.0);
  }

  /**
   * Smooth progressive reveal across steps `0.0 -> 10.0` (8 curatorial stops)
   */
  setStep(stepVal) {
    for (let i = 0; i < this.stages.length; i++) {
      const st = this.stages[i];
      if (i === 0) {
        st.group.visible = true;
        st.group.position.y = 0;
        continue;
      }
      const raw = (stepVal - st.threshold + 0.85) / 0.85;
      const t = Math.max(0, Math.min(1, raw));
      if (t <= 0.001) {
        st.group.visible = false;
      } else {
        st.group.visible = true;
        const ease = 1 - Math.pow(1 - t, 3);
        st.group.position.y = -(1 - ease) * 3.8;
      }
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Flowing Minjiang Turquoise Water Shader Uniform & Whitewater Foam UVs (`岷江奔流`)
    if (this.textures?.waterTimeUniform) {
      this.textures.waterTimeUniform.value = t;
    }
    if (this.textures?.waterBump) {
      this.textures.waterBump.offset.y = (this.textures.waterBump.offset.y - dt * 0.16) % 1;
      this.textures.waterBump.offset.x = Math.sin(t * 0.25) * 0.04;
    }
    if (this.textures?.foamMap) {
      this.textures.foamMap.offset.y = (this.textures.foamMap.offset.y - dt * 0.42) % 1;
    }

    // 2. Swaying Weeping Willow Curtains, Chuanxi Bamboo Sprays & Ancient Nanmu/Ginkgo Crowns
    for (const sw of this.animLists.swayTargets) {
      const ph = t * sw.speed + sw.phase;
      sw.node.rotation.z = Math.sin(ph) * sw.amp;
      sw.node.rotation.x = Math.cos(ph * 0.82) * sw.amp * 0.65;
    }

    // 3. Subtle Canyon Wind Micro-Sway on Anlan Catenary Suspension Spans (`索桥微漾`)
    if (this.animLists.bridgeSpanGroup) {
      this.animLists.bridgeSpanGroup.position.z = Math.sin(t * 0.95) * 0.032;
      this.animLists.bridgeSpanGroup.rotation.x = Math.sin(t * 0.95) * 0.004;
    }

    // 4. Gliding Snow-White Minjiang Egrets (`白鹭盘旋展翼`)
    for (const eg of this.animLists.flyingEgrets) {
      const ang = t * eg.speed + eg.phase;
      const nx = eg.cx + Math.cos(ang) * eg.rx;
      const nz = eg.cz + Math.sin(ang) * eg.rz;
      const ny = eg.baseY + Math.sin(ang * 2.0) * 0.85;
      const dx = -Math.sin(ang) * eg.rx;
      const dz = Math.cos(ang) * eg.rz;

      eg.root.position.set(nx, ny, nz);
      eg.root.rotation.y = Math.atan2(dx, dz);
      eg.root.rotation.z = -0.18;

      const flap = Math.sin(t * 5.6 + eg.phase) * 0.46;
      eg.wingLeft.rotation.z = flap;
      eg.wingRight.rotation.z = -flap;
    }

    // 5. Gently Bobbing Sichuan Bamboo Rafts (`竹筏随波轻摇`)
    for (const rf of this.animLists.rafts) {
      rf.root.position.y = rf.baseY + Math.sin(t * 1.45 + rf.phase) * 0.035;
      rf.root.rotation.z = Math.sin(t * 1.15 + rf.phase) * 0.025;
      rf.root.rotation.x = Math.cos(t * 0.95 + rf.phase) * 0.018;
    }

    // 6. Swimming Minjiang Fish (`岷江锦鳞`)
    for (const f of this.animLists.fishList) {
      const a = t * f.speed + f.phase;
      const px = f.cx + Math.cos(a) * f.rx;
      const pz = f.cz + Math.sin(a) * f.rz;
      const dx = -Math.sin(a) * f.rx;
      const dz = Math.cos(a) * f.rz;
      f.root.position.set(px, f.root.position.y, pz);
      f.root.rotation.y = Math.atan2(dx, dz);
      f.tailPivot.rotation.y = Math.sin(t * 7.5 + f.phase) * 0.36;
    }

    // 7. Swaying Chuanxi Red Silk Lanterns (`川西红绸宫灯微拂`)
    for (const lan of this.animLists.lanternPivots) {
      const p = t * 1.35 + (lan.userData.phase || 0);
      lan.rotation.z = Math.sin(p) * 0.055;
      lan.rotation.x = Math.cos(p * 0.85) * 0.038;
    }
  }
}
