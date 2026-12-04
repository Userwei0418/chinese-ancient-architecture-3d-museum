/**
 * Yingxian Wooden Pagoda (山西应县木塔 · 1056) Procedural Atmospheric Sky, PMREM IBL & Lighting Rig
 *
 * Three curated Northern Shanxi lighting moods:
 *   - `day`   (三晋晴日): Crisp Shanxi plateau autumn sun carving deep Liao dougong reliefs
 *   - `dusk`  (恒山夕照): Warm amber sunset sweeping across the 67 m octagonal timber pagoda
 *   - `night` (古刹夜灯): Deep indigo plateau night with warm golden Buddha-chamber & lantern pools
 */

function createSkyGradientTexture(THREE, { zenithHex, midHex, horizonHex, groundHex }) {
  const width = 256;
  const height = 128;
  const data = new Uint8Array(width * height * 4);

  const cZenith = new THREE.Color(zenithHex);
  const cMid = new THREE.Color(midHex);
  const cHorizon = new THREE.Color(horizonHex);
  const cGround = new THREE.Color(groundHex);
  const tmp = new THREE.Color();

  for (let y = 0; y < height; y++) {
    const v = 1 - y / (height - 1);
    if (v >= 0.5) {
      const t = (v - 0.5) * 2;
      if (t < 0.35) {
        tmp.lerpColors(cHorizon, cMid, t / 0.35);
      } else {
        tmp.lerpColors(cMid, cZenith, (t - 0.35) / 0.65);
      }
    } else {
      const t = v * 2;
      tmp.lerpColors(cGround, cHorizon, Math.pow(t, 0.72));
    }

    const r = Math.round(tmp.r * 255);
    const g = Math.round(tmp.g * 255);
    const b = Math.round(tmp.b * 255);
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  if (THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

const MOOD_PRESETS = Object.freeze({
  day: {
    id: 'day',
    zenithHex: 0x5c84b4,
    midHex: 0xa0bfd8,
    horizonHex: 0xe3dfd4,
    groundHex: 0x9b907d,
    fogHex: 0xdcd7cb,
    fogDensity: 0.00072,
    sunColor: 0xfff1d8,
    sunIntensity: 2.9,
    sunPos: [155, 195, 165],
    fillColor: 0x9ec0e6,
    fillIntensity: 0.85,
    hemiSky: 0xc2d8ee,
    hemiGround: 0x7b6a56,
    hemiIntensity: 1.05,
    exposure: 1.06,
    buddhaGlow: 2.6,
    lanternGlow: 0.0,
    lanternEmissive: 0x000000,
  },
  dusk: {
    id: 'dusk',
    zenithHex: 0x2d3e6a,
    midHex: 0x9b6b68,
    horizonHex: 0xec9754,
    groundHex: 0x4b3c33,
    fogHex: 0xc78962,
    fogDensity: 0.00095,
    sunColor: 0xffa65c,
    sunIntensity: 3.1,
    sunPos: [-210, 68, 130],
    fillColor: 0x6f84b4,
    fillIntensity: 0.65,
    hemiSky: 0xd89670,
    hemiGround: 0x45352d,
    hemiIntensity: 0.82,
    exposure: 1.0,
    buddhaGlow: 3.8,
    lanternGlow: 2.8,
    lanternEmissive: 0xffa446,
  },
  night: {
    id: 'night',
    zenithHex: 0x081020,
    midHex: 0x132038,
    horizonHex: 0x253048,
    groundHex: 0x141312,
    fogHex: 0x151e30,
    fogDensity: 0.00105,
    sunColor: 0x89a9d6,
    sunIntensity: 0.72,
    sunPos: [120, 145, -135],
    fillColor: 0x3b4f78,
    fillIntensity: 0.36,
    hemiSky: 0x283a5c,
    hemiGround: 0x1e1916,
    hemiIntensity: 0.56,
    exposure: 1.12,
    buddhaGlow: 5.2,
    lanternGlow: 5.4,
    lanternEmissive: 0xffb354,
  },
});

export function createYingxianAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const sunLight = new THREE.DirectionalLight(0xfff1d8, 2.9);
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

  const fillLight = new THREE.DirectionalLight(0x9ec0e6, 0.85);
  fillLight.position.set(-140, 105, -140);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xc2d8ee, 0x7b6a56, 1.05);
  scene.add(hemiLight);

  // Warm interior sanctuary lighting illuminating the 11m Golden Sakyamuni Buddha, lotus throne & altar!
  const buddhaLight = new THREE.PointLight(0xffc36e, 2.6, 30, 1.5);
  buddhaLight.position.set(0, 11.4, 5.6);
  scene.add(buddhaLight);

  const buddhaRimLight = new THREE.PointLight(0xffaa44, 1.5, 22, 1.6);
  buddhaRimLight.position.set(0, 14.2, -2.2);
  scene.add(buddhaRimLight);

  // Ceremonial temple lanterns for Dusk & Night ambiance (portal, plaques, Dharani pillars, Mountain Gate, Daxiong Hall)
  const lanternLights = [];
  const lanternCoords = [
    [0, 11.8, 22.0],     // South portal & moon terrace
    [0, 34.0, 18.0],     // Mid-tower plaques & dougong wash
    [0, 7.5, 56.0],      // Axial stone lanterns & Dharani pillars
    [0, 9.5, 78.0],      // Fogong Mountain Gate
    [0, 11.0, -68.0],    // Daxiong Hall
  ];
  for (const [x, y, z] of lanternCoords) {
    const pt = new THREE.PointLight(0xffab52, 0.0, 76, 1.5);
    pt.position.set(x, y, z);
    scene.add(pt);
    lanternLights.push(pt);
  }

  let currentSkyTex = null;
  let currentEnvRT = null;
  let activeMood = 'day';

  function setMood(moodKey) {
    const preset = MOOD_PRESETS[moodKey] || MOOD_PRESETS.day;
    activeMood = preset.id;

    const nextSkyTex = createSkyGradientTexture(THREE, preset);
    const nextEnvRT = pmrem.fromEquirectangular(nextSkyTex);

    scene.background = nextSkyTex;
    scene.environment = nextEnvRT.texture;

    if (currentSkyTex) currentSkyTex.dispose();
    if (currentEnvRT) currentEnvRT.dispose();
    currentSkyTex = nextSkyTex;
    currentEnvRT = nextEnvRT;

    scene.fog = new THREE.FogExp2(preset.fogHex, preset.fogDensity);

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
      materials.lanternPaper.emissive = new THREE.Color(preset.lanternEmissive);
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
      const order = ['day', 'dusk', 'night'];
      const next = order[(order.indexOf(activeMood) + 1) % order.length];
      return setMood(next);
    },
    dispose() {
      if (currentSkyTex) currentSkyTex.dispose();
      if (currentEnvRT) currentEnvRT.dispose();
      pmrem.dispose();
    },
  };
}
