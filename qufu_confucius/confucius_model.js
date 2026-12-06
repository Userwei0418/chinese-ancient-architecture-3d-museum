/**
 * Qufu Temple of Confucius (`山东曲阜 · 孔庙大成殿与杏坛`)
 * Progressive 7-Stage Assembly Controller & Living Courtyard Animator
 */

import {
  buildStage1Grounds,
  buildStage2Terrace,
  buildStage3DragonColumns,
  buildStage4DachengRoof,
  buildStage5Xingtan,
  buildStage6AxisEnsemble,
  buildStage7LivingSanctuary,
} from './confucius_builders.js';
import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export class ConfuciusController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'qufu_confucius_temple_root';
    this.scene.add(this.root);

    this.swayTargets = [];
    this.lanternNodes = [];
    this.incenseWisps = [];
    this.petals = null;

    // Build all 7 progressive historical & architectural stages
    const st1 = buildStage1Grounds(THREE, materials);
    const st2 = buildStage2Terrace(THREE, materials);
    const st3 = buildStage3DragonColumns(THREE, materials);
    const st4 = buildStage4DachengRoof(THREE, materials);
    const st5Res = buildStage5Xingtan(THREE, materials);
    const st6 = buildStage6AxisEnsemble(THREE, materials);
    const st7Res = buildStage7LivingSanctuary(THREE, materials);

    this.swayTargets.push(...st5Res.swayTargets, ...st7Res.swayTargets);
    this.lanternNodes.push(...st7Res.lanternNodes);
    this.incenseWisps.push(...st7Res.incenseWisps);
    this.petals = st7Res.petals;

    this.stages = [
      { group: st1, start: 0.0, end: 1.0, riseY: 0.0 },
      { group: st2, start: 1.15, end: 2.0, riseY: -1.8 },
      { group: st3, start: 2.15, end: 3.0, riseY: -2.4 },
      { group: st4, start: 3.15, end: 4.0, riseY: 3.2 },
      { group: st5Res.group, start: 4.15, end: 5.0, riseY: -1.8 },
      { group: st6, start: 5.15, end: 6.0, riseY: -2.0 },
      { group: st7Res.group, start: 6.15, end: 7.0, riseY: -1.2 },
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

    // 1. Grounded breeze sway for ancient Qufu cypresses & blossoming Xingtan apricot trees
    animateBotanicalSway(this.swayTargets, t);

    // 2. Gentle ceremonial sway for hanging palace lanterns
    for (let i = 0; i < this.lanternNodes.length; i++) {
      const item = this.lanternNodes[i];
      item.node.rotation.z = Math.sin(t * 1.45 + item.phase) * 0.055;
      item.node.rotation.x = Math.cos(t * 1.12 + item.phase) * 0.035;
    }

    // 3. Rising ceremonial incense smoke wisps above bronze censers
    for (let i = 0; i < this.incenseWisps.length; i++) {
      const w = this.incenseWisps[i];
      const cyc = (t * 0.28 + w.phase * 0.22) % 1.0;
      const y = w.originY + cyc * 4.4;
      const driftX = Math.sin(t * 0.85 + w.phase) * (0.28 + cyc * 0.55);
      const driftZ = Math.cos(t * 0.72 + w.phase) * (0.22 + cyc * 0.42);
      w.mesh.position.set(w.originX + driftX, y, w.originZ + driftZ);
      const sc = 0.45 + Math.sin(cyc * Math.PI) * 1.45;
      w.mesh.scale.setScalar(sc);
    }

    // 4. Gently drifting spring apricot petals swirling around Xingtan Altar
    if (this.petals && this.petals.mesh) {
      const { mesh, items, dummy } = this.petals;
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.y -= dt * p.speed;
        if (p.y < 0.15) {
          p.y = 8.6 + (i % 4) * 0.65;
        }
        const x = p.bx + Math.sin(t * 0.9 + p.phase) * p.swirlR;
        const z = p.bz + Math.cos(t * 0.75 + p.phase) * p.swirlR;
        dummy.position.set(x, p.y, z);
        dummy.rotation.set(
          t * 1.4 + p.phase,
          t * 1.1 + p.phase * 0.7,
          Math.sin(t * 1.8 + p.phase) * 0.8
        );
        dummy.scale.setScalar(0.88 + (i % 3) * 0.16);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
