/**
 * Fujian Tulou — Minxi Mountain-Valley Atmosphere & 3-Mood Lighting Rig
 * (福建土楼 · 闽西山谷天光云雾与万家红灯照明系统)
 *
 * Moods:
 *   - `day`   (闽西晴翠): Crisp subtropical emerald valley light, soft mist, warm rammed-earth sunlight
 *   - `dusk`  (炊烟暮色): Golden-amber sunset over Minxi tea terraces, warm lantern awakening
 *   - `night` (万家红灯): Deep starlit mountain night illuminated by 4 concentric rings of Hakka red lanterns
 */

const MOOD_PRESETS = {
  day: {
    skyTop: 0x3b76ad,
    skyHorizon: 0xdce8e6,
    fogColor: 0xcfdfdc,
    fogDensity: 0.00148,
    sunColor: 0xfff3da,
    sunGlowColor: 0xfff6e2,
    sunDiscStrength: 0.62,
    sunIntensity: 2.32,
    sunPos: [120, 138, 112],
    hemiSky: 0xa2cae8,
    hemiGround: 0x4f5c3e,
    hemiIntensity: 0.96,
    rimColor: 0xc2dcf2,
    rimIntensity: 0.44,
    exposure: 1.05,
    lanternEmissive: 0.38,
    windowEmissive: 0.10,
    cloudOpacity: 0.24,
    starsOpacity: 0.0,
  },
  dusk: {
    skyTop: 0x2a2d52,
    skyHorizon: 0xe88b52,
    fogColor: 0xc8825e,
    fogDensity: 0.00168,
    sunColor: 0xff9248,
    sunGlowColor: 0xffa65c,
    sunDiscStrength: 1.12,
    sunIntensity: 2.48,
    sunPos: [-148, 44, 96],
    hemiSky: 0xe6966a,
    hemiGround: 0x383226,
    hemiIntensity: 0.78,
    rimColor: 0xffc47e,
    rimIntensity: 0.68,
    exposure: 1.01,
    lanternEmissive: 1.75,
    windowEmissive: 0.62,
    cloudOpacity: 0.22,
    starsOpacity: 0.26,
  },
  night: {
    skyTop: 0x070e1d,
    skyHorizon: 0x1b2c48,
    fogColor: 0x121f35,
    fogDensity: 0.00186,
    sunColor: 0x95b4e4,
    sunGlowColor: 0xc8deff,
    sunDiscStrength: 0.90,
    sunIntensity: 0.88,
    sunPos: [96, 128, -88],
    hemiSky: 0x36527e,
    hemiGround: 0x181e1c,
    hemiIntensity: 0.56,
    rimColor: 0x6f95ce,
    rimIntensity: 0.40,
    exposure: 0.99,
    lanternEmissive: 3.15,
    windowEmissive: 1.32,
    cloudOpacity: 0.14,
    starsOpacity: 0.92,
  },
};

const MOOD_ORDER = ['day', 'dusk', 'night'];

function createProceduralEnvScene(THREE) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x9ec0d6);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff8e8, side: THREE.DoubleSide })
  );
  ceiling.position.set(0, 10, 0);
  ceiling.rotation.x = Math.PI * 0.5;
  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe3b5, side: THREE.DoubleSide })
  );
  warmPanel.position.set(10, 4, 8);
  warmPanel.lookAt(0, 0, 0);
  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: 0x8fbce6, side: THREE.DoubleSide })
  );
  coolPanel.position.set(-10, 5, -8);
  coolPanel.lookAt(0, 0, 0);
  const groundBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0x4f5c3e, side: THREE.DoubleSide })
  );
  groundBounce.position.set(0, -8, 0);
  groundBounce.rotation.x = -Math.PI * 0.5;
  envScene.add(ceiling, warmPanel, coolPanel, groundBounce);
  return envScene;
}

export function createFujianTulouAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  let currentMood = 'day';

  // Self-contained Studio PMREM Environment Map (zero external HDR / RoomEnvironment file dependency)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = createProceduralEnvScene(THREE);
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();

  // Gradient Sky Dome with Solar / Full-Moon Halo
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
        float halo = pow(cosTheta, 10.0) * 0.24 + pow(cosTheta, 64.0) * 0.36;
        float disc = smoothstep(0.9991, 0.99965, cosTheta) * 0.85;
        col += uSunGlowColor * (halo + disc) * uSunDiscStrength;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 20), skyMat);
  scene.add(skyDome);

  // Subtropical Mountain Starfield (visible at Dusk & Night)
  const starCount = 560;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 1.6180339) % 1) * Math.PI * 2;
    const phi = Math.acos(0.14 + ((i * 0.37123) % 0.84));
    const r = 1180;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xeef5ff,
    size: 4.4,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3-Point Mountain Lighting Rig (Warm Sun Key + Cool/Verdant Hemisphere + Rim)
  const sunLight = new THREE.DirectionalLight(0xfff3da, 2.32);
  sunLight.position.set(120, 138, 112);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -125;
    sunLight.shadow.camera.right = 105;
    sunLight.shadow.camera.top = 115;
    sunLight.shadow.camera.bottom = -115;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xa2cae8, 0x4f5c3e, 0.96);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xc2dcf2, 0.44);
  rimLight.position.set(-130, 88, -125);
  scene.add(rimLight);

  // Warm Hakka Red-Lantern Courtyard Glow Lights (active at dusk/night inside Chengqilou, Gate & Shizelou!)
  const courtGlowLight = new THREE.PointLight(0xff7d2e, 0, 58, 1.35);
  courtGlowLight.position.set(0, 18.5, 0);
  scene.add(courtGlowLight);

  const gateGlowLight = new THREE.PointLight(0xff6b24, 0, 32, 1.45);
  gateGlowLight.position.set(0, 12.2, 34.0);
  scene.add(gateGlowLight);

  const squareGlowLight = new THREE.PointLight(0xff8436, 0, 38, 1.45);
  squareGlowLight.position.set(-60, 16.5, -14);
  scene.add(squareGlowLight);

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

    courtGlowLight.intensity = currentMood === 'night' ? 38 : currentMood === 'dusk' ? 16 : 0;
    gateGlowLight.intensity = currentMood === 'night' ? 22 : currentMood === 'dusk' ? 10 : 0;
    squareGlowLight.intensity = currentMood === 'night' ? 24 : currentMood === 'dusk' ? 11 : 0;

    renderer.toneMappingExposure = p.exposure;
    starMat.opacity = p.starsOpacity;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.outerPartition) materials.outerPartition.emissiveIntensity = p.windowEmissive;
      if (materials.innerPartition) materials.innerPartition.emissiveIntensity = p.windowEmissive;
      if (materials.cloudMist) materials.cloudMist.opacity = p.cloudOpacity;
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
