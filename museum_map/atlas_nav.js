/**
 * Shared Geographical Map Selector & Ceremonial Black-Screen Transition Runtime
 * (`华夏古建营造舆图 · 地图择址跳转与双向黑幕转场`)
 */

import {
  CHINA_MAP_VIEWBOX,
  CHINA_CONTEXT_PATHS,
  CHINA_PROVINCES,
  projectChinaLonLat,
} from './china_provinces_svg.js';
import {
  PASSIVE_PROVINCE_TINTS,
  ARCHITECTURAL_REGIONS,
  EXHIBITION_HALLS,
  PROVINCE_DETAILS,
  detectCurrentHallId,
} from './atlas_data.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const BASE_VB = { x: 0, y: 0, w: 790, h: 582 };
const BASE_ASPECT = BASE_VB.w / BASE_VB.h;

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function toZhCount(n) {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n <= 9) return digits[n];
  if (n === 10) return '十';
  if (n < 20) return `十${digits[n % 10]}`;
  const tens = Math.floor(n / 10);
  const rem = n % 10;
  return `${digits[tens]}十${rem ? digits[rem] : ''}`;
}

function formatLonLat(lonLat) {
  if (!lonLat || lonLat.length < 2) return '';
  const [lon, lat] = lonLat;
  return `${lat.toFixed(2)}°N · ${lon.toFixed(2)}°E`;
}

function initMuseumAtlasNavigation() {
  if (document.getElementById('museum-atlas-modal')) return;

  const currentHallId = detectCurrentHallId(window.location.pathname);
  const currentHallIdx = Math.max(
    0,
    EXHIBITION_HALLS.findIndex((h) => h.id === currentHallId)
  );
  const currentHall = EXHIBITION_HALLS[currentHallIdx] || EXHIBITION_HALLS[0];
  const prevHall =
    EXHIBITION_HALLS[(currentHallIdx - 1 + EXHIBITION_HALLS.length) % EXHIBITION_HALLS.length];
  const nextHall = EXHIBITION_HALLS[(currentHallIdx + 1) % EXHIBITION_HALLS.length];

  const provinceById = new Map();
  for (const prov of CHINA_PROVINCES) {
    provinceById.set(prov.id, prov);
  }

  const provinceToRegion = new Map();
  for (const reg of ARCHITECTURAL_REGIONS) {
    for (const pid of reg.provinces) {
      provinceToRegion.set(pid, reg);
    }
  }

  const hallsByRegion = new Map();
  for (const reg of ARCHITECTURAL_REGIONS) {
    hallsByRegion.set(
      reg.id,
      EXHIBITION_HALLS.filter((h) => h.regionId === reg.id)
    );
  }

  const hallsByProvince = new Map();
  for (const hall of EXHIBITION_HALLS) {
    if (!hall.provinceId) continue;
    if (!hallsByProvince.has(hall.provinceId)) hallsByProvince.set(hall.provinceId, []);
    hallsByProvince.get(hall.provinceId).push(hall);
  }

  // =========================================================================
  // 1. Ceremonial Departure Black-Screen Curtain (`保留黑屏转场`)
  // =========================================================================
  const curtainEl = document.createElement('div');
  curtainEl.id = 'museum-route-curtain';
  curtainEl.setAttribute('aria-hidden', 'true');
  curtainEl.innerHTML = `
    <span class="route-curtain-eyebrow" id="route-curtain-eyebrow"></span>
    <span class="route-curtain-title" id="route-curtain-title"></span>
    <span class="route-curtain-rule" aria-hidden="true"></span>
  `;
  document.body.appendChild(curtainEl);

  const curtainEyebrow = curtainEl.querySelector('#route-curtain-eyebrow');
  const curtainTitle = curtainEl.querySelector('#route-curtain-title');
  let isNavigating = false;

  function navigateWithBlackCurtain(targetHallOrHref) {
    if (isNavigating) return;
    let hall = null;
    let targetHref = '';

    if (typeof targetHallOrHref === 'string') {
      targetHref = targetHallOrHref;
      const clean = targetHref.replace(/^\./, '').split('?')[0];
      hall = EXHIBITION_HALLS.find((h) => h.aliases.includes(clean)) || null;
    } else if (targetHallOrHref && targetHallOrHref.href) {
      hall = targetHallOrHref;
      targetHref = hall.href;
    }
    if (!targetHref) return;
    if (hall && hall.id === currentHall.id) {
      closeAtlasModal();
      return;
    }

    isNavigating = true;
    curtainEyebrow.textContent = hall ? hall.veilEyebrowZh : '中国古建筑三维数字展馆';
    curtainTitle.textContent = hall ? hall.veilTitleZh : '正在前往展厅';
    curtainEl.setAttribute('aria-hidden', 'false');

    // Trigger smooth 420ms fade-to-black curtain before navigating so destination #boot-veil matches seamlessly
    requestAnimationFrame(() => {
      curtainEl.classList.add('is-closing');
    });

    window.setTimeout(() => {
      window.location.href = targetHref;
    }, 440);
  }

  // Clear curtain if restored from bfcache (Back/Forward navigation)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      isNavigating = false;
      curtainEl.classList.remove('is-closing');
      curtainEl.setAttribute('aria-hidden', 'true');
    }
  });

  // =========================================================================
  // 2. Full-Screen Interactive China Architectural Atlas Modal
  // =========================================================================
  let isOpen = false;
  let isSidebarCollapsed = false;
  let activeFilterRegionId = 'all';
  let searchQuery = '';
  let focusedRegionId = currentHall.regionId;
  let zoomedProvinceId = null;

  let currentViewBox = { ...BASE_VB };
  let animRafId = null;

  const modalEl = document.createElement('div');
  modalEl.id = 'museum-atlas-modal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-label', '华夏古建营造舆图与展厅地理导览');
  modalEl.setAttribute('aria-hidden', 'true');

  modalEl.innerHTML = `
    <div class="atlas-layout" id="atlas-layout">
      <section class="atlas-map-stage" aria-label="中国古建筑流派地理分布图">
        <div class="atlas-stage-topbar">
          <div class="atlas-brand-block">
            <span class="atlas-eyebrow" id="atlas-stage-eyebrow">${toZhCount(ARCHITECTURAL_REGIONS.length)}大地域流派 · ${toZhCount(EXHIBITION_HALLS.length)}座三维数字展馆</span>
            <h2 class="atlas-headline" id="atlas-stage-headline">华夏古建营造舆图</h2>
          </div>
          <div class="atlas-stage-actions">
            <button type="button" class="atlas-stage-btn atlas-zoom-back-btn" id="atlas-zoom-back-btn" aria-label="返回中国全图">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              <span>返回全国全图</span>
            </button>
            <button type="button" class="atlas-stage-btn atlas-stage-expand-btn" id="atlas-stage-expand-btn" aria-label="展开地域营造名录">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              <span>展开名录 (${EXHIBITION_HALLS.length})</span>
            </button>
            <button type="button" class="atlas-stage-btn atlas-stage-close-btn" id="atlas-stage-close-btn" aria-label="关闭营造舆图返回展厅">
              <span>返回展厅</span>
            </button>
          </div>
        </div>
        <div class="atlas-svg-wrap" id="atlas-svg-mount"></div>
        <div class="atlas-map-popover" id="atlas-map-popover">
          <div class="atlas-popover-header">
            <span class="atlas-popover-title" id="atlas-popover-title"></span>
            <span class="atlas-popover-meta" id="atlas-popover-meta"></span>
          </div>
          <div class="atlas-popover-submeta" id="atlas-popover-submeta"></div>
          <p class="atlas-popover-desc" id="atlas-popover-desc"></p>
          <div class="atlas-popover-features" id="atlas-popover-features"></div>
          <div class="atlas-popover-actions" id="atlas-popover-actions"></div>
        </div>
        <div class="atlas-stage-hint" id="atlas-stage-hint">点击任意省份放大查看细节 · 点击展馆信标黑幕转场跳转 · 按 Esc 返回</div>
      </section>

      <aside class="atlas-sidebar" id="atlas-sidebar" aria-label="古建筑展厅名录">
        <div class="atlas-sidebar-header">
          <div class="atlas-sidebar-heading">
            <span class="atlas-sidebar-kicker">当前所在 · ${currentHall.shortNameZh}</span>
            <h3 class="atlas-sidebar-title">地域营造名录</h3>
          </div>
          <div class="atlas-sidebar-actions">
            <button
              type="button"
              class="atlas-collapse-btn"
              id="atlas-sidebar-toggle"
              aria-expanded="true"
              aria-controls="atlas-hall-list"
              aria-label="收起或展开地域营造名录"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
              <span id="atlas-sidebar-toggle-label">收起名录</span>
            </button>
            <button type="button" class="atlas-close-btn" id="atlas-close-btn" aria-label="关闭营造舆图">
              <span>返回展厅</span>
            </button>
          </div>
        </div>
        <div class="atlas-seq-bar" aria-label="相邻展馆顺序巡礼">
          <button
            type="button"
            class="atlas-seq-btn"
            id="atlas-prev-hall-btn"
            title="黑幕转场前往上一馆：${prevHall.titleZh}"
          >
            <span class="atlas-seq-arrow" aria-hidden="true">←</span>
            <span class="atlas-seq-label">上一馆 · ${prevHall.shortNameZh}</span>
          </button>
          <span class="atlas-seq-divider" aria-hidden="true"></span>
          <button
            type="button"
            class="atlas-seq-btn is-next"
            id="atlas-next-hall-btn"
            title="黑幕转场前往下一馆：${nextHall.titleZh}"
          >
            <span class="atlas-seq-label">下一馆 · ${nextHall.shortNameZh}</span>
            <span class="atlas-seq-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div class="atlas-search-bar">
          <div class="atlas-search-field">
            <svg class="atlas-search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" />
            </svg>
            <input
              type="search"
              id="atlas-search-input"
              class="atlas-search-input"
              placeholder="检索展馆、朝代、省区或营造工艺…"
              aria-label="检索展馆、朝代、省区或营造工艺"
              autocomplete="off"
              spellcheck="false"
            />
            <span class="atlas-search-keyhint" id="atlas-search-keyhint" aria-hidden="true">/</span>
            <button
              type="button"
              id="atlas-search-clear"
              class="atlas-search-clear"
              aria-label="清空检索词"
              hidden
            >
              清空
            </button>
          </div>
        </div>
        <div class="atlas-region-tabs" id="atlas-region-tabs" role="tablist" aria-label="按建筑流派筛选"></div>
        <div class="atlas-hall-list" id="atlas-hall-list"></div>
      </aside>
    </div>
  `;
  document.body.appendChild(modalEl);

  const layoutEl = modalEl.querySelector('#atlas-layout');
  const stageEyebrow = modalEl.querySelector('#atlas-stage-eyebrow');
  const stageHeadline = modalEl.querySelector('#atlas-stage-headline');
  const stageHint = modalEl.querySelector('#atlas-stage-hint');
  const zoomBackBtn = modalEl.querySelector('#atlas-zoom-back-btn');
  const stageExpandBtn = modalEl.querySelector('#atlas-stage-expand-btn');
  const stageCloseBtn = modalEl.querySelector('#atlas-stage-close-btn');
  const sidebarToggleBtn = modalEl.querySelector('#atlas-sidebar-toggle');
  const sidebarToggleLabel = modalEl.querySelector('#atlas-sidebar-toggle-label');
  const prevHallBtn = modalEl.querySelector('#atlas-prev-hall-btn');
  const nextHallBtn = modalEl.querySelector('#atlas-next-hall-btn');
  const searchInput = modalEl.querySelector('#atlas-search-input');
  const searchClearBtn = modalEl.querySelector('#atlas-search-clear');
  const searchKeyhint = modalEl.querySelector('#atlas-search-keyhint');
  const svgMount = modalEl.querySelector('#atlas-svg-mount');
  const popoverEl = modalEl.querySelector('#atlas-map-popover');
  const popoverTitle = modalEl.querySelector('#atlas-popover-title');
  const popoverMeta = modalEl.querySelector('#atlas-popover-meta');
  const popoverSubmeta = modalEl.querySelector('#atlas-popover-submeta');
  const popoverDesc = modalEl.querySelector('#atlas-popover-desc');
  const popoverFeatures = modalEl.querySelector('#atlas-popover-features');
  const popoverActions = modalEl.querySelector('#atlas-popover-actions');
  const closeBtn = modalEl.querySelector('#atlas-close-btn');
  const regionTabsWrap = modalEl.querySelector('#atlas-region-tabs');
  const hallListWrap = modalEl.querySelector('#atlas-hall-list');

  prevHallBtn.addEventListener('click', () => navigateWithBlackCurtain(prevHall));
  nextHallBtn.addEventListener('click', () => navigateWithBlackCurtain(nextHall));

  // Build SVG Map (`CHINA_MAP_VIEWBOX`)
  const svg = createSvgEl('svg', {
    viewBox: CHINA_MAP_VIEWBOX,
    class: 'atlas-china-svg',
    role: 'img',
    'aria-label': `中国${toZhCount(ARCHITECTURAL_REGIONS.length)}大古建筑流派地理舆图`,
  });

  // 2.0 Cartographic Lat/Lon Graticule Layer (reveals smoothly when zoomed into a province)
  const graticuleGroup = createSvgEl('g', {
    class: 'atlas-graticule-layer',
    'aria-hidden': 'true',
  });
  for (let lon = 75; lon <= 135; lon += 2.5) {
    const [x1, y1] = projectChinaLonLat(lon, 53.5);
    const [x2, y2] = projectChinaLonLat(lon, 18.2);
    const isFine = lon % 5 !== 0;
    graticuleGroup.appendChild(
      createSvgEl('line', {
        x1,
        y1,
        x2,
        y2,
        class: isFine ? 'atlas-graticule-line is-fine' : 'atlas-graticule-line',
      })
    );
  }
  for (let lat = 20; lat <= 52; lat += 2.5) {
    const [x1, y1] = projectChinaLonLat(73.5, lat);
    const [x2, y2] = projectChinaLonLat(134.8, lat);
    const isFine = lat % 5 !== 0;
    graticuleGroup.appendChild(
      createSvgEl('line', {
        x1,
        y1,
        x2,
        y2,
        class: isFine ? 'atlas-graticule-line is-fine' : 'atlas-graticule-line',
      })
    );
  }
  svg.appendChild(graticuleGroup);

  // 2.1 Surrounding East/Central Asian geographical context hairlines
  const contextGroup = createSvgEl('g', { 'aria-hidden': 'true' });
  for (const d of CHINA_CONTEXT_PATHS) {
    contextGroup.appendChild(createSvgEl('path', { d, class: 'atlas-context-line' }));
  }
  svg.appendChild(contextGroup);

  // 2.2 34 Chinese Provincial Polygons (ALL 34 provinces clickable to zoom & inspect!)
  const baseProvGroup = createSvgEl('g');
  const activeProvGroup = createSvgEl('g');
  const provincePathsByRegion = new Map();
  const provincePathById = new Map();
  const provinceBaseFillById = new Map();

  for (const prov of CHINA_PROVINCES) {
    const reg = provinceToRegion.get(prov.id);
    const baseFill = reg ? reg.fill : PASSIVE_PROVINCE_TINTS[prov.id] || '#211810';
    const pathEl = createSvgEl('path', {
      d: prov.d,
      class: reg ? 'atlas-province is-interactive-region' : 'atlas-province',
      fill: baseFill,
      'data-prov-id': prov.id,
    });
    const titleEl = createSvgEl('title');
    titleEl.textContent = reg
      ? `${prov.nameZh} · ${reg.fullTitleZh}（点击放大查看细节）`
      : `${prov.nameZh}（点击放大查看细节）`;
    pathEl.appendChild(titleEl);

    provincePathById.set(prov.id, pathEl);
    provinceBaseFillById.set(prov.id, baseFill);

    if (reg) {
      if (!provincePathsByRegion.has(reg.id)) provincePathsByRegion.set(reg.id, []);
      provincePathsByRegion.get(reg.id).push({ el: pathEl, reg, provId: prov.id });

      pathEl.addEventListener('pointerenter', () => {
        if (!zoomedProvinceId) setFocusedRegion(reg.id);
      });
      activeProvGroup.appendChild(pathEl);
    } else {
      baseProvGroup.appendChild(pathEl);
    }

    pathEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.innerWidth <= 980 && !isSidebarCollapsed) {
        setSidebarCollapsed(true);
      }
      zoomToProvince(prov.id);
    });
  }
  svg.appendChild(baseProvGroup);
  svg.appendChild(activeProvGroup);

  // Clicking empty ocean / background outside provinces resets zoom to full China map
  const handleBackdropReset = (e) => {
    if ((e.target === svg || e.target === svgMount) && zoomedProvinceId) {
      activeFilterRegionId = 'all';
      renderRegionTabs();
      renderHallList();
      resetToNationalView();
    }
  };
  svg.addEventListener('click', handleBackdropReset);
  svgMount.addEventListener('click', handleBackdropReset);

  // 2.3 Overview Overlay Layer (South China Sea inset + sub-dots + 14 regional school beacons)
  const overviewLayer = createSvgEl('g', { class: 'atlas-overview-layer' });

  // South China Sea Islands Inset (`南海诸岛` in lower-right corner)
  const scsGroup = createSvgEl('g', { transform: 'translate(682, 466)', 'aria-hidden': 'true' });
  scsGroup.appendChild(
    createSvgEl('rect', { x: 0, y: 0, width: 86, height: 102, rx: 2, class: 'atlas-scs-box' })
  );
  scsGroup.appendChild(
    createSvgEl('path', {
      d: 'M18,16 L28,14 L31,20 L22,24 Z M62,8 L66,18 L63,24 L60,14 Z',
      fill: '#332619',
      stroke: '#8a6c42',
      'stroke-width': '0.75',
    })
  );
  for (const [dx, dy] of [
    [66, 36],
    [62, 54],
    [52, 72],
    [36, 86],
    [22, 76],
    [16, 56],
    [39, 44],
    [45, 58],
  ]) {
    scsGroup.appendChild(
      createSvgEl('circle', { cx: dx, cy: dy, r: 1.4, fill: '#b8945c', opacity: '0.82' })
    );
  }
  const scsLabel = createSvgEl('text', { x: 8, y: 95, class: 'atlas-scs-label' });
  scsLabel.textContent = '南海诸岛';
  scsGroup.appendChild(scsLabel);
  overviewLayer.appendChild(scsGroup);

  // Subtle Sub-Pin Dots for Multi-Hall Regions (`京派` 3 halls, `晋派` 3 halls)
  const subDotsGroup = createSvgEl('g', { 'aria-hidden': 'true' });
  for (const hall of EXHIBITION_HALLS) {
    const siblings = hallsByRegion.get(hall.regionId) || [];
    if (siblings.length > 1) {
      const [hx, hy] = projectChinaLonLat(hall.lonLat[0], hall.lonLat[1]);
      subDotsGroup.appendChild(
        createSvgEl('circle', { cx: hx, cy: hy, r: 2.3, class: 'atlas-hall-subdot' })
      );
    }
  }
  overviewLayer.appendChild(subDotsGroup);

  // Architectural School Concentric Ripple Beacons + Callout Plaques
  const beaconsGroup = createSvgEl('g');
  const beaconElsByRegion = new Map();

  for (const reg of ARCHITECTURAL_REGIONS) {
    const [bx, by] = projectChinaLonLat(reg.lonLat[0], reg.lonLat[1]);
    const regHalls = hallsByRegion.get(reg.id) || [];
    const hasCurrent = regHalls.some((h) => h.id === currentHall.id);

    const g = createSvgEl('g', {
      class: hasCurrent ? 'atlas-beacon-group is-current-region' : 'atlas-beacon-group',
      tabindex: '0',
      role: 'button',
      'aria-label': `${reg.labelZh}流派（共${regHalls.length}座展馆，点击放大查看省份细节）`,
    });

    g.appendChild(
      createSvgEl('circle', {
        cx: bx,
        cy: by,
        r: 23,
        stroke: reg.beaconRing,
        'stroke-width': '0.95',
        class: 'atlas-beacon-ring-outer',
      })
    );
    g.appendChild(
      createSvgEl('circle', {
        cx: bx,
        cy: by,
        r: 16.5,
        stroke: reg.beaconRing,
        'stroke-width': '1.15',
        class: 'atlas-beacon-ring-mid',
      })
    );
    g.appendChild(
      createSvgEl('circle', {
        cx: bx,
        cy: by,
        r: 11,
        fill: reg.beaconRing,
        stroke: reg.beaconColor,
        'stroke-width': '0.9',
        opacity: '0.55',
        class: 'atlas-beacon-ring-inner',
      })
    );
    g.appendChild(
      createSvgEl('circle', {
        cx: bx,
        cy: by,
        r: 6.8,
        fill: reg.beaconColor,
        class: 'atlas-beacon-core',
      })
    );

    const countSuffix = regHalls.length > 1 ? ` · ${regHalls.length}` : '';
    const tagW = regHalls.length > 1 ? 62 : 46;
    const tagH = 22;
    const tagX = reg.labelSide === 'left' ? bx - 16 - tagW : bx + 16;
    const tagY = by - tagH * 0.5;

    g.appendChild(
      createSvgEl('rect', {
        x: tagX,
        y: tagY,
        width: tagW,
        height: tagH,
        class: 'atlas-beacon-tag-bg',
      })
    );

    const textEl = createSvgEl('text', {
      x: tagX + 9,
      y: by + 0.5,
      class: 'atlas-beacon-tag-text',
    });
    textEl.textContent = reg.labelZh;
    g.appendChild(textEl);

    if (countSuffix) {
      const cntEl = createSvgEl('text', {
        x: tagX + 39,
        y: by + 0.5,
        class: 'atlas-beacon-count',
      });
      cntEl.textContent = `×${regHalls.length}`;
      g.appendChild(cntEl);
    }

    g.addEventListener('pointerenter', () => {
      if (!zoomedProvinceId) setFocusedRegion(reg.id);
    });
    g.addEventListener('focus', () => {
      if (!zoomedProvinceId) setFocusedRegion(reg.id);
    });
    g.addEventListener('click', (e) => {
      e.stopPropagation();
      handleRegionBeaconClick(reg);
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleRegionBeaconClick(reg);
      }
    });

    beaconsGroup.appendChild(g);
    beaconElsByRegion.set(reg.id, g);
  }
  overviewLayer.appendChild(beaconsGroup);
  svg.appendChild(overviewLayer);

  // 2.4 Dynamic Zoomed Province Detail Overlay Layer (neighbor names, capital, GPS hall pins)
  const provDetailLayer = createSvgEl('g', {
    class: 'atlas-prov-detail-layer',
    id: 'atlas-province-detail-layer',
  });
  svg.appendChild(provDetailLayer);

  svgMount.appendChild(svg);

  // =========================================================================
  // 3. Collapsible Sidebar Controls (`地域营造名录` 收缩 / 展开)
  // =========================================================================
  function setSidebarCollapsed(collapsed) {
    isSidebarCollapsed = Boolean(collapsed);
    layoutEl.classList.toggle('is-sidebar-collapsed', isSidebarCollapsed);
    sidebarToggleBtn.setAttribute('aria-expanded', String(!isSidebarCollapsed));
    sidebarToggleLabel.textContent = isSidebarCollapsed ? '展开名录' : '收起名录';
  }

  sidebarToggleBtn.addEventListener('click', () => setSidebarCollapsed(!isSidebarCollapsed));
  stageExpandBtn.addEventListener('click', () => setSidebarCollapsed(false));

  // =========================================================================
  // 4. Smooth SVG ViewBox Province Zoom Engine & Detail Layer Renderer
  // =========================================================================
  function applyViewBox(vb) {
    currentViewBox = { ...vb };
    svg.setAttribute(
      'viewBox',
      `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`
    );
    const zoomScale = Math.max(1, BASE_VB.w / Math.max(1, vb.w));
    svg.style.setProperty('--atlas-zoom-scale', zoomScale.toFixed(3));
  }

  function animateViewBoxTo(targetVb, durationMs = 420) {
    if (animRafId !== null) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || durationMs <= 0) {
      applyViewBox(targetVb);
      return;
    }

    const startVb = { ...currentViewBox };
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const ease = 1 - Math.pow(1 - t, 3);
      applyViewBox({
        x: startVb.x + (targetVb.x - startVb.x) * ease,
        y: startVb.y + (targetVb.y - startVb.y) * ease,
        w: startVb.w + (targetVb.w - startVb.w) * ease,
        h: startVb.h + (targetVb.h - startVb.h) * ease,
      });
      if (t < 1) {
        animRafId = requestAnimationFrame(step);
      } else {
        animRafId = null;
      }
    }

    animRafId = requestAnimationFrame(step);
  }

  function computeProvinceTargetViewBox(provId) {
    const pathEl = provincePathById.get(provId);
    if (!pathEl) return { ...BASE_VB };

    let bbox;
    try {
      bbox = pathEl.getBBox();
    } catch {
      return { ...BASE_VB };
    }
    if (!bbox || bbox.width <= 0 || bbox.height <= 0) return { ...BASE_VB };

    // Frame with generous breathing room and a clean minimum span for compact municipalities
    const minW = 104;
    const minH = 76;
    const padFactor = bbox.width < 40 ? 2.15 : 1.72;
    let w = Math.max(bbox.width * padFactor, minW);
    let h = Math.max(bbox.height * padFactor, minH);

    // Match base SVG aspect ratio so zooming fills the stage cleanly without letterboxing
    if (w / h > BASE_ASPECT) {
      h = w / BASE_ASPECT;
    } else {
      w = h * BASE_ASPECT;
    }

    // Clamp max zoom-out to full China size
    if (w > BASE_VB.w) {
      w = BASE_VB.w;
      h = BASE_VB.h;
    }

    const cx = bbox.x + bbox.width * 0.5;
    // Shift viewBox center slightly downward so province sits nicely above the bottom-left detail card
    const cy = bbox.y + bbox.height * 0.5 + h * 0.065;

    let x = cx - w * 0.5;
    let y = cy - h * 0.5;

    // Gentle canvas boundary clamp
    const minX = -56;
    const maxX = BASE_VB.w + 56 - w;
    const minY = -36;
    const maxY = BASE_VB.h + 44 - h;
    x = Math.max(minX, Math.min(maxX, x));
    y = Math.max(minY, Math.min(maxY, y));

    return { x, y, w, h };
  }

  function renderProvinceDetailSvg(provId, targetVb) {
    provDetailLayer.innerHTML = '';
    if (!provId) return;

    const inv = targetVb.w / BASE_VB.w;
    const details = PROVINCE_DETAILS[provId];
    const provHalls = hallsByProvince.get(provId) || [];
    const reg = provinceToRegion.get(provId);
    const accentColor = reg ? reg.beaconColor : '#e5c484';

    // 1. Subtle neighboring province labels visible inside the zoomed frame
    for (const prov of CHINA_PROVINCES) {
      if (prov.id === provId) continue;
      const el = provincePathById.get(prov.id);
      if (!el) continue;
      let b;
      try {
        b = el.getBBox();
      } catch {
        continue;
      }
      const ncx = b.x + b.width * 0.5;
      const ncy = b.y + b.height * 0.5;
      const marginX = targetVb.w * 0.06;
      const marginY = targetVb.h * 0.06;
      if (
        ncx > targetVb.x + marginX &&
        ncx < targetVb.x + targetVb.w - marginX &&
        ncy > targetVb.y + marginY &&
        ncy < targetVb.y + targetVb.h - marginY
      ) {
        const lbl = createSvgEl('text', {
          x: ncx,
          y: ncy,
          'font-size': (11 * inv).toFixed(2),
          class: 'atlas-neighbor-label',
        });
        lbl.textContent = prov.nameZh;
        provDetailLayer.appendChild(lbl);
      }
    }

    // 2. Provincial Capital marker (subtle diamond + label)
    if (details && details.capitalLonLat) {
      const [capX, capY] = projectChinaLonLat(details.capitalLonLat[0], details.capitalLonLat[1]);
      // Only show capital label if it doesn't sit directly on top of a hall pin within tiny radius
      const overlapsHall = provHalls.some((h) => {
        const [hx, hy] = projectChinaLonLat(h.lonLat[0], h.lonLat[1]);
        return Math.hypot(hx - capX, hy - capY) < 6 * inv;
      });
      const r = 3.2 * inv;
      const diamond = createSvgEl('polygon', {
        points: `${capX},${capY - r} ${capX + r},${capY} ${capX},${capY + r} ${capX - r},${capY}`,
        'stroke-width': (0.9 * inv).toFixed(2),
        class: 'atlas-capital-marker',
      });
      provDetailLayer.appendChild(diamond);

      const capLabel = createSvgEl('text', {
        x: overlapsHall ? capX - 8 * inv : capX + 7.5 * inv,
        y: overlapsHall ? capY + 12 * inv : capY,
        'text-anchor': overlapsHall ? 'end' : 'start',
        'font-size': (11 * inv).toFixed(2),
        class: 'atlas-capital-label',
      });
      capLabel.textContent = `${details.capitalZh}`;
      provDetailLayer.appendChild(capLabel);
    }

    // 3. Exact GPS Exhibition Hall Pins with anti-overlap leader-line callouts
    if (provHalls.length > 0) {
      const pins = provHalls.map((hall) => {
        const [hx, hy] = projectChinaLonLat(hall.lonLat[0], hall.lonLat[1]);
        return { hall, hx, hy };
      });
      // Sort top-to-bottom so stacked callouts never cross leader lines
      pins.sort((a, b) => a.hy - b.hy);

      const boxH = 34 * inv;
      const minGapY = boxH + 8 * inv;
      const placed = [];

      for (let i = 0; i < pins.length; i++) {
        const p = pins[i];
        const sideRight = p.hx < targetVb.x + targetVb.w * 0.58;
        const offsetX = (sideRight ? 26 : -26) * inv;
        let labelY = p.hy + (i - (pins.length - 1) * 0.5) * 6 * inv;

        for (const prev of placed) {
          if (Math.abs(labelY - prev.labelY) < minGapY && prev.sideRight === sideRight) {
            labelY = prev.labelY + minGapY;
          }
        }
        placed.push({ ...p, sideRight, offsetX, labelY });
      }

      for (const item of placed) {
        const { hall, hx, hy, sideRight, offsetX, labelY } = item;
        const isCur = hall.id === currentHall.id;
        const g = createSvgEl('g', {
          class: isCur ? 'atlas-detail-pin-group is-current-hall' : 'atlas-detail-pin-group',
          tabindex: '0',
          role: 'button',
          'aria-label': isCur
            ? `${hall.titleZh}（当前所在展厅）`
            : `进入${hall.titleZh}三维展厅`,
        });

        const anchorX = hx + offsetX;
        const titleText = hall.shortNameZh;
        const subText = isCur ? '当前展厅' : '点击进入 →';
        const boxW = Math.max(94, titleText.length * 14 + 34) * inv;
        const boxX = sideRight ? anchorX : anchorX - boxW;
        const boxY = labelY - boxH * 0.5;

        // Leader line from exact GPS point to callout plaque
        const midX = hx + offsetX * 0.52;
        g.appendChild(
          createSvgEl('polyline', {
            points: `${hx},${hy} ${midX},${labelY} ${anchorX},${labelY}`,
            'stroke-width': (1.15 * inv).toFixed(2),
            class: 'atlas-detail-leader',
          })
        );

        // Exact GPS concentric pin
        g.appendChild(
          createSvgEl('circle', {
            cx: hx,
            cy: hy,
            r: (10.5 * inv).toFixed(2),
            'stroke-width': (1.0 * inv).toFixed(2),
            class: 'atlas-detail-pin-ring',
          })
        );
        g.appendChild(
          createSvgEl('circle', {
            cx: hx,
            cy: hy,
            r: (5.2 * inv).toFixed(2),
            fill: accentColor,
            'stroke-width': (1.3 * inv).toFixed(2),
            class: 'atlas-detail-pin-core',
          })
        );

        // Callout card
        g.appendChild(
          createSvgEl('rect', {
            x: boxX,
            y: boxY,
            width: boxW,
            height: boxH,
            rx: (2.5 * inv).toFixed(2),
            'stroke-width': (1.1 * inv).toFixed(2),
            class: 'atlas-detail-callout-bg',
          })
        );

        const tTitle = createSvgEl('text', {
          x: boxX + 10 * inv,
          y: boxY + 12.5 * inv,
          'font-size': (13 * inv).toFixed(2),
          class: 'atlas-detail-callout-title',
        });
        tTitle.textContent = titleText;
        g.appendChild(tTitle);

        const tSub = createSvgEl('text', {
          x: boxX + 10 * inv,
          y: boxY + 25.5 * inv,
          'font-size': (9.8 * inv).toFixed(2),
          class: 'atlas-detail-callout-sub',
        });
        tSub.textContent = subText;
        g.appendChild(tSub);

        const handlePinActivate = (e) => {
          e.stopPropagation();
          if (isCur) closeAtlasModal();
          else navigateWithBlackCurtain(hall);
        };
        g.addEventListener('click', handlePinActivate);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePinActivate(e);
          }
        });

        provDetailLayer.appendChild(g);
      }
    }
  }

  function updateProvinceVisualStyles() {
    for (const prov of CHINA_PROVINCES) {
      const el = provincePathById.get(prov.id);
      if (!el) continue;
      const reg = provinceToRegion.get(prov.id);
      const baseFill = provinceBaseFillById.get(prov.id);

      if (zoomedProvinceId) {
        const isTarget = prov.id === zoomedProvinceId;
        el.classList.toggle('is-zoom-target', isTarget);
        el.classList.toggle('is-zoom-dimmed', !isTarget);
        el.classList.remove('is-region-active');
        if (isTarget) {
          el.setAttribute('fill', reg ? reg.activeFill : '#453322');
          // Hoist zoomed target province above all others so its full golden boundary is crisp
          activeProvGroup.appendChild(el);
        } else {
          el.setAttribute('fill', baseFill);
        }
      } else {
        el.classList.remove('is-zoom-target', 'is-zoom-dimmed');
        const isFocused = Boolean(reg && reg.id === focusedRegionId);
        el.classList.toggle('is-region-active', isFocused);
        el.setAttribute('fill', isFocused && reg ? reg.activeFill : baseFill);
        if (isFocused) {
          activeProvGroup.appendChild(el);
        } else if (!reg && el.parentNode !== baseProvGroup) {
          baseProvGroup.appendChild(el);
        }
      }
    }

    for (const reg of ARCHITECTURAL_REGIONS) {
      const beaconG = beaconElsByRegion.get(reg.id);
      if (beaconG) {
        beaconG.classList.toggle('is-selected', !zoomedProvinceId && reg.id === focusedRegionId);
      }
    }
  }

  function zoomToProvince(provId) {
    const prov = provinceById.get(provId);
    if (!prov) return;

    zoomedProvinceId = provId;
    modalEl.classList.add('is-province-zoomed');

    const reg = provinceToRegion.get(provId);
    if (reg) {
      focusedRegionId = reg.id;
      activeFilterRegionId = reg.id;
      renderRegionTabs();
      renderHallList();
    }

    const targetVb = computeProvinceTargetViewBox(provId);
    updateProvinceVisualStyles();
    renderProvinceDetailSvg(provId, targetVb);
    animateViewBoxTo(targetVb, 420);

    const details = PROVINCE_DETAILS[provId];
    stageEyebrow.textContent = reg
      ? `全国舆图 / ${details ? details.fullNameZh : prov.nameZh} · ${reg.labelZh}流派`
      : `全国舆图 / ${details ? details.fullNameZh : prov.nameZh} · 省区风貌`;
    stageHeadline.textContent = details ? details.fullNameZh : prov.nameZh;
    stageHint.textContent = '点击地图展馆标点进入三维展厅 · 点击相邻省份切换查看 · 按 Esc 返回全图';

    renderPopover();
  }

  function resetToNationalView({ instant = false } = {}) {
    zoomedProvinceId = null;
    modalEl.classList.remove('is-province-zoomed');
    provDetailLayer.innerHTML = '';

    stageEyebrow.textContent = `${toZhCount(ARCHITECTURAL_REGIONS.length)}大地域流派 · ${toZhCount(EXHIBITION_HALLS.length)}座三维数字展馆`;
    stageHeadline.textContent = '华夏古建营造舆图';
    stageHint.textContent = '点击任意省份放大查看细节 · 点击展馆信标黑幕转场跳转 · 按 Esc 返回';

    updateProvinceVisualStyles();
    animateViewBoxTo({ ...BASE_VB }, instant ? 0 : 380);
    renderPopover();
  }

  zoomBackBtn.addEventListener('click', () => {
    activeFilterRegionId = 'all';
    renderRegionTabs();
    renderHallList();
    resetToNationalView();
  });

  // =========================================================================
  // 5. Synchronization & Interactive Handlers
  // =========================================================================
  function getPrimaryProvinceForRegion(reg) {
    const regHalls = hallsByRegion.get(reg.id) || [];
    if (regHalls.length > 0 && regHalls[0].provinceId) {
      return regHalls[0].provinceId;
    }
    return reg.provinces[0] || null;
  }

  function handleRegionBeaconClick(reg) {
    const primaryProvId = getPrimaryProvinceForRegion(reg);
    if (primaryProvId) {
      zoomToProvince(primaryProvId);
      return;
    }
    setFocusedRegion(reg.id);
    activeFilterRegionId = reg.id;
    renderRegionTabs();
    renderHallList();
  }

  function setFocusedRegion(regionId) {
    if (!regionId) return;
    focusedRegionId = regionId;
    if (!zoomedProvinceId) {
      updateProvinceVisualStyles();
      renderPopover();
    }
  }

  function renderPopover() {
    if (zoomedProvinceId) {
      const prov = provinceById.get(zoomedProvinceId);
      const details = PROVINCE_DETAILS[zoomedProvinceId];
      const reg = provinceToRegion.get(zoomedProvinceId);
      const provHalls = hallsByProvince.get(zoomedProvinceId) || [];
      const regionHalls = reg ? hallsByRegion.get(reg.id) || [] : [];

      popoverEl.classList.add('is-province-detail');
      popoverTitle.textContent = details ? details.fullNameZh : prov ? prov.nameZh : '';
      popoverMeta.textContent = reg
        ? `${reg.labelZh}流派 · ${provHalls.length > 0 ? `本省 ${provHalls.length} 馆` : `流派 ${regionHalls.length} 馆`}`
        : '传统古建省区';

      const capText = details
        ? `省会/首府 ${details.capitalZh} · ${formatLonLat(details.capitalLonLat)}`
        : '';
      popoverSubmeta.textContent = capText;
      popoverDesc.textContent = details
        ? details.heritageNoteZh
        : reg
        ? reg.summaryZh
        : '中华传统建筑地域营造分布区。';
      popoverFeatures.textContent =
        details && details.featuresZh && details.featuresZh.length > 0
          ? `代表营造特征：${details.featuresZh.join(' · ')}`
          : '';

      popoverActions.innerHTML = '';

      // Show direct jump buttons for halls located in this province (or sister halls in the same school)
      const displayHalls = provHalls.length > 0 ? provHalls : regionHalls;
      if (displayHalls.length > 0) {
        const prefix = provHalls.length > 0 ? '进入展厅' : `${reg.labelZh}流派`;
        for (const hall of displayHalls) {
          const isCur = hall.id === currentHall.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = isCur ? 'atlas-popover-jump-btn is-current' : 'atlas-popover-jump-btn';
          btn.disabled = isCur;
          btn.textContent = isCur ? `${hall.shortNameZh}（当前）` : `${prefix} · ${hall.shortNameZh} →`;
          if (!isCur) {
            btn.addEventListener('click', () => navigateWithBlackCurtain(hall));
          }
          popoverActions.appendChild(btn);
        }
      } else {
        const note = document.createElement('span');
        note.className = 'atlas-popover-empty-note';
        note.textContent = '该省区三维展馆筹建中，可直接点击周边省份探索已开放展馆。';
        popoverActions.appendChild(note);
      }

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'atlas-popover-jump-btn is-secondary';
      backBtn.textContent = '返回全国全图';
      backBtn.addEventListener('click', () => {
        activeFilterRegionId = 'all';
        renderRegionTabs();
        renderHallList();
        resetToNationalView();
      });
      popoverActions.appendChild(backBtn);
      return;
    }

    // Default National Overview Popover
    popoverEl.classList.remove('is-province-detail');
    const reg =
      ARCHITECTURAL_REGIONS.find((r) => r.id === focusedRegionId) || ARCHITECTURAL_REGIONS[0];
    const regHalls = hallsByRegion.get(reg.id) || [];
    popoverTitle.textContent = `${reg.labelZh} · ${reg.fullTitleZh}`;
    popoverMeta.textContent = `收录 ${regHalls.length} 座展馆`;
    popoverSubmeta.textContent = '';
    popoverDesc.textContent = reg.summaryZh;
    popoverFeatures.textContent = '';

    popoverActions.innerHTML = '';
    for (const hall of regHalls) {
      const isCur = hall.id === currentHall.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isCur ? 'atlas-popover-jump-btn is-current' : 'atlas-popover-jump-btn';
      btn.disabled = isCur;
      btn.textContent = isCur ? `${hall.shortNameZh}（当前）` : `前往 · ${hall.shortNameZh}`;
      if (!isCur) {
        btn.addEventListener('click', () => navigateWithBlackCurtain(hall));
      }
      popoverActions.appendChild(btn);
    }

    const inspectBtn = document.createElement('button');
    inspectBtn.type = 'button';
    inspectBtn.className = 'atlas-popover-jump-btn is-secondary';
    inspectBtn.textContent = '放大省区细节';
    inspectBtn.addEventListener('click', () => {
      const primaryProvId = getPrimaryProvinceForRegion(reg);
      if (primaryProvId) zoomToProvince(primaryProvId);
    });
    popoverActions.appendChild(inspectBtn);
  }

  function renderRegionTabs() {
    regionTabsWrap.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className =
      activeFilterRegionId === 'all' ? 'atlas-region-tab is-active' : 'atlas-region-tab';
    allBtn.textContent = `全部 (${EXHIBITION_HALLS.length})`;
    allBtn.addEventListener('click', () => {
      activeFilterRegionId = 'all';
      renderRegionTabs();
      renderHallList();
      if (zoomedProvinceId) resetToNationalView();
    });
    regionTabsWrap.appendChild(allBtn);

    for (const reg of ARCHITECTURAL_REGIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        activeFilterRegionId === reg.id ? 'atlas-region-tab is-active' : 'atlas-region-tab';
      btn.textContent = reg.labelZh;
      btn.addEventListener('click', () => {
        activeFilterRegionId = reg.id;
        renderRegionTabs();
        renderHallList();
        const primaryProvId = getPrimaryProvinceForRegion(reg);
        if (primaryProvId) {
          zoomToProvince(primaryProvId);
        } else {
          setFocusedRegion(reg.id);
        }
      });
      regionTabsWrap.appendChild(btn);
    }
  }

  function matchesHallSearch(hall, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return true;
    const reg = ARCHITECTURAL_REGIONS.find((r) => r.id === hall.regionId);
    const prov = hall.provinceId ? provinceById.get(hall.provinceId) : null;
    const provDetail = hall.provinceId ? PROVINCE_DETAILS[hall.provinceId] : null;
    const haystack = [
      hall.titleZh,
      hall.shortNameZh,
      hall.eraZh,
      hall.locationZh,
      hall.essenceZh,
      hall.id,
      reg ? reg.labelZh : '',
      reg ? reg.fullTitleZh : '',
      prov ? prov.nameZh : '',
      provDetail ? provDetail.fullNameZh : '',
    ]
      .join(' ')
      .toLowerCase();

    const tokens = q.split(/\s+/).filter(Boolean);
    return tokens.every((tok) => haystack.includes(tok));
  }

  function syncSearchControls() {
    const hasQuery = searchQuery.trim().length > 0;
    searchClearBtn.hidden = !hasQuery;
    searchKeyhint.hidden = hasQuery || document.activeElement === searchInput;
  }

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    syncSearchControls();
    renderHallList();
  });
  searchInput.addEventListener('focus', syncSearchControls);
  searchInput.addEventListener('blur', syncSearchControls);
  searchClearBtn.addEventListener('click', () => {
    searchQuery = '';
    searchInput.value = '';
    syncSearchControls();
    renderHallList();
    searchInput.focus();
  });

  function renderHallList() {
    hallListWrap.innerHTML = '';
    const regionFiltered =
      activeFilterRegionId === 'all'
        ? EXHIBITION_HALLS
        : EXHIBITION_HALLS.filter((h) => h.regionId === activeFilterRegionId);
    const visibleHalls = regionFiltered.filter((h) => matchesHallSearch(h, searchQuery));

    if (visibleHalls.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'atlas-empty-state';
      emptyBox.innerHTML = `
        <p class="atlas-empty-title">未找到匹配的古建展馆或营造流派</p>
        <p class="atlas-empty-sub">可尝试检索「唐」「宋」「斗拱」「桥」「山西」或切换全部分类。</p>
      `;
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'atlas-empty-reset-btn';
      resetBtn.textContent = '清空筛选与检索条件';
      resetBtn.addEventListener('click', () => {
        searchQuery = '';
        searchInput.value = '';
        activeFilterRegionId = 'all';
        syncSearchControls();
        renderRegionTabs();
        renderHallList();
        if (zoomedProvinceId) resetToNationalView();
      });
      emptyBox.appendChild(resetBtn);
      hallListWrap.appendChild(emptyBox);
      return;
    }

    for (const hall of visibleHalls) {
      const reg = ARCHITECTURAL_REGIONS.find((r) => r.id === hall.regionId);
      const isCur = hall.id === currentHall.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = isCur ? 'atlas-hall-card is-current' : 'atlas-hall-card';
      card.innerHTML = `
        <div class="atlas-hall-top">
          <span class="atlas-hall-name">${hall.titleZh}</span>
          <span class="atlas-hall-action">${isCur ? '当前展厅' : '进入展厅 →'}</span>
        </div>
        <div class="atlas-hall-meta">${reg ? reg.labelZh : ''} · ${hall.locationZh} · ${hall.eraZh}</div>
        <p class="atlas-hall-essence">${hall.essenceZh}</p>
      `;
      card.addEventListener('pointerenter', () => {
        if (!zoomedProvinceId) setFocusedRegion(hall.regionId);
      });
      if (!isCur) {
        card.addEventListener('click', () => navigateWithBlackCurtain(hall));
      }
      hallListWrap.appendChild(card);
    }
  }

  function openAtlasModal() {
    isOpen = true;
    document.body.classList.add('atlas-modal-open');
    activeFilterRegionId = 'all';
    searchQuery = '';
    searchInput.value = '';
    syncSearchControls();
    focusedRegionId = currentHall.regionId;
    resetToNationalView({ instant: true });
    renderRegionTabs();
    renderHallList();
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  }

  function closeAtlasModal() {
    if (!isOpen) return;
    isOpen = false;
    document.body.classList.remove('atlas-modal-open');
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
  }

  closeBtn.addEventListener('click', closeAtlasModal);
  stageCloseBtn.addEventListener('click', closeAtlasModal);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeAtlasModal();
  });

  // =========================================================================
  // 6. Wire Header Trigger, Landing Intro Button & Keyboard Shortcuts
  // =========================================================================
  document.querySelectorAll('[data-atlas-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openAtlasModal();
    });
  });

  function enhanceLandingIntroActions() {
    const actionsRow = document.querySelector('#museum-landing-intro .fc-landing-actions');
    if (actionsRow && !actionsRow.querySelector('.fc-landing-atlas-btn')) {
      const atlasBtn = document.createElement('button');
      atlasBtn.type = 'button';
      atlasBtn.className = 'fc-landing-atlas-btn';
      atlasBtn.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
          <line x1="9" y1="3" x2="9" y2="18" />
          <line x1="15" y1="6" x2="15" y2="21" />
        </svg>
        <span>营造舆图</span>
      `;
      atlasBtn.addEventListener('click', () => openAtlasModal());
      actionsRow.insertBefore(atlasBtn, actionsRow.children[1] || null);
    }

    document.querySelectorAll('a.fc-landing-secondary-link, a.museum-route-link').forEach((link) => {
      if (link.dataset.curtainWired === '1') return;
      link.dataset.curtainWired = '1';
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const href = link.getAttribute('href');
        if (!href) return;
        e.preventDefault();
        navigateWithBlackCurtain(href);
      });
    });
  }

  enhanceLandingIntroActions();
  const uiRoot = document.getElementById('museum-ui-root');
  if (uiRoot) {
    const obs = new MutationObserver(() => enhanceLandingIntroActions());
    obs.observe(uiRoot, { childList: true, subtree: true });
  }

  // Capture-phase keydown: Escape clears search / exits province zoom / closes Atlas cleanly;
  // blocks hall-level shortcuts while Atlas modal is open
  window.addEventListener(
    'keydown',
    (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName : '';
      const isFormField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

      if (e.key === 'Escape' && isOpen) {
        e.stopPropagation();
        e.preventDefault();
        if (searchQuery.trim().length > 0) {
          searchQuery = '';
          searchInput.value = '';
          syncSearchControls();
          renderHallList();
          return;
        }
        if (document.activeElement === searchInput) {
          searchInput.blur();
          closeBtn.focus();
          return;
        }
        if (zoomedProvinceId) {
          activeFilterRegionId = 'all';
          renderRegionTabs();
          renderHallList();
          resetToNationalView();
        } else {
          closeAtlasModal();
        }
        return;
      }

      if (isFormField) return;

      if (isOpen && e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        if (isSidebarCollapsed) setSidebarCollapsed(false);
        searchInput.focus();
        return;
      }

      if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        if (isOpen) closeAtlasModal();
        else openAtlasModal();
        return;
      }

      // Shield background 3D hall shortcuts when Atlas modal is open
      if (isOpen && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const lower = e.key.toLowerCase();
        if (
          lower === ' ' ||
          lower === 'h' ||
          lower === 't' ||
          lower === 'z' ||
          lower === 'arrowleft' ||
          lower === 'arrowright'
        ) {
          e.stopPropagation();
        }
      }
    },
    true
  );

  // Bubble-phase unified hall ergonomics across all 27 exhibitions (`T` 天光四时 · `Z` 纯净视角)
  window.addEventListener('keydown', (e) => {
    if (isOpen || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

    const lower = e.key.toLowerCase();
    if (lower === 't') {
      const moodBtn = document.querySelector('.fc-mood-btn');
      if (moodBtn) {
        e.preventDefault();
        moodBtn.click();
      }
    } else if (lower === 'z' && !document.body.classList.contains('landing-intro-active')) {
      if (document.body.classList.contains('zen-mode')) {
        const exitBtn = document.getElementById('btn-zen-exit');
        if (exitBtn) {
          e.preventDefault();
          exitBtn.click();
        }
      } else {
        const enterBtn = document.querySelector('[id$="-btn-zen"]');
        if (enterBtn) {
          e.preventDefault();
          enterBtn.click();
        }
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMuseumAtlasNavigation, { once: true });
} else {
  initMuseumAtlasNavigation();
}
