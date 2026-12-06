/**
 * Inner Mongolia Baotou Wudangzhao Monastery (`内蒙古包头 · 五当召 / 广觉寺 · 漠南流派`)
 * Pure-Chinese Interactive 3D Museum Exhibition Runtime (`app.js`)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createWudangMaterials } from './materials.js';
import { WudangzhaoController } from './wudang_model.js';
import { createWudangAtmosphere } from './atmosphere.js';
import { wudangHeightAt } from './wudang_builders.js';
import {
  WUDANG_HERO_CAMERA,
  WUDANG_VANTAGES,
  WUDANG_STOPS,
} from './story_data.js';

const UI_COPY = {
  brandTitle: '包头 · 五当召（广觉寺）',
  brandSub: '清康熙至乾隆 1749–1756 / 内蒙古大青山吉忽伦图山谷 · 漠南纯藏式召庙营造三维展',
  zenEnter: '纯净视角',
  zenExit: '恢复展厅界面',
  landingEyebrow: '清乾隆十四年 1749 建洞阔尔独宫 · 全国重点文物保护单位 · 漠南草原流派',
  landingTitle: '内蒙古五当召：雪壁叠阴山，东藏广觉寺',
  landingSubtitle:
    '内蒙古现存最大、保存最完整的纯藏式平顶山地召庙建筑群，被誉为「草原上的布达拉宫」。三维全景重现大青山吉忽伦图马蹄形山谷与五当沟石木溪桥、依山层叠的花岗岩毛石驳岸与盘山石阶、全召核心明黄外墙洞阔尔独宫与乾隆御赐满汉蒙藏四体文「广觉寺」匾额、三层千僧总堂苏古沁独宫、却依林显宗辩经坪、全召唯一面东阿会独宫、当圪希德与日木伦独宫、北巅苏波尔盖舍利白塔圣陵、环山白墙僧舍、转动转经廊及东岭蒙古敖包经幡阵。',
  landingExplore: '开始导览',
  landingToPrev: '西宁塔尔寺展厅',
  hidePlacard: '收起',
  expandPlacard: '展开',
  vantagesHeading: '五当召三维焦点视角',
  moodLabels: { day: '晴昼', dusk: '落霞', night: '夜灯', dawn: '晨曦' },
  moodTitle: '切换阴山高原四时天光（晴昼 / 落霞 / 夜灯 / 晨曦）',
  resetView: '全景',
  resetViewTitle: '返回内蒙古包头五当召与吉忽伦图山谷全景视角',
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

function initWudangExhibition() {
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
  renderer.toneMappingExposure = 1.02;
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (renderer.shadowMap.enabled) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  let contextLost = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
  });

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    WUDANG_HERO_CAMERA.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.5,
    3200
  );
  camera.position.set(...WUDANG_HERO_CAMERA.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...WUDANG_HERO_CAMERA.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.78;
  controls.minDistance = 8.0;
  controls.maxDistance = 220;
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI * 0.488;
  controls.update();

  // =========================================================================
  // 2. Materials, Wudangzhao Monastery 3D Scene & 4-Mood Plateau Atmosphere
  // =========================================================================
  const matBank = createWudangMaterials(THREE, renderer);
  const atmosphere = createWudangAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });
  const monumentModel = new WudangzhaoController({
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
  let activeStopIdx = WUDANG_STOPS.length - 1;
  let activeVantageId = 'panorama';
  let isPlaying = false;
  let playTimer = 0;
  let zenMode = false;
  let placardCollapsed = false;
  let dockCollapsed = false;

  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...WUDANG_HERO_CAMERA.position);
  const targetCamLook = new THREE.Vector3(...WUDANG_HERO_CAMERA.target);
  let targetCamFov = WUDANG_HERO_CAMERA.fov;
  let landingOrbitPhase = 0;

  // =========================================================================
  // 4. Build Exhibition UI DOM (Shared Museum Design System)
  // =========================================================================
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.setAttribute('aria-label', '内蒙古包头五当召广觉寺导览入口');
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="wd-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="wd-landing-title"></h1>
    <p class="m2-landing-subtitle" id="wd-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="wd-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="./taer-monastery.html" class="fc-landing-secondary-link" id="wd-landing-prev-link"></a>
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
      <div class="m2-placard-meta" id="wd-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="wd-placard-collapse-btn" aria-expanded="true"></button>
    </div>
    <h2 class="m2-placard-headline" id="wd-placard-headline"></h2>
    <div class="m2-placard-body" id="wd-placard-body">
      <p class="m2-placard-narrative" id="wd-placard-narrative"></p>
      <div class="m2-placard-elevation" id="wd-placard-elevation"></div>
      <div class="m2-hero-presets" id="wd-vantages-wrap" hidden>
        <div class="m2-placard-section-label" id="wd-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="wd-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="wd-vantage-caption"></p>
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
  barEl.setAttribute('aria-label', '五当召营造导览控制栏');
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
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${WUDANG_STOPS.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="wd-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="wd-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="wd-mood-label"></span>
      </button>
      <button type="button" id="wd-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="wd-reset-label"></span>
      </button>
    </div>
  `;
  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector('#wd-detents-layer');
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, WUDANG_STOPS.length - 1);

  WUDANG_STOPS.forEach((_st, idx) => {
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
    const s = WUDANG_STOPS[idx];
    if (!s) return;
    tooltipEyebrow.textContent = s.eyebrow;
    tooltipTitle.textContent = s.title;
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
    targetCamFov = camSpec.fov || WUDANG_HERO_CAMERA.fov;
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
      monumentModel.setStep(WUDANG_STOPS.length);
      flyToCamera(WUDANG_HERO_CAMERA, { immediate: true });
    }
  }

  function applyStop(index, { immediate = false, fromUser = false } = {}) {
    const clamped = Math.max(0, Math.min(WUDANG_STOPS.length - 1, index));
    activeStopIdx = clamped;
    if (landingMode) {
      setLandingMode(false);
    }
    const stop = WUDANG_STOPS[clamped];
    monumentModel.setStep(stop.index);

    if (clamped === WUDANG_STOPS.length - 1) {
      activeVantageId = 'panorama';
    }
    flyToCamera(stop.camera, { immediate });
    if (fromUser && isPlaying) {
      playTimer = 0;
    }
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = WUDANG_VANTAGES.find((item) => item.id === vantageId);
    if (!v) return;
    if (landingMode) setLandingMode(false);
    activeVantageId = v.id;
    setPlaying(false);
    if (activeStopIdx !== WUDANG_STOPS.length - 1) {
      activeStopIdx = WUDANG_STOPS.length - 1;
      monumentModel.setStep(WUDANG_STOPS.length);
    }
    flyToCamera(v, { immediate: false });
    syncAllUI();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= WUDANG_STOPS.length - 1) {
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
      monumentModel.setStep(WUDANG_STOPS[0].index);
      applyStop(0, { immediate: false });
    } else {
      applyStop(WUDANG_STOPS.length - 1, { immediate: false });
    }
  }

  function setZenMode(active) {
    zenMode = Boolean(active);
    document.body.classList.toggle('zen-mode', zenMode);
  }

  // =========================================================================
  // 6. UI Synchronization
  // =========================================================================
  const brandTitleEl = document.getElementById('wd-brand-title');
  const brandSubEl = document.getElementById('wd-brand-sub');
  const zenBtn = document.getElementById('wd-btn-zen');
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById('wd-landing-eyebrow');
  const landingTitle = document.getElementById('wd-landing-title');
  const landingSubtitle = document.getElementById('wd-landing-subtitle');
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById('wd-landing-explore-label');
  const landingPrevLink = document.getElementById('wd-landing-prev-link');

  const placardDate = document.getElementById('wd-placard-date');
  const placardCollapseBtn = document.getElementById('wd-placard-collapse-btn');
  const placardHeadline = document.getElementById('wd-placard-headline');
  const placardNarrative = document.getElementById('wd-placard-narrative');
  const placardElevation = document.getElementById('wd-placard-elevation');
  const vantagesWrap = document.getElementById('wd-vantages-wrap');
  const vantagesHeading = document.getElementById('wd-vantages-heading');
  const vantagesGrid = document.getElementById('wd-vantages-grid');
  const vantageCaption = document.getElementById('wd-vantage-caption');

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById('wd-btn-mood');
  const moodLabel = document.getElementById('wd-mood-label');
  const resetBtn = document.getElementById('wd-btn-reset');
  const resetLabel = document.getElementById('wd-reset-label');

  function syncAllUI() {
    const stop = WUDANG_STOPS[activeStopIdx];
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

    const isCompleteStop = activeStopIdx === WUDANG_STOPS.length - 1;
    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardCollapseBtn.textContent = placardCollapsed
      ? `${UI_COPY.expandPlacard} +`
      : `${UI_COPY.hidePlacard} −`;
    placardCollapseBtn.setAttribute('aria-expanded', String(!placardCollapsed));

    placardDate.textContent = stop.eyebrow;
    placardHeadline.textContent = stop.title;
    placardNarrative.textContent = stop.summary;
    placardElevation.textContent = stop.era;

    vantagesWrap.hidden = !isCompleteStop;
    vantagesHeading.textContent = UI_COPY.vantagesHeading;
    if (isCompleteStop) {
      vantagesGrid.innerHTML = '';
      for (const [vIdx, v] of WUDANG_VANTAGES.entries()) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm2-hero-preset-btn';
        btn.classList.toggle('is-active', v.id === activeVantageId);
        const numStr = vIdx + 1 < 10 ? `0${vIdx + 1}` : `${vIdx + 1}`;
        btn.innerHTML = `<span>${v.label}</span><span class="m2-hero-preset-num">${numStr}</span>`;
        btn.addEventListener('click', () => selectVantage(v.id));
        vantagesGrid.appendChild(btn);
      }
      const activeV = WUDANG_VANTAGES.find((v) => v.id === activeVantageId) || WUDANG_VANTAGES[0];
      vantageCaption.textContent = activeV.caption;
    }

    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed ? `▲ ${UI_COPY.dockShow}` : `▼ ${UI_COPY.dockHide}`;

    dateReadout.textContent = `${stop.index}/${WUDANG_STOPS.length} · ${stop.title}`;
    prevBtn.disabled = activeStopIdx <= 0;
    nextBtn.disabled = activeStopIdx >= WUDANG_STOPS.length - 1;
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
      const st = WUDANG_STOPS[i];
      btn.setAttribute('aria-label', `${st.eyebrow} · ${st.title}`);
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
  monumentModel.setStep(WUDANG_STOPS.length);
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

    atmosphere.update(dt);
    monumentModel.update(dt);

    if (isPlaying && !landingMode) {
      playTimer += dt;
      if (playTimer >= 5.6) {
        playTimer = 0;
        if (activeStopIdx < WUDANG_STOPS.length - 1) {
          applyStop(activeStopIdx + 1, { fromUser: false });
        } else {
          setPlaying(false);
        }
      }
    }

    if (landingMode && !isSoftwareGl) {
      landingOrbitPhase += dt * 0.042;
      const swayX = Math.sin(landingOrbitPhase) * 8.4;
      const swayY = Math.sin(landingOrbitPhase * 0.65) * 1.6;
      camera.position.set(
        WUDANG_HERO_CAMERA.position[0] + swayX,
        WUDANG_HERO_CAMERA.position[1] + swayY,
        WUDANG_HERO_CAMERA.position[2]
      );
      controls.target.set(...WUDANG_HERO_CAMERA.target);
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
    const surfaceY = wudangHeightAt(camera.position.x, camera.position.z);
    if (camera.position.y < surfaceY + 1.8) {
      camera.position.y = surfaceY + 1.8;
    }

    if (!contextLost) {
      renderer.render(scene, camera);
    }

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

initWudangExhibition();
