/**
 * Hanging Temple of Mount Heng (山西恒山悬空寺 · 北魏太和十五年 491) 3D Museum Exhibition Runtime
 *
 * Uses the shared architectural gallery UX & CSS design system (`style.css` + `forbidden_city/styles.css`):
 *   - Procedural 100 m Cuiping Cliff massif, Jinlong Gorge river & waterfall, 27 rock-socketed
 *     cantilevered cypress beams, slender stilt-pillars, South & North 3-story pavilions,
 *     two-tier sky-bridge, and the iconic Three Teachings Hall (`三教殿`)
 *   - Three-mood Mount Heng canyon lighting (`day` 金龙晴峡 / `dusk` 翠屏晚照 / `night` 悬灯映峡)
 *   - Software-WebGL guard (`isSoftwareGl`) with `afterDraw` pacing & smooth exponential camera damping
 *   - Bilingual (`zh` / `en`) Landing Intro, Collapsible Curatorial Placard & Unified Bottom Dock
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createHangingTempleMaterials } from './materials.js';
import { HangingTempleController } from './temple_model.js';
import { createHangingTempleAtmosphere } from './atmosphere.js';
import {
  HANGING_HERO_CAMERA,
  HANGING_VANTAGES,
  HANGING_STOPS,
} from './story_data.js';

const UI_COPY = Object.freeze({
  zh: {
    brandTitle: '恒山 · 悬空寺',
    brandSub: '491 翠屏绝壁半插飞梁三维建筑展',
    fcLink: '紫禁城',
    fcTitle: '切换至紫禁城故宫三维展厅',
    ttLink: '天坛',
    ttTitle: '切换至北京天坛三维展厅',
    yxLink: '应县木塔',
    yxTitle: '切换至山西应县木塔三维展厅',
    currentRoute: '悬空寺',
    potalaLink: '布达拉宫',
    potalaTitle: '切换至拉萨布达拉宫三维展厅',
    zenEnter: '纯净视角',
    zenExit: '恢复展厅界面',
    landingEyebrow: '北魏太和十五年 · 491 · 山西浑源恒山金龙峡',
    landingTitle: '恒山悬空寺：绝壁飞梁与三教奇观',
    landingSubtitle:
      '三维交互重建凌空于百米翠屏绝壁之上的北魏古刹——仰望 27 根凿岩半插飞梁与纤细红木立木，穿行双层高空悬空栈道，瞻礼北楼顶层儒释道合祀「三教殿」与李白「壮观」摩崖题刻。',
    landingExplore: '开始导览',
    landingToYx: '应县木塔展厅',
    hidePlacard: '收起',
    expandPlacard: '展开',
    vantagesHeading: '建筑三维焦点视角',
    moodLabels: { day: '金龙晴峡', dusk: '翠屏晚照', night: '悬灯映峡' },
    moodTitle: '切换峡谷光照氛围（晴峡 / 晚照 / 夜灯）',
    resetView: '全景',
    resetViewTitle: '返回悬空寺绝壁主视角',
    dockHide: '收起控制栏',
    dockShow: '展开控制栏',
    prevAria: '上一营建阶段',
    nextAria: '下一营建阶段',
    playAria: '自动播放营建导览',
    pauseAria: '暂停自动导览',
  },
  en: {
    brandTitle: 'Hanging Temple',
    brandSub: '491 CE Mount Heng Cliff Architecture 3D Exhibition',
    eiffelLink: 'Eiffel Tower',
    eiffelTitle: 'Switch to the 1889 Eiffel Tower 3D Exhibition',
    fcLink: 'Forbidden City',
    fcTitle: 'Switch to the Forbidden City (1406–1420) 3D Exhibition',
    ttLink: 'Temple of Heaven',
    ttTitle: 'Switch to the Temple of Heaven (1420) 3D Exhibition',
    yxLink: 'Yingxian Pagoda',
    yxTitle: 'Switch to the Yingxian Wooden Pagoda (1056) 3D Exhibition',
    currentRoute: 'Hanging Temple',
    potalaLink: 'Potala Palace',
    potalaTitle: 'Switch to the Potala Palace of Lhasa (631 / 1645) 3D Exhibition',
    zenEnter: 'Pure View',
    zenExit: 'Restore exhibition interface',
    landingEyebrow: '491 CE · Northern Wei · Jinlong Gorge, Mount Heng',
    landingTitle: 'Hanging Temple of Mount Heng',
    landingSubtitle:
      'Explore the 1,500-year-old cliffside timber miracle anchored 50 m up Cuiping Peak—featuring 27 rock-socketed cypress cantilever beams, slender stilt-pillars, a double-tier sky-bridge, and China’s rare Three Teachings Hall.',
    landingExplore: 'Explore',
    landingToYx: 'Yingxian Pagoda',
    hidePlacard: 'Hide',
    expandPlacard: 'Expand',
    vantagesHeading: '3D Architectural Vantages',
    moodLabels: { day: 'Canyon Day', dusk: 'Cliff Sunset', night: 'Lantern Night' },
    moodTitle: 'Cycle canyon atmosphere (Day / Sunset / Lantern Night)',
    resetView: 'Overview',
    resetViewTitle: 'Return to Cuiping Cliff Hero View',
    dockHide: 'Hide Controls',
    dockShow: 'Show Controls',
    prevAria: 'Previous architectural stop',
    nextAria: 'Next architectural stop',
    playAria: 'Autoplay architectural tour',
    pauseAria: 'Pause tour',
  },
});

function detectSoftwareWebGL(renderer) {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const info = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return /SwiftShader|Software|llvmpipe|Mesa OffScreen/i.test(String(info || ''));
  } catch {
    return false;
  }
}

function initHangingTempleExhibition() {
  const canvas = document.getElementById('world-canvas');
  const uiRoot = document.getElementById('museum-ui-root');
  const bootVeil = document.getElementById('boot-veil');
  if (!canvas || !uiRoot) return;

  // =========================================================================
  // 1. WebGL Renderer, Scene, Camera & OrbitControls
  // =========================================================================
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  const isSoftwareGl = detectSoftwareWebGL(renderer);
  const maxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (renderer.shadowMap.enabled) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    HANGING_HERO_CAMERA.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.5,
    3000
  );
  camera.position.set(...HANGING_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...HANGING_HERO_CAMERA.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.78;
  controls.minDistance = 12;
  controls.maxDistance = 210;
  controls.minPolarAngle = 0.14;
  controls.maxPolarAngle = Math.PI * 0.56; // Allows dizzying upward look from canyon floor!
  controls.minAzimuthAngle = -Math.PI * 0.44; // Prevents clipping behind Cuiping Peak cliff face
  controls.maxAzimuthAngle = Math.PI * 0.44;
  controls.update();

  // =========================================================================
  // 2. Materials, Hanging Temple & Jinlong Gorge Scene, and 3-Mood Atmosphere
  // =========================================================================
  const matBank = createHangingTempleMaterials(THREE, renderer);
  const atmosphere = createHangingTempleAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });
  const temple = new HangingTempleController({
    THREE,
    scene,
    materials: matBank.materials,
  });

  // =========================================================================
  // 3. Exhibition State
  // =========================================================================
  const lang = 'zh';
  let landingMode = new URLSearchParams(window.location.search).get('skipIntro') !== '1';
  let activeStopIdx = HANGING_STOPS.length - 1;
  let activeVantageId = 'overview';
  let isPlaying = false;
  let playTimer = 0;
  let zenMode = false;
  let placardCollapsed = false;
  let dockCollapsed = false;

  let currentStep = 10.0;
  let targetStep = 10.0;
  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...HANGING_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...HANGING_HERO_CAMERA.target);
  let targetCamFov = HANGING_HERO_CAMERA.fov;
  let landingOrbitPhase = 0;

  // =========================================================================
  // 4. Build Exhibition UI DOM (Exact Shared Museum Design System)
  // =========================================================================

  // 4A. Landing Intro Overlay
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.setAttribute('aria-label', '恒山悬空寺导览入口');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="xt-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="xt-landing-title"></h1>
    <p class="m2-landing-subtitle" id="xt-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="xt-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./yingxian-pagoda.html" class="fc-landing-secondary-link" id="xt-landing-yx-link"></a>
    </div>
  `;
  uiRoot.appendChild(landingEl);

  // 4B. Curatorial Placard Card (Calm left margin, collapsible)
  const placardEl = document.createElement('aside');
  placardEl.className = 'm2-placard fc-placard';
  placardEl.id = 'curatorial-placard';
  placardEl.setAttribute('data-theme', 'dark_plinth');
  placardEl.setAttribute('aria-live', 'polite');
  placardEl.innerHTML = `
    <div class="m2-placard-eyebrow-row">
      <div class="m2-placard-meta" id="xt-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="xt-placard-collapse-btn" aria-expanded="true"></button>
    </div>
    <h2 class="m2-placard-headline" id="xt-placard-headline"></h2>
    <div class="m2-placard-body" id="xt-placard-body">
      <p class="m2-placard-narrative" id="xt-placard-narrative"></p>
      <div class="m2-placard-elevation" id="xt-placard-elevation"></div>
      <div class="m2-hero-presets" id="xt-vantages-wrap" hidden>
        <div class="m2-placard-section-label" id="xt-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="xt-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="xt-vantage-caption"></p>
      </div>
    </div>
  `;
  uiRoot.appendChild(placardEl);

  // 4C. Unified Floating Bottom Exhibition Dock
  const dockShell = document.createElement('div');
  dockShell.className = 'fc-dock-shell';

  const dockToggleBtn = document.createElement('button');
  dockToggleBtn.type = 'button';
  dockToggleBtn.className = 'fc-dock-toggle';
  dockToggleBtn.id = 'xt-btn-dock-toggle';

  const barEl = document.createElement('footer');
  barEl.id = 'exhibition-walkthrough-bar';
  barEl.className = 'exhibition-walkthrough-bar';
  barEl.setAttribute('role', 'region');
  barEl.setAttribute('aria-label', '恒山悬空寺营建与结构导览控制栏');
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

    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${HANGING_STOPS.length}" aria-valuenow="${HANGING_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="xt-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>

    <div class="fc-context-cluster">
      <button type="button" class="fc-mood-btn" id="xt-btn-mood">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="xt-mood-label"></span>
      </button>
      <button type="button" class="fc-reset-btn" id="xt-btn-reset">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="xt-reset-label"></span>
      </button>
    </div>
  `;
  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector('#xt-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const maxIdx = Math.max(1, HANGING_STOPS.length - 1);

  // =========================================================================
  // 5. Navigation & State Helpers
  // =========================================================================
  function flyToCamera(pos, look, fov = 40, immediate = false) {
    targetCamPos.set(pos[0], pos[1], pos[2]);
    targetCamLook.set(look[0], look[1], look[2]);
    targetCamFov = fov;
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

  function setLandingMode(active) {
    landingMode = Boolean(active);
    document.body.classList.toggle('landing-intro-active', landingMode);
    landingEl.hidden = !landingMode;
    landingEl.setAttribute('aria-hidden', landingMode ? 'false' : 'true');
    if (landingMode) {
      targetStep = 10.0;
      currentStep = 10.0;
      temple.setStep(10.0);
      setPlaying(false);
    }
    requestRender();
  }

  function setPlaying(nextPlaying) {
    isPlaying = Boolean(nextPlaying);
    playTimer = 0;
    syncTransportUI();
    if (isPlaying) requestRender();
  }

  function goToStop(idx, { immediate = false } = {}) {
    const clamped = Math.max(0, Math.min(HANGING_STOPS.length - 1, idx));
    activeStopIdx = clamped;
    const stop = HANGING_STOPS[clamped];
    targetStep = stop.step;
    if (immediate) {
      currentStep = stop.step;
      temple.setStep(currentStep);
    }
    if (stop.kind === 'hero_3d_model_finale') {
      activeVantageId = 'overview';
    }
    flyToCamera(stop.camera.position, stop.camera.target, stop.camera.fov, immediate);
    syncAllUI();
    requestRender();
  }

  function selectVantage(vantageId) {
    const v = HANGING_VANTAGES.find((item) => item.id === vantageId);
    if (!v) return;
    setPlaying(false);
    activeVantageId = v.id;
    if (activeStopIdx !== HANGING_STOPS.length - 1) {
      activeStopIdx = HANGING_STOPS.length - 1;
      targetStep = 10.0;
    }
    flyToCamera(v.position, v.target, v.fov, false);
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
  const brandTitleEl = document.getElementById('xt-brand-title');
  const brandSubEl = document.getElementById('xt-brand-sub');
  const fcLinkEl = document.getElementById('xt-link-fc');
  const fcLinkText = document.getElementById('xt-link-fc-text');
  const ttLinkEl = document.getElementById('xt-link-tt');
  const ttLinkText = document.getElementById('xt-link-tt-text');
  const yxLinkEl = document.getElementById('xt-link-yx');
  const yxLinkText = document.getElementById('xt-link-yx-text');
  const routeCurrentEl = document.getElementById('xt-route-current');
  const potalaLinkEl = document.getElementById('xt-link-potala');
  const potalaLinkText = document.getElementById('xt-link-potala-text');
  const zenBtn = document.getElementById('xt-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('xt-landing-eyebrow');
  const landingTitle = document.getElementById('xt-landing-title');
  const landingSubtitle = document.getElementById('xt-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('xt-landing-explore-label');
  const landingYxLink = document.getElementById('xt-landing-yx-link');

  const placardDate = document.getElementById('xt-placard-date');
  const placardCollapseBtn = document.getElementById('xt-placard-collapse-btn');
  const placardHeadline = document.getElementById('xt-placard-headline');
  const placardNarrative = document.getElementById('xt-placard-narrative');
  const placardElevation = document.getElementById('xt-placard-elevation');
  const vantagesWrap = document.getElementById('xt-vantages-wrap');
  const vantagesHeading = document.getElementById('xt-vantages-heading');
  const vantagesGrid = document.getElementById('xt-vantages-grid');
  const vantageCaption = document.getElementById('xt-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('xt-btn-mood');
  const moodLabel = document.getElementById('xt-mood-label');
  const resetBtn = document.getElementById('xt-btn-reset');
  const resetLabel = document.getElementById('xt-reset-label');

  const railTicks = HANGING_STOPS.map((stop, idx) => {
    const pct = (idx / maxIdx) * 100;
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.className = idx === maxIdx ? 'walkthrough-detent walkthrough-detent--finale' : 'walkthrough-detent';
    tick.style.left = `${pct}%`;
    tick.tabIndex = -1;
    tick.dataset.stopIdx = String(idx);
    tick.innerHTML = '<span class="walkthrough-detent-mark" aria-hidden="true"></span>';
    tick.addEventListener('click', (e) => {
      e.stopPropagation();
      setPlaying(false);
      goToStop(idx);
    });
    tick.addEventListener('pointerenter', () => showRailTooltip(idx));
    tick.addEventListener('pointerleave', hideRailTooltip);
    detentsLayer.appendChild(tick);
    return tick;
  });

  function showRailTooltip(idx) {
    const stop = HANGING_STOPS[idx];
    if (!stop) return;
    tooltipEyebrow.textContent = stop.dateLabel[lang];
    tooltipTitle.textContent = stop.headline[lang];
    const pct = Math.max(12, Math.min(88, (idx / maxIdx) * 100));
    tooltipEl.style.left = `${pct}%`;
    tooltipEl.classList.add('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'false');
  }

  function hideRailTooltip() {
    tooltipEl.classList.remove('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'true');
  }

  const vantageBtns = HANGING_VANTAGES.map((v) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'm2-hero-preset-btn';
    btn.dataset.vantageId = v.id;
    btn.addEventListener('click', () => selectVantage(v.id));
    vantagesGrid.appendChild(btn);
    return btn;
  });

  function syncTransportUI() {
    const copy = UI_COPY[lang];
    playBtn.setAttribute('aria-pressed', String(isPlaying));
    playBtn.setAttribute('aria-label', isPlaying ? copy.pauseAria : copy.playAria);
    playBtn.title = isPlaying ? copy.pauseAria : copy.playAria;
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);
    prevBtn.disabled = activeStopIdx <= 0;
    nextBtn.disabled = activeStopIdx >= HANGING_STOPS.length - 1;
    prevBtn.setAttribute('aria-label', copy.prevAria);
    nextBtn.setAttribute('aria-label', copy.nextAria);
  }

  function syncAllUI() {
    const copy = UI_COPY[lang];
    const stop = HANGING_STOPS[activeStopIdx];
    const mood = atmosphere.getMood();

    document.documentElement.lang = 'zh-CN';

    if (brandTitleEl) brandTitleEl.textContent = copy.brandTitle;
    if (brandSubEl) brandSubEl.textContent = copy.brandSub;
    if (fcLinkText) fcLinkText.textContent = copy.fcLink;
    if (fcLinkEl) fcLinkEl.title = copy.fcTitle;
    if (ttLinkText) ttLinkText.textContent = copy.ttLink;
    if (ttLinkEl) ttLinkEl.title = copy.ttTitle;
    if (yxLinkText) yxLinkText.textContent = copy.yxLink;
    if (yxLinkEl) yxLinkEl.title = copy.yxTitle;
    if (routeCurrentEl) routeCurrentEl.textContent = copy.currentRoute;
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
    landingYxLink.textContent = copy.landingToYx;

    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardDate.textContent = stop.dateLabel[lang];
    placardCollapseBtn.textContent = placardCollapsed ? `${copy.expandPlacard} +` : `${copy.hidePlacard} −`;
    placardCollapseBtn.setAttribute('aria-expanded', String(!placardCollapsed));
    placardHeadline.textContent = stop.headline[lang];
    placardNarrative.textContent = stop.narrative[lang];
    placardElevation.textContent = stop.elevationSummary[lang];

    const showVantages = stop.kind === 'hero_3d_model_finale';
    vantagesWrap.hidden = !showVantages;
    if (showVantages) {
      vantagesHeading.textContent = copy.vantagesHeading;
      vantageBtns.forEach((btn, i) => {
        const v = HANGING_VANTAGES[i];
        btn.innerHTML = `<span>${v.label[lang]}</span><span class="m2-hero-preset-num">0${i + 1}</span>`;
        btn.title = v.label[lang];
        btn.classList.toggle('is-active', v.id === activeVantageId);
        btn.setAttribute('aria-pressed', String(v.id === activeVantageId));
      });
      const activeV = HANGING_VANTAGES.find((v) => v.id === activeVantageId) || HANGING_VANTAGES[0];
      vantageCaption.textContent = activeV.caption[lang];
    }

    dateReadout.textContent = stop.dateLabel[lang];
    const pct = (activeStopIdx / maxIdx) * 100;
    railFill.style.width = `${pct}%`;
    railWrap.setAttribute('aria-valuenow', String(activeStopIdx + 1));
    railTicks.forEach((tick, i) => {
      tick.classList.toggle('is-active', i === activeStopIdx);
      tick.classList.toggle('is-passed', i < activeStopIdx);
      tick.setAttribute('aria-label', `${HANGING_STOPS[i].dateLabel[lang]} — ${HANGING_STOPS[i].headline[lang]}`);
    });

    moodLabel.textContent = copy.moodLabels[mood] || copy.moodLabels.day;
    moodBtn.title = copy.moodTitle;
    resetLabel.textContent = copy.resetView;
    resetBtn.title = copy.resetViewTitle;

    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed ? `▲ ${copy.dockShow}` : `▼ ${copy.dockHide}`;

    syncTransportUI();
  }

  // =========================================================================
  // 7. Interactive Event Wiring
  // =========================================================================
  landingExploreBtn.addEventListener('click', () => {
    setLandingMode(false);
    goToStop(0, { immediate: false });
  });

  zenBtn?.addEventListener('click', () => setZenMode(true));
  zenExitBtn?.addEventListener('click', () => setZenMode(false));

  placardCollapseBtn.addEventListener('click', () => {
    placardCollapsed = !placardCollapsed;
    syncAllUI();
  });

  dockToggleBtn.addEventListener('click', () => {
    dockCollapsed = !dockCollapsed;
    syncAllUI();
  });

  prevBtn.addEventListener('click', () => {
    setPlaying(false);
    if (activeStopIdx > 0) goToStop(activeStopIdx - 1);
  });

  nextBtn.addEventListener('click', () => {
    setPlaying(false);
    if (activeStopIdx < HANGING_STOPS.length - 1) goToStop(activeStopIdx + 1);
  });

  playBtn.addEventListener('click', () => {
    if (isPlaying) {
      setPlaying(false);
    } else {
      if (activeStopIdx >= HANGING_STOPS.length - 1) {
        goToStop(0, { immediate: false });
      }
      setPlaying(true);
    }
  });

  moodBtn.addEventListener('click', () => {
    atmosphere.cycleMood();
    syncAllUI();
    requestRender();
  });

  resetBtn.addEventListener('click', () => {
    setPlaying(false);
    if (landingMode) setLandingMode(false);
    selectVantage('overview');
  });

  let railDragging = false;
  function scrubRailFromClientX(clientX) {
    const rect = railTrack.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const idx = Math.round(t * maxIdx);
    showRailTooltip(idx);
    if (idx !== activeStopIdx) {
      goToStop(idx);
    }
  }
  railWrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.walkthrough-detent')) return;
    railDragging = true;
    railWrap.setPointerCapture?.(e.pointerId);
    setPlaying(false);
    scrubRailFromClientX(e.clientX);
  });
  railWrap.addEventListener('pointermove', (e) => {
    if (railDragging) scrubRailFromClientX(e.clientX);
  });
  railWrap.addEventListener('pointerup', () => {
    railDragging = false;
    hideRailTooltip();
  });
  railWrap.addEventListener('pointercancel', () => {
    railDragging = false;
    hideRailTooltip();
  });
  railWrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPlaying(false);
      if (activeStopIdx > 0) goToStop(activeStopIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      if (activeStopIdx < HANGING_STOPS.length - 1) goToStop(activeStopIdx + 1);
    }
  });

  controls.addEventListener('start', () => {
    cameraFlightActive = false;
    setPlaying(false);
    if (landingMode) setLandingMode(false);
  });
  controls.addEventListener('change', () => {
    // Keep camera smoothly in front of Cuiping Cliff so user never clips into solid mountain rock
    if (camera.position.z < 6.5) {
      camera.position.z = 6.5;
    }
    if (camera.position.y < 2.2) {
      camera.position.y = 2.2;
    }
    requestRender();
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'Escape' && zenMode) {
      setZenMode(false);
    } else if (e.key === 'ArrowRight' && !landingMode) {
      setPlaying(false);
      if (activeStopIdx < HANGING_STOPS.length - 1) goToStop(activeStopIdx + 1);
    } else if (e.key === 'ArrowLeft' && !landingMode) {
      setPlaying(false);
      if (activeStopIdx > 0) goToStop(activeStopIdx - 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      if (landingMode) {
        setLandingMode(false);
        goToStop(0, { immediate: false });
      } else {
        setPlaying(!isPlaying);
      }
    }
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  });

  // =========================================================================
  // 8. Software-WebGL-Safe Render Loop & Continuous Canyon Motion
  // =========================================================================
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastNow = performance.now();
  const _tmpPos = new THREE.Vector3();
  const _tmpTarget = new THREE.Vector3();

  function afterDraw(cb) {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => cb(), { timeout: 140 });
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function hasContinuousMotion() {
    if (!isSoftwareGl) return true; // Smooth river, waterfall & lantern breeze on GPU
    if (cameraFlightActive) return true;
    if (isPlaying) return true;
    if (Math.abs(currentStep - targetStep) > 0.004) return true;
    return false;
  }

  function stepFrame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    if (Math.abs(currentStep - targetStep) > 0.002) {
      currentStep = THREE.MathUtils.damp(currentStep, targetStep, 3.4, dt);
      if (Math.abs(currentStep - targetStep) <= 0.003) currentStep = targetStep;
      temple.setStep(currentStep);
    }

    if (landingMode && !isSoftwareGl) {
      // Gentle panoramic canyon sway across Cuiping Cliff without ever passing behind the mountain
      landingOrbitPhase += dt * 0.16;
      const swayX = Math.sin(landingOrbitPhase) * 38;
      const swayZ = 88 + Math.cos(landingOrbitPhase) * 10;
      const swayY = 34 + Math.sin(landingOrbitPhase * 0.7) * 4.5;
      camera.position.set(swayX, swayY, swayZ);
      controls.target.set(-2, 36, 2);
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
      const stop = HANGING_STOPS[activeStopIdx];
      if (playTimer >= (stop.holdSec || 4.8)) {
        playTimer = 0;
        if (activeStopIdx < HANGING_STOPS.length - 1) {
          goToStop(activeStopIdx + 1, { immediate: false });
        } else {
          setPlaying(false);
        }
      }
    }

    temple.update(dt);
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

  window.__HANGING_TEMPLE_APP__ = {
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
      temple.setStep(s);
      requestRender();
    },
    setLandingMode,
    getState: () => ({
      lang,
      landingMode,
      activeStopIdx,
      activeVantageId,
      mood: atmosphere.getMood(),
      step: currentStep,
    }),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHangingTempleExhibition, { once: true });
} else {
  initHangingTempleExhibition();
}
