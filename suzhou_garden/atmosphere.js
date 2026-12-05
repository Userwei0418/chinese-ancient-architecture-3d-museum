/**
 * Suzhou Classical Garden — Four-Mood Poetic Jiangnan Sky, Cloud-Scattering & Dynamic PMREM Rig
 * (`苏州园林 · 拙政园` 四时江南天光水色与荷塘月影照明系统)
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (烟雨 · 烟雨江南): Misty celadon-azure Jiangnan sky, crisp white walls & ink tiles
 *   - `dusk`  (夕照 · 夕照荷风): Translucent twilight slate-blue vault + rose-apricot `流霞` wisps glinting on the lotus pond
 *   - `night` (夜游 · 夜游画舫): Moonlit Milky Way sky with glowing lattice windows, silk lanterns & pond reflections
 *   - `dawn`  (晓露 · 荷塘晓露): Cool pearl-celadon morning mist over lotus leaves & gentle eastern dawn light
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const SUZHOU_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x355d80,
    midCoolHex: 0x7aa0b8,
    midWarmHex: 0xb298a8,
    horizonCoolHex: 0xd2e2e2,
    horizonWarmHex: 0xf4ccb2,
    cloudCoverage: 0.54,
    cloudOpacity: 0.65,
    horizonMistHeight: 0.145,
  },
  day: {
    zenithHex: 0x3c729e,
    midCoolHex: 0x7caac8,
    midWarmHex: 0x92bad2,
    horizonCoolHex: 0xdce8e5,
    horizonWarmHex: 0xe8efea,
    cloudCoverage: 0.50,
    cloudOpacity: 0.54,
    horizonMistHeight: 0.12,
  },
  dusk: {
    zenithHex: 0x203c62,
    midCoolHex: 0x4d7190,
    midWarmHex: 0x8f6d82,
    horizonCoolHex: 0xb0c2c9,
    horizonWarmHex: 0xf0b584,
    cloudLitHex: 0xffd8a4,
    cloudMidHex: 0xe49882,
    cloudShadowHex: 0x576786,
    cloudCoverage: 0.58,
    cloudOpacity: 0.80,
    horizonMistHeight: 0.125,
  },
  night: {
    zenithHex: 0x071122,
    midCoolHex: 0x112540,
    midWarmHex: 0x183050,
    horizonCoolHex: 0x1c3450,
    horizonWarmHex: 0x25405e,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd3e2e2,
    fogDensity: 0.00192,
    sunColor: 0xffe4c4,
    sunIntensity: 1.92,
    sunPos: [112, 48, 76],
    hemiSky: 0xa8cce2,
    hemiGround: 0x485850,
    hemiIntensity: 1.04,
    rimColor: 0xd4e6f0,
    rimIntensity: 0.52,
    exposure: 1.04,
    lanternEmissive: 0.85,
    windowEmissive: 0.32,
    cloudOpacity: 0.24,
    waterColor: 0x2e605c,
  },
  day: {
    fogColor: 0xd9e5e2,
    fogDensity: 0.00162,
    sunColor: 0xfff7e6,
    sunIntensity: 2.18,
    sunPos: [92, 128, 96],
    hemiSky: 0xb6d6ea,
    hemiGround: 0x4b5c52,
    hemiIntensity: 1.04,
    rimColor: 0xcce2f0,
    rimIntensity: 0.48,
    exposure: 1.05,
    lanternEmissive: 0.35,
    windowEmissive: 0.10,
    cloudOpacity: 0.18,
    waterColor: 0x2c605a,
  },
  dusk: {
    fogColor: 0xb9c2ca,
    fogDensity: 0.00172,
    sunColor: 0xffc07a,
    sunIntensity: 2.38,
    sunPos: [-128, 38, 86],
    hemiSky: 0x7ea0c2,
    hemiGround: 0x423c38,
    hemiIntensity: 0.90,
    rimColor: 0x90b2d6,
    rimIntensity: 0.60,
    exposure: 1.03,
    lanternEmissive: 1.68,
    windowEmissive: 0.68,
    cloudOpacity: 0.20,
    waterColor: 0x2c5264,
  },
  night: {
    fogColor: 0x13243b,
    fogDensity: 0.00188,
    sunColor: 0x9cbbe8,
    sunIntensity: 0.90,
    sunPos: [84, 118, -76],
    hemiSky: 0x3a5885,
    hemiGround: 0x182220,
    hemiIntensity: 0.60,
    rimColor: 0x769cd4,
    rimIntensity: 0.46,
    exposure: 1.05,
    lanternEmissive: 3.10,
    windowEmissive: 1.42,
    cloudOpacity: 0.12,
    waterColor: 0x143040,
  },
};

export function createSuzhouGardenAtmosphere({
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
    cloudSeed: 9.15,
    paletteOverrides: SUZHOU_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.18);
  sunLight.position.set(92, 128, 96);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 340;
    sunLight.shadow.camera.left = -65;
    sunLight.shadow.camera.right = 65;
    sunLight.shadow.camera.top = 65;
    sunLight.shadow.camera.bottom = -65;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb6d6ea, 0x4b5c52, 1.04);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xcce2f0, 0.48);
  rimLight.position.set(-105, 76, -98);
  scene.add(rimLight);

  const yuanxiangGlow = new THREE.PointLight(0xff9a44, 0, 36, 1.4);
  yuanxiangGlow.position.set(8.0, 10.6, 17.5);
  scene.add(yuanxiangGlow);

  const bridgeGlow = new THREE.PointLight(0xff8533, 0, 28, 1.45);
  bridgeGlow.position.set(-17.0, 9.6, 18.5);
  scene.add(bridgeGlow);

  const boatGlow = new THREE.PointLight(0xff9c48, 0, 34, 1.4);
  boatGlow.position.set(-19.5, 10.2, -3.0);
  scene.add(boatGlow);

  const islandGlow = new THREE.PointLight(0xffa452, 0, 30, 1.4);
  islandGlow.position.set(3.5, 10.6, -3.2);
  scene.add(islandGlow);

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

    yuanxiangGlow.intensity =
      currentMood === 'night' ? 30 : currentMood === 'dusk' ? 13 : currentMood === 'dawn' ? 6 : 0;
    bridgeGlow.intensity =
      currentMood === 'night' ? 22 : currentMood === 'dusk' ? 10 : currentMood === 'dawn' ? 5 : 0;
    boatGlow.intensity =
      currentMood === 'night' ? 26 : currentMood === 'dusk' ? 12 : currentMood === 'dawn' ? 6 : 0;
    islandGlow.intensity =
      currentMood === 'night' ? 22 : currentMood === 'dusk' ? 10 : currentMood === 'dawn' ? 5 : 0;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.cloudMist) materials.cloudMist.opacity = p.cloudOpacity;
      if (materials.pondWater) materials.pondWater.color.setHex(p.waterColor);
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
