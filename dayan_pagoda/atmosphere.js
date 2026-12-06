/**
 * Xi'an Giant Wild Goose Pagoda (`陕西西安 · 大雁塔与大慈恩寺 · 652 / 704`)
 * Four-Mood Poetic Guanzhong / Chang'an Sky, Cloud-Scattering & Dynamic PMREM Reflection Engine
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴昼 · 关中晴空): Crisp Chang'an cerulean sky, golden-ochre Tang kiln brick & distant Qinling peaks
 *   - `dusk`  (长河 · 落日长安): Warm amber-copper sunset bathing the 7-story battered brick tower & crimson Tang halls
 *   - `night` (华灯 · 盛唐星夜): Starry Guanzhong night sky, glowing red monastery lanterns & warm arched-doorway pagoda illumination
 *   - `dawn`  (晨钟 · 雁塔晨钟): Soft pearl-amber Guanzhong morning mist & rose-apricot sunrise over Da Ci'en Bell Tower
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const DAYAN_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x304e74,
    midCoolHex: 0x7392b2,
    midWarmHex: 0xc29e9a,
    horizonCoolHex: 0xd5d9d8,
    horizonWarmHex: 0xf7cfa4,
    cloudLitHex: 0xffe4c2,
    cloudMidHex: 0xdec4c2,
    cloudShadowHex: 0x7a8aa4,
    cloudCoverage: 0.50,
    cloudOpacity: 0.64,
    horizonMistHeight: 0.145,
  },
  day: {
    zenithHex: 0x265c96,
    midCoolHex: 0x6a9ec8,
    midWarmHex: 0x8db6d4,
    horizonCoolHex: 0xd8e2df,
    horizonWarmHex: 0xede8dc,
    cloudCoverage: 0.44,
    cloudOpacity: 0.50,
    horizonMistHeight: 0.115,
  },
  dusk: {
    zenithHex: 0x1d345c,
    midCoolHex: 0x4b688d,
    midWarmHex: 0xa26f78,
    horizonCoolHex: 0xb6bec6,
    horizonWarmHex: 0xf5ad6c,
    sunGlowHex: 0xffdca4,
    sunDiscStrength: 1.14,
    azimuthFocus: 1.85,
    cloudCoverage: 0.54,
    cloudOpacity: 0.78,
    cloudLitHex: 0xffd599,
    cloudMidHex: 0xe69170,
    cloudShadowHex: 0x546282,
    cirrusStrength: 0.58,
    horizonMistHeight: 0.125,
    starStrength: 0.12,
  },
  night: {
    zenithHex: 0x071022,
    midCoolHex: 0x112440,
    midWarmHex: 0x1b3252,
    horizonCoolHex: 0x1f3554,
    horizonWarmHex: 0x2d4363,
    sunGlowHex: 0xe6f0ff,
    sunDiscStrength: 1.0,
    horizonMistHeight: 0.105,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd9d5cc,
    fogDensity: 0.00195,
    sunColor: 0xffdeb4,
    sunIntensity: 2.05,
    sunPos: [142, 42, -38],
    hemiSky: 0xa4c0da,
    hemiGround: 0x5c4f41,
    hemiIntensity: 1.06,
    rimColor: 0xdae5f0,
    rimIntensity: 0.56,
    exposure: 1.04,
    lanternEmissive: 0.92,
    latticeEmissive: 0.42,
    mistOpacity: 0.25,
    pagodaWarmGlow: 14,
    hallWarmGlow: 10,
  },
  day: {
    fogColor: 0xdce2df,
    fogDensity: 0.00148,
    sunColor: 0xfff5e4,
    sunIntensity: 2.45,
    sunPos: [108, 134, 96],
    hemiSky: 0xb8d8ee,
    hemiGround: 0x625648,
    hemiIntensity: 1.14,
    rimColor: 0xe6eef2,
    rimIntensity: 0.62,
    exposure: 1.03,
    lanternEmissive: 0.40,
    latticeEmissive: 0.18,
    mistOpacity: 0.14,
    pagodaWarmGlow: 6,
    hallWarmGlow: 5,
  },
  dusk: {
    fogColor: 0xc2b8b4,
    fogDensity: 0.00178,
    sunColor: 0xffb86b,
    sunIntensity: 2.62,
    sunPos: [-156, 34, 48],
    hemiSky: 0x809bc0,
    hemiGround: 0x523f36,
    hemiIntensity: 0.96,
    rimColor: 0x90b2d8,
    rimIntensity: 0.66,
    exposure: 1.04,
    lanternEmissive: 2.15,
    latticeEmissive: 0.95,
    mistOpacity: 0.19,
    pagodaWarmGlow: 26,
    hallWarmGlow: 18,
  },
  night: {
    fogColor: 0x14243b,
    fogDensity: 0.00182,
    sunColor: 0xa6c8f0,
    sunIntensity: 0.92,
    sunPos: [-118, 102, 64],
    hemiSky: 0x3b5c88,
    hemiGround: 0x1b1918,
    hemiIntensity: 0.68,
    rimColor: 0x74a4da,
    rimIntensity: 0.56,
    exposure: 1.08,
    lanternEmissive: 3.85,
    latticeEmissive: 2.15,
    mistOpacity: 0.12,
    pagodaWarmGlow: 52,
    hallWarmGlow: 34,
  },
};

export function createDayanAtmosphere({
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
    cloudSeed: 7.34,
    paletteOverrides: DAYAN_SKY_OVERRIDES,
  });

  // 3-Point Museum Lighting Rig (single shadow-casting sun)
  const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.45);
  sunLight.position.set(108, 134, 96);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 25;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -96;
    sunLight.shadow.camera.right = 96;
    sunLight.shadow.camera.top = 96;
    sunLight.shadow.camera.bottom = -96;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb8d8ee, 0x625648, 1.14);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe6eef2, 0.62);
  rimLight.position.set(-116, 92, -104);
  scene.add(rimLight);

  // Warm Non-Shadowing Uplights illuminating the 7-story pagoda & Tang halls at dusk/night
  const pagodaBaseLightS = new THREE.PointLight(0xffa44a, 6, 58, 1.28);
  pagodaBaseLightS.position.set(0, 14, 22);
  scene.add(pagodaBaseLightS);

  const pagodaMidLightW = new THREE.PointLight(0xffae56, 6, 62, 1.28);
  pagodaMidLightW.position.set(-22, 34, 14);
  scene.add(pagodaMidLightW);

  const pagodaTopLight = new THREE.PointLight(0xffbd68, 6, 52, 1.3);
  pagodaTopLight.position.set(16, 56, 16);
  scene.add(pagodaTopLight);

  const hallSouthLight = new THREE.PointLight(0xff9c42, 5, 48, 1.32);
  hallSouthLight.position.set(0, 10.5, 36);
  scene.add(hallSouthLight);

  const hallNorthLight = new THREE.PointLight(0xff9c42, 5, 44, 1.32);
  hallNorthLight.position.set(0, 9.5, -36);
  scene.add(hallNorthLight);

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

    pagodaBaseLightS.intensity = p.pagodaWarmGlow * 1.15;
    pagodaMidLightW.intensity = p.pagodaWarmGlow * 1.05;
    pagodaTopLight.intensity = p.pagodaWarmGlow * 0.9;
    hallSouthLight.intensity = p.hallWarmGlow;
    hallNorthLight.intensity = p.hallWarmGlow * 0.9;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.latticeEmissive;
      if (materials.incenseMist) materials.incenseMist.opacity = p.mistOpacity;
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
