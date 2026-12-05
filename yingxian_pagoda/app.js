/**
 * Yingxian Wooden Pagoda (山西应县木塔 · 佛宫寺释迦塔 · 1056) 3D Museum Exhibition Runtime
 *
 * Mirrors the exact architectural & gallery UX standard of Eiffel Tower, Forbidden City & Temple of Heaven:
 *   - Procedural 67.31 m Liao-dynasty octagonal wooden pagoda + Fogong Temple complex with 8-stage kinematics
 *   - 3-mood Northern Shanxi lighting rig (`day`, `dusk`, `night`) + PMREM sky environment + Buddha chamber glow
 *   - Software-WebGL guard (`isSoftwareGl`) with `afterDraw` pacing & zero-GC animation loop
 *   - Smooth frame-rate independent exponential camera damping (`THREE.MathUtils.damp`)
 *   - Bilingual (`zh` / `en`) Landing Intro, Collapsible Curatorial Placard & Unified Collapsible Bottom Dock
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createYingxianMaterials } from './materials.js';
import { YingxianPagodaController } from './pagoda_model.js';
import { createYingxianAtmosphere } from './atmosphere.js';
import {
  PAGODA_HERO_CAMERA,
  PAGODA_VANTAGES,
  PAGODA_STOPS,
} from './story_data.js';

const UI_COPY = Object.freeze({
  zh: {
    brandTitle: '应县木塔 · 释迦塔',
    brandSub: '1056 辽代大木作与斗拱博物馆三维展',
    fcLink: '紫禁城',
    fcTitle: '切换至紫禁城故宫三维展厅',
    ttLink: '天坛',
    ttTitle: '切换至北京天坛三维展厅',
    currentRoute: '应县木塔',
    hangingLink: '悬空寺',
    hangingTitle: '切换至山西恒山悬空寺三维展厅',
    potalaLink: '布达拉宫',
    potalaTitle: '切换至拉萨布达拉宫三维展厅',
    zenEnter: '纯净视角',
    zenExit: '恢复展厅界面',
    landingEyebrow: '1056 · 山西应县 · 辽清宁二年世界第一木塔',
    landingTitle: '应县木塔：明五暗四与斗拱博物馆',
    landingSubtitle:
      '全塔高 67.31 米、纯木无钉屹立近千年。三维交互逐层拆解双层石砌台基、一层副阶与十一米释迦牟尼金佛、暗层抗震斜撑刚性环、54 种辽代斗拱与十四米铸铁塔刹。',
    landingExplore: '开始导览',
    landingToTt: '天坛展厅',
    hidePlacard: '收起',
    expandPlacard: '展开',
    vantagesHeading: '建筑三维焦点视角',
    moodLabels: { dawn: '晨雾', day: '晴日', dusk: '夕照', night: '夜灯' },
    moodTitle: '切换四时光照意境（塞北晨雾 / 三晋晴日 / 恒山夕照 / 古刹夜灯）',
    resetView: '全景',
    resetViewTitle: '返回应县木塔主视角',
    dockHide: '收起控制栏',
    dockShow: '展开控制栏',
    prevAria: '上一营建阶段',
    nextAria: '下一营建阶段',
    playAria: '自动播放营建导览',
    pauseAria: '暂停自动导览',
  },
  en: {
    brandTitle: 'Yingxian Wooden Pagoda',
    brandSub: '1056 Liao Timber Engineering & Dougong Museum 3D',
    eiffelLink: 'Eiffel Tower',
    eiffelTitle: 'Switch to the 1889 Eiffel Tower 3D Exhibition',
    fcLink: 'Forbidden City',
    fcTitle: 'Switch to the Forbidden City (1406–1420) 3D Exhibition',
    ttLink: 'Temple of Heaven',
    ttTitle: 'Switch to the Temple of Heaven (1420) 3D Exhibition',
    currentRoute: 'Yingxian Pagoda',
    hangingLink: 'Hanging Temple',
    hangingTitle: 'Switch to the Hanging Temple of Mount Heng (491) 3D Exhibition',
    potalaLink: 'Potala Palace',
    potalaTitle: 'Switch to the Potala Palace of Lhasa (631 / 1645) 3D Exhibition',
    zenEnter: 'Pure View',
    zenExit: 'Restore exhibition interface',
    landingEyebrow: '1056 · Northern Shanxi · World’s Tallest Wooden Pagoda',
    landingTitle: 'Yingxian Wooden Pagoda',
    landingSubtitle:
      'Rising 67.31 meters without a single iron nail for nearly a millennium. Explore its five visible stories, four hidden seismic truss mezzanines, 54-style dougong brackets, 11 m Golden Buddha, and 14 m cast-iron spire in 3D.',
    landingExplore: 'Explore',
    landingToTt: 'Temple of Heaven Exhibit',
    hidePlacard: 'Hide',
    expandPlacard: 'Expand',
    vantagesHeading: '3D Architectural Vantages',
    moodLabels: { dawn: '晨雾', day: '晴日', dusk: '夕照', night: '夜灯' },
    moodTitle: '切换四时光照意境（塞北晨雾 / 三晋晴日 / 恒山夕照 / 古刹夜灯）',
    resetView: 'Overview',
    resetViewTitle: 'Return to Yingxian Pagoda Hero View',
    dockHide: 'Hide Controls',
    dockShow: 'Show Controls',
    prevAria: 'Previous architectural stop',
    nextAria: 'Next architectural stop',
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

const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();

function initYingxianExhibition() {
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
  let activeVantageId = 'tower_elevation';
  let isPlaying = false;
  let playTimer = 0;

  let currentStep = landingMode ? 10.0 : PAGODA_STOPS[0].step;
  let targetStep = currentStep;

  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...PAGODA_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...PAGODA_HERO_CAMERA.target);
  let targetCamFov = PAGODA_HERO_CAMERA.fov;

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
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // 2. Scene, Camera, OrbitControls
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    PAGODA_HERO_CAMERA.fov,
    Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
    0.5,
    3600
  );
  camera.position.set(...PAGODA_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.68;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.68;
  controls.maxPolarAngle = Math.PI * 0.488;
  controls.minPolarAngle = 0.08;
  controls.minDistance = 14;
  controls.maxDistance = 380;
  controls.target.set(...PAGODA_HERO_CAMERA.target);
  controls.update();

  controls.addEventListener('start', () => {
    cameraFlightActive = false;
    if (isPlaying) setPlaying(false);
    requestRender();
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  // 3. Procedural PBR Materials, 3D Pagoda + Fogong Temple & Atmosphere
  const matBank = createYingxianMaterials(THREE, renderer);
  const pagoda = new YingxianPagodaController({
    THREE,
    scene,
    materials: matBank.materials,
  });
  const atmosphere = createYingxianAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // =========================================================================
  // 4. Museum Exhibition DOM Construction (matches style.css & forbidden_city/styles.css)
  // =========================================================================

  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="yx-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="yx-landing-title"></h1>
    <p class="m2-landing-subtitle" id="yx-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="yx-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./temple-of-heaven.html" class="fc-landing-secondary-link" id="yx-landing-tt-link"></a>
    </div>
  `;
  uiRoot.appendChild(landingEl);

  const placardEl = document.createElement('aside');
  placardEl.className = 'm2-placard fc-placard';
  placardEl.setAttribute('data-theme', 'dark_plinth');
  placardEl.setAttribute('aria-live', 'polite');
  placardEl.innerHTML = `
    <div class="m2-placard-eyebrow-row">
      <div class="m2-placard-meta" id="yx-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="yx-placard-collapse-btn"></button>
    </div>
    <h2 class="m2-placard-headline" id="yx-placard-headline"></h2>
    <div class="m2-placard-body">
      <p class="m2-placard-narrative" id="yx-placard-narrative"></p>
      <div class="m2-placard-elevation" id="yx-placard-elevation"></div>
      <div class="m2-hero-presets" id="yx-vantages-wrap">
        <div class="m2-placard-section-label" id="yx-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="yx-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="yx-vantage-caption"></p>
      </div>
    </div>
  `;
  uiRoot.appendChild(placardEl);

  const dockShell = document.createElement('div');
  dockShell.className = 'fc-dock-shell';

  const dockToggleBtn = document.createElement('button');
  dockToggleBtn.type = 'button';
  dockToggleBtn.className = 'fc-dock-toggle';
  dockToggleBtn.id = 'yx-dock-toggle';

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
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${PAGODA_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="yx-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="yx-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="yx-mood-label"></span>
      </button>
      <button type="button" id="yx-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="yx-reset-label"></span>
      </button>
    </div>
  `;

  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector('#yx-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, PAGODA_STOPS.length - 1);

  PAGODA_STOPS.forEach((stop, idx) => {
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
    const s = PAGODA_STOPS[idx];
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
    targetCamFov = pose.fov || 38;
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
    const clamped = Math.max(0, Math.min(PAGODA_STOPS.length - 1, idx));
    activeStopIdx = clamped;
    playTimer = 0;

    if (landingMode) setLandingMode(false);

    const stop = PAGODA_STOPS[activeStopIdx];
    targetStep = stop.step;
    if (immediate) {
      currentStep = targetStep;
      pagoda.setStep(currentStep);
    }
    if (stop.kind === 'hero_3d_model_finale') {
      activeVantageId = 'tower_elevation';
    }
    flyToPose(stop.camera, { immediate });
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = PAGODA_VANTAGES.find((item) => item.id === vantageId) || PAGODA_VANTAGES[0];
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
      pagoda.setStep(10.0);
      flyToPose(PAGODA_HERO_CAMERA, { immediate: true });
    }
    requestRender();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= PAGODA_STOPS.length - 1) {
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

  const brandTitleEl = document.getElementById('yx-brand-title');
  const brandSubEl = document.getElementById('yx-brand-sub');
  const fcLinkEl = document.getElementById('yx-link-fc');
  const fcLinkText = document.getElementById('yx-link-fc-text');
  const ttLinkEl = document.getElementById('yx-link-tt');
  const ttLinkText = document.getElementById('yx-link-tt-text');
  const routeCurrentEl = document.getElementById('yx-route-current');
  const hangingLinkEl = document.getElementById('yx-link-hanging');
  const hangingLinkText = document.getElementById('yx-link-hanging-text');
  const potalaLinkEl = document.getElementById('yx-link-potala');
  const potalaLinkText = document.getElementById('yx-link-potala-text');
  const zenBtn = document.getElementById('yx-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('yx-landing-eyebrow');
  const landingTitle = document.getElementById('yx-landing-title');
  const landingSubtitle = document.getElementById('yx-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('yx-landing-explore-label');
  const landingTtLink = document.getElementById('yx-landing-tt-link');

  const placardDate = document.getElementById('yx-placard-date');
  const placardCollapseBtn = document.getElementById('yx-placard-collapse-btn');
  const placardHeadline = document.getElementById('yx-placard-headline');
  const placardNarrative = document.getElementById('yx-placard-narrative');
  const placardElevation = document.getElementById('yx-placard-elevation');
  const vantagesWrap = document.getElementById('yx-vantages-wrap');
  const vantagesHeading = document.getElementById('yx-vantages-heading');
  const vantagesGrid = document.getElementById('yx-vantages-grid');
  const vantageCaption = document.getElementById('yx-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('yx-btn-mood');
  const moodLabel = document.getElementById('yx-mood-label');
  const resetBtn = document.getElementById('yx-btn-reset');
  const resetLabel = document.getElementById('yx-reset-label');

  function syncAllUI() {
    const copy = UI_COPY[lang];
    const stop = PAGODA_STOPS[activeStopIdx];
    const mood = atmosphere.getMood();

    document.documentElement.lang = 'zh-CN';

    if (brandTitleEl) brandTitleEl.textContent = copy.brandTitle;
    if (brandSubEl) brandSubEl.textContent = copy.brandSub;
    if (fcLinkText) fcLinkText.textContent = copy.fcLink;
    if (fcLinkEl) fcLinkEl.title = copy.fcTitle;
    if (ttLinkText) ttLinkText.textContent = copy.ttLink;
    if (ttLinkEl) ttLinkEl.title = copy.ttTitle;
    if (routeCurrentEl) routeCurrentEl.textContent = copy.currentRoute;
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

    landingEyebrow.textContent = copy.landingEyebrow;
    landingTitle.textContent = copy.landingTitle;
    landingSubtitle.textContent = copy.landingSubtitle;
    landingExploreLabel.textContent = copy.landingExplore;
    landingTtLink.textContent = copy.landingToTt;

    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardDate.textContent = stop.dateLabel[lang];
    placardCollapseBtn.textContent = placardCollapsed ? `${copy.expandPlacard} +` : `${copy.hidePlacard} −`;
    placardHeadline.textContent = stop.headline[lang];
    placardNarrative.textContent = stop.narrative[lang];
    placardElevation.textContent = stop.elevationSummary[lang];

    const showVantages = stop.kind === 'hero_3d_model_finale';
    vantagesWrap.hidden = !showVantages;
    if (showVantages) {
      vantagesHeading.textContent = copy.vantagesHeading;
      vantagesGrid.replaceChildren();
      const currentVantage =
        PAGODA_VANTAGES.find((v) => v.id === activeVantageId) || PAGODA_VANTAGES[0];
      for (const v of PAGODA_VANTAGES) {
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
      const s = PAGODA_STOPS[idx];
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
    const prevIdx = activeStopIdx <= 0 ? PAGODA_STOPS.length - 1 : activeStopIdx - 1;
    goToStop(prevIdx);
  });

  nextBtn.addEventListener('click', () => {
    setPlaying(false);
    const nextIdx = activeStopIdx >= PAGODA_STOPS.length - 1 ? 0 : activeStopIdx + 1;
    goToStop(nextIdx);
  });

  playBtn.addEventListener('click', () => setPlaying(!isPlaying));

  moodBtn.addEventListener('click', () => {
    atmosphere.cycleMood();
    syncAllUI();
    requestRender();
  });

  resetBtn.addEventListener('click', () => {
    setPlaying(false);
    goToStop(PAGODA_STOPS.length - 1, { immediate: false });
  });

  // Rail scrubbing
  let scrubbing = false;
  function scrubFromClientX(clientX) {
    const rect = railTrack.getBoundingClientRect();
    if (rect.width <= 1) return;
    const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(u * maxIdx);
    if (idx !== activeStopIdx) goToStop(idx, { immediate: false });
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
      goToStop((activeStopIdx + 1) % PAGODA_STOPS.length);
    } else if (e.key === 'ArrowLeft' && !landingMode) {
      e.preventDefault();
      setPlaying(false);
      goToStop(activeStopIdx <= 0 ? PAGODA_STOPS.length - 1 : activeStopIdx - 1);
    } else if (e.key.toLowerCase() === 'm') {
      atmosphere.cycleMood();
      syncAllUI();
      requestRender();
    } else if (e.key.toLowerCase() === 'h' && !landingMode) {
      dockCollapsed = !dockCollapsed;
      syncAllUI();
    }
  });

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
    PAGODA_HERO_CAMERA.position[0],
    PAGODA_HERO_CAMERA.position[2]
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

    if (Math.abs(currentStep - targetStep) > 0.002) {
      currentStep = THREE.MathUtils.damp(currentStep, targetStep, 3.4, dt);
      if (Math.abs(currentStep - targetStep) <= 0.003) currentStep = targetStep;
      pagoda.setStep(currentStep);
    }

    if (landingMode && !isSoftwareGl) {
      landingOrbitAngle += dt * 0.055;
      const radius = 88;
      camera.position.set(
        Math.sin(landingOrbitAngle) * radius,
        34 + Math.sin(landingOrbitAngle * 1.4) * 3.5,
        Math.cos(landingOrbitAngle) * radius
      );
      controls.target.set(0, 31, 0);
      controls.update();
    } else if (cameraFlightActive) {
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

    if (isPlaying) {
      playTimer += dt;
      const stop = PAGODA_STOPS[activeStopIdx];
      if (playTimer >= (stop.holdSec || 4.8)) {
        playTimer = 0;
        if (activeStopIdx < PAGODA_STOPS.length - 1) {
          goToStop(activeStopIdx + 1, { immediate: false });
        } else {
          setPlaying(false);
        }
      }
    }

    pagoda.update(dt);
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

  setLandingMode(landingMode);
  if (!landingMode) {
    const params = new URLSearchParams(window.location.search);
    const stopIdx = Math.max(0, (Number(params.get('stop')) || 1) - 1);
    goToStop(stopIdx, { immediate: true });
  }
  syncAllUI();

  renderer.render(scene, camera);
  if (bootVeil) {
    bootVeil.classList.add('is-fading');
    window.setTimeout(() => {
      bootVeil.hidden = true;
      bootVeil.setAttribute('aria-hidden', 'true');
    }, 460);
  }

  requestRender();

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    controls.dispose();
    atmosphere.dispose();
    matBank.dispose();
    renderer.dispose();
  });

  window.__YINGXIAN_PAGODA_APP__ = {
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
      pagoda.setStep(s);
      requestRender();
    },
  };
}

initYingxianExhibition();
