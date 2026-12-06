/**
 * Zhaozhou Anji Bridge (`河北赵县 · 赵州安济桥 · 隋开皇至大业 595–605`)
 * Pure-Chinese Interactive 3D Museum Exhibition Runtime
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createZhaozhouMaterials } from './materials.js';
import { ZhaozhouBridgeController } from './zhaozhou_model.js';
import { createZhaozhouAtmosphere } from './atmosphere.js';
import { zhaozhouHeightAt, WATER_Y } from './zhaozhou_builders.js';
import {
  ZHAOZHOU_HERO_CAMERA,
  ZHAOZHOU_VANTAGES,
  ZHAOZHOU_STOPS,
} from './story_data.js';

const UI_COPY = {
  brandTitle: '赵县 · 赵州安济桥',
  brandSub: '隋开皇至大业 595–605 匠师李春营建 · 单孔坦弧敞肩石拱桥与洨河古渡三维展',
  zenEnter: '纯净视角',
  zenExit: '恢复展厅界面',
  landingEyebrow: '隋开皇至大业 595–605 · 匠师李春营造 · 世界现存最早敞肩石拱桥',
  landingTitle: '赵州安济桥：初月出云跨洨水，长虹饮涧千四百年',
  landingSubtitle:
    '横跨河北赵县洨河古驿咽喉，完整三维重现净跨 37.02 米单孔坦弧主拱、二十八道独立并列纵联收分石券、世界首创敞肩双伏四座泄洪小拱、锻铁银锭腰铁与千年车辙青石桥面；两岸相映四十二块蛟龙浮雕石栏、南岸八角御碑亭与唐代张嘉贞《安济桥铭》巨碑、北岸「天下第一桥」石牌坊、李春纪念祠院与垂柳古渡画卷。',
  landingExplore: '开始导览',
  landingToPrev: '杭州雷峰塔展厅',
  hidePlacard: '收起',
  expandPlacard: '展开',
  vantagesHeading: '赵州安济桥三维焦点视角',
  moodLabels: { day: '晴日', dusk: '晚照', night: '映月', dawn: '晓雾' },
  moodTitle: '切换燕赵洨河四时天光意境（晴日洨河 / 洨水晚照 / 长虹映月 / 晓雾古渡）',
  resetView: '全景',
  resetViewTitle: '返回赵州安济桥、南北岸祠院与洨河古渡全景视角',
  dockHide: '收起控制栏',
  dockShow: '展开控制栏',
  prevAria: '上一营造阶段',
  nextAria: '下一营造阶段',
  playAria: '自动播放营造导览',
  pauseAria: '暂停自动导览',
};

function detectSoftwareWebGL(renderer) {
  try {
    const gl = renderer.getContext();
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const str = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(str);
  } catch {
    return false;
  }
}

function initZhaozhouBridgeExhibition() {
  const canvas = document.getElementById('world-canvas');
  const uiRoot = document.getElementById('museum-ui-root');
  const bootVeil = document.getElementById('boot-veil');
  if (!canvas || !uiRoot) return;

  // =========================================================================
  // 1. WebGL Renderer, Scene, Camera & OrbitControls
  // =========================================================================
  const isSoftwareProbe = (() => {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(probe.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER) || '');
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  })();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareProbe,
    powerPreference: 'high-performance',
    alpha: false,
  });
  const isSoftwareGl = isSoftwareProbe || detectSoftwareWebGL(renderer);
  const maxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.00;
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (renderer.shadowMap.enabled) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    ZHAOZHOU_HERO_CAMERA.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    1.0,
    1500
  );
  camera.position.set(...ZHAOZHOU_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...ZHAOZHOU_HERO_CAMERA.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.78;
  controls.minDistance = 5.5;
  controls.maxDistance = 210;
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI * 0.488;
  controls.update();

  // =========================================================================
  // 2. Materials, Zhaozhou Bridge 3D Scene & 4-Mood Atmosphere (Default: Clear Day)
  // =========================================================================
  const matBank = createZhaozhouMaterials(THREE, renderer);
  const atmosphere = createZhaozhouAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });
  const bridgeModel = new ZhaozhouBridgeController({
    THREE,
    scene,
    materials: matBank.materials,
    textures: matBank.textures,
  });

  if (!isSoftwareGl && typeof renderer.compile === 'function') {
    renderer.compile(scene, camera);
  }

  // =========================================================================
  // 3. Exhibition State
  // =========================================================================
  let landingMode = new URLSearchParams(window.location.search).get('skipIntro') !== '1';
  let activeStopIdx = ZHAOZHOU_STOPS.length - 1;
  let activeVantageId = 'panorama';
  let isPlaying = false;
  let playTimer = 0;
  let zenMode = false;
  let placardCollapsed = false;
  let dockCollapsed = false;

  let currentStep = 10.0;
  let targetStep = 10.0;
  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...ZHAOZHOU_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...ZHAOZHOU_HERO_CAMERA.target);
  let targetCamFov = ZHAOZHOU_HERO_CAMERA.fov;
  let landingOrbitPhase = 0;

  // =========================================================================
  // 4. Build Exhibition UI DOM (Shared Museum Design System)
  // =========================================================================
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.setAttribute('aria-label', '河北赵县赵州安济桥古石拱桥与洨河古渡导览入口');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="zz-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="zz-landing-title"></h1>
    <p class="m2-landing-subtitle" id="zz-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="zz-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./leifeng-pagoda.html" class="fc-landing-secondary-link" id="zz-landing-prev-link"></a>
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
      <div class="m2-placard-meta" id="zz-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="zz-placard-collapse-btn" aria-expanded="true"></button>
    </div>
    <h2 class="m2-placard-headline" id="zz-placard-headline"></h2>
    <div class="m2-placard-body" id="zz-placard-body">
      <p class="m2-placard-narrative" id="zz-placard-narrative"></p>
      <div class="m2-placard-elevation" id="zz-placard-elevation"></div>
      <div class="m2-hero-presets" id="zz-vantages-wrap" hidden>
        <div class="m2-placard-section-label" id="zz-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="zz-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="zz-vantage-caption"></p>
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
  barEl.setAttribute('aria-label', '河北赵县赵州安济桥古建营造导览控制栏');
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
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${ZHAOZHOU_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="zz-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="zz-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="zz-mood-label"></span>
      </button>
      <button type="button" id="zz-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="zz-reset-label"></span>
      </button>
    </div>
  `;
  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector('#zz-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, ZHAOZHOU_STOPS.length - 1);

  ZHAOZHOU_STOPS.forEach((_st, idx) => {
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
    const s = ZHAOZHOU_STOPS[idx];
    if (!s) return;
    tooltipEyebrow.textContent = s.dateZh;
    tooltipTitle.textContent = s.headlineZh;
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
    targetCamFov = camSpec.fov || ZHAOZHOU_HERO_CAMERA.fov;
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
      bridgeModel.setStep(10.0);
      flyToCamera(ZHAOZHOU_HERO_CAMERA, { immediate: true });
    }
  }

  function applyStop(index, { immediate = false, fromUser = false } = {}) {
    const clamped = Math.max(0, Math.min(ZHAOZHOU_STOPS.length - 1, index));
    activeStopIdx = clamped;
    if (landingMode) {
      setLandingMode(false);
    }
    const stop = ZHAOZHOU_STOPS[clamped];
    targetStep = stop.step;
    if (immediate || targetStep < currentStep) {
      currentStep = targetStep;
      bridgeModel.setStep(currentStep);
    }
    if (clamped === ZHAOZHOU_STOPS.length - 1) {
      activeVantageId = 'panorama';
    }
    flyToCamera(stop.camera, { immediate });
    if (fromUser && isPlaying) {
      playTimer = 0;
    }
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = ZHAOZHOU_VANTAGES.find((item) => item.id === vantageId);
    if (!v) return;
    if (landingMode) setLandingMode(false);
    activeVantageId = v.id;
    setPlaying(false);
    if (activeStopIdx !== ZHAOZHOU_STOPS.length - 1) {
      activeStopIdx = ZHAOZHOU_STOPS.length - 1;
      targetStep = 10.0;
    }
    flyToCamera(v, { immediate: false });
    syncAllUI();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= ZHAOZHOU_STOPS.length - 1) {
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
      currentStep = ZHAOZHOU_STOPS[0].step;
      bridgeModel.setStep(currentStep);
      applyStop(0, { immediate: false });
    } else {
      applyStop(ZHAOZHOU_STOPS.length - 1, { immediate: false });
    }
  }

  function setZenMode(active) {
    zenMode = Boolean(active);
    document.body.classList.toggle('zen-mode', zenMode);
  }

  // =========================================================================
  // 6. UI Synchronization
  // =========================================================================
  const brandTitleEl = document.getElementById('zz-brand-title');
  const brandSubEl = document.getElementById('zz-brand-sub');
  const zenBtn = document.getElementById('zz-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('zz-landing-eyebrow');
  const landingTitle = document.getElementById('zz-landing-title');
  const landingSubtitle = document.getElementById('zz-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('zz-landing-explore-label');
  const landingPrevLink = document.getElementById('zz-landing-prev-link');

  const placardDate = document.getElementById('zz-placard-date');
  const placardCollapseBtn = document.getElementById('zz-placard-collapse-btn');
  const placardHeadline = document.getElementById('zz-placard-headline');
  const placardNarrative = document.getElementById('zz-placard-narrative');
  const placardElevation = document.getElementById('zz-placard-elevation');
  const vantagesWrap = document.getElementById('zz-vantages-wrap');
  const vantagesHeading = document.getElementById('zz-vantages-heading');
  const vantagesGrid = document.getElementById('zz-vantages-grid');
  const vantageCaption = document.getElementById('zz-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('zz-btn-mood');
  const moodLabel = document.getElementById('zz-mood-label');
  const resetBtn = document.getElementById('zz-btn-reset');
  const resetLabel = document.getElementById('zz-reset-label');

  function syncAllUI() {
    const stop = ZHAOZHOU_STOPS[activeStopIdx];
    const mood = atmosphere.getMood();

    document.documentElement.lang = 'zh-CN';
    if (brandTitleEl) brandTitleEl.textContent = UI_COPY.brandTitle;
    if (brandSubEl) brandSubEl.textContent = UI_COPY.brandSub;
    if (zenBtn) {
      zenBtn.title = UI_COPY.zenEnter;
      zenBtn.setAttribute('aria-label', UI_COPY.zenEnter);
    }
    if (zenExitBtn) {
      zenExitBtn.title = UI_COPY.zenExit;
      zenExitBtn.setAttribute('aria-label', UI_COPY.zenExit);
    }

    landingEyebrow.textContent = UI_COPY.landingEyebrow;
    landingTitle.textContent = UI_COPY.landingTitle;
    landingSubtitle.textContent = UI_COPY.landingSubtitle;
    landingExploreLabel.textContent = UI_COPY.landingExplore;
    landingPrevLink.textContent = UI_COPY.landingToPrev;

    const isCompleteStop = activeStopIdx === ZHAOZHOU_STOPS.length - 1;
    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardCollapseBtn.textContent = placardCollapsed
      ? `${UI_COPY.expandPlacard} +`
      : `${UI_COPY.hidePlacard} −`;
    placardCollapseBtn.setAttribute('aria-expanded', String(!placardCollapsed));

    placardDate.textContent = stop.dateZh;
    placardHeadline.textContent = stop.headlineZh;
    placardNarrative.textContent = stop.narrativeZh;
    placardElevation.textContent = stop.elevationZh;

    vantagesWrap.hidden = !isCompleteStop;
    vantagesHeading.textContent = UI_COPY.vantagesHeading;
    if (isCompleteStop) {
      vantagesGrid.innerHTML = '';
      for (const [vIdx, v] of ZHAOZHOU_VANTAGES.entries()) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm2-hero-preset-btn';
        btn.classList.toggle('is-active', v.id === activeVantageId);
        const numStr = vIdx + 1 < 10 ? `0${vIdx + 1}` : `${vIdx + 1}`;
        btn.innerHTML = `<span>${v.labelZh}</span><span class="m2-hero-preset-num">${numStr}</span>`;
        btn.addEventListener('click', () => selectVantage(v.id));
        vantagesGrid.appendChild(btn);
      }
      const activeV = ZHAOZHOU_VANTAGES.find((v) => v.id === activeVantageId) || ZHAOZHOU_VANTAGES[0];
      vantageCaption.textContent = activeV.captionZh;
    }

    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed ? `▲ ${UI_COPY.dockShow}` : `▼ ${UI_COPY.dockHide}`;

    dateReadout.textContent = stop.dateZh;
    prevBtn.disabled = activeStopIdx <= 0;
    nextBtn.disabled = activeStopIdx >= ZHAOZHOU_STOPS.length - 1;
    prevBtn.setAttribute('aria-label', UI_COPY.prevAria);
    nextBtn.setAttribute('aria-label', UI_COPY.nextAria);
    playBtn.setAttribute('aria-label', isPlaying ? UI_COPY.pauseAria : UI_COPY.playAria);
    playBtn.setAttribute('aria-pressed', String(isPlaying));
    playBtn.classList.toggle('is-playing', isPlaying);
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);

    moodLabel.textContent = UI_COPY.moodLabels[mood] || UI_COPY.moodLabels.day;
    moodBtn.title = UI_COPY.moodTitle;
    resetLabel.textContent = UI_COPY.resetView;
    resetBtn.title = UI_COPY.resetViewTitle;

    const pct = (activeStopIdx / maxIdx) * 100;
    railFill.style.width = `${pct}%`;
    railWrap.setAttribute('aria-valuenow', String(activeStopIdx + 1));

    detentBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeStopIdx);
      btn.classList.toggle('is-passed', i < activeStopIdx);
      const st = ZHAOZHOU_STOPS[i];
      btn.setAttribute('aria-label', `${st.dateZh} · ${st.headlineZh}`);
    });
  }

  // =========================================================================
  // 7. Interactive Controls & Keyboard Shortcuts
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
    selectVantage('panorama');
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
  bridgeModel.setStep(10.0);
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

    bridgeModel.update(dt);

    const stepDiff = targetStep - currentStep;
    if (Math.abs(stepDiff) > 0.003) {
      const alpha = 1 - Math.exp(-5.2 * dt);
      currentStep += stepDiff * alpha;
      bridgeModel.setStep(currentStep);
    } else if (currentStep !== targetStep) {
      currentStep = targetStep;
      bridgeModel.setStep(currentStep);
    }

    if (isPlaying && !landingMode) {
      playTimer += dt;
      if (playTimer >= 5.2) {
        playTimer = 0;
        if (activeStopIdx < ZHAOZHOU_STOPS.length - 1) {
          applyStop(activeStopIdx + 1, { fromUser: false });
        } else {
          setPlaying(false);
        }
      }
    }

    if (landingMode && !isSoftwareGl) {
      landingOrbitPhase += dt * 0.048;
      const swayZ = Math.sin(landingOrbitPhase) * 8.5;
      const swayY = Math.sin(landingOrbitPhase * 0.72) * 1.4;
      camera.position.set(
        ZHAOZHOU_HERO_CAMERA.position[0],
        ZHAOZHOU_HERO_CAMERA.position[1] + swayY,
        ZHAOZHOU_HERO_CAMERA.position[2] + swayZ
      );
      controls.target.set(...ZHAOZHOU_HERO_CAMERA.target);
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
        camera.position.distanceTo(targetCamPos) < 0.22 &&
        controls.target.distanceTo(targetCamLook) < 0.22
      ) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetCamLook);
        camera.fov = targetCamFov;
        camera.updateProjectionMatrix();
        cameraFlightActive = false;
      }
    }

    controls.update();
    const surfaceY = Math.max(WATER_Y, zhaozhouHeightAt(camera.position.x, camera.position.z));
    if (camera.position.y < surfaceY + 1.35) {
      camera.position.y = surfaceY + 1.35;
    }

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

initZhaozhouBridgeExhibition();
