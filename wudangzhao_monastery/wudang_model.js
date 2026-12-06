/**
 * Inner Mongolia Baotou Wudangzhao Monastery (`内蒙古包头 · 五当召 / 广觉寺 · 漠南流派`)
 * v2 Scene Controller, 7-Stage Progressive Reveal & Grounded Living Kinematics (`wudang_model.js`)
 */

import {
  buildStage0ValleyAndCreek,
  buildStage1TerracesAndStairs,
  buildStage2DongkuorHall,
  buildStage3SuguqinAndQueyilin,
  buildStage4UpperDugongs,
  buildStage5SuburgaMausoleum,
  buildStage6MonkQuartersAndAobao,
} from './wudang_builders.js';

export class WudangzhaoController {
  constructor({ THREE, scene, materials, textures = null }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;

    this.root = new THREE.Group();
    this.root.name = 'wudangzhao_monastery_root';
    scene.add(this.root);

    this.prayerWheels = [];
    this.smokePuffs = [];
    this.flagAnimList = [];
    this.animatedCurtains = [];
    this.botanicalSwayList = [];
    this.mistVeils = [];
    this.creekMesh = null;

    const stage0 = buildStage0ValleyAndCreek(THREE, materials, {
      botanicalSwayList: this.botanicalSwayList,
    });
    this.creekMesh = stage0.creekMesh;
    this.mistVeils = stage0.mistVeils || [];

    this.stageGroups = [
      stage0.group,
      buildStage1TerracesAndStairs(THREE, materials),
      buildStage2DongkuorHall(THREE, materials, { animatedCurtains: this.animatedCurtains }),
      buildStage3SuguqinAndQueyilin(THREE, materials, { animatedCurtains: this.animatedCurtains }),
      buildStage4UpperDugongs(THREE, materials, { animatedCurtains: this.animatedCurtains }),
      buildStage5SuburgaMausoleum(THREE, materials, {
        animatedCurtains: this.animatedCurtains,
        flagAnimList: this.flagAnimList,
      }),
      buildStage6MonkQuartersAndAobao(THREE, materials, {
        prayerWheels: this.prayerWheels,
        smokePuffs: this.smokePuffs,
        flagAnimList: this.flagAnimList,
      }),
    ];

    this.stageProgress = this.stageGroups.map(() => 1);
    this.stageTargets = this.stageGroups.map(() => 1);

    for (const grp of this.stageGroups) {
      this.root.add(grp);
    }

    this.elapsed = 0;
    this.currentStep = this.stageGroups.length;
  }

  /**
   * Show stages 0 .. (step - 1) smoothly (`step` in 1..7)
   */
  setStep(step) {
    const clamped = Math.max(1, Math.min(this.stageGroups.length, Math.round(step)));
    this.currentStep = clamped;
    for (let i = 0; i < this.stageGroups.length; i++) {
      this.stageTargets[i] = i < clamped ? 1 : 0;
      if (i < clamped) {
        this.stageGroups[i].visible = true;
      }
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Smooth stage reveal transitions
    const revealAlpha = 1 - Math.exp(-7.5 * dt);
    for (let i = 0; i < this.stageGroups.length; i++) {
      const target = this.stageTargets[i];
      let cur = this.stageProgress[i];
      if (Math.abs(target - cur) > 0.002) {
        cur += (target - cur) * revealAlpha;
        this.stageProgress[i] = cur;
        const grp = this.stageGroups[i];
        if (i === 0) {
          grp.visible = true;
        } else if (cur < 0.015 && target === 0) {
          grp.visible = false;
          grp.scale.set(1, 0.01, 1);
        } else {
          grp.visible = true;
          const sy = 0.05 + 0.95 * cur;
          grp.scale.set(1, sy, 1);
        }
      }
    }

    // 2. Rotating Six-Syllable Mantra Gilded Bronze Prayer Wheels (`转经筒`)
    for (let i = 0; i < this.prayerWheels.length; i++) {
      const w = this.prayerWheels[i];
      w.pivot.rotation.y += dt * w.speed;
    }

    // 3. Rising Weisang Pine-Incense Smoke (`煨桑青烟`)
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const p = this.smokePuffs[i];
      const cycle = (p.phase + t * 0.14) % 1;
      const y = 3.5 + cycle * 6.8;
      const driftX = Math.sin(t * 0.65 + p.driftSeed) * (0.25 + cycle * 1.15);
      const driftZ = Math.cos(t * 0.45 + p.driftSeed) * (0.18 + cycle * 0.72);
      p.mesh.position.set(driftX, y, driftZ);
      const sc = 0.65 + cycle * 1.85;
      p.mesh.scale.set(sc, sc, 1);
      p.mesh.rotation.y = t * 0.3 + p.driftSeed;
    }

    // 4. Five-Color Wind-Horse Prayer Flags & Stupa Khata Ribbons (`风马经幡与白塔飘带`)
    for (let i = 0; i < this.flagAnimList.length; i++) {
      const f = this.flagAnimList[i];
      f.pivot.rotation.x = Math.sin(t * 3.1 + f.phase) * f.amp + 0.14;
      f.pivot.rotation.z = Math.cos(t * 2.3 + f.phase * 1.2) * (f.amp * 0.55);
    }

    // 5. Wave-pleated Tibetan Xiangbu Window Curtains (`波浪香布窗幔`)
    for (let i = 0; i < this.animatedCurtains.length; i++) {
      const c = this.animatedCurtains[i];
      c.pivot.rotation.x = Math.sin(t * 1.65 + c.phase) * c.amp - 0.04;
    }

    // 6. Grounded canopy sway on Yinshan pines & creek birches
    for (let i = 0; i < this.botanicalSwayList.length; i++) {
      const b = this.botanicalSwayList[i];
      b.obj.rotation.z = Math.sin(t * 0.85 + b.phase) * b.amp;
    }

    // 7. Gentle canyon mist drift (`山谷轻岚`)
    for (let i = 0; i < this.mistVeils.length; i++) {
      const mv = this.mistVeils[i];
      mv.mesh.position.x = mv.baseX + Math.sin(t * 0.18 + mv.phase) * mv.driftAmp;
    }

    // 8. Flowing Wudang Mountain Creek water current UV scroll & ripple shimmer
    if (this.creekMesh) {
      this.creekMesh.position.y = Math.sin(t * 1.4) * 0.025;
    }
    if (this.textures) {
      if (this.textures.creekMap) this.textures.creekMap.offset.x = (t * 0.24) % 1;
      if (this.textures.creekBump) this.textures.creekBump.offset.x = (t * 0.32) % 1;
    }
  }
}
