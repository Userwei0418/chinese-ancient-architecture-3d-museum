/**
 * Forbidden City Physical Lighting Rig & Beijing Four-Mood Poetic Sky Controller
 * (`北京紫禁城 · 四时宫阙天光云影与动态环境反射系统`)
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (朝晖 · 明朗朝晖): Crisp Beijing autumn azure-celadon sky & golden sunlight over yellow glazed roofs
 *   - `dusk`  (夕照 · 紫禁夕照): Poetic twilight Prussian-cerulean vault + gilded apricot-rose `流霞` clouds + raking sunset
 *   - `night` (夜色 · 宫灯夜色): Velvety midnight sapphire sky, Milky Way & warm imperial palace lanterns along the axis
 *   - `dawn`  (晓雾 · 金水晓雾): Misty pearl-celadon & pale lotus-rose morning haze rising over the Golden Water Bridges
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const FORBIDDEN_CITY_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x31587d,
    midCoolHex: 0x789cb4,
    midWarmHex: 0xb298a6,
    horizonCoolHex: 0xd2dde0,
    horizonWarmHex: 0xf4cab0,
    cloudCoverage: 0.48,
    cloudOpacity: 0.58,
    horizonMistHeight: 0.135,
  },
  day: {
    zenithHex: 0x2f689e,
    midCoolHex: 0x76a8cb,
    midWarmHex: 0x8eb8d2,
    horizonCoolHex: 0xdde4e0,
    horizonWarmHex: 0xeae7df,
    cloudCoverage: 0.42,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.105,
  },
  dusk: {
    zenithHex: 0x1f3a60,
    midCoolHex: 0x4b6e8e,
    midWarmHex: 0x916d80,
    horizonCoolHex: 0xb0c0c8,
    horizonWarmHex: 0xf0b480,
    cloudLitHex: 0xffd7a0,
    cloudMidHex: 0xe3967e,
    cloudShadowHex: 0x566685,
    cloudCoverage: 0.55,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.12,
  },
  night: {
    zenithHex: 0x071022,
    midCoolHex: 0x12243f,
    midWarmHex: 0x193050,
    horizonCoolHex: 0x1f344f,
    horizonWarmHex: 0x27405e,
    horizonMistHeight: 0.105,
  },
};

export const PALACE_MOOD_PRESETS = Object.freeze({
  dawn: {
    exposure: 1.05,
    fogColor: 0xd4dee0,
    fogNear: 280,
    fogFar: 1220,
    sunPos: [260, 72, 145],
    sunColor: 0xffe2bf,
    sunIntensity: 2.25,
    hemiSky: 0xa8c6dc,
    hemiGround: 0x8e8274,
    hemiIntensity: 0.92,
    rimPos: [-200, 120, -165],
    rimColor: 0xd0e2f0,
    rimIntensity: 0.52,
    lanternIntensity: 48,
  },
  day: {
    exposure: 1.05,
    fogColor: 0xdde3df,
    fogNear: 330,
    fogFar: 1380,
    sunPos: [210, 250, 220],
    sunColor: 0xfff5e4,
    sunIntensity: 2.82,
    hemiSky: 0xcbe0f0,
    hemiGround: 0xb5a590,
    hemiIntensity: 0.94,
    rimPos: [-190, 140, -180],
    rimColor: 0xd5e4f0,
    rimIntensity: 0.52,
    lanternIntensity: 0,
  },
  dusk: {
    exposure: 1.05,
    fogColor: 0xbcc0c8,
    fogNear: 290,
    fogFar: 1240,
    sunPos: [-340, 82, 175],
    sunColor: 0xffc07a,
    sunIntensity: 2.95,
    hemiSky: 0x7f9ec0,
    hemiGround: 0x6a584e,
    hemiIntensity: 0.84,
    rimPos: [220, 120, -160],
    rimColor: 0x90b0d4,
    rimIntensity: 0.52,
    lanternIntensity: 95,
  },
  night: {
    exposure: 1.12,
    fogColor: 0x18283e,
    fogNear: 250,
    fogFar: 1120,
    sunPos: [-180, 235, 190],
    sunColor: 0xa6c4ec,
    sunIntensity: 0.86,
    hemiSky: 0x385278,
    hemiGround: 0x221f1d,
    hemiIntensity: 0.58,
    rimPos: [180, 120, -180],
    rimColor: 0x6f94c4,
    rimIntensity: 0.40,
    lanternIntensity: 320,
  },
});

export function createPalaceAtmosphere({ THREE, scene, renderer, isSoftwareGl = false }) {
  const group = new THREE.Group();
  group.name = 'forbidden_city_atmosphere';
  scene.add(group);

  if (renderer && renderer.shadowMap) {
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 1.42,
    paletteOverrides: FORBIDDEN_CITY_SKY_OVERRIDES,
  });

  scene.fog = new THREE.Fog(
    PALACE_MOOD_PRESETS.day.fogColor,
    PALACE_MOOD_PRESETS.day.fogNear,
    PALACE_MOOD_PRESETS.day.fogFar
  );

  // Key Sunlight / Moonlight with tight shadow bounds over the central axis
  const sunLight = new THREE.DirectionalLight(
    PALACE_MOOD_PRESETS.day.sunColor,
    PALACE_MOOD_PRESETS.day.sunIntensity
  );
  sunLight.position.set(...PALACE_MOOD_PRESETS.day.sunPos);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 900;
    sunLight.shadow.camera.left = -240;
    sunLight.shadow.camera.right = 240;
    sunLight.shadow.camera.top = 260;
    sunLight.shadow.camera.bottom = -260;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.04;
  }
  sunLight.target.position.set(0, 8, -30);
  group.add(sunLight, sunLight.target);

  const hemiLight = new THREE.HemisphereLight(
    PALACE_MOOD_PRESETS.day.hemiSky,
    PALACE_MOOD_PRESETS.day.hemiGround,
    PALACE_MOOD_PRESETS.day.hemiIntensity
  );
  group.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(
    PALACE_MOOD_PRESETS.day.rimColor,
    PALACE_MOOD_PRESETS.day.rimIntensity
  );
  rimLight.position.set(...PALACE_MOOD_PRESETS.day.rimPos);
  group.add(rimLight);

  // Real Palace Lantern PointLights along the Imperial Axis (active at Dawn, Dusk & Night)
  const lanternCoords = [
    [0, 18, 16],     // Taihedian Forecourt
    [-22, 16, 12],   // Taihedian West Eave
    [22, 16, 12],    // Taihedian East Eave
    [0, 15, 96],     // Gate of Supreme Harmony
    [0, 19, 158],    // Meridian Gate Courtyard
    [0, 14, -148],   // Palace of Heavenly Purity
  ];
  const lanternLights = lanternCoords.map(([x, y, z]) => {
    const pt = new THREE.PointLight(0xffba63, 0, 130, 1.8);
    pt.position.set(x, y, z);
    group.add(pt);
    return pt;
  });

  let currentMood = 'day';

  function applyMood(moodName) {
    const key = DEFAULT_MOOD_ORDER.includes(moodName) ? moodName : 'day';
    currentMood = key;
    const p = PALACE_MOOD_PRESETS[key];

    if (scene.fog) {
      scene.fog.color.setHex(p.fogColor);
      scene.fog.near = p.fogNear;
      scene.fog.far = p.fogFar;
    }

    skyRig.applySkyMood({
      moodId: currentMood,
      sunPos: p.sunPos,
      fogHex: p.fogColor,
    });

    sunLight.position.set(...p.sunPos);
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    rimLight.position.set(...p.rimPos);
    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimIntensity;

    for (const pt of lanternLights) {
      pt.intensity = p.lanternIntensity;
    }

    if (renderer) {
      renderer.toneMappingExposure = p.exposure;
    }

    return currentMood;
  }

  applyMood('day');

  return {
    setMood: applyMood,
    getMood: () => currentMood,
    cycleMood: () => {
      const idx = (DEFAULT_MOOD_ORDER.indexOf(currentMood) + 1) % DEFAULT_MOOD_ORDER.length;
      return applyMood(DEFAULT_MOOD_ORDER[idx]);
    },
    dispose() {
      skyRig.dispose();
    },
  };
}
