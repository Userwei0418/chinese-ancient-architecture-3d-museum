/**
 * Chengyang Yongji Wind-and-Rain Bridge & Dong Drum Tower Village
 * (`广西三江 · 程阳永济风雨桥与侗寨鼓楼` 四时侗乡林溪天光水色与廊桥渔火照明系统)
 *
 * Moods (`day` -> `dusk` -> `night` -> `dawn`):
 *   - `day`   (晴翠 · 侗乡晴翠): Crisp subtropical morning light over jade-green karst peaks, fir bridge pavilions & emerald Linxi River
 *   - `dusk`  (夕照 · 风雨夕照): Translucent karst twilight slate-cerulean vault + gilded apricot-rose `流霞` glinting on bamboo waterwheels
 *   - `night` (渔火 · 廊桥渔火): Starlit Sanjiang valley night illuminated by 44 warm Dong brocade lanterns, clan hearth fire & fisherman rafts
 *   - `dawn`  (溪雾 · 林溪晨雾): Misty pearl-celadon river fog drifting beneath the 5 bridge pavilions & gentle eastern karst sunrise
 */

import { createPoeticSkyRig, DEFAULT_MOOD_ORDER } from '../story_and_archive/poetic_atmosphere.js';

const CHENGYANG_SKY_OVERRIDES = {
  dawn: {
    zenithHex: 0x2e5b7e,
    midCoolHex: 0x749fb6,
    midWarmHex: 0xac95a5,
    horizonCoolHex: 0xcfe2df,
    horizonWarmHex: 0xf4ccb0,
    cloudCoverage: 0.54,
    cloudOpacity: 0.66,
    horizonMistHeight: 0.145,
    groundBounceHex: 0x465a46,
  },
  day: {
    zenithHex: 0x2d699f,
    midCoolHex: 0x71a8cb,
    midWarmHex: 0x89b7d2,
    horizonCoolHex: 0xd5e6e0,
    horizonWarmHex: 0xe6efe6,
    cloudCoverage: 0.48,
    cloudOpacity: 0.54,
    horizonMistHeight: 0.115,
    groundBounceHex: 0x4b5d46,
  },
  dusk: {
    zenithHex: 0x1e395d,
    midCoolHex: 0x496e8c,
    midWarmHex: 0x8f6b80,
    horizonCoolHex: 0xadc0c6,
    horizonWarmHex: 0xf0b280,
    cloudLitHex: 0xffd6a0,
    cloudMidHex: 0xe3967e,
    cloudShadowHex: 0x556484,
    cloudCoverage: 0.56,
    cloudOpacity: 0.78,
    horizonMistHeight: 0.12,
    groundBounceHex: 0x42423c,
  },
  night: {
    zenithHex: 0x061021,
    midCoolHex: 0x10243f,
    midWarmHex: 0x172f4e,
    horizonCoolHex: 0x1b344f,
    horizonWarmHex: 0x243f5d,
    groundBounceHex: 0x15201c,
  },
};

const MOOD_PRESETS = {
  dawn: {
    fogColor: 0xd1e2df,
    fogDensity: 0.00175,
    sunColor: 0xffe4c4,
    sunIntensity: 1.98,
    sunPos: [114, 48, 82],
    hemiSky: 0xa6cde2,
    hemiGround: 0x475a42,
    hemiIntensity: 1.04,
    rimColor: 0xd6eae6,
    rimIntensity: 0.52,
    exposure: 1.05,
    lanternEmissive: 0.90,
    windowEmissive: 0.36,
    mistOpacity: 0.22,
    waterColor: 0x25645c,
    bridgeWarmGlow: 10,
    drumHearthGlow: 15,
  },
  day: {
    fogColor: 0xd5e5de,
    fogDensity: 0.00145,
    sunColor: 0xfff7e4,
    sunIntensity: 2.26,
    sunPos: [98, 108, 86],
    hemiSky: 0xaad4eb,
    hemiGround: 0x4b5d43,
    hemiIntensity: 1.06,
    rimColor: 0xdff0e8,
    rimIntensity: 0.52,
    exposure: 1.06,
    lanternEmissive: 0.36,
    windowEmissive: 0.16,
    mistOpacity: 0.14,
    waterColor: 0x24655c,
    bridgeWarmGlow: 6,
    drumHearthGlow: 12,
  },
  dusk: {
    fogColor: 0xb8c1c8,
    fogDensity: 0.00158,
    sunColor: 0xffbe76,
    sunIntensity: 2.38,
    sunPos: [-118, 40, 78],
    hemiSky: 0x7ea0c2,
    hemiGround: 0x403930,
    hemiIntensity: 0.90,
    rimColor: 0x92b4d8,
    rimIntensity: 0.60,
    exposure: 1.04,
    lanternEmissive: 1.85,
    windowEmissive: 0.88,
    mistOpacity: 0.17,
    waterColor: 0x285460,
    bridgeWarmGlow: 18,
    drumHearthGlow: 24,
  },
  night: {
    fogColor: 0x112238,
    fogDensity: 0.00172,
    sunColor: 0x96b8e6,
    sunIntensity: 0.88,
    sunPos: [84, 116, 72],
    hemiSky: 0x385884,
    hemiGround: 0x161e1a,
    hemiIntensity: 0.60,
    rimColor: 0x729ad4,
    rimIntensity: 0.48,
    exposure: 1.05,
    lanternEmissive: 3.35,
    windowEmissive: 1.65,
    mistOpacity: 0.09,
    waterColor: 0x12303a,
    bridgeWarmGlow: 34,
    drumHearthGlow: 38,
  },
};

export function createChengyangBridgeAtmosphere({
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
    cloudSeed: 12.84,
    paletteOverrides: CHENGYANG_SKY_OVERRIDES,
  });

  const sunLight = new THREE.DirectionalLight(0xfff7e4, 2.26);
  sunLight.position.set(98, 108, 86);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    sunLight.shadow.camera.left = -88;
    sunLight.shadow.camera.right = 88;
    sunLight.shadow.camera.top = 78;
    sunLight.shadow.camera.bottom = -78;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xaad4eb, 0x4b5d43, 1.06);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xdff0e8, 0.52);
  rimLight.position.set(-112, 82, -92);
  scene.add(rimLight);

  const centralPavilionLight = new THREE.PointLight(0xffa447, 6, 36, 1.35);
  centralPavilionLight.position.set(0, 7.2, 0);
  scene.add(centralPavilionLight);

  const westSpanLight = new THREE.PointLight(0xff9c3f, 6, 30, 1.4);
  westSpanLight.position.set(-22, 6.8, 0);
  scene.add(westSpanLight);

  const eastSpanLight = new THREE.PointLight(0xff9c3f, 6, 30, 1.4);
  eastSpanLight.position.set(22, 6.8, 0);
  scene.add(eastSpanLight);

  const drumHearthLight = new THREE.PointLight(0xff8e36, 12, 34, 1.35);
  drumHearthLight.position.set(-56.5, 4.8, -18.0);
  scene.add(drumHearthLight);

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

    centralPavilionLight.intensity = p.bridgeWarmGlow;
    westSpanLight.intensity = p.bridgeWarmGlow * 0.82;
    eastSpanLight.intensity = p.bridgeWarmGlow * 0.82;
    drumHearthLight.intensity = p.drumHearthGlow;

    renderer.toneMappingExposure = p.exposure;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.valleyMist) materials.valleyMist.opacity = p.mistOpacity;
      if (materials.linxiWater) materials.linxiWater.color.setHex(p.waterColor);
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
