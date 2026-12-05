/**
 * Nanchang Tengwang Pavilion (`江西南昌 · 滕王阁 · 唐永徽四年 653 / 宋《营造法式》规制`)
 * Four-Mood Poetic Ganjiang Sky, `落霞` Cloud-Scattering & Dynamic PMREM Reflection System
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴江 · 晴江长天): Luminous Jiangxi cerulean sky, wispy cirrus, emerald glazed tiles & jade Ganjiang waves
 *   - `dusk`  (落霞 · 落霞秋水): Wang Bo's "落霞与孤鹜齐飞，秋水共长天一色" — cool twilight cerulean-indigo vault,
 *                               gilded champagne-apricot & coral-rose `流霞` cloud ribbons, warm golden raking sunset
 *                               paired with cool cerulean sky-fill and shimmering river sunset path
 *   - `night` (夜宴 · 滕阁夜宴): Starry Milky Way night over Ganjiang, silver Xishan moon & 88 Tang-Song palace lanterns
 *   - `dawn`  (江雾 · 赣江晓雾): Misty pearl-celadon & lotus-rose dawn over the river, soft morning haze & gentle sunrise
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const TENGWANG_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2b557d,
    midCoolHex: 0x6f9ab5,
    midWarmHex: 0xac94a6,
    horizonCoolHex: 0xc8dce0,
    horizonWarmHex: 0xf5caa8,
    cloudLitHex: 0xffe4c8,
    cloudMidHex: 0xdcc8d2,
    cloudShadowHex: 0x7890a8,
    cloudCoverage: 0.52,
    cloudOpacity: 0.65,
    horizonMistHeight: 0.145,
  },
  day: {
    zenithHex: 0x28649c,
    midCoolHex: 0x6da6cc,
    midWarmHex: 0x86b8d6,
    horizonCoolHex: 0xd2e5e3,
    horizonWarmHex: 0xe4ede8,
    cloudCoverage: 0.46,
    cloudOpacity: 0.50,
    horizonMistHeight: 0.115,
  },
  dusk: {
    // True "落霞与孤鹜齐飞，秋水共长天一色":
    // Deep cerulean-indigo twilight vault + cool `秋水` slate-blue eastern sky + gilded rose-apricot `落霞` cloud ribbons!
    zenithHex: 0x1c3a62,
    midCoolHex: 0x486e90,
    midWarmHex: 0x8d6c82,
    horizonCoolHex: 0xaabfc9,
    horizonWarmHex: 0xf2b582,
    sunGlowHex: 0xffe0b0,
    sunDiscStrength: 1.08,
    azimuthFocus: 1.80,
    cloudCoverage: 0.58,
    cloudOpacity: 0.82,
    cloudLitHex: 0xffd8a2,
    cloudMidHex: 0xe69880,
    cloudShadowHex: 0x546586,
    cirrusStrength: 0.64,
    horizonMistHeight: 0.125,
    starStrength: 0.14,
  },
  night: {
    zenithHex: 0x061022,
    midCoolHex: 0x102440,
    midWarmHex: 0x173052,
    horizonCoolHex: 0x1b3452,
    horizonWarmHex: 0x244060,
    horizonMistHeight: 0.11,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xcddce0,
    fogDensity: 0.00225,
    sunColor: 0xffe2be,
    sunIntensity: 1.95,
    sunPos: [136, 36, -48],
    hemiSky: 0x9ec2dc,
    hemiGround: 0x46544c,
    hemiIntensity: 1.06,
    rimColor: 0xd4e6f2,
    rimIntensity: 0.58,
    exposure: 1.04,
    lanternEmissive: 0.92,
    latticeEmissive: 0.36,
    waterColor: 0x225a60,
    waterSkyColor: 0x9ec0d0,
    waterGlowColor: 0xffe0ba,
    sunsetMix: 0.52,
    pavilionWarmGlow: 10,
    riverWarmGlow: 8,
  },
  day: {
    fogColor: 0xd3e4e2,
    fogDensity: 0.00175,
    sunColor: 0xfff6e5,
    sunIntensity: 2.38,
    sunPos: [-96, 118, 86],
    hemiSky: 0xb6deea,
    hemiGround: 0x455648,
    hemiIntensity: 1.15,
    rimColor: 0xe4f2ee,
    rimIntensity: 0.64,
    exposure: 1.04,
    lanternEmissive: 0.42,
    latticeEmissive: 0.12,
    waterColor: 0x1a5a5d,
    waterSkyColor: 0x7cb4cf,
    waterGlowColor: 0xfff7e2,
    sunsetMix: 0.24,
    pavilionWarmGlow: 5,
    riverWarmGlow: 4,
  },
  dusk: {
    // Balanced warm golden-amber sunset key + cool cerulean-periwinkle sky fill ("落霞秋水" warm/cool contrast!)
    fogColor: 0xb9bec8,
    fogDensity: 0.00192,
    sunColor: 0xffbe76,
    sunIntensity: 2.58,
    sunPos: [-148, 30, 38],
    hemiSky: 0x7b9cc0,
    hemiGround: 0x463d3c,
    hemiIntensity: 0.96,
    rimColor: 0x8eb2d8,
    rimIntensity: 0.68,
    exposure: 1.03,
    lanternEmissive: 1.95,
    latticeEmissive: 0.85,
    waterColor: 0x214e63,
    waterSkyColor: 0x6b8dab,
    waterGlowColor: 0xffcf91,
    sunsetMix: 0.92,
    pavilionWarmGlow: 17,
    riverWarmGlow: 15,
  },
  night: {
    fogColor: 0x12243b,
    fogDensity: 0.00195,
    sunColor: 0x9bc0ee,
    sunIntensity: 0.92,
    sunPos: [-98, 110, 68],
    hemiSky: 0x365b88,
    hemiGround: 0x161f22,
    hemiIntensity: 0.68,
    rimColor: 0x6ea0da,
    rimIntensity: 0.56,
    exposure: 1.07,
    lanternEmissive: 3.65,
    latticeEmissive: 1.82,
    waterColor: 0x0e3449,
    waterSkyColor: 0x1f3f63,
    waterGlowColor: 0xd6e8ff,
    sunsetMix: 0.42,
    pavilionWarmGlow: 35,
    riverWarmGlow: 28,
  },
};

export function createTengwangAtmosphere({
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
    cloudSeed: 2.65,
    paletteOverrides: TENGWANG_SKY_OVERRIDES,
  });

  // 3-Point Museum Lighting Rig (<= 1 shadow caster)
  const sunLight = new THREE.DirectionalLight(0xfff6e5, 2.38);
  sunLight.position.set(-96, 118, 86);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -88;
    sunLight.shadow.camera.right = 88;
    sunLight.shadow.camera.top = 92;
    sunLight.shadow.camera.bottom = -92;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb6deea, 0x455648, 1.15);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe4f2ee, 0.64);
  rimLight.position.set(108, 86, -96);
  scene.add(rimLight);

  // Warm Non-Shadowing Banquet & Lantern Point Lights
  const lowerHallLight = new THREE.PointLight(0xffa44c, 5, 48, 1.32);
  lowerHallLight.position.set(0, 18.5, 0);
  scene.add(lowerHallLight);

  const upperHallLight = new THREE.PointLight(0xffaa52, 5, 52, 1.32);
  upperHallLight.position.set(0, 48.0, 0);
  scene.add(upperHallLight);

  const southWingLight = new THREE.PointLight(0xff9e44, 4, 42, 1.35);
  southWingLight.position.set(-11.2, 12.8, 56.5);
  scene.add(southWingLight);

  const riverWharfLight = new THREE.PointLight(0xff983e, 4, 54, 1.32);
  riverWharfLight.position.set(-48.0, 5.5, 0);
  scene.add(riverWharfLight);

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

    lowerHallLight.intensity = p.pavilionWarmGlow * 1.1;
    upperHallLight.intensity = p.pavilionWarmGlow * 1.15;
    southWingLight.intensity = p.pavilionWarmGlow * 0.85;
    riverWharfLight.intensity = p.riverWarmGlow;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.songLatticeDoor) materials.songLatticeDoor.emissiveIntensity = p.latticeEmissive;
      if (materials.ganjiangWater) materials.ganjiangWater.color.setHex(p.waterColor);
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
