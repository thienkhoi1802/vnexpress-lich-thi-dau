// Sinh mục “Đặc tả theo từng vùng” trong docs/specs-lich-thi-dau.html từ public/js/dev-specs-data.js.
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
const TOC = '<li><a href="#theo-vung"><span class="n">17</span>Đặc tả theo từng vùng</a></li>';

const sandbox = { window: {}, URLSearchParams };
vm.runInNewContext(readFileSync(DATA, 'utf8'), sandbox);
const specs = sandbox.window.VNE_SPECS;

const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = href => {
  if (href.startsWith(specs.doc + '#')) return href.slice(specs.doc.length);
  return href.startsWith('/') ? ORIGIN + href : href;
};
const item = part => (Array.isArray(part) ? part : [part])
  .map(piece => (typeof piece === 'string' ? esc(piece) : `<a href="${esc(url(piece.href))}">${esc(piece.label)}</a>`)).join('');
const list = items => `<ul>${items.map(x => `<li>${item(x)}</li>`).join('')}</ul>`;
const olist = items => `<ol>${items.map(x => `<li>${item(x)}</li>`).join('')}</ol>`;
const table = (columns, rows) => `<table><thead><tr>${columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${rows.map(([code, ...values]) => `<tr><th scope="row">${esc(code)}</th>${values.map(value => `<td>${esc(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const sections = (entries = []) => entries.map(s => `<h5>${esc(s.title)}</h5>${s.columns ? table(s.columns, s.items) : s.flow ? olist(s.items) : list(s.items)}`).join('');
const matchExamples = ({ comparison, states, edgeCases }) => {
  const status = sample => [sample.status, sample.kind === 'live' && 'LIVE', sample.kind === 'finished' && sample.time].filter(Boolean).join(' · ') || '—';
  const result = sample => sample.score
    ? sample.score.map((goals, i) => sample.penalties ? `${goals} (${sample.penalties[i]})` : goals).join(' – ')
    : sample.time;
  return `<p>Mở vùng trên trang để xem cùng trận ${esc(comparison.teams.map(team => team.name).join(' – '))} trên hai thiết bị và các vùng bấm.</p>
    ${table(['Mẫu minh họa', 'Trạng thái', 'Giờ hoặc tỷ số'], states.map(sample => [sample.label, status(sample), result(sample)]))}
    ${table(['Dữ liệu đặc biệt', 'Giờ hoặc tỷ số', 'Cách hiển thị'], edgeCases.map(sample => [sample.label, result(sample), sample.note]))}`;
};
const taskflow = flow => flow ? `<details><summary>${esc(flow.title || 'Luồng thao tác')}</summary>
  <p>${esc(flow.start)}</p>${flow.decision ? `<p><b>${esc(flow.decision)}</b></p>` : ''}<ul>${flow.branches.map(({ label, steps, outcome }) => `<li><b>${esc(label)}</b>${steps.length ? olist(steps) : ''}${outcome ? `<p>${esc(outcome)}</p>` : ''}</li>`).join('')}</ul>
  ${flow.finish ? `<p>${esc(flow.finish)}</p>` : ''}<p><b>${esc(flow.alternativesTitle || 'Trường hợp khác')}</b></p><dl>${flow.alternatives.map(({ label, text }) => `<dt><b>${esc(label)}</b></dt><dd>${esc(text)}</dd>`).join('')}</dl></details>` : '';
const check = ([condition, action, result]) => `<p><b>${esc(condition)}</b></p><p>${item(action)} <b>Mong đợi.</b> ${esc(result)}</p>`;
function quickChecks(cases) {
  if (!cases?.length) return '';
  const [first, ...rest] = cases;
  return `<h5>QC · Kiểm nhanh</h5>${check(first)}${rest.length
    ? `<details><summary>Ca kiểm khác</summary><ol start="2">${rest.map(test => `<li>${check(test)}</li>`).join('')}</ol></details>` : ''}`;
}
const TAB = { 'tong-quan': 'Tab Tổng quan', 'lich-thi-dau': 'Tab Lịch thi đấu', 'ket-qua': 'Tab Kết quả', 'bang-xep-hang': 'Tab Bảng xếp hạng', 'doi-hinh': 'Tab Đội hình', 'tin-tuc': 'Tab Tin tức', 'ket-qua-gan-day': 'Tab Phong độ', 'doi-hinh-ra-san': 'Tab Đội hình', 'tran-lien-quan': 'Tab Trận liên quan', 'dien-bien': 'Tab Diễn biến', 'thong-ke': 'Tab Thống kê', 'tuong-thuat': 'Tab Tường thuật', 'tong-thuat': 'Tab Tổng thuật' };

function region(page, r) {
  const [chip, status] = CHIP[r.status] || CHIP.ok;
  const t = r.topicSummary;
  const parts = r.anatomy?.parts || r.anatomy;
  const anatomy = parts ? `<dl>${parts.map(([name, note]) => `<dt><b>${esc(name)}</b></dt><dd>${esc(note)}</dd>`).join('')}</dl>` : '';
  let sample = SAMPLE[page.key];
  if (r.key === 'fx-empty' && page.key === 'doi') sample = '/doi-bong/duc-25';
  if (page.key === 'tran' && (['dien-bien', 'thong-ke', 'tuong-thuat', 'tong-thuat'].includes(r.tab) || r.key === 'sum-stats')) {
    sample = '/tran-dau/atletico-vs-barca-1570443';
  }
  const path = r.tab && r.tab !== 'tong-quan' ? `${sample}/${r.tab}` : sample;
  const tryUrl = `${ORIGIN}${path}?spec=${encodeURIComponent(r.key)}`;
  return `
      <article class="req" id="vung-${page.key}-${esc(r.key)}" data-s>
        <header><span class="rid">${esc(r.id)}</span><h4>${esc(r.name)}</h4><span class="chip ${chip}">${status}</span></header>
        <div class="body">
          <p><a href="${esc(tryUrl)}">Mở vùng trên trang</a> · <a href="#${esc(r.id)}">Yêu cầu ${esc(r.id)}</a></p>
          <h5>Quy tắc</h5>${r.ruleTable ? `<div class="tbl">${table(r.ruleTable.columns, r.ruleTable.items)}</div>` : ''}${t.rule.length ? list(t.rule) : ''}
          ${quickChecks(r.acceptance)}
          <details><summary>Hiển thị và ví dụ</summary>${t.overview.length ? list(t.overview) : ''}
            ${r.matchExamples ? matchExamples(r.matchExamples) : anatomy}${list(t.display)}${r.toastExample ? `<p>Mẫu thông báo “${esc(r.toastExample.message)}” có nút <b>${esc(r.toastExample.action)}</b>.</p>` : ''}${r.mobile ? `<p><b>Trên điện thoại.</b> ${esc(r.mobile)}</p>` : ''}${sections(r.display)}
          </details>
          ${r.detail?.length ? `<details><summary>Quy tắc chi tiết</summary>${sections(r.detail)}</details>` : ''}${taskflow(r.taskflow)}
          ${r.navigation.length ? `<details><summary>Điều hướng và liên kết</summary>${list(r.navigation)}</details>` : ''}${r.risks?.length ? `
          <p>Rủi ro ${r.risks.map(id => `<a href="#${esc(id)}">${esc(id)}</a>`).join(', ')}</p>` : ''}
        </div>
        <details class="dev aud-dev"><summary>DEV · Thông tin kỹ thuật</summary><div class="dev-body">${r.shared ? `<p>${esc(r.shared)}</p>` : ''}<ul class="refs"><li><code>${esc(r.sel)}</code></li>${r.sources.map(ref => `<li><a href="${esc(ref.href)}"><code>${esc(ref.label)}</code></a></li>`).join('')}</ul>${sections(r.technical)}</div></details>
      </article>`.replace(/^[ \t]+\n/gm, '');
}

function readingGuide(page) {
  const regions = new Map(page.regions.map(r => [r.key, r]));
  const link = (key, label = regions.get(key).name) => `<a href="#vung-${page.key}-${esc(key)}">${esc(label)}</a>`;
  return `<h4>Đọc trước</h4><ol>${page.readingGuide.map(({ key, label, summary, related }) => `
        <li>${link(key, label)}<p>${esc(summary)}</p>
          <details><summary>Đọc thêm trong cụm</summary><ul>${related.map(child => `<li>${link(child)}</li>`).join('')}</ul></details>
        </li>`).join('')}</ol>`;
}

const body = specs.pages.map(page => `
      <h3 id="theo-vung-${page.key}">${esc(page.name)} · ${page.regions.length} vùng</h3>
      ${readingGuide(page)}${page.regions.map((r, i, all) => {
        const label = r.tab ? TAB[r.tab] || r.tab : 'Chung của trang';
        const prev = i ? (all[i - 1].tab ? TAB[all[i - 1].tab] || all[i - 1].tab : 'Chung của trang') : null;
        return (label !== prev ? `\n      <p class="eyebrow">${esc(label)}</p>` : '') + region(page, r);
      }).join('')}`).join('');
const total = specs.pages.reduce((n, p) => n + p.regions.length, 0);
const section = `${START}
    <!-- 17 · sinh tự động bởi scripts/specs-doc-sync.mjs, không sửa tay -->
    <section class="sec" id="theo-vung" aria-labelledby="h-theo-vung">
      <div class="sec-head"><span class="sec-num">17</span><h2 id="h-theo-vung">Đặc tả theo từng vùng</h2></div>
      <p class="sec-intro">Có ${total} vùng, cập nhật ${esc(specs.updated)}. Đọc quy tắc và ca QC trước. Mở phần hiển thị, luồng hoặc quy tắc chi tiết khi cần tra thêm. “DEV · Thông tin kỹ thuật” dẫn tới bản mã nguồn đã đưa lên GitHub. Dùng tên hàm hoặc selector để tìm phần tương ứng trong bản đang chạy.</p>${body}
    </section>
    ${END}`;

let doc = readFileSync(DOC, 'utf8');
if (doc.includes(START)) doc = doc.slice(0, doc.indexOf(START)) + section + doc.slice(doc.indexOf(END) + END.length);
else {
  const anchor = doc.indexOf('  </main>');
  if (anchor < 0) throw new Error('Không thấy </main> trong tài liệu');
  doc = `${doc.slice(0, anchor)}    ${section}\n${doc.slice(anchor)}`;
}
if (!doc.includes(TOC)) doc = doc.replace(/<li><a href="#qa"><span class="n">16<\/span>[^<]+<\/a><\/li>/, m => `${m}\n      ${TOC}`);
if (!doc.includes(TOC)) throw new Error('Không chèn được mục lục');
writeFileSync(DOC, doc);
console.log(`Đã ghi ${total} vùng vào ${DOC}`);
