// CHỈ ĐỂ BẤM THỬ BẢN TĨNH, KHÔNG CẦN CẮT. Không gọi API.
// Mỗi trạng thái nằm trong <template data-demo-state> cuối trang: danh sách vị trí trong body cần đổi thuộc tính hoặc thay nội dung.
// Bấm nút tương ứng thì dựng lại body từ bản gốc rồi áp trạng thái đó.
(() => {
  const store = document.getElementById('demo-states');
  if (!store) return;
  const states = [...store.querySelectorAll(':scope > template[data-demo-state]')].map(t => ({
    ...JSON.parse(t.dataset.demo),
    name: t.dataset.demoState,
    ops: [...t.content.children].map(o => ({
      p: o.dataset.demoPath ? o.dataset.demoPath.split('.').map(Number) : [],
      a: o.dataset.demoAttrs && JSON.parse(o.dataset.demoAttrs),
      h: o.hasAttribute('data-demo-html') ? o.content : null,
    })),
  }));
  const byName = Object.fromEntries(states.map(s => [s.name, s]));
  store.remove();
  const pristine = document.body.cloneNode(true);
  let cur = '';
  window.vdsDemo = { names: states.map(s => s.name), go: n => go(n) }; // dùng cho bước lọc CSS khi xuất

  const at = (root, p) => p.reduce((e, i) => e && [...e.children].filter(c => c.tagName !== 'SCRIPT')[i], root);
  function go(name) {
    const y = scrollY, body = pristine.cloneNode(true);
    for (const op of byName[name]?.ops || []) {
      const e = at(body, op.p);
      if (!e) continue;
      for (const [k, v] of Object.entries(op.a || {})) v === null ? e.removeAttribute(k) : e.setAttribute(k, v);
      if (op.h) e.replaceChildren(op.h.cloneNode(true));
    }
    document.body.replaceWith(body);
    scrollTo(0, y);
    cur = name;
  }

  const hit = (el, sel) => {
    if (!sel.startsWith('text:')) return el.closest(sel);
    const b = el.closest('button,a');
    return b && b.textContent.trim() === sel.slice(5);
  };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  document.addEventListener('click', e => {
    const t = e.target;
    const st = states.find(s => s.on && (!s.from || s.from.includes(cur)) && s.on.some(sel => hit(t, sel)));
    if (st) {
      e.preventDefault(); e.stopPropagation();
      go(st.toggle && cur === st.name ? '' : st.name);
      return;
    }
    const box = byName[cur]?.box;
    if (box) {
      // Nút đóng: data-action close…/…Close/…Back, hoặc nút có nhãn "Đóng"
      const close = t.closest('[data-action^=close], [data-action$=Close], [data-action$=Back]');
      const btn = t.closest('button, a');
      const isClose = (close && (!/OnBackdrop$/.test(close.dataset.action) || t === close))
        || (btn && (btn.getAttribute('aria-label') || btn.textContent).trim() === 'Đóng');
      if (isClose || (!t.closest(box) && !t.closest('input'))) { e.preventDefault(); e.stopPropagation(); go(''); return; }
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
    if (e.key === 'Escape' && byName[cur]?.box) go('');
  });

  // Ô tìm: trạng thái tìm được chụp với từ "man". Gõ từ cùng gốc thì dùng trạng thái đó, từ khác thì lọc danh sách mặc định.
  document.addEventListener('input', e => {
    const st = states.find(s => s.search && e.target.matches(s.search));
    if (!st) return;
    const q = norm(e.target.value.trim());
    const want = q && ('man'.startsWith(q) || q.startsWith('man')) ? st.name : (st.empty || '');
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
