/**
 * Guangzhou Chen Clan Ancestral Academy (`广东广州 · 陈家祠 / 陈氏书院 · 清光绪 1888–1894`)
 * Four-Mood Poetic Lingnan Xiguan Sky, Cloud-Scattering, Stained-Glass & Dynamic PMREM Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴榕 · 岭南晴榕): Subtropical Pearl River sunlight illuminating rubbed blue brick, oyster-shell walls & Shiwan ceramic ridges
 *   - `dusk`  (暮霞 · 西关暮霞): Translucent Lingnan twilight cerulean-indigo vault + gilded coral-apricot `流霞` over Wok-Ear gables & Lychee Bay
 *   - `night` (灯影 · 满洲灯影): Deep Xiguan night illuminated by glowing ruby/sapphire/amber Manchurian stained-glass windows & 72 palace lanterns
 *   - `dawn`  (朝露 · 珠水朝露): Cool misty Pearl River morning dew over ancient banyans & gentle eastern dawn light
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const CHENJIACI_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2e5b7f,
    midCoolHex: 0x749fb6,
    midWarmHex: 0xae96a6,
    horizonCoolHex: 0xd0e2df,
    horizonWarmHex: 0xf4ccb2,
    cloudCoverage: 0.52,
    cloudOpacity: 0.64,
    horizonMistHeight: 0.135,
    groundBounceHex: 0x455846,
  },
  day: {
    zenithHex: 0x2d6b9f,
    midCoolHex: 0x70a9cc,
    midWarmHex: 0x88b8d2,
    horizonCoolHex: 0xd6e8e2,
    horizonWarmHex: 0xe7f0e8,
    cloudCoverage: 0.48,
    cloudOpacity: 0.54,
    horizonMistHeight: 0.11,
    groundBounceHex: 0x465845,
  },
  dusk: {
    zenithHex: 0x1e395e,
    midCoolHex: 0x496e8d,
    midWarmHex: 0x916c80,
    horizonCoolHex: 0xadc0c6,
    horizonWarmHex: 0xf1b380,
    cloudLitHex: 0xffd7a0,
    cloudMidHex: 0xe4967e,
    cloudShadowHex: 0x556484,
    cloudCoverage: 0.56,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.118,
    groundBounceHex: 0x44423e,
  },
  night: {
    zenithHex: 0x061022,
    midCoolHex: 0x102440,
    midWarmHex: 0x172f4f,
    horizonCoolHex: 0x1a334f,
    horizonWarmHex: 0x233e5c,
    groundBounceHex: 0x151f1f,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd1e2df,
    fogDensity: 0.00168,
    sunColor: 0xffe5c6,
    sunIntensity: 2.00,
    sunPos: [98, 48, 88],
    hemiSky: 0xaad2e4,
    hemiGround: 0x425642,
    hemiIntensity: 1.08,
    rimColor: 0xd8ece8,
    rimIntensity: 0.56,
    exposure: 1.05,
    lanternEmissive: 0.94,
    manchuEmissive: 0.62,
    waterColor: 0x1d6259,
    hallWarmGlow: 10,
    canalWarmGlow: 8,
  },
  day: {
    fogColor: 0xd6e6e0,
    fogDensity: 0.00145,
    sunColor: 0xfff7e6,
    sunIntensity: 2.28,
    sunPos: [-78, 114, 96],
    hemiSky: 0xbbe0e6,
    hemiGround: 0x425641,
    hemiIntensity: 1.14,
    rimColor: 0xe2f2ec,
    rimIntensity: 0.62,
    exposure: 1.06,
    lanternEmissive: 0.48,
    manchuEmissive: 0.34,
    waterColor: 0x1c6359,
    hallWarmGlow: 6,
    canalWarmGlow: 5,
  },
  dusk: {
    fogColor: 0xb8c2c8,
    fogDensity: 0.00158,
    sunColor: 0xffc078,
    sunIntensity: 2.38,
    sunPos: [-118, 40, 84],
    hemiSky: 0x7ea2c4,
    hemiGround: 0x3e3730,
    hemiIntensity: 0.92,
    rimColor: 0x92b6da,
    rimIntensity: 0.64,
    exposure: 1.04,
    lanternEmissive: 1.95,
    manchuEmissive: 1.32,
    waterColor: 0x1d5762,
    hallWarmGlow: 18,
    canalWarmGlow: 15,
  },
  night: {
    fogColor: 0x102236,
    fogDensity: 0.00170,
    sunColor: 0x92b8e6,
    sunIntensity: 0.88,
    sunPos: [-76, 112, 80],
    hemiSky: 0x365a86,
    hemiGround: 0x151e1e,
    hemiIntensity: 0.66,
    rimColor: 0x6c9cd6,
    rimIntensity: 0.54,
    exposure: 1.07,
    lanternEmissive: 3.65,
    manchuEmissive: 2.45,
    waterColor: 0x0f3f52,
    hallWarmGlow: 34,
    canalWarmGlow: 28,
  },
};

export function createChenjiaciAtmosphere({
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
    cloudSeed: 16.08,
    paletteOverrides: CHENJIACI_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.28);
  sunLight.position.set(-78, 114, 96);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    sunLight.shadow.camera.left = -74;
    sunLight.shadow.camera.right = 74;
    sunLight.shadow.camera.top = 78;
    sunLight.shadow.camera.bottom = -78;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xbbe0e6, 0x425641, 1.14);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xe2f2ec, 0.62);
  rimLight.position.set(96, 78, -92);
  scene.add(rimLight);

  const entranceLight = new THREE.PointLight(0xffa044, 6, 36, 1.35);
  entranceLight.position.set(0, 5.2, 21.5);
  scene.add(entranceLight);

  const juxianLight = new THREE.PointLight(0xffa44b, 6, 40, 1.35);
  juxianLight.position.set(0, 5.8, 5.8);
  scene.add(juxianLight);

  const chongdeLight = new THREE.PointLight(0xffa044, 6, 38, 1.38);
  chongdeLight.position.set(0, 6.4, -13.8);
  scene.add(chongdeLight);

  const canalLight = new THREE.PointLight(0xff983c, 5, 44, 1.32);
  canalLight.position.set(0, 3.8, 52.0);
  scene.add(canalLight);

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

    entranceLight.intensity = p.hallWarmGlow * 0.92;
    juxianLight.intensity = p.hallWarmGlow * 1.15;
    chongdeLight.intensity = p.hallWarmGlow * 0.95;
    canalLight.intensity = p.canalWarmGlow;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.manchurianWindow) materials.manchurianWindow.emissiveIntensity = p.manchuEmissive;
      if (materials.lycheeCanalWater) materials.lycheeCanalWater.color.setHex(p.waterColor);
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
