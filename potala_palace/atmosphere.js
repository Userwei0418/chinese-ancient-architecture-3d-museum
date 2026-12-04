/**
 * Potala Palace of Lhasa (拉萨布达拉宫 · 3,700m 高原天穹)
 * Procedural Tibetan Plateau Sky Dome, Directional-Sun PMREM IBL & Architectural Floodlight Rig
 *
 * Three curated Lhasa plateau lighting moods:
 *   - `day`   (高原晴空): Razor-crisp 3,700m sapphire sky & brilliant highland sun igniting white lime walls & gold roofs
 *   - `dusk`  (红山晚照): Fiery golden-rose Himalayan alpenglow bathing Red Palace & snow-capped peaks
 *   - `night` (圣殿星夜): Deep plateau starlight with dramatic warm golden floodlights & glowing butter-lamp windows
 */

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createHighlandSkyTexture(THREE, preset) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const hex = (v) => `#${v.toString(16).padStart(6, '0')}`;
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0.0, hex(preset.zenithHex));
  grad.addColorStop(0.32, hex(preset.midHex));
  grad.addColorStop(0.495, hex(preset.horizonHex));
  grad.addColorStop(0.55, hex(preset.groundMidHex));
  grad.addColorStop(1.0, hex(preset.groundHex));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Align bright solar/lunar reflection disc exactly with `preset.sunPos` for crisp gilded bronze specular highlights
  const [sx, sy, sz] = preset.sunPos;
  const sLen = Math.hypot(sx, sy, sz) || 1;
  const uSun = (((Math.atan2(sz / sLen, sx / sLen) / (Math.PI * 2)) + 0.5) % 1 + 1) % 1;
  const vSun = 0.5 - Math.asin(Math.max(-1, Math.min(1, sy / sLen))) / Math.PI;
  const sunX = uSun * width;
  const sunY = vSun * height;

  for (const offset of [-width, 0, width]) {
    const cx = sunX + offset;
    const haloR = preset.id === 'night' ? 115 : 230;
    const halo = ctx.createRadialGradient(cx, sunY, 2, cx, sunY, haloR);
    if (preset.id === 'day') {
      halo.addColorStop(0.0, 'rgba(255, 255, 248, 1.0)');
      halo.addColorStop(0.05, 'rgba(255, 250, 224, 0.96)');
      halo.addColorStop(0.20, 'rgba(255, 242, 206, 0.34)');
      halo.addColorStop(0.55, 'rgba(218, 232, 248, 0.10)');
      halo.addColorStop(1.0, 'rgba(218, 232, 248, 0.0)');
    } else if (preset.id === 'dusk') {
      halo.addColorStop(0.0, 'rgba(255, 246, 212, 1.0)');
      halo.addColorStop(0.07, 'rgba(255, 198, 112, 0.94)');
      halo.addColorStop(0.25, 'rgba(246, 126, 62, 0.44)');
      halo.addColorStop(0.60, 'rgba(186, 84, 78, 0.16)');
      halo.addColorStop(1.0, 'rgba(186, 84, 78, 0.0)');
    } else {
      halo.addColorStop(0.0, 'rgba(232, 244, 255, 0.96)');
      halo.addColorStop(0.10, 'rgba(154, 186, 236, 0.40)');
      halo.addColorStop(0.45, 'rgba(72, 102, 158, 0.12)');
      halo.addColorStop(1.0, 'rgba(24, 42, 76, 0.0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, sunY, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp Tibetan plateau clouds or high-altitude diamond starfield at night
  const rand = seededRandom(preset.id === 'dusk' ? 1645 : preset.id === 'night' ? 1693 : 631);
  if (preset.id === 'night') {
    for (let i = 0; i < 620; i++) {
      const x = rand() * width;
      const y = rand() * (height * 0.47);
      const rad = 0.5 + rand() * 1.4;
      const alpha = 0.25 + rand() * 0.75;
      ctx.fillStyle = rand() > 0.72
        ? `rgba(255, 236, 206, ${alpha})`
        : `rgba(214, 232, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const cloudCount = preset.id === 'dusk' ? 40 : 28;
    for (let i = 0; i < cloudCount; i++) {
      const cx = rand() * width;
      const cy = height * (0.16 + rand() * 0.29);
      const cw = 65 + rand() * 190;
      const ch = 6 + rand() * 16;
      const alpha = preset.id === 'dusk' ? (0.11 + rand() * 0.15) : (0.10 + rand() * 0.15);
      const cGrad = ctx.createRadialGradient(cx, cy, ch * 0.2, cx, cy, cw * 0.55);
      if (preset.id === 'dusk') {
        cGrad.addColorStop(0, `rgba(255, 202, 138, ${alpha})`);
        cGrad.addColorStop(0.55, `rgba(196, 102, 92, ${alpha * 0.55})`);
        cGrad.addColorStop(1, 'rgba(130, 74, 82, 0)');
      } else {
        cGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        cGrad.addColorStop(0.55, `rgba(232, 242, 252, ${alpha * 0.55})`);
        cGrad.addColorStop(1, 'rgba(210, 228, 248, 0)');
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
    zenithHex: 0x184b96, // Iconic deep 3,700m Tibetan sapphire sky!
    midHex: 0x5290d0,
    horizonHex: 0xdce6f0,
    groundMidHex: 0x9b8c78,
    groundHex: 0x6e6254,
    fogHex: 0xd4dfec,
    fogDensity: 0.00052, // Ultra-crisp thin plateau air!
    sunColor: 0xfff4df,
    sunIntensity: 3.35,
    sunPos: [165, 190, 210],
    fillColor: 0x86b6ee,
    fillIntensity: 0.78,
    bounceColor: 0xdec092,
    bounceIntensity: 0.52,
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
    zenithHex: 0x192854,
    midHex: 0x8c4c58,
    horizonHex: 0xf49246,
    groundMidHex: 0x5e4134,
    groundHex: 0x2e211c,
    fogHex: 0xc27c58,
    fogDensity: 0.00072,
    sunColor: 0xff9844,
    sunIntensity: 3.55,
    sunPos: [-195, 76, 175],
    fillColor: 0x627db6,
    fillIntensity: 0.62,
    bounceColor: 0xe68846,
    bounceIntensity: 0.58,
    hemiSky: 0xd68c68,
    hemiGround: 0x453229,
    hemiIntensity: 0.76,
    exposure: 1.02,
    floodGlow: 2.8,
    windowEmissive: 0xffa84c,
    windowEmissiveIntensity: 0.95,
  },
  night: {
    id: 'night',
    zenithHex: 0x040916,
    midHex: 0x0b152c,
    horizonHex: 0x182542,
    groundMidHex: 0x121622,
    groundHex: 0x090b10,
    fogHex: 0x0d1526,
    fogDensity: 0.00088,
    sunColor: 0x8cb0e6,
    sunIntensity: 0.72,
    sunPos: [130, 160, 170],
    fillColor: 0x364d78,
    fillIntensity: 0.34,
    bounceColor: 0x523c2a,
    bounceIntensity: 0.24,
    hemiSky: 0x223456,
    hemiGround: 0x1a1512,
    hemiIntensity: 0.48,
    exposure: 1.15,
    floodGlow: 8.5,
    windowEmissive: 0xffb04c,
    windowEmissiveIntensity: 1.85,
  },
});

export function createPotalaAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  // 1. Blazing Highland Sun Key Light with crisp shadow frustum covering all of Red Hill & Potala Palace
  const sunLight = new THREE.DirectionalLight(0xfff4df, 3.35);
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

  // 2. Cool Sapphire Sky Fill Light
  const fillLight = new THREE.DirectionalLight(0x86b6ee, 0.78);
  fillLight.position.set(-150, 110, 150);
  scene.add(fillLight);

  // 3. Warm Lhasa Plateau Ground Bounce Uplight
  const bounceLight = new THREE.DirectionalLight(0xdec092, 0.52);
  bounceLight.position.set(0, -45, 110);
  bounceLight.target.position.set(0, 46, 0);
  scene.add(bounceLight.target);
  scene.add(bounceLight);

  // 4. Hemisphere Gradient Fill
  const hemiLight = new THREE.HemisphereLight(0x9ac4f0, 0x82705a, 0.88);
  scene.add(hemiLight);

  // 5. Night/Dusk Architectural Floodlights bathing the White Palace, Red Palace & 7 Golden Roofs!
  const floodLights = [];
  const floodSpecs = [
    { pos: [0, 86, 18], color: 0xffd06e, dist: 95 },    // Crown floodlight on 7 Golden Roofs
    { pos: [-2, 48, 34], color: 0xffa652, dist: 110 },  // Red Palace south facade uplight
    { pos: [44, 34, 42], color: 0xffe0aa, dist: 110 },  // White Palace East Wing uplight
    { pos: [-46, 34, 40], color: 0xffe0aa, dist: 110 }, // White Palace West Wing uplight
    { pos: [0, 16, 78], color: 0xffd288, dist: 90 },    // Shol South Gate & Stupas glow
  ];
  for (const spec of floodSpecs) {
    const pt = new THREE.PointLight(spec.color, 0.0, spec.dist, 1.35);
    pt.position.set(...spec.pos);
    scene.add(pt);
    floodLights.push(pt);
  }

  let currentSkyTex = null;
  let currentEnvRT = null;
  let activeMood = 'day';

  function setMood(moodKey) {
    const preset = MOOD_PRESETS[moodKey] || MOOD_PRESETS.day;
    activeMood = preset.id;

    const nextSkyTex = createHighlandSkyTexture(THREE, preset);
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
        preset.id === 'night' ? 2.6 : preset.id === 'dusk' ? 1.45 : 0.25;
    }
    if (materials?.incenseSmoke) {
      materials.incenseSmoke.color.setHex(
        preset.id === 'night' ? 0x9aa6c2 : preset.id === 'dusk' ? 0xffdfc2 : 0xffffff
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
