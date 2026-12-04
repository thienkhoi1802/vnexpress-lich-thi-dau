// CHỈ ĐỂ BẤM THỬ BẢN TĨNH, KHÔNG CẦN CẮT. Không gọi API.
// Mỗi trạng thái nằm trong <template data-demo-state> cuối trang: danh sách vị trí trong body cần đổi thuộc tính hoặc thay nội dung.
// Bấm nút tương ứng thì dựng lại body từ bản gốc rồi áp trạng thái đó.
(() => {
  const store = document.getElementById('demo-states');
  if (!store) return;
  const parse = t => [...t.content.children].map(o => ({
    p: o.dataset.demoPath ? o.dataset.demoPath.split('.').map(Number) : [],
    a: o.dataset.demoAttrs && JSON.parse(o.dataset.demoAttrs),
    h: o.hasAttribute('data-demo-html') ? o.content : null,
  }));
  const all = [...store.querySelectorAll(':scope > template[data-demo-state]')].map(t => ({
    ...JSON.parse(t.dataset.demo),
    name: t.dataset.demoState,
    view: t.dataset.demoView || 'desktop',
    ops: parse(t),
  }));
  // Một file cho cả 2 khổ: HTML trong body là bản Laptop; ≤768px áp thêm khác biệt của Mobile (template data-demo-base) rồi mới tới trạng thái
  const baseTpl = store.querySelector(':scope > template[data-demo-base]');
  const mobileOps = baseTpl ? parse(baseTpl) : [];
  const root = baseTpl ? JSON.parse(baseTpl.dataset.demoRoot) : { desktop: {}, mobile: {} };
  const mq = matchMedia(baseTpl?.dataset.demoMedia || '(max-width: 768px)');
  let view, states, byName;
  const setView = () => {
    view = baseTpl && mq.matches ? 'mobile' : 'desktop';
    states = all.filter(s => s.view === view);
    byName = Object.fromEntries(states.map(s => [s.name, s]));
    for (const [k, v] of Object.entries(root[view])) v === null ? document.documentElement.removeAttribute(k) : document.documentElement.setAttribute(k, v);
  };
  setView();
  const pageTpl = store.querySelector(':scope > template[data-demo-page]');
  const page = pageTpl ? JSON.parse(pageTpl.dataset.demoPage) : {};
  store.remove();
  const pristine = document.body.cloneNode(true);
  let cur = '';
  window.vdsDemo = { get names() { return states.map(s => s.name); }, get states() { return states; }, view: () => view, cur: () => cur, go: n => go(n) }; // dùng cho bước lọc CSS khi xuất

  const at = (root, p) => p.reduce((e, i) => e && [...e.children].filter(c => c.tagName !== 'SCRIPT')[i], root);
  const apply = (body, ops) => {
    for (const op of ops) {
      const e = at(body, op.p);
      if (!e) continue;
      for (const [k, v] of Object.entries(op.a || {})) v === null ? e.removeAttribute(k) : e.setAttribute(k, v);
      if (op.h) e.replaceChildren(op.h.cloneNode(true));
    }
  };
  function go(name) {
    const y = scrollY, body = pristine.cloneNode(true);
    if (view === 'mobile') apply(body, mobileOps);
    apply(body, byName[name]?.ops || []);
    document.body.replaceWith(body);
    scrollTo(0, y);
    cur = name;
  }
  if (view === 'mobile') go('');
  // Kéo F12 qua mốc 768px: đổi bộ HTML; trạng thái nào khổ mới không có thì về trang gốc
  mq.addEventListener('change', () => { setView(); go(byName[cur] ? cur : ''); });

  const hit = (el, sel) => {
    if (!sel.startsWith('text:')) return el.closest(sel);
    const b = el.closest('button,a');
    return b && b.textContent.trim() === sel.slice(5);
  };
  // Thao tác tại chỗ, làm giống hàm cùng tên trong app: cuộn dải, mở rộng hàng, cuộn tới ngày
  function local(t) {
    const el = t.closest('[data-action]');
    const a = el?.dataset.action, arg = el?.dataset.arg;
    const ctl = () => document.getElementById(el.getAttribute('aria-controls'));
    if (a === 'slideTopMatches') document.getElementById('top-widget-matches-container')?.scrollBy({ left: Number(arg) * 280, behavior: 'smooth' });
    else if (a === 'scrollTeamDates') { const s = ctl(); s?.scrollBy({ left: Number(arg) * s.clientWidth * 0.8, behavior: 'smooth' }); }
    else if (a === 'toggleSquadPlayerStats') { const d = ctl(); if (d) { d.hidden = !d.hidden; el.setAttribute('aria-expanded', String(!d.hidden)); } }
    else if (a === 'selectLeagueDay' || a === 'selectFixturesDate') {
      const sec = document.querySelector(`[data-league-day="${arg}"], [data-team-day="${arg}"]`);
      sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.parentElement.querySelectorAll('[aria-current], [aria-selected]').forEach(b => b.removeAttribute(b.hasAttribute('aria-current') ? 'aria-current' : 'aria-selected'));
      el.setAttribute('aria-current', 'date');
    } else return false;
    return true;
  }
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  document.addEventListener('click', e => {
    const t = e.target;
    const st = states.find(s => s.on && (!s.from || s.from.includes(cur)) && s.on.some(sel => hit(t, sel)));
    if (st) {
      e.preventDefault(); e.stopPropagation();
      go(st.toggle && cur === st.name ? (st.back || '') : st.name);
      return;
    }
    // Nút chuyển sang trang khác (tab Giải dạng button) và nút về trạng thái gốc
    const navSel = Object.keys(page.nav || {}).find(sel => t.closest(sel));
    if (navSel) { e.preventDefault(); location.href = page.nav[navSel]; return; }
    if ((page.reset || []).some(sel => t.closest(sel))) { e.preventDefault(); e.stopPropagation(); go(''); return; }
    if (local(t)) { e.preventDefault(); return; }
    const box = byName[cur]?.box;
    if (box) {
      // Nút đóng: data-action close…/…Close/…Back, hoặc nút có nhãn bắt đầu bằng "Đóng"
      const close = t.closest('[data-action^=close], [data-action$=Close], [data-action$=Back]');
      const btn = t.closest('button, a');
      const isClose = (close && (!/OnBackdrop$/.test(close.dataset.action) || t === close))
        || (btn && /^Đóng/.test((btn.getAttribute('aria-label') || btn.textContent).trim()));
      if (isClose || (!t.closest(box) && !t.closest('input'))) { e.preventDefault(); e.stopPropagation(); go(byName[cur].back || ''); return; }
    }
    // Mũi tên trước/sau của dải ngày: cuộn dải và ẩn/hiện mũi tên theo vị trí
    const slide = t.closest('[data-action=slideDates]');
    if (slide) {
      e.preventDefault();
      // Giống slideDates trong app: ≤640px cuộn cả thanh, rộng hơn cuộn dải ngày; mỗi lần 140px
      const bar = slide.closest('.vne-date-nav-bar') || slide.parentElement;
      const slider = document.getElementById('date-slider-container');
      const strip = innerWidth <= 640 && !slider?.classList.contains('results-date-strip') ? bar : slider;
      if (strip) {
        strip.scrollBy({ left: Number(slide.dataset.arg) * 140, behavior: 'smooth' });
        const sync = () => {
          const start = strip.scrollLeft <= 1, end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
          const prev = bar.querySelector('[data-action=slideDates][data-arg="-1"]'), next = bar.querySelector('[data-action=slideDates][data-arg="1"]');
          if (prev) prev.hidden = start;
          if (next) next.hidden = end;
          bar.classList.toggle('has-prev-date', !start);
          bar.classList.toggle('has-next-date', !end);
        };
        strip.addEventListener('scrollend', sync, { once: true });
        setTimeout(sync, 600);
      }
      return;
    }
    if (t.closest('a[href="#"], button')) e.preventDefault();
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && byName[cur]?.box) go(byName[cur].back || '');
  });

  // Ô tìm: trạng thái tìm được chụp với một từ (query, mặc định "man"). Gõ từ cùng gốc thì dùng trạng thái đó, từ khác thì lọc danh sách mặc định.
  document.addEventListener('input', e => {
    const st = states.find(s => s.search && e.target.matches(s.search));
    if (!st) return;
    const q = norm(e.target.value.trim());
    const cq = st.query || 'man';
    const want = q && (cq.startsWith(q) || q.startsWith(cq)) ? st.name : (st.empty || '');
    if (cur !== want) {
      go(want);
      const input = document.querySelector(st.search);
      input.value = e.target.value;
      input.focus();
    }
    const box = document.querySelector(st.results || st.box || 'body');
    if (!q || !box) return;
    for (const row of box.querySelectorAll(st.items || 'li, .vne-pick-row')) row.hidden = !norm(row.textContent).includes(q);
    for (const sec of box.querySelectorAll('section')) sec.hidden = !!sec.querySelector('li, .vne-pick-row') && !sec.querySelector('li:not([hidden]), .vne-pick-row:not([hidden])');
  });
})();
