/**
 * Shenyang Imperial Palace (`辽宁沈阳 · 沈阳故宫大政殿与十王亭 · 关东流派`)
 * 4-Mood Poetic Shengjing Sky, Cloud-Scattering, Dynamic PMREM Reflection & Snowfall Rig
 * Moods: `day` (盛京晴昼) | `autumn` (关东金秋) | `snow` (盛京瑞雪) | `night` (皇城华灯)
 */

import { createPoeticSkyRig } from '../story_and_archive/poetic_atmosphere.js';

export const SHENYANG_MOODS = ['day', 'autumn', 'snow', 'night'];

const SHENYANG_SKY_OVERRIDES = {
  // Mapped to `day` (盛京晴昼)
  day: {
    zenithHex: 0x265e9e,
    midCoolHex: 0x6ba2cf,
    midWarmHex: 0x92bddb,
    horizonCoolHex: 0xd4e2ec,
    horizonWarmHex: 0xedf0ea,
    cloudCoverage: 0.42,
    cloudOpacity: 0.50,
    horizonMistHeight: 0.11,
  },
  // Mapped to `dusk` slot for `autumn` (关东金秋)
  dusk: {
    zenithHex: 0x2b416b,
    midCoolHex: 0x6b7ea0,
    midWarmHex: 0xc28568,
    horizonCoolHex: 0xd1c7be,
    horizonWarmHex: 0xf6bc7c,
    sunGlowHex: 0xffe2a8,
    sunDiscStrength: 1.15,
    azimuthFocus: 1.85,
    cloudCoverage: 0.48,
    cloudOpacity: 0.70,
    cloudLitHex: 0xffdca0,
    cloudMidHex: 0xe49d72,
    cloudShadowHex: 0x5d6b88,
    cirrusStrength: 0.52,
    horizonMistHeight: 0.13,
    starStrength: 0.08,
  },
  // Mapped to `dawn` slot for `snow` (盛京瑞雪)
  dawn: {
    zenithHex: 0x5c7288,
    midCoolHex: 0x8ea3b5,
    midWarmHex: 0xaab9c6,
    horizonCoolHex: 0xcfdbe4,
    horizonWarmHex: 0xe3ebf2,
    cloudLitHex: 0xf4f8fc,
    cloudMidHex: 0xcfdbe6,
    cloudShadowHex: 0x7c90a4,
    cloudCoverage: 0.78,
    cloudOpacity: 0.85,
    horizonMistHeight: 0.22,
  },
  // Mapped to `night` (皇城华灯)
  night: {
    zenithHex: 0x071022,
    midCoolHex: 0x112442,
    midWarmHex: 0x1c3254,
    horizonCoolHex: 0x1e3454,
    horizonWarmHex: 0x2e4466,
    sunGlowHex: 0xe4efff,
    sunDiscStrength: 1.0,
    horizonMistHeight: 0.10,
  },
};

const MOOD_PRESETS = {
  day: {
    skySlot: 'day',
    fogColor: 0xd6e3ec,
    fogDensity: 0.00148,
    sunColor: 0xfff5e2,
    sunIntensity: 2.48,
    sunPos: [92, 118, 96],
    hemiSky: 0xb6d6f0,
    hemiGround: 0x6b5f4f,
    hemiIntensity: 1.14,
    rimColor: 0xdeecf6,
    rimIntensity: 0.62,
    exposure: 1.04,
    lanternGlow: 0.32,
    windowGlow: 0.18,
    snowOpacity: 0.0,
    pavingTint: 0xffffff,
    hallGlow: 6,
  },
  autumn: {
    skySlot: 'dusk',
    fogColor: 0xd9c2a6,
    fogDensity: 0.00178,
    sunColor: 0xffbc70,
    sunIntensity: 2.55,
    sunPos: [-136, 38, 62],
    hemiSky: 0xcda482,
    hemiGround: 0x594536,
    hemiIntensity: 0.96,
    rimColor: 0xffd296,
    rimIntensity: 0.70,
    exposure: 1.03,
    lanternGlow: 1.45,
    windowGlow: 0.68,
    snowOpacity: 0.0,
    pavingTint: 0xfff5e8,
    hallGlow: 20,
  },
  snow: {
    skySlot: 'dawn',
    fogColor: 0xd6e0e8,
    fogDensity: 0.00245,
    sunColor: 0xf2f7fc,
    sunIntensity: 1.82,
    sunPos: [64, 72, 86],
    hemiSky: 0xc8d8e8,
    hemiGround: 0x8f98a2,
    hemiIntensity: 1.24,
    rimColor: 0xd4e4f4,
    rimIntensity: 0.58,
    exposure: 1.07,
    lanternGlow: 1.35,
    windowGlow: 0.72,
    snowOpacity: 0.86,
    pavingTint: 0xeef5fc,
    hallGlow: 18,
  },
  night: {
    skySlot: 'night',
    fogColor: 0x132238,
    fogDensity: 0.00188,
    sunColor: 0xa6c8f2,
    sunIntensity: 0.92,
    sunPos: [-96, 88, 64],
    hemiSky: 0x3b5c88,
    hemiGround: 0x1b1918,
    hemiIntensity: 0.68,
    rimColor: 0xffb35c,
    rimIntensity: 0.66,
    exposure: 1.08,
    lanternGlow: 3.65,
    windowGlow: 2.05,
    snowOpacity: 0.0,
    pavingTint: 0xd8e2ee,
    hallGlow: 48,
  },
};

export function createShenyangAtmosphere({
  THREE,
  scene,
  renderer,
  materials,
  isSoftwareGl = false,
}) {
  let currentMood = 'day';

  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 21.48,
    paletteOverrides: SHENYANG_SKY_OVERRIDES,
  });

  // 3-Point Studio Palace Lighting Rig (1 shadow caster for crisp WebGL performance)
  const sun = new THREE.DirectionalLight(MOOD_PRESETS.day.sunColor, MOOD_PRESETS.day.sunIntensity);
  sun.position.set(...MOOD_PRESETS.day.sunPos);
  sun.castShadow = !isSoftwareGl;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 360;
    const d = 88;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.028;
  }
  scene.add(sun);

  const hemi = new THREE.HemisphereLight(
    MOOD_PRESETS.day.hemiSky,
    MOOD_PRESETS.day.hemiGround,
    MOOD_PRESETS.day.hemiIntensity
  );
  scene.add(hemi);

  const rim = new THREE.DirectionalLight(MOOD_PRESETS.day.rimColor, MOOD_PRESETS.day.rimIntensity);
  rim.position.set(-90, 62, -92);
  scene.add(rim);

  // Warm non-shadowing accent uplights for Dazheng Hall throne, twin dragon columns & Phoenix Tower
  const throneLight = new THREE.PointLight(0xffb452, 6, 36, 1.32);
  throneLight.position.set(0, 6.2, -11.6);
  scene.add(throneLight);

  const dragonColumnLight = new THREE.PointLight(0xffa84c, 6, 38, 1.32);
  dragonColumnLight.position.set(0, 5.4, -0.5);
  scene.add(dragonColumnLight);

  const phoenixLight = new THREE.PointLight(0xffa64a, 6, 48, 1.32);
  phoenixLight.position.set(-16.0, 17.5, -31.5);
  scene.add(phoenixLight);

  const fog = new THREE.FogExp2(MOOD_PRESETS.day.fogColor, MOOD_PRESETS.day.fogDensity);
  scene.fog = fog;

  function applyMood(moodName) {
    const key = MOOD_PRESETS[moodName] ? moodName : 'day';
    const p = MOOD_PRESETS[key];
    currentMood = key;

    fog.color.setHex(p.fogColor);
    fog.density = p.fogDensity;

    skyRig.applySkyMood({
      moodId: p.skySlot,
      sunPos: p.sunPos,
      fogHex: p.fogColor,
    });

    sun.color.setHex(p.sunColor);
    sun.intensity = p.sunIntensity;
    sun.position.set(...p.sunPos);

    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;

    rim.color.setHex(p.rimColor);
    rim.intensity = p.rimIntensity;

    throneLight.intensity = p.hallGlow * 1.15;
    dragonColumnLight.intensity = p.hallGlow * 0.92;
    phoenixLight.intensity = p.hallGlow * 0.85;

    if (renderer) renderer.toneMappingExposure = p.exposure;
    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternGlow;
      if (materials.latticeDoor) materials.latticeDoor.emissiveIntensity = p.windowGlow;
      if (materials.snowFlake) materials.snowFlake.opacity = p.snowOpacity;
      if (materials.courtyardPaving) materials.courtyardPaving.color.setHex(p.pavingTint);
    }
    return currentMood;
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: applyMood,
    cycleMood() {
      const idx = (SHENYANG_MOODS.indexOf(currentMood) + 1) % SHENYANG_MOODS.length;
      return applyMood(SHENYANG_MOODS[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
