/**
 * Shenyang Imperial Palace (`辽宁沈阳 · 沈阳故宫大政殿与十王亭 · 关东流派`)
 * Progressive 7-Stage Assembly Controller & Living Shengjing Courtyard Animator
 */

import {
  buildStage1Grounds,
  buildStage2OctagonalTerrace,
  buildStage3DazhengBody,
  buildStage4DazhengRoof,
  buildStage5TenPrinces,
  buildStage6PhoenixAndArchways,
  buildStage7LivingShengjing,
} from './shenyang_builders.js';
import { animateBotanicalSway } from '../shared_assets/botanical_kit.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export class ShenyangPalaceController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.elapsed = 0;

    this.root = new THREE.Group();
    this.root.name = 'shenyang_imperial_palace_root';
    this.scene.add(this.root);

    this.swayTargets = [];
    this.lanternNodes = [];
    this.incenseWisps = [];
    this.flagEntries = [];
    this.snowParticles = null;

    // Build all 7 progressive historical & architectural stages
    const st1 = buildStage1Grounds(THREE, materials);
    const st2 = buildStage2OctagonalTerrace(THREE, materials);
    const st3 = buildStage3DazhengBody(THREE, materials);
    const st4 = buildStage4DazhengRoof(THREE, materials);
    const st5Res = buildStage5TenPrinces(THREE, materials);
    const st6 = buildStage6PhoenixAndArchways(THREE, materials);
    const st7Res = buildStage7LivingShengjing(THREE, materials);

    this.flagEntries.push(...st5Res.flagEntries);
    this.swayTargets.push(...st7Res.swayTargets);
    this.lanternNodes.push(...st7Res.lanternNodes);
    this.incenseWisps.push(...st7Res.incenseWisps);
    this.snowParticles = st7Res.snowParticles;

    this.stages = [
      { group: st1, start: 0.0, end: 1.0, riseY: 0.0 },
      { group: st2, start: 1.15, end: 2.0, riseY: -1.8 },
      { group: st3, start: 2.15, end: 3.0, riseY: -2.6 },
      { group: st4, start: 3.15, end: 4.0, riseY: 3.4 },
      { group: st5Res.group, start: 4.15, end: 5.0, riseY: -2.0 },
      { group: st6, start: 5.15, end: 6.0, riseY: -2.4 },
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

    // 1. Dynamic cloth wave animation for all 8 Manchu Eight-Banner silk flags (`八旗旌旗猎猎`)
    for (let f = 0; f < this.flagEntries.length; f++) {
      const entry = this.flagEntries[f];
      const posAttr = entry.mesh.geometry.attributes.position;
      const w = Math.max(0.1, entry.flagW);
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const frac = Math.max(0, Math.min(1, x / w));
        const wave =
          Math.sin(t * 3.6 - frac * 4.4 + entry.phase) * 0.24 * frac +
          Math.sin(t * 6.2 - frac * 7.8 + y * 1.4 + entry.phase) * 0.07 * frac * frac;
        posAttr.setZ(i, wave);
      }
      posAttr.needsUpdate = true;
    }

    // 2. Grounded organic breeze sway for ancient Manchurian cypresses & apricot trees
    animateBotanicalSway(this.swayTargets, t);

    // 3. Gentle wind sway for hanging imperial palace lanterns
    for (let i = 0; i < this.lanternNodes.length; i++) {
      const item = this.lanternNodes[i];
      item.node.rotation.z = Math.sin(t * 1.55 + item.phase) * 0.06;
      item.node.rotation.x = Math.cos(t * 1.18 + item.phase) * 0.038;
    }

    // 4. Rising ceremonial incense wisps above courtyard bronze censers
    for (let i = 0; i < this.incenseWisps.length; i++) {
      const w = this.incenseWisps[i];
      const cyc = (t * 0.28 + w.phase * 0.22) % 1.0;
      const y = w.originY + cyc * 4.2;
      const driftX = Math.sin(t * 0.85 + w.phase) * (0.28 + cyc * 0.55);
      const driftZ = Math.cos(t * 0.72 + w.phase) * (0.22 + cyc * 0.42);
      w.mesh.position.set(w.originX + driftX, y, w.originZ + driftZ);
      const sc = 0.42 + Math.sin(cyc * Math.PI) * 1.42;
      w.mesh.scale.setScalar(sc);
    }

    // 5. Gently falling Shengjing Snowflakes (`盛京瑞雪`) when snow mood is active
    if (
      this.snowParticles &&
      this.snowParticles.mesh &&
      this.materials.snowFlake &&
      this.materials.snowFlake.opacity > 0.01
    ) {
      this.snowParticles.mesh.visible = true;
      const { mesh, items, dummy } = this.snowParticles;
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.y -= dt * p.speed;
        if (p.y < 0.2) {
          p.y = 33.0 + (i % 5) * 1.4;
        }
        const x = p.bx + Math.sin(t * 0.75 + p.phase) * p.swirlR;
        const z = p.bz + Math.cos(t * 0.62 + p.phase) * p.swirlR;
        dummy.position.set(x, p.y, z);
        dummy.rotation.set(t * 0.9 + p.phase, t * 0.8, Math.sin(t + p.phase) * 0.6);
        dummy.scale.setScalar(0.85 + (i % 3) * 0.22);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    } else if (this.snowParticles && this.snowParticles.mesh) {
      this.snowParticles.mesh.visible = false;
    }
  }
}
