/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * Four-Mood Poetic Cangshan-Erhai Sky ("下关风 · 上关花 · 苍山雪 · 洱海月") & Dynamic PMREM IBL
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (苍山晴雪 · 风花雪月): Crisp high-plateau Yunnan cobalt-cerulean vault, gleaming Cangshan snow, white pagodas & sapphire Erhai
 *   - `dusk`  (洱海晚霞 · 金翅流霞): Deep plateau indigo-cerulean zenith + gilded rose-amber `流霞` cloud ribbons illuminating the 3 white pagodas & golden Garuda spire
 *   - `night` (洱海明月 · 星河映塔): Silver full moon rising over Erhai ("洱海月"), starry plateau Milky Way & 28 warm Tang-Nanzhao stone lanterns
 *   - `dawn`  (苍山晓雾 · 玉带晨曦): Misty celadon-pearl morning over Erhai with soft rose-gold sunrise cresting over East Erhai onto the Three Pagodas
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const DALI_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x26527c,
    midCoolHex: 0x6c9ab8,
    midWarmHex: 0xb298a8,
    horizonCoolHex: 0xcbdfe4,
    horizonWarmHex: 0xf7cda8,
    cloudLitHex: 0xffe6cc,
    cloudMidHex: 0xdfd0d8,
    cloudShadowHex: 0x7690aa,
    cloudCoverage: 0.50,
    cloudOpacity: 0.62,
    horizonMistHeight: 0.14,
  },
  day: {
    // High-altitude Yunnan plateau crystal-blue sky ("大理高原晴空")
    zenithHex: 0x1e5898,
    midCoolHex: 0x5c9ecc,
    midWarmHex: 0x7ab2d8,
    horizonCoolHex: 0xcfe4ea,
    horizonWarmHex: 0xe2ecec,
    cloudCoverage: 0.44,
    cloudOpacity: 0.54,
    horizonMistHeight: 0.105,
  },
  dusk: {
    // Plateau twilight: cool cobalt-indigo vault + delicate gilded apricot-rose cloud bands (never flat orange!)
    zenithHex: 0x18365e,
    midCoolHex: 0x446b90,
    midWarmHex: 0x8d6c86,
    horizonCoolHex: 0xa6bcc9,
    horizonWarmHex: 0xf2b684,
    sunGlowHex: 0xffe2b4,
    sunDiscStrength: 1.05,
    azimuthFocus: 1.82,
    cloudCoverage: 0.56,
    cloudOpacity: 0.80,
    cloudLitHex: 0xffdaa6,
    cloudMidHex: 0xe59882,
    cloudShadowHex: 0x506486,
    cirrusStrength: 0.62,
    horizonMistHeight: 0.12,
    starStrength: 0.16,
  },
  night: {
    // Famous "洱海月" — luminous silver moon over Erhai & crisp high-altitude stars
    zenithHex: 0x050f22,
    midCoolHex: 0x0f2442,
    midWarmHex: 0x163054,
    horizonCoolHex: 0x1b3656,
    horizonWarmHex: 0x244264,
    moonGlowStrength: 1.25,
    starStrength: 0.92,
    horizonMistHeight: 0.105,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xcfdde2,
    fogDensity: 0.00185,
    sunColor: 0xffe2be,
    sunIntensity: 2.02,
    // Sunrise from East (+X) across Erhai illuminating the East portals of all 3 pagodas!
    sunPos: [148, 38, 42],
    hemiSky: 0xa2c6e0,
    hemiGround: 0x48564e,
    hemiIntensity: 1.08,
    rimColor: 0xd6e8f4,
    rimIntensity: 0.62,
    exposure: 1.03,
    lanternEmissive: 0.88,
    latticeEmissive: 0.34,
    shrineEmissive: 0.52,
    waterColor: 0x1f5b66,
    waterSkyColor: 0xa2c4d6,
    waterGlowColor: 0xffe2bc,
    sunsetMix: 0.54,
    sanctuaryWarmGlow: 8,
  },
  day: {
    fogColor: 0xd4e5e8,
    fogDensity: 0.00145,
    sunColor: 0xfff8ea,
    sunIntensity: 2.36,
    sunPos: [112, 124, 78],
    hemiSky: 0xb8e0ee,
    hemiGround: 0x48584a,
    hemiIntensity: 1.16,
    rimColor: 0xe6f3f2,
    rimIntensity: 0.66,
    exposure: 1.02,
    lanternEmissive: 0.35,
    latticeEmissive: 0.12,
    shrineEmissive: 0.40,
    waterColor: 0x195c6c,
    waterSkyColor: 0x7cb8d6,
    waterGlowColor: 0xfff8e4,
    sunsetMix: 0.22,
    sanctuaryWarmGlow: 4,
  },
  dusk: {
    fogColor: 0xb7beca,
    fogDensity: 0.00168,
    sunColor: 0xffc07a,
    sunIntensity: 2.48,
    sunPos: [144, 28, -46],
    hemiSky: 0x7c9ec2,
    hemiGround: 0x463e3c,
    hemiIntensity: 0.98,
    rimColor: 0x90b4da,
    rimIntensity: 0.68,
    exposure: 1.02,
    lanternEmissive: 1.85,
    latticeEmissive: 0.82,
    shrineEmissive: 0.72,
    waterColor: 0x204e64,
    waterSkyColor: 0x6c8fae,
    waterGlowColor: 0xffd094,
    sunsetMix: 0.90,
    sanctuaryWarmGlow: 16,
  },
  night: {
    fogColor: 0x11243c,
    fogDensity: 0.00172,
    sunColor: 0xa2c6f2,
    sunIntensity: 0.96,
    // Erhai Full Moon (`洱海明月`) shining from East-Southeast onto the whitewashed pagodas
    sunPos: [118, 96, 62],
    hemiSky: 0x385e8c,
    hemiGround: 0x162024,
    hemiIntensity: 0.72,
    rimColor: 0x72a4de,
    rimIntensity: 0.58,
    exposure: 1.07,
    lanternEmissive: 3.55,
    latticeEmissive: 1.75,
    shrineEmissive: 1.15,
    waterColor: 0x0e354c,
    waterSkyColor: 0x204268,
    waterGlowColor: 0xdbeaff,
    sunsetMix: 0.44,
    sanctuaryWarmGlow: 32,
  },
};

export function createDaliAtmosphere({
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
    cloudSeed: 4.18,
    paletteOverrides: DALI_SKY_OVERRIDES,
  });

  // 3-Point Museum Lighting Rig (1 Primary Shadow Caster)
  const sunLight = new THREE.DirectionalLight(0xfff8ea, 2.36);
  sunLight.position.set(112, 124, 78);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 60;
    sunLight.shadow.camera.far = 320;
    sunLight.shadow.camera.left = -92;
    sunLight.shadow.camera.right = 92;
    sunLight.shadow.camera.top = 92;
    sunLight.shadow.camera.bottom = -92;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.085;
    sunLight.shadow.radius = 2.4;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb8e0ee, 0x48584a, 1.16);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe6f3f2, 0.66);
  rimLight.position.set(-116, 88, -84);
  scene.add(rimLight);

  // Warm Non-Shadowing Temple Shrine & Pagoda Base Accent Lights
  const qianxunShrineLight = new THREE.PointLight(0xffaa4c, 4, 46, 1.35);
  qianxunShrineLight.position.set(4.5, 11.0, 0);
  scene.add(qianxunShrineLight);

  const guanyinHallLight = new THREE.PointLight(0xffae54, 4, 48, 1.32);
  guanyinHallLight.position.set(-51.0, 14.0, 0);
  scene.add(guanyinHallLight);

  const gateCourtLight = new THREE.PointLight(0xffa246, 3.5, 44, 1.35);
  gateCourtLight.position.set(34.0, 6.2, 0);
  scene.add(gateCourtLight);

  const poolBridgeLight = new THREE.PointLight(0xff9e42, 3.2, 42, 1.35);
  poolBridgeLight.position.set(40.5, 4.8, 22.0);
  scene.add(poolBridgeLight);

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

    qianxunShrineLight.intensity = p.sanctuaryWarmGlow * 1.15;
    guanyinHallLight.intensity = p.sanctuaryWarmGlow * 1.1;
    gateCourtLight.intensity = p.sanctuaryWarmGlow * 0.85;
    poolBridgeLight.intensity = p.sanctuaryWarmGlow * 0.78;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.nanzhaoLatticeDoor) materials.nanzhaoLatticeDoor.emissiveIntensity = p.latticeEmissive;
      if (materials.shrineGildedBuddha) materials.shrineGildedBuddha.emissiveIntensity = p.shrineEmissive;
      if (materials.erhaiWater) materials.erhaiWater.color.setHex(p.waterColor);
      if (materials.waterSkyColorUniform) materials.waterSkyColorUniform.value.setHex(p.waterSkyColor);
      if (materials.waterGlowColorUniform) materials.waterGlowColorUniform.value.setHex(p.waterGlowColor);
      if (materials.waterSunDirUniform) materials.waterSunDirUniform.value.set(...p.sunPos).normalize();
      if (materials.waterSunsetMixUniform) materials.waterSunsetMixUniform.value = p.sunsetMix;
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
