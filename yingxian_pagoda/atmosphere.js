/**
 * Yingxian Wooden Pagoda (山西应县木塔 · 1056) Four-Mood Poetic Sky, PMREM IBL & Lighting Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴日 · 三晋晴日): Crisp Shanxi Sanggan Plateau autumn sky carving deep Liao dougong reliefs
 *   - `dusk`  (夕照 · 恒山夕照): Cool plateau twilight vault + gilded apricot-rose `流霞` clouds sweeping the 67 m timber pagoda
 *   - `night` (夜灯 · 古刹夜灯): Starry Milky Way frontier night with warm golden Buddha-chamber & temple lantern pools
 *   - `dawn`  (晨雾 · 塞北晨雾): Pale misty celadon-pearl dawn over Fogong Temple & lingering morning incense haze
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const YINGXIAN_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x315880,
    midCoolHex: 0x769cb5,
    midWarmHex: 0xb298a5,
    horizonCoolHex: 0xd5dfd8,
    horizonWarmHex: 0xf4cab0,
    cloudCoverage: 0.46,
    cloudOpacity: 0.56,
    horizonMistHeight: 0.135,
  },
  day: {
    zenithHex: 0x346ca3,
    midCoolHex: 0x79accf,
    midWarmHex: 0x90bad4,
    horizonCoolHex: 0xdfe2da,
    horizonWarmHex: 0xeae5dc,
    cloudCoverage: 0.42,
    cloudOpacity: 0.46,
    horizonMistHeight: 0.105,
  },
  dusk: {
    zenithHex: 0x203b63,
    midCoolHex: 0x4c6f90,
    midWarmHex: 0x926d7f,
    horizonCoolHex: 0xb2c0c6,
    horizonWarmHex: 0xf1b37f,
    cloudLitHex: 0xffd7a0,
    cloudMidHex: 0xe4967d,
    cloudShadowHex: 0x566684,
    cloudCoverage: 0.56,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.12,
  },
  night: {
    zenithHex: 0x060f20,
    midCoolHex: 0x10223e,
    midWarmHex: 0x182e4e,
    horizonCoolHex: 0x1c314b,
    horizonWarmHex: 0x253d59,
  },
};

const MOOD_PRESETS = Object.freeze({
  dawn: {
    id: 'dawn',
    fogHex: 0xd6dfd9,
    fogDensity: 0.00105,
    sunColor: 0xffe2be,
    sunIntensity: 2.15,
    sunPos: [175, 52, 95],
    fillColor: 0xa4c4e4,
    fillIntensity: 0.76,
    hemiSky: 0xaccbe4,
    hemiGround: 0x6e6254,
    hemiIntensity: 0.98,
    exposure: 1.05,
    buddhaGlow: 3.2,
    lanternGlow: 1.4,
    lanternEmissive: 0xffa64a,
  },
  day: {
    id: 'day',
    fogHex: 0xdeded6,
    fogDensity: 0.00076,
    sunColor: 0xfff2dc,
    sunIntensity: 2.85,
    sunPos: [155, 195, 165],
    fillColor: 0x9ec2e8,
    fillIntensity: 0.85,
    hemiSky: 0xc2daf0,
    hemiGround: 0x7b6a56,
    hemiIntensity: 1.05,
    exposure: 1.05,
    buddhaGlow: 2.6,
    lanternGlow: 0.0,
    lanternEmissive: 0x000000,
  },
  dusk: {
    id: 'dusk',
    fogHex: 0xbcc0c7,
    fogDensity: 0.00096,
    sunColor: 0xffbe76,
    sunIntensity: 2.95,
    sunPos: [-210, 60, 130],
    fillColor: 0x7d9dc4,
    fillIntensity: 0.72,
    hemiSky: 0x809ec0,
    hemiGround: 0x4c3f38,
    hemiIntensity: 0.88,
    exposure: 1.03,
    buddhaGlow: 3.8,
    lanternGlow: 2.8,
    lanternEmissive: 0xffa446,
  },
  night: {
    id: 'night',
    fogHex: 0x16243a,
    fogDensity: 0.00108,
    sunColor: 0x92b4e4,
    sunIntensity: 0.78,
    sunPos: [120, 145, -135],
    fillColor: 0x3e5682,
    fillIntensity: 0.38,
    hemiSky: 0x2c4268,
    hemiGround: 0x1c1816,
    hemiIntensity: 0.58,
    exposure: 1.12,
    buddhaGlow: 5.2,
    lanternGlow: 5.4,
    lanternEmissive: 0xffb354,
  },
});

export function createYingxianAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 4.12,
    paletteOverrides: YINGXIAN_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff2dc, 2.85);
  sunLight.position.set(155, 195, 165);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 520;
    sunLight.shadow.camera.left = -135;
    sunLight.shadow.camera.right = 135;
    sunLight.shadow.camera.top = 145;
    sunLight.shadow.camera.bottom = -125;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.04;
  }
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x9ec2e8, 0.85);
  fillLight.position.set(-140, 105, -140);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xc2daf0, 0x7b6a56, 1.05);
  scene.add(hemiLight);

  const buddhaLight = new THREE.PointLight(0xffc36e, 2.6, 30, 1.5);
  buddhaLight.position.set(0, 11.4, 5.6);
  scene.add(buddhaLight);

  const buddhaRimLight = new THREE.PointLight(0xffaa44, 1.5, 22, 1.6);
  buddhaRimLight.position.set(0, 14.2, -2.2);
  scene.add(buddhaRimLight);

  const lanternLights = [];
  const lanternCoords = [
    [0, 11.8, 22.0],
    [0, 34.0, 18.0],
    [0, 7.5, 56.0],
    [0, 9.5, 78.0],
    [0, 11.0, -68.0],
  ];
  for (const [x, y, z] of lanternCoords) {
    const pt = new THREE.PointLight(0xffab52, 0.0, 76, 1.5);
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

    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    buddhaLight.intensity = preset.buddhaGlow;
    buddhaRimLight.intensity = preset.buddhaGlow * 0.62;
    lanternLights.forEach((pt) => {
      pt.intensity = preset.lanternGlow;
    });

    if (materials?.lanternPaper) {
      materials.lanternPaper.emissive.setHex(preset.lanternEmissive);
      materials.lanternPaper.emissiveIntensity = preset.lanternGlow > 0 ? 1.4 : 0.0;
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
