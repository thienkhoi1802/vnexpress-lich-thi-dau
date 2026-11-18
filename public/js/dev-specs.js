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
      if (window.frameElement?.id !== 'framePhone' || window.parent.location.pathname !== '/mobile-preview.html' ||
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
      h('span', { class: 'vs-tag-id' }, hit.r.id), hit.r.name,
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
    if (state.labels) placePins();
  }
  const schedule = () => { if (!state.raf) state.raf = requestAnimationFrame(tick); };

  // ---------- Nhãn ghim ----------
  function buildPins() {
    pins.replaceChildren(...regions.map(r => {
      const pin = h('button', { type: 'button', class: `vs-pin vds-text-microcopy-label-bold-xs is-${r.status}`, 'data-key': r.key, 'aria-label': `${r.n}. ${r.name} (${r.id})`, onclick: e => { e.stopPropagation(); select(r, firstInView(r)); } },
        h('span', { class: 'vs-pin-n' }, r.n), h('span', { class: 'vs-pin-name' }, `${r.name} · ${r.id}`));
      pin.addEventListener('mouseenter', () => { const el = firstInView(r); if (el) showHover({ r, el }); });
      pin.addEventListener('mouseleave', () => hideHover());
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
      let x = Math.max(4, Math.min(rect.left + 4, innerWidth - 40)), y = Math.max(4, rect.top + 4);
      while (used.some(([ux, uy]) => Math.abs(ux - x) < 34 && Math.abs(uy - y) < 26)) y += 28; // tránh ghim chồng nhau
      used.push([x, y]);
      pin.style.setProperty('--vs-x', `${Math.round(x)}px`);
      pin.style.setProperty('--vs-y', `${Math.round(y)}px`);
    }
  }
  function setLabels(on) {
    state.labels = on;
    pins.hidden = !on;
    labelBtn.setAttribute('aria-pressed', String(on));
    if (on) buildPins();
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
    if (searchIsOpen() || e.target.closest(calendarPopup)) return hideHover();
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
    if (state.on && !isUi(e.target) && panel?.parentElement.matches('dialog.vne-auth') && e.target.closest('dialog.vne-auth')) {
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
  function select(r, el, tried) {
    el = el || firstInView(r) || firstVisible(r);
    if (!el && r.tab && !tried && openTab(r.tab)) { setTimeout(() => select(r, null, true), 450); return; }
    if (!el) { openRegion({ r, el: null }); return; }
    const rect = el.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > innerHeight - 80) if (!isMobile()) el.scrollIntoView({ block: rect.height > innerHeight * 0.6 ? 'start' : 'center', behavior: smooth() });
    openRegion({ r, el });
  }

  // ---------- Panel ----------
  let panel = null;
  let detailPanel = null;
  let detailTrigger = null;
  function closeDetail(restoreFocus = true) {
    if (!detailPanel) return;
    detailPanel.remove();
    detailPanel = null;
    panel.classList.remove('has-detail');
    detailTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) detailTrigger.focus({ preventScroll: true });
    detailTrigger = null;
  }
  function closePanel() {
    if (!panel) return;
    closeDetail(false);
    panel.remove(); panel = null; state.panel = null; state.sel = null; sel.hidden = true;
    try { history.replaceState(history.state, '', withParam('spec', null)); } catch (e) { /* bỏ qua */ }
    pageBtn.setAttribute('aria-pressed', 'false');
  }
  function deviceSwitch() {
    if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return null;
    return ui(h('div', { class: 'vs-device-switch', role: 'group', 'aria-label': 'Chế độ xem Specs',
      onclick: e => {
        const mode = e.target.closest('[data-spec-device]')?.dataset.specDevice;
        if (!mode || (mode === 'mobile') === !!previewPanel) return;
        const path = withParam('spec', new URLSearchParams(location.search).get('spec') || 'page');
        window.top.location.href = mode === 'mobile'
          ? '/mobile-preview.html?' + new URLSearchParams({ mode: 'specs', path })
          : path;
      } },
      h('vds-button', { 'data-spec-device': 'desktop', size: 'sm', variant: 'ghost-on-color',
        'aria-pressed': String(!previewPanel) }, 'Desktop'),
      h('vds-button', { 'data-spec-device': 'mobile', size: 'sm', variant: 'ghost-on-color',
        'aria-pressed': String(!!previewPanel) }, 'Mobile')));
  }

  function mountPanel(label, head, body, foot, host) {
    const wasOpen = !!panel;
    closeDetail(false);
    if (panel) panel.remove();
    panel = ui(h('aside', { class: 'vs-panel', role: 'dialog', 'aria-label': label },
      h('div', { class: 'vs-panel-head' }, h('div', { class: 'vs-handle', 'aria-hidden': 'true' }), head),
      body, foot || null));
    if (wasOpen) panel.style.animation = 'none';
    (host || previewPanel || document.body).append(panel);
    if (previewPanel) window.parent.VDS?.renderTags(previewPanel);
    return panel;
  }
  const closeBtn = () => h('button', { type: 'button', class: 'vs-icon-btn', 'aria-label': 'Đóng bảng specs', title: 'Đóng (Esc)', onclick: closePanel }, icon('Dismiss__Regular__20', '20'));
  const statusChip = s => h('span', { class: `vs-chip vs-st-${s} vds-text-microcopy-label-bold-xs` }, h('span', { class: 'vs-dot' }), STATUS[s]);
  const idChip = id => h('a', { class: 'vs-chip vs-chip-mono', href: docUrl(id), target: '_blank', rel: 'noopener', title: `Mở ${id} trong specs đầy đủ` }, id, icon('Open__Regular__16', '16'));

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
  const sectionItem = item => h('li', null, h('span', null,
    (Array.isArray(item) ? item : [item]).map(part => typeof part === 'string' ? part :
      h('a', { href: part.href, target: '_blank', rel: 'noopener' }, part.label))));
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

  function detailButton(label, open, attrs = {}) {
    return h('div', { onclick: e => { const trigger = e.target.closest('button'); if (trigger) open(trigger); } },
      h('vds-button', { variant: 'contained-bordered', size: 'sm', 'icon-right': 'Chevron__Right__Regular',
        'aria-controls': 'vs-detail-panel', 'aria-expanded': 'false', ...attrs }, label));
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

  function taskflowDiagram(flow, full = false) {
    const arrow = () => h('span', { class: 'vs-taskflow-arrow', 'aria-hidden': 'true' }, icon('Chevron__Down__Regular__12', '12'));
    const node = text => h('div', { class: 'vs-taskflow-node vds-text-microcopy-label-bold-sm' }, text);
    return h('figure', { class: 'vs-taskflow', 'aria-label': 'Sơ đồ luồng thao tác' },
      node(flow.start), arrow(),
      h('ul', { class: 'vs-taskflow-branches', role: 'list' }, flow.branches.map(({ label, steps }) =>
        h('li', { class: 'vs-taskflow-branch' }, node(label),
          full && h('ol', { class: 'vs-taskflow-steps' }, steps.map(sectionItem))))),
      arrow(), node(flow.finish),
      full && h('dl', { class: 'vs-taskflow-alternatives' },
        flow.alternatives.flatMap(({ label, text }) => [
          h('dt', { class: 'vds-text-microcopy-label-bold-sm' }, label), h('dd', null, text)
        ])));
  }

  // Danh sách Tổng quan · Hiển thị · Quy tắc dùng cho mọi vùng có topicSummary.
  function regionTopics(r, el) {
    const topics = [
      { label: 'Tổng quan', summary: r.topicSummary.overview },
      { label: 'Hiển thị', summary: r.topicSummary.display, sections: r.display },
      { label: 'Quy tắc', summary: r.topicSummary.rule, sections: r.detail, taskflow: r.taskflow }
    ];
    const shared = r.shared && h('p', { class: 'vs-what' }, h('b', null, 'Cách dùng trên các trang. '), r.shared);
    return h('div', null, shared, h('ul', { class: 'vs-topic-list', role: 'list' }, topics.filter(topic => topic.summary?.length).map(topic =>
      h('li', null, h('h3', { class: 'vds-text-heading-sm' }, topic.label),
        h('ul', { class: 'vs-bullets', role: 'list' }, topic.summary.map(sectionItem)),
        topic.sections?.length && detailButton('Xem thêm', trigger => showDetail(r, trigger, {
          title: `${topic.label} · ${r.name}`,
          sections: topic.sections,
          preview: topic.sections === r.display && r.key === 'header' && page.key === 'lich' ? headerPreview(el) : null
        }), { variant: 'link', 'aria-label': `Xem thêm ${topic.label}` }),
        topic.taskflow && h('section', { class: 'vs-taskflow-section', 'aria-label': 'Luồng thao tác' },
          h('h4', { class: 'vds-text-heading-xs' }, 'Luồng thao tác'),
          taskflowDiagram(topic.taskflow),
          detailButton('Xem đầy đủ', trigger => showDetail(r, trigger, {
            title: 'Luồng thao tác · Tuỳ chọn xem',
            sections: [],
            preview: taskflowDiagram(topic.taskflow, true)
          })))))));
  }

  function showDetail(r, trigger, { title: heading = `Chi tiết ${r.id}`, sections = r.detail, preview = null } = {}) {
    if (detailTrigger === trigger) {
      detailPanel.querySelector('h2').focus({ preventScroll: true });
      return;
    }
    closeDetail(false);
    const title = h('h2', { class: 'vs-title vds-text-heading-sm', id: 'vs-detail-title', tabindex: '-1' }, heading);
    detailPanel = ui(h('aside', { class: 'vs-panel vs-detail-panel', id: 'vs-detail-panel', role: 'dialog',
      'aria-labelledby': 'vs-detail-title', onkeydown: e => {
        if (e.key === 'Escape' && detailPanel) { e.preventDefault(); closeDetail(); }
      } },
      h('div', { class: 'vs-panel-head' }, h('div', { class: 'vs-handle', 'aria-hidden': 'true' }),
        h('div', { class: 'vs-detail-head' }, title,
          h('span', { onclick: () => closeDetail() },
            h('vds-button-touch', { icon: 'Dismiss__Regular', 'aria-label': 'Đóng chi tiết' })))),
      h('div', { class: 'vs-body' }, preview, renderSections(sections, true))));
    panel.after(detailPanel);
    panel.classList.add('has-detail');
    detailTrigger = trigger;
    detailTrigger.setAttribute('aria-expanded', 'true');
    if (previewPanel) window.parent.VDS?.renderTags(previewPanel);
    title.focus({ preventScroll: true });
  }

  function openRegion(hit) {
    const { r, el } = hit;
    state.panel = 'region';
    pageBtn.setAttribute('aria-pressed', 'false');
    state.sel = el ? hit : null;
    if (el) { fillTag(sel, hit); sel.hidden = false; place(sel, el); } else sel.hidden = true;
    // Mobile: sheet che nửa dưới, đưa vùng lên phần còn thấy được (dưới thanh dính của trang).
    const dialog = el?.closest('dialog[open]');
    if (el && isMobile() && !previewPanel && !dialog) {
      const top = el.getBoundingClientRect().top, safe = stickyBottom() + 8;
      if (top < safe || top > innerHeight * 0.3) window.scrollBy({ top: top - safe, behavior: smooth() });
    }
    hideHover();

    const chain = el ? ancestors(hit) : [];
    const crumbs = h('nav', { class: 'vs-crumbs vds-text-microcopy-label-regular-sm', 'aria-label': 'Vị trí vùng' },
      h('button', { type: 'button', class: 'vs-crumb', onclick: openPage }, page.name),
      ...chain.flatMap(a => [h('span', { class: 'vs-crumb-sep', 'aria-hidden': 'true' }, '›'), h('button', { type: 'button', class: 'vs-crumb', onclick: () => openRegion(a) }, a.r.name)]),
      h('span', { class: 'vs-crumb-sep', 'aria-hidden': 'true' }, '›'), h('span', { class: 'vs-crumb-cur', 'aria-current': 'location' }, r.name));
    const head = [
      h('div', { class: 'vs-head-row' }, crumbs, closeBtn()),
      h('h2', { class: 'vs-title vds-text-heading-sm' }, r.name),
      h('div', { class: 'vs-chips' }, r.detail ? h('span', { class: 'vs-chip vs-chip-mono' }, r.id) : idChip(r.id), statusChip(r.status), r.shared ? h('span', { class: 'vs-chip vds-text-microcopy-label-regular-xs', title: r.shared }, icon('Link__Regular__16', '16'), 'Dùng chung') : null, r.mobile ? h('span', { class: 'vs-chip vds-text-microcopy-label-regular-xs' }, icon('Phone__Regular__16', '16'), 'Mobile khác') : null)
    ];

    const rect = el && el.getBoundingClientRect();
    const body = h('div', { class: 'vs-body' },
      h('p', { class: 'vs-what' }, r.what),
      !el && h('div', { class: 'vs-callout' }, icon('EyeOff__Regular__20', '20'), h('p', null, h('b', null, 'Không thấy trên màn hình'),
        r.tab && !tabButton(r.tab) ? 'Vùng này chỉ hiện khi trang ở trạng thái khác. Ví dụ, các tab Diễn biến và Thống kê không hiện trước trận.' : 'Vùng này đang ẩn do trạng thái của trang hoặc chiều rộng màn hình.')),
      r.rules && r.rules.length && sec('Luật hiển thị', 'TextBulletList__Regular__20', h('ol', { class: 'vs-rules' }, r.rules.map(x => h('li', null, x)))),
      r.detail && !r.topicSummary && detailButton('Xem thông tin chi tiết', trigger => showDetail(r, trigger), { id: 'vs-detail-toggle', size: 'md' }),
      r.topicSummary ? regionTopics(r, el) : renderSections(r.sections || [], !!r.detail),
      r.mobile && !r.topicSummary && h('div', { class: 'vs-callout' }, icon('Phone__Regular__16', '20'), h('p', null, h('b', null, 'Trên điện thoại'), r.mobile)),
      r.data && sec('Dữ liệu', 'Info__Regular__16', h('p', { class: 'vs-what' }, r.data)),
      r.risks && r.risks.length && sec('Rủi ro đã biết', 'Warning__Regular__16', ...r.risks.map(id => {
        const [sev, text] = DATA.risks[id] || ['mid', ''];
        return h('a', { class: `vs-risk is-${sev}`, href: docUrl(id), target: '_blank', rel: 'noopener' },
          h('span', { class: 'vs-risk-id' }, id), h('span', null, h('b', null, `${SEV[sev]}. `), text));
      })),
      sec('Cho DEV', 'CodeBlock__Regular__16',
        h('dl', { class: 'vs-kv vds-text-microcopy-label-regular-sm' },
          h('dt', null, 'Kích thước'), h('dd', { class: 'vs-size' }, rect ? `${Math.round(rect.width)} × ${Math.round(rect.height)} px · màn ${innerWidth}px` : '—'),
          h('dt', null, 'Selector'), h('dd', null, copyBtn(r.sel, 'selector')),
          h('dt', null, 'Nguồn'), h('dd', { class: 'vs-codes' }, r.sources.map(ref => h('div', { class: 'vs-source' },
            h('a', { href: ref.href, target: '_blank', rel: 'noopener', title: 'Mở bản Git đã đẩy' }, ref.label),
            copyBtn(ref.label, ref.path)))))));

    const i = regions.indexOf(r);
    const step = d => { const next = regions[(i + d + regions.length) % regions.length]; select(next); };
    const foot = h('div', { class: 'vs-foot' },
      h('div', { class: 'vs-step' },
        h('button', { type: 'button', class: 'vs-icon-btn', 'aria-label': 'Vùng trước', title: 'Vùng trước (←)', onclick: () => step(-1) }, icon('Chevron__Left__Regular__16', '16')),
        h('span', { class: 'vs-step-n' }, `${r.n}/${regions.length}`),
        h('button', { type: 'button', class: 'vs-icon-btn', 'aria-label': 'Vùng sau', title: 'Vùng sau (→)', onclick: () => step(1) }, icon('Chevron__Right__Regular__16', '16'))),
      r.detail && !r.topicSummary
        ? h('span', { class: 'vs-detail-foot', onclick: e => { const trigger = e.target.closest('button'); if (trigger) showDetail(r, trigger); } },
          h('vds-button', { variant: 'link', 'icon-right': 'Chevron__Right__Regular',
            'aria-controls': 'vs-detail-panel', 'aria-expanded': 'false' }, 'Specs đầy đủ'))
        : h('a', { class: 'vs-doc vds-text-microcopy-label-bold-sm', href: docUrl(r.id), target: '_blank', rel: 'noopener' }, 'Specs đầy đủ', icon('Open__Regular__16', '16')));
    mountPanel(`Specs: ${r.name}`, head, body, foot, dialog);
    if (!dialog) dock(el);
    state.step = step;
    if (r === initialRegion && requestedTopic) {
      const label = `Xem thêm ${requestedTopic}`;
      requestedTopic = null;
      window.VDS?.renderTags(panel);
      panel.querySelector(`button[aria-label="${label}"]`)?.click();
    }
    try { history.replaceState(history.state, '', withParam('spec', r.key)); } catch (e) { /* bỏ qua */ }
  }

  // Desktop: vùng nằm dưới panel (cột phải) thì đưa panel sang trái để không che chính vùng đang xem.
  function dock(el) {
    if (!panel || !el || isMobile() || previewPanel) return;
    const w = panel.getBoundingClientRect().width + 24, b = el.getBoundingClientRect();
    panel.classList.toggle('is-left', b.right > innerWidth - w && b.left > w);
  }
  function openPage() {
    state.panel = 'page';
    state.sel = null; sel.hidden = true;
    pageBtn.setAttribute('aria-pressed', 'true');
    const counts = regions.reduce((m, r) => (m[r.status] = (m[r.status] || 0) + 1, m), {});
    const list = h('ul', { class: 'vs-list', role: 'list' });
    const input = h('input', { type: 'search', placeholder: 'Tìm vùng, mã specs, selector…', 'aria-label': 'Tìm vùng' });
    const empty = h('p', { class: 'vs-empty vds-text-microcopy-label-regular-sm', hidden: true }, 'Không có vùng khớp.');
    const render = () => {
      const q = input.value.trim().toLowerCase();
      let group = null;
      const rows = regions.filter(r => !q || [r.name, r.id, r.sel, r.what, r.shared || ''].join(' ').toLowerCase().includes(q)).flatMap(r => {
        const label = r.tab ? TAB_NAMES[r.tab] || r.tab : 'Chung của trang';
        const head = label !== group ? h('li', { class: 'vs-list-group vds-text-microcopy-label-bold-xs', role: 'presentation' }, label) : null;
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
          h('span', { class: 'vs-item-main' }, h('span', { class: 'vs-item-name vds-text-microcopy-label-bold-md' }, r.name), h('span', { class: 'vs-item-sub vds-text-microcopy-label-regular-xs' }, r.what)),
          h('span', { class: `vs-item-side vs-st-${r.status}` }, on ? null : h('span', { class: 'vs-off', title: r.tab ? 'Bấm để mở tab chứa vùng này' : 'Không thấy ở màn hình hiện tại' }, r.tab ? `tab ${r.tab}` : 'ẩn'), h('span', null, r.id), h('span', { class: 'vs-dot', title: STATUS[r.status] })));
        item.addEventListener('mouseenter', () => { const el = firstInView(r) || firstVisible(r); if (el && inView(el)) showHover({ r, el }); });
        item.addEventListener('mouseleave', hideHover);
        return h('li', null, item);
    };
    input.addEventListener('input', render);
    render();
    const head = [
      h('div', { class: 'vs-head-row' }, h('span', { class: 'vs-crumbs vds-text-microcopy-label-regular-sm' }, 'Trang này'), closeBtn()),
      h('h2', { class: 'vs-title vds-text-heading-sm' }, page.name),
      h('div', { class: 'vs-chips' }, idChip(page.id), h('span', { class: 'vs-chip vds-text-microcopy-label-regular-xs' }, `${regions.length} vùng`), h('span', { class: 'vs-chip vds-text-microcopy-label-regular-xs' }, `Cập nhật ${DATA.updated}`))
    ];
    const body = h('div', { class: 'vs-body' },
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
    const searchRegion = regions.find(r => r.key === 'header-search');
    if (searchRegion) dock(firstVisible(searchRegion));
    if (!matchMedia('(max-width: 768px)').matches) input.focus({ preventScroll: true });
    try { history.replaceState(history.state, '', withParam('spec', null)); } catch (e) { /* bỏ qua */ }
  }

  // ---------- Bật / tắt ----------
  function setOn(on) {
    state.on = on;
    document.documentElement.classList.toggle('vs-inspecting', on);
    launch.setAttribute('aria-pressed', String(on));
    controls.hidden = !on;
    if (!on) { hideHover(); closePanel(); setLabels(false); }
  }
  function withParam(key, val) {
    const u = new URL(location.href);
    if (val == null) u.searchParams.delete(key); else u.searchParams.set(key, val);
    return u.pathname + u.search + u.hash;
  }
  let toastTimer = 0;
  function toast(text) {
    document.querySelector('.vs-toast')?.remove();
    const t = ui(h('div', { class: 'vs-toast vds-text-microcopy-label-regular-sm', role: 'status' }, text));
    document.body.append(t);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2600);
  }

  const launch = ui(h('button', { type: 'button', id: 'vs-launch', class: 'vs-launch vds-text-microcopy-label-bold-sm', 'aria-pressed': 'false', title: 'Soi specs của trang (Alt+S)', onclick: () => { setOn(!state.on); if (state.on && !state.panel && !isMobile()) openPage(); } },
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
      addEventListener('pageshow', () => { if (!controls.isConnected) host.append(controls); });
      addEventListener('pagehide', () => { controls.remove(); closeDetail(false); panel?.remove(); });
    }
  }
  document.body.append(hl, sel, pins, launch);
  if (!switcher) document.body.append(controls);
  document.addEventListener('pointermove', onMove, { passive: true });
  // Chặn thao tác của trang khi đang soi; không chặn touch để vẫn cuộn được trên mobile.
  ['click', 'mousedown', 'pointerdown', 'mouseup', 'pointerup'].forEach(t => document.addEventListener(t, swallow, { capture: true, passive: false }));
  document.addEventListener('close', event => {
    if (panel?.parentElement !== event.target) return;
    const manager = document.querySelector(`dialog[open] ${favoriteManager}`);
    if (event.target.matches('dialog.vne-auth') && manager) openFavoriteSpecs('fav-manager', manager);
    else closePanel();
  }, true);
  addEventListener('scroll', schedule, { passive: true, capture: true });
  addEventListener('resize', schedule, { passive: true });
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if (e.altKey && e.code === 'KeyS') { e.preventDefault(); setOn(!state.on); if (state.on && !state.panel && !isMobile()) openPage(); return; }
    if (!state.on || searchIsOpen() || e.target.closest(calendarPopup)) return;
    if (e.key === 'Escape') { e.preventDefault(); if (detailPanel) closeDetail(); else if (panel) closePanel(); else setOn(false); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === 'l') setLabels(!state.labels);
    else if (e.key.toLowerCase() === 'p') (state.panel === 'page' ? closePanel() : openPage());
    else if (state.panel === 'region' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); state.step(e.key === 'ArrowLeft' ? -1 : 1); }
  }, true);

  // Mở thẳng một vùng: ?spec=news hoặc ?spec=MD-08 (đợi dữ liệu trang tải xong)
  const specParams = new URLSearchParams(location.search);
  const want = specParams.get('spec');
  const initialRegion = regions.find(r => r.key === want) || regions.find(r => r.id === want);
  const detailTopic = { rule: 'Quy tắc', display: 'Hiển thị' };
  let requestedTopic = detailTopic[specParams.get('spec-detail')] || null;
  if (want === 'page') {
    setOn(true);
    openPage();
  } else if (want) {
    let tries = 0;
    const t = setInterval(() => {
      if (!initialRegion) return clearInterval(t);
      if (firstVisible(initialRegion) || ++tries > 20) { clearInterval(t); setOn(true); select(initialRegion); }
    }, 400);
  }
})();
