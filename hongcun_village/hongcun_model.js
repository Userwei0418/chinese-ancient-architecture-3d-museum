/**
 * Hongcun Ancient Village (`安徽徽州 · 宏村月沼南湖与承志堂马头墙古村落 · 1403–1855`)
 * Progressive 7-Stage Architectural Controller & Bionic Ox Water Kinematics
 */

import {
  WATER_Y,
  buildLeigangAndOxWaterLandscape,
  buildMoonPondShoreAndShuizhen,
  buildLexutangAncestralHall,
  buildChengzhitangMansion,
  buildMoonPondRingMansions,
  buildSouthLakeBridgeAndAcademy,
  buildRaftsGeeseAndLanterns,
} from './hongcun_builders.js';

export class HongcunVillageController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'hongcun_ancient_village_root';
    scene.add(this.root);

    const s1 = buildLeigangAndOxWaterLandscape(THREE, materials);
    const s2 = buildMoonPondShoreAndShuizhen(THREE, materials);
    const s3 = buildLexutangAncestralHall(THREE, materials);
    const s4 = buildChengzhitangMansion(THREE, materials);
    const s5 = buildMoonPondRingMansions(THREE, materials);
    const s6 = buildSouthLakeBridgeAndAcademy(THREE, materials);
    const s7 = buildRaftsGeeseAndLanterns(THREE, materials);

    this.stages = [
      { group: s1.group, targetStep: 1.0, riseOffset: 0 },
      { group: s2.group, targetStep: 2.0, riseOffset: -2.6 },
      { group: s3.group, targetStep: 3.0, riseOffset: 5.2 },
      { group: s4.group, targetStep: 4.0, riseOffset: 5.6 },
      { group: s5.group, targetStep: 5.0, riseOffset: 4.8 },
      { group: s6.group, targetStep: 6.0, riseOffset: 4.2 },
      { group: s7.group, targetStep: 7.0, riseOffset: 2.6 },
    ];

    for (const st of this.stages) {
      this.root.add(st.group);
    }

    this.animatedCarp = s1.animatedCarp || [];
    this.swayTrees = [...(s1.swayTrees || []), ...(s6.swayWillows || [])];
    this.animatedRafts = s7.animatedRafts || [];
    this.animatedGeese = s7.animatedGeese || [];
    this.animatedLanterns = s7.animatedLanterns || [];
    this.smokeWisps = s7.smokeWisps || [];
    this.mistMeshes = s7.mistMeshes || [];

    this.setStep(10.0);
    this.update(0.016);
  }

  setStep(stepFloat) {
    for (let i = 0; i < this.stages.length; i++) {
      const st = this.stages[i];
      if (i === 0) {
        st.group.visible = true;
        st.group.position.y = 0;
        continue;
      }
      const progress = Math.max(0, Math.min(1, (stepFloat - (st.targetStep - 0.92)) / 0.92));
      if (progress <= 0.005) {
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

    // 1. Gentle Moon Pond & South Lake mirror water ripple UV drift (`月沼南湖碧波微澜`)
    if (this.textures && this.textures.waterRipple) {
      this.textures.waterRipple.offset.x = (this.textures.waterRipple.offset.x + dt * 0.024) % 1;
      this.textures.waterRipple.offset.y = Math.sin(t * 0.34) * 0.012;
    }

    // 2. 24 Red & Gold Koi Carp gliding with articulated veil-tail strokes (`月沼南湖红鲤游弋 · 燕尾摆水`)
    for (let i = 0; i < this.animatedCarp.length; i++) {
      const c = this.animatedCarp[i];
      const ang = t * c.speed + c.phase;
      const nx = c.cx + Math.cos(ang) * c.rx;
      const nz = c.cz + Math.sin(ang) * c.rz + Math.sin(ang * 2.0) * 0.24;
      const vx = -Math.sin(ang) * c.rx * c.speed;
      const vz = (Math.cos(ang) * c.rz + Math.cos(ang * 2.0) * 0.48) * c.speed;
      c.mesh.position.set(nx, WATER_Y - 0.12 + Math.sin(t * 1.9 + c.phase) * 0.02, nz);
      c.mesh.rotation.y = Math.atan2(vx, vz) + Math.sin(t * 5.4 + c.phase) * 0.06;
      if (c.tailPivot) {
        c.tailPivot.rotation.y = Math.sin(t * 9.2 + c.phase) * 0.28;
      }
    }

    // 3. 8 White Geese swimming gracefully across Moon Pond & South Lake (`红掌白鹅戏水`)
    for (let i = 0; i < this.animatedGeese.length; i++) {
      const g = this.animatedGeese[i];
      const ang = t * g.speed + g.phase;
      const nx = g.cx + Math.cos(ang) * g.rx;
      const nz = g.cz + Math.sin(ang) * g.rz;
      const vx = -Math.sin(ang) * g.rx * g.speed;
      const vz = Math.cos(ang) * g.rz * g.speed;
      g.mesh.position.set(nx, WATER_Y + Math.sin(t * 2.1 + g.phase) * 0.014, nz);
      g.mesh.rotation.y = Math.atan2(vx, vz);
      g.mesh.rotation.z = Math.sin(t * 2.4 + g.phase) * 0.025;
    }

    // 4. 3 Floating Moso Bamboo Rafts gently bobbing on South Lake (`南湖青竹排微漾`)
    for (let i = 0; i < this.animatedRafts.length; i++) {
      const r = this.animatedRafts[i];
      r.mesh.position.x = r.baseX + Math.sin(t * 0.22 + r.phase) * 0.36;
      r.mesh.position.z = r.baseZ + Math.cos(t * 0.18 + r.phase) * 0.28;
      r.mesh.position.y = WATER_Y + Math.sin(t * 1.45 + r.phase) * 0.018;
      r.mesh.rotation.z = Math.sin(t * 1.2 + r.phase) * 0.018;
      r.mesh.rotation.x = Math.cos(t * 1.05 + r.phase) * 0.012;
      r.mesh.rotation.y = r.baseRot + Math.sin(t * 0.16 + r.phase) * 0.05;
    }

    // 5. Layered Willow Frond Curtains, Bamboo Sprays & Ancient Tree Canopies (`柳浪丝绦轻拂`, trunks stay grounded!)
    for (let i = 0; i < this.swayTrees.length; i++) {
      const tree = this.swayTrees[i];
      const targets = tree.userData && tree.userData.swayTargets;
      if (targets && targets.length > 0) {
        for (let j = 0; j < targets.length; j++) {
          const st = targets[j];
          st.node.rotation.z = Math.sin(t * st.speed + st.phase) * st.amp;
          st.node.rotation.x = Math.cos(t * st.speed * 0.82 + st.phase * 1.3) * st.amp * 0.65;
        }
      } else {
        tree.rotation.z = Math.sin(t * 0.68 + i * 1.15) * 0.006;
      }
    }

    // 6. 64 Swaying Huizhou Hexagonal Red Silk Lanterns (`月沼南湖红灯微摇`)
    for (let i = 0; i < this.animatedLanterns.length; i++) {
      const item = this.animatedLanterns[i];
      item.mesh.rotation.z = Math.sin(t * 1.32 + item.phase) * 0.04;
      item.mesh.rotation.x = Math.cos(t * 1.08 + item.phase * 0.8) * 0.028;
    }

    // 7. Rising Spiral Hearth Smoke Wisps above Huizhou Mansions (`粉墙黛瓦袅袅炊烟`)
    for (let i = 0; i < this.smokeWisps.length; i++) {
      const w = this.smokeWisps[i];
      const cyc = (t * 0.30 + w.phase) % 1.0;
      w.mesh.position.y = w.baseY + cyc * 1.15;
      w.mesh.rotation.y = t * 0.48 + w.phase;
      const s = 0.85 + cyc * 0.62;
      w.mesh.scale.set(s, 1.0, s);
    }

    // 8. Slow Huangshan & Leigang Ink-Wash Morning Mist Drift (`雷岗烟雨流岚`)
    for (let i = 0; i < this.mistMeshes.length; i++) {
      const m = this.mistMeshes[i];
      m.mesh.position.x = m.baseX + Math.sin(t * 0.09 + m.phase) * 11.0;
    }
  }
}
