/**
 * Hongcun Ancient Village (`安徽徽州 · 宏村月沼南湖与承志堂马头墙古村落 · 1403–1855`)
 * Four-Mood Poetic Huizhou Ink-Wash Sky, Cloud-Scattering & Mirror-Reflection Dynamic PMREM Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴墨 · 烟雨晴墨): Soft misty Huizhou ink-wash celadon sky over snow-white `马头墙`, dark `小青瓦` & rapeseed fields
 *   - `dusk`  (夕照 · 画桥夕照): Silvery-indigo twilight vault + delicate apricot-rose `落霞` reflected in Moon Pond & South Lake
 *   - `night` (灯影 · 月沼灯影): Starlit Huizhou night lit by 64 glowing red silk lanterns mirrored in Moon Pond & Painted Bridge
 *   - `dawn`  (晨炊 · 南湖晨炊): Translucent Huangshan morning mist & pale pearl-peach dawn over quiet whitewashed gables
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const HONGCUN_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x3b6182,
    midCoolHex: 0x7ea2b8,
    midWarmHex: 0xb29aa8,
    horizonCoolHex: 0xd4e2e2,
    horizonWarmHex: 0xf4ceB4,
    cloudCoverage: 0.56,
    cloudOpacity: 0.66,
    horizonMistHeight: 0.145,
    groundBounceHex: 0x4c584c,
  },
  day: {
    zenithHex: 0x46769c,
    midCoolHex: 0x84aec8,
    midWarmHex: 0x98bcd0,
    horizonCoolHex: 0xdbe6e3,
    horizonWarmHex: 0xe8efea,
    cloudCoverage: 0.52,
    cloudOpacity: 0.56,
    horizonMistHeight: 0.125,
    groundBounceHex: 0x505c4e,
  },
  dusk: {
    zenithHex: 0x223d62,
    midCoolHex: 0x4f7290,
    midWarmHex: 0x906e82,
    horizonCoolHex: 0xb2c3ca,
    horizonWarmHex: 0xf0b586,
    cloudLitHex: 0xffd8a4,
    cloudMidHex: 0xe49882,
    cloudShadowHex: 0x586888,
    cloudCoverage: 0.58,
    cloudOpacity: 0.80,
    horizonMistHeight: 0.125,
    groundBounceHex: 0x464442,
  },
  night: {
    zenithHex: 0x071122,
    midCoolHex: 0x112540,
    midWarmHex: 0x183050,
    horizonCoolHex: 0x1c3450,
    horizonWarmHex: 0x25405e,
    groundBounceHex: 0x161f1e,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd5e3e2,
    fogDensity: 0.00182,
    sunColor: 0xffe6c8,
    sunIntensity: 1.94,
    sunPos: [108, 46, 86],
    hemiSky: 0xb0d0e2,
    hemiGround: 0x4a5848,
    hemiIntensity: 1.08,
    rimColor: 0xdcebea,
    rimIntensity: 0.54,
    exposure: 1.04,
    lanternEmissive: 0.92,
    windowEmissive: 0.36,
    mistOpacity: 0.24,
    waterColor: 0x28504c,
    pondWarmGlow: 10,
    hallWarmGlow: 11,
  },
  day: {
    fogColor: 0xdbe5e2,
    fogDensity: 0.00148,
    sunColor: 0xfff8ea,
    sunIntensity: 2.18,
    sunPos: [96, 116, 92],
    hemiSky: 0xbdd5e2,
    hemiGround: 0x4b5848,
    hemiIntensity: 1.12,
    rimColor: 0xe4efec,
    rimIntensity: 0.56,
    exposure: 1.05,
    lanternEmissive: 0.42,
    windowEmissive: 0.18,
    mistOpacity: 0.16,
    waterColor: 0x264b47,
    pondWarmGlow: 6,
    hallWarmGlow: 8,
  },
  dusk: {
    fogColor: 0xbac3cb,
    fogDensity: 0.00160,
    sunColor: 0xffc07a,
    sunIntensity: 2.36,
    sunPos: [-118, 40, 84],
    hemiSky: 0x80a2c4,
    hemiGround: 0x403a34,
    hemiIntensity: 0.92,
    rimColor: 0x94b6da,
    rimIntensity: 0.62,
    exposure: 1.03,
    lanternEmissive: 1.92,
    windowEmissive: 0.92,
    mistOpacity: 0.18,
    waterColor: 0x284e5c,
    pondWarmGlow: 18,
    hallWarmGlow: 20,
  },
  night: {
    fogColor: 0x122339,
    fogDensity: 0.00172,
    sunColor: 0x95b8e4,
    sunIntensity: 0.86,
    sunPos: [82, 118, 74],
    hemiSky: 0x385882,
    hemiGround: 0x161d1b,
    hemiIntensity: 0.62,
    rimColor: 0x749bd2,
    rimIntensity: 0.48,
    exposure: 1.05,
    lanternEmissive: 3.45,
    windowEmissive: 1.72,
    mistOpacity: 0.09,
    waterColor: 0x112c36,
    pondWarmGlow: 34,
    hallWarmGlow: 32,
  },
};

export function createHongcunAtmosphere({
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
    cloudSeed: 14.31,
    paletteOverrides: HONGCUN_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff8ea, 2.18);
  sunLight.position.set(96, 116, 92);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    sunLight.shadow.camera.left = -76;
    sunLight.shadow.camera.right = 76;
    sunLight.shadow.camera.top = 74;
    sunLight.shadow.camera.bottom = -74;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.024;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xbdd5e2, 0x4b5848, 1.12);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe4efec, 0.56);
  rimLight.position.set(-112, 82, -96);
  scene.add(rimLight);

  const moonPondLight = new THREE.PointLight(0xff9b42, 6, 36, 1.35);
  moonPondLight.position.set(0, 4.2, 1.5);
  scene.add(moonPondLight);

  const lexutangLight = new THREE.PointLight(0xffa44b, 8, 30, 1.4);
  lexutangLight.position.set(0, 5.2, -15.5);
  scene.add(lexutangLight);

  const chengzhitangLight = new THREE.PointLight(0xffa44b, 8, 32, 1.38);
  chengzhitangLight.position.set(24.8, 5.4, -6.8);
  scene.add(chengzhitangLight);

  const nanhuBridgeLight = new THREE.PointLight(0xff9a40, 6, 38, 1.35);
  nanhuBridgeLight.position.set(-4.5, 4.5, 27.5);
  scene.add(nanhuBridgeLight);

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

    moonPondLight.intensity = p.pondWarmGlow;
    lexutangLight.intensity = p.hallWarmGlow;
    chengzhitangLight.intensity = p.hallWarmGlow * 1.05;
    nanhuBridgeLight.intensity = p.pondWarmGlow * 0.92;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.mountainMist) materials.mountainMist.opacity = p.mistOpacity;
      if (materials.hongcunWater) materials.hongcunWater.color.setHex(p.waterColor);
      if (materials.waterReflectionWall) {
        materials.waterReflectionWall.color.setHex(
          currentMood === 'night'
            ? 0x455a74
            : currentMood === 'dusk'
              ? 0xc8b2a8
              : currentMood === 'dawn'
                ? 0xbcccd0
                : 0xc0cdca
        );
        materials.waterReflectionWall.opacity = currentMood === 'night' ? 0.28 : 0.36;
      }
      if (materials.waterReflectionStone) {
        materials.waterReflectionStone.color.setHex(
          currentMood === 'night'
            ? 0x354860
            : currentMood === 'dusk'
              ? 0x867b7c
              : currentMood === 'dawn'
                ? 0x6e8284
                : 0x708280
        );
        materials.waterReflectionStone.opacity = currentMood === 'night' ? 0.34 : 0.46;
      }
      if (materials.waterReflectionLantern) {
        materials.waterReflectionLantern.opacity =
          currentMood === 'night'
            ? 0.82
            : currentMood === 'dusk'
              ? 0.56
              : currentMood === 'dawn'
                ? 0.36
                : 0.24;
      }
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
