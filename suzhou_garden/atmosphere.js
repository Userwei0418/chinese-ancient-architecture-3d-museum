/**
 * Suzhou Classical Garden — Jiangnan Misty Sky, Sunset Lotus & Night Lantern Rig
 * (`苏州园林 · 拙政园` 三重江南天光水色照明系统)
 *
 * Moods:
 *   - `day`   (烟雨江南): Celadon-misty Jiangnan daylight, crisp white walls & ink tiles
 *   - `dusk`  (夕照荷风): Warm golden sunset glinting across lotus pond & vermilion Xiaofeihong
 *   - `night` (夜游画舫): Moonlit indigo sky with glowing lattice windows, silk lanterns & pond reflections
 */

const MOOD_PRESETS = {
  day: {
    skyTop: 0x5c89ad,
    skyHorizon: 0xe3ebe8,
    fogColor: 0xd9e3df,
    fogDensity: 0.00165,
    sunColor: 0xfff7e6,
    sunGlowColor: 0xfff9ec,
    sunDiscStrength: 0.56,
    sunIntensity: 2.18,
    sunPos: [92, 128, 96],
    hemiSky: 0xb4d2e6,
    hemiGround: 0x4b5c52,
    hemiIntensity: 1.02,
    rimColor: 0xcbe0ef,
    rimIntensity: 0.46,
    exposure: 1.06,
    lanternEmissive: 0.35,
    windowEmissive: 0.10,
    cloudOpacity: 0.18,
    starsOpacity: 0.0,
    waterColor: 0x2f6058,
  },
  dusk: {
    skyTop: 0x2e355c,
    skyHorizon: 0xea935c,
    fogColor: 0xcf8c68,
    fogDensity: 0.00182,
    sunColor: 0xff9a52,
    sunGlowColor: 0xffb068,
    sunDiscStrength: 1.08,
    sunIntensity: 2.38,
    sunPos: [-128, 42, 86],
    hemiSky: 0xe89f74,
    hemiGround: 0x38342c,
    hemiIntensity: 0.80,
    rimColor: 0xffc988,
    rimIntensity: 0.66,
    exposure: 1.02,
    lanternEmissive: 1.68,
    windowEmissive: 0.68,
    cloudOpacity: 0.20,
    starsOpacity: 0.24,
    waterColor: 0x365258,
  },
  night: {
    skyTop: 0x081020,
    skyHorizon: 0x1d314d,
    fogColor: 0x132238,
    fogDensity: 0.00195,
    sunColor: 0x9cbbe8,
    sunGlowColor: 0xd2e4ff,
    sunDiscStrength: 0.92,
    sunIntensity: 0.90,
    sunPos: [84, 118, -76],
    hemiSky: 0x3a5885,
    hemiGround: 0x182220,
    hemiIntensity: 0.58,
    rimColor: 0x769cd4,
    rimIntensity: 0.42,
    exposure: 1.00,
    lanternEmissive: 3.10,
    windowEmissive: 1.42,
    cloudOpacity: 0.12,
    starsOpacity: 0.90,
    waterColor: 0x16313a,
  },
};

const MOOD_ORDER = ['day', 'dusk', 'night'];

function createProceduralEnvScene(THREE) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xb8d0de);

  const skySoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0xfbf9f2, side: THREE.DoubleSide })
  );
  skySoftbox.position.set(0, 10, 0);
  skySoftbox.rotation.x = Math.PI * 0.5;

  // Crisp whitewashed wall & warm lantern bounce panels for authentic Jiangnan water reflections
  const warmBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshBasicMaterial({ color: 0xffebd0, side: THREE.DoubleSide })
  );
  warmBounce.position.set(10, 4, 8);
  warmBounce.lookAt(0, 0, 0);

  const whiteWallBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 8),
    new THREE.MeshBasicMaterial({ color: 0xf2f0ea, side: THREE.DoubleSide })
  );
  whiteWallBounce.position.set(0, 3, -12);
  whiteWallBounce.lookAt(0, 0, 0);

  const celadonBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: 0x9ec8dc, side: THREE.DoubleSide })
  );
  celadonBounce.position.set(-10, 5, -8);
  celadonBounce.lookAt(0, 0, 0);

  const pondBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0x2e4e44, side: THREE.DoubleSide })
  );
  pondBounce.position.set(0, -8, 0);
  pondBounce.rotation.x = -Math.PI * 0.5;

  envScene.add(skySoftbox, warmBounce, whiteWallBounce, celadonBounce, pondBounce);
  return envScene;
}

export function createSuzhouGardenAtmosphere({
  THREE,
  scene,
  renderer,
  materials,
  isSoftwareGl = false,
}) {
  let currentMood = 'day';

  // Studio PMREM Reflection Map (crucial for pond water clearcoat, brass finials & lacquer)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = createProceduralEnvScene(THREE);
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();

  // Gradient Sky Dome with Sun / Jiangnan Full-Moon Halo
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
        float h = clamp(dir.y * 1.48, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.64));

        float cosTheta = max(dot(dir, uSunDir), 0.0);
        float halo = pow(cosTheta, 10.0) * 0.22 + pow(cosTheta, 64.0) * 0.34;
        float disc = smoothstep(0.9991, 0.99965, cosTheta) * 0.85;
        col += uSunGlowColor * (halo + disc) * uSunDiscStrength;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 20), skyMat);
  scene.add(skyDome);

  // Night Starfield over Suzhou
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 1.6180339) % 1) * Math.PI * 2;
    const phi = Math.acos(0.15 + ((i * 0.37123) % 0.82));
    const r = 1120;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xeef5ff,
    size: 4.0,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3-Point Jiangnan Garden Lighting Rig
  const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.18);
  sunLight.position.set(92, 128, 96);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 340;
    sunLight.shadow.camera.left = -65;
    sunLight.shadow.camera.right = 65;
    sunLight.shadow.camera.top = 65;
    sunLight.shadow.camera.bottom = -65;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb4d2e6, 0x4b5c52, 1.02);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xcbe0ef, 0.46);
  rimLight.position.set(-105, 76, -98);
  scene.add(rimLight);

  // Warm Night Silk-Lantern Point Lights at Yuanxiang Hall, Xiaofeihong, Xiangzhou Boat & Island Pavilion
  const yuanxiangGlow = new THREE.PointLight(0xff9a44, 0, 36, 1.4);
  yuanxiangGlow.position.set(8.0, 10.6, 17.5);
  scene.add(yuanxiangGlow);

  const bridgeGlow = new THREE.PointLight(0xff8533, 0, 28, 1.45);
  bridgeGlow.position.set(-17.0, 9.6, 18.5);
  scene.add(bridgeGlow);

  const boatGlow = new THREE.PointLight(0xff9c48, 0, 34, 1.4);
  boatGlow.position.set(-19.5, 10.2, -3.0);
  scene.add(boatGlow);

  const islandGlow = new THREE.PointLight(0xffa452, 0, 30, 1.4);
  islandGlow.position.set(3.5, 10.6, -3.2);
  scene.add(islandGlow);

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

    yuanxiangGlow.intensity = currentMood === 'night' ? 30 : currentMood === 'dusk' ? 13 : 0;
    bridgeGlow.intensity = currentMood === 'night' ? 22 : currentMood === 'dusk' ? 10 : 0;
    boatGlow.intensity = currentMood === 'night' ? 26 : currentMood === 'dusk' ? 12 : 0;
    islandGlow.intensity = currentMood === 'night' ? 22 : currentMood === 'dusk' ? 10 : 0;

    renderer.toneMappingExposure = p.exposure;
    starMat.opacity = p.starsOpacity;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.cloudMist) materials.cloudMist.opacity = p.cloudOpacity;
      if (materials.pondWater) materials.pondWater.color.setHex(p.waterColor);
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
