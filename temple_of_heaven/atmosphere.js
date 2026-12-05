/**
 * Temple of Heaven (北京天坛 · 1420) Four-Mood Poetic Sky, PMREM Environment & Sacrificial Lighting Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴昊 · 祈年晴昊): Deep cosmological Beijing azure sky echoing triple cobalt-glazed roofs
 *   - `dusk`  (夕照 · 丹陛夕照): Poetic twilight indigo-cerulean vault + gilded rose-apricot `流霞` clouds over Danbi Bridge
 *   - `night` (星坛 · 圜丘星坛): Starry Milky Way sacrificial night over Heavenly Heart Stone & warm ceremonial lanterns
 *   - `dawn`  (晨曦 · 松林晨曦): Misty pearl-celadon morning haze filtering through ancient cypresses at dawn sacrifice
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const TIANTAN_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x28527d,
    midCoolHex: 0x6f9ab8,
    midWarmHex: 0xae94a8,
    horizonCoolHex: 0xcfdde2,
    horizonWarmHex: 0xf4cab0,
    cloudCoverage: 0.48,
    cloudOpacity: 0.58,
    horizonMistHeight: 0.135,
  },
  day: {
    zenithHex: 0x225a99,
    midCoolHex: 0x679fca,
    midWarmHex: 0x82b2d4,
    horizonCoolHex: 0xd6e2e6,
    horizonWarmHex: 0xe4e9e6,
    cloudCoverage: 0.42,
    cloudOpacity: 0.46,
    horizonMistHeight: 0.105,
  },
  dusk: {
    zenithHex: 0x1c3862,
    midCoolHex: 0x486d90,
    midWarmHex: 0x8e6b82,
    horizonCoolHex: 0xaebfc9,
    horizonWarmHex: 0xf0b280,
    cloudLitHex: 0xffd69e,
    cloudMidHex: 0xe3957e,
    cloudShadowHex: 0x546485,
    cloudCoverage: 0.55,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.12,
  },
  night: {
    zenithHex: 0x050e20,
    midCoolHex: 0x0f223f,
    midWarmHex: 0x162d50,
    horizonCoolHex: 0x1a304d,
    horizonWarmHex: 0x233c5c,
  },
};

const MOOD_PRESETS = Object.freeze({
  dawn: {
    id: 'dawn',
    exposure: 1.06,
    fogColor: 0xd2dfe3,
    fogNear: 300,
    fogFar: 1260,
    sunPos: [185, 58, 95],
    sunColor: 0xffe2bf,
    sunIntensity: 2.35,
    hemiSky: 0xa4c6e0,
    hemiGround: 0x726d62,
    hemiIntensity: 1.04,
    fillColor: 0xc2daf0,
    fillIntensity: 0.58,
    lanternIntensity: 18.0,
    lanternEmissive: 0xffa840,
    lanternEmissiveStrength: 0.75,
  },
  day: {
    id: 'day',
    exposure: 1.06,
    fogColor: 0xd8e2e6,
    fogNear: 360,
    fogFar: 1380,
    sunPos: [155, 195, 130],
    sunColor: 0xfff5e4,
    sunIntensity: 3.05,
    hemiSky: 0xd2e6fa,
    hemiGround: 0x847a68,
    hemiIntensity: 1.10,
    fillColor: 0xb7d1ee,
    fillIntensity: 0.65,
    lanternIntensity: 0.0,
    lanternEmissive: 0x3b2c12,
    lanternEmissiveStrength: 0.15,
  },
  dusk: {
    id: 'dusk',
    exposure: 1.05,
    fogColor: 0xbac0ca,
    fogNear: 310,
    fogFar: 1240,
    sunPos: [-220, 56, 135],
    sunColor: 0xffbe76,
    sunIntensity: 3.15,
    hemiSky: 0x7e9ec2,
    hemiGround: 0x564842,
    hemiIntensity: 0.92,
    fillColor: 0x85a5d0,
    fillIntensity: 0.62,
    lanternIntensity: 34.0,
    lanternEmissive: 0xffab3d,
    lanternEmissiveStrength: 1.5,
  },
  night: {
    id: 'night',
    exposure: 1.14,
    fogColor: 0x15253c,
    fogNear: 260,
    fogFar: 1080,
    sunPos: [140, 145, -135],
    sunColor: 0x9ec0f2,
    sunIntensity: 1.12,
    hemiSky: 0x3c5680,
    hemiGround: 0x221e1c,
    hemiIntensity: 0.66,
    fillColor: 0x5878aa,
    fillIntensity: 0.45,
    lanternIntensity: 78.0,
    lanternEmissive: 0xffb342,
    lanternEmissiveStrength: 2.8,
  },
});

export function createTempleAtmosphere({ THREE, scene, renderer, isSoftwareGl = false }) {
  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 3.18,
    paletteOverrides: TIANTAN_SKY_OVERRIDES,
  });

  const sun = new THREE.DirectionalLight(0xfff5e4, 3.05);
  sun.position.set(155, 195, 130);
  sun.target.position.set(0, 6, 15);
  sun.castShadow = !isSoftwareGl;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 25;
    sun.shadow.camera.far = 840;
    const d = 290;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.00045;
    sun.shadow.normalBias = 0.035;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  scene.add(sun, sun.target);

  const hemi = new THREE.HemisphereLight(0xd2e6fa, 0x847a68, 1.10);
  scene.add(hemi);

  const rimFill = new THREE.DirectionalLight(0xb7d1ee, 0.65);
  rimFill.position.set(-180, 95, -180);
  scene.add(rimFill);

  const lanternLights = [];
  const lanternCoords = [
    [0, 14, -84],
    [0, 32, -88],
    [0, 11, 114],
    [0, 14, 194],
  ];
  for (const [lx, ly, lz] of lanternCoords) {
    const pt = new THREE.PointLight(0xffae45, 0, 115, 1.45);
    pt.position.set(lx, ly, lz);
    scene.add(pt);
    lanternLights.push(pt);
  }

  const fog = new THREE.Fog(
    MOOD_PRESETS.day.fogColor,
    MOOD_PRESETS.day.fogNear,
    MOOD_PRESETS.day.fogFar
  );
  scene.fog = fog;

  let currentMood = 'day';

  function applyMood(moodId) {
    const preset = MOOD_PRESETS[moodId] || MOOD_PRESETS.day;
    currentMood = preset.id;

    fog.color.setHex(preset.fogColor);
    fog.near = preset.fogNear;
    fog.far = preset.fogFar;

    skyRig.applySkyMood({
      moodId: currentMood,
      sunPos: preset.sunPos,
      fogHex: preset.fogColor,
    });

    renderer.toneMappingExposure = preset.exposure;
    sun.position.set(...preset.sunPos);
    sun.color.setHex(preset.sunColor);
    sun.intensity = preset.sunIntensity;

    hemi.color.setHex(preset.hemiSky);
    hemi.groundColor.setHex(preset.hemiGround);
    hemi.intensity = preset.hemiIntensity;

    rimFill.color.setHex(preset.fillColor);
    rimFill.intensity = preset.fillIntensity;

    for (const pt of lanternLights) {
      pt.intensity = preset.lanternIntensity;
    }

    scene.traverse((obj) => {
      if (obj.isMesh && obj.material && obj.material.name === 'tt_lantern_paper') {
        obj.material.emissive.setHex(preset.lanternEmissive);
        obj.material.emissiveIntensity = preset.lanternEmissiveStrength;
      }
    });

    return currentMood;
  }

  applyMood('day');

  return {
    setMood: applyMood,
    getMood: () => currentMood,
    cycleMood() {
      const idx = (DEFAULT_MOOD_ORDER.indexOf(currentMood) + 1) % DEFAULT_MOOD_ORDER.length;
      return applyMood(DEFAULT_MOOD_ORDER[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
