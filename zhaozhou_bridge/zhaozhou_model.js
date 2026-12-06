/**
 * Zhaozhou Anji Bridge (`河北赵县 · 赵州安济桥 · 隋开皇至大业 595–605`)
 * Progressive 6-Stage Construction Controller & Real-Time Jiao River Kinematics
 */

import { buildAllZhaozhouStages, WATER_Y } from './zhaozhou_builders.js';
import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';

const STAGE_THRESHOLDS = [
  { start: 0.0, full: 0.9 }, // Stage 1: Jiao River Hydrology, Stone Embankments & Taihang Horizon
  { start: 1.0, full: 2.4 }, // Stage 2: Main 37.02m Segmental Arch & 28 Independent Parallel Rings + Iron Clamps
  { start: 2.5, full: 4.1 }, // Stage 3: Open-Spandrel Masonry Wall, 4 Flood-Relief Arches & 5-Course Abutments
  { start: 4.2, full: 5.8 }, // Stage 4: Wheel-Rut Roadway, 42 Dragon-Relief Balustrades, Chi-Shou & Stone Lions
  { start: 6.0, full: 7.8 }, // Stage 5: North Paifang & Li Chun Courtyard + South Imperial Stele Pavilion & Ferry Pier
  { start: 8.0, full: 9.8 }, // Stage 6: Weeping Willows, Scholar Trees, Peach Blossoms, Canal Boats & River Egrets
];

function smooth01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export class ZhaozhouBridgeController {
  constructor({ THREE, scene, materials, textures }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.textures = textures;
    this.elapsed = 0;
    this.currentStep = 10.0;

    this.root = new THREE.Group();
    this.root.name = 'zhaozhou-anji-bridge-root';
    scene.add(this.root);

    const built = buildAllZhaozhouStages({ THREE, materials });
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
        stageGroup.position.y = -(1 - p) * 11.5;
      }
    });
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Smoothly advance high-precision dual-layer water normal-map UV offsets (West-to-East Jiao River current)
    if (this.materials) {
      if (this.materials.waterTimeUniform) {
        this.materials.waterTimeUniform.value = t;
      }
      if (this.materials.waterUvOffsetAUniform) {
        const offA = this.materials.waterUvOffsetAUniform.value;
        offA.x = (offA.x - dt * 0.024) % 1.0;
        offA.y = (offA.y + dt * 0.0065) % 1.0;
      }
      if (this.materials.waterUvOffsetBUniform) {
        const offB = this.materials.waterUvOffsetBUniform.value;
        offB.x = (offB.x - dt * 0.015) % 1.0;
        offB.y = (offB.y - dt * 0.0095) % 1.0;
      }
      if (this.materials.waterNormalMap) {
        this.materials.waterNormalMap.offset.x = ((-t * 0.024) % 1.0 + 1.0) % 1.0;
        this.materials.waterNormalMap.offset.y = ((t * 0.0065) % 1.0 + 1.0) % 1.0;
      }
    }

    // 2. Shared zero-sphere botanical breeze sway (weeping willows, ancient scholar trees, cypress, blossoms)
    if (this.animated.botanicalSwayTargets && this.animated.botanicalSwayTargets.length) {
      animateBotanicalSway(this.animated.botanicalSwayTargets, t);
    }

    if (!this.stages[5].visible) return;

    // 3. North-China Canal Boats gently moored at South-East Ferry Pier & gliding beneath the 37.02m arch
    for (const b of this.animated.boats) {
      if (b.moored) {
        b.mesh.position.y = WATER_Y + 0.08 + Math.sin(t * 1.45 + b.phase) * 0.045;
        b.mesh.rotation.z = Math.sin(t * 1.12 + b.phase) * 0.022;
        b.mesh.rotation.x = Math.cos(t * 0.92 + b.phase) * 0.016;
      } else {
        const waveX = Math.sin(t * 0.055 * b.speed + b.phase) * b.rangeX;
        b.mesh.position.x = b.baseX + waveX;
        b.mesh.position.y = WATER_Y + 0.08 + Math.sin(t * 1.38 + b.phase) * 0.045;
        b.mesh.rotation.z = Math.sin(t * 1.05 + b.phase) * 0.02;
        const velSign = Math.cos(t * 0.055 * b.speed + b.phase) >= 0 ? 1 : -1;
        b.mesh.rotation.y = velSign > 0 ? 0 : Math.PI;
      }
    }

    // 4. Soaring White River Egrets wheeling gracefully over Jiao River and Zhaozhou Bridge
    for (const eg of this.animated.birds) {
      const ang = t * eg.speed + eg.phase;
      const nx = eg.centerX + Math.cos(ang) * (eg.orbitR * 1.25);
      const nz = eg.centerZ + Math.sin(ang) * eg.orbitR;
      const ny = eg.altY + Math.sin(t * 0.95 + eg.phase) * 1.4;
      const tx = -Math.sin(ang) * (eg.orbitR * 1.25);
      const tz = Math.cos(ang) * eg.orbitR;
      eg.mesh.position.set(nx, ny, nz);
      eg.mesh.rotation.y = Math.atan2(tx, tz);
      const flap = Math.sin(t * 6.2 + eg.phase * 2.0) * 0.42;
      eg.wingL.rotation.z = flap;
      eg.wingR.rotation.z = -flap;
    }
  }
}
