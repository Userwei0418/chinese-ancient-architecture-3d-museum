/**
 * Dengfeng Shaolin Temple & Pagoda Forest (`河南登封 · 嵩山少林寺常住院与少林塔林 · 中原流派`)
 * 4-Mood Poetic Songshan Mountain Sky, Cloud-Scattering & Dynamic PMREM Reflection Engine
 * Moods: `day` (中岳晴昼) | `autumn` (古刹金杏) | `dawn` (嵩山晨钟) | `night` (禅院星灯)
 */

import { createPoeticSkyRig } from '../story_and_archive/poetic_atmosphere.js';

export const SHAOLIN_MOODS = ['day', 'autumn', 'dawn', 'night'];

const SHAOLIN_SKY_OVERRIDES = {
  day: {
    zenithHex: 0x255a92,
    midCoolHex: 0x6b9ec8,
    midWarmHex: 0x92b8d4,
    horizonCoolHex: 0xd4e2e0,
    horizonWarmHex: 0xeeebe2,
    cloudCoverage: 0.44,
    cloudOpacity: 0.52,
    horizonMistHeight: 0.13,
  },
  dusk: {
    zenithHex: 0x283e66,
    midCoolHex: 0x64789c,
    midWarmHex: 0xbe8264,
    horizonCoolHex: 0xcec2b8,
    horizonWarmHex: 0xf4b672,
    sunGlowHex: 0xffe0a2,
    sunDiscStrength: 1.15,
    azimuthFocus: 1.85,
    cloudCoverage: 0.50,
    cloudOpacity: 0.72,
    cloudLitHex: 0xffd898,
    cloudMidHex: 0xe2986c,
    cloudShadowHex: 0x596886,
    cirrusStrength: 0.54,
    horizonMistHeight: 0.14,
    starStrength: 0.08,
  },
  dawn: {
    zenithHex: 0x344e70,
    midCoolHex: 0x7694b0,
    midWarmHex: 0xc8a49c,
    horizonCoolHex: 0xd6dedc,
    horizonWarmHex: 0xf6d5b2,
    cloudLitHex: 0xffead0,
    cloudMidHex: 0xdfc6c2,
    cloudShadowHex: 0x7b8ca4,
    cloudCoverage: 0.56,
    cloudOpacity: 0.68,
    horizonMistHeight: 0.18,
  },
  night: {
    zenithHex: 0x071022,
    midCoolHex: 0x112440,
    midWarmHex: 0x1c3050,
    horizonCoolHex: 0x1e3250,
    horizonWarmHex: 0x2c4260,
    sunGlowHex: 0xe4efff,
    sunDiscStrength: 1.0,
    horizonMistHeight: 0.10,
  },
};

const MOOD_PRESETS = {
  day: {
    skySlot: 'day',
    fogColor: 0xd8e3df,
    fogDensity: 0.00142,
    sunColor: 0xfff5e4,
    sunIntensity: 2.48,
    sunPos: [96, 122, 102],
    hemiSky: 0xb6d6ec,
    hemiGround: 0x635b49,
    hemiIntensity: 1.14,
    rimColor: 0xe0ecf4,
    rimIntensity: 0.62,
    exposure: 1.03,
    lanternGlow: 0.34,
    windowGlow: 0.16,
    hallGlow: 6,
  },
  autumn: {
    skySlot: 'dusk',
    fogColor: 0xd8c0a2,
    fogDensity: 0.00174,
    sunColor: 0xffb86a,
    sunIntensity: 2.58,
    sunPos: [-138, 36, 60],
    hemiSky: 0xcca07e,
    hemiGround: 0x584434,
    hemiIntensity: 0.96,
    rimColor: 0xffd092,
    rimIntensity: 0.70,
    exposure: 1.03,
    lanternGlow: 1.65,
    windowGlow: 0.78,
    hallGlow: 22,
  },
  dawn: {
    skySlot: 'dawn',
    fogColor: 0xdad5cc,
    fogDensity: 0.00195,
    sunColor: 0xffdfb6,
    sunIntensity: 2.08,
    sunPos: [132, 42, 44],
    hemiSky: 0xa6c0d8,
    hemiGround: 0x5c5244,
    hemiIntensity: 1.08,
    rimColor: 0xd8e4f0,
    rimIntensity: 0.58,
    exposure: 1.04,
    lanternGlow: 1.05,
    windowGlow: 0.48,
    hallGlow: 14,
  },
  night: {
    skySlot: 'night',
    fogColor: 0x132238,
    fogDensity: 0.00182,
    sunColor: 0xa6c8f2,
    sunIntensity: 0.92,
    sunPos: [-102, 92, 68],
    hemiSky: 0x3b5c88,
    hemiGround: 0x1a1816,
    hemiIntensity: 0.68,
    rimColor: 0xffb35c,
    rimIntensity: 0.64,
    exposure: 1.08,
    lanternGlow: 3.70,
    windowGlow: 2.10,
    hallGlow: 48,
  },
};

export function createShaolinAtmosphere({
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
    cloudSeed: 29.74,
    paletteOverrides: SHAOLIN_SKY_OVERRIDES,
  });

  const sun = new THREE.DirectionalLight(MOOD_PRESETS.day.sunColor, MOOD_PRESETS.day.sunIntensity);
  sun.position.set(...MOOD_PRESETS.day.sunPos);
  sun.castShadow = !isSoftwareGl;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 380;
    const d = 96;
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
  rim.position.set(-96, 68, -96);
  scene.add(rim);

  // Warm non-shadowing accent uplights for Shanmen, Daxiong Hall & Pagoda Forest
  const shanmenLight = new THREE.PointLight(0xffac52, 6, 36, 1.32);
  shanmenLight.position.set(0, 6.2, 34.0);
  scene.add(shanmenLight);

  const daxiongLight = new THREE.PointLight(0xffb458, 6, 48, 1.30);
  daxiongLight.position.set(0, 8.8, -14.0);
  scene.add(daxiongLight);

  const pagodaForestLight = new THREE.PointLight(0xffaa4e, 6, 48, 1.32);
  pagodaForestLight.position.set(-36.0, 8.5, 29.0);
  scene.add(pagodaForestLight);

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

    shanmenLight.intensity = p.hallGlow * 0.85;
    daxiongLight.intensity = p.hallGlow * 1.15;
    pagodaForestLight.intensity = p.hallGlow * 0.82;

    if (renderer) renderer.toneMappingExposure = p.exposure;
    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternGlow;
      if (materials.latticeDoor) materials.latticeDoor.emissiveIntensity = p.windowGlow;
    }
    return currentMood;
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: applyMood,
    cycleMood() {
      const idx = (SHAOLIN_MOODS.indexOf(currentMood) + 1) % SHAOLIN_MOODS.length;
      return applyMood(SHAOLIN_MOODS[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
