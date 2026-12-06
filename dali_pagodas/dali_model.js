/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * Progressive 7-Stage Construction Controller & Real-Time Poetic Kinematics (v2)
 */

import { buildAllDaliStages, WATER_Y } from './dali_builders.js';
import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';

const STAGE_THRESHOLDS = [
  { start: 0.0, full: 0.9 }, // Stage 1: Cangshan Snow Massif, Erhai Lake, Reflection Pool & Botanicals
  { start: 1.0, full: 2.3 }, // Stage 2: Forecourt, Bai `"三滴水"` Garuda Screen Wall, Paifang, Gate Hall & Lions
  { start: 2.4, full: 3.8 }, // Stage 3: Central Terrace, `"永镇山川"` Bixi Stele & Lower 8 Tiers of Qianxun Pagoda
  { start: 4.0, full: 5.4 }, // Stage 4: Upper Tiers 9–16 & Gilded Garuda Spire of Qianxun Pagoda
  { start: 5.6, full: 7.0 }, // Stage 5: North & South 10-Tier Song Octagonal Leaning Twin Pagodas
  { start: 7.2, full: 8.5 }, // Stage 6: Jianji Bell Pavilion, Bai Painted Side Halls & Rain-Copper Guanyin Hall
  { start: 8.6, full: 9.8 }, // Stage 7: Erhai Sailboats, Egrets, Koi, Feathered Jade-Belt Clouds & Stone Lanterns
];

function smooth01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export class DaliPagodasController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;
    this.currentStep = 10.0;

    this.root = new THREE.Group();
    this.root.name = 'dali-three-pagodas-root';
    scene.add(this.root);

    const built = buildAllDaliStages({ THREE, materials });
    this.stages = built.stages;
    this.animated = built.animated;

    for (const st of this.stages) {
      this.root.add(st);
    }

    this.setStep(10.0);
  }

  setStep(stepVal) {
    this.currentStep = stepVal;
    this.stages.forEach((stageGroup, idx) => {
      if (idx === 0) {
        stageGroup.visible = true;
        stageGroup.position.y = 0;
        return;
      }
      const cfg = STAGE_THRESHOLDS[idx];
      const raw = (stepVal - cfg.start) / Math.max(0.01, cfg.full - cfg.start);
      const p = smooth01(raw);
      if (p <= 0.002) {
        stageGroup.visible = false;
      } else {
        stageGroup.visible = true;
        // Ceremonial upward architectural emergence without scale distortion
        stageGroup.position.y = -(1 - p) * 14.0;
      }
    });
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Update animated Erhai & Three-Pagoda Reflection Pool ripples
    if (this.materials && this.materials.waterTimeUniform) {
      this.materials.waterTimeUniform.value = t;
    }

    // 2. Subtle breeze chime sway on 224 bronze pagoda wind-bells (`风铎清音`)
    for (const wb of this.animated.windBells) {
      wb.pivot.rotation.z = Math.sin(t * 2.3 + wb.phase) * 0.065;
      wb.pivot.rotation.x = Math.cos(t * 1.85 + wb.phase) * 0.045;
    }

    // 3. Shared zero-sphere botanical breeze sway (ancient cypress, camellias, willows, broadleaf)
    if (this.animated.botanicalSwayTargets && this.animated.botanicalSwayTargets.length) {
      animateBotanicalSway(this.animated.botanicalSwayTargets, t);
    }

    if (!this.stages[6].visible) return;

    // 4. Erhai White-Sail Wooden Boats gliding along the lake
    for (const sb of this.animated.sailboats) {
      const waveZ = Math.sin(t * 0.045 * sb.speed + sb.phase) * sb.rangeZ;
      sb.mesh.position.z = sb.baseZ + waveZ;
      sb.mesh.position.y = WATER_Y + Math.sin(t * 1.45 + sb.phase) * 0.05;
      sb.mesh.rotation.z = Math.sin(t * 1.15 + sb.phase) * 0.024;
      const velSign = Math.cos(t * 0.045 * sb.speed + sb.phase) >= 0 ? 1 : -1;
      sb.mesh.rotation.y = velSign > 0 ? 0 : Math.PI;
    }

    // 5. Soaring White Egrets wheeling gracefully between the Three Pagodas & Erhai
    for (const b of this.animated.birds) {
      const ang = t * b.speed + b.phase;
      const nx = b.centerX + Math.cos(ang) * b.orbitR;
      const nz = b.centerZ + Math.sin(ang) * (b.orbitR * 1.35);
      const ny = b.altY + Math.sin(t * 0.9 + b.phase) * 1.6;
      const tx = -Math.sin(ang) * b.orbitR;
      const tz = Math.cos(ang) * (b.orbitR * 1.35);
      b.mesh.position.set(nx, ny, nz);
      b.mesh.rotation.y = Math.atan2(tx, tz);
      const flap = Math.sin(t * 6.4 + b.phase * 2.0) * 0.42;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    }

    // 6. Koi swimming inside the Three-Pagoda Reflection Pool (`cx = 40, cz = 22`)
    for (const kf of this.animated.koiFish) {
      const ka = t * kf.speed + kf.phase;
      const kx = 40.0 + Math.cos(ka) * kf.rx;
      const kz = 22.0 + Math.sin(ka) * kf.rz;
      kf.mesh.position.set(kx, WATER_Y - 0.04, kz);
      kf.mesh.rotation.y = Math.atan2(-Math.sin(ka) * kf.rx, Math.cos(ka) * kf.rz);
    }

    // 7. Drifting Feathered Cangshan Jade-Belt Cloud Ribbons (`苍山玉带云`)
    for (const cr of this.animated.cloudRibbons) {
      cr.mesh.position.z = cr.baseZ + Math.sin(t * 0.11 + cr.phase) * 9.0;
    }
  }
}
