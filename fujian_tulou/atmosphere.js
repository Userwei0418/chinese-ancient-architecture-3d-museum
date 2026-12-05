/**
 * Fujian Tulou — Four-Mood Poetic Minxi Mountain-Valley Sky, Cloud-Scattering & Dynamic PMREM Rig
 * (`福建土楼 · 永定承启楼与方圆聚落` 四时闽西茶山天光云雾与万家红灯照明系统)
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴翠 · 闽西晴翠): Crisp subtropical emerald valley light, soft mountain mist & warm rammed-earth sunlight
 *   - `dusk`  (暮色 · 炊烟暮色): Translucent twilight indigo-slate vault + gilded apricot-rose `流霞` over Minxi tea terraces
 *   - `night` (红灯 · 万家红灯): Starlit mountain night illuminated by 4 concentric rings of Hakka red lanterns
 *   - `dawn`  (山岚 · 茶山晨岚): Cool misty duck-egg celadon valley fog & gentle eastern pearl-peach sunrise
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const TULOU_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2f5a7e,
    midCoolHex: 0x739db4,
    midWarmHex: 0xad96a6,
    horizonCoolHex: 0xcfe0de,
    horizonWarmHex: 0xf3cab0,
    cloudCoverage: 0.54,
    cloudOpacity: 0.66,
    horizonMistHeight: 0.145,
    groundBounceHex: 0x485842,
  },
  day: {
    zenithHex: 0x2e689e,
    midCoolHex: 0x72a7cb,
    midWarmHex: 0x88b6d2,
    horizonCoolHex: 0xd4e5e0,
    horizonWarmHex: 0xe5ede5,
    cloudCoverage: 0.48,
    cloudOpacity: 0.54,
    horizonMistHeight: 0.115,
    groundBounceHex: 0x4f5e42,
  },
  dusk: {
    zenithHex: 0x1f3a5e,
    midCoolHex: 0x4a6f8c,
    midWarmHex: 0x906c80,
    horizonCoolHex: 0xadc0c5,
    horizonWarmHex: 0xf0b280,
    cloudLitHex: 0xffd59e,
    cloudMidHex: 0xe3967e,
    cloudShadowHex: 0x566484,
    cloudCoverage: 0.56,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.12,
    groundBounceHex: 0x44423c,
  },
  night: {
    zenithHex: 0x060f20,
    midCoolHex: 0x10233e,
    midWarmHex: 0x172e4d,
    horizonCoolHex: 0x1b334e,
    horizonWarmHex: 0x233e5c,
    groundBounceHex: 0x16201c,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd0e0de,
    fogDensity: 0.00178,
    sunColor: 0xffe4c4,
    sunIntensity: 1.98,
    sunPos: [128, 52, 92],
    hemiSky: 0xa4cae0,
    hemiGround: 0x485840,
    hemiIntensity: 1.00,
    rimColor: 0xd2e6f0,
    rimIntensity: 0.50,
    exposure: 1.04,
    lanternEmissive: 0.88,
    windowEmissive: 0.30,
    cloudOpacity: 0.28,
  },
  day: {
    fogColor: 0xd4e3df,
    fogDensity: 0.00148,
    sunColor: 0xfff5de,
    sunIntensity: 2.28,
    sunPos: [120, 138, 112],
    hemiSky: 0xaad0ea,
    hemiGround: 0x4f5c3e,
    hemiIntensity: 0.98,
    rimColor: 0xc6dff2,
    rimIntensity: 0.46,
    exposure: 1.05,
    lanternEmissive: 0.38,
    windowEmissive: 0.10,
    cloudOpacity: 0.22,
  },
  dusk: {
    fogColor: 0xb7c0c7,
    fogDensity: 0.00162,
    sunColor: 0xffbe76,
    sunIntensity: 2.42,
    sunPos: [-148, 42, 96],
    hemiSky: 0x7da0c2,
    hemiGround: 0x423a32,
    hemiIntensity: 0.88,
    rimColor: 0x92b4d8,
    rimIntensity: 0.58,
    exposure: 1.03,
    lanternEmissive: 1.75,
    windowEmissive: 0.65,
    cloudOpacity: 0.22,
  },
  night: {
    fogColor: 0x122238,
    fogDensity: 0.00182,
    sunColor: 0x98b8e6,
    sunIntensity: 0.88,
    sunPos: [96, 128, -88],
    hemiSky: 0x385682,
    hemiGround: 0x181f1d,
    hemiIntensity: 0.58,
    rimColor: 0x7298d0,
    rimIntensity: 0.42,
    exposure: 1.02,
    lanternEmissive: 3.15,
    windowEmissive: 1.35,
    cloudOpacity: 0.14,
  },
};

export function createFujianTulouAtmosphere({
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
    cloudSeed: 10.42,
    paletteOverrides: TULOU_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff5de, 2.28);
  sunLight.position.set(120, 138, 112);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -125;
    sunLight.shadow.camera.right = 105;
    sunLight.shadow.camera.top = 115;
    sunLight.shadow.camera.bottom = -115;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xaad0ea, 0x4f5c3e, 0.98);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xc6dff2, 0.46);
  rimLight.position.set(-130, 88, -125);
  scene.add(rimLight);

  const courtGlowLight = new THREE.PointLight(0xff7d2e, 0, 58, 1.35);
  courtGlowLight.position.set(0, 18.5, 0);
  scene.add(courtGlowLight);

  const gateGlowLight = new THREE.PointLight(0xff6b24, 0, 32, 1.45);
  gateGlowLight.position.set(0, 12.2, 34.0);
  scene.add(gateGlowLight);

  const squareGlowLight = new THREE.PointLight(0xff8436, 0, 38, 1.45);
  squareGlowLight.position.set(-60, 16.5, -14);
  scene.add(squareGlowLight);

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

    courtGlowLight.intensity =
      currentMood === 'night' ? 38 : currentMood === 'dusk' ? 16 : currentMood === 'dawn' ? 7 : 0;
    gateGlowLight.intensity =
      currentMood === 'night' ? 22 : currentMood === 'dusk' ? 10 : currentMood === 'dawn' ? 4 : 0;
    squareGlowLight.intensity =
      currentMood === 'night' ? 24 : currentMood === 'dusk' ? 11 : currentMood === 'dawn' ? 5 : 0;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.outerPartition) materials.outerPartition.emissiveIntensity = p.windowEmissive;
      if (materials.innerPartition) materials.innerPartition.emissiveIntensity = p.windowEmissive;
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
