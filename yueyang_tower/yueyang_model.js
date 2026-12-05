/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * Progressive 7-Stage 3D Exhibition Controller & Dongting Lake / Sailboat / Lake Gull Kinematics
 */

import {
  buildStage1DongtingAndShore,
  buildStage2BalingCityWall,
  buildStage3FourPillarsAndFirstFloor,
  buildStage4UpperStoriesAndRuyiDougong,
  buildStage5GeneralHelmetRoof,
  buildStage6FlankingPavilionsAndEastAxis,
  buildStage7SailboatsGullsAndLanterns,
} from './yueyang_builders.js';

const STAGE_DEFS = [
  { id: 'stage1', threshold: 0.0, riseOffset: 0.0 },
  { id: 'stage2', threshold: 0.35, riseOffset: 6.2 },
  { id: 'stage3', threshold: 1.85, riseOffset: 6.8 },
  { id: 'stage4', threshold: 3.35, riseOffset: 7.4 },
  { id: 'stage5', threshold: 4.85, riseOffset: 5.8 },
  { id: 'stage6', threshold: 6.35, riseOffset: 5.2, span: 1.10 },
  { id: 'stage7', threshold: 9.02, riseOffset: 3.6, span: 0.92 },
];

function smoothstep01(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export class YueyangController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.root = new THREE.Group();
    this.root.name = 'YueyangTowerRoot';
    this.scene.add(this.root);

    this.elapsed = 0;
    this.currentStep = 10.0;

    const s1 = buildStage1DongtingAndShore(THREE, materials);
    const s2 = buildStage2BalingCityWall(THREE, materials);
    const s3 = buildStage3FourPillarsAndFirstFloor(THREE, materials);
    const s4 = buildStage4UpperStoriesAndRuyiDougong(THREE, materials);
    const s5 = buildStage5GeneralHelmetRoof(THREE, materials);
    const s6 = buildStage6FlankingPavilionsAndEastAxis(THREE, materials);
    const s7 = buildStage7SailboatsGullsAndLanterns(THREE, materials);

    this.swayTargets = s1.swayTargets || [];
    this.animatedBoats = s7.animatedBoats || [];
    this.animatedGulls = s7.animatedGulls || [];
    this.animatedCarp = s7.animatedCarp || [];
    this.animatedLanterns = s7.animatedLanterns || [];
    this.mistMeshes = s7.mistMeshes || [];

    const builtGroups = [s1.group, s2.group, s3.group, s4.group, s5.group, s6.group, s7.group];
    this.stages = STAGE_DEFS.map((def, idx) => {
      const grp = builtGroups[idx];
      this.root.add(grp);
      return { ...def, group: grp };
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

    // 1. Advance Dongting Lake GLSL wave uniform
    if (this.materials && this.materials.waterTimeUniform) {
      this.materials.waterTimeUniform.value = t;
    }

    // 2. Gentle Dongting Lake breeze swaying lakeside willows & ancient camphors
    for (let i = 0; i < this.swayTargets.length; i++) {
      const sw = this.swayTargets[i];
      sw.mesh.rotation.z = Math.sin(t * sw.speed + sw.phase) * sw.amp;
      sw.mesh.rotation.x = Math.cos(t * (sw.speed * 0.78) + sw.phase) * (sw.amp * 0.65);
    }

    if (this.currentStep < 9.02) return;

    // 3. Dongting Ribbed-Sail Fishing Boats gliding & pitching gently on swells
    for (const boat of this.animatedBoats) {
      const driftZ = Math.sin(t * boat.speed * 0.25 + boat.phase) * boat.ampZ;
      boat.mesh.position.z = boat.baseZ + driftZ;
      boat.mesh.position.y = boat.baseY + Math.sin(t * 1.45 + boat.phase) * 0.055;
      boat.mesh.rotation.z = Math.sin(t * 1.12 + boat.phase) * 0.022;
      boat.mesh.rotation.x = Math.cos(t * 0.92 + boat.phase) * 0.015;
    }

    // 4. Soaring Lake Gulls (`沙鸥翔集`) wheeling gracefully above Dongting waves
    for (const g of this.animatedGulls) {
      const ang = t * g.speed + g.phase;
      const nx = g.centerX + Math.cos(ang) * (g.orbitR * 0.62);
      const nz = g.centerZ + Math.sin(ang) * g.orbitR;
      const ny = g.baseY + Math.sin(ang * 2.0) * 0.95;
      g.mesh.position.set(nx, ny, nz);
      g.mesh.rotation.y = Math.atan2(-Math.sin(ang) * g.orbitR * 0.62, Math.cos(ang) * g.orbitR);
      const flap = Math.sin(t * 6.0 + g.phase) * 0.44;
      for (const w of g.wings) {
        w.pivot.rotation.z = w.sign * flap;
      }
    }

    // 5. Swimming Brocade Carp near Baling Ancient Ferry Steps (`锦鳞游泳`)
    for (const c of this.animatedCarp) {
      const ca = t * c.speed + c.phase;
      c.mesh.position.x = c.cx + Math.cos(ca) * c.r;
      c.mesh.position.z = c.cz + Math.sin(ca) * (c.r * 0.75);
      c.mesh.rotation.y = Math.atan2(-Math.sin(ca) * c.r, Math.cos(ca) * c.r * 0.75);
    }

    // 6. Subtle Lake Wind Oscillation on the 72 Palace & City-Wall Lanterns
    for (const l of this.animatedLanterns) {
      l.mesh.rotation.z = Math.sin(t * 1.42 + l.phase) * 0.036;
    }

    // 7. Gentle Drift on Feathered Dongting Lake Mist Ribbons
    for (const m of this.mistMeshes) {
      m.mesh.position.z = m.baseZ + Math.sin(t * 0.08 + m.phase) * 8.5;
    }
  }
}
