/**
 * Nanchang Tengwang Pavilion (`江西南昌 · 滕王阁 · 唐永徽四年 653 / 宋《营造法式》规制`)
 * Progressive 7-Stage 3D Exhibition Controller & Ganjiang River / Willow / Boat / Wild Geese Kinematics
 */

import {
  buildStage1RiverAndXishan,
  buildStage2TwoTierFortressTerrace,
  buildStage3LowerPavilionAndBaosha,
  buildStage4UpperPavilionTiers,
  buildStage5SupremeEmeraldCrown,
  buildStage6FlankingPavilionsAndGalleries,
  buildStage7SunsetGeeseBoatsAndLanterns,
} from './tengwang_builders.js';

const STAGE_DEFS = [
  { id: 'stage1', threshold: 0.0, riseOffset: 0.0 },
  { id: 'stage2', threshold: 0.35, riseOffset: 6.5 },
  { id: 'stage3', threshold: 1.85, riseOffset: 7.5 },
  { id: 'stage4', threshold: 3.35, riseOffset: 8.2 },
  { id: 'stage5', threshold: 4.85, riseOffset: 6.4 },
  { id: 'stage6', threshold: 6.35, riseOffset: 5.5, span: 1.10 },
  { id: 'stage7', threshold: 9.02, riseOffset: 4.2, span: 0.92 },
];

function smoothstep01(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export class TengwangController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.root = new THREE.Group();
    this.root.name = 'TengwangPavilionRoot';
    this.scene.add(this.root);

    this.elapsed = 0;
    this.currentStep = 10.0;

    const s1 = buildStage1RiverAndXishan(THREE, materials);
    const s2 = buildStage2TwoTierFortressTerrace(THREE, materials);
    const s3 = buildStage3LowerPavilionAndBaosha(THREE, materials);
    const s4 = buildStage4UpperPavilionTiers(THREE, materials);
    const s5 = buildStage5SupremeEmeraldCrown(THREE, materials);
    const s6 = buildStage6FlankingPavilionsAndGalleries(THREE, materials);
    const s7 = buildStage7SunsetGeeseBoatsAndLanterns(THREE, materials);

    this.swayTargets = s1.swayTargets || [];
    this.animatedBoats = s7.animatedBoats || [];
    this.animatedGeese = s7.animatedGeese || [];
    this.animatedCarp = s7.animatedCarp || [];
    this.animatedLanterns = s7.animatedLanterns || [];

    const builtGroups = [s1.group, s2.group, s3.group, s4.group, s5.group, s6.group, s7.group];
    this.stages = STAGE_DEFS.map((def, idx) => {
      const grp = builtGroups[idx];
      this.root.add(grp);
      return {
        ...def,
        group: grp,
      };
    });

    this.setStep(10.0);
  }

  setStep(stepVal) {
    this.currentStep = stepVal;
    for (let i = 0; i < this.stages.length; i++) {
      const st = this.stages[i];
      if (i === 0) {
        st.group.visible = true;
        st.group.position.y = 0;
        continue;
      }
      const raw = (stepVal - st.threshold) / (st.span || 1.10);
      if (raw <= 0.001) {
        st.group.visible = false;
      } else {
        st.group.visible = true;
        const p = smoothstep01(raw);
        st.group.position.y = -(1 - p) * st.riseOffset;
      }
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Advance GLSL Ganjiang River wave uniform
    if (this.materials && this.materials.waterTimeUniform) {
      this.materials.waterTimeUniform.value = t;
    }

    // 2. Gentle Ganjiang breeze swaying catenary weeping willow fronds, camphors & bamboo
    for (let i = 0; i < this.swayTargets.length; i++) {
      const sw = this.swayTargets[i];
      sw.mesh.rotation.z = Math.sin(t * sw.speed + sw.phase) * sw.amp;
      sw.mesh.rotation.x = Math.cos(t * (sw.speed * 0.80) + sw.phase) * (sw.amp * 0.65);
    }

    if (this.currentStep < 9.02) return;

    // 3. Ganjiang Two-Deck Painted Pleasure Boats gliding & pitching gently on river swells
    for (const boat of this.animatedBoats) {
      const driftZ = Math.sin(t * boat.speed * 0.26 + boat.phase) * boat.ampZ;
      boat.mesh.position.z = boat.baseZ + driftZ;
      boat.mesh.position.y = boat.baseY + Math.sin(t * 1.4 + boat.phase) * 0.045;
      boat.mesh.rotation.z = Math.sin(t * 1.1 + boat.phase) * 0.018;
      boat.mesh.rotation.x = Math.cos(t * 0.95 + boat.phase) * 0.012;
    }

    // 4. Soaring Wild Geese (`落霞与孤鹜齐飞`) wheeling in graceful arcs above Ganjiang
    for (const g of this.animatedGeese) {
      const ang = t * g.speed + g.phase;
      const nx = g.centerX + Math.cos(ang) * (g.orbitR * 0.55);
      const nz = g.centerZ + Math.sin(ang) * g.orbitR;
      const ny = g.baseY + Math.sin(ang * 2.0) * 0.85;
      g.mesh.position.set(nx, ny, nz);
      g.mesh.rotation.y = Math.atan2(-Math.sin(ang) * g.orbitR * 0.55, Math.cos(ang) * g.orbitR);
      const flap = Math.sin(t * 5.8 + g.phase) * 0.46;
      for (const w of g.wings) {
        w.pivot.rotation.z = w.sign * flap;
      }
    }

    // 5. Swimming Ganjiang Golden & Red Carp near the Ancient Stone Ferry Steps
    for (const c of this.animatedCarp) {
      const ca = t * c.speed + c.phase;
      c.mesh.position.x = c.cx + Math.cos(ca) * c.r;
      c.mesh.position.z = c.cz + Math.sin(ca) * (c.r * 0.72);
      c.mesh.rotation.y = Math.atan2(-Math.sin(ca) * c.r, Math.cos(ca) * c.r * 0.72);
    }

    // 6. Subtle River Wind Oscillation on the 88 Tang-Song Palace Lanterns
    for (const l of this.animatedLanterns) {
      l.mesh.rotation.z = Math.sin(t * 1.38 + l.phase) * 0.036;
    }
  }
}
