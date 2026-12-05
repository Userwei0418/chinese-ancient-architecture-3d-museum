/**
 * Dunhuang Mogao Caves — Silk Road Desert Sky, Sanwei Sunrise & Starry Grotto Lighting Rig
 * (`敦煌莫高窟 · 九层楼与千佛洞窟` 三重丝路大漠天光照明系统)
 *
 * Moods:
 *   - `day`   (大漠晴空): Cobalt-azure Dunhuang sky & crisp east Sanwei morning sun illuminating the east-facing cliff & Nine-Story Pavilion
 *   - `dusk`  (长河落日): Rich Tang-frontier amber-crimson sunset bathing battered red walls, golden poplars, stupas & sandstone grottoes
 *   - `night` (敦煌星夜): Vast Silk Road desert starfield with warm golden sanctuary light radiating from the Colossal Maitreya chamber & palace lanterns
 */

const MOOD_PRESETS = {
  day: {
    skyTop: 0x2b67a6,
    skyHorizon: 0xeadac0,
    fogColor: 0xe3d1b4,
    fogDensity: 0.00135,
    sunColor: 0xfff4dc,
    sunGlowColor: 0xfff8e6,
    sunDiscStrength: 0.65,
    sunIntensity: 2.36,
    sunPos: [132, 96, 56], // East-southeast Sanwei morning sun (`三危佛光`) casting crisp eave & cliff strata shadows!
    hemiSky: 0x9ec6eb,
    hemiGround: 0x7d6242,
    hemiIntensity: 1.02,
    rimColor: 0xffe2b3,
    rimIntensity: 0.56,
    exposure: 1.05,
    lanternEmissive: 0.35,
    windowEmissive: 0.14,
    hazeOpacity: 0.15,
    starsOpacity: 0.0,
    waterColor: 0x2b6662,
    buddhaChamberLight: 18,
  },
  dusk: {
    skyTop: 0x282b52,
    skyHorizon: 0xec8642,
    fogColor: 0xd28250,
    fogDensity: 0.00158,
    sunColor: 0xff9142,
    sunGlowColor: 0xffad60,
    sunDiscStrength: 1.15,
    sunIntensity: 2.48,
    sunPos: [122, 38, -74],
    hemiSky: 0xeb9b6a,
    hemiGround: 0x4a3424,
    hemiIntensity: 0.84,
    rimColor: 0xffc47d,
    rimIntensity: 0.74,
    exposure: 1.03,
    lanternEmissive: 1.80,
    windowEmissive: 0.78,
    hazeOpacity: 0.19,
    starsOpacity: 0.28,
    waterColor: 0x355359,
    buddhaChamberLight: 26,
  },
  night: {
    skyTop: 0x060d1c,
    skyHorizon: 0x1b2d4a,
    fogColor: 0x101d32,
    fogDensity: 0.00168,
    sunColor: 0x9abbe8,
    sunGlowColor: 0xd6e6ff,
    sunDiscStrength: 0.96,
    sunIntensity: 0.88,
    sunPos: [96, 114, 62],
    hemiSky: 0x385785,
    hemiGround: 0x1d1914,
    hemiIntensity: 0.56,
    rimColor: 0x759bd4,
    rimIntensity: 0.46,
    exposure: 1.03,
    lanternEmissive: 3.25,
    windowEmissive: 1.50,
    hazeOpacity: 0.08,
    starsOpacity: 0.95,
    waterColor: 0x152f38,
    buddhaChamberLight: 42,
  },
};

const MOOD_ORDER = ['day', 'dusk', 'night'];

function createProceduralEnvScene(THREE) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xc4b89e);

  const skySoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0xfff6e5, side: THREE.DoubleSide })
  );
  skySoftbox.position.set(0, 10, 0);
  skySoftbox.rotation.x = Math.PI * 0.5;

  const sandBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 12),
    new THREE.MeshBasicMaterial({ color: 0xe6be7e, side: THREE.DoubleSide })
  );
  sandBounce.position.set(11, 3, 6);
  sandBounce.lookAt(0, 0, 0);

  const redWallBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 10),
    new THREE.MeshBasicMaterial({ color: 0xb54b38, side: THREE.DoubleSide })
  );
  redWallBounce.position.set(-10, 4, 0);
  redWallBounce.lookAt(0, 0, 0);

  const azureSkyBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshBasicMaterial({ color: 0x7db0de, side: THREE.DoubleSide })
  );
  azureSkyBounce.position.set(8, 6, -10);
  azureSkyBounce.lookAt(0, 0, 0);

  const groundBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0x6e583d, side: THREE.DoubleSide })
  );
  groundBounce.position.set(0, -8, 0);
  groundBounce.rotation.x = -Math.PI * 0.5;

  envScene.add(skySoftbox, sandBounce, redWallBounce, azureSkyBounce, groundBounce);
  return envScene;
}

export function createMogaoCavesAtmosphere({
  THREE,
  scene,
  renderer,
  materials,
  isSoftwareGl = false,
}) {
  let currentMood = 'day';

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = createProceduralEnvScene(THREE);
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();

  const skyUniforms = {
    uTopColor: { value: new THREE.Color(MOOD_PRESETS.day.skyTop) },
    uHorizonColor: { value: new THREE.Color(MOOD_PRESETS.day.skyHorizon) },
    uSunDir: { value: new THREE.Vector3(...MOOD_PRESETS.day.sunPos).normalize() },
    uSunGlowColor: { value: new THREE.Color(MOOD_PRESETS.day.sunGlowColor) },
    uSunDiscStrength: { value: MOOD_PRESETS.day.sunDiscStrength },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunGlowColor;
      uniform float uSunDiscStrength;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 1.45, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.62));

        float cosTheta = max(dot(dir, uSunDir), 0.0);
        float halo = pow(cosTheta, 9.0) * 0.24 + pow(cosTheta, 64.0) * 0.36;
        float disc = smoothstep(0.9990, 0.99965, cosTheta) * 0.90;
        col += uSunGlowColor * (halo + disc) * uSunDiscStrength;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 20), skyMat);
  scene.add(skyDome);

  const starCount = 720;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 1.6180339) % 1) * Math.PI * 2;
    const phi = Math.acos(0.14 + ((i * 0.37123) % 0.83));
    const r = 1180;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf4f7ff,
    size: 4.2,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3-Point Silk Road Cliff & Oasis Lighting Rig (<= 1 shadow caster)
  const sunLight = new THREE.DirectionalLight(0xfff4dc, 2.36);
  sunLight.position.set(132, 96, 56);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 380;
    sunLight.shadow.camera.left = -86;
    sunLight.shadow.camera.right = 86;
    sunLight.shadow.camera.top = 82;
    sunLight.shadow.camera.bottom = -82;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x9ec6eb, 0x7d6242, 1.02);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xffe2b3, 0.56);
  rimLight.position.set(-120, 88, -86);
  scene.add(rimLight);

  // Warm Sanctuary Illumination inside Cave 96 Colossal Maitreya Chamber + Forecourt Lantern Glows
  const buddhaHeadGlow = new THREE.PointLight(0xffbe66, 18, 36, 1.3);
  buddhaHeadGlow.position.set(-9.8, 28.8, 0);
  scene.add(buddhaHeadGlow);

  const buddhaBaseGlow = new THREE.PointLight(0xffaa4c, 13, 32, 1.35);
  buddhaBaseGlow.position.set(-9.2, 8.2, 0);
  scene.add(buddhaBaseGlow);

  const libraryGlow = new THREE.PointLight(0xff9d42, 0, 28, 1.4);
  libraryGlow.position.set(-4.5, 4.8, 30.0);
  scene.add(libraryGlow);

  const paifangGlow = new THREE.PointLight(0xffa44c, 0, 32, 1.4);
  paifangGlow.position.set(42.5, 6.2, 0);
  scene.add(paifangGlow);

  const fog = new THREE.FogExp2(MOOD_PRESETS.day.fogColor, MOOD_PRESETS.day.fogDensity);
  scene.fog = fog;

  function applyMood(moodId) {
    const p = MOOD_PRESETS[moodId] || MOOD_PRESETS.day;
    currentMood = MOOD_PRESETS[moodId] ? moodId : 'day';

    skyUniforms.uTopColor.value.setHex(p.skyTop);
    skyUniforms.uHorizonColor.value.setHex(p.skyHorizon);
    skyUniforms.uSunDir.value.set(...p.sunPos).normalize();
    skyUniforms.uSunGlowColor.value.setHex(p.sunGlowColor);
    skyUniforms.uSunDiscStrength.value = p.sunDiscStrength;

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

    buddhaHeadGlow.intensity = p.buddhaChamberLight;
    buddhaBaseGlow.intensity = p.buddhaChamberLight * 0.72;
    libraryGlow.intensity = currentMood === 'night' ? 24 : currentMood === 'dusk' ? 11 : 5;
    paifangGlow.intensity = currentMood === 'night' ? 28 : currentMood === 'dusk' ? 12 : 0;

    renderer.toneMappingExposure = p.exposure;
    starMat.opacity = p.starsOpacity;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.desertHaze) materials.desertHaze.opacity = p.hazeOpacity;
      if (materials.oasisWater) materials.oasisWater.color.setHex(p.waterColor);
    }
  }

  applyMood('day');

  return {
    getMood: () => currentMood,
    setMood: (m) => applyMood(m),
    cycleMood() {
      const idx = (MOOD_ORDER.indexOf(currentMood) + 1) % MOOD_ORDER.length;
      applyMood(MOOD_ORDER[idx]);
      return currentMood;
    },
    dispose() {
      envTex.dispose();
      skyMat.dispose();
      skyDome.geometry.dispose();
      starGeo.dispose();
      starMat.dispose();
    },
  };
}
