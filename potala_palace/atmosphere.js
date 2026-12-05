/**
 * Potala Palace of Lhasa (拉萨布达拉宫 · 3,700m 高原天穹)
 * Four-Mood Poetic Tibetan Plateau Sky, Alpenglow Cloud-Scattering & Dynamic PMREM IBL Rig
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴空 · 高原晴空): Razor-crisp 3,700m sapphire sky & brilliant highland sun igniting white lime walls & 7 gold roofs
 *   - `dusk`  (晚照 · 红山晚照): Deep highland indigo-sapphire vault + Himalayan rose-gold alpenglow `流霞` clouds
 *   - `night` (星夜 · 圣殿星夜): Crystal plateau Milky Way starlight with warm golden floodlights & butter-lamp windows
 *   - `dawn`  (朝霞 · 雪域朝霞): Pure icy-cerulean & rose-pearl snow-peak sunrise over Lhasa Valley morning mist
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const POTALA_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x1d4b82,
    midCoolHex: 0x6292ba,
    midWarmHex: 0xb28ea4,
    horizonCoolHex: 0xcfdbeb,
    horizonWarmHex: 0xf6c6aa,
    cloudCoverage: 0.44,
    cloudOpacity: 0.56,
    horizonMistHeight: 0.115,
  },
  day: {
    // Iconic ultra-pure 3,700m Tibetan highland sapphire zenith!
    zenithHex: 0x164b96,
    midCoolHex: 0x5290d0,
    midWarmHex: 0x6ca4dc,
    horizonCoolHex: 0xd6e4f0,
    horizonWarmHex: 0xe4ebf2,
    cloudCoverage: 0.40,
    cloudOpacity: 0.48,
    horizonMistHeight: 0.088,
  },
  dusk: {
    zenithHex: 0x17325e,
    midCoolHex: 0x426890,
    midWarmHex: 0x926882,
    horizonCoolHex: 0xa8bdd0,
    horizonWarmHex: 0xf2b07c,
    cloudLitHex: 0xffd8a2,
    cloudMidHex: 0xe5927c,
    cloudShadowHex: 0x4d6086,
    cloudCoverage: 0.52,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.105,
  },
  night: {
    zenithHex: 0x040b1a,
    midCoolHex: 0x0c1e3a,
    midWarmHex: 0x14284a,
    horizonCoolHex: 0x172c4a,
    horizonWarmHex: 0x20385a,
    starStrength: 1.0,
    milkyWayStrength: 0.44,
    horizonMistHeight: 0.09,
  },
};

const MOOD_PRESETS = Object.freeze({
  dawn: {
    id: 'dawn',
    fogHex: 0xd2dfec,
    fogDensity: 0.00072,
    sunColor: 0xffe2c2,
    sunIntensity: 2.55,
    sunPos: [185, 62, 145],
    fillColor: 0x92bee8,
    fillIntensity: 0.76,
    bounceColor: 0xd4ba98,
    bounceIntensity: 0.46,
    hemiSky: 0x9ec6ea,
    hemiGround: 0x726456,
    hemiIntensity: 0.88,
    exposure: 1.03,
    floodGlow: 1.2,
    windowEmissive: 0xffab50,
    windowEmissiveIntensity: 0.42,
  },
  day: {
    id: 'day',
    fogHex: 0xd8e4f0,
    fogDensity: 0.00052,
    sunColor: 0xfff4df,
    sunIntensity: 3.25,
    sunPos: [165, 190, 210],
    fillColor: 0x86b6ee,
    fillIntensity: 0.78,
    bounceColor: 0xdec092,
    bounceIntensity: 0.50,
    hemiSky: 0x9ac4f0,
    hemiGround: 0x82705a,
    hemiIntensity: 0.88,
    exposure: 1.02,
    floodGlow: 0.0,
    windowEmissive: 0x000000,
    windowEmissiveIntensity: 0.0,
  },
  dusk: {
    id: 'dusk',
    fogHex: 0xb6c0cf,
    fogDensity: 0.00072,
    sunColor: 0xffbe76,
    sunIntensity: 3.30,
    sunPos: [-195, 68, 175],
    fillColor: 0x7699c6,
    fillIntensity: 0.70,
    bounceColor: 0xd8925c,
    bounceIntensity: 0.52,
    hemiSky: 0x7b9ec4,
    hemiGround: 0x4a3b34,
    hemiIntensity: 0.82,
    exposure: 1.02,
    floodGlow: 2.8,
    windowEmissive: 0xffa84c,
    windowEmissiveIntensity: 0.95,
  },
  night: {
    id: 'night',
    fogHex: 0x12223b,
    fogDensity: 0.00088,
    sunColor: 0x90b4ea,
    sunIntensity: 0.78,
    sunPos: [130, 160, 170],
    fillColor: 0x3b5482,
    fillIntensity: 0.36,
    bounceColor: 0x4c3a2c,
    bounceIntensity: 0.24,
    hemiSky: 0x263c62,
    hemiGround: 0x1a1512,
    hemiIntensity: 0.52,
    exposure: 1.14,
    floodGlow: 8.5,
    windowEmissive: 0xffb04c,
    windowEmissiveIntensity: 1.85,
  },
});

export function createPotalaAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const skyRig = createPoeticSkyRig({
    THREE,
    scene,
    renderer,
    cloudSeed: 6.18,
    paletteOverrides: POTALA_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff4df, 3.25);
  sunLight.position.set(165, 190, 210);
  sunLight.target.position.set(0, 36, 8);
  scene.add(sunLight.target);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 560;
    sunLight.shadow.camera.left = -138;
    sunLight.shadow.camera.right = 138;
    sunLight.shadow.camera.top = 105;
    sunLight.shadow.camera.bottom = -85;
    sunLight.shadow.radius = 2.4;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.032;
  }
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x86b6ee, 0.78);
  fillLight.position.set(-150, 110, 150);
  scene.add(fillLight);

  const bounceLight = new THREE.DirectionalLight(0xdec092, 0.50);
  bounceLight.position.set(0, -45, 110);
  bounceLight.target.position.set(0, 46, 0);
  scene.add(bounceLight.target);
  scene.add(bounceLight);

  const hemiLight = new THREE.HemisphereLight(0x9ac4f0, 0x82705a, 0.88);
  scene.add(hemiLight);

  const floodLights = [];
  const floodSpecs = [
    { pos: [0, 86, 18], color: 0xffd06e, dist: 95 },
    { pos: [-2, 48, 34], color: 0xffa652, dist: 110 },
    { pos: [44, 34, 42], color: 0xffe0aa, dist: 110 },
    { pos: [-46, 34, 40], color: 0xffe0aa, dist: 110 },
    { pos: [0, 16, 78], color: 0xffd288, dist: 90 },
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

    bounceLight.color.setHex(preset.bounceColor);
    bounceLight.intensity = preset.bounceIntensity;

    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    floodLights.forEach((pt) => {
      pt.intensity = preset.floodGlow;
    });

    for (const key of ['whitePalaceWall', 'redPalaceWall']) {
      if (materials?.[key]) {
        materials[key].emissive.setHex(preset.windowEmissive);
        materials[key].emissiveIntensity = preset.windowEmissiveIntensity;
      }
    }

    if (materials?.lanternGlow) {
      materials.lanternGlow.emissiveIntensity =
        preset.id === 'night' ? 2.6 : preset.id === 'dusk' ? 1.45 : preset.id === 'dawn' ? 0.65 : 0.25;
    }
    if (materials?.incenseSmoke) {
      materials.incenseSmoke.color.setHex(
        preset.id === 'night' ? 0x9aa6c2 : preset.id === 'dusk' ? 0xffe4cc : 0xffffff
      );
      materials.incenseSmoke.opacity = preset.id === 'night' ? 0.30 : 0.48;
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
