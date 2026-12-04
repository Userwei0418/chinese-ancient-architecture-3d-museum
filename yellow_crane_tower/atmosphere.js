/**
 * Yellow Crane Tower of Wuhan (武汉黄鹤楼 · 楚天江城天穹)
 * Procedural Yangtze River Sky Dome, PMREM IBL & Architectural Floodlight Rig
 *
 * Three curated Jiangnan riverfront lighting moods:
 *   - `day`   (晴川历历): Crisp Jiangnan azure sky & luminous river mist illuminating golden glazed eaves
 *   - `dusk`  (烟波晚照): Romantic crimson-gold sunset over the Yangtze ("日暮乡关何处是，烟波江上使人愁")
 *   - `night` (江城灯火): Deep starlit river night with iconic golden architectural floodlights & warm lattice windows
 */

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createYangtzeSkyTexture(THREE, preset) {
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
  grad.addColorStop(0.56, hex(preset.waterMidHex));
  grad.addColorStop(1.0, hex(preset.waterHex));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Align bright solar/lunar reflection disc with directional light for crisp golden roof speculars
  const [sx, sy, sz] = preset.sunPos;
  const sLen = Math.hypot(sx, sy, sz) || 1;
  const uSun = (((Math.atan2(sz / sLen, sx / sLen) / (Math.PI * 2)) + 0.5) % 1 + 1) % 1;
  const vSun = 0.5 - Math.asin(Math.max(-1, Math.min(1, sy / sLen))) / Math.PI;
  const sunX = uSun * width;
  const sunY = vSun * height;

  for (const offset of [-width, 0, width]) {
    const cx = sunX + offset;
    const haloR = preset.id === 'night' ? 110 : 250;
    const halo = ctx.createRadialGradient(cx, sunY, 2, cx, sunY, haloR);
    if (preset.id === 'day') {
      halo.addColorStop(0.0, 'rgba(255, 254, 244, 1.0)');
      halo.addColorStop(0.06, 'rgba(255, 248, 220, 0.94)');
      halo.addColorStop(0.24, 'rgba(255, 240, 202, 0.34)');
      halo.addColorStop(0.60, 'rgba(214, 232, 244, 0.10)');
      halo.addColorStop(1.0, 'rgba(214, 232, 244, 0.0)');
    } else if (preset.id === 'dusk') {
      halo.addColorStop(0.0, 'rgba(255, 244, 206, 1.0)');
      halo.addColorStop(0.08, 'rgba(255, 188, 96, 0.95)');
      halo.addColorStop(0.28, 'rgba(242, 118, 60, 0.48)');
      halo.addColorStop(0.62, 'rgba(176, 82, 82, 0.16)');
      halo.addColorStop(1.0, 'rgba(176, 82, 82, 0.0)');
    } else {
      halo.addColorStop(0.0, 'rgba(234, 244, 255, 0.96)');
      halo.addColorStop(0.12, 'rgba(148, 182, 236, 0.38)');
      halo.addColorStop(0.45, 'rgba(66, 98, 152, 0.12)');
      halo.addColorStop(1.0, 'rgba(20, 36, 68, 0.0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, sunY, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft Jiangnan river clouds or night starfield
  const rand = seededRandom(preset.id === 'dusk' ? 752 : preset.id === 'night' ? 1985 : 223);
  if (preset.id === 'night') {
    for (let i = 0; i < 520; i++) {
      const x = rand() * width;
      const y = rand() * (height * 0.46);
      const rad = 0.5 + rand() * 1.3;
      const alpha = 0.25 + rand() * 0.72;
      ctx.fillStyle = rand() > 0.70
        ? `rgba(255, 236, 198, ${alpha})`
        : `rgba(208, 228, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const cloudCount = preset.id === 'dusk' ? 44 : 32;
    for (let i = 0; i < cloudCount; i++) {
      const cx = rand() * width;
      const cy = height * (0.14 + rand() * 0.31);
      const cw = 72 + rand() * 210;
      const ch = 7 + rand() * 18;
      const alpha = preset.id === 'dusk' ? (0.12 + rand() * 0.16) : (0.12 + rand() * 0.16);
      const cGrad = ctx.createRadialGradient(cx, cy, ch * 0.2, cx, cy, cw * 0.55);
      if (preset.id === 'dusk') {
        cGrad.addColorStop(0, `rgba(255, 208, 140, ${alpha})`);
        cGrad.addColorStop(0.55, `rgba(208, 108, 92, ${alpha * 0.58})`);
        cGrad.addColorStop(1, 'rgba(128, 72, 82, 0)');
      } else {
        cGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        cGrad.addColorStop(0.55, `rgba(236, 244, 250, ${alpha * 0.55})`);
        cGrad.addColorStop(1, 'rgba(210, 228, 244, 0)');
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
    zenithHex: 0x2665a8,
    midHex: 0x6ea6d8,
    horizonHex: 0xdeebe8,
    waterMidHex: 0x5c8596,
    waterHex: 0x2d586c,
    fogHex: 0xd6e5e6,
    fogDensity: 0.00115,
    sunColor: 0xfff5e0,
    sunIntensity: 3.25,
    sunPos: [145, 165, 185],
    fillColor: 0x90c2ec,
    fillIntensity: 0.82,
    hemiSky: 0xa4cef0,
    hemiGround: 0x5e6c54,
    hemiIntensity: 0.90,
    waterColor: 0x2a6176,
    distantHillColor: 0x64848e,
    exposure: 1.02,
    floodGlow: 0.0,
    windowEmissive: 0x000000,
    windowEmissiveIntensity: 0.0,
  },
  dusk: {
    id: 'dusk',
    zenithHex: 0x1c2c58,
    midHex: 0x94525c,
    horizonHex: 0xf4964c,
    waterMidHex: 0x704944,
    waterHex: 0x2a2432,
    fogHex: 0xc8825c,
    fogDensity: 0.00145,
    sunColor: 0xff9a46,
    sunIntensity: 3.45,
    sunPos: [-175, 62, 165],
    fillColor: 0x6b82b8,
    fillIntensity: 0.65,
    hemiSky: 0xdc926c,
    hemiGround: 0x45362c,
    hemiIntensity: 0.78,
    waterColor: 0x3b4252,
    distantHillColor: 0x5c4c58,
    exposure: 1.02,
    floodGlow: 3.2,
    windowEmissive: 0xffb24c,
    windowEmissiveIntensity: 1.05,
  },
  night: {
    id: 'night',
    zenithHex: 0x050a18,
    midHex: 0x0c1732,
    horizonHex: 0x1a2846,
    waterMidHex: 0x101c32,
    waterHex: 0x070d1a,
    fogHex: 0x0e182c,
    fogDensity: 0.00145,
    sunColor: 0x8eb2e8,
    sunIntensity: 0.68,
    sunPos: [120, 150, 160],
    fillColor: 0x364f7c,
    fillIntensity: 0.34,
    hemiSky: 0x24385c,
    hemiGround: 0x181716,
    hemiIntensity: 0.48,
    waterColor: 0x0d1c30,
    distantHillColor: 0x1b2638,
    exposure: 1.14,
    floodGlow: 10.5,
    windowEmissive: 0xffb84c,
    windowEmissiveIntensity: 2.1,
  },
});

export function createYellowCraneAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  // 1. Directional Sun Key Light with shadow map covering Yellow Crane Tower, Terrace & Forecourt
  const sunLight = new THREE.DirectionalLight(0xfff5e0, 3.25);
  sunLight.position.set(145, 165, 185);
  sunLight.target.position.set(0, 30, 16);
  scene.add(sunLight.target);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 40;
    sunLight.shadow.camera.far = 480;
    sunLight.shadow.camera.left = -96;
    sunLight.shadow.camera.right = 96;
    sunLight.shadow.camera.top = 96;
    sunLight.shadow.camera.bottom = -64;
    sunLight.shadow.radius = 2.4;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.03;
  }
  scene.add(sunLight);

  // 2. Yangtze Sky Fill Light
  const fillLight = new THREE.DirectionalLight(0x90c2ec, 0.82);
  fillLight.position.set(-140, 105, 145);
  scene.add(fillLight);

  // 3. Hemisphere Gradient Fill
  const hemiLight = new THREE.HemisphereLight(0xa4cef0, 0x5e6c54, 0.90);
  scene.add(hemiLight);

  // 4. Iconic Wuhan Night Golden Architectural Floodlights bathing the 5-story Yellow Crane Tower!
  const floodLights = [];
  const floodSpecs = [
    { pos: [0, 72, 16], color: 0xffd268, dist: 85 },   // Crown spire & 5F roof golden flood
    { pos: [18, 42, 24], color: 0xffb84a, dist: 95 },  // East-south facade golden uplight
    { pos: [-18, 42, 24], color: 0xffb84a, dist: 95 }, // West-south facade golden uplight
    { pos: [0, 38, -24], color: 0xffb84a, dist: 90 },  // North rear facade uplight
    { pos: [0, 16, 52], color: 0xffd078, dist: 72 },   // Bronze Yellow Crane & Archway glow
    { pos: [-29, 18, 44], color: 0xffe0a8, dist: 55 }, // Shengxiang White Stupa uplight
    { pos: [32, 22, 14], color: 0xffc66e, dist: 55 },  // Millennium Bell Pavilion uplight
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

    const nextSkyTex = createYangtzeSkyTexture(THREE, preset);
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

    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    floodLights.forEach((pt) => {
      pt.intensity = preset.floodGlow;
    });

    if (materials?.yangtzeWater) {
      materials.yangtzeWater.color.setHex(preset.waterColor);
    }
    if (materials?.distantHills) {
      materials.distantHills.color.setHex(preset.distantHillColor);
    }
    if (materials?.latticeWindow) {
      materials.latticeWindow.emissive.setHex(preset.windowEmissive);
      materials.latticeWindow.emissiveIntensity = preset.windowEmissiveIntensity;
    }
    if (materials?.lanternGlow) {
      materials.lanternGlow.emissiveIntensity =
        preset.id === 'night' ? 2.8 : preset.id === 'dusk' ? 1.55 : 0.35;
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
