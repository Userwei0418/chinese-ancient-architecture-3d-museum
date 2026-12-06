/**
 * Inner Mongolia Baotou Wudangzhao Monastery (`内蒙古包头 · 五当召 / 广觉寺 · 漠南流派`)
 * Four-Mood Yinshan Mountain Plateau Sky, Cloud-Scattering & Dynamic PMREM IBL Engine
 *
 * Moods (`day` default -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴昼 · 阴山晴雪): High-clarity Mongolian plateau azure sky, crisp sunlight sculpting white & ochre halls
 *   - `dusk`  (落霞 · 大漠长河): Warm golden-amber steppe sunset sweeping across the terraced amphitheater
 *   - `night` (星汉 · 草原佛灯): Starlit plateau night with glowing Tibetan butter-lamp windows & illuminated white stupas
 *   - `dawn`  (晨曦 · 五当晓雾): Apricot-rose sunrise piercing cool granite valley morning mist
 */

import { createPoeticSkyRig } from '../story_and_archive/poetic_atmosphere.js';

export const WUDANG_MOOD_ORDER = ['day', 'dusk', 'night', 'dawn'];

const WUDANG_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2a496f,
    midCoolHex: 0x7195b5,
    midWarmHex: 0xd5a394,
    horizonCoolHex: 0xd7dfe2,
    horizonWarmHex: 0xfbd3a4,
    cloudLitHex: 0xffebd0,
    cloudMidHex: 0xe2beb8,
    cloudShadowHex: 0x7a8ca6,
    cloudCoverage: 0.46,
    cloudOpacity: 0.62,
    horizonMistHeight: 0.16,
  },
  day: {
    // High-altitude Inner Mongolian Yinshan crystal-blue sky
    zenithHex: 0x1a5396,
    midCoolHex: 0x4f90c8,
    midWarmHex: 0x7cb2dc,
    horizonCoolHex: 0xd2e2ea,
    horizonWarmHex: 0xedeae0,
    cloudCoverage: 0.36,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.10,
  },
  dusk: {
    // Steppe sunset igniting the white Tibetan facades
    zenithHex: 0x1b2d54,
    midCoolHex: 0x4a5d84,
    midWarmHex: 0xc06d5c,
    horizonCoolHex: 0xb6b0bc,
    horizonWarmHex: 0xffa452,
    sunGlowHex: 0xffe29f,
    sunDiscStrength: 1.32,
    azimuthFocus: 2.0,
    cloudCoverage: 0.50,
    cloudOpacity: 0.76,
    cloudLitHex: 0xffd38a,
    cloudMidHex: 0xeb8458,
    cloudShadowHex: 0x4c5474,
    cirrusStrength: 0.58,
    horizonMistHeight: 0.13,
    starStrength: 0.12,
  },
  night: {
    // Crisp Mongolian highland starlit vault
    zenithHex: 0x050d1e,
    midCoolHex: 0x0d1e3a,
    midWarmHex: 0x152b4c,
    horizonCoolHex: 0x182e4c,
    horizonWarmHex: 0x22395a,
    sunGlowHex: 0xe6f0ff,
    sunDiscStrength: 0.95,
    horizonMistHeight: 0.10,
    starStrength: 0.95,
  },
};

const MOOD_PRESETS = {
  day: {
    fogColor: 0xd6e1e6,
    fogDensity: 0.00122,
    sunColor: 0xfff5e4,
    sunIntensity: 2.68,
    sunPos: [108, 136, 98],
    hemiSky: 0xb5daf6,
    hemiGround: 0x575246,
    hemiIntensity: 1.12,
    rimColor: 0xe4f0fa,
    rimIntensity: 0.62,
    exposure: 1.02,
    windowEmissive: 0.24,
    lanternEmissive: 0.35,
    plaqueEmissive: 0.14,
    emberEmissive: 1.2,
    mistOpacity: 0.05,
    waterColor: 0xe6f4f7,
    stupaGlow: 0,
    plazaGlow: 0,
    dongkuorGlow: 0,
  },
  dusk: {
    fogColor: 0xcba996,
    fogDensity: 0.00162,
    sunColor: 0xffad58,
    sunIntensity: 2.75,
    sunPos: [-168, 36, 74],
    hemiSky: 0x8698be,
    hemiGround: 0x563d2d,
    hemiIntensity: 0.98,
    rimColor: 0x9cb4db,
    rimIntensity: 0.72,
    exposure: 1.05,
    windowEmissive: 1.55,
    lanternEmissive: 1.85,
    plaqueEmissive: 0.36,
    emberEmissive: 2.2,
    mistOpacity: 0.14,
    waterColor: 0xd8b8a8,
    stupaGlow: 14,
    plazaGlow: 16,
    dongkuorGlow: 14,
  },
  night: {
    fogColor: 0x132238,
    fogDensity: 0.00188,
    sunColor: 0x9ec0ea,
    sunIntensity: 0.72,
    sunPos: [-82, 118, 86],
    hemiSky: 0x2b456b,
    hemiGround: 0x1a1715,
    hemiIntensity: 0.56,
    rimColor: 0x6c90c2,
    rimIntensity: 0.45,
    exposure: 1.08,
    windowEmissive: 2.85,
    lanternEmissive: 3.25,
    plaqueEmissive: 0.68,
    emberEmissive: 3.1,
    mistOpacity: 0.04,
    waterColor: 0x60829c,
    stupaGlow: 36,
    plazaGlow: 42,
    dongkuorGlow: 34,
  },
  dawn: {
    fogColor: 0xd9d3cb,
    fogDensity: 0.00192,
    sunColor: 0xffdbb2,
    sunIntensity: 2.22,
    sunPos: [158, 44, 68],
    hemiSky: 0xaac4de,
    hemiGround: 0x544b40,
    hemiIntensity: 1.04,
    rimColor: 0xdbe7f4,
    rimIntensity: 0.58,
    exposure: 1.03,
    windowEmissive: 0.95,
    lanternEmissive: 1.25,
    plaqueEmissive: 0.24,
    emberEmissive: 1.8,
    mistOpacity: 0.24,
    waterColor: 0xdce4e6,
    stupaGlow: 10,
    plazaGlow: 10,
    dongkuorGlow: 8,
  },
};

export function createWudangAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl }) {
  const fog = new THREE.FogExp2(MOOD_PRESETS.day.fogColor, MOOD_PRESETS.day.fogDensity);
  scene.fog = fog;

  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 41.82,
    paletteOverrides: WUDANG_SKY_OVERRIDES,
  });

  // 3-Point Mountain Lighting Rig (1 shadow caster + hemisphere + cool back rim)
  const sunLight = new THREE.DirectionalLight(MOOD_PRESETS.day.sunColor, MOOD_PRESETS.day.sunIntensity);
  sunLight.position.set(...MOOD_PRESETS.day.sunPos);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 15;
    sunLight.shadow.camera.far = 360;
    const d = 92;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.00045;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(
    MOOD_PRESETS.day.hemiSky,
    MOOD_PRESETS.day.hemiGround,
    MOOD_PRESETS.day.hemiIntensity
  );
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(MOOD_PRESETS.day.rimColor, MOOD_PRESETS.day.rimIntensity);
  rimLight.position.set(-96, 68, -110);
  scene.add(rimLight);

  // Subtle architectural night/dusk accent lights (non-shadow-casting for high perf)
  const stupaGlowLight = new THREE.PointLight(0xffb95c, 0, 56, 1.45);
  stupaGlowLight.position.set(0, 23.5, -31.0);
  scene.add(stupaGlowLight);

  const plazaGlowLight = new THREE.PointLight(0xffaa48, 0, 62, 1.45);
  plazaGlowLight.position.set(0, 12.2, 26.5);
  scene.add(plazaGlowLight);

  const dongkuorGlowLight = new THREE.PointLight(0xffbe62, 0, 52, 1.45);
  dongkuorGlowLight.position.set(23, 15.5, 11.5);
  scene.add(dongkuorGlowLight);

  let currentMood = 'day';

  function applyMood(moodId) {
    const id = MOOD_PRESETS[moodId] ? moodId : 'day';
    currentMood = id;
    const p = MOOD_PRESETS[id];

    fog.color.setHex(p.fogColor);
    fog.density = p.fogDensity;

    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    sunLight.position.set(...p.sunPos);

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimIntensity;

    stupaGlowLight.intensity = p.stupaGlow;
    plazaGlowLight.intensity = p.plazaGlow;
    dongkuorGlowLight.intensity = p.dongkuorGlow;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.windowGlow) materials.windowGlow.emissiveIntensity = p.windowEmissive;
      if (materials.lanternGlass) materials.lanternGlass.emissiveIntensity = p.lanternEmissive;
      if (materials.guangjuesiPlaque) materials.guangjuesiPlaque.emissiveIntensity = p.plaqueEmissive;
      if (materials.emberGlow) materials.emberGlow.emissiveIntensity = p.emberEmissive;
      if (materials.valleyMist) materials.valleyMist.opacity = p.mistOpacity;
      if (materials.creekWater) materials.creekWater.color.setHex(p.waterColor);
    }

    skyRig.applySkyMood({
      moodId: currentMood,
      sunPos: p.sunPos,
      fogHex: p.fogColor,
    });
  }

  function cycleMood() {
    const idx = WUDANG_MOOD_ORDER.indexOf(currentMood);
    const next = WUDANG_MOOD_ORDER[(idx + 1) % WUDANG_MOOD_ORDER.length];
    applyMood(next);
    return next;
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: applyMood,
    cycleMood,
    update(dt) {
      if (typeof skyRig.update === 'function') skyRig.update(dt);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
