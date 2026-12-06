/**
 * Qinghai Ta'er Monastery / Kumbum Monastery (`青海西宁 · 塔尔寺大金瓦殿与八宝如意塔 · 河湟流派`)
 * Seven-Stage Architectural Assembly & Zero-GC Living Animation Controller (`taer_model.js`)
 */

import {
  buildStage1LotusMountainLandscape,
  buildStage2EightPagodasPlaza,
  buildStage3GreatGoldenHallBase,
  buildStage4GreatGoldenHallRoof,
  buildStage5GrandSutraHall,
  buildStage6SmallGoldenHallAndQuarters,
  buildStage7LivingHehuangRitual,
} from './taer_builders.js';

export class TaerMonasteryController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.root = new THREE.Group();
    this.root.name = 'taer_monastery_root';
    scene.add(this.root);

    this.stages = new Map();
    this.prayerWheels = [];
    this.smokePuffs = [];
    this.animatedFlags = [];
    this.swayTargets = [];
    this.birds = [];
    this.elapsed = 0;

    this._buildAllStages();
    this.setStep(7);
  }

  _buildAllStages() {
    const s1 = buildStage1LotusMountainLandscape(this.THREE, this.materials);
    const s2 = buildStage2EightPagodasPlaza(this.THREE, this.materials);
    const s3 = buildStage3GreatGoldenHallBase(this.THREE, this.materials);
    const s4 = buildStage4GreatGoldenHallRoof(this.THREE, this.materials);
    const s5Built = buildStage5GrandSutraHall(this.THREE, this.materials);
    const s6 = buildStage6SmallGoldenHallAndQuarters(this.THREE, this.materials);
    const s7Built = buildStage7LivingHehuangRitual(this.THREE, this.materials);

    this.prayerWheels = s5Built.prayerWheels || [];
    this.smokePuffs = s7Built.smokePuffs || [];
    this.animatedFlags = s7Built.animatedFlags || [];
    this.swayTargets = s7Built.swayTargets || [];
    this.birds = s7Built.birds || [];

    const ordered = [
      [1, s1],
      [2, s2],
      [3, s3],
      [4, s4],
      [5, s5Built.group],
      [6, s6],
      [7, s7Built.group],
    ];
    for (const [step, grp] of ordered) {
      this.stages.set(step, grp);
      this.root.add(grp);
    }
  }

  setStep(stepNum) {
    const s = Math.max(1, Math.min(7, Number(stepNum) || 7));
    for (const [k, grp] of this.stages.entries()) {
      grp.visible = k <= s;
    }
  }

  update(dt) {
    const safeDt = Math.min(0.08, Math.max(0.001, dt || 0.016));
    this.elapsed += safeDt;
    const t = this.elapsed;

    // 1. Gently scroll alpine creek water ripples
    const waterBump = this.materials?.streamWater?.bumpMap;
    if (waterBump && waterBump.offset) {
      waterBump.offset.x = (t * 0.14) % 1;
    }

    // 2. Spin the 24 copper Mani prayer wheels along the Grand Sutra Hall gallery (`六字真言转经筒`)
    const stage5 = this.stages.get(5);
    if (stage5 && stage5.visible) {
      for (let i = 0; i < this.prayerWheels.length; i++) {
        const pw = this.prayerWheels[i];
        pw.node.rotation.y += safeDt * pw.speed;
      }
    }

    // 3. Living Stage 7 animations: incense smoke, fluttering 5-color prayer flags, cypress sway, circling pigeons
    const stage7 = this.stages.get(7);
    if (stage7 && stage7.visible) {
      // Rising pine-bough incense smoke puffs (`煨桑青烟袅袅`)
      for (let i = 0; i < this.smokePuffs.length; i++) {
        const sp = this.smokePuffs[i];
        const cycle = (sp.baseOffset + t * 0.11) % 1;
        sp.mesh.position.y = 4.85 + cycle * 8.4;
        sp.mesh.position.x = Math.sin(t * 0.9 + sp.phase) * (0.28 + cycle * 1.15);
        sp.mesh.position.z = Math.cos(t * 0.72 + sp.phase) * (0.22 + cycle * 0.85);
        const sc = 0.52 + cycle * 1.68;
        sp.mesh.scale.set(sc, sc, 1);
        sp.mesh.rotation.y = t * 0.25 + sp.phase;
      }

      // Fluttering 5-color wind-horse prayer flags (`五彩风马经幡猎猎`)
      for (let i = 0; i < this.animatedFlags.length; i++) {
        const fl = this.animatedFlags[i];
        fl.mesh.rotation.x = Math.sin(t * 3.8 + fl.phase) * 0.24 + 0.14;
        fl.mesh.rotation.z = Math.cos(t * 2.9 + fl.phase) * 0.11;
      }

      // Gentle plateau breeze swaying ancient cypresses & Qinghai spruces
      for (let i = 0; i < this.swayTargets.length; i++) {
        const st = this.swayTargets[i];
        st.node.rotation.z = Math.sin(t * 0.88 + st.phase) * st.amp;
        st.node.rotation.x = Math.cos(t * 0.65 + st.phase) * st.amp * 0.65;
      }

      // Circling highland mountain pigeons high above the golden roofs
      for (let i = 0; i < this.birds.length; i++) {
        const b = this.birds[i];
        const ang = b.angle + t * b.speed;
        const nx = b.cx + Math.cos(ang) * b.radius;
        const nz = b.cz + Math.sin(ang) * b.radius;
        const ny = b.alt + Math.sin(t * 1.4 + b.phase) * 0.9;
        b.mesh.position.set(nx, ny, nz);
        b.mesh.rotation.y = -ang;
        b.mesh.rotation.z = Math.sin(t * 7.2 + b.phase) * 0.18;
      }
    }
  }
}
