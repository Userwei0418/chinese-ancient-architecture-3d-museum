/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * Four-Mood Poetic Dongting Lake Sky, Cloud-Scattering & Dynamic PMREM Reflection Engine
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴湖 · 洞庭晴岚): Clear Xiang-Chu azure sky, emerald Junshan Island & gilded helmet-roof sheen
 *   - `dusk`  (熔金 · 夕阳衔山): Fan Zhongyan's "衔远山，吞长江……落日熔金" — apricot-gold sun sinking over Junshan
 *                               with cool indigo-cerulean twilight vault & warm bronze-amber sunset path across Dongting Lake
 *   - `night` (皓月 · 浮光跃金): "长烟一空，皓月千里，浮光跃金，静影沉璧" — luminous full moon over Dongting Lake,
 *                               starry Milky Way sky & 72 glowing red lanterns along Baling City Wall
 *   - `dawn`  (晓雾 · 洞庭晓雾): Translucent duck-egg celadon morning mist over lake shoals & soft peach sunrise
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const YUEYANG_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2c567d,
    midCoolHex: 0x709bb6,
    midWarmHex: 0xaf96a8,
    horizonCoolHex: 0xc9dde1,
    horizonWarmHex: 0xf4caa6,
    cloudLitHex: 0xffe4c6,
    cloudMidHex: 0xdcc8d1,
    cloudShadowHex: 0x7890a8,
    cloudCoverage: 0.54,
    cloudOpacity: 0.66,
    horizonMistHeight: 0.15,
  },
  day: {
    zenithHex: 0x266199,
    midCoolHex: 0x6ba5cc,
    midWarmHex: 0x85b7d5,
    horizonCoolHex: 0xd0e4e3,
    horizonWarmHex: 0xe3ece7,
    cloudCoverage: 0.48,
    cloudOpacity: 0.52,
    horizonMistHeight: 0.12,
  },
  dusk: {
    // "衔远山，吞长江……落日熔金" over Dongting Lake & Junshan Island
    zenithHex: 0x1b375e,
    midCoolHex: 0x466b8d,
    midWarmHex: 0x926c7f,
    horizonCoolHex: 0xa8bcc6,
    horizonWarmHex: 0xf3b27a,
    sunGlowHex: 0xffdfa8,
    sunDiscStrength: 1.12,
    azimuthFocus: 1.82,
    cloudCoverage: 0.56,
    cloudOpacity: 0.80,
    cloudLitHex: 0xffd79e,
    cloudMidHex: 0xe5967c,
    cloudShadowHex: 0x526384,
    cirrusStrength: 0.60,
    horizonMistHeight: 0.125,
    starStrength: 0.14,
  },
  night: {
    // "长烟一空，皓月千里，浮光跃金，静影沉璧"
    zenithHex: 0x061023,
    midCoolHex: 0x102542,
    midWarmHex: 0x193356,
    horizonCoolHex: 0x1d3756,
    horizonWarmHex: 0x274568,
    sunGlowHex: 0xe4f0ff,
    sunDiscStrength: 1.05,
    horizonMistHeight: 0.11,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xccdde0,
    fogDensity: 0.0022,
    sunColor: 0xffe2be,
    sunIntensity: 1.98,
    sunPos: [132, 38, -42],
    hemiSky: 0x9ec2dc,
    hemiGround: 0x45544a,
    hemiIntensity: 1.08,
    rimColor: 0xd5e7f2,
    rimIntensity: 0.58,
    exposure: 1.04,
    lanternEmissive: 0.95,
    latticeEmissive: 0.36,
    waterColor: 0x1f5b61,
    waterSkyColor: 0x9dc0d0,
    waterGlowColor: 0xffe0ba,
    sunsetMix: 0.54,
    mistOpacity: 0.24,
    towerWarmGlow: 10,
    wallWarmGlow: 8,
  },
  day: {
    fogColor: 0xd1e3e2,
    fogDensity: 0.00172,
    sunColor: 0xfff6e6,
    sunIntensity: 2.38,
    sunPos: [-92, 118, 84],
    hemiSky: 0xb6deea,
    hemiGround: 0x445747,
    hemiIntensity: 1.15,
    rimColor: 0xe4f2ee,
    rimIntensity: 0.64,
    exposure: 1.04,
    lanternEmissive: 0.42,
    latticeEmissive: 0.12,
    waterColor: 0x195c60,
    waterSkyColor: 0x7ab4cf,
    waterGlowColor: 0xfff8e4,
    sunsetMix: 0.24,
    mistOpacity: 0.15,
    towerWarmGlow: 5,
    wallWarmGlow: 4,
  },
  dusk: {
    fogColor: 0xb8bec8,
    fogDensity: 0.00188,
    sunColor: 0xffbc72,
    sunIntensity: 2.55,
    sunPos: [-148, 28, 30],
    hemiSky: 0x7b9cc0,
    hemiGround: 0x473d3b,
    hemiIntensity: 0.96,
    rimColor: 0x8fb2d8,
    rimIntensity: 0.68,
    exposure: 1.03,
    lanternEmissive: 2.05,
    latticeEmissive: 0.88,
    waterColor: 0x1e4d63,
    waterSkyColor: 0x6a8eab,
    waterGlowColor: 0xffcf8f,
    sunsetMix: 0.94,
    mistOpacity: 0.18,
    towerWarmGlow: 18,
    wallWarmGlow: 14,
  },
  night: {
    fogColor: 0x12263e,
    fogDensity: 0.00192,
    sunColor: 0xa4c8f2,
    sunIntensity: 0.98,
    sunPos: [-110, 96, 52],
    hemiSky: 0x39608e,
    hemiGround: 0x151e22,
    hemiIntensity: 0.70,
    rimColor: 0x72a5de,
    rimIntensity: 0.58,
    exposure: 1.08,
    lanternEmissive: 3.70,
    latticeEmissive: 1.88,
    waterColor: 0x0d3349,
    waterSkyColor: 0x204268,
    waterGlowColor: 0xffe4a6, // "浮光跃金" golden-silver moonlight shimmer across Dongting waves
    sunsetMix: 0.56,
    mistOpacity: 0.10,
    towerWarmGlow: 34,
    wallWarmGlow: 26,
  },
};

export function createYueyangAtmosphere({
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
    paletteOverrides: YUEYANG_SKY_OVERRIDES,
  });

  // 3-Point Museum Lighting Rig (1 shadow caster)
  const sunLight = new THREE.DirectionalLight(0xfff6e6, 2.38);
  sunLight.position.set(-92, 118, 84);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 400;
    sunLight.shadow.camera.left = -84;
    sunLight.shadow.camera.right = 84;
    sunLight.shadow.camera.top = 84;
    sunLight.shadow.camera.bottom = -84;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.024;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb6deea, 0x445747, 1.15);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe4f2ee, 0.64);
  rimLight.position.set(106, 84, -92);
  scene.add(rimLight);

  // Warm Non-Shadowing Tower, Pavilion & Baling Gate Point Lights
  const towerCoreLight = new THREE.PointLight(0xffa64d, 5, 44, 1.32);
  towerCoreLight.position.set(0, 17.5, 0);
  scene.add(towerCoreLight);

  const towerUpperLight = new THREE.PointLight(0xffb25c, 5, 40, 1.32);
  towerUpperLight.position.set(0, 24.5, 0);
  scene.add(towerUpperLight);

  const northPavLight = new THREE.PointLight(0xff9f45, 4, 34, 1.35);
  northPavLight.position.set(-1.5, 13.8, -24.5);
  scene.add(northPavLight);

  const southPavLight = new THREE.PointLight(0xff9f45, 4, 34, 1.35);
  southPavLight.position.set(-1.5, 13.8, 24.5);
  scene.add(southPavLight);

  const gateDockLight = new THREE.PointLight(0xff983f, 4, 46, 1.32);
  gateDockLight.position.set(-22.0, 6.2, 0);
  scene.add(gateDockLight);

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

    towerCoreLight.intensity = p.towerWarmGlow * 1.1;
    towerUpperLight.intensity = p.towerWarmGlow * 1.05;
    northPavLight.intensity = p.wallWarmGlow * 0.85;
    southPavLight.intensity = p.wallWarmGlow * 0.85;
    gateDockLight.intensity = p.wallWarmGlow;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.latticeEmissive;
      if (materials.lakeMist) materials.lakeMist.opacity = p.mistOpacity;
      if (materials.dongtingWater) materials.dongtingWater.color.setHex(p.waterColor);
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
