/**
 * Qufu Temple of Confucius (`山东曲阜 · 孔庙大成殿与杏坛 · 齐鲁流派`)
 * Four-Mood Poetic Qilu Sky, Cloud-Scattering & Dynamic PMREM Reflection Engine
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴昼 · 洙泗晴昼): Crisp Qilu spring sky illuminating yellow glazed `庑殿顶` & pale coiled-dragon columns
 *   - `dusk`  (夕照 · 鲁壁夕照): Amber-gold twilight grazing the 10 high-relief dragon columns & Xingtan apricot blossoms
 *   - `night` (华灯 · 礼乐华灯): Deep starry Qufu night sky, glowing palace lanterns & warm sanctuary illumination
 *   - `dawn`  (晨露 · 杏坛晨露): Soft apricot-rose sunrise mist over the ancient cypresses & Xingtan golden finial
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const CONFUCIUS_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2f4d74,
    midCoolHex: 0x7495b6,
    midWarmHex: 0xc9a09f,
    horizonCoolHex: 0xd8dddc,
    horizonWarmHex: 0xfad2aa,
    cloudLitHex: 0xffe8cb,
    cloudMidHex: 0xe3c6c6,
    cloudShadowHex: 0x7c8ca8,
    cloudCoverage: 0.48,
    cloudOpacity: 0.62,
    horizonMistHeight: 0.14,
  },
  day: {
    zenithHex: 0x225a96,
    midCoolHex: 0x679ec9,
    midWarmHex: 0x8fb8d6,
    horizonCoolHex: 0xd8e4e2,
    horizonWarmHex: 0xf0ebe0,
    cloudCoverage: 0.42,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.11,
  },
  dusk: {
    zenithHex: 0x1c3158,
    midCoolHex: 0x4b658a,
    midWarmHex: 0xa66e74,
    horizonCoolHex: 0xb7bfc7,
    horizonWarmHex: 0xf7ae6b,
    sunGlowHex: 0xffdea4,
    sunDiscStrength: 1.15,
    azimuthFocus: 1.88,
    cloudCoverage: 0.52,
    cloudOpacity: 0.76,
    cloudLitHex: 0xffd79b,
    cloudMidHex: 0xe89270,
    cloudShadowHex: 0x526180,
    cirrusStrength: 0.56,
    horizonMistHeight: 0.12,
    starStrength: 0.12,
  },
  night: {
    zenithHex: 0x060f20,
    midCoolHex: 0x10223e,
    midWarmHex: 0x1a3050,
    horizonCoolHex: 0x1d3352,
    horizonWarmHex: 0x2c4262,
    sunGlowHex: 0xe4efff,
    sunDiscStrength: 1.0,
    horizonMistHeight: 0.10,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xdcd7ce,
    fogDensity: 0.00185,
    sunColor: 0xffdfb8,
    sunIntensity: 2.10,
    sunPos: [140, 44, 34],
    hemiSky: 0xa8c3dc,
    hemiGround: 0x5a4e42,
    hemiIntensity: 1.08,
    rimColor: 0xdce6f2,
    rimIntensity: 0.58,
    exposure: 1.04,
    lanternEmissive: 0.96,
    latticeEmissive: 0.45,
    mistOpacity: 0.24,
    hallGlow: 14,
    xingtanGlow: 10,
  },
  day: {
    fogColor: 0xdde4e1,
    fogDensity: 0.00142,
    sunColor: 0xfff6e6,
    sunIntensity: 2.50,
    sunPos: [96, 128, 108],
    hemiSky: 0xbad9ef,
    hemiGround: 0x62574a,
    hemiIntensity: 1.16,
    rimColor: 0xe8f0f4,
    rimIntensity: 0.64,
    exposure: 1.02,
    lanternEmissive: 0.42,
    latticeEmissive: 0.20,
    mistOpacity: 0.14,
    hallGlow: 6,
    xingtanGlow: 4,
  },
  dusk: {
    fogColor: 0xc5bab5,
    fogDensity: 0.00172,
    sunColor: 0xffb86b,
    sunIntensity: 2.65,
    sunPos: [-152, 34, 58],
    hemiSky: 0x829dc2,
    hemiGround: 0x523f36,
    hemiIntensity: 0.98,
    rimColor: 0x94b4da,
    rimIntensity: 0.68,
    exposure: 1.04,
    lanternEmissive: 2.25,
    latticeEmissive: 1.02,
    mistOpacity: 0.19,
    hallGlow: 28,
    xingtanGlow: 20,
  },
  night: {
    fogColor: 0x132238,
    fogDensity: 0.00178,
    sunColor: 0xa8caf2,
    sunIntensity: 0.94,
    sunPos: [-112, 98, 72],
    hemiSky: 0x3b5c88,
    hemiGround: 0x1a1817,
    hemiIntensity: 0.70,
    rimColor: 0x76a6dc,
    rimIntensity: 0.58,
    exposure: 1.08,
    lanternEmissive: 3.90,
    latticeEmissive: 2.25,
    mistOpacity: 0.12,
    hallGlow: 54,
    xingtanGlow: 38,
  },
};

export function createConfuciusAtmosphere({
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
    cloudSeed: 11.62,
    paletteOverrides: CONFUCIUS_SKY_OVERRIDES,
  });

  // 3-Point Museum Lighting Rig (single shadow-casting sun)
  const sunLight = new THREE.DirectionalLight(0xfff6e6, 2.50);
  sunLight.position.set(96, 128, 108);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 25;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -95;
    sunLight.shadow.camera.right = 95;
    sunLight.shadow.camera.top = 95;
    sunLight.shadow.camera.bottom = -95;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xbad9ef, 0x62574a, 1.16);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe8f0f4, 0.64);
  rimLight.position.set(-110, 88, -108);
  scene.add(rimLight);

  // Warm Non-Shadowing Uplights accenting the 10 Coiled-Dragon Columns, Dacheng Hall & Xingtan Pavilion
  const dachengFrontL = new THREE.PointLight(0xffa850, 6, 48, 1.28);
  dachengFrontL.position.set(-8.5, 7.5, -1.2);
  scene.add(dachengFrontL);

  const dachengFrontR = new THREE.PointLight(0xffa850, 6, 48, 1.28);
  dachengFrontR.position.set(8.5, 7.5, -1.2);
  scene.add(dachengFrontR);

  const dachengSanctuary = new THREE.PointLight(0xffbe68, 6, 40, 1.3);
  dachengSanctuary.position.set(0, 7.8, -8.2);
  scene.add(dachengSanctuary);

  const xingtanLight = new THREE.PointLight(0xffa448, 4, 42, 1.32);
  xingtanLight.position.set(0, 6.8, 17.5);
  scene.add(xingtanLight);

  const gateLight = new THREE.PointLight(0xff9c42, 4, 44, 1.32);
  gateLight.position.set(0, 6.2, 47.0);
  scene.add(gateLight);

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

    dachengFrontL.intensity = p.hallGlow;
    dachengFrontR.intensity = p.hallGlow;
    dachengSanctuary.intensity = p.hallGlow * 1.15;
    xingtanLight.intensity = p.xingtanGlow;
    gateLight.intensity = p.xingtanGlow * 0.85;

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
