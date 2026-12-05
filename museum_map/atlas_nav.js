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
  detectCurrentHallId,
} from './atlas_data.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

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

function initMuseumAtlasNavigation() {
  if (document.getElementById('museum-atlas-modal')) return;

  const currentHallId = detectCurrentHallId(window.location.pathname);
  const currentHall =
    EXHIBITION_HALLS.find((h) => h.id === currentHallId) || EXHIBITION_HALLS[0];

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
  let activeFilterRegionId = 'all';
  let focusedRegionId = currentHall.regionId;

  const modalEl = document.createElement('div');
  modalEl.id = 'museum-atlas-modal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-label', '华夏古建营造舆图与展厅地理导览');
  modalEl.setAttribute('aria-hidden', 'true');

  modalEl.innerHTML = `
    <div class="atlas-layout">
      <section class="atlas-map-stage" aria-label="中国古建筑流派地理分布图">
        <div class="atlas-stage-topbar">
          <div class="atlas-brand-block">
            <span class="atlas-eyebrow">${toZhCount(ARCHITECTURAL_REGIONS.length)}大地域流派 · ${toZhCount(EXHIBITION_HALLS.length)}座三维数字展馆</span>
            <h2 class="atlas-headline">华夏古建营造舆图</h2>
          </div>
        </div>
        <div class="atlas-svg-wrap" id="atlas-svg-mount"></div>
        <div class="atlas-map-popover" id="atlas-map-popover">
          <div class="atlas-popover-header">
            <span class="atlas-popover-title" id="atlas-popover-title"></span>
            <span class="atlas-popover-meta" id="atlas-popover-meta"></span>
          </div>
          <p class="atlas-popover-desc" id="atlas-popover-desc"></p>
          <div class="atlas-popover-actions" id="atlas-popover-actions"></div>
        </div>
        <div class="atlas-stage-hint">点击地图流派信标或右侧名录即可黑幕转场跳转 · 按 Esc 返回</div>
      </section>

      <aside class="atlas-sidebar" aria-label="古建筑展厅名录">
        <div class="atlas-sidebar-header">
          <div class="atlas-sidebar-heading">
            <span class="atlas-sidebar-kicker">当前所在 · ${currentHall.shortNameZh}</span>
            <h3 class="atlas-sidebar-title">地域营造名录</h3>
          </div>
          <button type="button" class="atlas-close-btn" id="atlas-close-btn" aria-label="关闭营造舆图">
            <span>返回展厅</span>
          </button>
        </div>
        <div class="atlas-region-tabs" id="atlas-region-tabs" role="tablist" aria-label="按建筑流派筛选"></div>
        <div class="atlas-hall-list" id="atlas-hall-list"></div>
      </aside>
    </div>
  `;
  document.body.appendChild(modalEl);

  const svgMount = modalEl.querySelector('#atlas-svg-mount');
  const popoverTitle = modalEl.querySelector('#atlas-popover-title');
  const popoverMeta = modalEl.querySelector('#atlas-popover-meta');
  const popoverDesc = modalEl.querySelector('#atlas-popover-desc');
  const popoverActions = modalEl.querySelector('#atlas-popover-actions');
  const closeBtn = modalEl.querySelector('#atlas-close-btn');
  const regionTabsWrap = modalEl.querySelector('#atlas-region-tabs');
  const hallListWrap = modalEl.querySelector('#atlas-hall-list');

  // Build SVG Map (`CHINA_MAP_VIEWBOX`)
  const svg = createSvgEl('svg', {
    viewBox: CHINA_MAP_VIEWBOX,
    class: 'atlas-china-svg',
    role: 'img',
    'aria-label': `中国${toZhCount(ARCHITECTURAL_REGIONS.length)}大古建筑流派地理舆图`,
  });

  // 2.1 Surrounding East/Central Asian geographical context hairlines
  const contextGroup = createSvgEl('g', { 'aria-hidden': 'true' });
  for (const d of CHINA_CONTEXT_PATHS) {
    contextGroup.appendChild(createSvgEl('path', { d, class: 'atlas-context-line' }));
  }
  svg.appendChild(contextGroup);

  // 2.2 34 Chinese Provincial Polygons (inactive base layer + interactive region layer on top for crisp gold borders)
  const baseProvGroup = createSvgEl('g');
  const activeProvGroup = createSvgEl('g');
  const provincePathsByRegion = new Map();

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
    titleEl.textContent = reg ? `${prov.nameZh} · ${reg.fullTitleZh}` : prov.nameZh;
    pathEl.appendChild(titleEl);

    if (reg) {
      if (!provincePathsByRegion.has(reg.id)) provincePathsByRegion.set(reg.id, []);
      provincePathsByRegion.get(reg.id).push({ el: pathEl, reg });

      pathEl.addEventListener('pointerenter', () => setFocusedRegion(reg.id));
      pathEl.addEventListener('click', () => handleRegionMapClick(reg));
      activeProvGroup.appendChild(pathEl);
    } else {
      baseProvGroup.appendChild(pathEl);
    }
  }
  svg.appendChild(baseProvGroup);
  svg.appendChild(activeProvGroup);

  // 2.3 South China Sea Islands Inset (`南海诸岛` in lower-right corner)
  const scsGroup = createSvgEl('g', { transform: 'translate(682, 466)', 'aria-hidden': 'true' });
  scsGroup.appendChild(
    createSvgEl('rect', { x: 0, y: 0, width: 86, height: 102, rx: 2, class: 'atlas-scs-box' })
  );
  // Hainan & South China Sea Nine-Dash / Island reef dots inside inset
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
  svg.appendChild(scsGroup);

  // 2.4 Subtle Sub-Pin Dots for Multi-Hall Regions (`京派` 3 halls, `晋派` 3 halls)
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
  svg.appendChild(subDotsGroup);

  // 2.5 9 Architectural School Concentric Ripple Beacons + Callout Plaques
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
      'aria-label': `${reg.labelZh}流派（共${regHalls.length}座展馆）`,
    });

    // 3 Concentric Heritage Ripple Rings (matching reference image!)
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
    // Glowing Core Medallion
    g.appendChild(
      createSvgEl('circle', {
        cx: bx,
        cy: by,
        r: 6.8,
        fill: reg.beaconColor,
        class: 'atlas-beacon-core',
      })
    );

    // Callout Plaque (`丝路`, `京派 · 3`, `晋派 · 3`, `徽派`, `闽客`, etc.)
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

    g.addEventListener('pointerenter', () => setFocusedRegion(reg.id));
    g.addEventListener('focus', () => setFocusedRegion(reg.id));
    g.addEventListener('click', (e) => {
      e.stopPropagation();
      handleRegionMapClick(reg);
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleRegionMapClick(reg);
      }
    });

    beaconsGroup.appendChild(g);
    beaconElsByRegion.set(reg.id, g);
  }
  svg.appendChild(beaconsGroup);
  svgMount.appendChild(svg);

  // =========================================================================
  // 3. Synchronization & Interactive Handlers
  // =========================================================================
  function handleRegionMapClick(reg) {
    const regHalls = hallsByRegion.get(reg.id) || [];
    setFocusedRegion(reg.id);
    if (regHalls.length === 1) {
      const target = regHalls[0];
      if (target.id !== currentHall.id) {
        navigateWithBlackCurtain(target);
        return;
      }
    }
    // Multi-monument region (`京派` / `晋派`) or clicking current region: filter right list & focus popover buttons!
    activeFilterRegionId = reg.id;
    renderRegionTabs();
    renderHallList();
  }

  function setFocusedRegion(regionId) {
    if (!regionId) return;
    focusedRegionId = regionId;

    for (const reg of ARCHITECTURAL_REGIONS) {
      const isFocused = reg.id === focusedRegionId;
      const provItems = provincePathsByRegion.get(reg.id) || [];
      for (const item of provItems) {
        item.el.classList.toggle('is-region-active', isFocused);
        item.el.setAttribute('fill', isFocused ? reg.activeFill : reg.fill);
        if (isFocused) {
          // Hoist active province path to end of activeProvGroup so its golden outline renders completely unoccluded!
          activeProvGroup.appendChild(item.el);
        }
      }
      const beaconG = beaconElsByRegion.get(reg.id);
      if (beaconG) {
        beaconG.classList.toggle('is-selected', isFocused);
      }
    }

    renderPopover();
  }

  function renderPopover() {
    const reg =
      ARCHITECTURAL_REGIONS.find((r) => r.id === focusedRegionId) || ARCHITECTURAL_REGIONS[0];
    const regHalls = hallsByRegion.get(reg.id) || [];
    popoverTitle.textContent = `${reg.labelZh} · ${reg.fullTitleZh}`;
    popoverMeta.textContent = `收录 ${regHalls.length} 座展馆`;
    popoverDesc.textContent = reg.summaryZh;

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
        setFocusedRegion(reg.id);
        renderRegionTabs();
        renderHallList();
      });
      regionTabsWrap.appendChild(btn);
    }
  }

  function renderHallList() {
    hallListWrap.innerHTML = '';
    const visibleHalls =
      activeFilterRegionId === 'all'
        ? EXHIBITION_HALLS
        : EXHIBITION_HALLS.filter((h) => h.regionId === activeFilterRegionId);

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
      card.addEventListener('pointerenter', () => setFocusedRegion(hall.regionId));
      if (!isCur) {
        card.addEventListener('click', () => navigateWithBlackCurtain(hall));
      }
      hallListWrap.appendChild(card);
    }
  }

  function openAtlasModal() {
    isOpen = true;
    activeFilterRegionId = 'all';
    setFocusedRegion(currentHall.regionId);
    renderRegionTabs();
    renderHallList();
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  }

  function closeAtlasModal() {
    if (!isOpen) return;
    isOpen = false;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
  }

  closeBtn.addEventListener('click', closeAtlasModal);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeAtlasModal();
  });

  // =========================================================================
  // 4. Wire Header Trigger, Landing Intro Button & Keyboard Shortcuts
  // =========================================================================
  document.querySelectorAll('[data-atlas-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openAtlasModal();
    });
  });

  // Upgrade Landing Intro Actions (`#museum-landing-intro .fc-landing-actions`):
  // Add an explicit `营造舆图` button and ensure any secondary hall link uses smooth black-curtain fade!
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

  // Run immediately & observe `#museum-ui-root` once in case landing card mounts after this script
  enhanceLandingIntroActions();
  const uiRoot = document.getElementById('museum-ui-root');
  if (uiRoot) {
    const obs = new MutationObserver(() => enhanceLandingIntroActions());
    obs.observe(uiRoot, { childList: true, subtree: true });
  }

  // Capture-phase keydown so Escape closes the Atlas cleanly without triggering Zen exit underneath
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape' && isOpen) {
        e.stopPropagation();
        e.preventDefault();
        closeAtlasModal();
      } else if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (isOpen) closeAtlasModal();
        else openAtlasModal();
      }
    },
    true
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMuseumAtlasNavigation, { once: true });
} else {
  initMuseumAtlasNavigation();
}
