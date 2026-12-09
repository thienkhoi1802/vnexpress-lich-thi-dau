// Xuất trang demo "1 trang = 1 file": HTML tĩnh của trang + các trạng thái (template) + assets/demo.js để bấm thử.
// Cần server local: PORT=3001 npm start. Chạy: node scripts/export-demo-page.mjs [tên-trang]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE || 'http://localhost:3001';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'html-frontend', 'trang');
const SKIP = 'script,noscript,link[rel=modulepreload],link[as=script],[data-vs-ui],#md-demo-sw,link[href*=dev-specs],#dev-preview-btn,[data-dev-preview]';

// steps: chụp trạng thái; on: phần tử bấm để vào trạng thái (demo.js); box: vùng popup (bấm ngoài/Esc/nút đóng thì về trang gốc);
// toggle: bấm lại nút mở thì đóng; from: chỉ nhận khi đang ở các trạng thái này; search: ô tìm (chụp với từ "man"), gõ thì vào trạng thái và lọc hàng;
// results/items: vùng và hàng để lọc (mặc định box, `li, .vne-pick-row`).
// query: từ gõ khi chụp ô tìm (mặc định "man"); reset (cấp trang): nút đưa về trạng thái gốc; nav (cấp trang): nút chuyển sang file trang khác.
const CAL = '#btn-calendar';
const TODAY = new Date().toLocaleDateString('sv-SE');
const HEADER = [
  { name: 'tim-kiem', label: 'Tìm kiếm trên header', steps: ['#ltd-header-search'], on: ['#ltd-header-search', '[data-action=openFilterPicker]'], box: '#modal-filter-picker .vne-modal-content' },
  { name: 'tim-kiem-go', label: 'Tìm kiếm: gõ tên', steps: ['#ltd-header-search', 'type:#filter-picker-search|man'], search: '#filter-picker-search', empty: 'tim-kiem', box: '#modal-filter-picker .vne-modal-content' },
  { name: 'tai-khoan', label: 'Tài khoản', steps: ['[data-auth-account]'], on: ['[data-auth-account]'], toggle: true, box: '[data-auth-account]' },
  { name: 'thong-bao', label: 'Thông báo', steps: ['#ltd-notifications-toggle'], on: ['#ltd-notifications-toggle'], toggle: true, box: '.ltd-header-notifications' },
];
// Trang Lịch/Kết quả/Live dùng chung bộ điều khiển; trạng thái không có nút trên trang sẽ tự bị bỏ (0 thay đổi)
const schedule = (url, title) => ({
  url, title,
  warm: [['[aria-controls=ltd-team-filter]', '#ltd-team-filter [data-action=closeTeamFilter]'],
    ['[data-action=openFavManager][data-arg=team]', '#ltd-fav-manager [data-action=favManagerClose]'],
    [CAL, '#cal-popover [data-action=closeCalendar]'],
    ['#ltd-header-search', '#modal-filter-picker [data-action=closeModal]']],
  reset: ['[data-action=railPickAll]', `[data-action=selectDate][data-arg="${TODAY}"]`],
  states: [
    { name: 'tuy-chon-xem', label: 'Tuỳ chọn xem: tab Ngày', steps: [CAL], on: [CAL, '[data-action=setCalTab][data-arg=day]'], toggle: true, box: '#cal-popover' },
    { name: 'tuy-chon-xem-tuan', label: 'Tuỳ chọn xem: tab Tuần', steps: [CAL, '[data-action=setCalTab][data-arg=week]'], on: ['[data-action=setCalTab][data-arg=week]'], box: '#cal-popover' },
    { name: 'tuy-chon-xem-vong', label: 'Tuỳ chọn xem: tab Vòng', steps: [CAL, '[data-action=setCalTab][data-arg=round]'], on: ['[data-action=setCalTab][data-arg=round]'], box: '#cal-popover' },
    { name: 'xem-theo-tuan', label: 'Chọn một tuần (áp dụng)', steps: [CAL, '[data-action=setCalTab][data-arg=week]', '#cal-popover [data-action=pickCalWeek]:not([disabled])'], on: ['#cal-popover [data-action=pickCalWeek]'] },
    { name: 'tuy-chon-xem-vong-giai', label: 'Tab Vòng: chọn giải để hiện danh sách vòng', steps: [CAL, '[data-action=setCalTab][data-arg=round]', '#cal-popover [data-action=chooseCalLeague]'], on: ['#cal-popover [data-action=chooseCalLeague]'], box: '#cal-popover' },
    { name: 'xem-theo-vong', label: 'Chọn một vòng (áp dụng)', steps: [CAL, '[data-action=setCalTab][data-arg=round]', '#cal-popover [data-action=chooseCalLeague]', '#cal-popover [data-action=pickCalRound]'], on: ['#cal-popover [data-action=pickCalRound]'] },
    { name: 'chon-ngay', label: 'Chọn ngày khác', steps: [`[data-action=selectDate]:not([data-arg="${TODAY}"])`], on: [`[data-action=selectDate]:not([data-arg="${TODAY}"])`, `#cal-popover [data-action=pickCalDay]:not([data-arg="${TODAY}"])`] },
    { name: 'live-bat', label: 'Bật LIVE', steps: ['#ltd-live-filter'], on: ['#ltd-live-filter'], toggle: true },
    { name: 'bo-loc', label: 'Popup Bộ lọc', steps: ['[aria-controls=ltd-team-filter]'], on: ['[aria-controls=ltd-team-filter]'], box: '#ltd-team-filter' },
    { name: 'bo-loc-tim-kiem', label: 'Bộ lọc: gõ tìm đội, giải', steps: ['[aria-controls=ltd-team-filter]', 'type:#ltd-team-filter-search|man'], search: '#ltd-team-filter-search', empty: 'bo-loc', box: '#ltd-team-filter' },
    { name: 'rail-tim-kiem', label: 'Cột trái: gõ tìm đội, giải', steps: ['type:#ltd-rail-q|man'], search: '#ltd-rail-q', results: '#ltd-rail' },
    { name: 'loc-giai', label: 'Chọn giải ở cột trái (Ngoại hạng Anh)', steps: ['[data-action=railPickLeague][data-arg="39"]'], on: ['[data-action=railPickLeague]'] },
    { name: 'quan-ly-doi', label: 'Quản lý đội yêu thích / Xem thêm đội', steps: ['[data-action=openFavManager][data-arg=team]'], on: ['[data-action=openFavManager][data-arg=team]'], box: '#ltd-fav-manager' },
    { name: 'quan-ly-giai', label: 'Quản lý giải yêu thích', steps: ['[data-action=openFavManager][data-arg=league]'], on: ['[data-action=openFavManager][data-arg=league]'], box: '#ltd-fav-manager' },
    ...HEADER,
  ],
});
// Popup bộ lọc trên trang Giải/Đội: mở, các tab, chọn một ngày để áp dụng
const viewFilter = (key, toggle, box, tabAction, tabs, pick) => [
  { name: `${key}`, label: 'Popup Bộ lọc', steps: [toggle], on: [toggle], toggle: true, box },
  ...tabs.map(([arg, label]) => ({ name: `${key}-${arg}`, label: `Bộ lọc: tab ${label}`, steps: [toggle, `${box} [data-action=${tabAction}][data-arg=${arg}]`], on: [`${box} [data-action=${tabAction}][data-arg=${arg}]`], box })),
  { name: `${key}-ap-dung`, label: 'Bộ lọc: chọn một ngày (áp dụng)', steps: [toggle, pick], on: [`${box} ${pick.split(' ').pop().replace(/\[data-arg=[^\]]*\]/, '')}`] },
];
// Trang Giải/Đội: tìm kiếm header là dialog .ltd-search-dialog (trang Lịch dùng #modal-filter-picker)
const SEARCH2 = [
  { name: 'tim-kiem', label: 'Tìm kiếm trên header', steps: ['#ltd-header-search'], on: ['#ltd-header-search'], box: '.ltd-search-dialog' },
  { name: 'tim-kiem-go', label: 'Tìm kiếm: gõ tên', steps: ['#ltd-header-search', 'type:.ltd-search-dialog input|man'], search: '.ltd-search-dialog input', empty: 'tim-kiem', box: '.ltd-search-dialog' },
];
const HEADER2 = [...SEARCH2, ...HEADER.slice(2)];
const WARM2 = [['#ltd-header-search', '.ltd-search-dialog [data-action=closeHeaderSearch]']];
const L = '/giai-dau/ngoai-hang-anh', T = '/doi-bong/ac-milan-489';
const leagueNav = Object.fromEntries(['tong-quan', 'lich-thi-dau', 'ket-qua', 'bang-xep-hang'].map(t => [`#subnav-${t}`, `giai-${t}.html`]).concat([['#detail-league-home', 'giai-tong-quan.html']]));
const LEAGUE = [
  { name: 'chon-giai', label: 'Chọn giải', steps: ['#league-picker-toggle'], on: ['#league-picker-toggle'], toggle: true, box: '#league-picker-panel' },
  { name: 'chon-giai-tim', label: 'Chọn giải: gõ tìm', query: 'cup', steps: ['#league-picker-toggle', 'type:#league-picker-search|cup'], search: '#league-picker-search', empty: 'chon-giai', box: '#league-picker-panel', items: 'li, button' },
  { name: 'theo-doi', label: 'Theo dõi giải (mời đăng nhập)', steps: ['#lg-favorite-league'], on: ['#lg-favorite-league'], box: 'dialog[open] > *' },
  ...HEADER2,
];
const TEAM = [
  { name: 'theo-doi', label: 'Đội yêu thích (mời đăng nhập)', steps: ['#tm-favorite-team'], on: ['#tm-favorite-team'], box: 'dialog[open] > *' },
  ...HEADER2,
];
// Chi tiết trận (dữ liệu demo ?demo-state=): mỗi trạng thái trận là 1 trang; tab, Nhắc lịch, chia sẻ, xem thêm, sắp xếp tường thuật.
// back: trạng thái quay về khi bấm lại nút (toggle) hoặc đóng popup, thay cho trang gốc.
const MATCH = '/tran-dau/newcastle-vs-man-city-1557495';
const MD_TABS = { upcoming: ['tin-tuc', 'ket-qua-gan-day', 'doi-hinh-ra-san', 'bang-xep-hang', 'tran-lien-quan'], live: ['tin-tuc', 'dien-bien', 'thong-ke', 'tuong-thuat', 'tong-thuat', 'bang-xep-hang'], off: ['tin-tuc', 'ket-qua-gan-day', 'doi-hinh-ra-san', 'tran-lien-quan'] };
MD_TABS.finished = MD_TABS.live;
const MD_TAB_LABEL = { 'tin-tuc': 'Tin tức', 'ket-qua-gan-day': 'Phong độ', 'doi-hinh-ra-san': 'Đội hình', 'bang-xep-hang': 'Bảng xếp hạng', 'tran-lien-quan': 'Trận liên quan', 'dien-bien': 'Diễn biến', 'thong-ke': 'Thống kê', 'tuong-thuat': 'Tường thuật', 'tong-thuat': 'Tổng thuật' };
const matchPage = (k, title) => {
  const tab = t => `#md-tab-btn-${t}`;
  const tabs = MD_TABS[k];
  const def = k === 'live' ? 'dien-bien' : 'tin-tuc'; // tab mở sẵn khi vào trang
  const st = t => t === def ? '' : `tab-${t}`; // trạng thái của tab; tab mặc định là trang gốc
  const sub = [];
  for (const t of tabs) {
    // Xem thêm/Thu gọn danh sách cầu thủ (Đội hình, Thống kê)
    if (t === 'doi-hinh-ra-san' || t === 'thong-ke') sub.push({ name: `tab-${t}-xem-them`, label: `${MD_TAB_LABEL[t]}: Xem thêm`, steps: [tab(t), `#md-tab-pane-${t} [data-action=toggleMatchRoster], [data-action=toggleMatchRoster]`], on: ['[data-action=toggleMatchRoster]'], from: [st(t), `tab-${t}-xem-them`], toggle: true, back: st(t) });
    if (t === 'tuong-thuat') sub.push({ name: 'tab-tuong-thuat-cu-nhat', label: 'Tường thuật: Cũ nhất', steps: [tab(t), '[data-action=mdLiveSort][data-arg=old]'], on: ['[data-action=mdLiveSort][data-arg=old]'] });
    if (t === 'dien-bien') sub.push({ name: 'tab-dien-bien-chi-tiet', label: 'Diễn biến: Chi tiết', steps: [tab(t), 'text:Chi tiết'], on: ['text:Chi tiết'], from: [st(t)] });
  }
  return {
    url: `${MATCH}?demo-state=${k}`, title,
    warm: [['.ltd-header-search-mobile', '.ltd-search-dialog [data-action=closeHeaderSearch]']],
    reset: [tab(def)],
    states: [
      ...tabs.filter(t => t !== def).map(t => ({ name: `tab-${t}`, label: `Tab ${MD_TAB_LABEL[t]}`, steps: [tab(t)], on: [tab(t), ...(t === 'tuong-thuat' ? ['[data-action=mdLiveSort][data-arg=new]'] : [])] })),
      ...sub,
      ...(k === 'upcoming' ? [{ name: 'nhac-lich', label: 'Nhắc lịch (thêm vào lịch)', steps: ['#md-calendar-open'], on: ['#md-calendar-open'], box: '#md-calendar > *' }] : []),
      { name: 'chia-se', label: 'Chia sẻ trận đấu', steps: ['#md-share-btn'], on: ['#md-share-btn'], toggle: true, box: '.vne-md-share-pop' },
      // Ô tìm header trang trận mở .ltd-search-dialog (như trang Giải/Đội); nút kính lúp .ltd-header-search-mobile
      ...SEARCH2.map(x => ({ ...x, steps: ['.ltd-header-search-mobile', ...x.steps.slice(1)], on: x.on && ['#ltd-header-search', '.ltd-header-search-mobile', '[data-action=openFilterPicker]'] })),
      ...HEADER.slice(2),
    ],
  };
};
const TABS = [['week', 'Tuần'], ['round', 'Vòng']];
const PAGES = {
  'tran-sap-dien-ra': matchPage('upcoming', 'Chi tiết trận: Sắp diễn ra'),
  'tran-dang-dien-ra': matchPage('live', 'Chi tiết trận: Đang diễn ra'),
  'tran-da-ket-thuc': matchPage('finished', 'Chi tiết trận: Đã kết thúc'),
  'tran-hoan': matchPage('off', 'Chi tiết trận: Hoãn'),
  'lich-thi-dau': schedule('/lich-thi-dau', 'Lịch thi đấu'),
  'ket-qua': schedule('/ket-qua', 'Kết quả'),
  'live': schedule('/live', 'Live'),
  'giai-tong-quan': { warm: WARM2, url: L, title: 'Giải: Tổng quan', nav: leagueNav, states: LEAGUE },
  'giai-lich-thi-dau': { warm: WARM2, url: `${L}/lich-thi-dau`, title: 'Giải: Lịch thi đấu', nav: leagueNav, states: [...viewFilter('bo-loc', '#fixtures-view-toggle', '#fixtures-view-popover', 'setFixturesViewTab', [...TABS, ['team', 'Đội']], '#fixtures-view-popover [data-action=pickFixturesViewDay][data-arg="2026-12-05"]'),
    { name: 'doi-trong-giai', label: 'Chọn đội bóng trong giải', steps: ['#fixtures-favorites-star'], on: ['#fixtures-favorites-star'], box: '#fixtures-view-popover' }, ...LEAGUE] },
  'giai-ket-qua': { warm: WARM2, url: `${L}/ket-qua`, title: 'Giải: Kết quả', nav: leagueNav, states: [...viewFilter('bo-loc', '#results-view-toggle', '#results-view-popover', 'setResultsViewTab', [...TABS, ['team', 'Đội']], '#results-view-popover [data-action^=pick]:not([disabled])'),
    { name: 'doi-trong-giai', label: 'Chọn đội bóng trong giải', steps: ['#results-favorites-star'], on: ['#results-favorites-star'], box: '#results-view-popover' }, ...LEAGUE] },
  'giai-bang-xep-hang': { warm: WARM2, url: `${L}/bang-xep-hang`, title: 'Giải: Bảng xếp hạng', nav: leagueNav, states: LEAGUE },
  'giai-cup-bang-xep-hang': { warm: WARM2, url: '/giai-dau/champions-league/bang-xep-hang', title: 'Giải cúp: Bảng xếp hạng chia bảng', states: LEAGUE },
  'doi-tong-quan': { warm: WARM2, url: T, title: 'Đội: Tổng quan', states: TEAM },
  'doi-lich-thi-dau': { warm: WARM2, url: `${T}/lich-thi-dau`, title: 'Đội: Lịch thi đấu', states: [...viewFilter('bo-loc', '#tm-fixture-filter-toggle', '#tm-fixture-filter-panel', 'setTeamFixtureFilterMode', TABS, '#tm-fixture-filter-panel [data-action=applyTeamFixtureFilter][data-arg="2026-12-07"]'), ...TEAM] },
  'doi-ket-qua': { warm: WARM2, url: `${T}/ket-qua`, title: 'Đội: Kết quả', states: [...viewFilter('bo-loc', '#tm-results-filter-toggle', '#tm-results-filter-panel', 'setTeamFixtureFilterMode', TABS, '#tm-results-filter-panel [data-action=applyTeamFixtureFilter]'), ...TEAM] },
  'doi-bang-xep-hang': { warm: WARM2, url: `${T}/bang-xep-hang`, title: 'Đội: Bảng xếp hạng', states: TEAM },
  'doi-doi-hinh': { warm: WARM2, url: `${T}/doi-hinh`, title: 'Đội: Đội hình', reset: ['#squad-pos-all'], states: [
    ...[['gk', 'Thủ môn'], ['df', 'Hậu vệ'], ['mf', 'Tiền vệ'], ['fw', 'Tiền đạo']].map(([k, l]) => ({ name: `vi-tri-${k}`, label: `Lọc vị trí: ${l}`, steps: [`#squad-pos-${k}`], on: [`#squad-pos-${k}`] })),
    ...TEAM] },
};

const ab = (...a) => {
  for (let i = 0; ; i++) {
    try { return execFileSync('agent-browser', ['--session', 'demo', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); }
    catch (e) { if (i >= 2) throw e; } // trình duyệt đôi khi lỗi tạm thời: thử lại 2 lần
  }
};
const evalJs = js => JSON.parse(ab('eval', js));
const stepsJs = steps => `(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));const q=s=>document.querySelector(s);${steps.map(st => {
  if (st.startsWith('text:')) return `[...document.querySelectorAll('button,a')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(st.slice(5))})?.click();`;
  if (st.startsWith('type:')) { const [sel, txt] = st.slice(5).split('|'); return `{const i=q(${JSON.stringify(sel)});if(i){i.focus();i.value=${JSON.stringify(txt)};i.dispatchEvent(new Event('input',{bubbles:true}));}}`; }
  return `{const e=q(${JSON.stringify(st)});(e?.matches('button,a,input')?e:e?.querySelector('button,a')||e)?.click();}`;
}).join('await w(800);')}await w(1200);return 1})()`;
// Đưa giá trị ô nhập và trạng thái modal vào thuộc tính để bản tĩnh giữ được
const NORMALIZE = `document.querySelectorAll("input").forEach(i=>i.setAttribute("value",i.value));document.querySelectorAll("dialog").forEach(e=>e.matches(":modal")?e.setAttribute("data-static-modal",""):e.removeAttribute("data-static-modal"));`;
const CAPTURE = `(()=>{${NORMALIZE}const d=document.documentElement.cloneNode(true);d.querySelectorAll(${JSON.stringify(SKIP)}).forEach(e=>e.remove());return "<!DOCTYPE html>\\n"+d.outerHTML})()`;
// So body hiện tại với bản sao trước thao tác: đổi thuộc tính thì ghi {p,a}, đổi cấu trúc thì ghi {p,h} (innerHTML). p = chỉ số con tính từ body, bỏ phần tử SKIP.
const DIFF = `(()=>{${NORMALIZE}const S=${JSON.stringify(SKIP)};const kids=e=>[...e.children].filter(c=>!c.matches(S));const txt=e=>[...e.childNodes].filter(n=>n.nodeType==3).map(n=>n.data).join("");
const clean=e=>{const c=e.cloneNode(true);c.querySelectorAll(S).forEach(x=>x.remove());return c.innerHTML};const ops=[];
const d=(a,b,p)=>{if(a.isEqualNode(b))return;const at={};for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)at[x.name]=x.value;for(const x of a.attributes)if(!b.hasAttribute(x.name))at[x.name]=null;
const ka=kids(a),kb=kids(b),ha=Object.keys(at).length;
if(ka.length&&ka.length===kb.length&&ka.every((x,i)=>x.tagName===kb[i].tagName)&&txt(a)===txt(b)){if(ha)ops.push({p,a:at});ka.forEach((x,i)=>d(x,kb[i],p.concat(i)))}
else if(clean(a)===clean(b)){if(ha)ops.push({p,a:at})}else ops.push(ha?{p,a:at,h:clean(b)}:{p,h:clean(b)})};
d(window.__demoBase,document.body,[]);return JSON.stringify(ops)})()`;

function load(cfg) {
  ab('open', BASE + cfg.url); ab('wait', '5000');
  for (const [open, close] of cfg.warm || []) evalJs(stepsJs([open, close]));
}

export { PAGES, stepsJs };
const MAIN = process.argv[1] && import.meta.url === new URL('file://' + path.resolve(process.argv[1])).href;
const esc = s => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
const names = !MAIN ? [] : process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES);
for (const name of names) {
  const cfg = PAGES[name];
  for (const [dev, vp] of [['desktop', ['1440', '900']], ['mobile', ['375', '812']]]) {
    ab('set', 'viewport', ...vp);
    load(cfg);
    let html = evalJs(CAPTURE);
    const tpls = [];
    for (const st of cfg.states) {
      load(cfg);
      evalJs(`(()=>{${NORMALIZE}window.__demoBase=document.body.cloneNode(true);return 1})()`);
      evalJs(stepsJs(st.steps));
      const ops = JSON.parse(evalJs(DIFF));
      if (!ops.length) { console.log(`${dev}/${name} ${st.name}: bỏ (không đổi)`); continue; }
      const meta = { label: st.label, on: st.on, box: st.box, toggle: st.toggle, back: st.back, from: st.from, search: st.search, empty: st.empty, results: st.results, items: st.items, query: st.query };
      tpls.push(`<template data-demo-state="${st.name}" data-demo='${esc(JSON.stringify(meta))}'>`
        + ops.map(o => `<template data-demo-path="${o.p.join('.')}"${o.a ? ` data-demo-attrs='${esc(JSON.stringify(o.a))}'` : ''}${o.h === undefined ? '' : ' data-demo-html'}>${o.h ?? ''}</template>`).join('')
        + '</template>');
      console.log(`${dev}/${name} ${st.name}: ${ops.length} thay đổi`);
    }
    tpls.unshift(`<template data-demo-page='${esc(JSON.stringify({ title: cfg.title, reset: cfg.reset, nav: cfg.nav }))}'></template>`);
    html = html
      .replace('</head>', '<link rel="stylesheet" href="../../assets/static-modal.css">\n</head>')
      .replace(/<\/body>(?![\s\S]*<\/body>)/, `<div id="demo-states" hidden>${tpls.join('\n')}</div>\n<script src="../../assets/demo.js"></script>\n</body>`);
    fs.mkdirSync(path.join(OUT, dev), { recursive: true });
    fs.writeFileSync(path.join(OUT, dev, `${name}.html`), html.replace(/[ \t]+$/gm, ''));
  }
}
if (MAIN) ab('close');
