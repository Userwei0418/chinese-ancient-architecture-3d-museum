/**
 * Hanging Temple of Mount Heng (山西恒山悬空寺 · 491)
 * Procedural Jinlong Gorge Sky Dome, Directional-Sun PMREM IBL & Multi-Bounce Canyon Lighting Rig
 *
 * Three curated Mount Heng canyon moods:
 *   - `day`   (金龙晴峡): Crisp Shanxi morning sun raking across Cuiping Cliff & casting sharp stilt shadows
 *   - `dusk`  (翠屏晚照): Fiery amber-gold sunset igniting the ochre cliff wall, glazed ridges & warm lattice windows
 *   - `night` (悬灯映峡): Deep starlit indigo gorge night with warm candlelight windows & cliff lanterns over the river
 */

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Renders a 1024x512 equirectangular procedural sky with atmospheric Rayleigh/Mie scattering,
 * a bright directional sun/moon disc matched to `preset.sunPos` (for razor-sharp PMREM specular reflections
 * on glazed roof tiles, river water & gilded bronze), layered Shanxi mountain clouds, and night stars.
 */
function createRichCanyonSkyTexture(THREE, preset) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. Vertical sky-to-horizon-to-canyon-ground atmospheric gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  const hex = (v) => `#${v.toString(16).padStart(6, '0')}`;
  grad.addColorStop(0.0, hex(preset.zenithHex));
  grad.addColorStop(0.30, hex(preset.midHex));
  grad.addColorStop(0.495, hex(preset.horizonHex));
  grad.addColorStop(0.54, hex(preset.groundMidHex));
  grad.addColorStop(1.0, hex(preset.groundHex));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Compute exact equirectangular pixel coordinates of the directional sun/moon
  const [sx, sy, sz] = preset.sunPos;
  const sLen = Math.hypot(sx, sy, sz) || 1;
  const nx = sx / sLen;
  const ny = sy / sLen;
  const nz = sz / sLen;
  // Standard Three.js Equirectangular mapping: phi = atan2(z, x), theta = asin(y)
  const uSun = (((Math.atan2(nz, nx) / (Math.PI * 2)) + 0.5) % 1 + 1) % 1;
  const vSun = 0.5 - Math.asin(Math.max(-1, Math.min(1, ny))) / Math.PI;
  const sunX = uSun * width;
  const sunY = vSun * height;

  // 2. Wide Mie scattering atmospheric glow around the sun/moon (wraps cleanly across seam)
  for (const offset of [-width, 0, width]) {
    const cx = sunX + offset;
    const haloR = preset.id === 'night' ? 110 : 250;
    const halo = ctx.createRadialGradient(cx, sunY, 2, cx, sunY, haloR);
    if (preset.id === 'day') {
      halo.addColorStop(0.0, 'rgba(255, 253, 240, 1.0)');
      halo.addColorStop(0.06, 'rgba(255, 246, 214, 0.92)');
      halo.addColorStop(0.22, 'rgba(255, 234, 190, 0.36)');
      halo.addColorStop(0.55, 'rgba(230, 224, 210, 0.12)');
      halo.addColorStop(1.0, 'rgba(230, 224, 210, 0.0)');
    } else if (preset.id === 'dusk') {
      halo.addColorStop(0.0, 'rgba(255, 244, 210, 1.0)');
      halo.addColorStop(0.07, 'rgba(255, 204, 118, 0.94)');
      halo.addColorStop(0.26, 'rgba(246, 134, 64, 0.45)');
      halo.addColorStop(0.62, 'rgba(196, 94, 72, 0.16)');
      halo.addColorStop(1.0, 'rgba(196, 94, 72, 0.0)');
    } else {
      halo.addColorStop(0.0, 'rgba(226, 240, 255, 0.95)');
      halo.addColorStop(0.10, 'rgba(156, 188, 232, 0.42)');
      halo.addColorStop(0.45, 'rgba(84, 116, 168, 0.14)');
      halo.addColorStop(1.0, 'rgba(30, 48, 82, 0.0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, sunY, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Soft layered high-altitude Shanxi canyon clouds (or crisp starfield at night)
  const rand = seededRandom(preset.id === 'dusk' ? 882 : preset.id === 'night' ? 993 : 771);
  if (preset.id === 'night') {
    for (let i = 0; i < 420; i++) {
      const x = rand() * width;
      const y = rand() * (height * 0.46);
      const rad = 0.55 + rand() * 1.35;
      const alpha = 0.25 + rand() * 0.72;
      ctx.fillStyle = rand() > 0.75
        ? `rgba(255, 236, 206, ${alpha})`
        : `rgba(216, 232, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const cloudCount = preset.id === 'dusk' ? 42 : 34;
    for (let i = 0; i < cloudCount; i++) {
      const cx = rand() * width;
      const cy = height * (0.14 + rand() * 0.30);
      const cw = 60 + rand() * 180;
      const ch = 7 + rand() * 18;
      const alpha = preset.id === 'dusk' ? (0.09 + rand() * 0.14) : (0.07 + rand() * 0.12);
      const cGrad = ctx.createRadialGradient(cx, cy, ch * 0.2, cx, cy, cw * 0.55);
      if (preset.id === 'dusk') {
        cGrad.addColorStop(0, `rgba(255, 192, 132, ${alpha})`);
        cGrad.addColorStop(0.55, `rgba(182, 108, 96, ${alpha * 0.55})`);
        cGrad.addColorStop(1, 'rgba(130, 74, 82, 0)');
      } else {
        cGrad.addColorStop(0, `rgba(255, 252, 245, ${alpha})`);
        cGrad.addColorStop(0.55, `rgba(222, 234, 246, ${alpha * 0.5})`);
        cGrad.addColorStop(1, 'rgba(210, 224, 240, 0)');
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ch / cw);
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cw * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. Warm canyon-floor reflected horizon sheen right below horizon so undersides of metallic/glazed roofs catch bounce
  const floorGlow = ctx.createLinearGradient(0, height * 0.50, 0, height * 0.72);
  floorGlow.addColorStop(0, preset.id === 'night' ? 'rgba(34, 46, 72, 0.28)' : 'rgba(218, 186, 140, 0.26)');
  floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, height * 0.50, width, height * 0.22);

  const tex = new THREE.CanvasTexture(canvas);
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
    zenithHex: 0x3b6ca8,
    midHex: 0x8bb4d6,
    horizonHex: 0xe6e0d2,
    groundMidHex: 0x9c8b74,
    groundHex: 0x6b5f50,
    fogHex: 0xd9d5c9,
    fogDensity: 0.00088,
    sunColor: 0xfff1d6,
    sunIntensity: 3.15,
    sunPos: [145, 148, 175],
    fillColor: 0x8fb8e6,
    fillIntensity: 0.82,
    bounceColor: 0xdca974,
    bounceIntensity: 0.58,
    hemiSky: 0xbdd8f2,
    hemiGround: 0x806a50,
    hemiIntensity: 0.92,
    exposure: 1.04,
    shrineGlow: 2.6,
    lanternGlow: 0.0,
    lanternEmissive: 0x000000,
    windowEmissive: 0x000000,
    windowEmissiveIntensity: 0.0,
  },
  dusk: {
    id: 'dusk',
    zenithHex: 0x1f2f5c,
    midHex: 0x9c5c56,
    horizonHex: 0xf49648,
    groundMidHex: 0x624436,
    groundHex: 0x322520,
    fogHex: 0xc27e56,
    fogDensity: 0.00112,
    sunColor: 0xff9b44,
    sunIntensity: 3.45,
    sunPos: [-168, 66, 168],
    fillColor: 0x657eb4,
    fillIntensity: 0.64,
    bounceColor: 0xe08242,
    bounceIntensity: 0.62,
    hemiSky: 0xd68c64,
    hemiGround: 0x453229,
    hemiIntensity: 0.78,
    exposure: 1.02,
    shrineGlow: 4.0,
    lanternGlow: 3.6,
    lanternEmissive: 0xff8a30,
    windowEmissive: 0xffa448,
    windowEmissiveIntensity: 0.85,
  },
  night: {
    id: 'night',
    zenithHex: 0x050b18,
    midHex: 0x0d1830,
    horizonHex: 0x1d2b48,
    groundMidHex: 0x151924,
    groundHex: 0x0c0d12,
    fogHex: 0x10192b,
    fogDensity: 0.00128,
    sunColor: 0x86aadf,
    sunIntensity: 0.78,
    sunPos: [115, 138, 155],
    fillColor: 0x364d78,
    fillIntensity: 0.34,
    bounceColor: 0x523c2c,
    bounceIntensity: 0.24,
    hemiSky: 0x243658,
    hemiGround: 0x1c1612,
    hemiIntensity: 0.50,
    exposure: 1.15,
    shrineGlow: 6.2,
    lanternGlow: 7.2,
    lanternEmissive: 0xff9a38,
    windowEmissive: 0xffaa4c,
    windowEmissiveIntensity: 1.65,
  },
});

export function createHangingTempleAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  // 1. Primary Directional Sun/Moon Key Light with tight cliff-focused shadow frustum
  const sunLight = new THREE.DirectionalLight(0xfff1d6, 3.15);
  sunLight.position.set(145, 148, 175);
  sunLight.target.position.set(0, 32, 4);
  scene.add(sunLight.target);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -76;
    sunLight.shadow.camera.right = 76;
    sunLight.shadow.camera.top = 74;
    sunLight.shadow.camera.bottom = -46;
    sunLight.shadow.radius = 2.6;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.028;
  }
  scene.add(sunLight);

  // 2. Cool Opposite-Canyon Sky Fill Light
  const fillLight = new THREE.DirectionalLight(0x8fb8e6, 0.82);
  fillLight.position.set(-125, 92, 135);
  scene.add(fillLight);

  // 3. Warm Limestone Canyon-Floor Bounce Uplight (illuminates roof soffits, dougong & cantilever undersides!)
  const bounceLight = new THREE.DirectionalLight(0xdca974, 0.58);
  bounceLight.position.set(0, -35, 80);
  bounceLight.target.position.set(0, 42, 0);
  scene.add(bounceLight.target);
  scene.add(bounceLight);

  // 4. Hemisphere Ambient Gradient
  const hemiLight = new THREE.HemisphereLight(0xbdd8f2, 0x806a50, 0.92);
  scene.add(hemiLight);

  // 5. Dedicated Warm Golden Light Illuminating the Three Teachings Shrine (`三教殿`)
  const shrineLight = new THREE.PointLight(0xffc264, 2.6, 26, 1.45);
  shrineLight.position.set(19.5, 50.8, 3.8);
  scene.add(shrineLight);

  // 6. Cliffside Lantern Lighting Pools spanning Entrance, South Pavilion, Sky-Bridge, North Pavilion & Bridge
  const lanternLights = [];
  const lanternCoords = [
    [-34.5, 27.5, 8.2],  // Entrance Bell/Drum Pavilion
    [-19.0, 41.5, 9.2],  // South Three-Story Pavilion
    [0.0, 44.0, 6.2],    // High-Altitude Sky-Bridge
    [19.5, 43.0, 9.5],   // North Three-Story Pavilion
    [-34.0, 6.5, 38.0],  // Stone Arch Bridge glow
  ];
  for (const [x, y, z] of lanternCoords) {
    const pt = new THREE.PointLight(0xff9b44, 0.0, 58, 1.45);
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

    const nextSkyTex = createRichCanyonSkyTexture(THREE, preset);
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

    bounceLight.color.setHex(preset.bounceColor);
    bounceLight.intensity = preset.bounceIntensity;

    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    shrineLight.intensity = preset.shrineGlow;
    lanternLights.forEach((pt) => {
      pt.intensity = preset.lanternGlow;
    });

    if (materials?.lanternPaper) {
      materials.lanternPaper.emissive = new THREE.Color(preset.lanternEmissive);
      materials.lanternPaper.emissiveIntensity = preset.lanternGlow > 0 ? 1.65 : 0.0;
    }
    if (materials?.latticeDoor) {
      materials.latticeDoor.emissive.setHex(preset.windowEmissive);
      materials.latticeDoor.emissiveIntensity = preset.windowEmissiveIntensity;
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
