/**
 * Zhaozhou Anji Bridge (`河北赵县 · 赵州安济桥 · 隋开皇至大业 595–605`)
 * Four-Mood North-China Clear-Sky & Jiao River Poetic Atmosphere Engine
 *
 * Default Entry Mood: `day` (`晴日洨河`) — crisp Hebei azure daylight highlighting
 * limestone ashlar joints, cast-iron dovetail clamps, carved dragon balustrades, and clear river reflections.
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴日洨河 · 长虹卧波): Crisp North-China clear azure sky, bright directional relief light & translucent celadon-jade river
 *   - `dusk`  (洨水晚照 · 落霞穿拱): Warm apricot-gold sunset rays slicing through the main segmental arch and 4 open spandrel arches
 *   - `night` (长虹映月 · 玉轮连环): Luminous silver full moon casting an arched moonring over Jiao River + warm courtyard lanterns
 *   - `dawn`  (晓雾古渡 · 烟柳平川): Soft misty celadon-pearl morning over the ferry pier, weeping willows, and Taihang horizon
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const ZHAOZHOU_SKY_OVERRIDES = {
  day: {
    // Crisp clear Hebei plain azure sky (`冀南晴昼长天`)
    zenithHex: 0x225c99,
    midCoolHex: 0x62a0cf,
    midWarmHex: 0x7cb2d6,
    horizonCoolHex: 0xd4e5e6,
    horizonWarmHex: 0xe6ede6,
    sunGlowHex: 0xfff8e6,
    sunDiscStrength: 0.64,
    cloudCoverage: 0.40,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.10,
    envIntensity: 0.78,
  },
  dusk: {
    zenithHex: 0x1c385e,
    midCoolHex: 0x496d8f,
    midWarmHex: 0x916e80,
    horizonCoolHex: 0xaabec8,
    horizonWarmHex: 0xf1b27e,
    sunGlowHex: 0xffdfa8,
    sunDiscStrength: 1.04,
    azimuthFocus: 1.84,
    cloudCoverage: 0.54,
    cloudOpacity: 0.76,
    cloudLitHex: 0xffd59c,
    cloudMidHex: 0xe2977e,
    cloudShadowHex: 0x536384,
    cirrusStrength: 0.58,
    horizonMistHeight: 0.115,
    starStrength: 0.14,
  },
  night: {
    zenithHex: 0x061022,
    midCoolHex: 0x112542,
    midWarmHex: 0x183154,
    horizonCoolHex: 0x1e3856,
    horizonWarmHex: 0x264264,
    sunGlowHex: 0xdfeeff,
    sunDiscStrength: 0.94,
    starStrength: 0.92,
    milkyWayStrength: 0.30,
    horizonMistHeight: 0.105,
  },
  dawn: {
    zenithHex: 0x2b557d,
    midCoolHex: 0x7099b6,
    midWarmHex: 0xac95a6,
    horizonCoolHex: 0xcddde2,
    horizonWarmHex: 0xf6cba6,
    cloudLitHex: 0xffe5c8,
    cloudMidHex: 0xdecad2,
    cloudShadowHex: 0x7a92aa,
    cloudCoverage: 0.48,
    cloudOpacity: 0.60,
    horizonMistHeight: 0.135,
  },
};

const MOOD_PRESETS = {
  day: {
    fogColor: 0xd8e6e6,
    fogDensity: 0.00138,
    sunColor: 0xfff6e5,
    sunIntensity: 2.75,
    // Crisp ~38-degree raking sunlight from East-Southeast carving sculptural shadows into the 28 ribs, 4 spandrel arches & dragon reliefs
    sunPos: [112, 92, 68],
    hemiSky: 0x9bcce8,
    hemiGround: 0x4a4c42,
    hemiIntensity: 0.78,
    rimColor: 0xd6ebf5,
    rimIntensity: 0.42,
    exposure: 1.00,
    lanternEmissive: 0.30,
    latticeEmissive: 0.10,
    waterColor: 0x24626a,
    waterSkyColor: 0x84bdd8,
    waterGlowColor: 0xfff8e6,
    sunsetMix: 0.18,
    courtyardWarmGlow: 2.8,
  },
  dusk: {
    fogColor: 0xb9beca,
    fogDensity: 0.00168,
    sunColor: 0xffbe78,
    sunIntensity: 2.46,
    // Low golden sunset from West-Southwest glowing straight through the segmental & spandrel arches!
    sunPos: [-138, 29, 44],
    hemiSky: 0x7e9ec2,
    hemiGround: 0x4c423c,
    hemiIntensity: 0.96,
    rimColor: 0x92b6da,
    rimIntensity: 0.66,
    exposure: 1.02,
    lanternEmissive: 1.95,
    latticeEmissive: 0.86,
    waterColor: 0x235264,
    waterSkyColor: 0x7092b0,
    waterGlowColor: 0xffd092,
    sunsetMix: 0.88,
    courtyardWarmGlow: 16.0,
  },
  night: {
    fogColor: 0x12243b,
    fogDensity: 0.00175,
    sunColor: 0xa6c8f2,
    sunIntensity: 0.98,
    sunPos: [112, 92, 66],
    hemiSky: 0x3b608c,
    hemiGround: 0x182124,
    hemiIntensity: 0.72,
    rimColor: 0x74a4de,
    rimIntensity: 0.56,
    exposure: 1.07,
    lanternEmissive: 3.60,
    latticeEmissive: 1.80,
    waterColor: 0x11364c,
    waterSkyColor: 0x224468,
    waterGlowColor: 0xdbeaff,
    sunsetMix: 0.42,
    courtyardWarmGlow: 30.0,
  },
  dawn: {
    fogColor: 0xd0dfe4,
    fogDensity: 0.00188,
    sunColor: 0xffe2be,
    sunIntensity: 2.04,
    sunPos: [142, 36, -34],
    hemiSky: 0xa6c8e0,
    hemiGround: 0x4e5b4e,
    hemiIntensity: 1.08,
    rimColor: 0xd8eaf4,
    rimIntensity: 0.60,
    exposure: 1.03,
    lanternEmissive: 0.92,
    latticeEmissive: 0.36,
    waterColor: 0x245e66,
    waterSkyColor: 0xa4c6d6,
    waterGlowColor: 0xffe2bc,
    sunsetMix: 0.52,
    courtyardWarmGlow: 8.5,
  },
};

export function createZhaozhouAtmosphere({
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
    cloudSeed: 7.42,
    paletteOverrides: ZHAOZHOU_SKY_OVERRIDES,
  });

  // 3-Point Museum Lighting Rig (1 Primary Shadow Caster with high-resolution tightened frustum)
  const sunLight = new THREE.DirectionalLight(0xfff6e5, 2.75);
  sunLight.position.set(112, 92, 68);
  sunLight.target.position.set(0, 4.0, -4.0);
  scene.add(sunLight.target);

  if (!isSoftwareGl) {
    const maxTex =
      renderer && renderer.capabilities && renderer.capabilities.maxTextureSize
        ? renderer.capabilities.maxTextureSize
        : 2048;
    const shadowSize = maxTex >= 4096 ? 4096 : 2048;
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 42;
    sunLight.shadow.camera.far = 265;
    sunLight.shadow.camera.left = -76;
    sunLight.shadow.camera.right = 76;
    sunLight.shadow.camera.top = 76;
    sunLight.shadow.camera.bottom = -76;
    sunLight.shadow.bias = -0.00025;
    sunLight.shadow.normalBias = 0.055;
    sunLight.shadow.radius = 2.0;
    sunLight.shadow.camera.updateProjectionMatrix();
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x9bcce8, 0x4a4c42, 0.78);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xd6ebf5, 0.42);
  rimLight.position.set(-108, 76, -74);
  scene.add(rimLight);

  // Warm Non-Shadowing Courtyard & Pavilion Accent Lights (for Dusk / Night lantern warmth)
  const northMemorialLight = new THREE.PointLight(0xffaa4c, 3.5, 44, 1.35);
  northMemorialLight.position.set(0, 7.2, -51.5);
  scene.add(northMemorialLight);

  const southStelePavilionLight = new THREE.PointLight(0xffac52, 3.5, 38, 1.35);
  southStelePavilionLight.position.set(-16.5, 6.8, 34.5);
  scene.add(southStelePavilionLight);

  const southPostPavilionLight = new THREE.PointLight(0xffa446, 3.0, 36, 1.35);
  southPostPavilionLight.position.set(19.5, 6.4, 33.5);
  scene.add(southPostPavilionLight);

  const bridgeArchWarmLight = new THREE.PointLight(0xffb464, 2.6, 40, 1.35);
  bridgeArchWarmLight.position.set(0, 5.2, 0);
  scene.add(bridgeArchWarmLight);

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

    northMemorialLight.intensity = p.courtyardWarmGlow * 1.1;
    southStelePavilionLight.intensity = p.courtyardWarmGlow * 1.05;
    southPostPavilionLight.intensity = p.courtyardWarmGlow * 0.9;
    bridgeArchWarmLight.intensity = p.courtyardWarmGlow * 0.65;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.warmLatticeDoor) materials.warmLatticeDoor.emissiveIntensity = p.latticeEmissive;
      if (materials.jiaoRiverWater) materials.jiaoRiverWater.color.setHex(p.waterColor);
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
