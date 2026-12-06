/**
 * Poetic Four-Time-of-Day Sky, Cloud-Scattering & Dynamic PMREM IBL Engine
 * (`华夏古建数字博物馆 · 四时天光云水与落霞意境引擎`)
 *
 * Shared across all 25 architectural exhibition halls (`dawn` 晨曦晓雾 / `day` 晴昼长天 / `dusk` 落霞秋水 / `night` 星汉宫灯).
 *
 * Key Physical & Artistic Guarantees:
 *   1. True Tone-Mapped & Color-Space-Correct GLSL Sky Dome (`<tonemapping_fragment>` + `<colorspace_fragment>`),
 *      eliminating raw linear-sRGB blood-orange saturation bugs in Three.js r186.
 *   2. Azimuthal Rayleigh + Mie Twilight Palette ("落霞与孤鹜齐飞，秋水共长天一色"):
 *      Warm golden-apricot & peach-rose concentrated in the solar sector while the cross/anti-solar sky
 *      vault transitions through translucent cerulean-indigo, misty celadon, and twilight periwinkle.
 *   3. Perspective-Projected 3D FBM `流霞 / 卷云` Cloud Strata with bottom-lit solar rim gilding
 *      and soft slate-lilac upper cloud shadows — genuine Chinese landscape scroll clouds.
 *   4. Exact sRGB `scene.fog` Horizon Matching (`uFogColorSRGB` post-tonemap mist veil) + dithering
 *      so distant terrain and water dissolve into the sky with zero visible horizon polygon seam.
 *   5. Live Per-Mood Equirectangular `PMREMGenerator` Environment Map (`scene.environment`)
 *      so glazed tiles, gilded finials (`鎏金鸱吻/宝顶`), bronze, and water reflect every time of day.
 */

export const DEFAULT_MOOD_ORDER = Object.freeze(['day', 'dusk', 'night', 'dawn']);

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0 || 1e-6));
  return t * t * (3 - 2 * t);
}

function hexToSrgb01(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/**
 * Curated baseline sky palettes for the 4 poetic times of day.
 * Individual halls can override any hex/scalar via `paletteOverrides[mood]` to express regional character
 * (e.g. Lhasa 3,700m sapphire sky, Dunhuang Silk Road desert twilight, Jiangnan misty celadon, Ganjiang `秋水长天`).
 */
export const BASE_SKY_PALETTES = Object.freeze({
  dawn: {
    zenithHex: 0x2c527a,        // Clear morning Prussian-cerulean zenith
    midCoolHex: 0x6f96b2,       // Cool misty duck-egg celadon-blue
    midWarmHex: 0xa892a4,       // Pale morning lotus-lilac
    horizonCoolHex: 0xcbdbe0,   // Translucent river/mountain morning mist
    horizonWarmHex: 0xf4c8a6,   // Gentle eastern pearl-peach & pale gold sunrise
    sunGlowHex: 0xffe8c8,       // Soft champagne-gold morning aureole
    sunDiscStrength: 0.72,
    azimuthFocus: 1.75,
    cloudCoverage: 0.50,
    cloudOpacity: 0.62,
    cloudLitHex: 0xffe2c4,      // Morning rose-pearl gilded cloud rims
    cloudMidHex: 0xd9c6cf,      // Soft misty pearl-lilac cloud body
    cloudShadowHex: 0x7c90a8,   // Cool slate-blue morning cloud shadow
    cirrusStrength: 0.38,
    horizonMistHeight: 0.13,
    starStrength: 0.08,
    milkyWayStrength: 0.0,
    groundBounceHex: 0x52605c,
    envIntensity: 0.88,
  },
  day: {
    zenithHex: 0x2b6399,        // Luminous classical Chinese azure (`天青 / 晴空蓝`)
    midCoolHex: 0x6ea3c9,       // Clear sky cerulean
    midWarmHex: 0x82b2d1,       // Sunward soft azure-celadon
    horizonCoolHex: 0xd5e4e2,   // Pale jade-celadon atmospheric mist
    horizonWarmHex: 0xe6ece6,   // Warm ivory-celadon sunward horizon
    sunGlowHex: 0xfff8e8,       // Clean warm ivory solar halo
    sunDiscStrength: 0.62,
    azimuthFocus: 1.45,
    cloudCoverage: 0.46,
    cloudOpacity: 0.52,
    cloudLitHex: 0xfffdf8,      // Crisp sunlit white cumulus/cirrus wisps
    cloudMidHex: 0xeaf1f5,      // Airy sky-tinted white
    cloudShadowHex: 0x9ab4c9,   // Translucent cerulean cloud underside
    cirrusStrength: 0.44,
    horizonMistHeight: 0.105,
    starStrength: 0.0,
    milkyWayStrength: 0.0,
    groundBounceHex: 0x5c6858,
    envIntensity: 0.92,
  },
  dusk: {
    // "落霞与孤鹜齐飞，秋水共长天一色" — Cool twilight cerulean-indigo vault + gilded apricot-rose trailing clouds!
    zenithHex: 0x1e385c,        // Deep translucent twilight indigo-cerulean (never muddy brown!)
    midCoolHex: 0x486b8a,       // Anti-solar `秋水长天` twilight slate-cerulean
    midWarmHex: 0x8e6b7e,       // Solar-sector dusky orchid-rose transition
    horizonCoolHex: 0xaabdc4,   // Anti-solar misty celadon-silver & pale evening haze
    horizonWarmHex: 0xefb07e,   // Refined molten apricot-gold & peach-rose (zero harsh `#DE3B0F`!)
    sunGlowHex: 0xffdca8,       // Radiant warm amber-champagne setting sun corona
    sunDiscStrength: 1.05,
    azimuthFocus: 1.85,
    cloudCoverage: 0.56,
    cloudOpacity: 0.78,
    cloudLitHex: 0xffd29a,      // Gilded sunset champagne-apricot cloud rims (`霞光流金`)
    cloudMidHex: 0xe3957c,      // Translucent coral-rose `落霞` cloud body (`绯霞`)
    cloudShadowHex: 0x556282,   // Poetic twilight violet-slate cloud shadow (`暮云苍紫`)
    cirrusStrength: 0.58,
    horizonMistHeight: 0.115,
    starStrength: 0.16,
    milkyWayStrength: 0.06,
    groundBounceHex: 0x48444a,
    envIntensity: 0.86,
  },
  night: {
    zenithHex: 0x060f20,        // Deep velvety midnight sapphire-indigo
    midCoolHex: 0x10223d,       // Clear nocturnal Prussian blue
    midWarmHex: 0x162c4c,       // Moonlit silver-indigo sector
    horizonCoolHex: 0x1d334f,   // Distant moonlit mountain/river mist
    horizonWarmHex: 0x243d5c,   // Subtle silver-blue lunar horizon sheen
    sunGlowHex: 0xdcebff,       // Crisp silver-ice full-moon halo (`皓月千里`)
    sunDiscStrength: 0.92,
    azimuthFocus: 1.65,
    cloudCoverage: 0.36,
    cloudOpacity: 0.28,
    cloudLitHex: 0x9ab8dc,      // Silver moonlit cloud edges (`月华流云`)
    cloudMidHex: 0x3b5374,      // Nocturnal indigo cloud veil
    cloudShadowHex: 0x122038,   // Deep midnight shadow
    cirrusStrength: 0.24,
    horizonMistHeight: 0.105,
    starStrength: 0.95,
    milkyWayStrength: 0.34,
    groundBounceHex: 0x141d29,
    envIntensity: 0.68,
  },
});

/**
 * Paints a 256x128 equirectangular sRGB DataTexture matching the active mood's azimuthal sky,
 * `流霞` cloud warmth, solar/lunar corona, and ground bounce so `PMREMGenerator` produces
 * rich, physically accurate reflections on glazed roof tiles, gold finials, bronze, and water.
 */
function updateEquirectEnvBuffer(envBuf, palette, sunDirArr, fogHex) {
  const { bytes, w, h, tex } = envBuf;
  const zen = hexToSrgb01(palette.zenithHex);
  const midC = hexToSrgb01(palette.midCoolHex);
  const midW = hexToSrgb01(palette.midWarmHex);
  const horC = hexToSrgb01(palette.horizonCoolHex);
  const horW = hexToSrgb01(palette.horizonWarmHex);
  const fogC = hexToSrgb01(fogHex);
  const sunG = hexToSrgb01(palette.sunGlowHex);
  const cldL = hexToSrgb01(palette.cloudLitHex);
  const gndB = hexToSrgb01(palette.groundBounceHex);

  const sx = sunDirArr[0];
  const sy = sunDirArr[1];
  const sz = sunDirArr[2];
  const sHorizLen = Math.hypot(sx, sz) || 1;
  const sax = sx / sHorizLen;
  const saz = sz / sHorizLen;

  for (let y = 0; y < h; y++) {
    // Row 0 = bottom (-pi/2) or top? In Three.js DataTexture (flipY = false), v=0 is bottom (-Y) and v=1 is top (+Y)!
    const v = (y + 0.5) / h;
    const lat = (v - 0.5) * Math.PI;
    const dirY = Math.sin(lat);
    const cosLat = Math.cos(lat);

    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const phi = (u - 0.5) * Math.PI * 2;
      const dx = cosLat * Math.cos(phi);
      const dz = cosLat * Math.sin(phi);

      const dHorizLen = Math.hypot(dx, dz) || 1;
      const azDot = ((dx / dHorizLen) * sax + (dz / dHorizLen) * saz) * 0.5 + 0.5;
      const warmSector = Math.pow(clamp01(azDot), palette.azimuthFocus);

      let r;
      let g;
      let b;

      if (dirY >= 0) {
        const mr = lerp(midC[0], midW[0], warmSector * 0.85);
        const mg = lerp(midC[1], midW[1], warmSector * 0.85);
        const mb = lerp(midC[2], midW[2], warmSector * 0.85);

        const hr = lerp(horC[0], horW[0], warmSector);
        const hg = lerp(horC[1], horW[1], warmSector);
        const hb = lerp(horC[2], horW[2], warmSector);

        const tMid = smoothstep(0.0, 0.30, dirY);
        const tZen = smoothstep(0.18, 0.88, dirY);
        r = lerp(lerp(hr, mr, tMid), zen[0], tZen);
        g = lerp(lerp(hg, mg, tMid), zen[1], tZen);
        b = lerp(lerp(hb, mb, tMid), zen[2], tZen);

        // Soft `流霞` cloud band warmth in mid-low sky for authentic water & glazed-tile speculars
        const cloudBand =
          Math.sin(phi * 3.0 + dirY * 9.0) * 0.5 + 0.5;
        const cloudWeight =
          palette.cloudOpacity *
          0.26 *
          smoothstep(0.03, 0.16, dirY) *
          (1.0 - smoothstep(0.32, 0.72, dirY)) *
          cloudBand *
          (0.35 + 0.65 * Math.pow(azDot, 0.7));
        r = lerp(r, cldL[0], cloudWeight);
        g = lerp(g, cldL[1], cloudWeight);
        b = lerp(b, cldL[2], cloudWeight);

        // Solar / Lunar specular highlight in PMREM environment map
        const cosSun = Math.max(0, dx * sx + dirY * sy + dz * sz);
        const halo =
          (Math.pow(cosSun, 8) * 0.22 + Math.pow(cosSun, 48) * 0.55) *
          palette.sunDiscStrength;
        r += sunG[0] * halo;
        g += sunG[1] * halo;
        b += sunG[2] * halo;

        const mist = Math.pow(1.0 - smoothstep(0.0, palette.horizonMistHeight, dirY), 2.1);
        r = lerp(r, fogC[0], mist * 0.92);
        g = lerp(g, fogC[1], mist * 0.92);
        b = lerp(b, fogC[2], mist * 0.92);
      } else {
        const tDown = smoothstep(0.0, 0.42, -dirY);
        r = lerp(fogC[0], gndB[0], tDown);
        g = lerp(fogC[1], gndB[1], tDown);
        b = lerp(fogC[2], gndB[2], tDown);
      }

      const idx = (y * w + x) * 4;
      bytes[idx] = Math.min(255, Math.max(0, Math.round(r * 255)));
      bytes[idx + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
      bytes[idx + 2] = Math.min(255, Math.max(0, Math.round(b * 255)));
      bytes[idx + 3] = 255;
    }
  }
  tex.needsUpdate = true;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vSkyDir;
  void main() {
    vSkyDir = position;
    // Rotation-only view transform: sky dome stays infinitely distant with zero camera-bounds clipping
    mat4 rotView = mat4(mat3(viewMatrix));
    gl_Position = projectionMatrix * rotView * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uMidCoolColor;
  uniform vec3 uMidWarmColor;
  uniform vec3 uHorizonCoolColor;
  uniform vec3 uHorizonWarmColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunGlowColor;
  uniform float uSunDiscStrength;
  uniform float uAzimuthFocus;

  uniform float uCloudCoverage;
  uniform float uCloudOpacity;
  uniform vec3 uCloudLitColor;
  uniform vec3 uCloudMidColor;
  uniform vec3 uCloudShadowColor;
  uniform float uCirrusStrength;

  uniform float uHorizonMistHeight;
  uniform vec3 uFogColorSRGB;
  uniform vec3 uGroundNadirColor;

  uniform float uStarStrength;
  uniform float uMilkyWayStrength;
  uniform float uCloudSeed;

  varying vec3 vSkyDir;

  // High-precision hash without sine-grid banding
  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  const mat2 OCT_ROT = mat2(0.80, -0.60, 0.60, 0.80);

  // 4-octave rotated FBM for organic, non-grid Chinese scroll cloud wisps
  float fbmClouds(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 4; i++) {
      v += amp * valueNoise(p);
      p = OCT_ROT * p * 2.07 + vec2(17.3, 9.7);
      amp *= 0.50;
    }
    return v;
  }

  // Crisp procedural star layer on spherical cells
  float starLayer(vec2 sp, float densityKeep) {
    vec2 id = floor(sp);
    vec2 gv = fract(sp) - 0.5;
    float rnd = hash21(id);
    if (rnd < densityKeep) return 0.0;
    vec2 jitter = (vec2(hash21(id + 7.13), hash21(id + 19.41)) - 0.5) * 0.68;
    float d = length(gv - jitter);
    float radius = mix(0.035, 0.105, fract(rnd * 31.7));
    float core = smoothstep(radius, 0.0, d);
    return core * core * mix(0.35, 1.0, fract(rnd * 97.3));
  }

  #include <common>
  #include <dithering_pars_fragment>

  void main() {
    vec3 dir = normalize(vSkyDir);
    float y = dir.y;

    vec2 sunHoriz = normalize(vec2(uSunDir.x, uSunDir.z) + vec2(1e-5, 0.0));
    vec2 dirHoriz = normalize(vec2(dir.x, dir.z) + vec2(1e-5, 0.0));
    float azDot = dot(dirHoriz, sunHoriz) * 0.5 + 0.5;
    float warmSector = pow(clamp(azDot, 0.0, 1.0), uAzimuthFocus);

    // 1. Azimuthal Rayleigh + Twilight Vault Gradient ("秋水共长天一色")
    vec3 midSky = mix(uMidCoolColor, uMidWarmColor, warmSector * 0.86);
    vec3 horSky = mix(uHorizonCoolColor, uHorizonWarmColor, warmSector);

    float hLow = smoothstep(-0.02, 0.28, y);
    float hHigh = smoothstep(0.14, 0.88, y);
    vec3 skyCol = mix(mix(horSky, midSky, hLow), uZenithColor, pow(hHigh, 0.86));

    // Below-horizon nadir gentle gradient (hidden behind terrain, smooths reflection edge)
    if (y < 0.0) {
      skyCol = mix(horSky, uGroundNadirColor, smoothstep(0.0, 0.35, -y));
    }

    // 2. Nocturnal Starfield & Milky Way Silver River (星汉灿烂)
    if (uStarStrength > 0.005 && y > 0.01) {
      float horizonFade = smoothstep(0.015, 0.22, y);
      float lon = atan(dir.z, dir.x);
      float lat = asin(clamp(y, -1.0, 1.0));
      vec2 sphereUV = vec2(lon * cos(lat), lat);

      float s1 = starLayer(sphereUV * 92.0 + uCloudSeed, 0.88);
      float s2 = starLayer(sphereUV * 168.0 - uCloudSeed * 1.7, 0.925) * 0.65;
      float temp = hash21(floor(sphereUV * 92.0));
      vec3 starTint = mix(vec3(0.72, 0.85, 1.0), vec3(1.0, 0.88, 0.72), temp);
      skyCol += starTint * (s1 + s2) * uStarStrength * 1.65 * horizonFade;

      if (uMilkyWayStrength > 0.005) {
        float galPlane = abs(dot(dir, normalize(vec3(0.44, 0.66, -0.61))));
        float mwBand = exp(-galPlane * galPlane * 16.0);
        float mwDust = fbmClouds(sphereUV * 5.5 + vec2(3.1, 7.4));
        skyCol += vec3(0.11, 0.16, 0.28) * mwBand * mwDust * uMilkyWayStrength * horizonFade;
      }
    }

    // 3. Solar / Lunar Corona & Limb-Darkened Disc (落日熔金 / 皓月千里)
    float cosSun = max(dot(dir, uSunDir), 0.0);
    float aboveHorizon = smoothstep(-0.04, 0.045, y);
    // Subtle, wide poetic atmospheric glow — never a harsh orange wall
    float wideGlow = pow(cosSun, 6.0) * 0.12 * smoothstep(-0.08, 0.35, uSunDir.y + 0.18);
    float innerHalo = pow(cosSun, 36.0) * 0.26 + pow(cosSun, 160.0) * 0.35;
    float sunDisc = smoothstep(0.99915, 0.99972, cosSun) * 1.35;
    skyCol += uSunGlowColor * (wideGlow + (innerHalo + sunDisc) * aboveHorizon) * uSunDiscStrength;

    // 4. Perspective-Foreshortened Multi-Layer Scroll Clouds (落霞 / 卷云)
    if (y > 0.004 && uCloudOpacity > 0.01) {
      float cloudFade = smoothstep(0.008, 0.145, y) * (1.0 - smoothstep(0.76, 0.99, y) * 0.45);
      vec2 pProj = dir.xz / (max(y, 0.022) + 0.135);

      // Layer A: High-altitude wispy combed cirrus ribbons (卷云 / 鱼鳞霞)
      vec2 cirrusUV = mat2(0.88, -0.47, 0.47, 0.88) * pProj * vec2(0.46, 1.32) + vec2(uCloudSeed * 1.3, -uCloudSeed * 0.7);
      float cWarp = fbmClouds(cirrusUV * 0.65);
      float cirrusN = fbmClouds(cirrusUV * 1.35 + vec2(cWarp * 1.25, -cWarp * 0.65));
      float cirrusMask = smoothstep(1.0 - uCloudCoverage * 0.86, 0.96, cirrusN) * uCirrusStrength;

      // Layer B: Billowed & wind-sheared cloud strata (落霞流云) with directional bottom-lit rim gilding
      vec2 stratoUV = mat2(0.93, 0.36, -0.36, 0.93) * pProj * vec2(0.34, 0.95) + vec2(-uCloudSeed * 0.85, uCloudSeed * 1.15);
      float q = fbmClouds(stratoUV * 0.85);
      vec2 warpedUV = stratoUV * 1.45 + vec2(q * 1.45, -q * 0.82);
      float dCenter = fbmClouds(warpedUV);
      float dSunward = fbmClouds(warpedUV + sunHoriz * 0.16);

      float thresh = 1.0 - uCloudCoverage;
      float billowMask = smoothstep(thresh, thresh + 0.34, dCenter);

      // Self-shadowing + bottom-edge solar gilding (霞光金边)
      float sunFacing = clamp((dCenter - dSunward * 0.86) * 2.8 + 0.42, 0.0, 1.0);
      float solarReach = mix(0.36, 1.0, pow(clamp(azDot, 0.0, 1.0), 0.72));
      float rimShine = pow(cosSun, 7.0) * 0.55 + 0.45 * solarReach;

      vec3 cloudCol = mix(uCloudShadowColor, uCloudMidColor, smoothstep(0.12, 0.65, sunFacing * solarReach + 0.22));
      cloudCol = mix(cloudCol, uCloudLitColor, smoothstep(0.45, 0.95, sunFacing) * rimShine);
      // Extra molten gold rim right near the sun/moon
      cloudCol += uSunGlowColor * pow(cosSun, 14.0) * (1.0 - billowMask * 0.45) * 0.42 * uSunDiscStrength;

      vec3 cirrusCol = mix(uCloudMidColor, uCloudLitColor, 0.48 + 0.52 * solarReach);

      skyCol = mix(skyCol, cirrusCol, clamp(cirrusMask * cloudFade * uCloudOpacity, 0.0, 0.72));
      skyCol = mix(skyCol, cloudCol, clamp(billowMask * cloudFade * uCloudOpacity, 0.0, 0.84));
    }

    // 5. Tone Mapping & Linear -> Output sRGB Conversion (matches MeshStandardMaterial 1:1!)
    gl_FragColor = vec4(max(skyCol, vec3(0.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>

    // 6. Post-Tonemap Horizon Mist Veil Matching scene.fog in sRGB (水天一色 · 零接缝天际线)
    float mistFactor = pow(1.0 - smoothstep(-0.012, uHorizonMistHeight, y), 2.15);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogColorSRGB, mistFactor);

    #include <dithering_fragment>
  }
`;

/**
 * Creates a unified poetic sky dome + live per-mood PMREM IBL controller for an exhibition hall.
 *
 * @param {Object} options
 * @param {any} options.THREE - Three.js namespace
 * @param {any} options.scene - Scene instance
 * @param {any} options.renderer - WebGLRenderer instance
 * @param {number} [options.cloudSeed=1.7] - Deterministic regional cloud pattern seed
 * @param {Object} [options.paletteOverrides={}] - Per-mood overrides merged over `BASE_SKY_PALETTES`
 */
export function createPoeticSkyRig({
  THREE,
  scene,
  renderer,
  cloudSeed = 1.7,
  paletteOverrides = {},
}) {
  // Ensure `scene.background` is cleared so our high-resolution tone-mapped Sky Dome renders cleanly
  scene.background = null;

  const initPal = { ...BASE_SKY_PALETTES.day, ...(paletteOverrides.day || {}) };

  const uniforms = {
    uZenithColor: { value: new THREE.Color(initPal.zenithHex) },
    uMidCoolColor: { value: new THREE.Color(initPal.midCoolHex) },
    uMidWarmColor: { value: new THREE.Color(initPal.midWarmHex) },
    uHorizonCoolColor: { value: new THREE.Color(initPal.horizonCoolHex) },
    uHorizonWarmColor: { value: new THREE.Color(initPal.horizonWarmHex) },
    uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.5).normalize() },
    uSunGlowColor: { value: new THREE.Color(initPal.sunGlowHex) },
    uSunDiscStrength: { value: initPal.sunDiscStrength },
    uAzimuthFocus: { value: initPal.azimuthFocus },

    uCloudCoverage: { value: initPal.cloudCoverage },
    uCloudOpacity: { value: initPal.cloudOpacity },
    uCloudLitColor: { value: new THREE.Color(initPal.cloudLitHex) },
    uCloudMidColor: { value: new THREE.Color(initPal.cloudMidHex) },
    uCloudShadowColor: { value: new THREE.Color(initPal.cloudShadowHex) },
    uCirrusStrength: { value: initPal.cirrusStrength },

    uHorizonMistHeight: { value: initPal.horizonMistHeight },
    uFogColorSRGB: { value: new THREE.Vector3(0.84, 0.89, 0.88) },
    uGroundNadirColor: { value: new THREE.Color(initPal.groundBounceHex) },

    uStarStrength: { value: initPal.starStrength },
    uMilkyWayStrength: { value: initPal.milkyWayStrength },
    uCloudSeed: { value: cloudSeed },
  };

  const skyMat = new THREE.ShaderMaterial({
    name: 'poetic_sky_dome_material',
    uniforms,
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
    fog: false,
    toneMapped: true,
    dithering: true,
  });

  const skyGeo = new THREE.SphereGeometry(120, 48, 32);
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.name = 'poetic_sky_dome';
  skyDome.renderOrder = -1000;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Reusable 256x128 Equirectangular buffer for dynamic per-mood PMREM environment map
  const envW = 256;
  const envH = 128;
  const envBytes = new Uint8Array(envW * envH * 4);
  const envDataTex = new THREE.DataTexture(envBytes, envW, envH, THREE.RGBAFormat);
  envDataTex.mapping = THREE.EquirectangularReflectionMapping;
  if (THREE.SRGBColorSpace) {
    envDataTex.colorSpace = THREE.SRGBColorSpace;
  }
  envDataTex.minFilter = THREE.LinearFilter;
  envDataTex.magFilter = THREE.LinearFilter;
  envDataTex.generateMipmaps = false;

  const envBuf = { bytes: envBytes, w: envW, h: envH, tex: envDataTex };

  let pmrem = null;
  let currentEnvRT = null;
  if (renderer && typeof renderer.getContext === 'function' && typeof THREE.PMREMGenerator === 'function') {
    try {
      pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader?.();
    } catch {
      pmrem = null;
    }
  }

  const tmpFogColor = new THREE.Color();
  const tmpSrgb = { r: 0.8, g: 0.85, b: 0.85 };

  function applySkyMood({ moodId = 'day', sunPos = [100, 120, 100], fogHex = 0xd6e4e2, customPalette = null }) {
    const base = BASE_SKY_PALETTES[moodId] || BASE_SKY_PALETTES.day;
    const pal = {
      ...base,
      ...(paletteOverrides[moodId] || {}),
      ...(customPalette || {}),
    };

    uniforms.uZenithColor.value.setHex(pal.zenithHex);
    uniforms.uMidCoolColor.value.setHex(pal.midCoolHex);
    uniforms.uMidWarmColor.value.setHex(pal.midWarmHex);
    uniforms.uHorizonCoolColor.value.setHex(pal.horizonCoolHex);
    uniforms.uHorizonWarmColor.value.setHex(pal.horizonWarmHex);

    uniforms.uSunDir.value.set(sunPos[0], sunPos[1], sunPos[2]).normalize();
    uniforms.uSunGlowColor.value.setHex(pal.sunGlowHex);
    uniforms.uSunDiscStrength.value = pal.sunDiscStrength;
    uniforms.uAzimuthFocus.value = pal.azimuthFocus;

    uniforms.uCloudCoverage.value = pal.cloudCoverage;
    uniforms.uCloudOpacity.value = pal.cloudOpacity;
    uniforms.uCloudLitColor.value.setHex(pal.cloudLitHex);
    uniforms.uCloudMidColor.value.setHex(pal.cloudMidHex);
    uniforms.uCloudShadowColor.value.setHex(pal.cloudShadowHex);
    uniforms.uCirrusStrength.value = pal.cirrusStrength;

    uniforms.uHorizonMistHeight.value = pal.horizonMistHeight;
    uniforms.uGroundNadirColor.value.setHex(pal.groundBounceHex);

    uniforms.uStarStrength.value = pal.starStrength;
    uniforms.uMilkyWayStrength.value = pal.milkyWayStrength;

    // Match `scene.fog` sRGB color 1:1 in output space so terrain/water horizon seams vanish completely
    tmpFogColor.setHex(fogHex);
    if (THREE.SRGBColorSpace && typeof tmpFogColor.getRGB === 'function') {
      tmpFogColor.getRGB(tmpSrgb, THREE.SRGBColorSpace);
      uniforms.uFogColorSRGB.value.set(tmpSrgb.r, tmpSrgb.g, tmpSrgb.b);
    } else {
      const [fr, fg, fb] = hexToSrgb01(fogHex);
      uniforms.uFogColorSRGB.value.set(fr, fg, fb);
    }

    // Regenerate PMREM IBL reflections for this time of day
    if (pmrem) {
      try {
        const sunDirArr = [
          uniforms.uSunDir.value.x,
          uniforms.uSunDir.value.y,
          uniforms.uSunDir.value.z,
        ];
        updateEquirectEnvBuffer(envBuf, pal, sunDirArr, fogHex);
        const nextRT = pmrem.fromEquirectangular(envDataTex);
        if (currentEnvRT) currentEnvRT.dispose();
        currentEnvRT = nextRT;
        scene.environment = nextRT.texture;
        if ('environmentIntensity' in scene) {
          scene.environmentIntensity = pal.envIntensity;
        }
      } catch {
        // Ignore headless / lost-context PMREM errors gracefully
      }
    }
  }

  return {
    skyDome,
    skyMat,
    uniforms,
    applySkyMood,
    dispose() {
      scene.remove(skyDome);
      skyGeo.dispose();
      skyMat.dispose();
      envDataTex.dispose();
      if (currentEnvRT) currentEnvRT.dispose();
      if (pmrem) pmrem.dispose();
    },
  };
}
