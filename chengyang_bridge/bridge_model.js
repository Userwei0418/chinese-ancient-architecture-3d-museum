/**
 * Chengyang Yongji Wind-and-Rain Bridge & Dong Drum Tower Village
 * (`广西三江 · 程阳永济风雨桥与侗寨鼓楼`)
 * Progressive 7-Stage Architectural Controller & Ambient River/Waterwheel Kinematics
 */

import {
  buildLinxiKarstValley,
  buildCutwaterStonePiers,
  buildCantileverCorbelBeams,
  buildCoveredGalleryAndMeirenkao,
  buildFiveBridgePavilions,
  buildDongDrumTowerVillage,
  buildBridgeLanternsAndMist,
} from './bridge_builders.js';
import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';

export class ChengyangBridgeController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'chengyang_yongji_bridge_root';
    scene.add(this.root);

    const s1 = buildLinxiKarstValley(THREE, materials);
    const s2 = buildCutwaterStonePiers(THREE, materials);
    const s3 = buildCantileverCorbelBeams(THREE, materials);
    const s4 = buildCoveredGalleryAndMeirenkao(THREE, materials);
    const s5 = buildFiveBridgePavilions(THREE, materials);
    const s6 = buildDongDrumTowerVillage(THREE, materials);
    const s7 = buildBridgeLanternsAndMist(THREE, materials);

    this.stages = [
      { group: s1.group, threshold: 0.0, riseOffset: 0 },
      { group: s2.group, threshold: 1.0, riseOffset: -4.2 },
      { group: s3.group, threshold: 2.0, riseOffset: 3.4 },
      { group: s4.group, threshold: 3.0, riseOffset: 3.8 },
      { group: s5.group, threshold: 4.0, riseOffset: 5.5 },
      { group: s6.group, threshold: 5.0, riseOffset: 6.2 },
      { group: s7.group, threshold: 6.0, riseOffset: 2.6 },
    ];

    for (const st of this.stages) {
      this.root.add(st.group);
    }

    this.animatedWaterwheels = s1.animatedWaterwheels || [];
    this.swayGroups = s1.swayGroups || [];
    this.animatedLanterns = s7.animatedLanterns || [];
    this.animatedRafts = s7.animatedRafts || [];
    this.mistMeshes = s7.mistMeshes || [];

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

    // 1. Downstream Linxi River water ripple UV flow (`+Z` upstream -> `-Z` downstream)
    if (this.textures && this.textures.waterRipple) {
      this.textures.waterRipple.offset.y = (this.textures.waterRipple.offset.y - dt * 0.048) % 1;
      this.textures.waterRipple.offset.x = Math.sin(t * 0.35) * 0.015;
    }

    // 2. Continuous rotation of Bamboo Waterwheels (`溪畔竹筒水车悠然转动`)
    for (const ww of this.animatedWaterwheels) {
      ww.rotor.rotation.z += ww.speed * dt;
    }

    // 3. Subtle river-breeze sway on Ancient Banyan Trees & Shared Waterside Weeping Willows (`古榕与临水垂柳轻拂`)
    for (let i = 0; i < this.swayGroups.length; i++) {
      const tree = this.swayGroups[i];
      if (tree.userData && tree.userData.swayTargets) {
        animateBotanicalSway(tree.userData.swayTargets, t);
      } else {
        tree.rotation.z = Math.sin(t * 0.7 + i * 1.3) * 0.008;
      }
    }

    // 4. Gentle pendulum sway on 44 Dong Brocade Bridge Lanterns (`廊桥宫灯摇曳`)
    for (let i = 0; i < this.animatedLanterns.length; i++) {
      const item = this.animatedLanterns[i];
      item.mesh.rotation.z = Math.sin(t * 1.45 + item.phase) * 0.042;
      item.mesh.rotation.x = Math.cos(t * 1.15 + item.phase * 0.7) * 0.028;
    }

    // 5. Gentle Linxi River wave bobbing on Bamboo Fisherman Rafts (`乌篷竹筏轻漾`)
    for (let i = 0; i < this.animatedRafts.length; i++) {
      const rf = this.animatedRafts[i];
      rf.mesh.position.y = rf.baseY + Math.sin(t * 1.35 + rf.phase) * 0.045;
      rf.mesh.rotation.z = Math.sin(t * 1.05 + rf.phase + 0.6) * 0.018;
      rf.mesh.rotation.x = Math.cos(t * 0.92 + rf.phase) * 0.014;
    }

    // 6. Slow Karst Valley Mist Drift (`漓水林溪云雾流岚`)
    for (let i = 0; i < this.mistMeshes.length; i++) {
      const m = this.mistMeshes[i];
      m.mesh.position.x = m.baseX + Math.sin(t * 0.12 + m.phase) * 11.0;
    }
  }
}
