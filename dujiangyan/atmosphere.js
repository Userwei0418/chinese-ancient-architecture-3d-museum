/**
 * Dujiangyan Irrigation System & Erwang Temple (`四川都江堰 · 鱼嘴安澜索桥与二王庙伏龙观 · 前256–清`)
 * Four-Mood Poetic Chuanxi Qingcheng-Minjiang Sky, Cloud-Scattering & "Blue Tears" Dynamic PMREM Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴翠 · 岷江晴翠): Crisp post-rain Sichuan sunlight over jade-turquoise Minjiang waters, Yulei nanmu & Minshan snow peaks
 *   - `dusk`  (暮霞 · 玉垒暮霞): Translucent Chuanxi twilight cerulean-indigo vault + gilded `流霞` clouds over Anlan Bridge & Erwang Temple
 *   - `night` (夜阑 · 南桥夜阑): Starlit canyon night with 68 red silk lanterns & famous Nanqiao "Blue Tears" (`南桥蓝眼泪`) sapphire river
 *   - `dawn`  (江岚 · 青城晨岚): Cool misty Qingcheng mountain fog & gentle morning sunrise glinting across Yuzui dividing levee
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const DUJIANGYAN_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2b587e,
    midCoolHex: 0x709eb8,
    midWarmHex: 0xac95a6,
    horizonCoolHex: 0xcde2e0,
    horizonWarmHex: 0xf3cbb0,
    cloudCoverage: 0.54,
    cloudOpacity: 0.66,
    horizonMistHeight: 0.14,
    groundBounceHex: 0x3e5848,
  },
  day: {
    zenithHex: 0x2b689e,
    midCoolHex: 0x6ea8cb,
    midWarmHex: 0x86b8d2,
    horizonCoolHex: 0xd2e7e3,
    horizonWarmHex: 0xe4efe9,
    cloudCoverage: 0.48,
    cloudOpacity: 0.54,
    horizonMistHeight: 0.115,
    groundBounceHex: 0x425c48,
  },
  dusk: {
    zenithHex: 0x1d385c,
    midCoolHex: 0x476d8d,
    midWarmHex: 0x8f6b80,
    horizonCoolHex: 0xaac0c7,
    horizonWarmHex: 0xf0b280,
    cloudLitHex: 0xffd6a0,
    cloudMidHex: 0xe3967d,
    cloudShadowHex: 0x546383,
    cloudCoverage: 0.56,
    cloudOpacity: 0.80,
    horizonMistHeight: 0.12,
    groundBounceHex: 0x3e423e,
  },
  night: {
    zenithHex: 0x061022,
    midCoolHex: 0x0f2542,
    midWarmHex: 0x163050,
    horizonCoolHex: 0x183552,
    horizonWarmHex: 0x214060,
    groundBounceHex: 0x122228,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xcfe2e0,
    fogDensity: 0.00172,
    sunColor: 0xffe4c4,
    sunIntensity: 1.98,
    sunPos: [108, 48, 84],
    hemiSky: 0xa8d0e4,
    hemiGround: 0x3e5844,
    hemiIntensity: 1.08,
    rimColor: 0xd6ece8,
    rimIntensity: 0.56,
    exposure: 1.05,
    lanternEmissive: 0.92,
    windowEmissive: 0.38,
    mistOpacity: 0.24,
    waterColor: 0x1d706a,
    bridgeWarmGlow: 10,
    templeWarmGlow: 12,
  },
  day: {
    fogColor: 0xd2e6e2,
    fogDensity: 0.00142,
    sunColor: 0xfff8ea,
    sunIntensity: 2.25,
    sunPos: [-98, 124, 86],
    hemiSky: 0xb6dbe4,
    hemiGround: 0x3e5943,
    hemiIntensity: 1.14,
    rimColor: 0xdff2ee,
    rimIntensity: 0.60,
    exposure: 1.06,
    lanternEmissive: 0.45,
    windowEmissive: 0.18,
    mistOpacity: 0.16,
    waterColor: 0x1c726b,
    bridgeWarmGlow: 6,
    templeWarmGlow: 8,
  },
  dusk: {
    fogColor: 0xb6c1c8,
    fogDensity: 0.00156,
    sunColor: 0xffbe76,
    sunIntensity: 2.40,
    sunPos: [-126, 40, 76],
    hemiSky: 0x7ca0c2,
    hemiGround: 0x3c3630,
    hemiIntensity: 0.90,
    rimColor: 0x90b4d8,
    rimIntensity: 0.62,
    exposure: 1.04,
    lanternEmissive: 1.95,
    windowEmissive: 0.95,
    mistOpacity: 0.18,
    waterColor: 0x1d5f68,
    bridgeWarmGlow: 18,
    templeWarmGlow: 20,
  },
  night: {
    fogColor: 0x0e2238,
    fogDensity: 0.00168,
    sunColor: 0x90b6e6,
    sunIntensity: 0.88,
    sunPos: [-84, 118, 72],
    hemiSky: 0x345a86,
    hemiGround: 0x131e20,
    hemiIntensity: 0.64,
    rimColor: 0x6a9cd6,
    rimIntensity: 0.52,
    exposure: 1.06,
    lanternEmissive: 3.55,
    windowEmissive: 1.78,
    mistOpacity: 0.09,
    // Famous Dujiangyan Nanqiao "Blue Tears" (`南桥蓝眼泪`) sapphire-turquoise night water!
    waterColor: 0x0f4c68,
    bridgeWarmGlow: 36,
    templeWarmGlow: 32,
  },
};

export function createDujiangyanAtmosphere({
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
    cloudSeed: 15.19,
    paletteOverrides: DUJIANGYAN_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff8ea, 2.25);
  sunLight.position.set(-98, 124, 86);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 380;
    sunLight.shadow.camera.left = -82;
    sunLight.shadow.camera.right = 82;
    sunLight.shadow.camera.top = 86;
    sunLight.shadow.camera.bottom = -86;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb6dbe4, 0x3e5943, 1.14);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xdff2ee, 0.60);
  rimLight.position.set(116, 86, -98);
  scene.add(rimLight);

  const anlanCenterLight = new THREE.PointLight(0xff9e44, 6, 40, 1.35);
  anlanCenterLight.position.set(-3.0, 6.2, -2.0);
  scene.add(anlanCenterLight);

  const erwangLight = new THREE.PointLight(0xffa44b, 8, 38, 1.38);
  erwangLight.position.set(23.5, 10.5, 15.6);
  scene.add(erwangLight);

  const fulongLight = new THREE.PointLight(0xffa44b, 8, 34, 1.40);
  fulongLight.position.set(0.2, 12.2, 53.5);
  scene.add(fulongLight);

  const nanqiaoLight = new THREE.PointLight(0xff9a40, 6, 44, 1.32);
  nanqiaoLight.position.set(14.0, 5.4, 67.8);
  scene.add(nanqiaoLight);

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

    anlanCenterLight.intensity = p.bridgeWarmGlow;
    erwangLight.intensity = p.templeWarmGlow;
    fulongLight.intensity = p.templeWarmGlow * 0.95;
    nanqiaoLight.intensity = p.bridgeWarmGlow * 1.15;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.mountainMist) materials.mountainMist.opacity = p.mistOpacity;
      if (materials.minjiangWater) materials.minjiangWater.color.setHex(p.waterColor);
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
