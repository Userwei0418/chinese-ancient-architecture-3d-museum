/**
 * Dunhuang Mogao Caves — Four-Mood Poetic Silk Road Sky, Cloud-Scattering & Dynamic PMREM Rig
 * (`敦煌莫高窟 · 九层楼与千佛洞窟` 四时丝路大漠佛光与长河落日照明系统)
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴空 · 大漠晴空): Deep Dunhuang cobalt-azure sky, golden Mingsha sand horizon & crisp cliff sunlight
 *   - `dusk`  (落日 · 长河落日): Clear desert indigo-cerulean twilight + gilded `流霞` clouds & amber-gold sunset on Cave 96
 *   - `night` (星夜 · 敦煌星夜): Crystal Silk Road Milky Way starfield with warm sanctuary light from the Colossal Maitreya chamber
 *   - `dawn`  (佛光 · 三危佛光): Luminous eastern Sanwei sunrise raking golden morning rays directly into the east-facing cliff & eaves
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const MOGAO_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x265080,
    midCoolHex: 0x6b98be,
    midWarmHex: 0xb8969e,
    horizonCoolHex: 0xdad8d0,
    horizonWarmHex: 0xf7caa2,
    sunGlowHex: 0xffe8c2,
    cloudCoverage: 0.40,
    cloudOpacity: 0.52,
    cirrusStrength: 0.44,
    horizonMistHeight: 0.115,
    groundBounceHex: 0x6e5940,
  },
  day: {
    zenithHex: 0x225c9c,
    midCoolHex: 0x639ec9,
    midWarmHex: 0x82b0cf,
    horizonCoolHex: 0xdfd8c8,
    horizonWarmHex: 0xede2cf,
    cloudCoverage: 0.36,
    cloudOpacity: 0.42,
    cirrusStrength: 0.42,
    horizonMistHeight: 0.095,
    groundBounceHex: 0x7a6346,
  },
  dusk: {
    zenithHex: 0x1b355c,
    midCoolHex: 0x45698c,
    midWarmHex: 0x966c7c,
    horizonCoolHex: 0xb6bec0,
    horizonWarmHex: 0xf2b078,
    sunGlowHex: 0xffdda6,
    cloudLitHex: 0xffd69c,
    cloudMidHex: 0xe69578,
    cloudShadowHex: 0x536082,
    cloudCoverage: 0.50,
    cloudOpacity: 0.74,
    cirrusStrength: 0.62,
    horizonMistHeight: 0.105,
    starStrength: 0.22,
    groundBounceHex: 0x584638,
  },
  night: {
    zenithHex: 0x050d1e,
    midCoolHex: 0x0e203b,
    midWarmHex: 0x152b4b,
    horizonCoolHex: 0x1a304c,
    horizonWarmHex: 0x233b59,
    starStrength: 1.0,
    milkyWayStrength: 0.42,
    cloudCoverage: 0.26,
    cloudOpacity: 0.20,
    groundBounceHex: 0x1e1914,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xded6ca,
    fogDensity: 0.00148,
    sunColor: 0xffe4be,
    sunIntensity: 2.15,
    sunPos: [138, 44, 48], // Low eastern Sanwei sunrise (`三危朝曦`) directly illuminating the east-facing grotto cliff!
    hemiSky: 0xa6cce6,
    hemiGround: 0x6e563c,
    hemiIntensity: 1.00,
    rimColor: 0xffe6c4,
    rimIntensity: 0.54,
    exposure: 1.04,
    lanternEmissive: 0.82,
    windowEmissive: 0.34,
    hazeOpacity: 0.16,
    waterColor: 0x2e6462,
    buddhaChamberLight: 22,
  },
  day: {
    fogColor: 0xe2dacb,
    fogDensity: 0.00132,
    sunColor: 0xfff5de,
    sunIntensity: 2.34,
    sunPos: [132, 96, 56],
    hemiSky: 0xa4ccf0,
    hemiGround: 0x7d6242,
    hemiIntensity: 1.02,
    rimColor: 0xffe4bc,
    rimIntensity: 0.54,
    exposure: 1.05,
    lanternEmissive: 0.35,
    windowEmissive: 0.14,
    hazeOpacity: 0.13,
    waterColor: 0x2b6662,
    buddhaChamberLight: 18,
  },
  dusk: {
    fogColor: 0xc2c0bf,
    fogDensity: 0.00148,
    sunColor: 0xffbe74,
    sunIntensity: 2.44,
    sunPos: [122, 36, -78],
    hemiSky: 0x7c9ec2,
    hemiGround: 0x523e2e,
    hemiIntensity: 0.88,
    rimColor: 0x94b4d8,
    rimIntensity: 0.62,
    exposure: 1.03,
    lanternEmissive: 1.80,
    windowEmissive: 0.78,
    hazeOpacity: 0.15,
    waterColor: 0x2c5462,
    buddhaChamberLight: 28,
  },
  night: {
    fogColor: 0x102036,
    fogDensity: 0.00162,
    sunColor: 0x9abbe8,
    sunIntensity: 0.90,
    sunPos: [96, 114, 62],
    hemiSky: 0x385886,
    hemiGround: 0x1d1914,
    hemiIntensity: 0.58,
    rimColor: 0x759cd4,
    rimIntensity: 0.46,
    exposure: 1.04,
    lanternEmissive: 3.25,
    windowEmissive: 1.50,
    hazeOpacity: 0.08,
    waterColor: 0x15303c,
    buddhaChamberLight: 42,
  },
};

export function createMogaoCavesAtmosphere({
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
    cloudSeed: 11.68,
    paletteOverrides: MOGAO_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff5de, 2.34);
  sunLight.position.set(132, 96, 56);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 380;
    sunLight.shadow.camera.left = -86;
    sunLight.shadow.camera.right = 86;
    sunLight.shadow.camera.top = 82;
    sunLight.shadow.camera.bottom = -82;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xa4ccf0, 0x7d6242, 1.02);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xffe4bc, 0.54);
  rimLight.position.set(-120, 88, -86);
  scene.add(rimLight);

  const buddhaHeadGlow = new THREE.PointLight(0xffbe66, 18, 36, 1.3);
  buddhaHeadGlow.position.set(-9.8, 28.8, 0);
  scene.add(buddhaHeadGlow);

  const buddhaBaseGlow = new THREE.PointLight(0xffaa4c, 13, 32, 1.35);
  buddhaBaseGlow.position.set(-9.2, 8.2, 0);
  scene.add(buddhaBaseGlow);

  const libraryGlow = new THREE.PointLight(0xff9d42, 0, 28, 1.4);
  libraryGlow.position.set(-4.5, 4.8, 30.0);
  scene.add(libraryGlow);

  const paifangGlow = new THREE.PointLight(0xffa44c, 0, 32, 1.4);
  paifangGlow.position.set(42.5, 6.2, 0);
  scene.add(paifangGlow);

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

    buddhaHeadGlow.intensity = p.buddhaChamberLight;
    buddhaBaseGlow.intensity = p.buddhaChamberLight * 0.72;
    libraryGlow.intensity =
      currentMood === 'night' ? 24 : currentMood === 'dusk' ? 11 : currentMood === 'dawn' ? 7 : 5;
    paifangGlow.intensity =
      currentMood === 'night' ? 28 : currentMood === 'dusk' ? 12 : currentMood === 'dawn' ? 6 : 0;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.desertHaze) materials.desertHaze.opacity = p.hazeOpacity;
      if (materials.oasisWater) materials.oasisWater.color.setHex(p.waterColor);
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
