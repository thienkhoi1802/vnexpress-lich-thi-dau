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
const CAL = '#btn-calendar';
const PAGES = {
  'lich-thi-dau': {
    url: '/lich-thi-dau',
    title: 'Lịch thi đấu',
    warm: [['[aria-controls=ltd-team-filter]', '#ltd-team-filter [data-action=closeTeamFilter]'],
      ['[data-action=openFavManager][data-arg=team]', '#ltd-fav-manager [data-action=favManagerClose]'],
      [CAL, '#cal-popover [data-action=closeCalendar]'],
      ['#ltd-header-search', '#modal-filter-picker [data-action=closeModal]']],
    states: [
      { name: 'tuy-chon-xem', label: 'Tuỳ chọn xem: tab Ngày', steps: [CAL], on: [CAL, '[data-action=setCalTab][data-arg=day]'], toggle: true, box: '#cal-popover' },
      { name: 'tuy-chon-xem-tuan', label: 'Tuỳ chọn xem: tab Tuần', steps: [CAL, '[data-action=setCalTab][data-arg=week]'], on: ['[data-action=setCalTab][data-arg=week]'], box: '#cal-popover' },
      { name: 'tuy-chon-xem-vong', label: 'Tuỳ chọn xem: tab Vòng', steps: [CAL, '[data-action=setCalTab][data-arg=round]'], on: ['[data-action=setCalTab][data-arg=round]'], box: '#cal-popover' },
      { name: 'xem-theo-tuan', label: 'Chọn một tuần (áp dụng)', steps: [CAL, '[data-action=setCalTab][data-arg=week]', '#cal-popover [data-action=pickCalWeek]:not([disabled])'], on: ['#cal-popover [data-action=pickCalWeek]'] },
      { name: 'tuy-chon-xem-vong-giai', label: 'Tab Vòng: chọn giải để hiện danh sách vòng', steps: [CAL, '[data-action=setCalTab][data-arg=round]', '#cal-popover [data-action=chooseCalLeague]'], on: ['#cal-popover [data-action=chooseCalLeague]'], box: '#cal-popover' },
      { name: 'xem-theo-vong', label: 'Chọn một vòng (áp dụng)', steps: [CAL, '[data-action=setCalTab][data-arg=round]', '#cal-popover [data-action=chooseCalLeague]', '#cal-popover [data-action=pickCalRound]'], on: ['#cal-popover [data-action=pickCalRound]'] },
      { name: 'ngay-mai', label: 'Chọn ngày khác (Ngày mai)', steps: ['[data-action=selectDate][data-arg="2026-12-04"]'], on: ['[data-action=selectDate]:not([data-arg="2026-12-03"])', '#cal-popover [data-action=pickCalDay]:not([data-arg="2026-12-03"])'] },
      { name: 'live-bat', label: 'Bật LIVE', steps: ['#ltd-live-filter'], on: ['#ltd-live-filter'], toggle: true },
      { name: 'bo-loc', label: 'Popup Bộ lọc', steps: ['[aria-controls=ltd-team-filter]'], on: ['[aria-controls=ltd-team-filter]'], box: '#ltd-team-filter' },
      { name: 'bo-loc-tim-kiem', label: 'Bộ lọc: gõ tìm đội, giải', steps: ['[aria-controls=ltd-team-filter]', 'type:#ltd-team-filter-search|man'], search: '#ltd-team-filter-search', empty: 'bo-loc', box: '#ltd-team-filter' },
      { name: 'tim-kiem', label: 'Tìm kiếm trên header', steps: ['#ltd-header-search'], on: ['#ltd-header-search', '[data-action=openFilterPicker]'], box: '#modal-filter-picker .vne-modal-content' },
      { name: 'tim-kiem-go', label: 'Tìm kiếm: gõ tên', steps: ['#ltd-header-search', 'type:#filter-picker-search|man'], search: '#filter-picker-search', empty: 'tim-kiem', box: '#modal-filter-picker .vne-modal-content' },
      { name: 'rail-tim-kiem', label: 'Cột phải: gõ tìm đội, giải', steps: ['type:#ltd-rail-q|man'], search: '#ltd-rail-q', results: '#ltd-rail' },
      { name: 'loc-giai', label: 'Chọn giải ở cột phải (Ngoại hạng Anh)', steps: ['[data-action=railPickLeague][data-arg="39"]'], on: ['[data-action=railPickLeague]'] },
      { name: 'quan-ly-doi', label: 'Quản lý đội yêu thích / Xem thêm đội', steps: ['[data-action=openFavManager][data-arg=team]'], on: ['[data-action=openFavManager][data-arg=team]'], box: '#ltd-fav-manager' },
      { name: 'quan-ly-giai', label: 'Quản lý giải yêu thích', steps: ['[data-action=openFavManager][data-arg=league]'], on: ['[data-action=openFavManager][data-arg=league]'], box: '#ltd-fav-manager' },
      { name: 'tai-khoan', label: 'Tài khoản', steps: ['[data-auth-account]'], on: ['[data-auth-account]'], toggle: true, box: '[data-auth-account]' },
      { name: 'thong-bao', label: 'Thông báo', steps: ['#ltd-notifications-toggle'], on: ['#ltd-notifications-toggle'], toggle: true, box: '.ltd-header-notifications' },
    ],
  },
};

const ab = (...a) => execFileSync('agent-browser', ['--session', 'demo', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const evalJs = js => JSON.parse(ab('eval', js));
const stepsJs = steps => `(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));const q=s=>document.querySelector(s);${steps.map(st => {
  if (st.startsWith('text:')) return `[...document.querySelectorAll('button,a')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(st.slice(5))})?.click();`;
  if (st.startsWith('type:')) { const [sel, txt] = st.slice(5).split('|'); return `{const i=q(${JSON.stringify(sel)});i.focus();i.value=${JSON.stringify(txt)};i.dispatchEvent(new Event('input',{bubbles:true}));}`; }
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
  for (const [open, close] of cfg.warm) evalJs(stepsJs([open, close]));
}

const esc = s => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PAGES);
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
      const meta = { label: st.label, on: st.on, box: st.box, toggle: st.toggle, from: st.from, search: st.search, empty: st.empty, results: st.results, items: st.items };
      tpls.push(`<template data-demo-state="${st.name}" data-demo='${esc(JSON.stringify(meta))}'>`
        + ops.map(o => `<template data-demo-path="${o.p.join('.')}"${o.a ? ` data-demo-attrs='${esc(JSON.stringify(o.a))}'` : ''}${o.h === undefined ? '' : ' data-demo-html'}>${o.h ?? ''}</template>`).join('')
        + '</template>');
      console.log(`${dev}/${name} ${st.name}: ${ops.length} thay đổi`);
    }
    html = html
      .replace('</head>', '<link rel="stylesheet" href="../../assets/static-modal.css">\n</head>')
      .replace(/<\/body>(?![\s\S]*<\/body>)/, `<div id="demo-states" hidden>${tpls.join('\n')}</div>\n<script src="../../assets/demo.js"></script>\n</body>`);
    fs.mkdirSync(path.join(OUT, dev), { recursive: true });
    fs.writeFileSync(path.join(OUT, dev, `${name}.html`), html.replace(/[ \t]+$/gm, ''));
  }
}
ab('close');
