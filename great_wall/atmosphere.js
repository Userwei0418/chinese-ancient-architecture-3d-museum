/**
 * Great Wall of China — Yanshan Frontier Atmosphere & 3-Mood Lighting Rig
 *
 * Moods:
 *   - `day`   (燕山晴岚): Crisp northern autumn sky, golden solar halo, cool azure valley fill
 *   - `dusk`  (残阳烽火): Dramatic sunset crimson-gold horizon, glowing setting sun, blazing beacon fires
 *   - `night` (月照边关): Deep moonlit indigo sky ("秦时明月汉时关"), twinkling starfield, Great Wall & Barbican lanterns
 */

const MOOD_PRESETS = {
  day: {
    skyTop: 0x3b6ea5,
    skyHorizon: 0xd8e2ec,
    fogColor: 0xcbd7e2,
    fogDensity: 0.00142,
    sunColor: 0xfff0d4,
    sunGlowColor: 0xfff4dc,
    sunDiscStrength: 0.65,
    sunIntensity: 2.35,
    sunPos: [145, 130, 120],
    hemiSky: 0x9ac2ea,
    hemiGround: 0x5c5344,
    hemiIntensity: 0.95,
    rimColor: 0xb7d4f2,
    rimIntensity: 0.45,
    exposure: 1.04,
    lanternEmissive: 0.35,
    windowEmissive: 0.08,
    cloudOpacity: 0.24,
    starsOpacity: 0.0,
  },
  dusk: {
    skyTop: 0x262848,
    skyHorizon: 0xe6844b,
    fogColor: 0xc67956,
    fogDensity: 0.00172,
    sunColor: 0xff8b42,
    sunGlowColor: 0xff9e54,
    sunDiscStrength: 1.15,
    sunIntensity: 2.55,
    sunPos: [-165, 42, 95],
    hemiSky: 0xe58e62,
    hemiGround: 0x3a2c24,
    hemiIntensity: 0.78,
    rimColor: 0xffc078,
    rimIntensity: 0.72,
    exposure: 1.00,
    lanternEmissive: 1.65,
    windowEmissive: 0.55,
    cloudOpacity: 0.22,
    starsOpacity: 0.28,
  },
  night: {
    skyTop: 0x070d1c,
    skyHorizon: 0x1c2c4a,
    fogColor: 0x132038,
    fogDensity: 0.00192,
    sunColor: 0x9ab8e8,
    sunGlowColor: 0xc8deff,
    sunDiscStrength: 0.92,
    sunIntensity: 0.94,
    sunPos: [110, 125, -90],
    hemiSky: 0x385482,
    hemiGround: 0x181c24,
    hemiIntensity: 0.56,
    rimColor: 0x7096cf,
    rimIntensity: 0.42,
    exposure: 0.97,
    lanternEmissive: 2.85,
    windowEmissive: 1.15,
    cloudOpacity: 0.14,
    starsOpacity: 0.92,
  },
};

const MOOD_ORDER = ['day', 'dusk', 'night'];

function createProceduralEnvScene(THREE) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x9fb8d4);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff7e6, side: THREE.DoubleSide })
  );
  ceiling.position.set(0, 10, 0);
  ceiling.rotation.x = Math.PI * 0.5;
  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4b8, side: THREE.DoubleSide })
  );
  warmPanel.position.set(10, 4, 8);
  warmPanel.lookAt(0, 0, 0);
  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: 0x8db6e6, side: THREE.DoubleSide })
  );
  coolPanel.position.set(-10, 5, -8);
  coolPanel.lookAt(0, 0, 0);
  const groundBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0x5d5345, side: THREE.DoubleSide })
  );
  groundBounce.position.set(0, -8, 0);
  groundBounce.rotation.x = -Math.PI * 0.5;
  envScene.add(ceiling, warmPanel, coolPanel, groundBounce);
  return envScene;
}

export function createGreatWallAtmosphere({ THREE, scene, renderer, materials, isSoftwareGl = false }) {
  let currentMood = 'day';

  // Self-contained Studio PMREM Environment Map for realistic bronze, iron, marble & glazed tile speculars
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = createProceduralEnvScene(THREE);
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();

  // Gradient Frontier Sky Dome with Directional Solar / Frontier Full-Moon Halo (`残阳 / 边关明月`)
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

  // Subtle Northern Frontier Starfield (visible at Dusk & Night)
  const starCount = 580;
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
    color: 0xeaf2ff,
    size: 4.5,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3-Point Mountain Lighting Rig (Warm Sun Key + Cool Sky Hemisphere + Subtle Mountain Rim)
  const sunLight = new THREE.DirectionalLight(0xfff0d4, 2.35);
  sunLight.position.set(145, 130, 120);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 480;
    sunLight.shadow.camera.left = -190;
    sunLight.shadow.camera.right = 190;
    sunLight.shadow.camera.top = 140;
    sunLight.shadow.camera.bottom = -140;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x9ac2ea, 0x5c5344, 0.95);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xb7d4f2, 0.45);
  rimLight.position.set(-140, 85, -135);
  scene.add(rimLight);

  // Warm local Pass Gatehouse + Northern Barbican Courtyard Lantern PointLights (active at dusk/night)
  const passLight = new THREE.PointLight(0xffa43c, 0, 52, 1.4);
  passLight.position.set(0, 16.2, 7.5);
  scene.add(passLight);

  const barbicanLight = new THREE.PointLight(0xff9e38, 0, 46, 1.45);
  barbicanLight.position.set(0, 15.8, -19.5);
  scene.add(barbicanLight);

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

    passLight.intensity = currentMood === 'night' ? 24 : currentMood === 'dusk' ? 12 : 0;
    barbicanLight.intensity = currentMood === 'night' ? 20 : currentMood === 'dusk' ? 10 : 0;
    renderer.toneMappingExposure = p.exposure;
    starMat.opacity = p.starsOpacity;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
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
