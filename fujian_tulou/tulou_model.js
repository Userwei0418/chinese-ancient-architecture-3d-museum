/**
 * Fujian Tulou — Yongding Chengqilou & Shizelou Scene Controller
 * (福建土楼 · 永定承启楼与方圆聚落分阶段营造与动态水车香火控制器)
 *
 * Manages:
 *   - Smooth 8-stage construction progression (`setStep(1.0 .. 10.0)`)
 *   - Continuous frame-rate-independent animations (`update(dt)`):
 *       1. Rotating bamboo-wood stream waterwheel (`金丰溪古法筒车`)
 *       2. Gently swaying Hakka red corridor lanterns (`走马廊大红灯笼`)
 *       3. Rising ancestral hall bronze-censer incense wisps (`世泽堂袅袅香烟`)
 *       4. Drifting Minxi mountain mist & flowing stream water UVs (`闽西山岚与溪波`)
 */

import {
  buildMinxiLandscape,
  buildChengqilouOuterWall,
  buildChengqilouVerandas,
  buildChengqilouMainRoof,
  buildInnerConcentricRings,
  buildAncestralHallAndCourt,
  buildClusterVillageAndWaterworks,
  buildFinaleAtmosphere,
} from './tulou_builders.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export class FujianTulouController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.elapsed = 0;
    this.currentStep = 10.0;

    this.animatedRefs = {
      waterwheels: [],
      lanterns: [],
      incenseWisps: [],
      mistClouds: [],
    };

    this.root = new THREE.Group();
    this.root.name = 'fujianTulouRoot';
    scene.add(this.root);

    // Stage 1: Minxi Tea-Terrace Valley, Jinfeng Stream, Banyan & Bamboo Groves
    this.landscapeGroup = buildMinxiLandscape(THREE, materials);

    // Stage 2: Cobblestone Apron, River-Boulder Plinth, 4F Battered Rammed-Earth Wall & Bluestone Gate
    this.outerWallGroup = buildChengqilouOuterWall(THREE, materials);

    // Stage 3: 4-Tier Chuandou Fir Verandas, 72 Compartments, Wooden Stairs & Hanging Lanterns
    this.verandaGroup = buildChengqilouVerandas(THREE, materials, this.animatedRefs);

    // Stage 4: Sweeping Double-Pitched Annular Grey-Tile Main Roof & Cantilever Rafters
    this.mainRoofGroup = buildChengqilouMainRoof(THREE, materials);

    // Stage 5: Concentric Ring 2 (2-Story) & Ring 3 (1-Story) + Cobblestone Skywell Alleys
    this.innerRingsGroup = buildInnerConcentricRings(THREE, materials);

    // Stage 6: Central Bagua Pebble Courtyard, Swallowtail Ancestral Hall (`世泽堂`) & Sun-Moon Twin Wells
    this.ancestralGroup = buildAncestralHallAndCourt(THREE, materials, this.animatedRefs);

    // Stage 7: Companion Square Tulou (`世泽方楼`), Single-Arch Stone Bridge & Bamboo Stream Waterwheel
    this.clusterGroup = buildClusterVillageAndWaterworks(THREE, materials, this.animatedRefs);

    // Stage 8: Hakka `晒秋` Harvest Trays, Ceremonial Gate Lanterns & Drifting Minxi Mist
    this.finaleGroup = buildFinaleAtmosphere(THREE, materials, this.animatedRefs);

    this.root.add(
      this.landscapeGroup,
      this.outerWallGroup,
      this.verandaGroup,
      this.mainRoofGroup,
      this.innerRingsGroup,
      this.ancestralGroup,
      this.clusterGroup,
      this.finaleGroup
    );

    this.stageSpecs = [
      { group: this.outerWallGroup, start: 1.15, end: 2.0, baseY: 8.0, drop: 4.5 },
      { group: this.verandaGroup, start: 2.15, end: 3.0, baseY: 8.0, drop: 4.2 },
      { group: this.mainRoofGroup, start: 3.15, end: 4.0, baseY: 8.0, drop: -4.8 },
      { group: this.innerRingsGroup, start: 4.15, end: 5.0, baseY: 8.0, drop: 3.6 },
      { group: this.ancestralGroup, start: 5.15, end: 6.0, baseY: 8.0, drop: 3.2 },
      { group: this.clusterGroup, start: 6.15, end: 7.0, baseY: 0.0, drop: 4.8 },
      { group: this.finaleGroup, start: 7.15, end: 8.2, baseY: 0.0, drop: 2.4 },
    ];

    this.setStep(10.0);
  }

  setStep(step) {
    this.currentStep = step;
    this.landscapeGroup.visible = true;

    for (const st of this.stageSpecs) {
      const raw = (step - st.start) / Math.max(0.01, st.end - st.start);
      if (raw <= 0.001) {
        st.group.visible = false;
      } else {
        st.group.visible = true;
        const p = easeOutCubic(raw);
        st.group.position.y = st.baseY - (1 - p) * st.drop;
        const sc = 0.96 + 0.04 * p;
        st.group.scale.set(sc, Math.max(0.2, p), sc);
      }
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // 1. Flowing Jinfeng Stream ripples
    if (this.materials.streamWater?.map) {
      this.materials.streamWater.map.offset.x = -(t * 0.065) % 1;
    }

    // 2. Rotating Bamboo-Wood Stream Waterwheel (`古法竹木筒车`)
    for (const rotor of this.animatedRefs.waterwheels) {
      rotor.rotation.z = -t * 0.42;
    }

    // 3. Gently swaying Hakka red corridor lanterns
    for (const lantern of this.animatedRefs.lanterns) {
      const ph = lantern.userData.phase || 0;
      lantern.rotation.z = Math.sin(t * 1.45 + ph) * 0.045;
      lantern.rotation.x = Math.cos(t * 1.15 + ph * 0.7) * 0.032;
    }

    // 4. Rising & curling Ancestral Hall bronze-censer incense wisps (`袅袅香火`)
    const nWisps = this.animatedRefs.incenseWisps.length;
    if (nWisps > 0) {
      for (const wisp of this.animatedRefs.incenseWisps) {
        const idx = wisp.userData.idx || 0;
        const cycle = ((t * 0.34 + idx / nWisps) % 1.0);
        wisp.position.y = 1.12 + cycle * 2.55;
        wisp.position.x = Math.sin(t * 1.6 + idx * 1.4) * (0.06 + cycle * 0.22);
        wisp.position.z = Math.cos(t * 1.3 + idx * 1.1) * (0.05 + cycle * 0.16);
        const s = 0.42 + cycle * 0.95;
        wisp.scale.set(s, s, s);
        wisp.rotation.y = t * 0.4 + idx;
      }
    }

    // 5. Drifting Minxi mountain mist ribbons
    for (const cloud of this.animatedRefs.mistClouds) {
      const ph = cloud.userData.phase || 0;
      cloud.position.x = cloud.userData.baseX + Math.sin(t * 0.09 + ph) * 8.5;
      cloud.position.y = cloud.userData.baseY + Math.cos(t * 0.12 + ph) * 1.1;
    }
  }
}
