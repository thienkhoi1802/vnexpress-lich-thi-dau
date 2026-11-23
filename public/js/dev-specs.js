/* Công cụ Specs cho DEV: bật chế độ soi, di chuột (hoặc chạm) vào một vùng để thấy tên + mã specs,
   bấm để mở bảng đặc tả của vùng đó. Dữ liệu ở dev-specs-data.js.
   Phím: Alt+S bật/tắt · Esc đóng · ←/→ vùng trước/sau · L hiện nhãn mọi vùng · P danh sách vùng của trang. */
(function () {
  'use strict';
  const DATA = window.VNE_SPECS;
  if (!DATA || document.getElementById('vs-launch')) return;
  let previewPanel = null;
  if (window.top !== window) {
    try {
      if (window.frameElement?.id !== 'framePhone' || !['/mobile-preview.html', '/specs-preview.html'].includes(window.parent.location.pathname) ||
          !window.parent.document.body.classList.contains('is-mobile-specs')) return;
      previewPanel = window.parent.document.getElementById('mobile-specs-panel');
    } catch (e) { return; }
    if (!previewPanel) return;
  }
  const page = DATA.pages.find(p => p.match.test(location.pathname));
  if (!page) return;

  const STATUS = { ok: 'Đã chạy', sim: 'Mô phỏng', hidden: 'Đang ẩn', bug: 'Có lỗi đã biết' };
  const TAB_NAMES = { 'tong-quan': 'Tab Tổng quan', 'lich-thi-dau': 'Tab Lịch thi đấu', 'ket-qua': 'Tab Kết quả', 'bang-xep-hang': 'Tab Bảng xếp hạng',
    'doi-hinh': 'Tab Đội hình', 'tin-tuc': 'Tab Tin tức', 'ket-qua-gan-day': 'Tab Phong độ', 'doi-hinh-ra-san': 'Tab Đội hình', 'tran-lien-quan': 'Tab Trận liên quan',
    'dien-bien': 'Tab Diễn biến', 'thong-ke': 'Tab Thống kê', 'tuong-thuat': 'Tab Tường thuật', 'tong-thuat': 'Tab Tổng thuật' };
  const SEV = { hi: 'Cao', mid: 'Trung', lo: 'Thấp' };
  const regions = page.regions.map((r, i) => Object.assign({ n: i + 1 }, r));
  const readingGuide = page.readingGuide || [];
  const regionsByKey = new Map(regions.map(r => [r.key, r]));
  const guideEntry = r => readingGuide.find(entry => entry.key === r.key);
  const guideRelated = [...new Set(readingGuide.flatMap(entry => entry.related))];
  const guideOverview = readingGuide.map(entry => regionsByKey.get(entry.key));
  const otherRegions = regions.filter(r => !guideEntry(r) && !guideRelated.includes(r.key));
  if (previewPanel) {
    const parentStyle = previewPanel.ownerDocument.querySelector('link[href^="/css/dev-specs.css"]');
    const currentStyle = document.querySelector('link[href^="/css/dev-specs.css"]');
    if (parentStyle && currentStyle && parentStyle.href !== currentStyle.href) parentStyle.href = currentStyle.href;
  }
  const state = { on: false, labels: false, panel: null, sel: null, hover: null, raf: 0 };

  // ---------- DOM helper (không dùng innerHTML) ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  const icon = (name, size) => h('vds-icon', { name, size: size || null, 'aria-hidden': 'true' });
  const ui = (el) => { el.setAttribute('data-vs-ui', ''); return el; };
  const isUi = node => !!(node && node.closest && node.closest('[data-vs-ui]'));
  const docUrl = id => `${DATA.doc}#${id}`;
  const isMobile = () => matchMedia('(max-width: 768px)').matches;
  const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  // ---------- Tìm vùng ----------
  const visible = el => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.01;
  };
  const firstVisible = r => [...document.querySelectorAll(r.sel)].find(visible) || null;
  // Vùng lặp lại (hàng trận, ngày…): ưu tiên bản đang nằm trong màn hình.
  const inView = el => { const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth; };
  // Trang Lịch có ~2.000 hàng trận: đo khung trước (rẻ), chỉ đọc style khi đã nằm trong màn hình, dừng ở bản đầu tiên thấy được phần đầu.
  const firstInView = r => {
    let fallback = null;
    for (const el of document.querySelectorAll(r.sel)) {
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2 || b.bottom <= 0 || b.right <= 0 || b.left >= innerWidth) continue;
      if (b.top >= innerHeight) break;
      if (!visible(el)) continue;
      if (b.top >= 0) return el;
      fallback = fallback || el;
    }
    return fallback;
  };
  function regionAt(node) {
    for (let el = node; el && el !== document.documentElement; el = el.parentElement) {
      if (isUi(el)) return null;
      for (let i = regions.length - 1; i >= 0; i--) if (el.matches(regions[i].sel)) return { r: regions[i], el };
    }
    return null;
  }
  function ancestors(hit) {
    const out = [];
    for (let el = hit.el.parentElement; el && el !== document.body; el = el.parentElement) {
      const r = regions.find(x => el.matches(x.sel));
      if (r && !out.some(o => o.r === r)) out.unshift({ r, el });
    }
    return out;
  }

  // Đáy của các thanh dính/cố định ở đầu màn hình (header gọn, tab, thanh ngày…) để không cuộn vùng vào dưới chúng.
  function stickyBottom() {
    let bottom = 0;
    for (let y = 2; y < innerHeight * 0.5; y += 8) {
      const el = document.elementFromPoint(innerWidth / 2, y);
      let pinned = false;
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (isUi(n)) { pinned = true; break; }
        const pos = getComputedStyle(n).position;
        if (pos === 'sticky' || pos === 'fixed') { pinned = true; bottom = Math.max(bottom, n.getBoundingClientRect().bottom, el.getBoundingClientRect().bottom); break; } // con có thể tràn khỏi khung cha dính
      }
      if (!pinned) break;
    }
    return bottom;
  }

  // ---------- Khung soi ----------
  const hl = ui(h('div', { class: 'vs-hl', hidden: true, 'aria-hidden': 'true' }, h('span', { class: 'vs-tag vds-text-microcopy-label-bold-sm' })));
  const sel = ui(h('div', { class: 'vs-sel', hidden: true, 'aria-hidden': 'true' }, h('span', { class: 'vs-tag vds-text-microcopy-label-bold-sm' })));
  const pins = ui(h('div', { class: 'vs-pins', hidden: true }));
  function fillTag(box, hit) {
    const rect = hit.el.getBoundingClientRect();
    box.querySelector('.vs-tag').replaceChildren(
      h('span', { class: 'vs-tag-id' }, hit.r.id), guideEntry(hit.r)?.label || hit.r.name,
      h('span', { class: 'vs-tag-size' }, `${Math.round(rect.width)}×${Math.round(rect.height)}`));
  }
  function place(box, el) {
    const r = el.getBoundingClientRect();
    box.style.setProperty('--vs-x', `${Math.round(r.left)}px`);
    box.style.setProperty('--vs-y', `${Math.round(r.top)}px`);
    box.style.setProperty('--vs-w', `${Math.round(r.width)}px`);
    box.style.setProperty('--vs-h', `${Math.round(r.height)}px`);
    box.classList.toggle('is-flip', r.top < 30);
  }
  function tick() {
    state.raf = 0;
    if (state.hover && !hl.hidden) place(hl, state.hover.el);
    if (state.sel && !sel.hidden) { if (state.sel.el.isConnected) place(sel, state.sel.el); else sel.hidden = true; }
    if (!pins.hidden) placePins();
  }
  const schedule = () => { if (!state.raf) state.raf = requestAnimationFrame(tick); };

  // ---------- Nhãn ghim ----------
  function buildPins() {
    const pinned = state.labels ? regions : readingGuide.map(entry => regions.find(r => r.key === entry.key));
    pins.replaceChildren(...pinned.map(r => {
      const entry = guideEntry(r);
      const label = entry?.label || r.name;
      const pin = h('button', { type: 'button', class: `vs-pin vds-text-microcopy-label-bold-xs is-${r.status}`, 'data-key': r.key, 'aria-label': `${label} (${r.id})`, onclick: e => { e.stopPropagation(); select(r, firstInView(r)); } },
        h('span', { class: 'vs-pin-n' }, state.labels ? r.n : readingGuide.indexOf(entry) + 1),
        !state.labels && h('span', null, label),
        state.labels && h('span', { class: 'vs-pin-name' }, `${label} · ${r.id}`));
      pin.addEventListener('mouseenter', () => { const el = firstInView(r); if (el) showHover({ r, el }); });
      pin.addEventListener('mouseleave', () => hideHover());
      pin.addEventListener('focus', () => { const el = firstInView(r); if (el) showHover({ r, el }); });
      pin.addEventListener('blur', hideHover);
      return pin;
    }));
    placePins();
  }
  function placePins() {
    const used = [];
    for (const pin of pins.children) {
      const r = regions.find(x => x.key === pin.dataset.key);
      const el = firstInView(r);
      pin.hidden = !el;
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const width = pin.offsetWidth;
      const centered = r.key === 'match-order';
      const left = centered ? (Math.max(0, rect.left) + Math.min(innerWidth, rect.right) - width) / 2 : rect.left + 4;
      const top = centered ? (Math.max(0, rect.top) + Math.min(innerHeight, rect.bottom) - pin.offsetHeight) / 2 : rect.top + 4;
      const x = Math.max(4, Math.min(left, innerWidth - width - 4));
      let y = Math.max(4, top);
      while (used.some(([left, top, right]) => x < right && x + width > left && Math.abs(top - y) < 26)) y += 28;
      used.push([x, y, x + width]);
      pin.style.setProperty('--vs-x', `${Math.round(x)}px`);
      pin.style.setProperty('--vs-y', `${Math.round(y)}px`);
    }
  }
  function setLabels(on) {
    state.labels = on;
    pins.hidden = !on && !(state.on && readingGuide.length && !isMobile());
    labelBtn.setAttribute('aria-pressed', String(on));
    if (!pins.hidden) buildPins();
  }

  // ---------- Hover / chọn ----------
  function showHover(hit) {
    state.hover = hit;
    fillTag(hl, hit);
    hl.hidden = false;
    place(hl, hit.el);
  }
  function hideHover() { state.hover = null; hl.hidden = true; }
  const searchIsOpen = () => document.getElementById('modal-filter-picker')?.classList.contains('open');
  const calendarPopup = '#cal-popover:not([hidden])';
  function onMove(e) {
    if (roundGuide || searchIsOpen() || e.target.closest(calendarPopup)) return hideHover();
    if (!state.on || isUi(e.target)) { if (!isUi(e.target)) hideHover(); return; }
    const hit = regionAt(e.target);
    if (!hit) return hideHover();
    if (state.hover && state.hover.el === hit.el) return;
    showHover(hit);
  }
  const favoriteManager = '#ltd-fav-manager-panel';
  const favoriteLogin = 'dialog.vne-auth[open] .vne-auth__body';
  function openFavoriteSpecs(key, el) {
    const r = regions.find(region => region.key === key);
    if (state.on && r && el) openRegion({ r, el });
  }
  function swallow(e) {
    if (roundGuide) return;
    if (state.on && !isUi(e.target) && panelDialog?.matches('dialog.vne-auth') && e.target.closest('dialog.vne-auth')) {
      if (e.type === 'click' && e.target.closest('[data-auth-continue]')) {
        requestAnimationFrame(() => {
          const region = regions.find(r => r.key === 'auth-dialog');
          const el = region && firstVisible(region);
          if (state.on && el) openRegion({ r: region, el });
        });
      }
      return;
    }
    if (state.on && !isUi(e.target) && regions.some(r => r.key === 'fav-manager')) {
      const opensManager = e.target.closest('[data-action="openFavManager"], [data-action="openMobileFavManager"], [data-action="openMobileFavoriteFilter"]');
      const inManager = e.target.closest(favoriteManager);
      const startsFollow = !window.vneAuth?.loggedIn && e.target.closest(
        '[data-action="railToggleFav"], [data-action="railToggleFavLeague"], .ltd-team-filter-star[data-action="toggleFavTeam"], [data-action="toggleFilterFavLeague"]');
      if (opensManager || inManager || startsFollow || e.target.closest('[data-action="openTeamFilter"], #ltd-team-filter[open]')) {
        if (e.type === 'click' && opensManager) requestAnimationFrame(() => {
          openFavoriteSpecs('fav-manager', document.querySelector(`dialog[open] ${favoriteManager}`));
        });
        if (e.type === 'click' && inManager && e.target.closest('[data-action="favManagerBack"]')) {
          requestAnimationFrame(() => { if (!document.querySelector(`dialog[open] ${favoriteManager}`)) closePanel(); });
        }
        if (e.type === 'click' && (startsFollow || (inManager &&
            e.target.closest('[data-fav-act="login"], [data-fav-act="toggle"], [data-fav-add]')))) {
          requestAnimationFrame(() => openFavoriteSpecs('fav-manager-login', document.querySelector(favoriteLogin)));
        }
        return;
      }
    }
    if (!state.on || state.pass || isUi(e.target) || searchIsOpen()) return;
    if (e.target.closest(`${calendarPopup}, #cal-backdrop`)) return;
    if (page.key === 'doi') {
      const toggle = e.target.closest('#tm-fixture-filter-toggle, #tm-results-filter-toggle');
      if (toggle) {
        if (e.type === 'click') requestAnimationFrame(() => {
          const dialog = document.getElementById(toggle.getAttribute('aria-controls'));
          const key = toggle.id === 'tm-fixture-filter-toggle' ? 'fx-filter-panel' : 'rs-filter-panel';
          const region = regionsByKey.get(key);
          if (state.on && dialog?.open && region) openRegion({ r: region, el: dialog });
        });
        return;
      }
      if (e.target.closest('.tm-fixture-filter-panel[open]')) return;
    }
    const hit = e.type === 'click' ? regionAt(e.target) : null;
    if (e.target.closest('#btn-calendar')) {
      if (hit?.r.key === 'calendar') {
        if (state.sel?.r !== hit.r) openRegion(hit);
        requestAnimationFrame(() => {
          if (state.sel?.r === hit.r) dock(document.querySelector(calendarPopup) || hit.el);
        });
      }
      return;
    }
    if (hit?.r.key === 'header-search') {
      openRegion(hit);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.type !== 'click') return;
    if (hit) openRegion(hit);
    else toast('Vùng này chưa có specs. Mở danh sách vùng của trang để xem các vùng đã có.');
  }
  // Vùng nằm ở tab khác: bấm hộ tab đó (cho lọt qua lớp chặn click) rồi chỉ vào vùng.
  function tabButton(tab) {
    return [...document.querySelectorAll(`[data-action="switchLeagueTab"][data-arg="${tab}"], .vne-md-tabs-bar a[href$="/${tab}"]`)].find(visible) || null;
  }
  function openTab(tab) {
    const btn = tabButton(tab);
    if (!btn) return false;
    state.pass = true;
    try { btn.click(); } finally { state.pass = false; }
    return true;
  }
  let tabSelection;
  function select(r, el) {
    clearTimeout(tabSelection);
    el ||= firstInView(r) || firstVisible(r);
    if (!el && r.tab && openTab(r.tab)) {
      el = firstInView(r) || firstVisible(r);
      if (!el) {
        tabSelection = setTimeout(() => openRegion({ r, el: firstInView(r) || firstVisible(r) }), 450);
        return;
      }
    }
    openRegion({ r, el });
  }

  // ---------- Panel ----------
  let panel = null;
  let panelDialog = null;
  let roundGuide = null;
  function closePanel() {
    clearTimeout(tabSelection);
    roundGuide?.stop(false);
    if (!panel) return;
    panel.remove(); panel = null; panelDialog = null; state.panel = null; state.sel = null; sel.hidden = true;
    syncSpecsLocation(null);
    pageBtn.setAttribute('aria-pressed', 'false');
  }
  function deviceSwitch() {
    return ui(h('div', { class: 'vs-device-switch', role: 'group', 'aria-label': 'Chế độ xem Specs',
      onclick: e => {
        const mode = e.target.closest('[data-spec-device]')?.dataset.specDevice;
        if (!mode || (mode === 'mobile') === !!previewPanel) return;
        const path = withParam('spec', new URLSearchParams(location.search).get('spec') || 'page');
        window.top.location.href = mode === 'mobile'
          ? '/specs-preview.html?' + new URLSearchParams({ path })
          : path;
      } },
      h('vds-button', { 'data-spec-device': 'desktop', size: 'sm', variant: 'ghost-on-color',
        'aria-pressed': String(!previewPanel) }, 'Desktop'),
      h('vds-button', { 'data-spec-device': 'mobile', size: 'sm', variant: 'ghost-on-color',
        'aria-pressed': String(!!previewPanel) }, 'Mobile')));
  }

  function mountPanel(label, head, body, foot, host) {
    roundGuide?.stop(false);
    const wasOpen = !!panel;
    if (panel) panel.remove();
    panel = ui(h('aside', { class: 'vs-panel', role: 'dialog', 'aria-label': label,
      onkeydown: previewPanel ? handleSpecsKey : null },
      h('div', { class: 'vs-panel-head' }, h('div', { class: 'vs-handle', 'aria-hidden': 'true' }), head),
      body, foot || null));
    if (wasOpen) panel.style.animation = 'none';
    panelDialog = host || null;
    (previewPanel || host || document.body).append(panel);
    if (previewPanel) window.parent.VDS?.renderTags(previewPanel);
    return panel;
  }
  const closeBtn = () => h('button', { type: 'button', class: 'vs-icon-btn', 'aria-label': 'Đóng bảng specs', title: 'Đóng (Esc)', onclick: closePanel }, icon('Dismiss__Regular__20', '20'));
  const statusChip = s => h('span', { class: `vs-chip vs-st-${s} vds-text-microcopy-label-bold-xs` }, h('span', { class: 'vs-dot' }), STATUS[s]);
  const idChip = id => h('a', { class: 'vs-chip vs-chip-mono', href: docUrl(id), target: '_blank', rel: 'noopener', title: `Mở ${id} trong specs đầy đủ` }, id, icon('Open__Regular__16', '16'));

  const REVIEW_STATUS = { pending: 'Chưa review', reviewing: 'Đang review', approved: 'Đã duyệt' };
  const reviewKey = r => `vne_specs_review:${page.key}:${r.key}`;
  function reviewStatus(r) {
    try {
      const value = localStorage.getItem(reviewKey(r));
      if (Object.hasOwn(REVIEW_STATUS, value)) return value;
    } catch (e) { /* Mặc định khi bộ nhớ trình duyệt không khả dụng. */ }
    return 'pending';
  }

  function reviewControl(r) {
    const current = h('span', { class: 'vds-text-microcopy-label-regular-xs', role: 'status' }, REVIEW_STATUS[reviewStatus(r)]);
    const options = h('div', { class: 'vs-review-options', id: 'vs-review-options', role: 'group', 'aria-label': 'Trạng thái duyệt Specs', hidden: true },
      Object.entries(REVIEW_STATUS).map(([value, label]) => h('vds-button', {
        size: 'sm', variant: 'contained-bordered', 'data-review-choice': value, 'aria-pressed': String(value === reviewStatus(r))
      }, label)));
    return h('div', { class: 'vs-review', onclick: event => {
      const trigger = event.currentTarget.querySelector('[data-review-trigger]');
      if (event.target.closest('[data-review-trigger]')) {
        options.hidden = !options.hidden;
        trigger.setAttribute('aria-expanded', String(!options.hidden));
        return;
      }
      const choice = event.target.closest('[data-review-choice]');
      if (!choice) return;
      const value = choice.dataset.reviewChoice;
      try {
        localStorage.setItem(reviewKey(r), value);
      } catch (e) {
        toast('Trình duyệt không lưu được trạng thái review.');
        return;
      }
      current.textContent = REVIEW_STATUS[value];
      for (const option of options.querySelectorAll('[data-review-choice]')) {
        option.setAttribute('aria-pressed', String(option === choice));
      }
      options.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus();
    } },
      h('div', { class: 'vs-review-state' }, current,
        h('vds-button', { size: 'sm', variant: 'ghost', 'data-review-trigger': true,
          'aria-expanded': 'false', 'aria-controls': options.id, 'aria-label': 'Đổi trạng thái review Specs' }, 'Đổi trạng thái')),
      options);
  }

  function copyBtn(text, label) {
    const b = h('button', { type: 'button', class: 'vs-code', title: 'Bấm để chép', 'aria-label': `Chép ${label || text}` }, h('span', null, text), icon('ClipboardText__Regular__16', '16'));
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); } catch (e) { return toast('Trình duyệt chặn chép, hãy chọn và chép tay.'); }
      // vds-components.js thay <vds-icon> bằng <svg>, nên đổi icon bằng cách thay cả phần tử.
      b.classList.add('is-done'); b.lastElementChild.replaceWith(icon('Checkmark__Regular__16', '16'));
      setTimeout(() => { b.classList.remove('is-done'); b.lastElementChild.replaceWith(icon('ClipboardText__Regular__16', '16')); }, 1400);
    });
    return b;
  }
  const sec = (title, iconName, ...kids) => h('section', { class: 'vs-sec' }, h('h3', { class: 'vs-sec-h vds-text-heading-sm' }, icon(iconName, '16'), title), ...kids);
  const specText = item => (Array.isArray(item) ? item : [item]).map(part => typeof part === 'string' ? part :
      h('a', {
        href: (part.selectedTarget && state.sel?.el.querySelector(part.selectedTarget)?.getAttribute('href'))
          || (part.targetSelector && document.querySelector(part.targetSelector)?.getAttribute('href')) || part.href,
        target: part.inlineTopic ? null : '_blank', rel: 'noopener',
        onclick: part.inlineTopic && (event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const detail = event.currentTarget.closest('.vs-panel')?.querySelector(`details[data-spec-topic="${part.inlineTopic}"]`);
          if (!detail) return;
          event.preventDefault();
          detail.open = true;
          const summary = detail.querySelector('summary');
          summary.focus({ preventScroll: true });
          summary.scrollIntoView({ block: 'nearest', behavior: smooth() });
        })
      }, part.label));
  const sectionItem = item => h('li', null, h('span', null, specText(item)));
  // flow: true → các bước của luồng, đánh số theo thứ tự.
  function specTable(title, columns, rows) {
    const className = columns.includes('Ô giờ / tỷ số') ? 'vs-examples vs-examples--score' : 'vs-examples';
    return h('table', { class: className, 'aria-label': title },
      h('thead', null, h('tr', null, columns.map(label => h('th', { scope: 'col' }, label)))),
      h('tbody', null, rows.map(([code, ...values]) => h('tr', null,
        h('th', { scope: 'row' }, code), values.map(value => h('td', null, value))))));
  }

  const renderSections = (sections, bullets) => sections.map(({ title, items, flow, columns }) =>
    sec(title, flow ? 'ArrowSync__Regular__16' : 'TextBulletList__Regular__20',
      columns ? specTable(title, columns, items) : h(flow ? 'ol' : 'ul', { class: flow ? 'vs-rules' : bullets ? 'vs-bullets' : 'vs-rules', role: 'list' }, items.map(sectionItem))));

  function previewReadingRegion(r) {
    const el = firstInView(r) || firstVisible(r);
    if (el && inView(el)) showHover({ r, el });
    else hideHover();
  }

  function readingLink(r, label = r.name, summary) {
    const button = h('vds-button', { variant: 'link-subtle', size: 'sm' }, label);
    const preview = () => previewReadingRegion(r);
    return h('li', { onmouseenter: preview, onmouseleave: hideHover, onfocusin: preview, onfocusout: hideHover, onclick: event => {
      if (event.target.closest('button, vds-button')) select(r);
    } }, summary ? h('div', null, button, h('p', { class: 'vs-what' }, summary)) : button);
  }

  function readingPicker(r, entry, parent) {
    const option = (region, label = region.name) =>
      h('option', { value: region.key, selected: region === r }, label);
    const group = entry || parent;
    return h('select', { class: 'vs-reading-picker vds-text-microcopy-label-regular-sm', 'aria-label': 'Chuyển vùng Specs',
      onchange: event => select(regionsByKey.get(event.target.value)) },
      h('optgroup', { label: 'Đọc trước' }, readingGuide.map((item, i) =>
        option(guideOverview[i], item.label || guideOverview[i].name))),
      group
        ? h('optgroup', { label: 'Đọc thêm trong cụm' }, group.related.map(key => option(regionsByKey.get(key))))
        : h('optgroup', { label: 'Vùng bổ trợ' }, otherRegions.map(region => option(region))));
  }

  function readingStep(target, label, direction, open) {
    return h('span', { onclick: open }, h('vds-button', {
      size: 'md', variant: direction === 'Right' ? 'contained' : 'ghost',
      [direction === 'Right' ? 'icon-right' : 'icon-left']: `Chevron__${direction}__Regular`,
      'aria-label': target ? `${label} · ${guideEntry(target)?.label || target.name}` : label,
      title: target ? guideEntry(target)?.label || target.name : null,
      disabled: !target && direction === 'Left'
    }, label));
  }

  function headerPreview(el) {
    const current = el?.querySelector('.vne-breadcrumbs [aria-current="page"]')?.dataset.arg;
    const mode = (label, value) => h('span', { 'aria-current': current === value ? 'page' : null }, label);
    return h('figure', { class: 'vs-header-preview' },
      h('div', { class: 'vs-header-preview-row' },
        h('vds-logo', { class: 'vs-header-preview-logo', name: innerWidth <= 640 ? 'Logo__VnExpress__Logomark__Standard' : 'Logo__VnExpress__Standard', 'aria-label': 'VnExpress' }),
        innerWidth > 414 && h('span', null, 'Thể thao'),
        mode('Lịch thi đấu', 'future'), mode('Kết quả', 'past')),
      h('div', { class: 'vs-header-preview-row' },
        ...[['Tìm kiếm', 'Search__Regular__20'], ['Tài khoản', 'Person__Regular__20'], ['Thông báo', 'Alert__Regular__20']]
          .map(([label, name]) => h('span', null, icon(name, '20'), label))),
      h('figcaption', null, 'Bên trái là điều hướng, bên phải là tiện ích.'));
  }

  function matchExampleRow(sample, teams, { mobile = false, marked = false } = {}) {
    const { kind, status, time, score, penalties } = sample;
    const team = (side, { name, logo }) => h('span', { class: 'vs-match-team', 'data-side': side },
      logo ? h('img', { src: logo, alt: '', loading: 'lazy' }) : icon('SportSoccer__Regular__16', '16'),
      h('span', { class: 'vs-match-team-name' }, name));
    const goals = index => h('span', { class: 'vs-match-goals' }, score[index],
      penalties && h('span', { class: 'vs-match-penalties' }, `(${penalties[index]})`));
    return h('div', {
      class: 'vs-match-sample vds-text-microcopy-label-regular-sm',
      'data-device': mobile ? 'phone' : 'desktop', 'data-kind': kind, 'data-marked': marked
    },
    status && h('span', { class: 'vs-match-status' },
      kind === 'live'
        ? h('span', { class: 'vs-match-live' }, h('span', { 'aria-hidden': 'true' }), h('span', null, status, h('span', null, 'LIVE')))
        : status,
      kind === 'finished' && h('span', null, time),
      penalties && h('span', null, penalties.join('–'))),
    team('home', teams[0]),
    h('span', { class: 'vs-match-score' }, score
      ? [goals(0), !mobile && h('span', null, '–'), goals(1)]
      : h('span', { class: 'vs-match-time' }, time)),
    team('away', teams[1]),
    !mobile && h('span', { class: 'vs-match-arrow' }, icon('Chevron__Right__Regular__16', '16')));
  }

  function matchExamples({ comparison, states, edgeCases }) {
    const compareDevices = (sample, notes = []) => h('div', { class: 'vs-match-compare' },
      ...['Máy tính', 'Điện thoại'].map((label, index) => h('figure', { class: 'vs-match-case' },
        h('figcaption', { class: 'vds-text-microcopy-label-bold-sm' }, label),
        matchExampleRow(sample, sample.teams || comparison.teams, { mobile: index === 1, marked: Boolean(notes[index]) }),
        notes[index] && h('p', { class: 'vds-text-article-paragraph-standard-regular-sm' }, notes[index]))));
    const examples = (title, samples, compare = false) => h('section', { class: 'vs-match-examples' },
      h('h4', { class: 'vds-text-heading-xs' }, title),
      ...samples.map(sample => h('figure', { class: 'vs-match-case' },
        h('figcaption', { class: 'vds-text-microcopy-label-bold-sm' }, sample.label),
        compare ? compareDevices(sample) : matchExampleRow(sample, sample.teams || comparison.teams, { mobile: sample.mobile }),
        sample.note && h('p', { class: 'vds-text-article-paragraph-standard-regular-sm' }, sample.note))));
    return h('div', { class: 'vs-match-handoff' },
      h('section', { class: 'vs-match-examples' },
        h('h4', { class: 'vds-text-heading-xs' }, 'Cùng một trận trên hai thiết bị'),
        compareDevices(comparison, ['Hai đội nằm ngang, tỷ số ở giữa.', 'Hai đội xếp dọc, mỗi tỷ số cạnh tên đội.']),
        h('ul', { class: 'vs-match-legend', role: 'list' },
          h('li', null, h('strong', null, 'Tên đội'), ' mở trang đội.'),
          h('li', null, h('strong', null, 'Phần còn lại của hàng'), ' mở chi tiết trận.'))),
      examples('Các trạng thái của trận · Minh họa', states, true),
      examples('Dữ liệu đặc biệt · Minh họa', edgeCases));
  }

  function componentAnatomy(r, el) {
    const { parts = r.anatomy, vertical = false, caption } = r.anatomy;
    const partNode = value => {
      const sample = typeof value === 'string' ? { text: value } : value;
      const iconName = sample.pressedBy && el?.querySelector(sample.pressedBy)?.getAttribute('aria-pressed') === 'true'
        ? 'Star__Filled__16' : sample.icon;
      const asset = sample.image && el?.querySelector(sample.image)?.getAttribute('src');
      const target = sample.selector && (el?.matches(sample.selector) ? el : el?.querySelector(sample.selector));
      const text = target ? target.textContent.trim() : sample.text;
      return h('span', { class: 'vs-anatomy-part vds-text-microcopy-label-regular-sm', 'data-selected': sample.selected || null },
        sample.logo && h('vds-logo', { class: 'vs-anatomy-logo', name: sample.logo, 'aria-label': 'VnExpress' }),
        asset && h('img', { src: asset, alt: '' }),
        iconName && icon(iconName),
        sample.image && !asset && icon('SportSoccer__Regular__16', '16'),
        text && h('span', null, text));
    };
    const note = ([title, text], index) => {
      const direction = vertical ? 'Left' : index < 2 ? 'Down' : 'Up';
      return h('div', { class: 'vs-anatomy-note', 'data-column': String(index + 1), 'data-direction': direction },
        h('div', { class: 'vs-anatomy-label' },
          h('strong', { class: 'vds-text-microcopy-label-bold-xs' }, title),
          h('span', { class: 'vds-text-microcopy-label-regular-xs' }, text)),
        h('span', { class: 'vs-anatomy-leader', 'aria-hidden': 'true' },
          icon(`Chevron__${direction}__Regular__12`, '12')));
    };
    return h('figure', { class: 'vs-anatomy', 'aria-label': `Cấu tạo · ${r.name}` },
      caption && h('figcaption', { class: 'vds-text-microcopy-label-regular-xs' }, caption),
      vertical
        ? h('div', { class: 'vs-anatomy-stack' }, parts.map((part, index) =>
          h('div', { class: 'vs-anatomy-band' }, partNode(part[2]), note(part, index))))
        : h('div', { class: 'vs-anatomy-grid', 'data-columns': String(parts.length), 'data-region': r.key },
          parts.map(note),
          h('div', { class: 'vs-anatomy-row' }, parts.map(part => partNode(part[2])))));
  }

  function taskflowDiagram(flow) {
    const arrow = () => h('span', { class: 'vs-taskflow-arrow', 'aria-hidden': 'true' }, icon('Chevron__Down__Regular__12', '12'));
    const node = (text, shape = '') => h('div', {
      class: `vs-taskflow-node ${shape} vds-text-microcopy-label-bold-sm`
    }, text);
    const finish = flow.finishIcons ? [
      h('span', { class: 'vs-taskflow-finish-icons', 'aria-hidden': 'true' },
        icon(flow.finishIcons[0], '16'), icon('Chevron__Right__Regular__12', '12'), icon(flow.finishIcons[1], '16')),
      flow.finish
    ] : flow.finish;
    return h('figure', { class: ['vs-taskflow', flow.showSteps && 'vs-taskflow-with-steps', flow.branchOutcomes && 'vs-taskflow-separate-paths', flow.showConnectors && 'vs-taskflow-connected'].filter(Boolean).join(' '), 'aria-label': flow.showSteps ? flow.title : 'Sơ đồ luồng thao tác' },
      !flow.showSteps && node('Bắt đầu', 'vs-taskflow-terminal'), !flow.showSteps && arrow(),
      node(flow.start), arrow(),
      node(flow.decision || 'Xem theo cách nào?', 'vs-taskflow-decision'),
      h('ul', { class: 'vs-taskflow-branches', role: 'list' }, flow.branches.map(({ label, steps, outcome }) =>
        h('li', { class: 'vs-taskflow-branch' },
          h('span', { class: 'vds-text-microcopy-label-bold-sm' }, label), arrow(),
          steps.length ? h('ol', { class: 'vs-taskflow-steps' }, steps.map((text, index) =>
            h('li', null, node(text), !flow.branchOutcomes && (!flow.showConnectors || index < steps.length - 1) && arrow()))) : null,
          flow.branchOutcomes ? node(outcome, 'vs-taskflow-outcome') : h('span', { class: 'vs-taskflow-join', 'aria-hidden': 'true' })))),
      !flow.branchOutcomes && arrow(), !flow.branchOutcomes && node(finish, flow.showConnectors ? 'vs-taskflow-terminal' : ''), !flow.showSteps && arrow(),
      !flow.showSteps && node('Kết thúc', 'vs-taskflow-terminal'));
  }

  function taskflowAlternatives(flow) {
    return h('dl', { class: 'vs-taskflow-alternatives' },
      flow.alternatives.flatMap(({ label, text }) => [
        h('dt', { class: 'vds-text-microcopy-label-bold-sm' }, label), h('dd', null, text)
      ]));
  }

  function startRoundGuide(trigger) {
    const calendarButton = document.getElementById('btn-calendar');
    const calendar = document.getElementById('cal-popover');
    if (!calendarButton || !calendar) return;

    const progress = h('div', { class: 'vds-text-microcopy-label-regular-sm' });
    const instruction = h('p', { class: 'vs-what', role: 'status' });
    const exit = h('vds-button', { size: 'sm', variant: 'contained-bordered' }, 'Thoát hướng dẫn');
    const guide = ui(h('section', { class: 'vs-round-guide', 'aria-label': 'Hướng dẫn xem lịch theo vòng' },
      h('div', null, progress, instruction), h('div', { onclick: () => stop() }, exit)));
    let selectedRound = '';
    let highlighted = [];

    function update() {
      if (!calendar.hidden) selectedRound = '';
      const roundTab = calendar.querySelector('[data-action="setCalTab"][data-arg="round"]');
      let step = 1;
      let message = 'Bấm biểu tượng lịch để mở Tuỳ chọn xem.';
      let targets = [calendarButton];
      if (selectedRound && calendar.hidden) {
        step = 4;
        message = `Đã chọn ${selectedRound}. Xem các trận của vòng này trong danh sách.`;
        targets = [document.getElementById('matches-main-container')];
      } else if (!calendar.hidden) {
        step = 2;
        message = 'Chọn tab Vòng.';
        targets = [roundTab];
        if (roundTab?.getAttribute('aria-selected') === 'true') {
          step = 3;
          const leagues = calendar.querySelector('#cal-league-list');
          const rounds = calendar.querySelector('.cal-round-list');
          const hint = calendar.querySelector('.cal-sheet-content .cal-hint:not(.cal-note)');
          message = leagues ? 'Chọn giải trong danh sách hoặc gõ tên giải để tìm.'
            : rounds ? 'Chọn vòng bạn muốn xem. Bấm tên giải nếu muốn đổi giải.'
            : hint?.textContent.includes('Đang tải') ? 'Đang tải vòng đấu…'
            : 'Giải này chưa có vòng phù hợp. Bấm tên giải để chọn giải khác.';
          targets = leagues ? [calendar.querySelector('#cal-league-search'), leagues]
            : [rounds || calendar.querySelector('.cal-combo')];
        }
      }
      const label = `Bước ${step}/4 · Xem lịch theo vòng`;
      if (progress.textContent !== label) progress.textContent = label;
      if (instruction.textContent !== message) instruction.textContent = message;
      guide.classList.toggle('is-calendar-open', !calendar.hidden);
      const exitLabel = step === 4 ? 'Về Specs' : 'Thoát hướng dẫn';
      const exitButton = guide.querySelector('button');
      if (exitButton && exitButton.textContent.trim() !== exitLabel) exitButton.textContent = exitLabel;
      highlighted.forEach(el => el.classList.remove('vs-round-target'));
      highlighted = targets.filter(Boolean);
      highlighted.forEach(el => el.classList.add('vs-round-target'));
    }

    function chooseRound(event) {
      const option = event.target.closest('[data-action="pickCalRound"]');
      if (option && calendar.contains(option)) selectedRound = option.querySelector('strong')?.textContent || 'vòng đấu';
    }

    const observer = new MutationObserver(update);
    function stop(restoreFocus = true) {
      observer.disconnect();
      calendar.removeEventListener('click', chooseRound, true);
      guide.remove();
      highlighted.forEach(el => el.classList.remove('vs-round-target'));
      roundGuide = null;
      if (!calendar.hidden) calendar.querySelector('[data-action="closeCalendar"]')?.click();
      document.documentElement.classList.toggle('vs-inspecting', state.on);
      controls.hidden = !state.on;
      panel.hidden = false;
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }

    roundGuide = { stop };
    hideHover();
    sel.hidden = true;
    panel.hidden = true;
    controls.hidden = true;
    document.documentElement.classList.remove('vs-inspecting');
    document.body.append(guide);
    window.VDS?.renderTags(guide);
    if (!inView(calendarButton)) calendarButton.scrollIntoView({ block: 'center' });
    observer.observe(calendar, { attributes: true, attributeFilter: ['hidden', 'aria-selected'], childList: true, subtree: true });
    calendar.addEventListener('click', chooseRound, true);
    update();
    calendarButton.focus({ preventScroll: true });
  }

  function inlineDetails(key, label, requested, ...content) {
    return h('details', { class: 'vs-inline-detail', 'data-spec-topic': key, open: requested === key },
      h('summary', { class: 'vds-text-microcopy-label-bold-sm' }, label), ...content);
  }

  function suggestedTeamList() {
    const status = h('p', { class: 'vs-what', role: 'status' }, 'Đang tải danh sách đội gợi ý…');
    const details = inlineDetails('suggested-teams', 'Xem danh sách đội gợi ý', null, status);
    details.addEventListener('toggle', async () => {
      if (!details.open || details.dataset.loaded) return;
      details.dataset.loaded = 'true';
      try {
        const response = await fetch('/api/config');
        if (!response.ok) throw new Error();
        const { hotTeams } = await response.json();
        const ids = hotTeams.map(team => team.id).join(', ');
        const copy = h('div', null, h('vds-button', {
          size: 'sm', variant: 'contained-bordered', 'icon-left': 'ClipboardText__Regular', type: 'button'
        }, 'Sao chép danh sách ID'));
        copy.addEventListener('click', async event => {
          if (!event.target.closest('button')) return;
          try {
            await navigator.clipboard.writeText(ids);
            toast('Đã sao chép danh sách ID đội.');
          } catch {
            toast('Trình duyệt chặn sao chép. Hãy chọn và sao chép ID trong bảng.');
          }
        });
        const table = h('table', { class: 'vs-suggested-teams vds-text-article-paragraph-standard-regular-sm', 'aria-label': 'Tên và ID API của đội gợi ý' },
          h('thead', null, h('tr', null,
            h('th', { scope: 'col' }, 'Đội bóng'), h('th', { scope: 'col' }, 'ID API'))),
          h('tbody', null, hotTeams.map(team => h('tr', null,
            h('th', { scope: 'row' }, team.name), h('td', null, h('code', null, String(team.id)))))));
        status.textContent = `${hotTeams.length} đội gợi ý`;
        details.append(copy, table);
      } catch {
        delete details.dataset.loaded;
        status.textContent = 'Chưa tải được danh sách. Đóng rồi mở lại để thử lại.';
      }
    });
    return details;
  }

  function quickChecks(cases, requested) {
    if (!cases?.length) return null;
    const [first, ...rest] = cases;
    const check = ([condition, action, result]) => [
      h('p', { class: 'vs-what' }, h('strong', null, condition)),
      h('p', { class: 'vs-what' }, specText(action), ' ', h('strong', null, 'Mong đợi. '), result)
    ];
    return h('section', { class: 'vs-sec' },
      h('h3', { class: 'vs-sec-h vds-text-heading-sm', 'data-spec-topic': 'qc', tabindex: '-1' }, 'QC · Kiểm nhanh'),
      ...check(first),
      rest.length > 0 && inlineDetails('qc-more', 'Ca kiểm khác', requested === 'qc' ? 'qc-more' : null,
        h('ol', { class: 'vs-checks', start: 2 }, rest.map(test => h('li', null, check(test))))));
  }

  function regionTopics(r, el, requested) {
    const { overview, display, rule } = r.topicSummary;
    const flow = r.taskflow;
    const roundGuide = page.key === 'lich' && r.key === 'calendar';
    return [
      h('section', { class: 'vs-sec' },
        h('h3', { class: 'vs-sec-h vds-text-heading-sm', 'data-spec-topic': 'rules', tabindex: '-1' }, 'Quy tắc'),
        r.ruleTable && specTable(r.ruleTable.title, r.ruleTable.columns, r.ruleTable.items),
        rule.length > 0 && h('ul', { class: 'vs-bullets', role: 'list' }, rule.map(sectionItem))),
      quickChecks(r.acceptance, requested),
      h('div', { class: 'vs-region-details' },
        inlineDetails('display', 'Hiển thị và ví dụ', requested,
          overview.length > 0 && h('ul', { class: 'vs-bullets', role: 'list' }, overview.map(sectionItem)),
          r.matchExamples ? matchExamples(r.matchExamples) : r.anatomy && componentAnatomy(r, el),
          r.screenshot && h('figure', { class: 'vs-spec-screenshot' },
            h('img', { src: r.screenshot.src, alt: r.screenshot.caption, loading: 'lazy' }),
            h('figcaption', { class: 'vds-text-microcopy-label-regular-xs' }, r.screenshot.caption)),
          r.toastExample && h('figure', {
            class: 'vs-toast-example', 'aria-label': `Mẫu: ${r.toastExample.message}. Nút ${r.toastExample.action} và nút Đóng.`
          },
            h('figcaption', { class: 'vds-text-microcopy-label-bold-sm' }, 'Mẫu khi bỏ theo dõi'),
            h('div', { inert: true }, h('vds-alert-toast', {
              context: r.toastExample.context, dismissible: true, action: r.toastExample.action
            }, r.toastExample.message))),
          h('ul', { class: 'vs-bullets', role: 'list' }, display.map(sectionItem)),
          page.key === 'lich' && r.key === 'rail-teams' && suggestedTeamList(),
          r.mobile && h('p', { class: 'vs-mobile-note' }, h('strong', null, 'Trên điện thoại. '), r.mobile),
          r.display?.length && [
            r.key === 'header' && page.key === 'lich' && headerPreview(el),
            ...renderSections(r.display, true)
          ]),
        r.detail?.length && inlineDetails('rule', 'Quy tắc chi tiết', requested, renderSections(r.detail, true)),
        flow && inlineDetails('flow', flow.title || 'Luồng thao tác', requested,
          taskflowDiagram(flow),
          h('p', { class: 'vs-what vds-text-microcopy-label-bold-sm' }, flow.alternativesTitle || 'Trường hợp khác'),
          taskflowAlternatives(flow)),
        roundGuide && h('div', { onclick: event => {
          const trigger = event.target.closest('button');
          if (trigger) startRoundGuide(trigger);
        } }, h('vds-button', { size: 'sm', variant: 'contained-bordered', 'icon-right': 'Chevron__Right__Regular' }, 'Xem từng bước chọn vòng')),
        r.navigation.length > 0 && inlineDetails('navigation', 'Điều hướng và liên kết', requested,
          h('ul', { class: 'vs-bullets', role: 'list' }, r.navigation.map(sectionItem))))
    ];
  }

  function openRegion(hit) {
    clearTimeout(tabSelection);
    const { r, el } = hit;
    const requested = r === initialRegion ? requestedTopic : null;
    requestedTopic = null;
    state.panel = 'region';
    pageBtn.setAttribute('aria-pressed', 'false');
    state.sel = el ? hit : null;
    if (el) { fillTag(sel, hit); sel.hidden = false; place(sel, el); } else sel.hidden = true;
    // Mobile: sheet che nửa dưới, đưa vùng lên phần còn thấy được (dưới thanh dính của trang).
    const dialog = el?.closest('dialog[open]');
    if (el && isMobile() && !previewPanel && !dialog) {
      const top = el.getBoundingClientRect().top, safe = stickyBottom() + 8;
      if (top < safe || top > innerHeight * 0.3) window.scrollBy({ top: top - safe, behavior: smooth() });
    } else if (el && !dialog && !inView(el)) {
      el.scrollIntoView({ block: el.getBoundingClientRect().height > innerHeight * 0.6 ? 'start' : 'center', behavior: smooth() });
    }
    hideHover();

    const entry = guideEntry(r);
    const parent = readingGuide.find(group => group.related.includes(r.key));
    const related = entry?.related.map(key => regionsByKey.get(key));
    const series = entry ? guideOverview : parent ? parent.related.map(key => regionsByKey.get(key)) : otherRegions;
    const index = series.indexOf(r);
    const previous = series[index - 1];
    const next = series[index + 1];
    const level = entry ? 'Đọc trước' : parent ? 'Đọc thêm' : 'Bổ trợ';
    const title = h('h2', { class: 'vs-title vds-text-heading-sm', tabindex: '-1' }, entry?.label || r.name);
    const chain = !readingGuide.length && el ? ancestors(hit) : [];
    const crumbs = h('nav', { class: 'vs-crumbs vds-text-microcopy-label-regular-sm', 'aria-label': 'Vị trí vùng' },
      h('button', { type: 'button', class: 'vs-crumb', onclick: openPage }, readingGuide.length ? 'Danh sách đọc' : page.name),
      ...chain.flatMap(a => [h('span', { class: 'vs-crumb-sep', 'aria-hidden': 'true' }, '›'), h('button', { type: 'button', class: 'vs-crumb', onclick: () => openRegion(a) }, a.r.name)]),
      readingGuide.length
        ? h('span', { class: 'vs-reading-level vds-text-microcopy-label-bold-xs', 'data-level': entry ? 'main' : null }, `${level} · ${index + 1}/${series.length}`)
        : h('span', { class: 'vs-crumb-cur', 'aria-current': 'location' }, r.name));
    const rect = el && el.getBoundingClientRect();
    const size = rect && `${Math.round(rect.width)} × ${Math.round(rect.height)} px`;
    const head = [
      h('div', { class: 'vs-head-row' }, crumbs, closeBtn()),
      title,
      h('div', { class: 'vs-region-meta' },
        h('div', { class: 'vs-region-meta-row' },
          h('div', { class: 'vs-chips' }, idChip(r.id), statusChip(r.status)),
          h('div', { class: 'vs-region-meta-controls' }, reviewControl(r))),
        readingGuide.length && readingPicker(r, entry, parent))
    ];

    const body = h('div', { class: 'vs-body' },
      !el && h('div', { class: 'vs-callout' }, icon('EyeOff__Regular__20', '20'), h('p', null, h('b', null, 'Không thấy trên màn hình'),
        r.tab && !tabButton(r.tab) ? 'Vùng này chỉ hiện khi trang ở trạng thái khác. Ví dụ, các tab Diễn biến và Thống kê không hiện trước trận.' : 'Vùng này đang ẩn do trạng thái của trang hoặc chiều rộng màn hình.')),
      r.rules && r.rules.length && sec('Luật hiển thị', 'TextBulletList__Regular__20', h('ol', { class: 'vs-rules' }, r.rules.map(x => h('li', null, x)))),
      r.topicSummary ? regionTopics(r, el, requested) : renderSections(r.sections || [], !!r.detail),
      r.mobile && !r.topicSummary && h('div', { class: 'vs-callout' }, icon('Phone__Regular__16', '20'), h('p', null, h('b', null, 'Trên điện thoại'), r.mobile)),
      !r.topicSummary && quickChecks(r.acceptance, requested),
      parent && h('ul', { class: 'vs-list', role: 'list' },
        readingLink(regionsByKey.get(parent.key), `Về tổng quan · ${parent.label || regionsByKey.get(parent.key).name}`)),
      r.data && sec('Dữ liệu', 'Info__Regular__16', h('p', { class: 'vs-what' }, r.data)),
      related?.length && sec('Đọc thêm', 'List__Regular__20',
        h('ul', { class: 'vs-list', role: 'list' }, related.map(region => readingLink(region)))),
      r.risks && r.risks.length && sec('Rủi ro đã biết', 'Warning__Regular__16', ...r.risks.map(id => {
        const [sev, text] = DATA.risks[id] || ['mid', ''];
        return h('a', { class: `vs-risk is-${sev}`, href: docUrl(id), target: '_blank', rel: 'noopener' },
          h('span', { class: 'vs-risk-id' }, id), h('span', null, h('b', null, `${SEV[sev]}. `), text));
      })),
      h('details', { class: 'vs-sec' },
        h('summary', { class: 'vds-text-heading-sm' }, 'DEV · Thông tin kỹ thuật'),
        r.shared && h('p', { class: 'vs-what' }, r.shared),
        h('dl', { class: 'vs-kv vds-text-microcopy-label-regular-sm' },
          h('dt', null, 'Kích thước đang đo'), h('dd', { class: 'vs-size' }, size ? `${size} · màn ${innerWidth}px` : '—'),
          h('dt', null, 'Selector CSS'), h('dd', null, copyBtn(r.sel, 'selector')),
          h('dt', null, 'Mã nguồn trên Git'), h('dd', { class: 'vs-codes' }, r.sources.map(ref => h('div', { class: 'vs-source' },
            h('a', { href: ref.href, target: '_blank', rel: 'noopener', title: 'Mở bản Git đã đẩy' }, ref.label),
            copyBtn(ref.label, ref.path))))),
        r.technical && renderSections(r.technical, true)));

    const step = direction => {
      const target = series[index + direction];
      if (target) select(target);
      else if (direction > 0 && parent) select(regionsByKey.get(parent.key));
      else if (direction > 0) openPage();
    };
    const foot = h('div', { class: 'vs-foot vs-reading-foot' },
      readingStep(previous, entry ? 'Cụm trước' : 'Vùng trước', 'Left', () => step(-1)),
      readingStep(next || (parent && regionsByKey.get(parent.key)),
        next ? (entry ? 'Cụm tiếp theo' : 'Vùng tiếp theo') : (parent ? 'Về tổng quan' : 'Danh sách đọc'),
        'Right', () => step(1)));
    mountPanel(`Specs: ${r.name}`, head, body, foot, dialog);
    state.step = step;
    const topics = [...body.querySelectorAll('[data-spec-topic]')];
    const topic = topics.find(item => item.dataset.specTopic === requested) ??
      (['rule', 'flow'].includes(requested) ? topics.find(item => item.dataset.specTopic === 'rules') : null);
    const focusTarget = topic?.querySelector('summary') || topic || title;
    focusTarget.focus({ preventScroll: true });
    if (topic) body.scrollTop = focusTarget.getBoundingClientRect().top - body.getBoundingClientRect().top;
    syncSpecsLocation(r.key, topic ? requested : null);
  }

  function openPage() {
    clearTimeout(tabSelection);
    state.panel = 'page';
    state.sel = null; sel.hidden = true;
    pageBtn.setAttribute('aria-pressed', 'true');
    const counts = regions.reduce((m, r) => (m[r.status] = (m[r.status] || 0) + 1, m), {});
    const list = h('ul', { class: 'vs-list', role: 'list' });
    const input = h('input', { type: 'search', placeholder: 'Tìm vùng, mã specs, selector…', 'aria-label': 'Tìm vùng' });
    const empty = h('p', { class: 'vs-empty vds-text-microcopy-label-regular-sm', hidden: true }, 'Không có vùng khớp.');
    const render = () => {
      const q = input.value.trim().toLowerCase();
      const heading = label => h('li', { class: 'vs-list-group vds-text-microcopy-label-bold-xs', role: 'presentation' }, label);
      if (readingGuide.length && !q) {
        const other = regions.filter(r => !guideEntry(r) && !guideRelated.includes(r.key));
        list.replaceChildren(
          ...readingGuide.flatMap(entry => [
            heading(entry.label || regionsByKey.get(entry.key).name),
            ...entry.related.map(key => row(regionsByKey.get(key)))
          ]),
          ...[heading('Vùng dùng chung và bổ trợ'), ...other.map(row)]);
        empty.hidden = true;
        return;
      }
      let group = null;
      const rows = regions.filter(r => !q || [r.name, r.id, r.sel, r.what, r.shared, guideEntry(r)?.label, guideEntry(r)?.summary].join(' ').toLowerCase().includes(q)).flatMap(r => {
        const label = readingGuide.length ? null : r.tab ? TAB_NAMES[r.tab] || r.tab : 'Chung của trang';
        const head = label !== group ? heading(label) : null;
        group = label;
        return [head, row(r)].filter(Boolean);
      });
      list.replaceChildren(...rows);
      empty.hidden = rows.length > 0;
    };
    const row = r => {
        const on = !!firstVisible(r);
        const item = h('button', { type: 'button', class: `vs-item${on ? '' : ' is-off'}`, onclick: () => select(r) },
          h('span', { class: 'vs-item-n' }, r.n),
          h('span', { class: 'vs-item-main' }, h('span', { class: 'vs-item-name vds-text-microcopy-label-bold-md' }, r.name), h('span', { class: 'vds-text-microcopy-label-regular-xs' }, REVIEW_STATUS[reviewStatus(r)]), r.what && h('span', { class: 'vs-item-sub vds-text-microcopy-label-regular-xs' }, r.what)),
          h('span', { class: `vs-item-side vs-st-${r.status}` }, on ? null : h('span', { class: 'vs-off', title: r.tab ? 'Bấm để mở tab chứa vùng này' : 'Không thấy ở màn hình hiện tại' }, r.tab ? `tab ${r.tab}` : 'ẩn'), h('span', null, r.id), h('span', { class: 'vs-dot', title: STATUS[r.status] })));
        const highlight = () => previewReadingRegion(r);
        item.addEventListener('mouseenter', highlight);
        item.addEventListener('mouseleave', hideHover);
        item.addEventListener('focus', highlight);
        item.addEventListener('blur', hideHover);
        return h('li', null, item);
    };
    input.addEventListener('input', render);
    render();
    const head = [
      h('div', { class: 'vs-head-row' }, h('span', { class: 'vs-crumbs vds-text-microcopy-label-regular-sm' }, 'Trang này'), closeBtn()),
      h('h2', { class: 'vs-title vds-text-heading-sm' }, page.name),
      h('div', { class: 'vs-chips' }, idChip(page.id), h('span', { class: 'vs-chip vds-text-microcopy-label-regular-xs' }, `${regions.length} vùng`), h('span', { class: 'vs-chip vds-text-microcopy-label-regular-xs' }, `Cập nhật ${DATA.updated}`))
    ];
    const guideTitle = h('h2', { class: 'vs-title vds-text-heading-sm', tabindex: '-1' }, 'Đọc trước');
    const body = readingGuide.length ? h('div', { class: 'vs-body' },
      guideTitle,
      h('p', { class: 'vs-what' }, 'Đọc tổng quan từng cụm theo thứ tự. Mở Đọc thêm khi cần xem quy tắc của từng thành phần.'),
      h('ol', { class: 'vs-rules' }, readingGuide.map(entry => {
        return readingLink(regionsByKey.get(entry.key), entry.label, entry.summary);
      })),
      sec('Đọc thêm', 'List__Regular__20', h('div', { class: 'vs-search' },
        icon('Search__Regular__16', '16'), input), list, empty))
      : h('div', { class: 'vs-body' },
      h('p', { class: 'vs-what' }, page.what),
      page.rules && sec('Luật chung', 'TextBulletList__Regular__20', h('ol', { class: 'vs-rules' }, page.rules.map(x => h('li', null, x)))),
      h('div', { class: 'vs-summary' }, ...Object.keys(STATUS).filter(s => counts[s]).map(s => h('span', { class: `vs-chip vs-st-${s} vds-text-microcopy-label-bold-xs` }, h('span', { class: 'vs-dot' }), `${counts[s]} ${STATUS[s].toLowerCase()}`))),
      sec('Các vùng', 'List__Regular__20', h('div', { class: 'vs-search' }, icon('Search__Regular__16', '16'), input), list, empty),
      h('div', { class: 'vs-keys vds-text-microcopy-label-regular-xs' },
        h('span', null, h('kbd', null, 'Alt'), ' ', h('kbd', null, 'S'), ' bật/tắt'), h('span', null, h('kbd', null, 'L'), ' nhãn'), h('span', null, h('kbd', null, 'P'), ' trang này'),
        h('span', null, h('kbd', null, '←'), ' ', h('kbd', null, '→'), ' vùng'), h('span', null, h('kbd', null, 'Esc'), ' đóng')));
    const foot = h('div', { class: 'vs-foot' }, h('span', { class: 'vds-text-microcopy-label-regular-xs vs-item-sub' }, 'Bấm một vùng để xem đặc tả.'),
      h('a', { class: 'vs-doc vds-text-microcopy-label-bold-sm', href: docUrl(page.id), target: '_blank', rel: 'noopener' }, 'Specs đầy đủ', icon('Open__Regular__16', '16')));
    mountPanel(`Specs trang ${page.name}`, head, body, foot, document.activeElement?.closest('dialog[open]'));
    if (readingGuide.length) guideTitle.focus({ preventScroll: true });
    else if (!isMobile()) input.focus({ preventScroll: true });
    syncSpecsLocation('page');
  }

  // ---------- Bật / tắt ----------
  function setOn(on) {
    state.on = on;
    document.documentElement.classList.toggle('vs-inspecting', on);
    launch.setAttribute('aria-pressed', String(on));
    controls.hidden = !on;
    if (!on) { hideHover(); closePanel(); setLabels(false); }
    else if (readingGuide.length) setLabels(false);
  }
  function toggleSpecs() {
    setOn(!state.on);
    if (state.on && !state.panel && (readingGuide.length || !isMobile())) openPage();
  }
  function withParam(key, val) {
    const u = new URL(location.href);
    if (val == null) u.searchParams.delete(key); else u.searchParams.set(key, val);
    return u.pathname + u.search + u.hash;
  }
  function syncSpecsLocation(key, topic = null) {
    const url = new URL(withParam('spec', key), location.href);
    if (topic) url.searchParams.set('spec-detail', topic);
    else url.searchParams.delete('spec-detail');
    try {
      history.replaceState(history.state, '', url);
      if (previewPanel) {
        const host = window.parent;
        const preview = new URL(host.location.href);
        preview.searchParams.set('path', url.pathname + url.search + url.hash);
        host.history.replaceState(host.history.state, '', preview);
      }
    } catch (e) { /* bỏ qua */ }
  }
  let toastTimer = 0;
  function toast(text) {
    document.querySelector('.vs-toast')?.remove();
    const t = ui(h('div', { class: 'vs-toast vds-text-microcopy-label-regular-sm', role: 'status' }, text));
    document.body.append(t);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2600);
  }

  const launch = ui(h('button', { type: 'button', id: 'vs-launch', class: 'vs-launch vds-text-microcopy-label-bold-sm', 'aria-pressed': 'false', title: 'Soi specs của trang (Alt+S)', onclick: toggleSpecs },
    icon('DocumentBulletList__Regular__20', '20'), h('span', { class: 'vs-launch-label' }, 'Specs'), h('span', { class: 'vs-launch-count vds-text-microcopy-label-bold-xs', 'aria-label': `${regions.length} vùng` }, regions.length), h('kbd', null, '⌥S')));
  const labelBtn = h('button', { type: 'button', class: 'vs-bar-btn vds-text-microcopy-label-bold-sm', 'aria-pressed': 'false', title: 'Hiện nhãn mọi vùng (L)', onclick: () => setLabels(!state.labels) }, icon('Eye__Regular__20', '16'), h('span', { class: 'vs-bar-btn-label' }, 'Nhãn'));
  const pageBtn = h('button', { type: 'button', class: 'vs-bar-btn vds-text-microcopy-label-bold-sm', 'aria-pressed': 'false', title: 'Danh sách vùng của trang (P)', onclick: () => (state.panel === 'page' ? closePanel() : openPage()) }, icon('List__Regular__20', '16'), h('span', { class: 'vs-bar-btn-label' }, 'Trang này'));
  const switcher = deviceSwitch();
  const bar = ui(h('div', { class: 'vs-bar vds-text-microcopy-label-regular-sm', role: 'toolbar', 'aria-label': 'Chế độ soi specs' },
    h('span', { class: 'vs-bar-hint' }, h('span', { class: 'vs-bar-dot', 'aria-hidden': 'true' }), h('span', { class: 'vs-bar-hint-text' }, matchMedia('(hover: none)').matches ? 'Chạm vào một vùng' : 'Di chuột rồi bấm vào một vùng')),
    h('span', { class: 'vs-bar-sep', 'aria-hidden': 'true' }), labelBtn, pageBtn,
    h('button', { type: 'button', class: 'vs-bar-btn vds-text-microcopy-label-bold-sm', title: 'Thoát (Esc)', 'aria-label': 'Thoát chế độ soi', onclick: () => setOn(false) }, icon('Dismiss__Regular__20', '16'), h('span', { class: 'vs-bar-btn-label' }, 'Thoát'))));

  const controls = switcher ? ui(h('div', { class: 'vs-controls' }, switcher, bar)) : bar;
  controls.hidden = true;
  if (switcher) {
    const host = previewPanel ? previewPanel.ownerDocument.body : document.body;
    host.append(controls);
    if (previewPanel) {
      window.parent.VDS?.renderTags(controls);
      addEventListener('pageshow', () => {
        if (!controls.isConnected) host.append(controls);
        if (panel && !panel.isConnected && panel.ownerDocument === previewPanel.ownerDocument) previewPanel.append(panel);
      });
      addEventListener('pagehide', () => {
        controls.remove();
        if (panel?.parentElement === previewPanel) panel.remove();
      });
    }
  }
  document.body.append(hl, sel, pins, launch);
  if (!switcher) document.body.append(controls);
  document.addEventListener('pointermove', onMove, { passive: true });
  // Chặn thao tác của trang khi đang soi; không chặn touch để vẫn cuộn được trên mobile.
  ['click', 'mousedown', 'pointerdown', 'mouseup', 'pointerup'].forEach(t => document.addEventListener(t, swallow, { capture: true, passive: false }));
  document.addEventListener('close', event => {
    if (panelDialog !== event.target) return;
    const manager = document.querySelector(`dialog[open] ${favoriteManager}`);
    if (event.target.matches('dialog.vne-auth') && manager) openFavoriteSpecs('fav-manager', manager);
    else closePanel();
  }, true);
  addEventListener('scroll', schedule, { passive: true, capture: true });
  addEventListener('resize', schedule, { passive: true });
  if (readingGuide.length) matchMedia('(max-width: 768px)').addEventListener('change', () => {
    if (state.on && !state.labels) setLabels(false);
  });
  function handleSpecsKey(e) {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if (e.altKey && e.code === 'KeyS') { e.preventDefault(); toggleSpecs(); return; }
    if (roundGuide) {
      if (e.key === 'Escape' && !e.target.closest(calendarPopup)) {
        e.preventDefault();
        roundGuide.stop();
      }
      return;
    }
    if (!state.on || searchIsOpen() || e.target.closest(calendarPopup)) return;
    if (e.key === 'Escape') { e.preventDefault(); if (panel) closePanel(); else setOn(false); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === 'l') setLabels(!state.labels);
    else if (e.key.toLowerCase() === 'p') (state.panel === 'page' ? closePanel() : openPage());
    else if (state.panel === 'region' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); state.step(e.key === 'ArrowLeft' ? -1 : 1); }
  }
  document.addEventListener('keydown', handleSpecsKey, true);

  // Mở thẳng một vùng: ?spec=news hoặc ?spec=MD-08 (đợi dữ liệu trang tải xong)
  const specParams = new URLSearchParams(location.search);
  const want = specParams.get('spec');
  const initialRegion = regions.find(r => r.key === want) || regions.find(r => r.id === want);
  let requestedTopic = specParams.get('spec-detail');
  if (want === 'page') {
    setOn(true);
    openPage();
  } else if (want) {
    let tries = 0;
    const t = setInterval(() => {
      if (!initialRegion) return clearInterval(t);
      if (firstVisible(initialRegion) || want === 'toast' || (initialRegion.taskflow && requestedTopic === 'flow') || ++tries > 20) { clearInterval(t); setOn(true); select(initialRegion); }
    }, 400);
  }
})();
