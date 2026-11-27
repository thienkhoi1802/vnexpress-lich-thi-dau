// Đồng bộ các vùng RULE trong tài liệu HTML từ cùng nguồn với bảng Specs trên trang.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const DATA = 'public/js/dev-specs-data.js';
const DOC = 'docs/specs-lich-thi-dau.html';
const ORIGIN = 'https://vnexpress-lich-thi-dau.vercel.app';
const SAMPLE = {
  lich: '/lich-thi-dau',
  giai: '/giai-dau/ngoai-hang-anh',
  doi: '/doi-bong/barcelona-529',
  tran: '/tran-dau/barca-vs-villarreal-1570455'
};
const STATUS = {
  ok: ['ok', 'Đã chạy'], sim: ['sim', 'Mô phỏng'],
  hidden: ['flag', 'Đang ẩn'], bug: ['ask', 'Có lỗi đã biết']
};
const START = '<!-- specs-regions:start -->';
const END = '<!-- specs-regions:end -->';
const LEGACY_ANCHORS = {
  'lich-match-order': ['lich-thi-dau', 'LTD-02'],
  'lich-featured': ['LTD-07'],
  'lich-day': ['CH-01', 'CH-03'],
  'lich-rail': ['cot-trai', 'RL-03'],
  'lich-rail-leagues': ['CH-04'],
  'lich-rail-teams': ['LTD-09'],
  'lich-fav-manager': ['yeu-thich', 'FAV-02', 'FAV-04'],
  'lich-schedule-feedback': ['LTD-10'],
  'lich-live-list': ['LTD-11'],
  'lich-row': ['CH-06', 'URL-01'],
  'giai-banner': ['chi-tiet-giai', 'LG-07'],
  'doi-banner': ['chi-tiet-doi', 'TM-06'],
  'tran-card': ['chi-tiet-tran', 'MD-06'],
  'tran-status': ['MD-01'],
  'tran-summary': ['MD-05']
};

const sandbox = { window: {} };
vm.runInNewContext(readFileSync(DATA, 'utf8'), sandbox);
const { pages, updated, terms, apiNotes, apiHref, referencePattern } = sandbox.window.VNE_SPECS;
const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const list = (tag, items) => `<${tag}>${items.map(item => `<li>${item}</li>`).join('')}</${tag}>`;
const steps = items => list('ol', items.map(esc));

function taskflow(flow) {
  if (!flow) return '';
  if (Array.isArray(flow)) return `<details><summary>Taskflow</summary>${steps(flow)}</details>`;
  const branches = flow.branches.map(({ label, steps: actions, outcome }) =>
    `<strong>${esc(label)}</strong>${actions.length ? steps(actions) : ''}${outcome ? `<p>${esc(outcome)}</p>` : ''}`);
  const alternatives = flow.alternatives.map(({ label, text }) => `<dt><strong>${esc(label)}</strong></dt><dd>${esc(text)}</dd>`);
  return `<details><summary>Taskflow · ${esc(flow.title)}</summary>
          <ol>
            <li>${esc(flow.start)}</li>
            <li><strong>${esc(flow.decision)}</strong>${list('ul', branches)}</li>
            ${flow.finish ? `<li>${esc(flow.finish)}</li>` : ''}
          </ol>
          ${alternatives.length ? `<dl>${alternatives.join('')}</dl>` : ''}
        </details>`;
}

function sampleUrl(page, region) {
  let sample = SAMPLE[page.key];
  if (region.key === 'fx-empty' && page.key === 'doi') sample = '/doi-bong/duc-25';
  if (page.key === 'tran' && (['dien-bien', 'thong-ke', 'tuong-thuat', 'tong-thuat'].includes(region.tab) || region.key === 'sum-stats')) {
    sample = '/tran-dau/atletico-vs-barca-1570443';
  }
  const tab = region.tab && region.tab !== 'tong-quan' ? `/${region.tab}` : '';
  return `${ORIGIN}${region.specPath || sample + tab}?spec=${encodeURIComponent(region.key)}`;
}

const assignedIds = new Set();

function renderRegion(page, region) {
  const [chip, status] = STATUS[region.status];
  const { source, sourceDetails, hotTeamsUrl, featuredTeamsList, matchApiExampleId, leagueListUrl, sourceApis = leagueListUrl ? [leagueListUrl] : [], count, order, effects, display, states, navigation } = region.rule;
  const liveUrl = new URL(sampleUrl(page, region));
  const anchor = assignedIds.has(region.id) ? '' : ` id="${esc(region.id)}"`;
  assignedIds.add(region.id);
  const aliases = LEGACY_ANCHORS[`${page.key}-${region.key}`] || [];
  const linkTo = (url, label) => `<a href="${esc(new URL(url, ORIGIN))}">${esc(label)}</a>`;
  const apiLink = (url, label) => url ? ` ${linkTo(url, label)}` : '';
  const topicLink = (topic, label) => {
    const url = new URL(liveUrl);
    url.searchParams.set('spec-detail', topic);
    return linkTo(url, label);
  };
  const text = value => value.split(referencePattern).map((part, index) => {
    if (index % 2 === 0) return esc(part);
    if (Object.hasOwn(apiNotes, part.split('?')[0])) return linkTo(apiHref(part, liveUrl.pathname, matchApiExampleId), part);
    if (Object.hasOwn(terms, part) && (!terms[part].region || terms[part].region === region.key)) {
      return topicLink(`term:${part}`, part);
    }
    return esc(part);
  }).join('');
  const matchApiLink = matchApiExampleId
    ? apiLink(`/api/match-detail?fixture_id=${matchApiExampleId}`, '/api/match-detail (trận mẫu)')
    : '';
  const featuredTeamsLink = featuredTeamsList ? ` ${topicLink('featured-teams', 'Xem Danh sách Quan tâm')}` : '';
  const itemText = item => typeof item === 'string' ? text(item)
    : `${item.label ? `<strong>${esc(item.label)}</strong>. ` : ''}${text(item.text)}`;
  const prose = (body, link = '') => Array.isArray(body)
    ? list('ul', body.map(itemText)) + (link ? `<p>${link}</p>` : '')
    : `<p>${text(body)}${link}</p>`;
  const values = (entries) => list('ol', entries.map(([label, body, link, details]) =>
    `<strong>${label}</strong>${prose(body, link)}${details?.length ? prose(details) : ''}`
  ));
  return `
      <article class="req" id="vung-${page.key}-${esc(region.key)}" data-s>
        ${aliases.map(id => `<span id="${id}"></span>`).join('')}
        <header${anchor}><span class="rid">${esc(region.id)}</span><h3>${esc(region.name)}</h3><span class="chip ${chip}">${status}</span></header>
        <div class="body">
          <p><a href="${esc(sampleUrl(page, region))}">Mở vùng trên bản đang phát hành</a></p>
          <h4>Quy tắc RULE</h4>
          <h5>A. Quy tắc</h5>
          ${values([[source ? topicLink('source', 'Nguồn dữ liệu') : 'Nguồn dữ liệu', source, sourceApis.map(url => apiLink(url, url)).join(',') + apiLink(hotTeamsUrl, 'Danh sách HOT') + matchApiLink + featuredTeamsLink, sourceDetails], ['Số lượng', count, apiLink(leagueListUrl, 'Xem danh sách giải')], ['Sắp xếp', order], ...(effects ? [['Phạm vi ảnh hưởng', effects]] : [])])}
          <h5>B. Hiển thị</h5>
          <ol>
            <li><strong>Mặc định và thành phần</strong>${prose(display)}</li>
            <li><strong>Các trường hợp hiển thị</strong>${states.length ? list('ul', states.map(state => {
              if (state.link) return itemText(state) + apiLink(state.link.href, state.link.label);
              if (!state.example) return itemText(state);
              const { desktop, mobile } = state.example;
              return `${itemText(state)} <a href="../public${esc(desktop)}">Ảnh Desktop</a> · <a href="../public${esc(mobile)}">Ảnh Mobile</a>`;
            })) : '<p>—</p>'}</li>
          </ol>
          <h5>C. Điều hướng</h5>
          ${prose(navigation || 'Không có thao tác điều hướng.')}
          ${region.taskflow ? `<p>${topicLink('flow', 'Mở Taskflow trong Specs')}</p>` : ''}
          ${taskflow(region.taskflow)}
        </div>
      </article>`.replace(/^[ \t]+\n/gm, '');
}

const total = pages.reduce((sum, page) => sum + page.regions.length, 0);
const section = `${START}
    <p class="sec-intro" id="theo-vung">${total} vùng. Cập nhật ${esc(updated)}.</p>
    ${pages.map(page => `<section class="sec" id="theo-vung-${page.key}" aria-labelledby="h-vung-${page.key}">
      <div class="sec-head"><h2 id="h-vung-${page.key}">${esc(page.name)}</h2></div>
      ${page.regions.map(region => renderRegion(page, region)).join('').trimStart()}
    </section>`).join('\n    ')}
    ${END}`;

const doc = readFileSync(DOC, 'utf8');
const start = doc.indexOf(START);
const end = doc.indexOf(END, start);
if (start < 0 || end < 0) throw new Error('Thiếu mốc đồng bộ Specs');
writeFileSync(DOC, doc.slice(0, start) + section + doc.slice(end + END.length));
console.log(`Đã ghi ${total} vùng vào ${DOC}`);
