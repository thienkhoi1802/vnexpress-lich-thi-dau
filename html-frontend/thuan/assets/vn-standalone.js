/* Chạy bản HTML thuần không cần server: nạp trước mọi script của trang.
 * - fetch('/api/…') và icon VDS trả từ dữ liệu đã chụp (assets/data/*.js).
 * - Đường dẫn ảo: app đọc __vnLoc.pathname/search thay cho location (trang mở bằng file:// hoặc thư mục con).
 * - Link nội bộ (/giai-dau/…, /tran-dau/…) mở file .html tương ứng; trang không có trong bộ thì giữ nguyên trang.
 * - Giữ ngày giờ đúng lúc chụp để lịch, live, "hôm nay" khớp dữ liệu.
 */
(function () {
  var cfg = window.__VN_PAGE || {};
  var api = window.__VN_API || {};
  var files = window.__VN_ASSETS || {};
  var pages = window.__VN_PAGES || {};
  window.__vnRoot = cfg.root || 'assets/';

  // Ngày giờ: đứng ở thời điểm chụp, vẫn chạy tiếp theo đồng hồ thật
  if (cfg.now) {
    var RealDate = Date, offset = cfg.now - RealDate.now();
    var FrozenDate = function (a, b, c, d, e, f, g) {
      if (!(this instanceof FrozenDate)) return new RealDate(RealDate.now() + offset).toString();
      var n = arguments.length;
      return n === 0 ? new RealDate(RealDate.now() + offset) : n === 1 ? new RealDate(a) : new RealDate(a, b, n > 2 ? c : 1, n > 3 ? d : 0, n > 4 ? e : 0, n > 5 ? f : 0, n > 6 ? g : 0);
    };
    FrozenDate.prototype = RealDate.prototype;
    FrozenDate.now = function () { return RealDate.now() + offset; };
    FrozenDate.parse = RealDate.parse;
    FrozenDate.UTC = RealDate.UTC;
    window.Date = FrozenDate;
  }

  // Đường dẫn ảo của trang
  var start = cfg.route || '/';
  try {
    var next = sessionStorage.getItem('vn-next');
    sessionStorage.removeItem('vn-next');
    if (next && pageOf(next) === cfg.page) start = next;
  } catch (e) { /* sessionStorage có thể bị chặn */ }
  var cur = new URL(start, 'http://vn.local');

  function pageOf(url) {
    var u = new URL(url, 'http://vn.local');
    var p = u.pathname.replace(/\/$/, '') || '/';
    var full = p + u.search;
    return pages[full] || pages[p] || null;
  }
  function go(url) {
    var u = new URL(String(url), 'http://vn.local' + cur.pathname);
    if (u.origin !== 'http://vn.local') { location.href = String(url); return; }
    var page = pageOf(u.pathname + u.search);
    if (!page) { console.info('[HTML thuần] Trang chưa có trong bộ:', u.pathname); return; }
    try { sessionStorage.setItem('vn-next', u.pathname + u.search + u.hash); } catch (e) { /* bỏ qua */ }
    location.href = page + '.html' + u.hash;
  }
  window.__vnGo = go;

  window.__vnLoc = {
    get pathname() { return cur.pathname; },
    get search() { return cur.search; },
    get href() { return cur.href.replace('http://vn.local', location.origin === 'null' ? '' : location.origin); },
    set href(v) { go(v); }
  };

  function move(kind, state, title, url) {
    if (url != null) {
      var u = new URL(String(url), 'http://vn.local' + cur.pathname + cur.search);
      if (u.origin !== 'http://vn.local' || /\.html$/.test(u.pathname)) u = new URL(cur.pathname + u.search + u.hash, 'http://vn.local');
      cur = u;
    }
    var s = Object.assign({}, state, { __vnPath: cur.pathname + cur.search });
    history[kind](s, title, location.pathname.split('/').pop() + location.search + cur.hash);
  }
  window.__vnHistory = {
    pushState: function (s, t, u) { move('pushState', s, t, u); },
    replaceState: function (s, t, u) { move('replaceState', s, t, u); }
  };
  history.replaceState(Object.assign({}, history.state, { __vnPath: cur.pathname + cur.search }), '');
  window.addEventListener('popstate', function (e) {
    if (e.state && e.state.__vnPath) cur = new URL(e.state.__vnPath, 'http://vn.local');
  }, true);

  // Bấm link nội bộ dạng /… thì mở file .html tương ứng
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href^="/"]');
    if (!a || a.target === '_blank') return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });

  // fetch: API và icon/logo VDS lấy từ dữ liệu đã chụp
  var realFetch = window.fetch && window.fetch.bind(window);
  function respond(rec) {
    return Promise.resolve(new Response(rec.body, { status: rec.status || 200, headers: Object.assign({ 'Content-Type': rec.type || 'application/json' }, rec.headers) }));
  }
  function findApi(u) {
    var key = u.pathname + u.search;
    if (api[key]) return api[key];
    // Cùng API, khác tham số: lấy bản trùng nhiều tham số nhất
    var best = null, score = -1;
    Object.keys(api).forEach(function (k) {
      var c = new URL(k, 'http://vn.local');
      if (c.pathname !== u.pathname) return;
      var s = 0;
      c.searchParams.forEach(function (v, n) { if (u.searchParams.get(n) === v) s++; });
      if (s > score) { score = s; best = api[k]; }
    });
    return best;
  }
  window.fetch = function (input, init) {
    var raw = typeof input === 'string' ? input : input && input.url;
    var u;
    try { u = new URL(raw, location.href); } catch (e) { return realFetch(input, init); }
    var apiAt = u.pathname.indexOf('/api/');
    if (apiAt >= 0) {
      var rec = findApi(new URL(u.pathname.slice(apiAt) + u.search, 'http://vn.local'));
      return rec ? respond(rec) : respond({ status: 404, body: '{}' });
    }
    var vdsAt = u.pathname.indexOf('/vds-0.5.0/');
    if (vdsAt >= 0) {
      var path = u.pathname.slice(vdsAt + 11);
      if (files[path] != null) return respond({ body: files[path], type: /\.svg$/.test(path) ? 'image/svg+xml' : 'application/json' });
      if (location.protocol === 'file:') return respond({ status: 404, body: '' });
    }
    return realFetch(input, init);
  };
})();
