// Xuất bản HTML/CSS/JS thuần cho FE: mỗi trang 1 file .html chạy bằng JS thật của app (popup, tab, slide…),
// không có bản chụp trạng thái. Dữ liệu API và icon VDS được chụp lúc xuất, đóng gói vào assets/data/.
// Cần server local: PORT=3001 npm start. Chạy: node scripts/export-standalone.mjs [tên-trang…]
// Kết quả: html-frontend/thuan/<trang>.html + html-frontend/thuan/assets/ (mở trực tiếp bằng file:// hoặc qua bất kỳ host tĩnh).
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { PAGES, stepsJs } from './export-demo-page.mjs';

const BASE = process.env.BASE || 'http://localhost:3001';
const PROXY_PORT = 3017;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUB = path.join(ROOT, 'public');
const OUT = path.join(ROOT, 'html-frontend', 'thuan');
const A = path.join(OUT, 'assets');
const SKIP_JS = /^(dev-|design-system|channel-logos|article)/;

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES);
// Route → file: trang trận dùng route kèm ?demo-state, các trang khác dùng đường dẫn
const routeOf = name => PAGES[name].url;
const PAGE_MAP = {};
for (const [name, cfg] of Object.entries(PAGES)) {
  const u = new URL(cfg.url, 'http://x');
  PAGE_MAP[u.pathname + u.search] = name;
  if (!u.search && !PAGE_MAP[u.pathname]) PAGE_MAP[u.pathname] = name;
}
for (const [alias, to] of [['/', 'lich-thi-dau'], ['/lich-thi-dau-bong-da', 'lich-thi-dau'], ['/ket-qua-bong-da', 'ket-qua'],
  ['/tran-dau/newcastle-vs-man-city-1557495', 'tran-dang-dien-ra']]) PAGE_MAP[alias] ??= to;

// 1. Proxy ghi lại phản hồi API và icon/logo VDS mà trình duyệt tải
const api = {}, vdsFiles = {};
let pageApi = {};
const proxy = http.createServer(async (req, res) => {
  try {
    const r = await fetch(BASE + req.url, { headers: { accept: req.headers.accept || '*/*', 'user-agent': req.headers['user-agent'] || '' } });
    const buf = Buffer.from(await r.arrayBuffer());
    const type = r.headers.get('content-type') || '';
    const p = req.url.split('?')[0];
    if (p.startsWith('/api/') && r.ok) pageApi[req.url] = { status: r.status, type, headers: Object.fromEntries([...r.headers].filter(([k]) => k.startsWith('x-') && !k.startsWith('x-powered'))), body: buf.toString('utf8') };
    if (p.startsWith('/vds-0.5.0/') && /\.(svg|json)$/.test(p) && r.ok) vdsFiles[decodeURIComponent(p.slice(11))] = buf.toString('utf8');
    res.writeHead(r.status, { 'content-type': type });
    res.end(buf);
  } catch (e) { res.writeHead(502); res.end(String(e)); }
});
await new Promise(r => proxy.listen(PROXY_PORT, r));
const PROXY = `http://localhost:${PROXY_PORT}`;

// Gọi bất đồng bộ: proxy chạy cùng tiến trình nên không được chặn vòng lặp sự kiện
const run = promisify(execFile);
const ab = async (...a) => {
  for (let i = 0; ; i++) {
    try { return (await run('agent-browser', ['--session', 'standalone', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 })).stdout; }
    catch (e) { if (i >= 2) throw e; }
  }
};
const evalJs = async js => JSON.parse(await ab('eval', js));

// 2. Chạy mọi thao tác đã khai báo ở export-demo-page.mjs để app gọi đủ API
const now = Date.now();
for (const name of names) {
  const cfg = PAGES[name];
  pageApi = {};
  for (const vp of [['1440', '900'], ['375', '812']]) {
    await ab('set', 'viewport', ...vp);
    for (const st of [{ steps: [] }, ...cfg.states]) {
      await ab('open', PROXY + cfg.url); await ab('wait', '4000');
      for (const [open, close] of cfg.warm || []) await evalJs(stepsJs([open, close]));
      if (st.steps.length) await evalJs(stepsJs(st.steps));
    }
  }
  api[name] = pageApi;
  console.log(`${name}: ${Object.keys(pageApi).length} phản hồi API`);
}
await ab('close');
proxy.close();

// 3. Tài nguyên dùng chung
const rel = p => p.replace(/[?#].*$/, '');
const copyDir = (from, to, filter = () => true) => {
  for (const f of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, f.name), d = path.join(to, f.name);
    if (!filter(s, f)) continue;
    if (f.isDirectory()) copyDir(s, d, filter);
    else { fs.mkdirSync(to, { recursive: true }); fs.copyFileSync(s, d); }
  }
};
fs.rmSync(path.join(A, 'css'), { recursive: true, force: true });
fs.rmSync(path.join(A, 'js'), { recursive: true, force: true });
copyDir(path.join(PUB, 'css'), path.join(A, 'css'), s => !/dev-specs|design-system|channel-logos|article/.test(path.basename(s)));
copyDir(path.join(PUB, 'img'), path.join(A, 'img'));
copyDir(path.join(PUB, 'vds'), path.join(A, 'vds'));
copyDir(path.join(PUB, 'vds-0.5.0'), path.join(A, 'vds-0.5.0'), s => !/[/\\](icons|agents|server)$/.test(s) && !/README/.test(s));
// CSS: url(/…) → đường dẫn tương đối từ thư mục CSS
for (const f of walk(path.join(A, 'css')).filter(f => f.endsWith('.css'))) {
  const up = path.relative(path.dirname(f), A).replace(/\\/g, '/');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/url\((['"]?)\/(?!\/)/g, `url($1${up}/`));
}
// JS: đọc đường dẫn ảo, điều hướng qua file .html, ảnh tương đối
copyDir(path.join(PUB, 'js'), path.join(A, 'js'), (s, f) => f.isDirectory() || (s.endsWith('.js') && !SKIP_JS.test(path.basename(s))));
for (const f of walk(path.join(A, 'js'))) {
  const src = fs.readFileSync(f, 'utf8');
  const out = src
    .replace(/(?<![\w.$])(?:window\.)?location\.(pathname|search)\b/g, '__vnLoc.$1')
    .replace(/(?<![\w.$])(?:window\.)?location\.href\s*=(?!=)/g, '__vnLoc.href =')
    .replace(/(?<![\w.$])(?:window\.)?history\.(pushState|replaceState)\(/g, '__vnHistory.$1(')
    .replace(/(?<![=\w])(['"`])\/(img|vds-0\.5\.0|vds)\//g, '__vnRoot+$1$2/');
  fs.writeFileSync(f, out);
}
fs.copyFileSync(path.join(ROOT, 'scripts', 'standalone', 'vn-standalone.js'), path.join(A, 'vn-standalone.js'));
fs.mkdirSync(path.join(A, 'data'), { recursive: true });
const js = v => JSON.stringify(v).replace(/</g, '\\u003c');
// Icon/logo VDS: gộp với bản đã có để xuất từng trang không làm mất icon của trang khác
const vdsPath = path.join(A, 'data', 'vds-assets.js');
const oldVds = fs.existsSync(vdsPath) ? JSON.parse(fs.readFileSync(vdsPath, 'utf8').replace(/^window\.__VN_ASSETS=|;\s*$/g, '')) : {};
fs.writeFileSync(vdsPath, `window.__VN_ASSETS=${js({ ...oldVds, ...vdsFiles })};\n`);
fs.writeFileSync(path.join(A, 'data', 'pages.js'), `window.__VN_PAGES=${js(PAGE_MAP)};\n`);

// 4. Từng trang: HTML server trả về, đổi đường dẫn sang assets/
for (const name of names) {
  const route = routeOf(name);
  let h = await (await fetch(BASE + route)).text();
  h = h
    .replace(/<script>[^<]*(dev-specs|dev-preview-btn)[^<]*<\/script>\s*/g, '')
    .replace(/<link[^>]*(dev-specs)[^>]*>\s*/g, '')
    .replace(/\b(href|src|srcset|poster)="(\/(?!\/)[^"]*)"/g, (m, attr, url) => {
      const clean = rel(url);
      const page = PAGE_MAP[url] || PAGE_MAP[clean.replace(/\/$/, '') || '/'];
      if (attr === 'href' && page) return `${attr}="${page}.html"`;
      const file = path.join(PUB, clean);
      if (fs.existsSync(file) && fs.statSync(file).isFile()) return `${attr}="assets${clean}"`;
      return m; // route khác: vn-standalone.js xử lý khi bấm
    });
  const head = `<script>window.__VN_PAGE=${js({ page: name, route, now, root: 'assets/' })};</script>\n`
    + `<script src="assets/data/pages.js"></script>\n<script src="assets/data/vds-assets.js"></script>\n`
    + `<script src="assets/data/${name}.js"></script>\n<script src="assets/vn-standalone.js"></script>\n`;
  h = h.replace(/<head>/i, m => `${m}\n${head}`);
  fs.writeFileSync(path.join(OUT, `${name}.html`), h.replace(/[ \t]+$/gm, ''));
  fs.writeFileSync(path.join(A, 'data', `${name}.js`), `window.__VN_API=${js(api[name])};\n`);
  console.log(`${name}.html: ${Math.round(h.length / 1024)} KB, dữ liệu ${Math.round(js(api[name]).length / 1024)} KB`);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)]);
}

// 5. Mục lục thuan/index.html
const list = Object.keys(PAGES).filter(n => fs.existsSync(path.join(OUT, `${n}.html`)));
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>HTML thuần: Lịch thi đấu bóng đá</title>
<link rel="stylesheet" href="assets/vds-0.5.0/fonts/vds-fonts.css">
<link rel="stylesheet" href="assets/vds-0.5.0/tokens/vds.css">
<link rel="stylesheet" href="index.css">
</head>
<body>
<main id="main">
<h1 class="vds-text-heading-lg">HTML thuần: Lịch thi đấu bóng đá</h1>
<p class="vds-text-article-paragraph-standard-regular-md">Mỗi trang chạy bằng HTML, CSS, JS của app, mở trực tiếp không cần server. Thu nhỏ trình duyệt dưới 768px để xem bản mobile. Dữ liệu chụp ngày ${new Date(now).toLocaleDateString('vi-VN')}.</p>
<ul>
${list.map(n => `<li><a href="${n}.html">${PAGES[n].title}</a></li>`).join('\n')}
</ul>
</main>
</body>
</html>
`);
