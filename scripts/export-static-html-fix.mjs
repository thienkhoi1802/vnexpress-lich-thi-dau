// Hậu xử lý bản HTML tĩnh: đổi đường dẫn tài nguyên sang ../assets/, nối link giữa các trang, chép đúng file CSS/ảnh/font được dùng.
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.argv[2]);
const pub = path.resolve(out, '../public');
const assets = path.join(out, 'assets');
const ROUTES = {
  '/': 'lich-thi-dau', '/lich-thi-dau': 'lich-thi-dau', '/ket-qua': 'ket-qua', '/live': 'live',
  '/giai-dau/ngoai-hang-anh': 'giai-tong-quan', '/giai-dau/ngoai-hang-anh/lich-thi-dau': 'giai-lich-thi-dau',
  '/giai-dau/ngoai-hang-anh/ket-qua': 'giai-ket-qua', '/giai-dau/ngoai-hang-anh/bang-xep-hang': 'giai-bang-xep-hang',
  '/doi-bong/ac-milan-489': 'doi-tong-quan', '/doi-bong/ac-milan-489/lich-thi-dau': 'doi-lich-thi-dau',
  '/doi-bong/ac-milan-489/ket-qua': 'doi-ket-qua', '/doi-bong/ac-milan-489/bang-xep-hang': 'doi-bang-xep-hang',
  '/doi-bong/ac-milan-489/doi-hinh': 'doi-doi-hinh', '/giai-dau/champions-league/bang-xep-hang': 'giai-cup-bang-xep-hang',
};
const used = new Set();
const local = p => p.split(/[?#]/)[0];

const dirs = ['desktop', 'mobile', 'trang/desktop', 'trang/mobile'].map(d => path.join(out, d)).filter(d => fs.existsSync(d));
for (const dir of dirs) {
  const pre = path.relative(dir, assets);
  // trang/desktop, trang/mobile: file sẽ được gộp lên trang/ nên link cùng tên giữ dạng f
  const page = f => fs.existsSync(path.join(dir, f)) || (path.basename(path.dirname(dir)) === 'trang' && fs.existsSync(path.join(dir, '..', f))) ? f : path.relative(dir, path.join(out, path.basename(dir), f));
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
    const file = path.join(dir, f);
    let h = fs.readFileSync(file, 'utf8');
    h = h.replace(/\b(href|src|srcset|poster)="(\/[^"]*)"/g, (m, attr, url) => {
      const clean = local(url).replace(/\/$/, '') || '/';
      if (ROUTES[clean]) return `${attr}="${page(ROUTES[clean] + '.html')}"`;
      if (fs.existsSync(path.join(pub, local(url))) && fs.statSync(path.join(pub, local(url))).isFile()) {
        used.add(local(url));
        return `${attr}="${pre}${url}"`;
      }
      return `${attr}="#"`; // trang ngoài phạm vi (chi tiết trận, đội/giải khác)
    });
    fs.writeFileSync(file, h.replace(/[ \t]+$/gm, ''));
  }
}

// CSS kéo theo font/ảnh qua url() và @import
const queue = [...used];
while (queue.length) {
  const rel = queue.pop();
  const src = path.join(pub, rel);
  const dst = path.join(assets, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (!rel.endsWith('.css')) { fs.copyFileSync(src, dst); continue; }
  let css = fs.readFileSync(src, 'utf8');
  css = css.replace(/url\((['"]?)([^'")]+)\1\)|@import\s+(['"])([^'"]+)\3/g, (m, q, u1, q2, u2) => {
    const u = u1 || u2;
    if (/^(data:|https?:|#)/.test(u)) return m;
    const abs = u.startsWith('/') ? local(u) : path.posix.join(path.posix.dirname(rel), local(u));
    if (fs.existsSync(path.join(pub, abs)) && !used.has(abs)) { used.add(abs); queue.push(abs); }
    if (!u.startsWith('/')) return m;
    const relUrl = path.posix.relative(path.posix.dirname(rel), abs);
    return u1 ? `url(${q}${relUrl}${q})` : `@import ${q2}${relUrl}${q2}`;
  });
  fs.writeFileSync(dst, css.replace(/[ \t]+$/gm, ''));
}
console.log(`assets: ${used.size} file`);
