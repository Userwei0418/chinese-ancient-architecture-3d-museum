/**
 * Chengyang Yongji Wind-and-Rain Bridge & Dong Drum Tower Village
 * (`广西三江 · 程阳永济风雨桥与侗寨鼓楼`)
 * Three-Mood Subtropical Guangxi Karst & Linxi River Lighting System
 *
 * Moods:
 *   - `day`   (侗乡晴翠): Crisp subtropical morning light over jade-green karst peaks, fir bridge pavilions & emerald Linxi River
 *   - `dusk`  (林溪夕照): Warm golden-amber sunset bathing the 5 bridge pavilions, bamboo waterwheels & 9-eave Drum Tower
 *   - `night` (廊桥渔火): Starlit Sanjiang valley night illuminated by 44 warm Dong brocade lanterns, clan hearth fire & fisherman rafts
 */

function createProceduralEnvScene(THREE) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x9fb8b0);

  const skySoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0xfff8ea, side: THREE.DoubleSide })
  );
  skySoftbox.position.set(0, 10, 0);
  skySoftbox.rotation.x = Math.PI * 0.5;

  const karstMistBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 12),
    new THREE.MeshBasicMaterial({ color: 0xcbe3da, side: THREE.DoubleSide })
  );
  karstMistBounce.position.set(11, 4, 6);
  karstMistBounce.lookAt(0, 0, 0);

  const firWarmBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 10),
    new THREE.MeshBasicMaterial({ color: 0x9c6a43, side: THREE.DoubleSide })
  );
  firWarmBounce.position.set(-10, 4, 0);
  firWarmBounce.lookAt(0, 0, 0);

  const riverJadeBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({ color: 0x356b5e, side: THREE.DoubleSide })
  );
  riverJadeBounce.position.set(0, -8, 0);
  riverJadeBounce.rotation.x = -Math.PI * 0.5;

  envScene.add(skySoftbox, karstMistBounce, firWarmBounce, riverJadeBounce);
  return envScene;
}

const MOOD_PRESETS = {
  day: {
    skyTop: 0x3b7ab5,
    skyHorizon: 0xdbe9e2,
    fogColor: 0xd2e3db,
    fogDensity: 0.00145,
    sunColor: 0xfff7e4,
    sunGlowColor: 0xfff9eb,
    sunDiscStrength: 0.68,
    sunIntensity: 2.28,
    sunPos: [98, 108, 86],
    hemiSky: 0xaad4eb,
    hemiGround: 0x4b5d43,
    hemiIntensity: 1.06,
    rimColor: 0xdff0e8,
    rimIntensity: 0.54,
    exposure: 1.06,
    lanternEmissive: 0.36,
    windowEmissive: 0.16,
    mistOpacity: 0.14,
    starsOpacity: 0.0,
    waterColor: 0x24655c,
    bridgeWarmGlow: 6,
    drumHearthGlow: 12,
  },
  dusk: {
    skyTop: 0x2a3158,
    skyHorizon: 0xea8b49,
    fogColor: 0xcf895e,
    fogDensity: 0.00162,
    sunColor: 0xff9648,
    sunGlowColor: 0xffb36b,
    sunDiscStrength: 1.15,
    sunIntensity: 2.42,
    sunPos: [-118, 42, 78],
    hemiSky: 0xe89c6c,
    hemiGround: 0x3d3528,
    hemiIntensity: 0.86,
    rimColor: 0xffc884,
    rimIntensity: 0.72,
    exposure: 1.04,
    lanternEmissive: 1.85,
    windowEmissive: 0.88,
    mistOpacity: 0.18,
    starsOpacity: 0.25,
    waterColor: 0x2d5456,
    bridgeWarmGlow: 18,
    drumHearthGlow: 24,
  },
  night: {
    skyTop: 0x071021,
    skyHorizon: 0x19304a,
    fogColor: 0x102136,
    fogDensity: 0.00172,
    sunColor: 0x95b8e6,
    sunGlowColor: 0xd8e8ff,
    sunDiscStrength: 0.94,
    sunIntensity: 0.86,
    sunPos: [84, 116, 72],
    hemiSky: 0x365782,
    hemiGround: 0x161d19,
    hemiIntensity: 0.58,
    rimColor: 0x729ad4,
    rimIntensity: 0.48,
    exposure: 1.05,
    lanternEmissive: 3.35,
    windowEmissive: 1.65,
    mistOpacity: 0.08,
    starsOpacity: 0.95,
    waterColor: 0x122f36,
    bridgeWarmGlow: 34,
    drumHearthGlow: 38,
  },
};

const MOOD_ORDER = ['day', 'dusk', 'night'];

export function createChengyangBridgeAtmosphere({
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

  // Procedural Guangxi Karst Sky Dome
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

  // Night Starfield over Sanjiang Karst Valley
  const starCount = 680;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 1.6180339) % 1) * Math.PI * 2;
    const phi = Math.acos(0.15 + ((i * 0.37123) % 0.82));
    const r = 1180;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf4f8ff,
    size: 4.0,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // 3-Point Subtropical Valley Lighting Rig (<= 1 shadow caster)
  const sunLight = new THREE.DirectionalLight(0xfff7e4, 2.28);
  sunLight.position.set(98, 108, 86);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    sunLight.shadow.camera.left = -88;
    sunLight.shadow.camera.right = 88;
    sunLight.shadow.camera.top = 78;
    sunLight.shadow.camera.bottom = -78;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xaad4eb, 0x4b5d43, 1.06);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xdff0e8, 0.54);
  rimLight.position.set(-112, 82, -92);
  scene.add(rimLight);

  // Warm Architectural Lantern & Clan Hearth Point Lights (non-shadowing)
  const centralPavilionLight = new THREE.PointLight(0xffa447, 6, 36, 1.35);
  centralPavilionLight.position.set(0, 7.2, 0);
  scene.add(centralPavilionLight);

  const westSpanLight = new THREE.PointLight(0xff9c3f, 6, 30, 1.4);
  westSpanLight.position.set(-22, 6.8, 0);
  scene.add(westSpanLight);

  const eastSpanLight = new THREE.PointLight(0xff9c3f, 6, 30, 1.4);
  eastSpanLight.position.set(22, 6.8, 0);
  scene.add(eastSpanLight);

  const drumHearthLight = new THREE.PointLight(0xff8e36, 12, 34, 1.35);
  drumHearthLight.position.set(-56.5, 4.8, -18.0);
  scene.add(drumHearthLight);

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

    centralPavilionLight.intensity = p.bridgeWarmGlow;
    westSpanLight.intensity = p.bridgeWarmGlow * 0.82;
    eastSpanLight.intensity = p.bridgeWarmGlow * 0.82;
    drumHearthLight.intensity = p.drumHearthGlow;

    renderer.toneMappingExposure = p.exposure;
    starMat.opacity = p.starsOpacity;

    if (materials) {
      if (materials.lanternGlow) materials.lanternGlow.emissiveIntensity = p.lanternEmissive;
      if (materials.latticeWindow) materials.latticeWindow.emissiveIntensity = p.windowEmissive;
      if (materials.valleyMist) materials.valleyMist.opacity = p.mistOpacity;
      if (materials.linxiWater) materials.linxiWater.color.setHex(p.waterColor);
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
