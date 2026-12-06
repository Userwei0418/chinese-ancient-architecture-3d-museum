/**
 * Qinghai Ta'er Monastery / Kumbum Monastery (`青海西宁 · 塔尔寺大金瓦殿与八宝如意塔 · 河湟流派`)
 * Three-Time-of-Day Plateau Atmosphere Engine (`atmosphere.js`):
 *   - `mist`  (晨雾 · 莲花山晨岚初散、暖金低角度日光破雾与煨桑青烟)
 *   - `day`   (晴昼 · 青海 2,650m 高原澄澈蓝天、孔雀绿琉璃壁与鎏金铜瓦耀日)
 *   - `night` (夜灯 · 莲花山星月朗夜、千盏酥油铜灯暖光与煨桑暗红炭火)
 */

import { createPoeticSkyRig } from '../story_and_archive/poetic_atmosphere.js';

export const TAER_MOODS = ['mist', 'day', 'night'];

const TAER_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x355c82,
    midCoolHex: 0x7c9fb6,
    midWarmHex: 0xbfa3ac,
    horizonCoolHex: 0xd4e2e6,
    horizonWarmHex: 0xf7d2a8,
    sunGlowHex: 0xffe9c2,
    sunDiscStrength: 0.88,
    cloudCoverage: 0.56,
    cloudOpacity: 0.68,
    cloudLitHex: 0xffe6c6,
    cloudMidHex: 0xdcd2d8,
    cloudShadowHex: 0x869cb0,
    cirrusStrength: 0.42,
    horizonMistHeight: 0.22,
    starStrength: 0.04,
  },
  day: {
    zenithHex: 0x164a8c,
    midCoolHex: 0x4586c4,
    midWarmHex: 0x6ea6d6,
    horizonCoolHex: 0xcbe0eb,
    horizonWarmHex: 0xe6efe9,
    sunGlowHex: 0xfff8e6,
    sunDiscStrength: 0.92,
    cloudCoverage: 0.36,
    cloudOpacity: 0.46,
    cloudLitHex: 0xffffff,
    cloudMidHex: 0xeaf2f8,
    cloudShadowHex: 0x90aec8,
    cirrusStrength: 0.45,
    horizonMistHeight: 0.11,
  },
  night: {
    zenithHex: 0x050c1d,
    midCoolHex: 0x0d1e3b,
    midWarmHex: 0x162b4d,
    horizonCoolHex: 0x1c314f,
    horizonWarmHex: 0x283f5e,
    sunGlowHex: 0xdbe9ff,
    sunDiscStrength: 0.72,
    cloudCoverage: 0.28,
    cloudOpacity: 0.32,
    cloudLitHex: 0x7e99be,
    cloudMidHex: 0x334768,
    cloudShadowHex: 0x121d32,
    horizonMistHeight: 0.12,
    starStrength: 0.95,
    milkyWayStrength: 0.36,
  },
};

const MOOD_PRESETS = {
  mist: {
    skySlot: 'dawn',
    fogColor: 0xd8d7d0,
    fogDensity: 0.00245,
    sunColor: 0xffd79e,
    sunIntensity: 2.38,
    sunPos: [115, 42, 76],
    hemiSky: 0xb7cad8,
    hemiGround: 0x6c614c,
    hemiIntensity: 1.08,
    rimColor: 0xffe4bd,
    rimIntensity: 0.62,
    exposure: 1.03,
    windowGlow: 0.48,
    butterLampGlow: 1.15,
    emberGlow: 1.05,
    smokeOpacity: 0.50,
    pointGlow: 10.5,
  },
  day: {
    skySlot: 'day',
    fogColor: 0xcfe0e8,
    fogDensity: 0.00125,
    sunColor: 0xfff5e0,
    sunIntensity: 2.85,
    sunPos: [88, 124, 92],
    hemiSky: 0x96c8f0,
    hemiGround: 0x6f6c54,
    hemiIntensity: 1.14,
    rimColor: 0xf4e4c4,
    rimIntensity: 0.54,
    exposure: 1.02,
    windowGlow: 0.14,
    butterLampGlow: 0.45,
    emberGlow: 0.65,
    smokeOpacity: 0.38,
    pointGlow: 3.5,
  },
  night: {
    skySlot: 'night',
    fogColor: 0x132036,
    fogDensity: 0.00195,
    sunColor: 0x9ec0f0,
    sunIntensity: 0.72,
    sunPos: [-96, 86, -68],
    hemiSky: 0x2c4775,
    hemiGround: 0x1c1714,
    hemiIntensity: 0.48,
    rimColor: 0x769cd4,
    rimIntensity: 0.45,
    exposure: 1.12,
    windowGlow: 2.15,
    butterLampGlow: 3.60,
    emberGlow: 2.85,
    smokeOpacity: 0.28,
    pointGlow: 42.0,
  },
};

export function createTaerAtmosphere({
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
    cloudSeed: 73.19,
    paletteOverrides: TAER_SKY_OVERRIDES,
  });

  const sun = new THREE.DirectionalLight(MOOD_PRESETS.day.sunColor, MOOD_PRESETS.day.sunIntensity);
  sun.position.set(...MOOD_PRESETS.day.sunPos);
  sun.castShadow = !isSoftwareGl;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 380;
    const d = 96;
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
  rim.position.set(-92, 60, -88);
  scene.add(rim);

  // Night & mist butter-lamp & incense-burner warm point lights (zero extra shadow casters)
  const goldenHallLight = new THREE.PointLight(0xffb44c, 3.5, 48, 1.30);
  goldenHallLight.position.set(8.5, 14.5, -6.8);
  scene.add(goldenHallLight);

  const stupaRowLight = new THREE.PointLight(0xffae42, 3.5, 48, 1.28);
  stupaRowLight.position.set(0, 6.4, 30.5);
  scene.add(stupaRowLight);

  const sutraHallLight = new THREE.PointLight(0xffa43c, 3.5, 44, 1.32);
  sutraHallLight.position.set(-26.5, 10.5, -0.5);
  scene.add(sutraHallLight);

  const smallHallLight = new THREE.PointLight(0xffb648, 3.0, 34, 1.35);
  smallHallLight.position.set(34.5, 12.2, -15.5);
  scene.add(smallHallLight);

  const burnerLight = new THREE.PointLight(0xff6b24, 3.5, 26, 1.42);
  burnerLight.position.set(-1.8, 6.8, 13.8);
  scene.add(burnerLight);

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

    goldenHallLight.intensity = p.pointGlow * 1.18;
    stupaRowLight.intensity = p.pointGlow * 0.96;
    sutraHallLight.intensity = p.pointGlow * 1.05;
    smallHallLight.intensity = p.pointGlow * 0.88;
    burnerLight.intensity = p.pointGlow * 0.86;

    if (renderer) renderer.toneMappingExposure = p.exposure;
    if (materials) {
      if (materials.windowGlow) materials.windowGlow.emissiveIntensity = p.windowGlow;
      if (materials.butterLampGlow) materials.butterLampGlow.emissiveIntensity = p.butterLampGlow;
      if (materials.emberGlow) materials.emberGlow.emissiveIntensity = p.emberGlow;
      if (materials.incenseSmoke) materials.incenseSmoke.opacity = p.smokeOpacity;
    }
    return currentMood;
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: applyMood,
    cycleMood() {
      const idx = (TAER_MOODS.indexOf(currentMood) + 1) % TAER_MOODS.length;
      return applyMood(TAER_MOODS[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
