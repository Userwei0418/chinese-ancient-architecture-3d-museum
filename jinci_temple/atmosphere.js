/**
 * Jinci Temple: Shengmu Hall & Yuzhao Flying Bridge (`山西太原 · 晋祠圣母殿与鱼沼飞梁`)
 * Four-Mood Poetic Shanxi Xuanweng Mountain & Jinshui Spring Sky, Cloud-Scattering & Dynamic PMREM Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴翠 · 晋水晴翠): Crisp Northern Song daylight over peacock-glazed roof ridges, Yuzhao emerald spring & Zhou Cypress
 *   - `dusk`  (夕照 · 悬瓮夕照): Cool twilight cerulean-indigo sky + gilded `流霞` clouds raking across the 8 coiled wooden dragons
 *   - `night` (宫灯 · 古祠宫灯): Starlit Taiyuan sanctuary night illuminated by warm silk palace lanterns, Shengmu shrine & Nanlao Spring
 *   - `dawn`  (泉雾 · 难老泉雾): Translucent morning spring mist rising over Yuzhao Flying Bridge & gentle eastern sunrise
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const JINCI_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2c567c,
    midCoolHex: 0x729cb6,
    midWarmHex: 0xad94a4,
    horizonCoolHex: 0xcfdfde,
    horizonWarmHex: 0xf4cab0,
    cloudCoverage: 0.50,
    cloudOpacity: 0.62,
    horizonMistHeight: 0.135,
    groundBounceHex: 0x485646,
  },
  day: {
    zenithHex: 0x2b659c,
    midCoolHex: 0x6fa5cb,
    midWarmHex: 0x86b5d2,
    horizonCoolHex: 0xd4e5e1,
    horizonWarmHex: 0xe6eee7,
    cloudCoverage: 0.46,
    cloudOpacity: 0.50,
    horizonMistHeight: 0.11,
    groundBounceHex: 0x4b5946,
  },
  dusk: {
    zenithHex: 0x1e385c,
    midCoolHex: 0x486c8b,
    midWarmHex: 0x8f6b7f,
    horizonCoolHex: 0xacc0c6,
    horizonWarmHex: 0xf0b17f,
    cloudLitHex: 0xffd59e,
    cloudMidHex: 0xe3967d,
    cloudShadowHex: 0x556383,
    cloudCoverage: 0.55,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.118,
    groundBounceHex: 0x44423d,
  },
  night: {
    zenithHex: 0x060f21,
    midCoolHex: 0x10233f,
    midWarmHex: 0x172e4e,
    horizonCoolHex: 0x1b334f,
    horizonWarmHex: 0x233e5c,
    groundBounceHex: 0x161f1c,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd0e0de,
    fogDensity: 0.00168,
    sunColor: 0xffe4c4,
    sunIntensity: 2.02,
    sunPos: [118, 48, 78],
    hemiSky: 0xa6cce2,
    hemiGround: 0x485644,
    hemiIntensity: 1.04,
    rimColor: 0xd6eae6,
    rimIntensity: 0.52,
    exposure: 1.05,
    lanternEmissive: 0.88,
    windowEmissive: 0.38,
    mistOpacity: 0.20,
    waterColor: 0x20655c,
    shrineWarmGlow: 12,
    pavilionWarmGlow: 9,
  },
  day: {
    fogColor: 0xd4e4e0,
    fogDensity: 0.00142,
    sunColor: 0xfff7e4,
    sunIntensity: 2.30,
    sunPos: [108, 112, 84],
    hemiSky: 0xaad4ec,
    hemiGround: 0x4b5946,
    hemiIntensity: 1.08,
    rimColor: 0xdff0ea,
    rimIntensity: 0.54,
    exposure: 1.06,
    lanternEmissive: 0.36,
    windowEmissive: 0.18,
    mistOpacity: 0.13,
    waterColor: 0x1e665c,
    shrineWarmGlow: 8,
    pavilionWarmGlow: 6,
  },
  dusk: {
    fogColor: 0xb7c1c8,
    fogDensity: 0.00155,
    sunColor: 0xffbe76,
    sunIntensity: 2.42,
    sunPos: [122, 40, 76],
    hemiSky: 0x7ea0c2,
    hemiGround: 0x403830,
    hemiIntensity: 0.90,
    rimColor: 0x92b4d8,
    rimIntensity: 0.62,
    exposure: 1.04,
    lanternEmissive: 1.88,
    windowEmissive: 0.90,
    mistOpacity: 0.16,
    waterColor: 0x245360,
    shrineWarmGlow: 19,
    pavilionWarmGlow: 16,
  },
  night: {
    fogColor: 0x112238,
    fogDensity: 0.00168,
    sunColor: 0x96b8e6,
    sunIntensity: 0.88,
    sunPos: [88, 118, 72],
    hemiSky: 0x365884,
    hemiGround: 0x161d1a,
    hemiIntensity: 0.60,
    rimColor: 0x729ad4,
    rimIntensity: 0.50,
    exposure: 1.05,
    lanternEmissive: 3.38,
    windowEmissive: 1.68,
    mistOpacity: 0.08,
    waterColor: 0x12303a,
    shrineWarmGlow: 36,
    pavilionWarmGlow: 30,
  },
};

export function createJinciAtmosphere({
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
    cloudSeed: 13.57,
    paletteOverrides: JINCI_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff7e4, 2.30);
  sunLight.position.set(108, 112, 84);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    sunLight.shadow.camera.left = -82;
    sunLight.shadow.camera.right = 82;
    sunLight.shadow.camera.top = 68;
    sunLight.shadow.camera.bottom = -68;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.024;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xaad4ec, 0x4b5946, 1.08);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xdff0ea, 0.54);
  rimLight.position.set(-116, 84, -92);
  scene.add(rimLight);

  const shengmuShrineLight = new THREE.PointLight(0xffa449, 8, 34, 1.35);
  shengmuShrineLight.position.set(-28.5, 5.4, 0);
  scene.add(shengmuShrineLight);

  const xiandianLight = new THREE.PointLight(0xff9e42, 6, 30, 1.4);
  xiandianLight.position.set(6.5, 4.6, 0);
  scene.add(xiandianLight);

  const shuijingStageLight = new THREE.PointLight(0xff9a3e, 6, 32, 1.38);
  shuijingStageLight.position.set(45.5, 4.8, 0);
  scene.add(shuijingStageLight);

  const nanlaoSpringLight = new THREE.PointLight(0xffa245, 6, 28, 1.4);
  nanlaoSpringLight.position.set(-20.5, 3.6, -25.0);
  scene.add(nanlaoSpringLight);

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

    shengmuShrineLight.intensity = p.shrineWarmGlow;
    xiandianLight.intensity = p.pavilionWarmGlow;
    shuijingStageLight.intensity = p.pavilionWarmGlow * 1.05;
    nanlaoSpringLight.intensity = p.pavilionWarmGlow * 0.95;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.mountainMist) materials.mountainMist.opacity = p.mistOpacity;
      if (materials.jinshuiWater) materials.jinshuiWater.color.setHex(p.waterColor);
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
