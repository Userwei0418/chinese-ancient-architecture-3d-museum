/**
 * Jinci Temple: Shengmu Hall & Yuzhao Flying Bridge (`山西太原 · 晋祠圣母殿与鱼沼飞梁`)
 * Northern Song to Ming-Qing Imperial Ancestral & Spring Sanctuary (984–1606)
 * Progressive 7-Stage Architectural Controller & Jinshui Spring Kinematics
 */

import {
  WATER_Y,
  buildXuanwengJinshuiLandscape,
  buildYuzhaoFlyingBridge,
  buildShengmuHall,
  buildXiandianHall,
  buildDuiyueAndJinrentai,
  buildShuijingtaiAndTangStele,
  buildNanlaoSpringAndLanterns,
} from './jinci_builders.js';

export class JinciTempleController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'jinci_temple_sanctuary_root';
    scene.add(this.root);

    const s1 = buildXuanwengJinshuiLandscape(THREE, materials);
    const s2 = buildYuzhaoFlyingBridge(THREE, materials);
    const s3 = buildShengmuHall(THREE, materials);
    const s4 = buildXiandianHall(THREE, materials);
    const s5 = buildDuiyueAndJinrentai(THREE, materials);
    const s6 = buildShuijingtaiAndTangStele(THREE, materials);
    const s7 = buildNanlaoSpringAndLanterns(THREE, materials);

    this.stages = [
      { group: s1.group, targetStep: 1.0, riseOffset: 0 },
      { group: s2.group, targetStep: 2.0, riseOffset: -3.2 },
      { group: s3.group, targetStep: 3.0, riseOffset: 5.4 },
      { group: s4.group, targetStep: 4.0, riseOffset: 4.2 },
      { group: s5.group, targetStep: 5.0, riseOffset: 4.6 },
      { group: s6.group, targetStep: 6.0, riseOffset: 4.8 },
      { group: s7.group, targetStep: 7.0, riseOffset: 2.8 },
    ];

    for (const st of this.stages) {
      this.root.add(st.group);
    }

    this.animatedKoi = s1.animatedKoi || [];
    this.swayTrees = s1.swayTrees || [];
    this.animatedLanterns = s7.animatedLanterns || [];
    this.mistMeshes = s7.mistMeshes || [];
    this.incenseWisps = s7.incenseWisps || [];
    this.springFoamMeshes = s7.springFoamMeshes || [];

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

    // 1. Eastward Jinshui Spring water ripple UV flow (`难老泉 · 鱼沼 · 智伯渠碧水长流`)
    if (this.textures && this.textures.waterRipple) {
      this.textures.waterRipple.offset.x = (this.textures.waterRipple.offset.x + dt * 0.036) % 1;
      this.textures.waterRipple.offset.y = Math.sin(t * 0.38) * 0.014;
    }

    // 2. Graceful figure-8 / elliptical glides of 18 Jinshui Koi Carp (`鱼沼难老红白锦鲤游弋`)
    for (let i = 0; i < this.animatedKoi.length; i++) {
      const k = this.animatedKoi[i];
      const ang = t * k.speed + k.phase;
      const nx = k.cx + Math.cos(ang) * k.rx;
      const nz = k.cz + Math.sin(ang) * k.rz + Math.sin(ang * 2.0) * 0.28;
      const vx = -Math.sin(ang) * k.rx * k.speed;
      const vz = (Math.cos(ang) * k.rz + Math.cos(ang * 2.0) * 0.56) * k.speed;
      k.mesh.position.set(nx, WATER_Y - 0.16 + Math.sin(t * 1.8 + k.phase) * 0.025, nz);
      k.mesh.rotation.y = Math.atan2(vx, vz) + Math.sin(t * 5.2 + k.phase) * 0.06;
    }

    // 3. Gentle Shanxi mountain breeze sway on Ancient Tang Scholar Trees (`古唐槐微风轻拂`)
    for (let i = 0; i < this.swayTrees.length; i++) {
      const tree = this.swayTrees[i];
      tree.rotation.z = Math.sin(t * 0.65 + i * 1.4) * 0.007;
    }

    // 4. Pendulum sway on Song/Ming Silk Palace Lanterns (`古祠宫灯微摇`)
    for (let i = 0; i < this.animatedLanterns.length; i++) {
      const item = this.animatedLanterns[i];
      item.mesh.rotation.z = Math.sin(t * 1.38 + item.phase) * 0.038;
      item.mesh.rotation.x = Math.cos(t * 1.12 + item.phase * 0.75) * 0.026;
    }

    // 5. Rising Spiral Incense Wisps above Courtyard Tripod Bronze Censers (`铜炉袅袅青烟`)
    for (let i = 0; i < this.incenseWisps.length; i++) {
      const w = this.incenseWisps[i];
      const cyc = (t * 0.35 + w.phase) % 1.0;
      w.mesh.position.y = w.baseY + cyc * 0.95;
      w.mesh.rotation.y = t * 0.55 + w.phase;
      const s = 0.85 + cyc * 0.55;
      w.mesh.scale.set(s, 1.0, s);
    }

    // 6. Nanlao Spring Dragon-Spout Bubbling Foam Pulse (`难老龙头涌泉玉沫`)
    for (let i = 0; i < this.springFoamMeshes.length; i++) {
      const sf = this.springFoamMeshes[i];
      const p = 1.0 + Math.sin(t * 2.8 + i) * 0.06;
      sf.disc.scale.set(p, p, 1.0);
      const rScale = 1.0 + ((t * 0.65) % 1.0) * 0.24;
      sf.ring.scale.set(rScale, rScale, 1.0);
    }

    // 7. Slow Xuanweng Mountain & Jinshui Spring Mist Drift (`悬瓮翠霭流岚`)
    for (let i = 0; i < this.mistMeshes.length; i++) {
      const m = this.mistMeshes[i];
      m.mesh.position.z = m.baseZ + Math.sin(t * 0.11 + m.phase) * 9.5;
    }
  }
}
