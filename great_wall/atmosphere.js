/**
 * Great Wall of China — Yanshan Frontier Four-Mood Poetic Sky & Dynamic PMREM Lighting Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴岚 · 燕山晴岚): Crisp northern frontier azure sky, wispy cirrus & cool valley mist
 *   - `dusk`  (残阳 · 残阳烽火): Poetic twilight cerulean-slate vault + gilded apricot-rose `流霞` clouds & beacon warmth
 *   - `night` (月夜 · 月照边关): "秦时明月汉时关" — starry Milky Way sky, silver frontier moon & pass lanterns
 *   - `dawn`  (晓雾 · 边关晓雾): Sea of morning mountain mist over Yanshan ridges & pale golden eastern sunrise
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const GREAT_WALL_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2c547d,
    midCoolHex: 0x7098b4,
    midWarmHex: 0xae94a5,
    horizonCoolHex: 0xcddbe2,
    horizonWarmHex: 0xf4cab0,
    cloudCoverage: 0.52,
    cloudOpacity: 0.64,
    horizonMistHeight: 0.145,
  },
  day: {
    zenithHex: 0x2e68a3,
    midCoolHex: 0x74a8ce,
    midWarmHex: 0x8bb8d6,
    horizonCoolHex: 0xd4e0e8,
    horizonWarmHex: 0xe3e8ea,
    cloudCoverage: 0.44,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.11,
  },
  dusk: {
    zenithHex: 0x1e3960,
    midCoolHex: 0x4a6d8e,
    midWarmHex: 0x916b7e,
    horizonCoolHex: 0xaebec8,
    horizonWarmHex: 0xf1b27e,
    cloudLitHex: 0xffd69e,
    cloudMidHex: 0xe4957c,
    cloudShadowHex: 0x546484,
    cloudCoverage: 0.56,
    cloudOpacity: 0.80,
    horizonMistHeight: 0.125,
  },
  night: {
    zenithHex: 0x060f20,
    midCoolHex: 0x10223e,
    midWarmHex: 0x182e4e,
    horizonCoolHex: 0x1b324e,
    horizonWarmHex: 0x243e5d,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xcfdde2,
    fogDensity: 0.00178,
    sunColor: 0xffe2bf,
    sunIntensity: 2.05,
    sunPos: [162, 46, 88],
    hemiSky: 0xa2c6e2,
    hemiGround: 0x4f4c42,
    hemiIntensity: 0.96,
    rimColor: 0xcde2f2,
    rimIntensity: 0.52,
    exposure: 1.04,
    lanternEmissive: 0.88,
    windowEmissive: 0.30,
    cloudOpacity: 0.32,
  },
  day: {
    fogColor: 0xd2dee6,
    fogDensity: 0.00142,
    sunColor: 0xfff2da,
    sunIntensity: 2.35,
    sunPos: [145, 130, 120],
    hemiSky: 0xa0c8ec,
    hemiGround: 0x5c5344,
    hemiIntensity: 0.98,
    rimColor: 0xbdd8f2,
    rimIntensity: 0.48,
    exposure: 1.04,
    lanternEmissive: 0.35,
    windowEmissive: 0.08,
    cloudOpacity: 0.24,
  },
  dusk: {
    fogColor: 0xb8bfc8,
    fogDensity: 0.00162,
    sunColor: 0xffbe76,
    sunIntensity: 2.52,
    sunPos: [-165, 40, 95],
    hemiSky: 0x7c9ec2,
    hemiGround: 0x443a34,
    hemiIntensity: 0.88,
    rimColor: 0x8db0d8,
    rimIntensity: 0.62,
    exposure: 1.03,
    lanternEmissive: 1.65,
    windowEmissive: 0.55,
    cloudOpacity: 0.24,
  },
  night: {
    fogColor: 0x13243b,
    fogDensity: 0.00185,
    sunColor: 0x9abbe8,
    sunIntensity: 0.94,
    sunPos: [110, 125, -90],
    hemiSky: 0x385684,
    hemiGround: 0x181c24,
    hemiIntensity: 0.60,
    rimColor: 0x7098d2,
    rimIntensity: 0.46,
    exposure: 1.04,
    lanternEmissive: 2.85,
    windowEmissive: 1.15,
    cloudOpacity: 0.14,
  },
};

export function createGreatWallAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  let currentMood = 'day';

  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 8.24,
    paletteOverrides: GREAT_WALL_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff2da, 2.35);
  sunLight.position.set(145, 130, 120);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 480;
    sunLight.shadow.camera.left = -190;
    sunLight.shadow.camera.right = 190;
    sunLight.shadow.camera.top = 140;
    sunLight.shadow.camera.bottom = -140;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xa0c8ec, 0x5c5344, 0.98);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xbdd8f2, 0.48);
  rimLight.position.set(-140, 85, -135);
  scene.add(rimLight);

  const passLight = new THREE.PointLight(0xffa43c, 0, 52, 1.4);
  passLight.position.set(0, 16.2, 7.5);
  scene.add(passLight);

  const barbicanLight = new THREE.PointLight(0xff9e38, 0, 46, 1.45);
  barbicanLight.position.set(0, 15.8, -19.5);
  scene.add(barbicanLight);

  const fog = new THREE.FogExp2(MOOD_PRESETS.day.fogColor, MOOD_PRESETS.day.fogDensity);
  scene.fog = fog;

  function applyMood(moodId) {
    const p = MOOD_PRESETS[moodId] || MOOD_PRESETS.day;
    currentMood = MOOD_PRESETS[moodId] ? moodId : 'day';

    fog.color.setHex(p.fogColor);
    fog.density = p.fogDensity;

    skyRig.applySkyMood({
      moodId: currentMood,
      sunPos: p.sunPos,
      fogHex: p.fogColor,
    });

    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    sunLight.position.set(...p.sunPos);

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimIntensity;

    passLight.intensity =
      currentMood === 'night' ? 24 : currentMood === 'dusk' ? 12 : currentMood === 'dawn' ? 6 : 0;
    barbicanLight.intensity =
      currentMood === 'night' ? 20 : currentMood === 'dusk' ? 10 : currentMood === 'dawn' ? 5 : 0;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.cloudMist) materials.cloudMist.opacity = p.cloudOpacity;
    }

    return currentMood;
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: (m) => applyMood(m),
    cycleMood() {
      const idx = (DEFAULT_MOOD_ORDER.indexOf(currentMood) + 1) % DEFAULT_MOOD_ORDER.length;
      return applyMood(DEFAULT_MOOD_ORDER[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
