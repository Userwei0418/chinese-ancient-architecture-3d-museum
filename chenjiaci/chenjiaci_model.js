/**
 * Guangzhou Chen Clan Ancestral Academy (`广东广州 · 陈家祠 / 陈氏书院 · 清光绪 1888–1894`)
 * Progressive 7-Stage 3D Exhibition Controller & Subtle Lingnan Water/Banyan/Bamboo/Boat/Egret Kinematics
 */

import {
  buildStage1SiteAndBanyans,
  buildStage2EntranceAndWalls,
  buildStage3JuxiantangAndTerrace,
  buildStage4RearHallAndNineHalls,
  buildStage5CourtyardGalleries,
  buildStage6ShiwanCeramicRidges,
  buildStage7LivelyLingnanAndLanterns,
} from './chenjiaci_builders.js';

const STAGE_DEFS = [
  { id: 'stage1', threshold: 0.0, riseOffset: 0.0 },
  { id: 'stage2', threshold: 0.35, riseOffset: 5.5 },
  { id: 'stage3', threshold: 1.85, riseOffset: 6.2 },
  { id: 'stage4', threshold: 3.35, riseOffset: 6.8 },
  { id: 'stage5', threshold: 4.85, riseOffset: 4.4 },
  { id: 'stage6', threshold: 6.35, riseOffset: 4.8 },
  { id: 'stage7', threshold: 7.85, riseOffset: 3.6 },
];

function smoothstep01(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export class ChenjiaciController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.root = new THREE.Group();
    this.root.name = 'ChenClanAcademyRoot';
    this.scene.add(this.root);

    this.elapsed = 0;
    this.currentStep = 10.0;

    const s1 = buildStage1SiteAndBanyans(THREE, materials);
    const s2 = buildStage2EntranceAndWalls(THREE, materials);
    const s3 = buildStage3JuxiantangAndTerrace(THREE, materials);
    const s4 = buildStage4RearHallAndNineHalls(THREE, materials);
    const s5 = buildStage5CourtyardGalleries(THREE, materials);
    const s6 = buildStage6ShiwanCeramicRidges(THREE, materials);
    const s7 = buildStage7LivelyLingnanAndLanterns(THREE, materials);

    this.swayTargets = s1.swayTargets || [];
    this.animatedBoats = s7.animatedBoats || [];
    this.animatedEgrets = s7.animatedEgrets || [];
    this.animatedKoi = s7.animatedKoi || [];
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
      const raw = (stepVal - st.threshold) / 1.10;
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

    // 1. Advance GLSL Lychee Bay Canal water ripple uniform
    if (this.materials && this.materials.waterTimeUniform) {
      this.materials.waterTimeUniform.value = t;
    }

    // 2. Gentle Pearl River breeze swaying ancient banyan crowns, courtyard magnolias & bamboo culms
    for (let i = 0; i < this.swayTargets.length; i++) {
      const sw = this.swayTargets[i];
      sw.mesh.rotation.z = Math.sin(t * sw.speed + sw.phase) * sw.amp;
      sw.mesh.rotation.x = Math.cos(t * (sw.speed * 0.82) + sw.phase) * (sw.amp * 0.65);
    }

    if (this.currentStep < 9.02) return;

    // 3. Lychee Bay painted flower-boats gliding gently with subtle bobbing
    for (const boat of this.animatedBoats) {
      const drift = Math.sin(t * boat.speed * 0.28 + boat.phase) * boat.ampX;
      boat.mesh.position.x = boat.x + drift;
      boat.mesh.position.y = boat.baseY + Math.sin(t * 1.45 + boat.phase) * 0.032;
      boat.mesh.rotation.z = Math.sin(t * 1.15 + boat.phase) * 0.018;
    }

    // 4. Soaring Pearl River white egrets
    for (const eg of this.animatedEgrets) {
      const ang = t * eg.speed + eg.phase;
      const nx = eg.centerX + Math.cos(ang) * eg.orbitR;
      const nz = eg.centerZ + Math.sin(ang) * (eg.orbitR * 0.55);
      const ny = eg.baseY + Math.sin(ang * 2.0) * 0.55;
      eg.mesh.position.set(nx, ny, nz);
      eg.mesh.rotation.y = Math.atan2(-Math.sin(ang) * eg.orbitR, Math.cos(ang) * eg.orbitR * 0.55);
      const flap = Math.sin(t * 5.6 + eg.phase) * 0.44;
      for (const w of eg.wings) {
        w.pivot.rotation.z = w.sign * flap;
      }
    }

    // 5. Swimming canal koi
    for (const k of this.animatedKoi) {
      const ka = t * k.speed + k.phase;
      k.mesh.position.x = k.cx + Math.cos(ka) * k.r;
      k.mesh.position.z = k.cz + Math.sin(ka) * (k.r * 0.62);
      k.mesh.rotation.y = Math.atan2(-Math.sin(ka) * k.r, Math.cos(ka) * k.r * 0.62);
    }

    // 6. Subtle breeze oscillation on the 72 Cantonese glass palace lanterns
    for (const l of this.animatedLanterns) {
      l.mesh.rotation.z = Math.sin(t * 1.35 + l.phase) * 0.035;
    }
  }
}
