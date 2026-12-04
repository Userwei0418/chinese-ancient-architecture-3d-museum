/**
 * Temple of Heaven (北京天坛 · 1420) Procedural Sky, PMREM Environment & Lighting Rig
 *
 * Three curated Beijing sacrificial lighting moods (`day`, `dusk`, `night`) with
 * warm ceremonial lantern PointLights positioned at the Hall of Prayer (祈年殿),
 * Imperial Vault of Heaven (皇穹宇), and Circular Mound Altar (圜丘坛).
 */

const MOOD_PRESETS = Object.freeze({
  day: {
    id: 'day',
    exposure: 1.08,
    skyTop: [0.22, 0.45, 0.78],
    skyHorizon: [0.80, 0.85, 0.90],
    groundTint: [0.58, 0.56, 0.50],
    fogColor: 0xd0d9e0,
    fogNear: 360,
    fogFar: 1380,
    sunPos: [155, 195, 130],
    sunColor: 0xfff5e4,
    sunIntensity: 3.1,
    hemiSky: 0xd8e8fa,
    hemiGround: 0x867c6a,
    hemiIntensity: 1.12,
    fillColor: 0xb7d1ee,
    fillIntensity: 0.65,
    lanternIntensity: 0.0,
    lanternEmissive: 0x3b2c12,
    lanternEmissiveStrength: 0.15,
  },
  dusk: {
    id: 'dusk',
    exposure: 1.05,
    skyTop: [0.16, 0.24, 0.46],
    skyHorizon: [0.92, 0.56, 0.34],
    groundTint: [0.36, 0.28, 0.24],
    fogColor: 0xd89d72,
    fogNear: 310,
    fogFar: 1220,
    sunPos: [-220, 62, 135],
    sunColor: 0xffa65c,
    sunIntensity: 3.4,
    hemiSky: 0xffc694,
    hemiGround: 0x5c463d,
    hemiIntensity: 0.96,
    fillColor: 0x7e94c8,
    fillIntensity: 0.55,
    lanternIntensity: 32.0,
    lanternEmissive: 0xffab3d,
    lanternEmissiveStrength: 1.5,
  },
  night: {
    id: 'night',
    exposure: 1.14,
    skyTop: [0.03, 0.06, 0.14],
    skyHorizon: [0.10, 0.15, 0.26],
    groundTint: [0.07, 0.08, 0.11],
    fogColor: 0x162135,
    fogNear: 260,
    fogFar: 1080,
    sunPos: [140, 145, -135],
    sunColor: 0x9ec0f2,
    sunIntensity: 1.18,
    hemiSky: 0x3c527a,
    hemiGround: 0x241f1c,
    hemiIntensity: 0.65,
    fillColor: 0x5671a0,
    fillIntensity: 0.42,
    lanternIntensity: 78.0,
    lanternEmissive: 0xffb342,
    lanternEmissiveStrength: 2.8,
  },
});

function buildEquirectSkyTexture(THREE, preset) {
  const w = 128;
  const h = 64;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const v = 1 - y / (h - 1);
    let r;
    let g;
    let b;
    if (v >= 0.5) {
      const t = Math.pow((v - 0.5) * 2, 0.72);
      r = preset.skyHorizon[0] * (1 - t) + preset.skyTop[0] * t;
      g = preset.skyHorizon[1] * (1 - t) + preset.skyTop[1] * t;
      b = preset.skyHorizon[2] * (1 - t) + preset.skyTop[2] * t;
    } else {
      const t = Math.pow((0.5 - v) * 2, 0.55);
      r = preset.skyHorizon[0] * (1 - t) + preset.groundTint[0] * t;
      g = preset.skyHorizon[1] * (1 - t) + preset.groundTint[1] * t;
      b = preset.skyHorizon[2] * (1 - t) + preset.groundTint[2] * t;
    }
    const R = Math.min(255, Math.max(0, Math.round(r * 255)));
    const G = Math.min(255, Math.max(0, Math.round(g * 255)));
    const B = Math.min(255, Math.max(0, Math.round(b * 255)));
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      data[idx] = R;
      data[idx + 1] = G;
      data[idx + 2] = B;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createTempleAtmosphere({ THREE, scene, renderer, isSoftwareGl = false }) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const sun = new THREE.DirectionalLight(0xfff5e4, 3.1);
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

  const hemi = new THREE.HemisphereLight(0xd8e8fa, 0x867c6a, 1.12);
  scene.add(hemi);

  const rimFill = new THREE.DirectionalLight(0xb7d1ee, 0.65);
  rimFill.position.set(-180, 95, -180);
  scene.add(rimFill);

  // Warm ceremonial lantern lights at Hall of Prayer, Imperial Vault, and Circular Mound Altar
  const lanternLights = [];
  const lanternCoords = [
    [0, 14, -84],   // Hall of Prayer South Portico & Dragon-Well Sanctuary
    [0, 32, -88],   // Upper cobalt eave & gilded finial warm glow
    [0, 11, 114],   // Imperial Vault of Heaven & Echo Wall court
    [0, 14, 194],   // Circular Mound Altar & Heavenly Heart Stone
  ];
  for (const [lx, ly, lz] of lanternCoords) {
    const pt = new THREE.PointLight(0xffae45, 0, 115, 1.45);
    pt.position.set(lx, ly, lz);
    scene.add(pt);
    lanternLights.push(pt);
  }

  let currentMood = 'day';
  let currentSkyTex = null;
  let currentEnvRT = null;

  function applyMood(moodId) {
    const preset = MOOD_PRESETS[moodId] || MOOD_PRESETS.day;
    currentMood = preset.id;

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

    scene.fog = new THREE.Fog(preset.fogColor, preset.fogNear, preset.fogFar);

    const skyTex = buildEquirectSkyTexture(THREE, preset);
    const envRT = pmrem.fromEquirectangular(skyTex);

    scene.background = skyTex;
    scene.environment = envRT.texture;

    if (currentSkyTex) currentSkyTex.dispose();
    if (currentEnvRT) currentEnvRT.dispose();
    currentSkyTex = skyTex;
    currentEnvRT = envRT;

    scene.traverse((obj) => {
      if (obj.isMesh && obj.material && obj.material.name === 'tt_lantern_paper') {
        obj.material.emissive = new THREE.Color(preset.lanternEmissive);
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
      const order = ['day', 'dusk', 'night'];
      const next = order[(order.indexOf(currentMood) + 1) % order.length];
      return applyMood(next);
    },
    dispose() {
      if (currentSkyTex) currentSkyTex.dispose();
      if (currentEnvRT) currentEnvRT.dispose();
      pmrem.dispose();
    },
  };
}
