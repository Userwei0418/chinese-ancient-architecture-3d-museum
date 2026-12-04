/**
 * Potala Palace of Lhasa (拉萨布达拉宫 · 玛布日红山 · 631 / 1645) 3D Museum Exhibition Runtime
 *
 * Interactive 3D Exhibition Architecture:
 *   - 360° OrbitControls exploring Marpo Ri Red Hill, Shol Fortress, Zig-Zag Stairways, White Palace,
 *     Red Palace, Seven Gilded Bronze Golden Roofs, and Snow-Capped Himalayan Horizon
 *   - Software-WebGL guarded continuous render loop (prayer flags fluttering & reflecting pool shimmer)
 *   - Unified Collapsible Bottom Exhibition Dock (zero central viewport occlusion)
 *   - Bilingual (中文 · EN) curatorial placard, 8 chronological construction stages & 6 curated vantages
 *   - 3 Plateau Lighting Moods: 高原晴空 (`day`) / 红山晚照 (`dusk`) / 圣殿星夜 (`night`)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createPotalaPalaceMaterials } from './materials.js';
import { PotalaPalaceController } from './palace_model.js';
import { createPotalaAtmosphere } from './atmosphere.js';
import {
  POTALA_HERO_CAMERA,
  POTALA_VANTAGES,
  POTALA_STOPS,
} from './story_data.js';

const UI_COPY = {
  zh: {
    brandTitle: '布达拉宫 · 玛布日红山',
    brandSub: '631 / 1645 雪域圣殿与金顶群三维展',
    fcLink: '紫禁城',
    fcTitle: '切换至紫禁城故宫三维展厅',
    ttLink: '天坛',
    ttTitle: '切换至北京天坛三维展厅',
    yxLink: '应县木塔',
    yxTitle: '切换至山西应县木塔三维展厅',
    xtLink: '悬空寺',
    xtTitle: '切换至山西恒山悬空寺三维展厅',
    currentRoute: '布达拉宫',
    zenEnter: '纯净视角',
    zenExit: '恢复展厅界面',
    landingEyebrow: '631 / 1645 · 西藏拉萨 · 世界屋脊十三层圣殿',
    landingTitle: '布达拉宫：红山宫堡与七座鎏金顶',
    landingSubtitle:
      '屹立于海拔三千七百米玛布日红山之巅，三维交互重现雪城宫墙与白塔、南崖三段之字形登宫石阶、白宫黑框梯形藏窗、红宫边玛草鎏金铜镜女儿墙、七座汉藏合璧鎏金铜瓦金顶与雪山圣谷。',
    landingExplore: '开始导览',
    landingToXt: '悬空寺展厅',
    hidePlacard: '收起',
    expandPlacard: '展开',
    vantagesHeading: '建筑三维焦点视角',
    moodLabels: { day: '晴空', dusk: '晚照', night: '星夜' },
    moodTitle: '切换高原光照氛围（高原晴空 / 红山晚照 / 圣殿星夜）',
    resetView: '全景',
    resetViewTitle: '返回药王山布达拉宫经典全景视角',
    dockHide: '收起控制栏',
    dockShow: '展开控制栏',
    prevAria: '上一营建阶段',
    nextAria: '下一营建阶段',
    playAria: '自动播放营建导览',
    pauseAria: '暂停自动导览',
  },
  en: {
    brandTitle: 'Potala Palace',
    brandSub: '631 / 1645 Tibetan Citadel & Golden Roofs 3D',
    eiffelLink: 'Eiffel Tower',
    eiffelTitle: 'Switch to the 1889 Eiffel Tower 3D Exhibition',
    fcLink: 'Forbidden City',
    fcTitle: 'Switch to the Forbidden City (1406–1420) 3D Exhibition',
    ttLink: 'Temple of Heaven',
    ttTitle: 'Switch to the Temple of Heaven (1420) 3D Exhibition',
    yxLink: 'Yingxian Pagoda',
    yxTitle: 'Switch to the Yingxian Wooden Pagoda (1056) 3D Exhibition',
    xtLink: 'Hanging Temple',
    xtTitle: 'Switch to the Hanging Temple of Mount Heng (491) 3D Exhibition',
    currentRoute: 'Potala Palace',
    zenEnter: 'Pure View',
    zenExit: 'Restore exhibition interface',
    landingEyebrow: '631 / 1645 · Lhasa, Tibet · 3,700 m Roof of the World',
    landingTitle: 'Potala Palace',
    landingSubtitle:
      'Rising 13 stories atop Marpo Ri Red Hill. Explore Shol Fortress and white stupas, sweeping zig-zag stone stairways, battered White & Red Palace walls, Bianma parapets, and seven gilded bronze roofs framed by Himalayan peaks.',
    landingExplore: 'Explore',
    landingToXt: 'Hanging Temple Exhibit',
    hidePlacard: 'Hide',
    expandPlacard: 'Details',
    vantagesHeading: 'Architectural Vantages',
    moodLabels: { day: 'Day', dusk: 'Dusk', night: 'Night' },
    moodTitle: 'Cycle plateau lighting (Highland Day / Red Hill Dusk / Starlit Night)',
    resetView: 'Overview',
    resetViewTitle: 'Return to Classic Yaowangshan Panorama',
    dockHide: 'Hide Controls',
    dockShow: 'Show Controls',
    prevAria: 'Previous architectural stage',
    nextAria: 'Next architectural stage',
    playAria: 'Play architectural walkthrough',
    pauseAria: 'Pause architectural walkthrough',
  },
};

function detectSoftwareWebGL(renderer) {
  try {
    const gl = renderer.getContext();
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const str = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(str);
  } catch {
    return false;
  }
}

function initPotalaExhibition() {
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
  renderer.toneMappingExposure = 1.02;
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (renderer.shadowMap.enabled) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    POTALA_HERO_CAMERA.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.8,
    3600
  );
  camera.position.set(...POTALA_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...POTALA_HERO_CAMERA.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.78;
  controls.minDistance = 24;
  controls.maxDistance = 360;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.488;
  controls.update();

  // =========================================================================
  // 2. Materials, Potala Palace & Marpo Ri Scene, and 3-Mood Plateau Atmosphere
  // =========================================================================
  const matBank = createPotalaPalaceMaterials(THREE, renderer);
  const atmosphere = createPotalaAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });
  const palace = new PotalaPalaceController({
    THREE,
    scene,
    materials: matBank.materials,
  });

  // =========================================================================
  // 3. Exhibition State
  // =========================================================================
  const lang = 'zh';
  let landingMode = new URLSearchParams(window.location.search).get('skipIntro') !== '1';
  let activeStopIdx = POTALA_STOPS.length - 1;
  let activeVantageId = 'yaowangshan';
  let isPlaying = false;
  let playTimer = 0;
  let zenMode = false;
  let placardCollapsed = false;
  let dockCollapsed = false;

  let currentStep = 10.0;
  let targetStep = 10.0;
  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...POTALA_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...POTALA_HERO_CAMERA.target);
  let targetCamFov = POTALA_HERO_CAMERA.fov;
  let landingOrbitPhase = 0;

  // =========================================================================
  // 4. Build Exhibition UI DOM (Exact Shared Museum Design System)
  // =========================================================================
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.setAttribute('aria-label', '布达拉宫导览入口');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="pt-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="pt-landing-title"></h1>
    <p class="m2-landing-subtitle" id="pt-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="pt-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./hanging-temple.html" class="fc-landing-secondary-link" id="pt-landing-xt-link"></a>
    </div>
  `;
  uiRoot.appendChild(landingEl);

  const placardEl = document.createElement('aside');
  placardEl.className = 'm2-placard fc-placard';
  placardEl.id = 'curatorial-placard';
  placardEl.setAttribute('data-theme', 'dark_plinth');
  placardEl.setAttribute('aria-live', 'polite');
  placardEl.innerHTML = `
    <div class="m2-placard-eyebrow-row">
      <div class="m2-placard-meta" id="pt-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="pt-placard-collapse-btn" aria-expanded="true"></button>
    </div>
    <h2 class="m2-placard-headline" id="pt-placard-headline"></h2>
    <div class="m2-placard-body" id="pt-placard-body">
      <p class="m2-placard-narrative" id="pt-placard-narrative"></p>
      <div class="m2-placard-elevation" id="pt-placard-elevation"></div>
      <div class="m2-hero-presets" id="pt-vantages-wrap" hidden>
        <div class="m2-placard-section-label" id="pt-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="pt-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="pt-vantage-caption"></p>
      </div>
    </div>
  `;
  uiRoot.appendChild(placardEl);

  const dockShell = document.createElement('div');
  dockShell.className = 'fc-dock-shell';
  dockShell.id = 'fc-dock-shell';

  const dockToggleBtn = document.createElement('button');
  dockToggleBtn.type = 'button';
  dockToggleBtn.className = 'fc-dock-toggle';
  dockToggleBtn.id = 'fc-dock-toggle';

  const barEl = document.createElement('footer');
  barEl.id = 'exhibition-walkthrough-bar';
  barEl.className = 'exhibition-walkthrough-bar';
  barEl.setAttribute('role', 'region');
  barEl.setAttribute('aria-label', '布达拉宫营建导览控制栏');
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
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${POTALA_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="pt-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="pt-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="pt-mood-label"></span>
      </button>
      <button type="button" id="pt-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="pt-reset-label"></span>
      </button>
    </div>
  `;
  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector('#pt-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, POTALA_STOPS.length - 1);

  POTALA_STOPS.forEach((st, idx) => {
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
      applyStop(idx, { fromUser: true });
    });
    detentsLayer.appendChild(btn);
    detentBtns.push(btn);
  });

  function showTooltip(idx) {
    const s = POTALA_STOPS[idx];
    if (!s) return;
    tooltipEyebrow.textContent = lang === 'zh' ? s.dateZh : s.dateEn;
    tooltipTitle.textContent = lang === 'zh' ? s.headlineZh : s.headlineEn;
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
  // 5. Camera Flight & Stage Navigation Logic
  // =========================================================================
  function flyToCamera(camSpec, { immediate = false } = {}) {
    if (!camSpec) return;
    targetCamPos.set(...camSpec.position);
    targetCamLook.set(...camSpec.target);
    targetCamFov = camSpec.fov || POTALA_HERO_CAMERA.fov;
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
      flyToCamera(POTALA_HERO_CAMERA, { immediate: true });
    }
  }

  function applyStop(index, { immediate = false, fromUser = false } = {}) {
    const clamped = Math.max(0, Math.min(POTALA_STOPS.length - 1, index));
    activeStopIdx = clamped;
    if (landingMode) {
      setLandingMode(false);
    }
    const stop = POTALA_STOPS[clamped];
    targetStep = stop.step;
    if (immediate) {
      currentStep = targetStep;
      palace.setStep(currentStep);
    }
    if (clamped === POTALA_STOPS.length - 1) {
      activeVantageId = 'yaowangshan';
    }
    flyToCamera(stop.camera, { immediate });
    if (fromUser && isPlaying) {
      playTimer = 0;
    }
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = POTALA_VANTAGES.find((item) => item.id === vantageId);
    if (!v) return;
    if (landingMode) setLandingMode(false);
    activeVantageId = v.id;
    setPlaying(false);
    if (activeStopIdx !== POTALA_STOPS.length - 1) {
      activeStopIdx = POTALA_STOPS.length - 1;
      targetStep = 10.0;
    }
    flyToCamera(v, { immediate: false });
    syncAllUI();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= POTALA_STOPS.length - 1) {
        applyStop(0, { immediate: false, fromUser: false });
      }
      playTimer = 0;
    }
    syncAllUI();
  }

  function enterExhibition({ startFromBeginning = true } = {}) {
    if (!landingMode) return;
    setLandingMode(false);
    if (startFromBeginning) {
      applyStop(0, { immediate: false });
    } else {
      applyStop(POTALA_STOPS.length - 1, { immediate: false });
    }
  }

  function setZenMode(active) {
    zenMode = Boolean(active);
    document.body.classList.toggle('zen-mode', zenMode);
  }

  // =========================================================================
  // 6. UI Synchronization
  // =========================================================================
  const brandTitleEl = document.getElementById('pt-brand-title');
  const brandSubEl = document.getElementById('pt-brand-sub');
  const fcLinkEl = document.getElementById('pt-link-fc');
  const fcLinkText = document.getElementById('pt-link-fc-text');
  const ttLinkEl = document.getElementById('pt-link-tt');
  const ttLinkText = document.getElementById('pt-link-tt-text');
  const yxLinkEl = document.getElementById('pt-link-yx');
  const yxLinkText = document.getElementById('pt-link-yx-text');
  const xtLinkEl = document.getElementById('pt-link-xt');
  const xtLinkText = document.getElementById('pt-link-xt-text');
  const routeCurrentEl = document.getElementById('pt-route-current');
  const zenBtn = document.getElementById('pt-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('pt-landing-eyebrow');
  const landingTitle = document.getElementById('pt-landing-title');
  const landingSubtitle = document.getElementById('pt-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('pt-landing-explore-label');
  const landingXtLink = document.getElementById('pt-landing-xt-link');

  const placardDate = document.getElementById('pt-placard-date');
  const placardCollapseBtn = document.getElementById('pt-placard-collapse-btn');
  const placardHeadline = document.getElementById('pt-placard-headline');
  const placardNarrative = document.getElementById('pt-placard-narrative');
  const placardElevation = document.getElementById('pt-placard-elevation');
  const vantagesWrap = document.getElementById('pt-vantages-wrap');
  const vantagesHeading = document.getElementById('pt-vantages-heading');
  const vantagesGrid = document.getElementById('pt-vantages-grid');
  const vantageCaption = document.getElementById('pt-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('pt-btn-mood');
  const moodLabel = document.getElementById('pt-mood-label');
  const resetBtn = document.getElementById('pt-btn-reset');
  const resetLabel = document.getElementById('pt-reset-label');

  function syncAllUI() {
    const copy = UI_COPY[lang];
    const stop = POTALA_STOPS[activeStopIdx];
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
    if (xtLinkText) xtLinkText.textContent = copy.xtLink;
    if (xtLinkEl) xtLinkEl.title = copy.xtTitle;
    if (routeCurrentEl) routeCurrentEl.textContent = copy.currentRoute;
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
    landingXtLink.textContent = copy.landingToXt;

    const isCompleteStop = activeStopIdx === POTALA_STOPS.length - 1;
    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardCollapseBtn.textContent = placardCollapsed ? `${copy.expandPlacard} +` : `${copy.hidePlacard} −`;
    placardCollapseBtn.setAttribute('aria-expanded', String(!placardCollapsed));

    placardDate.textContent = lang === 'zh' ? stop.dateZh : stop.dateEn;
    placardHeadline.textContent = lang === 'zh' ? stop.headlineZh : stop.headlineEn;
    placardNarrative.textContent = lang === 'zh' ? stop.narrativeZh : stop.narrativeEn;
    placardElevation.textContent = lang === 'zh' ? stop.elevationZh : stop.elevationEn;

    vantagesWrap.hidden = !isCompleteStop;
    vantagesHeading.textContent = copy.vantagesHeading;
    if (isCompleteStop) {
      vantagesGrid.innerHTML = '';
      for (const [vIdx, v] of POTALA_VANTAGES.entries()) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm2-hero-preset-btn';
        btn.classList.toggle('is-active', v.id === activeVantageId);
        btn.innerHTML = `<span>${lang === 'zh' ? v.labelZh : v.labelEn}</span><span class="m2-hero-preset-num">0${vIdx + 1}</span>`;
        btn.addEventListener('click', () => selectVantage(v.id));
        vantagesGrid.appendChild(btn);
      }
      const activeV = POTALA_VANTAGES.find((v) => v.id === activeVantageId) || POTALA_VANTAGES[0];
      vantageCaption.textContent = lang === 'zh' ? activeV.captionZh : activeV.captionEn;
    }

    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed ? `▲ ${copy.dockShow}` : `▼ ${copy.dockHide}`;

    dateReadout.textContent = lang === 'zh' ? stop.dateZh : stop.dateEn;
    prevBtn.disabled = activeStopIdx <= 0;
    nextBtn.disabled = activeStopIdx >= POTALA_STOPS.length - 1;
    prevBtn.setAttribute('aria-label', copy.prevAria);
    nextBtn.setAttribute('aria-label', copy.nextAria);
    playBtn.setAttribute('aria-label', isPlaying ? copy.pauseAria : copy.playAria);
    playBtn.setAttribute('aria-pressed', String(isPlaying));
    playBtn.classList.toggle('is-playing', isPlaying);
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);

    moodLabel.textContent = copy.moodLabels[mood] || copy.moodLabels.day;
    moodBtn.title = copy.moodTitle;
    resetLabel.textContent = copy.resetView;
    resetBtn.title = copy.resetViewTitle;

    const pct = (activeStopIdx / maxIdx) * 100;
    railFill.style.width = `${pct}%`;
    railWrap.setAttribute('aria-valuenow', String(activeStopIdx + 1));

    detentBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeStopIdx);
      btn.classList.toggle('is-passed', i < activeStopIdx);
      const st = POTALA_STOPS[i];
      btn.setAttribute(
        'aria-label',
        lang === 'zh' ? `${st.dateZh} · ${st.headlineZh}` : `${st.dateEn} · ${st.headlineEn}`
      );
    });
  }

  // =========================================================================
  // 7. Wire Interactive Controls & Keyboard Shortcuts
  // =========================================================================
  landingExploreBtn.addEventListener('click', () => enterExhibition({ startFromBeginning: true }));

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
    applyStop(activeStopIdx - 1, { fromUser: true });
  });

  nextBtn.addEventListener('click', () => {
    setPlaying(false);
    applyStop(activeStopIdx + 1, { fromUser: true });
  });

  playBtn.addEventListener('click', () => {
    setPlaying(!isPlaying);
  });

  moodBtn.addEventListener('click', () => {
    atmosphere.cycleMood();
    syncAllUI();
  });

  resetBtn.addEventListener('click', () => {
    setPlaying(false);
    selectVantage('yaowangshan');
  });

  let railScrubbing = false;
  function scrubFromPointer(e) {
    const rect = railTrack.getBoundingClientRect();
    if (rect.width <= 0) return;
    const t = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(t * maxIdx);
    showTooltip(idx);
    if (idx !== activeStopIdx) {
      applyStop(idx, { fromUser: true });
    }
  }
  railWrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.walkthrough-detent')) return;
    railScrubbing = true;
    setPlaying(false);
    railWrap.setPointerCapture?.(e.pointerId);
    scrubFromPointer(e);
  });
  railWrap.addEventListener('pointermove', (e) => {
    if (!railScrubbing) return;
    scrubFromPointer(e);
  });
  railWrap.addEventListener('pointerup', () => {
    railScrubbing = false;
    hideTooltip();
  });
  railWrap.addEventListener('pointercancel', () => {
    railScrubbing = false;
    hideTooltip();
  });

  controls.addEventListener('start', () => {
    cameraFlightActive = false;
    if (landingMode) {
      enterExhibition({ startFromBeginning: false });
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape' && zenMode) {
      setZenMode(false);
    } else if (e.key === 'h' || e.key === 'H') {
      if (!landingMode) {
        dockCollapsed = !dockCollapsed;
        syncAllUI();
      }
    } else if (e.key === 'ArrowRight' && !landingMode) {
      setPlaying(false);
      applyStop(activeStopIdx + 1, { fromUser: true });
    } else if (e.key === 'ArrowLeft' && !landingMode) {
      setPlaying(false);
      applyStop(activeStopIdx - 1, { fromUser: true });
    } else if (e.key === ' ' && !landingMode) {
      e.preventDefault();
      setPlaying(!isPlaying);
    }
  });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });

  // =========================================================================
  // 8. Continuous Render Loop with Software-WebGL Pacing Guard (`afterDraw`)
  // =========================================================================
  setLandingMode(landingMode);
  palace.setStep(10.0);
  syncAllUI();

  let frameId = 0;
  let lastTime = performance.now();

  function afterDraw(cb) {
    try {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
        return;
      }
    } catch {}
    frameId = window.setTimeout(cb, 80);
  }

  function tick() {
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // 1. Continuous prayer flag breeze & reflecting pool shimmer
    palace.update(dt);

    // 2. Smooth construction kinematics
    const stepDiff = targetStep - currentStep;
    if (Math.abs(stepDiff) > 0.003) {
      const alpha = 1 - Math.exp(-5.2 * dt);
      currentStep += stepDiff * alpha;
      palace.setStep(currentStep);
    } else if (currentStep !== targetStep) {
      currentStep = targetStep;
      palace.setStep(currentStep);
    }

    // 3. Autoplay progression
    if (isPlaying && !landingMode) {
      playTimer += dt;
      if (playTimer >= 5.2) {
        playTimer = 0;
        if (activeStopIdx < POTALA_STOPS.length - 1) {
          applyStop(activeStopIdx + 1, { fromUser: false });
        } else {
          setPlaying(false);
        }
      }
    }

    // 4. Gentle scenic landing sway or smooth camera preset flight
    if (landingMode && !isSoftwareGl) {
      landingOrbitPhase += dt * 0.055;
      const swayX = Math.sin(landingOrbitPhase) * 16;
      const swayY = Math.sin(landingOrbitPhase * 0.7) * 4;
      camera.position.set(
        POTALA_HERO_CAMERA.position[0] + swayX,
        POTALA_HERO_CAMERA.position[1] + swayY,
        POTALA_HERO_CAMERA.position[2]
      );
      controls.target.set(...POTALA_HERO_CAMERA.target);
      camera.lookAt(controls.target);
    } else if (cameraFlightActive) {
      const camAlpha = 1 - Math.exp(-4.6 * dt);
      camera.position.lerp(targetCamPos, camAlpha);
      controls.target.lerp(targetCamLook, camAlpha);
      if (Math.abs(camera.fov - targetCamFov) > 0.04) {
        camera.fov += (targetCamFov - camera.fov) * camAlpha;
        camera.updateProjectionMatrix();
      }
      if (
        camera.position.distanceTo(targetCamPos) < 0.25 &&
        controls.target.distanceTo(targetCamLook) < 0.25
      ) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetCamLook);
        camera.fov = targetCamFov;
        camera.updateProjectionMatrix();
        cameraFlightActive = false;
      }
    }

    controls.update();
    if (camera.position.y < 2.2) camera.position.y = 2.2;

    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);
  }

  renderer.render(scene, camera);
  if (bootVeil) {
    requestAnimationFrame(() => {
      bootVeil.classList.add('is-fading');
      window.setTimeout(() => bootVeil.remove(), 500);
    });
  }

  if (isSoftwareGl) afterDraw(tick);
  else frameId = requestAnimationFrame(tick);

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    matBank.dispose();
    atmosphere.dispose();
    renderer.dispose();
  });
}

initPotalaExhibition();
