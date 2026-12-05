/**
 * Forbidden City (紫禁城 · 1406–1420) 3D Museum Exhibition Runtime
 *
 * Mirrors the architectural discipline and exhibition UX of the Eiffel Tower 3D Experience:
 *   - Procedural 7-zone Beijing Forbidden City complex with chronological construction kinematics
 *   - Three-mood physical lighting rig (`day`, `dusk`, `night`) + PMREM sky environment
 *   - Software-WebGL guard (`isSoftwareGl`) with `afterDraw` pacing & zero-GC animation loop
 *   - Smooth frame-rate independent exponential camera damping (`THREE.MathUtils.damp`)
 *   - Bilingual (`zh` / `en`) Landing Intro, Collapsible Curatorial Placard & Unified Bottom Dock
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createForbiddenCityMaterials } from './materials.js';
import { ForbiddenCityController } from './palace_model.js';
import { createPalaceAtmosphere } from './atmosphere.js';
import {
  FORBIDDEN_CITY_HERO_CAMERA,
  FORBIDDEN_CITY_VANTAGES,
  FORBIDDEN_CITY_STOPS,
} from './story_data.js';

const UI_COPY = Object.freeze({
  zh: {
    brandTitle: '紫禁城 · 故宫',
    brandSub: '1406–1420 营建与中轴三维建筑展',
    currentRoute: '紫禁城',
    tiantanLink: '天坛',
    tiantanTitle: '切换至北京天坛三维展厅',
    yingxianLink: '应县木塔',
    yingxianTitle: '切换至山西应县木塔三维展厅',
    hangingLink: '悬空寺',
    hangingTitle: '切换至山西恒山悬空寺三维展厅',
    potalaLink: '布达拉宫',
    potalaTitle: '切换至拉萨布达拉宫三维展厅',
    zenEnter: '纯净视角',
    zenExit: '恢复展厅界面',
    landingEyebrow: '1406–1420 · 北京中轴线 · 明永乐营建',
    landingTitle: '紫禁城：大明营建与中轴礼制',
    landingSubtitle:
      '以永乐四年至十八年的营建历程为序，三维交互重建午门、内金水桥、太和殿三台须弥座、内廷三宫与御花园，全景再现东方宫殿建筑礼制。',
    landingExplore: '开始导览',
    landingToTiantan: '天坛展厅',
    hidePlacard: '收起',
    expandPlacard: '展开',
    vantagesHeading: '建筑三维焦点视角',
    moodLabels: { dawn: '晓雾', day: '朝晖', dusk: '夕照', night: '夜色' },
    moodTitle: '切换四时光照意境（金水晓雾 / 明朗朝晖 / 紫禁夕照 / 宫灯夜色）',
    resetView: '全景',
    resetViewTitle: '返回紫禁城中轴线全览视角',
    dockHide: '收起控制栏',
    dockShow: '展开控制栏',
    prevAria: '上一营建阶段',
    nextAria: '下一营建阶段',
    playAria: '自动播放营建导览',
    pauseAria: '暂停自动导览',
  },
  en: {
    brandTitle: 'The Forbidden City',
    brandSub: '1406–1420 Imperial Architecture 3D Exhibition',
    eiffelLink: 'Eiffel Tower',
    eiffelTitle: 'Switch to the 1889 Eiffel Tower 3D Exhibition',
    currentRoute: 'Forbidden City',
    tiantanLink: 'Temple of Heaven',
    tiantanTitle: 'Switch to the Temple of Heaven (1420) 3D Exhibition',
    yingxianLink: 'Yingxian Pagoda',
    yingxianTitle: 'Switch to the Yingxian Wooden Pagoda (1056) 3D Exhibition',
    hangingLink: 'Hanging Temple',
    hangingTitle: 'Switch to the Hanging Temple of Mount Heng (491) 3D Exhibition',
    potalaLink: 'Potala Palace',
    potalaTitle: 'Switch to the Potala Palace of Lhasa (631 / 1645) 3D Exhibition',
    zenEnter: 'Pure View',
    zenExit: 'Restore exhibition interface',
    landingEyebrow: '1406–1420 · Beijing Central Axis',
    landingTitle: 'The Forbidden City',
    landingSubtitle:
      'Ming-dynasty imperial palace reconstructed along Beijing’s north–south ceremonial axis—from Meridian Gate and Golden Water Bridges to the Three Great Halls and Inner Court.',
    landingExplore: 'Explore',
    landingBackEiffel: 'Eiffel Tower Exhibit',
    hidePlacard: 'Hide',
    expandPlacard: 'Expand',
    vantagesHeading: '3D Architectural Vantages',
    moodLabels: { dawn: '晓雾', day: '朝晖', dusk: '夕照', night: '夜色' },
    moodTitle: '切换四时光照意境（金水晓雾 / 明朗朝晖 / 紫禁夕照 / 宫灯夜色）',
    resetView: 'Overview',
    resetViewTitle: 'Return to Imperial Axis Overview',
    dockHide: 'Hide Controls',
    dockShow: 'Show Controls',
    prevAria: 'Previous historical stop',
    nextAria: 'Next historical stop',
    playAria: 'Play chronological construction walkthrough',
    pauseAria: 'Pause walkthrough',
  },
});

function detectSoftwareWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(name);
  } catch {
    return false;
  }
}

function shouldStartInLanding() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '0' || params.get('skipIntro') === '1') return false;
    if (params.has('stop')) return false;
  } catch {
    // ignore
  }
  return true;
}

// Pre-allocated vectors for zero-GC animation ticks
const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();

function initForbiddenCityExhibition() {
  const canvas = document.getElementById('world-canvas');
  const uiRoot = document.getElementById('museum-ui-root');
  const bootVeil = document.getElementById('boot-veil');
  if (!canvas || !uiRoot) return;

  const lang = 'zh';
  let landingMode = shouldStartInLanding();
  let zenMode = false;
  let dockCollapsed = false;
  let placardCollapsed = window.innerWidth <= 860;
  let activeStopIdx = 0;
  let activeVantageId = 'overview';
  let isPlaying = false;
  let playTimer = 0;

  // Construction step damping
  let currentStep = landingMode ? 10.0 : FORBIDDEN_CITY_STOPS[0].step;
  let targetStep = currentStep;

  // Smooth camera transition targets (cleared immediately on user drag)
  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...FORBIDDEN_CITY_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...FORBIDDEN_CITY_HERO_CAMERA.target);
  let targetCamFov = FORBIDDEN_CITY_HERO_CAMERA.fov;

  // 1. WebGLRenderer + Software-WebGL Guard
  const isSoftwareGl = detectSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: isSoftwareGl,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // 2. Scene, Camera, OrbitControls
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    FORBIDDEN_CITY_HERO_CAMERA.fov,
    Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
    0.8,
    3200
  );
  camera.position.set(...FORBIDDEN_CITY_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.65;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.08;
  controls.minDistance = 24;
  controls.maxDistance = 620;
  controls.target.set(...FORBIDDEN_CITY_HERO_CAMERA.target);
  controls.update();

  // Cancel scripted camera flight immediately whenever the visitor manually orbits/zooms
  controls.addEventListener('start', () => {
    cameraFlightActive = false;
    if (isPlaying) setPlaying(false);
    requestRender();
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  // 3. Physical Atmosphere + Procedural PBR Materials + Forbidden City 3D Complex
  const atmosphere = createPalaceAtmosphere({ THREE, scene, renderer, isSoftwareGl });
  const matBank = createForbiddenCityMaterials(THREE, renderer);
  const palace = new ForbiddenCityController({
    THREE,
    scene,
    materials: matBank.materials,
    waterNormal: matBank.waterNormal,
  });

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // =========================================================================
  // 4. Museum Exhibition DOM Construction (Landing Intro, Placard, Bottom Dock)
  // =========================================================================

  // 4A. Landing Intro Overlay (Bottom-left dark plinth, matching Eiffel Tower DNA)
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="fc-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="fc-landing-title"></h1>
    <p class="m2-landing-subtitle" id="fc-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="fc-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./temple-of-heaven.html" class="fc-landing-secondary-link" id="fc-landing-tiantan-link"></a>
    </div>
  `;
  uiRoot.appendChild(landingEl);

  // 4B. Borderless Curatorial Placard (Calm left margin, collapsible)
  const placardEl = document.createElement('aside');
  placardEl.className = 'm2-placard fc-placard';
  placardEl.setAttribute('data-theme', 'dark_plinth');
  placardEl.setAttribute('aria-live', 'polite');
  placardEl.innerHTML = `
    <div class="m2-placard-eyebrow-row">
      <div class="m2-placard-meta" id="fc-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="fc-placard-collapse-btn"></button>
    </div>
    <h2 class="m2-placard-headline" id="fc-placard-headline"></h2>
    <div class="m2-placard-body">
      <p class="m2-placard-narrative" id="fc-placard-narrative"></p>
      <div class="m2-placard-elevation" id="fc-placard-elevation"></div>
      <div class="m2-hero-presets" id="fc-vantages-wrap">
        <div class="m2-placard-section-label" id="fc-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="fc-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="fc-vantage-caption"></p>
      </div>
    </div>
  `;
  uiRoot.appendChild(placardEl);

  // 4C. Unified Collapsible Bottom Control & Walkthrough Dock
  const dockShell = document.createElement('div');
  dockShell.className = 'fc-dock-shell';

  const dockToggleBtn = document.createElement('button');
  dockToggleBtn.type = 'button';
  dockToggleBtn.className = 'fc-dock-toggle';
  dockToggleBtn.id = 'fc-dock-toggle';

  const barEl = document.createElement('footer');
  barEl.id = 'exhibition-walkthrough-bar';
  barEl.className = 'exhibition-walkthrough-bar';
  barEl.setAttribute('role', 'region');
  barEl.innerHTML = `
    <div class="walkthrough-transport">
      <button type="button" id="btn-walkthrough-prev" class="walkthrough-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="14.5 18 8.5 12 14.5 6" /></svg>
      </button>
      <button type="button" id="btn-walkthrough-play" class="walkthrough-btn walkthrough-btn--play" aria-pressed="false">
        <svg class="icon-play" viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="8.5 5.5 18.5 12 8.5 18.5" fill="currentColor" stroke="none" />
        </svg>
        <svg class="icon-pause hidden" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="7" y="5.5" width="3.5" height="13" fill="currentColor" stroke="none" />
          <rect x="13.5" y="5.5" width="3.5" height="13" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <button type="button" id="btn-walkthrough-next" class="walkthrough-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9.5 18 15.5 12 9.5 6" /></svg>
      </button>
    </div>
    <div class="walkthrough-readout">
      <span id="walkthrough-stop-date" class="walkthrough-date"></span>
    </div>
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${FORBIDDEN_CITY_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="fc-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="fc-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="fc-mood-label"></span>
      </button>
      <button type="button" id="fc-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="fc-reset-label"></span>
      </button>
    </div>
  `;

  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  // Build rail detent markers
  const detentsLayer = barEl.querySelector('#fc-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, FORBIDDEN_CITY_STOPS.length - 1);

  FORBIDDEN_CITY_STOPS.forEach((stop, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      idx === maxIdx ? 'walkthrough-detent walkthrough-detent--finale' : 'walkthrough-detent';
    btn.style.left = `${(idx / maxIdx) * 100}%`;
    btn.tabIndex = -1;
    btn.innerHTML = '<span class="walkthrough-detent-mark" aria-hidden="true"></span>';
    btn.addEventListener('pointerenter', () => showTooltip(idx));
    btn.addEventListener('pointerleave', () => hideTooltip());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setPlaying(false);
      goToStop(idx);
    });
    detentsLayer.appendChild(btn);
    detentBtns.push(btn);
  });

  function showTooltip(idx) {
    const s = FORBIDDEN_CITY_STOPS[idx];
    if (!s) return;
    tooltipEyebrow.textContent = s.dateLabel[lang];
    tooltipTitle.textContent = s.headline[lang];
    const pct = Math.max(12, Math.min(88, (idx / maxIdx) * 100));
    tooltipEl.style.left = `${pct}%`;
    tooltipEl.classList.add('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'false');
  }

  function hideTooltip() {
    tooltipEl.classList.remove('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'true');
  }

  // =========================================================================
  // 5. Camera Flight & Stop State Control
  // =========================================================================

  function flyToPose(pose, { immediate = false } = {}) {
    if (!pose) return;
    targetCamPos.set(...pose.position);
    targetCamLook.set(...pose.target);
    targetCamFov = pose.fov || 40;
    if (immediate) {
      camera.position.copy(targetCamPos);
      controls.target.copy(targetCamLook);
      camera.fov = targetCamFov;
      camera.updateProjectionMatrix();
      controls.update();
      cameraFlightActive = false;
    } else {
      cameraFlightActive = true;
    }
    requestRender();
  }

  function goToStop(idx, { immediate = false } = {}) {
    const clamped = Math.max(0, Math.min(FORBIDDEN_CITY_STOPS.length - 1, idx));
    activeStopIdx = clamped;
    playTimer = 0;

    if (landingMode) {
      setLandingMode(false);
    }

    const stop = FORBIDDEN_CITY_STOPS[activeStopIdx];
    targetStep = stop.step;
    if (immediate) {
      currentStep = targetStep;
      palace.setStep(currentStep);
    }
    if (stop.kind === 'hero_3d_model_finale') {
      activeVantageId = 'overview';
    }
    flyToPose(stop.camera, { immediate });
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = FORBIDDEN_CITY_VANTAGES.find((item) => item.id === vantageId) || FORBIDDEN_CITY_VANTAGES[0];
    activeVantageId = v.id;
    setPlaying(false);
    targetStep = 10.0;
    flyToPose(v, { immediate: false });
    syncAllUI();
  }

  function setLandingMode(active) {
    landingMode = Boolean(active);
    document.body.classList.toggle('landing-intro-active', landingMode);
    landingEl.hidden = !landingMode;
    landingEl.setAttribute('aria-hidden', landingMode ? 'false' : 'true');
    if (landingMode) {
      targetStep = 10.0;
      currentStep = 10.0;
      palace.setStep(10.0);
      flyToPose(FORBIDDEN_CITY_HERO_CAMERA, { immediate: true });
    }
    requestRender();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= FORBIDDEN_CITY_STOPS.length - 1) {
        goToStop(0, { immediate: false });
      }
      playTimer = 0;
    }
    syncAllUI();
    requestRender();
  }

  function setZenMode(active) {
    zenMode = Boolean(active);
    document.body.classList.toggle('zen-mode', zenMode);
    requestRender();
  }

  // =========================================================================
  // 6. UI Synchronization
  // =========================================================================

  const brandTitleEl = document.getElementById('fc-brand-title');
  const brandSubEl = document.getElementById('fc-brand-sub');
  const routeCurrentEl = document.getElementById('fc-route-current');
  const tiantanLinkEl = document.getElementById('fc-link-tiantan');
  const tiantanLinkText = document.getElementById('fc-link-tiantan-text');
  const yingxianLinkEl = document.getElementById('fc-link-yingxian');
  const yingxianLinkText = document.getElementById('fc-link-yingxian-text');
  const hangingLinkEl = document.getElementById('fc-link-hanging');
  const hangingLinkText = document.getElementById('fc-link-hanging-text');
  const potalaLinkEl = document.getElementById('fc-link-potala');
  const potalaLinkText = document.getElementById('fc-link-potala-text');
  const zenBtn = document.getElementById('fc-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('fc-landing-eyebrow');
  const landingTitle = document.getElementById('fc-landing-title');
  const landingSubtitle = document.getElementById('fc-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('fc-landing-explore-label');
  const landingTiantanLink = document.getElementById('fc-landing-tiantan-link');

  const placardDate = document.getElementById('fc-placard-date');
  const placardCollapseBtn = document.getElementById('fc-placard-collapse-btn');
  const placardHeadline = document.getElementById('fc-placard-headline');
  const placardNarrative = document.getElementById('fc-placard-narrative');
  const placardElevation = document.getElementById('fc-placard-elevation');
  const vantagesWrap = document.getElementById('fc-vantages-wrap');
  const vantagesHeading = document.getElementById('fc-vantages-heading');
  const vantagesGrid = document.getElementById('fc-vantages-grid');
  const vantageCaption = document.getElementById('fc-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('fc-btn-mood');
  const moodLabel = document.getElementById('fc-mood-label');
  const resetBtn = document.getElementById('fc-btn-reset');
  const resetLabel = document.getElementById('fc-reset-label');

  function syncAllUI() {
    const copy = UI_COPY[lang];
    const stop = FORBIDDEN_CITY_STOPS[activeStopIdx];
    const mood = atmosphere.getMood();

    document.documentElement.lang = 'zh-CN';

    // Header & brand plaque
    if (brandTitleEl) brandTitleEl.textContent = copy.brandTitle;
    if (brandSubEl) brandSubEl.textContent = copy.brandSub;
    if (routeCurrentEl) routeCurrentEl.textContent = copy.currentRoute;
    if (tiantanLinkText) tiantanLinkText.textContent = copy.tiantanLink;
    if (tiantanLinkEl) tiantanLinkEl.title = copy.tiantanTitle;
    if (yingxianLinkText) yingxianLinkText.textContent = copy.yingxianLink;
    if (yingxianLinkEl) yingxianLinkEl.title = copy.yingxianTitle;
    if (hangingLinkText) hangingLinkText.textContent = copy.hangingLink;
    if (hangingLinkEl) hangingLinkEl.title = copy.hangingTitle;
    if (potalaLinkText) potalaLinkText.textContent = copy.potalaLink;
    if (potalaLinkEl) potalaLinkEl.title = copy.potalaTitle;
    if (zenBtn) {
      zenBtn.title = copy.zenEnter;
      zenBtn.setAttribute('aria-label', copy.zenEnter);
    }
    if (zenExitBtn) {
      zenExitBtn.title = copy.zenExit;
      zenExitBtn.setAttribute('aria-label', copy.zenExit);
    }

    // Landing Intro
    landingEyebrow.textContent = copy.landingEyebrow;
    landingTitle.textContent = copy.landingTitle;
    landingSubtitle.textContent = copy.landingSubtitle;
    landingExploreLabel.textContent = copy.landingExplore;
    landingTiantanLink.textContent = copy.landingToTiantan;

    // Placard
    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardDate.textContent = stop.dateLabel[lang];
    placardCollapseBtn.textContent = placardCollapsed ? `${copy.expandPlacard} +` : `${copy.hidePlacard} −`;
    placardHeadline.textContent = stop.headline[lang];
    placardNarrative.textContent = stop.narrative[lang];
    placardElevation.textContent = stop.elevationSummary[lang];

    // Show architectural focus vantages on Finale stop (Stop 8)
    const showVantages = stop.kind === 'hero_3d_model_finale';
    vantagesWrap.hidden = !showVantages;
    if (showVantages) {
      vantagesHeading.textContent = copy.vantagesHeading;
      vantagesGrid.replaceChildren();
      const currentVantage =
        FORBIDDEN_CITY_VANTAGES.find((v) => v.id === activeVantageId) || FORBIDDEN_CITY_VANTAGES[0];
      for (const v of FORBIDDEN_CITY_VANTAGES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'm2-hero-preset-btn';
        if (v.id === currentVantage.id) b.classList.add('is-active');
        const labelSpan = document.createElement('span');
        labelSpan.textContent = v.label[lang];
        const numSpan = document.createElement('span');
        numSpan.className = 'm2-hero-preset-num';
        numSpan.textContent = lang === 'zh' ? v.numeral : v.numeralEn;
        b.append(labelSpan, numSpan);
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          selectVantage(v.id);
        });
        vantagesGrid.appendChild(b);
      }
      vantageCaption.textContent = currentVantage.caption[lang];
    }

    // Walkthrough Dock
    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed ? `▴ ${copy.dockShow}` : `▾ ${copy.dockHide}`;

    prevBtn.setAttribute('aria-label', copy.prevAria);
    nextBtn.setAttribute('aria-label', copy.nextAria);
    playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    playBtn.setAttribute('aria-label', isPlaying ? copy.pauseAria : copy.playAria);
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);

    dateReadout.textContent = stop.dateLabel[lang];
    const pct = (activeStopIdx / maxIdx) * 100;
    railFill.style.width = `${pct.toFixed(2)}%`;
    railWrap.setAttribute('aria-valuenow', String(activeStopIdx + 1));
    railWrap.setAttribute('aria-valuetext', `${stop.dateLabel[lang]} — ${stop.headline[lang]}`);

    detentBtns.forEach((btn, idx) => {
      const s = FORBIDDEN_CITY_STOPS[idx];
      btn.setAttribute('aria-label', `${s.dateLabel[lang]} — ${s.headline[lang]}`);
      btn.classList.toggle('is-active', idx === activeStopIdx);
      btn.classList.toggle('is-visited', idx <= activeStopIdx);
    });

    moodLabel.textContent = copy.moodLabels[mood] || copy.moodLabels.day;
    moodBtn.title = copy.moodTitle;
    resetLabel.textContent = copy.resetView;
    resetBtn.title = copy.resetViewTitle;
  }

  // =========================================================================
  // 7. Interactive Event Wiring
  // =========================================================================

  zenBtn.addEventListener('click', () => setZenMode(true));
  zenExitBtn.addEventListener('click', () => setZenMode(false));

  landingExploreBtn.addEventListener('click', () => {
    setLandingMode(false);
    goToStop(0, { immediate: false });
  });

  placardCollapseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    placardCollapsed = !placardCollapsed;
    syncAllUI();
  });

  dockToggleBtn.addEventListener('click', () => {
    dockCollapsed = !dockCollapsed;
    syncAllUI();
  });

  prevBtn.addEventListener('click', () => {
    setPlaying(false);
    const prevIdx = activeStopIdx <= 0 ? FORBIDDEN_CITY_STOPS.length - 1 : activeStopIdx - 1;
    goToStop(prevIdx);
  });

  nextBtn.addEventListener('click', () => {
    setPlaying(false);
    const nextIdx = activeStopIdx >= FORBIDDEN_CITY_STOPS.length - 1 ? 0 : activeStopIdx + 1;
    goToStop(nextIdx);
  });

  playBtn.addEventListener('click', () => {
    setPlaying(!isPlaying);
  });

  moodBtn.addEventListener('click', () => {
    atmosphere.cycleMood();
    syncAllUI();
    requestRender();
  });

  resetBtn.addEventListener('click', () => {
    setPlaying(false);
    goToStop(FORBIDDEN_CITY_STOPS.length - 1, { immediate: false });
  });

  // Rail scrubbing
  let scrubbing = false;
  function scrubFromClientX(clientX) {
    const rect = railTrack.getBoundingClientRect();
    if (rect.width <= 1) return;
    const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(u * maxIdx);
    if (idx !== activeStopIdx) {
      goToStop(idx, { immediate: false });
    }
    showTooltip(idx);
  }
  railWrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.walkthrough-detent')) return;
    e.preventDefault();
    setPlaying(false);
    scrubbing = true;
    try {
      railWrap.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    scrubFromClientX(e.clientX);
  });
  railWrap.addEventListener('pointermove', (e) => {
    if (!scrubbing) return;
    scrubFromClientX(e.clientX);
  });
  const endScrub = (e) => {
    if (!scrubbing) return;
    scrubbing = false;
    try {
      railWrap.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    hideTooltip();
  };
  railWrap.addEventListener('pointerup', endScrub);
  railWrap.addEventListener('pointercancel', endScrub);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape' && zenMode) {
      setZenMode(false);
    } else if (e.key === ' ' && !landingMode) {
      e.preventDefault();
      setPlaying(!isPlaying);
    } else if (e.key === 'ArrowRight' && !landingMode) {
      e.preventDefault();
      setPlaying(false);
      goToStop((activeStopIdx + 1) % FORBIDDEN_CITY_STOPS.length);
    } else if (e.key === 'ArrowLeft' && !landingMode) {
      e.preventDefault();
      setPlaying(false);
      goToStop(activeStopIdx <= 0 ? FORBIDDEN_CITY_STOPS.length - 1 : activeStopIdx - 1);
    } else if (e.key.toLowerCase() === 'm') {
      atmosphere.cycleMood();
      syncAllUI();
      requestRender();
    } else if (e.key.toLowerCase() === 'h' && !landingMode) {
      dockCollapsed = !dockCollapsed;
      syncAllUI();
    }
  });

  // Resize listener
  window.addEventListener(
    'resize',
    () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      requestRender();
    },
    { passive: true }
  );

  // =========================================================================
  // 8. Paced Render Loop with Software-WebGL `afterDraw` Protection
  // =========================================================================

  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastNow = performance.now();
  let landingOrbitAngle = Math.atan2(
    FORBIDDEN_CITY_HERO_CAMERA.position[0],
    FORBIDDEN_CITY_HERO_CAMERA.position[2]
  );

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function hasContinuousMotion() {
    if (cameraFlightActive) return true;
    if (isPlaying) return true;
    if (Math.abs(currentStep - targetStep) > 0.004) return true;
    if (landingMode && !isSoftwareGl) return true;
    return false;
  }

  function stepFrame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    // 1. Smooth chronological construction step interpolation
    if (Math.abs(currentStep - targetStep) > 0.002) {
      currentStep = THREE.MathUtils.damp(currentStep, targetStep, 3.4, dt);
      if (Math.abs(currentStep - targetStep) <= 0.003) {
        currentStep = targetStep;
      }
      palace.setStep(currentStep);
    }

    // 2. Gentle showcase orbit during Landing Intro on hardware GPUs
    if (landingMode && !isSoftwareGl) {
      landingOrbitAngle += dt * 0.045;
      const radius = 215;
      camera.position.set(
        Math.sin(landingOrbitAngle) * radius,
        66 + Math.sin(landingOrbitAngle * 1.4) * 4,
        Math.cos(landingOrbitAngle) * radius
      );
      controls.target.set(0, 12, -16);
      controls.update();
    } else if (cameraFlightActive) {
      // 3. Smooth exponential damped camera choreography
      const lambda = 3.2;
      _tmpPos.set(
        THREE.MathUtils.damp(camera.position.x, targetCamPos.x, lambda, dt),
        THREE.MathUtils.damp(camera.position.y, targetCamPos.y, lambda, dt),
        THREE.MathUtils.damp(camera.position.z, targetCamPos.z, lambda, dt)
      );
      _tmpTarget.set(
        THREE.MathUtils.damp(controls.target.x, targetCamLook.x, lambda, dt),
        THREE.MathUtils.damp(controls.target.y, targetCamLook.y, lambda, dt),
        THREE.MathUtils.damp(controls.target.z, targetCamLook.z, lambda, dt)
      );
      camera.position.copy(_tmpPos);
      controls.target.copy(_tmpTarget);

      if (Math.abs(camera.fov - targetCamFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetCamFov, lambda, dt);
        camera.updateProjectionMatrix();
      }
      controls.update();

      if (
        camera.position.distanceTo(targetCamPos) < 0.35 &&
        controls.target.distanceTo(targetCamLook) < 0.35
      ) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetCamLook);
        camera.fov = targetCamFov;
        camera.updateProjectionMatrix();
        controls.update();
        cameraFlightActive = false;
      }
    } else {
      controls.update();
    }

    // 4. Auto-play chronological walkthrough progression
    if (isPlaying) {
      playTimer += dt;
      const stop = FORBIDDEN_CITY_STOPS[activeStopIdx];
      if (playTimer >= (stop.holdSec || 4.8)) {
        playTimer = 0;
        if (activeStopIdx < FORBIDDEN_CITY_STOPS.length - 1) {
          goToStop(activeStopIdx + 1, { immediate: false });
        } else {
          setPlaying(false);
        }
      }
    }

    // 5. Water ripple update & render
    palace.update(dt);
    renderer.render(scene, camera);
  }

  function requestRender() {
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame((now) => {
      renderDirty = false;
      stepFrame(now);
      const done = () => {
        renderBusy = false;
        if (renderDirty || hasContinuousMotion()) {
          requestRender();
        }
      };
      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    });
  }

  // Initial state boot
  setLandingMode(landingMode);
  if (!landingMode) {
    const params = new URLSearchParams(window.location.search);
    const stopIdx = Math.max(0, (Number(params.get('stop')) || 1) - 1);
    goToStop(stopIdx, { immediate: true });
  }
  syncAllUI();

  // First frame render & dismiss opening boot veil
  renderer.render(scene, camera);
  if (bootVeil) {
    bootVeil.classList.add('is-fading');
    window.setTimeout(() => {
      bootVeil.hidden = true;
      bootVeil.setAttribute('aria-hidden', 'true');
    }, 460);
  }

  requestRender();

  // Clean unmount disposal
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    controls.dispose();
    atmosphere.dispose();
    matBank.dispose();
    renderer.dispose();
  });

  // Expose lightweight handle for verification
  window.__FORBIDDEN_CITY_APP__ = {
    goToStop,
    selectVantage,
    setMood: (m) => {
      atmosphere.setMood(m);
      syncAllUI();
      requestRender();
    },
    setStep: (s) => {
      targetStep = s;
      currentStep = s;
      palace.setStep(s);
      requestRender();
    },
  };
}

initForbiddenCityExhibition();
