/**
 * Turpan Emin Minaret & Oasis Mosque (`新疆吐鲁番 · 苏公塔（额敏塔）与绿洲礼拜寺 · 西域流派`)
 * Dual-Time-of-Day Desert & Oasis Atmosphere Engine:
 *   - `day`  (晴昼 · 吐鲁番炽烈晴空、高对比砖雕光影与远山淡尘雾)
 *   - `dusk` (暮色 · 火焰山落日鎏金、深靛霞天与礼拜廊/塔顶镂空铜灯暖光)
 */

import { createPoeticSkyRig } from '../story_and_archive/poetic_atmosphere.js';

export const EMIN_MOODS = ['day', 'dusk'];

const EMIN_SKY_OVERRIDES = {
  day: {
    zenithHex: 0x1a5696,
    midCoolHex: 0x5696c9,
    midWarmHex: 0x8dbbd8,
    horizonCoolHex: 0xd9d8cd,
    horizonWarmHex: 0xf2e3c8,
    sunGlowHex: 0xfff4d6,
    sunDiscStrength: 1.05,
    cloudCoverage: 0.24,
    cloudOpacity: 0.34,
    cloudLitHex: 0xfffaf0,
    cloudMidHex: 0xe8e2d8,
    cloudShadowHex: 0x9eb2c4,
    cirrusStrength: 0.38,
    horizonMistHeight: 0.14,
  },
  dusk: {
    zenithHex: 0x1b2448,
    midCoolHex: 0x4d436c,
    midWarmHex: 0xb95c48,
    horizonCoolHex: 0xc27f62,
    horizonWarmHex: 0xffa452,
    sunGlowHex: 0xffd27a,
    sunDiscStrength: 1.32,
    azimuthFocus: 2.05,
    cloudCoverage: 0.38,
    cloudOpacity: 0.68,
    cloudLitHex: 0xffcf7e,
    cloudMidHex: 0xe37d52,
    cloudShadowHex: 0x453e62,
    cirrusStrength: 0.56,
    horizonMistHeight: 0.16,
    starStrength: 0.14,
  },
};

const MOOD_PRESETS = {
  day: {
    skySlot: 'day',
    fogColor: 0xe2d5bf,
    fogDensity: 0.00138,
    sunColor: 0xfff1d6,
    sunIntensity: 2.75,
    sunPos: [92, 118, 86],
    hemiSky: 0x9ecae8,
    hemiGround: 0x8c6f4b,
    hemiIntensity: 1.12,
    rimColor: 0xf0d6b2,
    rimIntensity: 0.58,
    exposure: 1.02,
    lanternGlow: 0.22,
    windowGlow: 0.12,
    pointGlow: 3.5,
  },
  dusk: {
    skySlot: 'dusk',
    fogColor: 0xc5855c,
    fogDensity: 0.00168,
    sunColor: 0xff9244,
    sunIntensity: 2.62,
    sunPos: [-136, 26, 48],
    hemiSky: 0x9f7486,
    hemiGround: 0x5c3c28,
    hemiIntensity: 0.90,
    rimColor: 0xffb86b,
    rimIntensity: 0.78,
    exposure: 1.04,
    lanternGlow: 2.85,
    windowGlow: 1.55,
    pointGlow: 36.0,
  },
};

export function createEminAtmosphere({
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
    cloudSeed: 41.37,
    paletteOverrides: EMIN_SKY_OVERRIDES,
  });

  const sun = new THREE.DirectionalLight(MOOD_PRESETS.day.sunColor, MOOD_PRESETS.day.sunIntensity);
  sun.position.set(...MOOD_PRESETS.day.sunPos);
  sun.castShadow = !isSoftwareGl;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 360;
    const d = 88;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.00045;
    sun.shadow.normalBias = 0.025;
  }
  scene.add(sun);

  const hemi = new THREE.HemisphereLight(
    MOOD_PRESETS.day.hemiSky,
    MOOD_PRESETS.day.hemiGround,
    MOOD_PRESETS.day.hemiIntensity
  );
  scene.add(hemi);

  const rim = new THREE.DirectionalLight(MOOD_PRESETS.day.rimColor, MOOD_PRESETS.day.rimIntensity);
  rim.position.set(-88, 56, -84);
  scene.add(rim);

  // Warm dusk-reactive accent point lights (no shadow casting to stay within <=1 shadow caster budget)
  const minaretCrownLight = new THREE.PointLight(0xffb55a, 3.5, 30, 1.35);
  minaretCrownLight.position.set(18.2, 33.4, -2.2);
  scene.add(minaretCrownLight);

  const aywanLight = new THREE.PointLight(0xffae4e, 3.5, 42, 1.28);
  aywanLight.position.set(2.2, 5.0, -3.5);
  scene.add(aywanLight);

  const gateLight = new THREE.PointLight(0xffa648, 3.5, 32, 1.32);
  gateLight.position.set(22.2, 6.2, 13.8);
  scene.add(gateLight);

  const fog = new THREE.FogExp2(MOOD_PRESETS.day.fogColor, MOOD_PRESETS.day.fogDensity);
  scene.fog = fog;

  function applyMood(moodName) {
    const key = MOOD_PRESETS[moodName] ? moodName : 'day';
    const p = MOOD_PRESETS[key];
    currentMood = key;

    fog.color.setHex(p.fogColor);
    fog.density = p.fogDensity;

    skyRig.applySkyMood({
      moodId: p.skySlot,
      sunPos: p.sunPos,
      fogHex: p.fogColor,
    });

    sun.color.setHex(p.sunColor);
    sun.intensity = p.sunIntensity;
    sun.position.set(...p.sunPos);

    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;

    rim.color.setHex(p.rimColor);
    rim.intensity = p.rimIntensity;

    minaretCrownLight.intensity = p.pointGlow * 0.92;
    aywanLight.intensity = p.pointGlow * 1.18;
    gateLight.intensity = p.pointGlow * 0.86;

    if (renderer) renderer.toneMappingExposure = p.exposure;
    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternGlow;
      if (materials.windowGlow) materials.windowGlow.emissiveIntensity = p.windowGlow;
      if (materials.mihrabGlow) materials.mihrabGlow.emissiveIntensity = p.windowGlow * 0.9;
    }
    return currentMood;
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: applyMood,
    cycleMood() {
      const idx = (EMIN_MOODS.indexOf(currentMood) + 1) % EMIN_MOODS.length;
      return applyMood(EMIN_MOODS[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
