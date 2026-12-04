/* Specs Kit viewer: bảng Specs theo vùng, mở ngay trên trang. Dữ liệu: window.SPECS_DATA (xem SCHEMA.md).
   Phím: Alt+S bật/tắt · Esc đóng · ←/→ vùng trước/sau · P Tổng quan. URL: ?spec=<key|page> · ?specs=0 tắt. */
(function () {
  'use strict';
  const DATA = window.SPECS_DATA || window.VNE_SPECS;
  const params = new URLSearchParams(location.search);
  if (!DATA || params.get('specs') === '0' || document.getElementById('sv-launch')) return;
  const page = DATA.pages.find(p => (p.match instanceof RegExp ? p.match : new RegExp(p.match || '')).test(location.pathname));
  if (!page) return;

  const STATUS = { ok: 'Đã chạy', sim: 'Mô phỏng', hidden: 'Đang ẩn', bug: 'Có lỗi đã biết' };
  const regions = page.regions.map((r, i) => Object.assign({ n: i + 1 }, r));
  const byKey = new Map(regions.map(r => [r.key, r]));
  const state = { on: false, current: null, hover: null };

  // ---------- DOM helper (không innerHTML) ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false && kid !== '') el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  const hasVds = () => !!(customElements.get('vds-icon') || document.querySelector('script[src*="vds-components"]'));
  // Có VDS thì dùng <vds-icon>, không thì ký tự dự phòng.
  const icon = (name, glyph) => hasVds()
    ? h('vds-icon', { name, 'aria-hidden': 'true' })
    : h('span', { class: 'sv-glyph', 'aria-hidden': 'true' }, glyph);
  const ui = el => { el.setAttribute('data-sv-ui', ''); return el; };
  const isUi = n => !!(n && n.closest && n.closest('[data-sv-ui]'));

  // ---------- Tìm vùng ----------
  const visible = el => { const b = el.getBoundingClientRect(); return b.width > 1 && b.height > 1; };
  const elOf = r => { try { return [...document.querySelectorAll(r.sel)].find(visible) || null; } catch (e) { return null; } };
  function regionAt(node) {
    for (let el = node; el && el !== document.body; el = el.parentElement) {
      for (let i = regions.length - 1; i >= 0; i--) {
        try { if (el.matches(regions[i].sel)) return { r: regions[i], el }; } catch (e) { /* selector lỗi */ }
      }
    }
    return null;
  }

  // ---------- Khung chọn ----------
  const tag = () => h('span', { class: 'sv-tag' });
  const hl = ui(h('div', { class: 'sv-box sv-hl', hidden: true, 'aria-hidden': 'true' }, tag()));
  const sel = ui(h('div', { class: 'sv-box sv-sel', hidden: true, 'aria-hidden': 'true' }, tag()));
  function place(box, r, el) {
    if (!el) { box.hidden = true; return; }
    const b = el.getBoundingClientRect();
    Object.assign(box.style, { top: b.top + 'px', left: b.left + 'px', width: b.width + 'px', height: b.height + 'px' });
    box.firstChild.textContent = `${r.id ? r.id + ' · ' : ''}${r.name}`;
    box.hidden = false;
  }
  const reposition = () => {
    if (state.hover) place(hl, state.hover.r, state.hover.el);
    if (state.current) place(sel, state.current, elOf(state.current));
  };

  // ---------- Nội dung ----------
  const text = v => {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
    if (!Array.isArray(v)) return h('p', null, v);
    return h('ul', { class: 'sv-list' }, v.map(it => typeof it === 'string'
      ? h('li', null, it)
      : h('li', null, h('strong', null, it.label), ' ', it.text)));
  };
  const field = (label, v) => { const t = text(v); return t && h('div', { class: 'sv-field' }, h('h4', { class: 'sv-label' }, label), t); };
  const sec = (title, ...kids) => {
    const body = kids.flat().filter(Boolean);
    return body.length ? h('section', { class: 'sv-sec' }, h('h3', { class: 'sv-sec-h' }, title), body) : null;
  };
  const link = key => { const r = byKey.get(key); return r && h('a', { href: specUrl(key), class: 'sv-link', onclick: e => { e.preventDefault(); openRegion(r); } }, r.name); };

  function ruleTable(t) {
    if (!t) return null;
    return h('div', { class: 'sv-table-wrap' }, h('table', { class: 'sv-table' },
      h('thead', null, h('tr', null, t.columns.map(c => h('th', { scope: 'col' }, c)))),
      h('tbody', null, t.rows.map(row => h('tr', null, row.map((c, i) => i ? h('td', null, c) : h('th', { scope: 'row' }, c)))))));
  }

  function taskflow(f) {
    if (!f) return null;
    if (Array.isArray(f)) return h('ol', { class: 'sv-steps' }, f.map(s => h('li', null, s)));
    const node = (cls, t) => h('div', { class: `sv-node ${cls}` }, t);
    return h('div', { class: 'sv-flow' },
      f.title && h('p', { class: 'sv-flow-title' }, f.title),
      f.start && node('is-start', f.start),
      f.decision && node('is-decision', f.decision),
      f.branches && h('div', { class: 'sv-branches' }, f.branches.map(b => h('div', { class: 'sv-branch' },
        h('span', { class: 'sv-branch-label' }, b.label),
        (b.steps || []).map(s => node('is-step', s)),
        b.outcome && node('is-end', b.outcome)))),
      f.steps && f.steps.map(s => node('is-step', s)),
      f.finish && node('is-end', f.finish),
      f.alternatives && field('Thoát hoặc ngoại lệ', f.alternatives));
  }

  function acceptance(list) {
    if (!list || !list.length) return null;
    const ca = c => h('dl', { class: 'sv-case' },
      h('dt', null, 'Điều kiện'), h('dd', null, c.given),
      h('dt', null, 'Thao tác'), h('dd', null, c.when),
      h('dt', null, 'Kết quả'), h('dd', null, c.then));
    return [ca(list[0]), list.length > 1 && h('details', { class: 'sv-more' }, h('summary', null, `Ca kiểm khác (${list.length - 1})`), list.slice(1).map(ca))];
  }

  // ---------- Bảng ----------
  const panel = ui(h('aside', { class: 'sv-panel', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'sv-title', hidden: true }));
  const closeBtn = () => h('button', { type: 'button', class: 'sv-icon-btn', 'aria-label': 'Đóng', title: 'Đóng (Esc)', onclick: closePanel }, icon('Dismiss__Regular__20', '×'));

  function specUrl(key) {
    const u = new URL(location.href);
    if (key) u.searchParams.set('spec', key); else u.searchParams.delete('spec');
    return u.pathname + u.search + u.hash;
  }
  const syncUrl = key => history.replaceState(history.state, '', specUrl(key));

  function show(...kids) {
    panel.replaceChildren(...kids.filter(Boolean));
    panel.hidden = false;
    document.documentElement.classList.add('sv-panel-open');
    panel.scrollTop = 0;
    panel.querySelector('#sv-title')?.focus({ preventScroll: true });
  }

  function openRegion(r) {
    setOn(true);
    state.current = r;
    const el = elOf(r);
    if (el) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    requestAnimationFrame(reposition);
    const i = regions.indexOf(r);
    const nav = (d, label, glyph, name) => h('button', { type: 'button', class: 'sv-icon-btn', 'aria-label': label, title: label,
      disabled: !regions[i + d], onclick: () => regions[i + d] && openRegion(regions[i + d]) }, icon(name, glyph));
    const rule = r.rule || {};
    show(
      h('header', { class: 'sv-head' },
        h('div', { class: 'sv-head-row' },
          h('nav', { class: 'sv-crumbs', 'aria-label': 'Vị trí vùng' },
            h('a', { href: specUrl('page'), onclick: e => { e.preventDefault(); openPage(); } }, page.name), ' › ', `${r.n}/${regions.length}`),
          h('div', { class: 'sv-head-actions' },
            nav(-1, 'Vùng trước (←)', '‹', 'Chevron__Left__Regular__16'),
            nav(1, 'Vùng sau (→)', '›', 'Chevron__Right__Regular__16'), closeBtn())),
        h('h2', { class: 'sv-title', id: 'sv-title', tabindex: '-1' }, r.name),
        h('div', { class: 'sv-chips' },
          r.id && h('span', { class: 'sv-chip' }, r.id),
          r.status && h('span', { class: `sv-chip sv-st-${r.status}` }, STATUS[r.status] || r.status),
          !el && h('span', { class: 'sv-chip sv-st-hidden' }, 'Không thấy vùng trên trang'))),
      h('div', { class: 'sv-body' },
        r.summary && h('p', { class: 'sv-summary' }, r.summary),
        sec('A. Quy tắc RULE', field('Nguồn dữ liệu', rule.source), field('Số lượng', rule.count), field('Thứ tự', rule.order), ruleTable(r.ruleTable)),
        sec('B. Hiển thị', field('Thành phần', rule.display), field('Trạng thái', rule.states)),
        sec('C. Điều hướng', text(rule.navigation)),
        sec('Taskflow', taskflow(r.taskflow)),
        sec('QC · Kiểm nhanh', acceptance(r.acceptance)),
        sec('DEV · Thông tin kỹ thuật', field('Selector', [r.sel]), text(r.dev)),
        sec('Câu hỏi còn mở', text(r.open)),
        sec('Vùng liên quan', r.related && h('ul', { class: 'sv-list sv-related' }, r.related.map(k => { const a = link(k); return a && h('li', null, a); })))));
    syncUrl(r.key);
  }

  function openPage() {
    setOn(true);
    state.current = null;
    sel.hidden = true;
    const search = h('input', { type: 'search', class: 'sv-search', placeholder: 'Tìm vùng theo tên hoặc mã', 'aria-label': 'Tìm vùng' });
    const empty = h('p', { class: 'sv-empty', hidden: true }, 'Không có vùng khớp.');
    const item = r => h('li', { 'data-q': `${r.name} ${r.id || ''} ${r.key}`.toLowerCase() },
      h('button', { type: 'button', class: 'sv-item', onclick: () => openRegion(r) },
        h('span', { class: 'sv-item-n' }, r.n), h('span', { class: 'sv-item-name' }, r.name),
        h('span', { class: `sv-chip sv-st-${r.status}` }, r.id || STATUS[r.status])));
    const list = h('ul', { class: 'sv-items' }, regions.map(item));
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let n = 0;
      for (const li of list.children) { li.hidden = !li.dataset.q.includes(q); n += !li.hidden; }
      empty.hidden = n > 0;
    });
    const guide = (page.readingGuide || []).map(g => { const r = byKey.get(g.key); return r && h('li', null,
      h('button', { type: 'button', class: 'sv-item sv-guide', onclick: () => openRegion(r) },
        h('span', { class: 'sv-item-name' }, g.label || r.name), h('span', { class: 'sv-guide-sum' }, g.summary))); }).filter(Boolean);
    show(
      h('header', { class: 'sv-head' },
        h('div', { class: 'sv-head-row' }, h('span', { class: 'sv-crumbs' }, DATA.project || 'Trang này'), h('div', { class: 'sv-head-actions' }, closeBtn())),
        h('h2', { class: 'sv-title', id: 'sv-title', tabindex: '-1' }, `Tổng quan · ${page.name}`),
        h('div', { class: 'sv-chips' }, h('span', { class: 'sv-chip' }, `${regions.length} vùng`), DATA.updated && h('span', { class: 'sv-chip' }, `Cập nhật ${DATA.updated}`))),
      h('div', { class: 'sv-body' },
        guide.length && sec('Đọc trước', h('ul', { class: 'sv-items' }, guide)),
        sec('Mọi vùng', search, list, empty),
        h('p', { class: 'sv-keys' }, 'Alt+S bật/tắt · Rê chuột rồi bấm vùng · ←/→ đổi vùng · P Tổng quan · Esc đóng')));
    syncUrl('page');
  }

  function closePanel() {
    panel.hidden = true;
    sel.hidden = true;
    state.current = null;
    document.documentElement.classList.remove('sv-panel-open');
    syncUrl(null);
    launch.focus({ preventScroll: true });
  }

  // ---------- Bật/tắt ----------
  const launch = ui(h('button', { type: 'button', id: 'sv-launch', class: 'sv-launch', 'aria-pressed': 'false', title: 'Specs của trang (Alt+S)', onclick: () => toggle() },
    icon('DocumentBulletList__Regular__20', '≡'), h('span', null, 'Specs'), h('span', { class: 'sv-count', 'aria-label': `${regions.length} vùng` }, regions.length)));

  function setOn(on) {
    state.on = on;
    launch.setAttribute('aria-pressed', String(on));
    document.documentElement.classList.toggle('sv-on', on);
    if (!on) { hl.hidden = true; state.hover = null; if (!panel.hidden) closePanel(); }
  }
  const toggle = () => (state.on ? setOn(false) : openPage());

  // ---------- Sự kiện ----------
  document.addEventListener('pointermove', e => {
    if (!state.on || isUi(e.target)) { hl.hidden = true; state.hover = null; return; }
    state.hover = regionAt(e.target);
    if (state.hover) place(hl, state.hover.r, state.hover.el); else hl.hidden = true;
  }, { passive: true });
  // Khi soi, bấm vùng mở Specs thay vì chạy thao tác gốc.
  document.addEventListener('click', e => {
    if (!state.on || isUi(e.target)) return;
    const hit = regionAt(e.target);
    if (!hit) return;
    e.preventDefault();
    e.stopPropagation();
    openRegion(hit.r);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.altKey && e.code === 'KeyS') { e.preventDefault(); toggle(); return; }
    if (!state.on || e.target.matches?.('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'Escape') { panel.hidden ? setOn(false) : closePanel(); }
    else if (e.key === 'p' || e.key === 'P') openPage();
    else if (state.current && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const next = regions[regions.indexOf(state.current) + (e.key === 'ArrowRight' ? 1 : -1)];
      if (next) { e.preventDefault(); openRegion(next); }
    }
  });
  addEventListener('scroll', () => requestAnimationFrame(reposition), { passive: true, capture: true });
  addEventListener('resize', () => requestAnimationFrame(reposition));

  document.body.append(hl, sel, panel, launch);
  const start = params.get('spec');
  if (start === 'page') openPage();
  else if (start) { const r = byKey.get(start) || regions.find(x => x.id === start); if (r) openRegion(r); }
})();
