/**
 * Hangzhou Leifeng Pagoda & West Lake Sunset (`浙江杭州 · 雷峰塔与西湖夕照 · 吴越流派`)
 * Four-Mood Poetic West Lake Sky, Golden Sunset Reflection & Dynamic PMREM Engine
 *
 * Moods (`dusk` default -> `night` -> `dawn` -> `day` via DEFAULT_MOOD_ORDER):
 *   - `dusk`  (夕照 · 雷峰夕照): Iconic molten-amber sunset over West Lake igniting the bronze eaves & golden spire
 *   - `night` (华灯 · 西湖夜月): Deep velvet indigo night sky, luminous 5-story tower lanterns & moonlit lake ripples
 *   - `dawn`  (晨雾 · 南屏晓雾): Misty peach-rose Jiangnan sunrise veiling the distant hills & weeping willows
 *   - `day`   (晴昼 · 晴湖潋滟): Crisp translucent Hangzhou blue-jade sky over sparkling emerald West Lake
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const LEIFENG_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x305176,
    midCoolHex: 0x7a9eb9,
    midWarmHex: 0xd4a9a2,
    horizonCoolHex: 0xdce4e2,
    horizonWarmHex: 0xfbd5ad,
    cloudLitHex: 0xffebd0,
    cloudMidHex: 0xe6c8c4,
    cloudShadowHex: 0x8294ae,
    cloudCoverage: 0.50,
    cloudOpacity: 0.64,
    horizonMistHeight: 0.16,
  },
  day: {
    zenithHex: 0x205d99,
    midCoolHex: 0x629fc9,
    midWarmHex: 0x8dbbd8,
    horizonCoolHex: 0xd6e5e4,
    horizonWarmHex: 0xeeece2,
    cloudCoverage: 0.44,
    cloudOpacity: 0.50,
    horizonMistHeight: 0.12,
  },
  dusk: {
    // Signature "雷峰夕照" golden-crimson West Lake twilight sky
    zenithHex: 0x1c2f56,
    midCoolHex: 0x4b5f86,
    midWarmHex: 0xb96c64,
    horizonCoolHex: 0xb8b2be,
    horizonWarmHex: 0xffa658,
    sunGlowHex: 0xffe09c,
    sunDiscStrength: 1.38,
    azimuthFocus: 2.05,
    cloudCoverage: 0.56,
    cloudOpacity: 0.80,
    cloudLitHex: 0xffd288,
    cloudMidHex: 0xec865e,
    cloudShadowHex: 0x4e5778,
    cirrusStrength: 0.62,
    horizonMistHeight: 0.14,
    starStrength: 0.10,
  },
  night: {
    zenithHex: 0x050e20,
    midCoolHex: 0x0e203d,
    midWarmHex: 0x172d4e,
    horizonCoolHex: 0x1a3150,
    horizonWarmHex: 0x263e60,
    sunGlowHex: 0xe6f0ff,
    sunDiscStrength: 1.05,
    horizonMistHeight: 0.11,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xdad7cf,
    fogDensity: 0.00205,
    sunColor: 0xffdfb8,
    sunIntensity: 2.15,
    sunPos: [148, 42, -55],
    hemiSky: 0xabc6de,
    hemiGround: 0x4a5442,
    hemiIntensity: 1.10,
    rimColor: 0xdce8f4,
    rimIntensity: 0.60,
    exposure: 1.04,
    lanternEmissive: 1.05,
    latticeEmissive: 0.52,
    mistOpacity: 0.28,
    waterColor: 0x3b6670,
    towerGlow: 18,
    ruinGlow: 14,
  },
  day: {
    fogColor: 0xd9e4e2,
    fogDensity: 0.00148,
    sunColor: 0xfff6e6,
    sunIntensity: 2.55,
    sunPos: [104, 134, -84],
    hemiSky: 0xb9daf0,
    hemiGround: 0x4d5b44,
    hemiIntensity: 1.18,
    rimColor: 0xe8f2f5,
    rimIntensity: 0.66,
    exposure: 1.02,
    lanternEmissive: 0.42,
    latticeEmissive: 0.24,
    mistOpacity: 0.14,
    waterColor: 0x275f6d,
    towerGlow: 8,
    ruinGlow: 12,
  },
  dusk: {
    fogColor: 0xc9a896,
    fogDensity: 0.00182,
    sunColor: 0xffae56,
    sunIntensity: 2.85,
    sunPos: [-168, 30, -82],
    hemiSky: 0x8697bd,
    hemiGround: 0x543c2e,
    hemiIntensity: 1.02,
    rimColor: 0x99b3d9,
    rimIntensity: 0.72,
    exposure: 1.06,
    lanternEmissive: 2.35,
    latticeEmissive: 1.15,
    mistOpacity: 0.22,
    waterColor: 0x4b5358,
    towerGlow: 36,
    ruinGlow: 22,
  },
  night: {
    fogColor: 0x101e34,
    fogDensity: 0.00188,
    sunColor: 0xa6c8f2,
    sunIntensity: 0.96,
    sunPos: [-110, 96, -78],
    hemiSky: 0x385884,
    hemiGround: 0x16191c,
    hemiIntensity: 0.72,
    rimColor: 0x74a4dc,
    rimIntensity: 0.60,
    exposure: 1.10,
    lanternEmissive: 4.10,
    latticeEmissive: 2.45,
    mistOpacity: 0.14,
    waterColor: 0x152b3c,
    towerGlow: 64,
    ruinGlow: 34,
  },
};

export function createLeifengAtmosphere({
  THREE,
  scene,
  renderer,
  materials,
  isSoftwareGl = false,
}) {
  // Start on iconic "夕照" (`雷峰夕照`) so the bronze pagoda & West Lake glow in warm golden twilight!
  let currentMood = 'dusk';

  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 29.47,
    paletteOverrides: LEIFENG_SKY_OVERRIDES,
  });

  // Single shadow-casting directional sun light
  const sunLight = new THREE.DirectionalLight(0xffae56, 2.85);
  sunLight.position.set(-168, 30, -82);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 25;
    sunLight.shadow.camera.far = 450;
    sunLight.shadow.camera.left = -105;
    sunLight.shadow.camera.right = 105;
    sunLight.shadow.camera.top = 105;
    sunLight.shadow.camera.bottom = -105;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.028;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x8697bd, 0x543c2e, 1.02);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0x99b3d9, 0.72);
  rimLight.position.set(125, 86, 110);
  scene.add(rimLight);

  // Warm Architectural Uplights (non-shadowing) illuminating the Song Ruin Hall, Bronze Eaves & Waterside Pavilion
  const ruinChamberLight = new THREE.PointLight(0xffbe68, 22, 36, 1.35);
  ruinChamberLight.position.set(0, 17.2, 0);
  scene.add(ruinChamberLight);

  const towerMidLightN = new THREE.PointLight(0xffa94c, 36, 56, 1.32);
  towerMidLightN.position.set(0, 32.0, -14.5);
  scene.add(towerMidLightN);

  const towerMidLightS = new THREE.PointLight(0xffa94c, 32, 56, 1.32);
  towerMidLightS.position.set(0, 32.0, 14.5);
  scene.add(towerMidLightS);

  const spireHaloLight = new THREE.PointLight(0xffd078, 24, 46, 1.30);
  spireHaloLight.position.set(0, 54.0, -6.0);
  scene.add(spireHaloLight);

  const stelePavilionLight = new THREE.PointLight(0xffa248, 16, 36, 1.35);
  stelePavilionLight.position.set(22.5, 13.5, -14.5);
  scene.add(stelePavilionLight);

  const waterPavilionLight = new THREE.PointLight(0xff9a3e, 18, 44, 1.32);
  waterPavilionLight.position.set(-11.5, 5.2, -57.2);
  scene.add(waterPavilionLight);

  const archBridgeLight = new THREE.PointLight(0xffaa52, 16, 40, 1.35);
  archBridgeLight.position.set(0.0, 5.8, -42.0);
  scene.add(archBridgeLight);

  const fog = new THREE.FogExp2(MOOD_PRESETS.dusk.fogColor, MOOD_PRESETS.dusk.fogDensity);
  scene.fog = fog;

  function applyMood(moodId) {
    const p = MOOD_PRESETS[moodId] || MOOD_PRESETS.dusk;
    currentMood = MOOD_PRESETS[moodId] ? moodId : 'dusk';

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

    ruinChamberLight.intensity = p.ruinGlow;
    towerMidLightN.intensity = p.towerGlow;
    towerMidLightS.intensity = p.towerGlow * 0.88;
    spireHaloLight.intensity = p.towerGlow * 0.72;
    stelePavilionLight.intensity = p.towerGlow * 0.48;
    waterPavilionLight.intensity = p.towerGlow * 0.56;
    archBridgeLight.intensity = p.towerGlow * 0.44;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.latticeEmissive;
      if (materials.lakeMist) materials.lakeMist.opacity = p.mistOpacity;
      if (materials.incenseMist) materials.incenseMist.opacity = p.mistOpacity * 1.15;
      if (materials.westLakeWater) materials.westLakeWater.color.setHex(p.waterColor);
    }

    return currentMood;
  }

  applyMood('dusk');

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
