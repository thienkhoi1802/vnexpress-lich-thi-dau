// Sinh mục “Đặc tả theo vùng soi” trong docs/specs-lich-thi-dau.html từ public/js/dev-specs-data.js.
// Chạy: node scripts/specs-doc-sync.mjs  (ghi đè phần giữa hai dấu specs-regions:start / end).
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const DATA = 'public/js/dev-specs-data.js';
const DOC = 'docs/specs-lich-thi-dau.html';
const ORIGIN = 'https://vnexpress-lich-thi-dau.vercel.app';
const SAMPLE = { lich: '/lich-thi-dau', giai: '/giai-dau/ngoai-hang-anh', doi: '/doi-bong/barcelona-529', tran: '/tran-dau/barca-vs-villarreal-1570455' };
const CHIP = { ok: ['ok', 'Đã chạy'], sim: ['sim', 'Mô phỏng'], hidden: ['flag', 'Đang ẩn'], bug: ['ask', 'Có lỗi đã biết'] };
const START = '<!-- specs-regions:start -->';
const END = '<!-- specs-regions:end -->';
const TOC = '<li><a href="#theo-vung"><span class="n">17</span>Đặc tả theo vùng soi</a></li>';

const sandbox = { window: {} };
vm.runInNewContext(readFileSync(DATA, 'utf8'), sandbox);
const specs = sandbox.window.VNE_SPECS;

const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = href => (href.startsWith('/') ? ORIGIN + href : href);
const item = part => (Array.isArray(part) ? part : [part])
  .map(piece => (typeof piece === 'string' ? esc(piece) : `<a href="${esc(url(piece.href))}">${esc(piece.label)}</a>`)).join('');
const list = items => `<ul>${items.map(x => `<li>${item(x)}</li>`).join('')}</ul>`;
const olist = items => `<ol>${items.map(x => `<li>${item(x)}</li>`).join('')}</ol>`;
const more = (label, sections = []) => sections.map(s => `<h5>${label} · ${esc(s.title)}</h5>${s.flow ? olist(s.items) : list(s.items)}`).join('');
const TAB = { 'tong-quan': 'Tab Tổng quan', 'lich-thi-dau': 'Tab Lịch thi đấu', 'ket-qua': 'Tab Kết quả', 'bang-xep-hang': 'Tab Bảng xếp hạng', 'doi-hinh': 'Tab Đội hình', 'tin-tuc': 'Tab Tin tức', 'ket-qua-gan-day': 'Tab Phong độ', 'doi-hinh-ra-san': 'Tab Đội hình', 'tran-lien-quan': 'Tab Trận liên quan', 'dien-bien': 'Tab Diễn biến', 'thong-ke': 'Tab Thống kê', 'tuong-thuat': 'Tab Tường thuật', 'tong-thuat': 'Tab Tổng thuật' };

function region(page, r) {
  const [chip, status] = CHIP[r.status] || CHIP.ok;
  const t = r.topicSummary;
  const tryUrl = `${ORIGIN}${SAMPLE[page.key]}?spec=${encodeURIComponent(r.key)}`;
  return `
      <article class="req" id="vung-${page.key}-${esc(r.key)}" data-s>
        <header><span class="rid">${esc(r.id)}</span><h4>${esc(r.name)}</h4><span class="chip ${chip}">${status}</span></header>
        <div class="body">
          <p>${esc(r.what)} <a href="${esc(tryUrl)}">Mở vùng trên trang</a> · <a href="#${esc(r.id)}">Yêu cầu ${esc(r.id)}</a></p>${r.shared ? `
          <div class="note"><b>Chung / riêng.</b> ${esc(r.shared)}</div>` : ''}
          <h5>Tổng quan</h5>${list(t.overview)}
          <h5>Hiển thị</h5>${list(t.display)}${more('Hiển thị', r.display)}
          <h5>Rule</h5>${list(t.rule)}${more('Rule', r.detail)}${r.mobile ? `
          <div class="note"><b>Mobile.</b> ${esc(r.mobile)}</div>` : ''}${r.risks?.length ? `
          <p>Rủi ro: ${r.risks.map(id => `<a href="#${esc(id)}">${esc(id)}</a>`).join(', ')}</p>` : ''}
        </div>
        <details class="dev aud-dev"><summary>Cho DEV</summary><div class="dev-body"><ul class="refs"><li><code>${esc(r.sel)}</code></li>${(r.code || []).map(c => `<li><code>${esc(c)}</code></li>`).join('')}</ul></div></details>
      </article>`;
}

const body = specs.pages.map(page => `
      <h3 id="theo-vung-${page.key}">${esc(page.name)} · ${page.regions.length} vùng</h3>${page.regions.map((r, i, all) => {
        const label = r.tab ? TAB[r.tab] || r.tab : 'Chung của trang';
        const prev = i ? (all[i - 1].tab ? TAB[all[i - 1].tab] || all[i - 1].tab : 'Chung của trang') : null;
        return (label !== prev ? `\n      <p class="eyebrow">${esc(label)}</p>` : '') + region(page, r);
      }).join('')}`).join('');
const total = specs.pages.reduce((n, p) => n + p.regions.length, 0);
const section = `${START}
    <!-- 17 · sinh tự động bởi scripts/specs-doc-sync.mjs, không sửa tay -->
    <section class="sec" id="theo-vung" aria-labelledby="h-theo-vung">
      <div class="sec-head"><span class="sec-num">17</span><h2 id="h-theo-vung">Đặc tả theo vùng soi</h2></div>
      <p class="sec-intro">${total} vùng của công cụ Specs trên trang, cập nhật ${esc(specs.updated)}. Mỗi vùng có Tổng quan, Hiển thị, Rule và phần Xem thêm; nội dung trùng với bảng Specs khi bấm vào vùng trên trang.</p>${body}
    </section>
    ${END}`;

let doc = readFileSync(DOC, 'utf8');
if (doc.includes(START)) doc = doc.slice(0, doc.indexOf(START)) + section + doc.slice(doc.indexOf(END) + END.length);
else {
  const anchor = doc.indexOf('  </main>');
  if (anchor < 0) throw new Error('Không thấy </main> trong tài liệu');
  doc = `${doc.slice(0, anchor)}    ${section}\n${doc.slice(anchor)}`;
}
if (!doc.includes(TOC)) doc = doc.replace('<li><a href="#qa"><span class="n">16</span>Checklist QA</a></li>', m => `${m}\n      ${TOC}`);
if (!doc.includes(TOC)) throw new Error('Không chèn được mục lục');
writeFileSync(DOC, doc);
console.log(`Đã ghi ${total} vùng vào ${DOC}`);
