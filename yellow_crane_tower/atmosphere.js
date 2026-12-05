/**
 * Yellow Crane Tower of Wuhan (武汉黄鹤楼 · 楚天江城天穹)
 * Four-Mood Poetic Yangtze River Sky, Cloud-Scattering, Dynamic PMREM IBL & Floodlight Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴川 · 晴川历历): Crisp Chutian azure sky & luminous Yangtze mist illuminating 60 golden glazed eaves
 *   - `dusk`  (晚照 · 烟波晚照): Poetic twilight cerulean-indigo vault + gilded rose-apricot `流霞` clouds ("烟波江上")
 *   - `night` (灯火 · 江城灯火): Starlit Milky Way river night with iconic golden architectural floodlights & warm windows
 *   - `dawn`  (晨霭 · 烟波晨霭): Misty pearl-celadon & pale lotus-rose morning river haze rising around Snake Hill
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const YELLOW_CRANE_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2b557e,
    midCoolHex: 0x6f9ab5,
    midWarmHex: 0xad93a6,
    horizonCoolHex: 0xcadce0,
    horizonWarmHex: 0xf4caa8,
    cloudCoverage: 0.52,
    cloudOpacity: 0.64,
    horizonMistHeight: 0.145,
  },
  day: {
    zenithHex: 0x2663a4,
    midCoolHex: 0x6ca4cf,
    midWarmHex: 0x86b6d6,
    horizonCoolHex: 0xd6e6e4,
    horizonWarmHex: 0xe6ede8,
    cloudCoverage: 0.45,
    cloudOpacity: 0.50,
    horizonMistHeight: 0.115,
  },
  dusk: {
    zenithHex: 0x1d3962,
    midCoolHex: 0x486d90,
    midWarmHex: 0x8e6b82,
    horizonCoolHex: 0xaabfc8,
    horizonWarmHex: 0xf2b480,
    cloudLitHex: 0xffd7a0,
    cloudMidHex: 0xe5967e,
    cloudShadowHex: 0x546485,
    cloudCoverage: 0.58,
    cloudOpacity: 0.80,
    horizonMistHeight: 0.125,
  },
  night: {
    zenithHex: 0x050e20,
    midCoolHex: 0x0f223e,
    midWarmHex: 0x162d4e,
    horizonCoolHex: 0x19314e,
    horizonWarmHex: 0x223d5c,
  },
};

const MOOD_PRESETS = Object.freeze({
  dawn: {
    id: 'dawn',
    fogHex: 0xcddce0,
    fogDensity: 0.00148,
    sunColor: 0xffe2bf,
    sunIntensity: 2.35,
    sunPos: [165, 58, 128],
    fillColor: 0x9ac2ea,
    fillIntensity: 0.78,
    hemiSky: 0xa2cae8,
    hemiGround: 0x526050,
    hemiIntensity: 0.92,
    waterColor: 0x2e6474,
    distantHillColor: 0x6d8892,
    exposure: 1.03,
    floodGlow: 1.2,
    windowEmissive: 0xffae4a,
    windowEmissiveIntensity: 0.38,
  },
  day: {
    id: 'day',
    fogHex: 0xd6e5e6,
    fogDensity: 0.00115,
    sunColor: 0xfff5e0,
    sunIntensity: 3.15,
    sunPos: [145, 165, 185],
    fillColor: 0x90c2ec,
    fillIntensity: 0.82,
    hemiSky: 0xa4cef0,
    hemiGround: 0x5e6c54,
    hemiIntensity: 0.90,
    waterColor: 0x265f74,
    distantHillColor: 0x64848e,
    exposure: 1.02,
    floodGlow: 0.0,
    windowEmissive: 0x000000,
    windowEmissiveIntensity: 0.0,
  },
  dusk: {
    id: 'dusk',
    fogHex: 0xb8c0c9,
    fogDensity: 0.00138,
    sunColor: 0xffbe76,
    sunIntensity: 3.25,
    sunPos: [-175, 58, 165],
    fillColor: 0x789ac4,
    fillIntensity: 0.72,
    hemiSky: 0x7c9ec2,
    hemiGround: 0x483d38,
    hemiIntensity: 0.84,
    waterColor: 0x2a5068,
    distantHillColor: 0x5b6c7e,
    exposure: 1.02,
    floodGlow: 3.2,
    windowEmissive: 0xffb24c,
    windowEmissiveIntensity: 1.05,
  },
  night: {
    id: 'night',
    fogHex: 0x12233a,
    fogDensity: 0.00145,
    sunColor: 0x8eb2e8,
    sunIntensity: 0.74,
    sunPos: [120, 150, 160],
    fillColor: 0x385280,
    fillIntensity: 0.36,
    hemiSky: 0x283e66,
    hemiGround: 0x181716,
    hemiIntensity: 0.52,
    waterColor: 0x0e2238,
    distantHillColor: 0x1b283c,
    exposure: 1.14,
    floodGlow: 10.5,
    windowEmissive: 0xffb84c,
    windowEmissiveIntensity: 2.1,
  },
});

export function createYellowCraneAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 7.42,
    paletteOverrides: YELLOW_CRANE_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff5e0, 3.15);
  sunLight.position.set(145, 165, 185);
  sunLight.target.position.set(0, 30, 16);
  scene.add(sunLight.target);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 480;
    sunLight.shadow.camera.left = -96;
    sunLight.shadow.camera.right = 96;
    sunLight.shadow.camera.top = 96;
    sunLight.shadow.camera.bottom = -64;
    sunLight.shadow.radius = 2.4;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.03;
  }
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x90c2ec, 0.82);
  fillLight.position.set(-140, 105, 145);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xa4cef0, 0x5e6c54, 0.90);
  scene.add(hemiLight);

  const floodLights = [];
  const floodSpecs = [
    { pos: [0, 72, 16], color: 0xffd268, dist: 85 },
    { pos: [18, 42, 24], color: 0xffb84a, dist: 95 },
    { pos: [-18, 42, 24], color: 0xffb84a, dist: 95 },
    { pos: [0, 38, -24], color: 0xffb84a, dist: 90 },
    { pos: [0, 16, 52], color: 0xffd078, dist: 72 },
    { pos: [-29, 18, 44], color: 0xffe0a8, dist: 55 },
    { pos: [32, 22, 14], color: 0xffc66e, dist: 55 },
  ];
  for (const spec of floodSpecs) {
    const pt = new THREE.PointLight(spec.color, 0.0, spec.dist, 1.35);
    pt.position.set(...spec.pos);
    scene.add(pt);
    floodLights.push(pt);
  }

  const fog = new THREE.FogExp2(MOOD_PRESETS.day.fogHex, MOOD_PRESETS.day.fogDensity);
  scene.fog = fog;

  let activeMood = 'day';

  function setMood(moodKey) {
    const preset = MOOD_PRESETS[moodKey] || MOOD_PRESETS.day;
    activeMood = preset.id;

    fog.color.setHex(preset.fogHex);
    fog.density = preset.fogDensity;

    skyRig.applySkyMood({
      moodId: activeMood,
      sunPos: preset.sunPos,
      fogHex: preset.fogHex,
    });

    sunLight.color.setHex(preset.sunColor);
    sunLight.intensity = preset.sunIntensity;
    sunLight.position.set(...preset.sunPos);

    fillLight.color.setHex(preset.fillColor);
    fillLight.intensity = preset.fillIntensity;

    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    floodLights.forEach((pt) => {
      pt.intensity = preset.floodGlow;
    });

    if (materials?.yangtzeWater) {
      materials.yangtzeWater.color.setHex(preset.waterColor);
    }
    if (materials?.distantHills) {
      materials.distantHills.color.setHex(preset.distantHillColor);
    }
    if (materials?.latticeWindow) {
      materials.latticeWindow.emissive.setHex(preset.windowEmissive);
      materials.latticeWindow.emissiveIntensity = preset.windowEmissiveIntensity;
    }
    if (materials?.lanternGlow) {
      materials.lanternGlow.emissiveIntensity =
        preset.id === 'night' ? 2.8 : preset.id === 'dusk' ? 1.55 : preset.id === 'dawn' ? 0.72 : 0.35;
    }

    renderer.toneMappingExposure = preset.exposure;
    return activeMood;
  }

  setMood('day');

  return {
    setMood,
    getMood: () => activeMood,
    cycleMood() {
      const idx = (DEFAULT_MOOD_ORDER.indexOf(activeMood) + 1) % DEFAULT_MOOD_ORDER.length;
      return setMood(DEFAULT_MOOD_ORDER[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
