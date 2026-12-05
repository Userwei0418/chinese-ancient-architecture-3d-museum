/**
 * Hanging Temple of Mount Heng (山西恒山悬空寺 · 491)
 * Four-Mood Poetic Jinlong Gorge Sky, Cloud-Scattering, Dynamic PMREM IBL & Canyon Bounce Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴峡 · 金龙晴峡): Crisp Shanxi morning sun raking across Cuiping Cliff & casting sharp stilt shadows
 *   - `dusk`  (晚照 · 翠屏晚照): Twilight cerulean canyon sky + gilded apricot-rose `流霞` clouds & warm cliff sunset
 *   - `night` (映峡 · 悬灯映峡): Starlit Milky Way gorge night with warm candlelight windows & cliff lanterns over the river
 *   - `dawn`  (峡雾 · 幽谷晨雾): Cool celadon-pearl gorge mist rising from Jinlong River with soft eastern dawn light
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const HANGING_TEMPLE_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2d557d,
    midCoolHex: 0x729ab5,
    midWarmHex: 0xb096a6,
    horizonCoolHex: 0xcfdce0,
    horizonWarmHex: 0xf4cab0,
    cloudCoverage: 0.50,
    cloudOpacity: 0.62,
    horizonMistHeight: 0.145,
  },
  day: {
    zenithHex: 0x3368a2,
    midCoolHex: 0x76a9cf,
    midWarmHex: 0x8eb8d4,
    horizonCoolHex: 0xdeded5,
    horizonWarmHex: 0xe8e4d8,
    groundBounceHex: 0x786854,
    cloudCoverage: 0.44,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.11,
  },
  dusk: {
    zenithHex: 0x1e3960,
    midCoolHex: 0x4a6d8e,
    midWarmHex: 0x916c7f,
    horizonCoolHex: 0xafbfc7,
    horizonWarmHex: 0xf2b37e,
    cloudLitHex: 0xffd7a0,
    cloudMidHex: 0xe4967d,
    cloudShadowHex: 0x556584,
    groundBounceHex: 0x584438,
    cloudCoverage: 0.56,
    cloudOpacity: 0.80,
    horizonMistHeight: 0.125,
  },
  night: {
    zenithHex: 0x050d1e,
    midCoolHex: 0x0f203b,
    midWarmHex: 0x162b4a,
    horizonCoolHex: 0x192e48,
    horizonWarmHex: 0x223a56,
    groundBounceHex: 0x141822,
  },
};

const MOOD_PRESETS = Object.freeze({
  dawn: {
    id: 'dawn',
    fogHex: 0xd0dde0,
    fogDensity: 0.00125,
    sunColor: 0xffe2bf,
    sunIntensity: 2.35,
    sunPos: [162, 68, 138],
    fillColor: 0x9fc2e6,
    fillIntensity: 0.78,
    bounceColor: 0xcfb292,
    bounceIntensity: 0.48,
    hemiSky: 0xa8cae6,
    hemiGround: 0x6b5d4e,
    hemiIntensity: 0.94,
    exposure: 1.04,
    shrineGlow: 3.2,
    lanternGlow: 1.8,
    lanternEmissive: 0xff9438,
    windowEmissive: 0xffa64c,
    windowEmissiveIntensity: 0.42,
  },
  day: {
    id: 'day',
    fogHex: 0xdad9d0,
    fogDensity: 0.00088,
    sunColor: 0xfff1d6,
    sunIntensity: 3.10,
    sunPos: [145, 148, 175],
    fillColor: 0x8fb8e6,
    fillIntensity: 0.82,
    bounceColor: 0xdca974,
    bounceIntensity: 0.56,
    hemiSky: 0xbdd8f2,
    hemiGround: 0x806a50,
    hemiIntensity: 0.92,
    exposure: 1.04,
    shrineGlow: 2.6,
    lanternGlow: 0.0,
    lanternEmissive: 0x000000,
    windowEmissive: 0x000000,
    windowEmissiveIntensity: 0.0,
  },
  dusk: {
    id: 'dusk',
    fogHex: 0xbac0c8,
    fogDensity: 0.00112,
    sunColor: 0xffbd75,
    sunIntensity: 3.20,
    sunPos: [-168, 62, 168],
    fillColor: 0x789ac4,
    fillIntensity: 0.72,
    bounceColor: 0xd8945c,
    bounceIntensity: 0.54,
    hemiSky: 0x7e9ec2,
    hemiGround: 0x4b3b34,
    hemiIntensity: 0.84,
    exposure: 1.03,
    shrineGlow: 4.0,
    lanternGlow: 3.6,
    lanternEmissive: 0xff8a30,
    windowEmissive: 0xffa448,
    windowEmissiveIntensity: 0.85,
  },
  night: {
    id: 'night',
    fogHex: 0x132238,
    fogDensity: 0.00128,
    sunColor: 0x8eb2e4,
    sunIntensity: 0.82,
    sunPos: [115, 138, 155],
    fillColor: 0x3b5482,
    fillIntensity: 0.38,
    bounceColor: 0x4c3a2c,
    bounceIntensity: 0.24,
    hemiSky: 0x2a4066,
    hemiGround: 0x1c1612,
    hemiIntensity: 0.54,
    exposure: 1.14,
    shrineGlow: 6.2,
    lanternGlow: 7.2,
    lanternEmissive: 0xff9a38,
    windowEmissive: 0xffaa4c,
    windowEmissiveIntensity: 1.65,
  },
});

export function createHangingTempleAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 5.34,
    paletteOverrides: HANGING_TEMPLE_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 3.10);
  sunLight.position.set(145, 148, 175);
  sunLight.target.position.set(0, 32, 4);
  scene.add(sunLight.target);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -76;
    sunLight.shadow.camera.right = 76;
    sunLight.shadow.camera.top = 74;
    sunLight.shadow.camera.bottom = -46;
    sunLight.shadow.radius = 2.6;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.028;
  }
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x8fb8e6, 0.82);
  fillLight.position.set(-125, 92, 135);
  scene.add(fillLight);

  const bounceLight = new THREE.DirectionalLight(0xdca974, 0.56);
  bounceLight.position.set(0, -35, 80);
  bounceLight.target.position.set(0, 42, 0);
  scene.add(bounceLight.target);
  scene.add(bounceLight);

  const hemiLight = new THREE.HemisphereLight(0xbdd8f2, 0x806a50, 0.92);
  scene.add(hemiLight);

  const shrineLight = new THREE.PointLight(0xffc264, 2.6, 26, 1.45);
  shrineLight.position.set(19.5, 50.8, 3.8);
  scene.add(shrineLight);

  const lanternLights = [];
  const lanternCoords = [
    [-34.5, 27.5, 8.2],
    [-19.0, 41.5, 9.2],
    [0.0, 44.0, 6.2],
    [19.5, 43.0, 9.5],
    [-34.0, 6.5, 38.0],
  ];
  for (const [x, y, z] of lanternCoords) {
    const pt = new THREE.PointLight(0xff9b44, 0.0, 58, 1.45);
    pt.position.set(x, y, z);
    scene.add(pt);
    lanternLights.push(pt);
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
    sunLight.position.set(preset.sunPos[0], preset.sunPos[1], preset.sunPos[2]);

    fillLight.color.setHex(preset.fillColor);
    fillLight.intensity = preset.fillIntensity;

    bounceLight.color.setHex(preset.bounceColor);
    bounceLight.intensity = preset.bounceIntensity;

    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    shrineLight.intensity = preset.shrineGlow;
    lanternLights.forEach((pt) => {
      pt.intensity = preset.lanternGlow;
    });

    if (materials?.lanternPaper) {
      materials.lanternPaper.emissive.setHex(preset.lanternEmissive);
      materials.lanternPaper.emissiveIntensity = preset.lanternGlow > 0 ? 1.65 : 0.0;
    }
    if (materials?.latticeDoor) {
      materials.latticeDoor.emissive.setHex(preset.windowEmissive);
      materials.latticeDoor.emissiveIntensity = preset.windowEmissiveIntensity;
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
