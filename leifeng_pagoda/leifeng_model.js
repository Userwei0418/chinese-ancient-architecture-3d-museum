/**
 * Hangzhou Leifeng Pagoda & West Lake Sunset (`浙江杭州 · 雷峰塔与西湖夕照`)
 * Progressive 7-Stage Assembly Controller & Living West Lake Scene Animator
 */

import {
  buildStage1WestLakeTerrain,
  buildStage2SongRuinsPodium,
  buildStage3GroundVeranda,
  buildStage4TowerStories,
  buildStage5CrownAndSpire,
  buildStage6WestLakeEnsemble,
  buildStage7LivingWestLake,
} from './leifeng_builders.js';
import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export class LeifengController {
  constructor({ THREE, scene, materials, waterBump = null }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.waterBump = waterBump;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'hangzhou_leifeng_pagoda_root';
    this.scene.add(this.root);

    this.windBells = [];
    this.swayTargets = [];
    this.lanternNodes = [];
    this.incenseWisps = [];
    this.boats = [];
    this.birds = [];

    // Build all 7 progressive historical & architectural stages
    const st1 = buildStage1WestLakeTerrain(THREE, materials);
    const st2 = buildStage2SongRuinsPodium(THREE, materials);
    const st3Res = buildStage3GroundVeranda(THREE, materials);
    const st4Res = buildStage4TowerStories(THREE, materials);
    const st5Res = buildStage5CrownAndSpire(THREE, materials);
    const st6Res = buildStage6WestLakeEnsemble(THREE, materials);
    const st7Res = buildStage7LivingWestLake(THREE, materials);

    this.windBells.push(
      ...st3Res.windBells,
      ...st4Res.windBells,
      ...st5Res.windBells,
      ...st6Res.windBells
    );
    this.swayTargets.push(...st7Res.swayTargets);
    this.lanternNodes.push(...st7Res.lanternNodes);
    this.incenseWisps.push(...st7Res.incenseWisps);
    this.boats.push(...st7Res.boats);
    this.birds.push(...st7Res.birds);

    this.stages = [
      { group: st1, start: 0.0, end: 1.0, riseY: 0.0 },
      { group: st2, start: 1.15, end: 2.0, riseY: -2.2 },
      { group: st3Res.group, start: 2.15, end: 3.0, riseY: -2.4 },
      { group: st4Res.group, start: 3.15, end: 4.0, riseY: -3.6 },
      { group: st5Res.group, start: 4.15, end: 5.0, riseY: 3.8 },
      { group: st6Res.group, start: 5.15, end: 6.0, riseY: -2.0 },
      { group: st7Res.group, start: 6.15, end: 7.0, riseY: -1.4 },
    ];

    for (const s of this.stages) {
      this.root.add(s.group);
    }

    this.setStep(10.0);
  }

  setStep(stepVal) {
    for (const s of this.stages) {
      if (s.start <= 0.01) {
        s.group.visible = true;
        s.group.position.y = 0;
        s.group.scale.set(1, 1, 1);
        continue;
      }
      const p = smoothstep(s.start, s.end, stepVal);
      s.group.visible = p > 0.004;
      if (!s.group.visible) continue;
      s.group.position.y = s.riseY * (1 - p);
      const sy = 0.02 + 0.98 * p;
      s.group.scale.set(1, sy, 1);
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Subtle animated West Lake water surface ripple drift (`西湖烟波微澜`)
    if (this.waterBump) {
      this.waterBump.offset.x = (t * 0.014) % 1;
      this.waterBump.offset.y = (t * 0.009) % 1;
    }

    // 2. Grounded lakeside breeze sway for weeping willows, peach blossoms, camphor, cypress & bamboo
    animateBotanicalSway(this.swayTargets, t);

    // 3. Gentle chime sway for bronze corner wind-bells (`铜风铎微荡`)
    for (let i = 0; i < this.windBells.length; i++) {
      const b = this.windBells[i];
      b.node.rotation.z = Math.sin(t * 2.15 + b.phase) * 0.095;
      b.node.rotation.x = Math.cos(t * 1.65 + b.phase) * 0.062;
    }

    // 4. Gentle sway for silk palace lanterns
    for (let i = 0; i < this.lanternNodes.length; i++) {
      const item = this.lanternNodes[i];
      item.node.rotation.z = Math.sin(t * 1.48 + item.phase) * 0.055;
      item.node.rotation.x = Math.cos(t * 1.15 + item.phase) * 0.036;
    }

    // 5. Rising soft feathered incense smoke above the bronze tripod censer
    for (let i = 0; i < this.incenseWisps.length; i++) {
      const w = this.incenseWisps[i];
      const cyc = (t * 0.26 + w.phase * 0.22) % 1.0;
      const y = w.originY + cyc * 4.6;
      const driftX = Math.sin(t * 0.82 + w.phase) * (0.28 + cyc * 0.58);
      const driftZ = Math.cos(t * 0.70 + w.phase) * (0.22 + cyc * 0.45);
      w.mesh.position.set(w.originX + driftX, y, w.originZ + driftZ);
      const sc = 0.45 + Math.sin(cyc * Math.PI) * 1.45;
      w.mesh.scale.setScalar(sc);
    }

    // 6. Gliding West Lake wooden pleasure boats (`画舫泛舟`) with gentle wave bob & heading
    for (let i = 0; i < this.boats.length; i++) {
      const b = this.boats[i];
      const ang = t * b.speed + b.phase;
      const nx = b.cx + Math.cos(ang) * b.rx;
      const nz = b.cz + Math.sin(ang) * b.rz;
      const dx = -Math.sin(ang) * b.rx * b.speed;
      const dz = Math.cos(ang) * b.rz * b.speed;
      b.node.position.set(nx, 0.04 + Math.sin(t * 1.6 + b.phase) * 0.055, nz);
      b.node.rotation.y = Math.atan2(-dx, -dz);
      b.node.rotation.z = Math.sin(t * 1.35 + b.phase) * 0.028;
    }

    // 7. Evening flock of returning birds circling around the gilded spire (`夕照归鸟`)
    for (let i = 0; i < this.birds.length; i++) {
      const bd = this.birds[i];
      const ang = t * bd.speed + bd.phase;
      const bx = Math.cos(ang) * bd.radius;
      const bz = Math.sin(ang) * bd.radius;
      const by = bd.height + Math.sin(t * 0.85 + bd.phase * 2) * 1.4;
      bd.node.position.set(bx, by, bz);
      bd.node.rotation.y = -ang;
      const flap = Math.sin(t * 6.8 + bd.phase * 3.1) * 0.52;
      bd.leftWing.rotation.z = flap;
      bd.rightWing.rotation.z = -flap;
    }
  }
}
