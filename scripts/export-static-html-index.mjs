// Dựng html-frontend/index.html (danh mục) và mobile-view/*.html (khung 375 × 812) từ danh sách trạng thái.
import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2]);
const TAB = { 'tin-tuc': 'Tin tức', 'ket-qua-gan-day': 'Phong độ', 'doi-hinh-ra-san': 'Đội hình', 'bang-xep-hang': 'Bảng xếp hạng', 'tran-lien-quan': 'Trận liên quan', 'dien-bien': 'Diễn biến', 'thong-ke': 'Thống kê', 'tuong-thuat': 'Tường thuật', 'tong-thuat': 'Tổng thuật' };
const KIND = { upcoming: 'Sắp diễn ra', live: 'Đang diễn ra', finished: 'Đã kết thúc', off: 'Hoãn' };
const GROUPS = [
  ['Lịch/Kết quả', [['lich-thi-dau','Lịch thi đấu (hôm nay)'],['ket-qua','Kết quả'],['live','Tab Live'],['lich-loc-giai','Lọc theo giải (Ngoại hạng Anh)'],['lich-loc-doi','Lọc theo đội (AC Milan)'],['lich-live-bat','Bật LIVE']]],
  ['Bộ lọc Lịch/Kết quả', [['lich-popup-tuy-chon-xem','Tuỳ chọn xem: tab Ngày'],['lich-popup-tuy-chon-xem-tuan','Tuỳ chọn xem: tab Tuần'],['lich-popup-tuy-chon-xem-vong','Tuỳ chọn xem: tab Vòng'],['lich-xem-theo-tuan','Sau khi chọn Tuần'],['lich-xem-theo-vong','Sau khi chọn Vòng'],['ket-qua-popup-tuy-chon-xem','Kết quả: Tuỳ chọn xem'],['lich-popup-bo-loc','Popup Bộ lọc đội/giải'],['lich-popup-bo-loc-tim-kiem','Bộ lọc: kết quả tìm kiếm “man”'],['lich-popup-quan-ly-doi','Quản lý đội yêu thích'],['lich-popup-tai-khoan','Popup Tài khoản'],['lich-popup-thong-bao','Popup Thông báo']]],
  ['Giải đấu', [['giai-tong-quan','Tổng quan'],['giai-lich-thi-dau','Lịch thi đấu'],['giai-lich-popup-bo-loc','Lịch: popup Bộ lọc'],['giai-ket-qua','Kết quả'],['giai-ket-qua-popup-bo-loc','Kết quả: popup Bộ lọc'],['giai-bang-xep-hang','Bảng xếp hạng'],['giai-cup-bang-xep-hang','Bảng xếp hạng chia bảng (Champions League)'],['giai-popup-chon-giai','Popup Chọn giải']]],
  ['Đội bóng', [['doi-tong-quan','Tổng quan'],['doi-lich-thi-dau','Lịch thi đấu'],['doi-lich-popup-bo-loc','Lịch: popup Bộ lọc'],['doi-ket-qua','Kết quả'],['doi-ket-qua-popup-bo-loc','Kết quả: popup Bộ lọc'],['doi-bang-xep-hang','Bảng xếp hạng'],['doi-doi-hinh','Đội hình']]],
];
const files = fs.readdirSync(path.join(out, 'desktop')).map(f => f.replace(/\.html$/, ''));
const match = [];
for (const k of Object.keys(KIND)) for (const f of files.filter(f => f.startsWith(`tran-${k}-`))) {
  const t = f.slice(`tran-${k}-`.length);
  match.push([f, `${KIND[k]}: ${t === 'popup-them-vao-lich' ? 'popup Thêm vào lịch' : `tab ${TAB[t] || t}`}`]);
}
GROUPS.push(['Chi tiết trận (Newcastle – Man Utd, dữ liệu demo)', match]);
const head = t => `<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${t}</title>\n`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
let body = '';
// Trang demo bấm được: 1 trang = 1 file (trang/), danh sách thao tác lấy từ template trạng thái trong file
const demoDir = path.join(out, 'trang', 'desktop');
const ORDER = ['lich-thi-dau', 'ket-qua', 'live', 'giai-tong-quan', 'giai-lich-thi-dau', 'giai-ket-qua', 'giai-bang-xep-hang', 'giai-cup-bang-xep-hang', 'doi-tong-quan', 'doi-lich-thi-dau', 'doi-ket-qua', 'doi-bang-xep-hang', 'doi-doi-hinh'];
const demos = fs.existsSync(demoDir) ? fs.readdirSync(demoDir).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)) : [];
const TITLE = {};
for (const f of demos) TITLE[f] = fs.readFileSync(path.join(demoDir, `${f}.html`), 'utf8').match(/data-demo-page='\{"title":"([^"]*)"/)?.[1];
if (demos.length) {
  body += `<section aria-labelledby="demo"><h2 id="demo" class="vds-text-heading-sm">Trang bấm được (1 trang = 1 file)</h2><p>Mở trang rồi bấm trực tiếp. Mọi popup, tab, bộ lọc của trang nằm sẵn trong file. Ô tìm kiếm: gõ thử “man”.</p><table><thead><tr><th>Trang</th><th>Thao tác bấm được</th><th>Laptop</th><th>Mobile</th></tr></thead><tbody>\n`;
  for (const f of demos) {
    const html = fs.readFileSync(path.join(demoDir, `${f}.html`), 'utf8');
    const labels = [...new Set([...html.matchAll(/data-demo='\{"label":"([^"]*)"/g)].map(m => m[1]))];
    body += `<tr><td>${esc(TITLE[f] || f)}</td><td><ul>${labels.map(l => `<li>${esc(l)}</li>`).join('')}</ul></td><td><a href="trang/desktop/${f}.html">Laptop</a></td><td><a href="trang/mobile-view/${f}.html">Mobile</a></td></tr>\n`;
    fs.mkdirSync(path.join(out, 'trang', 'mobile-view'), { recursive: true });
    fs.writeFileSync(path.join(out, 'trang', 'mobile-view', `${f}.html`), `${head(`Mobile 375px: ${f}`)}<link rel="stylesheet" href="../../assets/vds-0.5.0/fonts/vds-fonts.css">\n<link rel="stylesheet" href="../../assets/vds-0.5.0/tokens/vds.css">\n<link rel="stylesheet" href="../../mobile-view/mobile-view.css">\n</head>\n<body class="vds-text-microcopy-label-regular-md">\n<main id="main">\n<h1 class="vds-text-heading-sm">Mobile 375 × 812: ${esc(TITLE[f] || f)}</h1>\n<p><a href="../../index.html">Danh mục</a> · <a href="../mobile/${f}.html">Mở file gốc</a></p>\n<iframe src="../mobile/${f}.html" title="Bản mobile ${f}" width="375" height="812"></iframe>\n</main>\n</body>\n</html>\n`);
  }
  body += '</tbody></table></section>\n<h2 class="vds-text-heading-sm">Bản chụp từng trạng thái (cũ)</h2>\n';
}
for (const [g, items] of GROUPS) {
  body += `<section aria-labelledby="g${body.length}"><h2 id="g${body.length}" class="vds-text-heading-sm">${esc(g)}</h2><table><thead><tr><th>Trạng thái</th><th>Laptop</th><th>Mobile</th></tr></thead><tbody>\n`;
  for (const [f, t] of items) if (files.includes(f)) body += `<tr><td>${esc(t)}</td><td><a href="desktop/${f}.html">desktop/${f}.html</a></td><td><a href="mobile-view/${f}.html">mobile/${f}.html</a></td></tr>\n`;
  body += '</tbody></table></section>\n';
}
fs.writeFileSync(path.join(out, 'index.html'), `${head('HTML tĩnh: Lịch thi đấu bóng đá')}<link rel="stylesheet" href="assets/vds-0.5.0/fonts/vds-fonts.css">\n<link rel="stylesheet" href="assets/vds-0.5.0/tokens/vds.css">\n<link rel="stylesheet" href="mobile-view/mobile-view.css">\n</head>\n<body class="vds-text-article-paragraph-standard-regular-md">\n<main id="main">\n<h1 class="vds-text-heading-md">HTML tĩnh: Lịch thi đấu bóng đá</h1>\n<p>Bản chụp DOM đã render, không JS, không gọi API. Cột Mobile mở trong khung 375 × 812. Xem HANDOFF.md.</p>\n${body}</main>\n</body>\n</html>\n`);
fs.mkdirSync(path.join(out, 'mobile-view'), { recursive: true });
for (const f of files) fs.writeFileSync(path.join(out, 'mobile-view', `${f}.html`), `${head(`Mobile 375px: ${f}`)}<link rel="stylesheet" href="../assets/vds-0.5.0/fonts/vds-fonts.css">\n<link rel="stylesheet" href="../assets/vds-0.5.0/tokens/vds.css">\n<link rel="stylesheet" href="mobile-view.css">\n</head>\n<body class="vds-text-microcopy-label-regular-md">\n<main id="main">\n<h1 class="vds-text-heading-sm">Mobile 375 × 812: ${f}</h1>\n<p><a href="../index.html">Danh mục</a> · <a href="../mobile/${f}.html">Mở file gốc</a></p>\n<iframe src="../mobile/${f}.html" title="Bản mobile ${f}" width="375" height="812"></iframe>\n</main>\n</body>\n</html>\n`);
console.log(`index: ${GROUPS.reduce((n, g) => n + g[1].filter(i => files.includes(i[0])).length, 0)} / ${files.length} trạng thái`);
