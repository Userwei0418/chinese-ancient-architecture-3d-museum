/**
 * Fujian Tulou — Yongding Chengqilou & Shizelou Cluster (福建土楼 · 永定承启楼与方圆聚落)
 * Pure-Chinese Interactive 3D Museum Exhibition Runtime
 *
 * Features:
 *   - 360° OrbitControls exploring the 4 concentric rings of Chengqilou (`承启楼`),
 *     central Swallowtail Ancestral Hall (`世泽堂`), Sun & Moon Twin Wells (`日月双井`),
 *     companion Square Tulou (`世泽方楼`), Stone Arch Bridge, and rotating Bamboo Waterwheel
 *   - Software-WebGL guarded continuous render loop (`afterDraw`)
 *   - Unified Collapsible Bottom Exhibition Dock (zero central viewport occlusion)
 *   - 8 chronological construction stages & 8 curated architectural vantages
 *   - 3 Minxi Lighting Moods: 闽西晴翠 (`day`) / 炊烟暮色 (`dusk`) / 万家红灯 (`night`)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createFujianTulouMaterials } from './materials.js';
import { FujianTulouController } from './tulou_model.js';
import { createFujianTulouAtmosphere } from './atmosphere.js';
import { tulouHeightAt } from './tulou_builders.js';
import {
  TULOU_HERO_CAMERA,
  TULOU_VANTAGES,
  TULOU_STOPS,
} from './story_data.js';

const UI_COPY = {
  brandTitle: '福建土楼 · 永定承启楼',
  brandSub: '清康熙 1709 客家圆寨土楼王三维展',
  zenEnter: '纯净视角',
  zenExit: '恢复展厅界面',
  landingEyebrow: '清康熙四十八年 1709 · 福建龙岩永定 · 世界文化遗产',
  landingTitle: '福建土楼：承启楼四环圆寨与方圆聚落',
  landingSubtitle:
    '“高四层，楼四圈，上上下下四百间；圆中圆，圈套圈，历经沧桑三百年。”三维交互重现永定“土楼王”承启楼三合土夯墙、四层走马通廊、燕尾脊世泽堂祖堂、方形世泽楼与金丰溪竹木水车。',
  landingExplore: '开始导览',
  landingToPrev: '万里长城展厅',
  hidePlacard: '收起',
  expandPlacard: '展开',
  vantagesHeading: '建筑三维焦点视角',
  moodLabels: { dawn: '山岚', day: '晴翠', dusk: '暮色', night: '红灯' },
  moodTitle: '切换闽西四时天光意境（茶山晨岚 / 闽西晴翠 / 炊烟暮色 / 万家红灯）',
  resetView: '全景',
  resetViewTitle: '返回永定承启楼与方圆土楼聚落全景视角',
  dockHide: '收起控制栏',
  dockShow: '展开控制栏',
  prevAria: '上一营建阶段',
  nextAria: '下一营建阶段',
  playAria: '自动播放营建导览',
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

function initFujianTulouExhibition() {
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
  renderer.toneMappingExposure = 1.05;
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (renderer.shadowMap.enabled) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    TULOU_HERO_CAMERA.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.6,
    3200
  );
  camera.position.set(...TULOU_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...TULOU_HERO_CAMERA.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.78;
  controls.minDistance = 7;
  controls.maxDistance = 240;
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.update();

  // =========================================================================
  // 2. Materials, Fujian Tulou Scene & 3-Mood Minxi Atmosphere
  // =========================================================================
  const matBank = createFujianTulouMaterials(THREE, renderer);
  const atmosphere = createFujianTulouAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });
  const tulou = new FujianTulouController({
    THREE,
    scene,
    materials: matBank.materials,
  });

  // =========================================================================
  // 3. Exhibition State
  // =========================================================================
  let landingMode = new URLSearchParams(window.location.search).get('skipIntro') !== '1';
  let activeStopIdx = TULOU_STOPS.length - 1;
  let activeVantageId = 'panorama';
  let isPlaying = false;
  let playTimer = 0;
  let zenMode = false;
  let placardCollapsed = false;
  let dockCollapsed = false;

  let currentStep = 10.0;
  let targetStep = 10.0;
  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...TULOU_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...TULOU_HERO_CAMERA.target);
  let targetCamFov = TULOU_HERO_CAMERA.fov;
  let landingOrbitPhase = 0;

  // =========================================================================
  // 4. Build Exhibition UI DOM (Shared Museum Design System)
  // =========================================================================
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.setAttribute('aria-label', '福建土楼导览入口');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="tl-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="tl-landing-title"></h1>
    <p class="m2-landing-subtitle" id="tl-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="tl-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./great-wall.html" class="fc-landing-secondary-link" id="tl-landing-prev-link"></a>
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
      <div class="m2-placard-meta" id="tl-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="tl-placard-collapse-btn" aria-expanded="true"></button>
    </div>
    <h2 class="m2-placard-headline" id="tl-placard-headline"></h2>
    <div class="m2-placard-body" id="tl-placard-body">
      <p class="m2-placard-narrative" id="tl-placard-narrative"></p>
      <div class="m2-placard-elevation" id="tl-placard-elevation"></div>
      <div class="m2-hero-presets" id="tl-vantages-wrap" hidden>
        <div class="m2-placard-section-label" id="tl-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="tl-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="tl-vantage-caption"></p>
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
  barEl.setAttribute('aria-label', '福建土楼营建导览控制栏');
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
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${TULOU_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="tl-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="tl-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="tl-mood-label"></span>
      </button>
      <button type="button" id="tl-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="tl-reset-label"></span>
      </button>
    </div>
  `;
  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector('#tl-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, TULOU_STOPS.length - 1);

  TULOU_STOPS.forEach((st, idx) => {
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
    const s = TULOU_STOPS[idx];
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
    targetCamFov = camSpec.fov || TULOU_HERO_CAMERA.fov;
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
      tulou.setStep(10.0);
      flyToCamera(TULOU_HERO_CAMERA, { immediate: true });
    }
  }

  function applyStop(index, { immediate = false, fromUser = false } = {}) {
    const clamped = Math.max(0, Math.min(TULOU_STOPS.length - 1, index));
    activeStopIdx = clamped;
    if (landingMode) {
      setLandingMode(false);
    }
    const stop = TULOU_STOPS[clamped];
    targetStep = stop.step;
    if (immediate) {
      currentStep = targetStep;
      tulou.setStep(currentStep);
    }
    if (clamped === TULOU_STOPS.length - 1) {
      activeVantageId = 'panorama';
    }
    flyToCamera(stop.camera, { immediate });
    if (fromUser && isPlaying) {
      playTimer = 0;
    }
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = TULOU_VANTAGES.find((item) => item.id === vantageId);
    if (!v) return;
    if (landingMode) setLandingMode(false);
    activeVantageId = v.id;
    setPlaying(false);
    if (activeStopIdx !== TULOU_STOPS.length - 1) {
      activeStopIdx = TULOU_STOPS.length - 1;
      targetStep = 10.0;
    }
    flyToCamera(v, { immediate: false });
    syncAllUI();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= TULOU_STOPS.length - 1) {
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
      applyStop(TULOU_STOPS.length - 1, { immediate: false });
    }
  }

  function setZenMode(active) {
    zenMode = Boolean(active);
    document.body.classList.toggle('zen-mode', zenMode);
  }

  // =========================================================================
  // 6. UI Synchronization
  // =========================================================================
  const brandTitleEl = document.getElementById('tl-brand-title');
  const brandSubEl = document.getElementById('tl-brand-sub');
  const zenBtn = document.getElementById('tl-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('tl-landing-eyebrow');
  const landingTitle = document.getElementById('tl-landing-title');
  const landingSubtitle = document.getElementById('tl-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('tl-landing-explore-label');
  const landingPrevLink = document.getElementById('tl-landing-prev-link');

  const placardDate = document.getElementById('tl-placard-date');
  const placardCollapseBtn = document.getElementById('tl-placard-collapse-btn');
  const placardHeadline = document.getElementById('tl-placard-headline');
  const placardNarrative = document.getElementById('tl-placard-narrative');
  const placardElevation = document.getElementById('tl-placard-elevation');
  const vantagesWrap = document.getElementById('tl-vantages-wrap');
  const vantagesHeading = document.getElementById('tl-vantages-heading');
  const vantagesGrid = document.getElementById('tl-vantages-grid');
  const vantageCaption = document.getElementById('tl-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('tl-btn-mood');
  const moodLabel = document.getElementById('tl-mood-label');
  const resetBtn = document.getElementById('tl-btn-reset');
  const resetLabel = document.getElementById('tl-reset-label');

  function syncAllUI() {
    const stop = TULOU_STOPS[activeStopIdx];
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

    const isCompleteStop = activeStopIdx === TULOU_STOPS.length - 1;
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
      for (const [vIdx, v] of TULOU_VANTAGES.entries()) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm2-hero-preset-btn';
        btn.classList.toggle('is-active', v.id === activeVantageId);
        const numStr = vIdx + 1 < 10 ? `0${vIdx + 1}` : `${vIdx + 1}`;
        btn.innerHTML = `<span>${v.labelZh}</span><span class="m2-hero-preset-num">${numStr}</span>`;
        btn.addEventListener('click', () => selectVantage(v.id));
        vantagesGrid.appendChild(btn);
      }
      const activeV = TULOU_VANTAGES.find((v) => v.id === activeVantageId) || TULOU_VANTAGES[0];
      vantageCaption.textContent = activeV.captionZh;
    }

    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed ? `▲ ${UI_COPY.dockShow}` : `▼ ${UI_COPY.dockHide}`;

    dateReadout.textContent = stop.dateZh;
    prevBtn.disabled = activeStopIdx <= 0;
    nextBtn.disabled = activeStopIdx >= TULOU_STOPS.length - 1;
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
      const st = TULOU_STOPS[i];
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
  tulou.setStep(10.0);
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

    tulou.update(dt);

    const stepDiff = targetStep - currentStep;
    if (Math.abs(stepDiff) > 0.003) {
      const alpha = 1 - Math.exp(-5.2 * dt);
      currentStep += stepDiff * alpha;
      tulou.setStep(currentStep);
    } else if (currentStep !== targetStep) {
      currentStep = targetStep;
      tulou.setStep(currentStep);
    }

    if (isPlaying && !landingMode) {
      playTimer += dt;
      if (playTimer >= 5.2) {
        playTimer = 0;
        if (activeStopIdx < TULOU_STOPS.length - 1) {
          applyStop(activeStopIdx + 1, { fromUser: false });
        } else {
          setPlaying(false);
        }
      }
    }

    if (landingMode && !isSoftwareGl) {
      landingOrbitPhase += dt * 0.055;
      const swayX = Math.sin(landingOrbitPhase) * 14;
      const swayY = Math.sin(landingOrbitPhase * 0.7) * 3.2;
      camera.position.set(
        TULOU_HERO_CAMERA.position[0] + swayX,
        TULOU_HERO_CAMERA.position[1] + swayY,
        TULOU_HERO_CAMERA.position[2]
      );
      controls.target.set(...TULOU_HERO_CAMERA.target);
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
    const minGroundY = tulouHeightAt(camera.position.x, camera.position.z) + 1.8;
    if (camera.position.y < minGroundY) camera.position.y = minGroundY;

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

initFujianTulouExhibition();
