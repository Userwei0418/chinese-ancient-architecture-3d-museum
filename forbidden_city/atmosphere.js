/**
 * Forbidden City Physical Lighting Rig & Beijing Atmospheric Sky Controller
 *
 * Three curated moods inspired by imperial architectural photography:
 *   1. `day`   (明朗朝晖) — Crisp Beijing autumn daylight with pale celadon-cream sky & warm sun
 *   2. `dusk`  (紫禁夕照) — Low raking golden-hour sunlight casting dramatic shadows across Taihedian
 *   3. `night` (宫灯夜色) — Silver-indigo moonlight + warm real PointLight palace lanterns under the eaves
 *
 * Generates live equirectangular sky DataTexture + PMREMGenerator `scene.environment`
 * so yellow glazed tiles, gilded bronze, and Golden Water reflections respond authentically.
 */

const VALID_MOODS = ['day', 'dusk', 'night'];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function hexToRgb01(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

export const PALACE_MOOD_PRESETS = Object.freeze({
  day: {
    exposure: 1.06,
    envIntensity: 0.85,
    skyZenith: hexToRgb01(0x8fa9be),
    skyMid: hexToRgb01(0xc8d4db),
    skyHorizon: hexToRgb01(0xe3dfd6),
    skyNadir: hexToRgb01(0xc4bdb0),
    sunGlow: 0.08,
    fogColor: 0xe3dfd6,
    fogNear: 320,
    fogFar: 1350,
    sunPos: [210, 250, 220],
    sunColor: 0xfff5e4,
    sunIntensity: 2.85,
    hemiSky: 0xdbe6f0,
    hemiGround: 0xc2b29d,
    hemiIntensity: 0.92,
    rimPos: [-190, 140, -180],
    rimColor: 0xd5e0ec,
    rimIntensity: 0.52,
    lanternIntensity: 0,
  },
  dusk: {
    exposure: 1.08,
    envIntensity: 0.78,
    skyZenith: hexToRgb01(0x4c5870),
    skyMid: hexToRgb01(0xb88668),
    skyHorizon: hexToRgb01(0xdfb28b),
    skyNadir: hexToRgb01(0x6d584b),
    sunGlow: 0.22,
    fogColor: 0xdfb28b,
    fogNear: 280,
    fogFar: 1200,
    sunPos: [-340, 88, 175],
    sunColor: 0xffb974,
    sunIntensity: 3.15,
    hemiSky: 0xe6b692,
    hemiGround: 0x7c5a46,
    hemiIntensity: 0.78,
    rimPos: [220, 120, -160],
    rimColor: 0x9bb0cc,
    rimIntensity: 0.45,
    lanternIntensity: 90,
  },
  night: {
    exposure: 1.12,
    envIntensity: 0.55,
    skyZenith: hexToRgb01(0x0f1522),
    skyMid: hexToRgb01(0x1b2436),
    skyHorizon: hexToRgb01(0x283042),
    skyNadir: hexToRgb01(0x12151e),
    sunGlow: 0.05,
    fogColor: 0x283042,
    fogNear: 240,
    fogFar: 1100,
    sunPos: [-180, 240, 190],
    sunColor: 0xb8cae8,
    sunIntensity: 0.82,
    hemiSky: 0x3b4d6e,
    hemiGround: 0x26211e,
    hemiIntensity: 0.55,
    rimPos: [180, 120, -180],
    rimColor: 0x6f84a8,
    rimIntensity: 0.35,
    lanternIntensity: 320,
  },
});

function createSkyBuffer(THREE, w = 256, h = 128) {
  const bytes = new Uint8Array(w * h * 4);
  const tex = new THREE.DataTexture(bytes, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return { tex, bytes, w, h };
}

function paintSky(skyObj, state, sunDir) {
  const { tex, bytes, w, h } = skyObj;
  const [zr, zg, zb] = state.skyZenith;
  const [mr, mg, mb] = state.skyMid;
  const [hr, hg, hb] = state.skyHorizon;
  const [nr, ng, nb] = state.skyNadir;
  const glow = state.sunGlow;

  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / h;
    const lat = (v - 0.5) * Math.PI;
    const dirY = Math.sin(lat);
    const cosLat = Math.cos(lat);

    let br, bg, bb;
    if (dirY >= 0) {
      const tLow = smoothstep(dirY / 0.25);
      const tHigh = smoothstep((dirY - 0.16) / 0.72);
      br = lerp(lerp(hr, mr, tLow), zr, tHigh);
      bg = lerp(lerp(hg, mg, tLow), zg, tHigh);
      bb = lerp(lerp(hb, mb, tLow), zb, tHigh);
    } else {
      const tDown = smoothstep(-dirY / 0.32);
      br = lerp(hr, nr, tDown);
      bg = lerp(hg, ng, tDown);
      bb = lerp(hb, nb, tDown);
    }

    for (let x = 0; x < w; x++) {
      const lon = ((x + 0.5) / w - 0.5) * Math.PI * 2;
      const dx = cosLat * Math.cos(lon);
      const dz = cosLat * Math.sin(lon);
      const dot = Math.max(0, dx * sunDir[0] + dirY * sunDir[1] + dz * sunDir[2]);
      const halo = Math.pow(dot, 6) * glow * (dirY >= -0.05 ? 1 : 0);
      const o = (y * w + x) * 4;
      bytes[o] = clamp(Math.round((br + halo) * 255), 0, 255);
      bytes[o + 1] = clamp(Math.round((bg + halo * 0.85) * 255), 0, 255);
      bytes[o + 2] = clamp(Math.round((bb + halo * 0.6) * 255), 0, 255);
      bytes[o + 3] = 255;
    }
  }
  tex.needsUpdate = true;
}

export function createPalaceAtmosphere({ THREE, scene, renderer, isSoftwareGl = false }) {
  const group = new THREE.Group();
  group.name = 'forbidden_city_atmosphere';
  scene.add(group);

  if (renderer && renderer.shadowMap) {
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const skyObj = createSkyBuffer(THREE, 256, 128);
  const cubeRT =
    renderer && typeof THREE.WebGLCubeRenderTarget === 'function'
      ? new THREE.WebGLCubeRenderTarget(128)
      : null;
  scene.background = cubeRT ? cubeRT.texture : skyObj.tex;

  let pmrem = null;
  let currentEnvRT = null;
  if (renderer && typeof THREE.PMREMGenerator === 'function') {
    pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader?.();
  }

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

  // Real Palace Lantern PointLights along the Imperial Axis (active at Dusk & Night)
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
    const key = VALID_MOODS.includes(moodName) ? moodName : 'day';
    currentMood = key;
    const p = PALACE_MOOD_PRESETS[key];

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

    if (scene.fog) {
      scene.fog.color.setHex(p.fogColor);
      scene.fog.near = p.fogNear;
      scene.fog.far = p.fogFar;
    }

    if (renderer) {
      renderer.toneMappingExposure = p.exposure;
    }

    const sLen = Math.hypot(...p.sunPos) || 1;
    paintSky(skyObj, p, [p.sunPos[0] / sLen, p.sunPos[1] / sLen, p.sunPos[2] / sLen]);
    if (cubeRT && renderer) {
      try {
        cubeRT.fromEquirectangularTexture(renderer, skyObj.tex);
      } catch {
        scene.background = skyObj.tex;
      }
    }
    if (pmrem) {
      try {
        const nextRT = pmrem.fromEquirectangular(skyObj.tex);
        currentEnvRT?.dispose();
        currentEnvRT = nextRT;
        scene.environment = nextRT.texture;
        if ('environmentIntensity' in scene) {
          scene.environmentIntensity = p.envIntensity;
        }
      } catch {
        // Fallback if WebGL context lost
      }
    }
    return currentMood;
  }

  applyMood('day');

  return {
    setMood: applyMood,
    getMood: () => currentMood,
    cycleMood: () => {
      const idx = VALID_MOODS.indexOf(currentMood);
      return applyMood(VALID_MOODS[(idx + 1) % VALID_MOODS.length]);
    },
    dispose() {
      skyObj.tex.dispose();
      cubeRT?.dispose();
      currentEnvRT?.dispose();
      pmrem?.dispose();
    },
  };
}
