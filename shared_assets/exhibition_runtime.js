/**
 * Chinese Ancient Architecture 3D Museum — Shared Exhibition Runtime (`公共三维数字展馆运行时`)
 *
 * Extracts the common WebGL, camera choreography, chronological walkthrough, curatorial placard,
 * collapsible bottom dock, keyboard shortcut, DPR-aware resize, software-WebGL pacing (`afterDraw`),
 * and clean disposal lifecycle shared across the museum's 3D architectural exhibition halls.
 *
 * Usage in new or refactored halls (`<hall>/app.js`):
 *   createExhibitionRuntime({
 *     THREE,
 *     OrbitControls,
 *     prefix: 'dl',
 *     heroCamera: DULE_HERO_CAMERA,
 *     vantages: DULE_VANTAGES,
 *     stops: DULE_STOPS,
 *     uiCopy: UI_COPY,
 *     prevHallHref: './zhaozhou-bridge.html',
 *     createMaterials: (THREE, renderer) => createDuleMaterials(THREE, renderer),
 *     createAtmosphere: ({ THREE, scene, renderer, materials, isSoftwareGl }) => ...,
 *     createModel: ({ THREE, scene, materials, textures }) => new DuleTempleController(...),
 *     heightAt: duleHeightAt,
 *     minClearance: 1.4,
 *   });
 */

export function detectSoftwareWebGL(renderer = null) {
  try {
    if (renderer && typeof renderer.getContext === 'function') {
      const gl = renderer.getContext();
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const str = ext
        ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
        : String(gl.getParameter(gl.RENDERER) || '');
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(str);
    }
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createAfterDrawPacer(renderer, onScheduleId = null) {
  return function afterDraw(cb) {
    try {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            const id = window.setTimeout(poll, 6);
            if (onScheduleId) onScheduleId(id);
          } else {
            if (sync) gl.deleteSync(sync);
            const id = window.setTimeout(cb, 80);
            if (onScheduleId) onScheduleId(id);
          }
        };
        const id = window.setTimeout(poll, 6);
        if (onScheduleId) onScheduleId(id);
        return;
      }
    } catch {
      // Ignore sync fence fallback errors
    }
    const id = window.setTimeout(cb, 80);
    if (onScheduleId) onScheduleId(id);
  };
}

export function clampCameraAboveTerrain(camera, heightAt, waterY = -Infinity, clearance = 1.35) {
  if (typeof heightAt !== 'function') return;
  const groundY = heightAt(camera.position.x, camera.position.z);
  const surfaceY = Number.isFinite(waterY) ? Math.max(waterY, groundY) : groundY;
  if (Number.isFinite(surfaceY) && camera.position.y < surfaceY + clearance) {
    camera.position.y = surfaceY + clearance;
  }
}

export function createExhibitionRuntime({
  THREE,
  OrbitControls,
  prefix = 'ex',
  heroCamera,
  vantages = [],
  stops = [],
  uiCopy,
  prevHallHref = './index.html',
  cameraNear = 1.0,
  cameraFar = 1800,
  minDistance = 6.0,
  maxDistance = 260,
  exposure = 1.0,
  finaleStep = 10.0,
  holdSec = 5.2,
  waterY = -Infinity,
  minClearance = 1.35,
  heightAt = null,
  createMaterials,
  createAtmosphere,
  createModel,
  globalHookName = null,
}) {
  const canvas = document.getElementById('world-canvas');
  const uiRoot = document.getElementById('museum-ui-root');
  const bootVeil = document.getElementById('boot-veil');
  if (!canvas || !uiRoot) return null;

  const isSoftwareProbe = detectSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareProbe,
    powerPreference: 'high-performance',
    alpha: false,
  });
  const isSoftwareGl = isSoftwareProbe || detectSoftwareWebGL(renderer);
  const getTargetDpr = () => (isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

  renderer.setPixelRatio(getTargetDpr());
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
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
    heroCamera.fov || 42,
    window.innerWidth / Math.max(1, window.innerHeight),
    cameraNear,
    cameraFar
  );
  camera.position.set(...heroCamera.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...heroCamera.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.78;
  controls.minDistance = minDistance;
  controls.maxDistance = maxDistance;
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI * 0.488;
  controls.update();

  const matBank = createMaterials(THREE, renderer);
  const atmosphere = createAtmosphere({
    THREE,
    scene,
    renderer,
    materials: matBank.materials,
    isSoftwareGl,
  });
  const model = createModel({
    THREE,
    scene,
    materials: matBank.materials,
    textures: matBank.textures,
    waterNormal: matBank.waterNormal,
  });

  if (!isSoftwareGl && typeof renderer.compile === 'function') {
    renderer.compile(scene, camera);
  }

  const params = new URLSearchParams(window.location.search);
  let landingMode = params.get('skipIntro') !== '1' && params.get('intro') !== '0' && !params.has('stop');
  let activeStopIdx = stops.length - 1;
  const defaultVantageId = vantages[0]?.id || 'panorama';
  let activeVantageId = defaultVantageId;
  let isPlaying = false;
  let playTimer = 0;
  let zenMode = false;
  let placardCollapsed = window.innerWidth <= 860;
  let dockCollapsed = false;

  let currentStep = finaleStep;
  let targetStep = finaleStep;
  let cameraFlightActive = false;
  const targetCamPos = new THREE.Vector3(...heroCamera.position);
  const targetCamLook = new THREE.Vector3(...heroCamera.target);
  let targetCamFov = heroCamera.fov || 42;
  let landingOrbitPhase = 0;

  // Build Shared Exhibition DOM
  const landingEl = document.createElement('section');
  landingEl.id = 'museum-landing-intro';
  landingEl.className = 'm2-landing-intro';
  landingEl.setAttribute('role', 'region');
  landingEl.setAttribute('aria-label', `${uiCopy.brandTitle}导览入口`);
  landingEl.innerHTML = `
    <div class="m2-landing-eyebrow" id="${prefix}-landing-eyebrow"></div>
    <h1 class="m2-landing-title" id="${prefix}-landing-title"></h1>
    <p class="m2-landing-subtitle" id="${prefix}-landing-subtitle"></p>
    <div class="fc-landing-actions">
      <button type="button" id="btn-landing-explore" class="m2-landing-explore-btn">
        <span class="m2-landing-explore-label" id="${prefix}-landing-explore-label"></span>
        <svg class="m2-landing-explore-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </button>
      <a href="${prevHallHref}" class="fc-landing-secondary-link" id="${prefix}-landing-prev-link"></a>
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
      <div class="m2-placard-meta" id="${prefix}-placard-date"></div>
      <button type="button" class="m2-placard-collapse-btn" id="${prefix}-placard-collapse-btn" aria-expanded="true"></button>
    </div>
    <h2 class="m2-placard-headline" id="${prefix}-placard-headline"></h2>
    <div class="m2-placard-body" id="${prefix}-placard-body">
      <p class="m2-placard-narrative" id="${prefix}-placard-narrative"></p>
      <div class="m2-placard-elevation" id="${prefix}-placard-elevation"></div>
      <div class="m2-hero-presets" id="${prefix}-vantages-wrap" hidden>
        <div class="m2-placard-section-label" id="${prefix}-vantages-heading"></div>
        <div class="m2-hero-preset-grid" id="${prefix}-vantages-grid"></div>
        <p class="m2-hero-preset-caption" id="${prefix}-vantage-caption"></p>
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
  barEl.setAttribute('aria-label', `${uiCopy.brandTitle}营造导览控制栏`);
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
    <div id="walkthrough-rail" class="walkthrough-rail-wrap" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${stops.length}">
      <div class="walkthrough-rail-track" aria-hidden="true">
        <div id="walkthrough-rail-fill" class="walkthrough-rail-fill"></div>
      </div>
      <div class="walkthrough-detents-layer" id="${prefix}-detents-layer"></div>
      <div id="walkthrough-detent-tooltip" class="walkthrough-tooltip" role="tooltip" aria-hidden="true">
        <span class="walkthrough-tooltip-eyebrow"></span>
        <span class="walkthrough-tooltip-title"></span>
      </div>
    </div>
    <div class="fc-context-cluster">
      <button type="button" id="${prefix}-btn-mood" class="fc-mood-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span id="${prefix}-mood-label"></span>
      </button>
      <button type="button" id="${prefix}-btn-reset" class="fc-reset-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="4 9 4 4 9 4" />
          <polyline points="15 4 20 4 20 9" />
          <polyline points="20 15 20 20 15 20" />
          <polyline points="9 20 4 20 4 15" />
        </svg>
        <span id="${prefix}-reset-label"></span>
      </button>
    </div>
  `;
  dockShell.append(dockToggleBtn, barEl);
  uiRoot.appendChild(dockShell);

  const detentsLayer = barEl.querySelector(`#${prefix}-detents-layer`);
  const tooltipEl = barEl.querySelector('#walkthrough-detent-tooltip');
  const tooltipEyebrow = tooltipEl.querySelector('.walkthrough-tooltip-eyebrow');
  const tooltipTitle = tooltipEl.querySelector('.walkthrough-tooltip-title');
  const detentBtns = [];
  const maxIdx = Math.max(1, stops.length - 1);

  const stopDate = (s) => s.dateZh || s.dateLabel?.zh || '';
  const stopHeadline = (s) => s.headlineZh || s.headline?.zh || '';
  const stopNarrative = (s) => s.narrativeZh || s.narrative?.zh || '';
  const stopElevation = (s) => s.elevationZh || s.elevationSummary?.zh || '';

  stops.forEach((_st, idx) => {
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
    const s = stops[idx];
    if (!s) return;
    tooltipEyebrow.textContent = stopDate(s);
    tooltipTitle.textContent = stopHeadline(s);
    const pct = Math.max(12, Math.min(88, (idx / maxIdx) * 100));
    tooltipEl.style.left = `${pct}%`;
    tooltipEl.classList.add('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'false');
  }

  function hideTooltip() {
    tooltipEl.classList.remove('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'true');
  }

  function flyToCamera(camSpec, { immediate = false } = {}) {
    if (!camSpec) return;
    targetCamPos.set(...camSpec.position);
    targetCamLook.set(...camSpec.target);
    targetCamFov = camSpec.fov || heroCamera.fov || 42;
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
      targetStep = finaleStep;
      currentStep = finaleStep;
      model.setStep?.(finaleStep);
      flyToCamera(heroCamera, { immediate: true });
    }
  }

  function applyStop(index, { immediate = false, fromUser = false } = {}) {
    const clamped = Math.max(0, Math.min(stops.length - 1, index));
    activeStopIdx = clamped;
    if (landingMode) {
      setLandingMode(false);
    }
    const stop = stops[clamped];
    targetStep = stop.step;
    if (immediate || targetStep < currentStep) {
      currentStep = targetStep;
      model.setStep?.(currentStep);
    }
    if (clamped === stops.length - 1) {
      activeVantageId = defaultVantageId;
    }
    flyToCamera(stop.camera, { immediate });
    if (fromUser && isPlaying) {
      playTimer = 0;
    }
    syncAllUI();
  }

  function selectVantage(vantageId) {
    const v = vantages.find((item) => item.id === vantageId);
    if (!v) return;
    if (landingMode) setLandingMode(false);
    activeVantageId = v.id;
    setPlaying(false);
    if (activeStopIdx !== stops.length - 1) {
      activeStopIdx = stops.length - 1;
      targetStep = finaleStep;
    }
    flyToCamera(v, { immediate: false });
    syncAllUI();
  }

  function setPlaying(next) {
    isPlaying = Boolean(next);
    if (isPlaying) {
      if (landingMode) setLandingMode(false);
      if (activeStopIdx >= stops.length - 1) {
        applyStop(0, { immediate: false, fromUser: false });
      }
      playTimer = 0;
    }
    syncAllUI();
  }

  function enterExhibition({ startFromBeginning = true } = {}) {
    if (!landingMode) return;
    setLandingMode(false);
    if (startFromBeginning && stops.length > 0) {
      currentStep = stops[0].step;
      model.setStep?.(currentStep);
      applyStop(0, { immediate: false });
    } else {
      applyStop(stops.length - 1, { immediate: false });
    }
  }

  function setZenMode(active) {
    zenMode = Boolean(active);
    document.body.classList.toggle('zen-mode', zenMode);
  }

  const brandTitleEl = document.getElementById(`${prefix}-brand-title`);
  const brandSubEl = document.getElementById(`${prefix}-brand-sub`);
  const zenBtn = document.getElementById(`${prefix}-btn-zen`);
  const zenExitBtn = document.getElementById('btn-zen-exit');

  const landingEyebrow = document.getElementById(`${prefix}-landing-eyebrow`);
  const landingTitle = document.getElementById(`${prefix}-landing-title`);
  const landingSubtitle = document.getElementById(`${prefix}-landing-subtitle`);
  const landingExploreBtn = document.getElementById('btn-landing-explore');
  const landingExploreLabel = document.getElementById(`${prefix}-landing-explore-label`);
  const landingPrevLink = document.getElementById(`${prefix}-landing-prev-link`);

  const placardDate = document.getElementById(`${prefix}-placard-date`);
  const placardCollapseBtn = document.getElementById(`${prefix}-placard-collapse-btn`);
  const placardHeadline = document.getElementById(`${prefix}-placard-headline`);
  const placardNarrative = document.getElementById(`${prefix}-placard-narrative`);
  const placardElevation = document.getElementById(`${prefix}-placard-elevation`);
  const vantagesWrap = document.getElementById(`${prefix}-vantages-wrap`);
  const vantagesHeading = document.getElementById(`${prefix}-vantages-heading`);
  const vantagesGrid = document.getElementById(`${prefix}-vantages-grid`);
  const vantageCaption = document.getElementById(`${prefix}-vantage-caption`);

  const prevBtn = document.getElementById('btn-walkthrough-prev');
  const playBtn = document.getElementById('btn-walkthrough-play');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const nextBtn = document.getElementById('btn-walkthrough-next');
  const dateReadout = document.getElementById('walkthrough-stop-date');
  const railWrap = document.getElementById('walkthrough-rail');
  const railTrack = railWrap.querySelector('.walkthrough-rail-track');
  const railFill = document.getElementById('walkthrough-rail-fill');
  const moodBtn = document.getElementById(`${prefix}-btn-mood`);
  const moodLabel = document.getElementById(`${prefix}-mood-label`);
  const resetBtn = document.getElementById(`${prefix}-btn-reset`);
  const resetLabel = document.getElementById(`${prefix}-reset-label`);

  function syncAllUI() {
    const stop = stops[activeStopIdx];
    const mood = atmosphere.getMood();

    document.documentElement.lang = 'zh-CN';
    if (brandTitleEl) brandTitleEl.textContent = uiCopy.brandTitle;
    if (brandSubEl) brandSubEl.textContent = uiCopy.brandSub;
    if (zenBtn) {
      zenBtn.title = `${uiCopy.zenEnter}（快捷键 Z）`;
      zenBtn.setAttribute('aria-label', uiCopy.zenEnter);
    }
    if (zenExitBtn) {
      zenExitBtn.title = `${uiCopy.zenExit}（快捷键 Esc / Z）`;
      zenExitBtn.setAttribute('aria-label', uiCopy.zenExit);
    }

    landingEyebrow.textContent = uiCopy.landingEyebrow;
    landingTitle.textContent = uiCopy.landingTitle;
    landingSubtitle.textContent = uiCopy.landingSubtitle;
    landingExploreLabel.textContent = uiCopy.landingExplore;
    landingPrevLink.textContent = uiCopy.landingToPrev || '';

    const isCompleteStop = activeStopIdx === stops.length - 1;
    placardEl.classList.toggle('is-collapsed', placardCollapsed);
    placardCollapseBtn.textContent = placardCollapsed
      ? `${uiCopy.expandPlacard || '展开'} +`
      : `${uiCopy.hidePlacard || '收起'} −`;
    placardCollapseBtn.setAttribute('aria-expanded', String(!placardCollapsed));

    placardDate.textContent = stopDate(stop);
    placardHeadline.textContent = stopHeadline(stop);
    placardNarrative.textContent = stopNarrative(stop);
    placardElevation.textContent = stopElevation(stop);

    vantagesWrap.hidden = !isCompleteStop || vantages.length === 0;
    vantagesHeading.textContent = uiCopy.vantagesHeading || '三维焦点视角';
    if (isCompleteStop && vantages.length > 0) {
      vantagesGrid.innerHTML = '';
      for (const [vIdx, v] of vantages.entries()) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm2-hero-preset-btn';
        btn.classList.toggle('is-active', v.id === activeVantageId);
        const numStr = vIdx + 1 < 10 ? `0${vIdx + 1}` : `${vIdx + 1}`;
        const label = v.labelZh || v.label?.zh || v.id;
        btn.innerHTML = `<span>${label}</span><span class="m2-hero-preset-num">${numStr}</span>`;
        btn.addEventListener('click', () => selectVantage(v.id));
        vantagesGrid.appendChild(btn);
      }
      const activeV = vantages.find((v) => v.id === activeVantageId) || vantages[0];
      vantageCaption.textContent = activeV.captionZh || activeV.caption?.zh || '';
    }

    dockShell.classList.toggle('is-dock-collapsed', dockCollapsed);
    dockToggleBtn.textContent = dockCollapsed
      ? `▲ ${uiCopy.dockShow || '展开控制栏'}`
      : `▼ ${uiCopy.dockHide || '收起控制栏'}`;

    dateReadout.textContent = stopDate(stop);
    prevBtn.disabled = activeStopIdx <= 0;
    nextBtn.disabled = activeStopIdx >= stops.length - 1;
    prevBtn.setAttribute('aria-label', uiCopy.prevAria || '上一营造阶段');
    nextBtn.setAttribute('aria-label', uiCopy.nextAria || '下一营造阶段');
    playBtn.setAttribute(
      'aria-label',
      isPlaying ? uiCopy.pauseAria || '暂停自动导览' : uiCopy.playAria || '自动播放营造导览'
    );
    playBtn.setAttribute('aria-pressed', String(isPlaying));
    playBtn.classList.toggle('is-playing', isPlaying);
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);

    moodLabel.textContent = uiCopy.moodLabels[mood] || uiCopy.moodLabels.day;
    moodBtn.title = `${uiCopy.moodTitle}（快捷键 T）`;
    resetLabel.textContent = uiCopy.resetView || '全景';
    resetBtn.title = uiCopy.resetViewTitle || '返回全景视角';

    const pct = (activeStopIdx / maxIdx) * 100;
    railFill.style.width = `${pct}%`;
    railWrap.setAttribute('aria-valuenow', String(activeStopIdx + 1));

    detentBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeStopIdx);
      btn.classList.toggle('is-passed', i < activeStopIdx);
      const st = stops[i];
      btn.setAttribute('aria-label', `${stopDate(st)} · ${stopHeadline(st)}`);
    });
  }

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
    selectVantage(defaultVantageId);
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
    if (document.body.classList.contains('atlas-modal-open')) return;
    if (e.key === 'Escape' && zenMode) {
      setZenMode(false);
    } else if (e.key === 'h' || e.key === 'H') {
      if (!landingMode) {
        dockCollapsed = !dockCollapsed;
        syncAllUI();
      }
    } else if (e.key === 't' || e.key === 'T') {
      atmosphere.cycleMood();
      syncAllUI();
    } else if (e.key === 'z' || e.key === 'Z') {
      setZenMode(!zenMode);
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

  window.addEventListener(
    'resize',
    () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getTargetDpr());
      renderer.setSize(w, h, false);
    },
    { passive: true }
  );

  setLandingMode(landingMode);
  if (!landingMode && params.has('stop')) {
    const reqStop = Math.max(0, (Number(params.get('stop')) || 1) - 1);
    applyStop(reqStop, { immediate: true });
  } else {
    model.setStep?.(finaleStep);
  }
  syncAllUI();

  let frameId = 0;
  let lastTime = performance.now();
  const afterDraw = createAfterDrawPacer(renderer, (id) => {
    frameId = id;
  });

  function tick() {
    const now = performance.now();
    const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    model.update?.(dt);

    const stepDiff = targetStep - currentStep;
    if (Math.abs(stepDiff) > 0.003) {
      const alpha = 1 - Math.exp(-5.2 * dt);
      currentStep += stepDiff * alpha;
      model.setStep?.(currentStep);
    } else if (currentStep !== targetStep) {
      currentStep = targetStep;
      model.setStep?.(currentStep);
    }

    if (isPlaying && !landingMode) {
      playTimer += dt;
      const curHold = stops[activeStopIdx]?.holdSec || holdSec;
      if (playTimer >= curHold) {
        playTimer = 0;
        if (activeStopIdx < stops.length - 1) {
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
        heroCamera.position[0],
        heroCamera.position[1] + swayY,
        heroCamera.position[2] + swayZ
      );
      controls.target.set(...heroCamera.target);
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
    clampCameraAboveTerrain(camera, heightAt, waterY, minClearance);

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
    controls.dispose();
    matBank.dispose?.();
    atmosphere.dispose?.();
    renderer.dispose();
  });

  const api = {
    scene,
    camera,
    renderer,
    controls,
    model,
    atmosphere,
    applyStop,
    selectVantage,
    setMood: (m) => {
      atmosphere.setMood(m);
      syncAllUI();
    },
  };
  if (globalHookName) {
    window[globalHookName] = api;
  }
  return api;
}
