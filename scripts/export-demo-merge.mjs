// Gộp bản Laptop (trang/desktop) và Mobile (trang/mobile) của trang demo thành 1 file trang/<tên>.html.
// HTML trong body là bản Laptop; khác biệt của Mobile nằm trong <template data-demo-base="mobile">, demo.js tự áp khi ≤768px.
// Trạng thái bấm của Mobile giữ nguyên, gắn data-demo-view="mobile". Chạy sau export-static-html-fix.mjs, trước export-demo-css.mjs:
// node scripts/export-demo-merge.mjs [tên-trang…]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'html-frontend', 'trang');
const MEDIA = '(max-width: 768px)'; // mốc layout mobile của dự án
const ab = (...a) => execFileSync('agent-browser', ['--session', 'demomerge', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const esc = s => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));

// So body Laptop với body Mobile như DIFF của export-demo-page.mjs: đổi thuộc tính → {p,a}, đổi cấu trúc/chữ → {p,h}
const DIFF = `(()=>{const P=s=>new DOMParser().parseFromString(s,"text/html");const D=P(__D),M=P(__M);
const out={states:[...M.querySelectorAll("#demo-states > template[data-demo-state]")].map(t=>{t.setAttribute("data-demo-view","mobile");return t.outerHTML})};
for(const doc of [D,M])doc.querySelectorAll("#demo-states, body script").forEach(e=>e.remove());
const kids=e=>[...e.children];const txt=e=>[...e.childNodes].filter(n=>n.nodeType==3).map(n=>n.data).join("");
const name=e=>e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(typeof e.className=="string"&&e.className.trim()?"."+e.className.trim().split(/\\s+/)[0]:"");
const ops=[];const d=(a,b,p,w)=>{if(a.isEqualNode(b))return;const at={};for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)at[x.name]=x.value;for(const x of a.attributes)if(!b.hasAttribute(x.name))at[x.name]=null;
const ka=kids(a),kb=kids(b),ha=Object.keys(at).length;
if(ka.length&&ka.length===kb.length&&ka.every((x,i)=>x.tagName===kb[i].tagName)&&txt(a)===txt(b)){if(ha)ops.push({p,w,a:at});ka.forEach((x,i)=>d(x,kb[i],p.concat(i),w+" > "+name(x)))}
else if(a.innerHTML===b.innerHTML){if(ha)ops.push({p,w,a:at})}else ops.push(ha?{p,w,a:at,h:b.innerHTML}:{p,w,h:b.innerHTML})};
d(D.body,M.body,[],"body");out.ops=ops;return JSON.stringify(out)})()`;

const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(DIR, 'desktop')).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-merge-'));
const js = s => JSON.stringify(s).replace(/</g, '\\u003c');
for (const page of names) {
  const [dh, mh] = ['desktop', 'mobile'].map(v => fs.readFileSync(path.join(DIR, v, `${page}.html`), 'utf8'));
  fs.writeFileSync(path.join(tmp, 'x.html'), `<!DOCTYPE html><script>window.__D=${js(dh)};window.__M=${js(mh)}</script>`);
  ab('open', `file://${tmp}/x.html`);
  const { ops, states } = JSON.parse(JSON.parse(ab('eval', DIFF)));
  // Thuộc tính trên <html> (vd biến chiều cao đo bằng JS) khác nhau giữa 2 khổ
  const [ha, hb] = [dh, mh].map(h => attrs(h.match(/<html[^>]*>/)[0]));
  const rootD = {}, rootM = {};
  for (const k of new Set([...Object.keys(ha), ...Object.keys(hb)])) if (ha[k] !== hb[k]) { rootD[k] = ha[k] ?? null; rootM[k] = hb[k] ?? null; }
  const base = `<!-- Bản mobile ${MEDIA}: demo.js tự áp các khác biệt dưới đây lên HTML Laptop ở trên. data-demo-where = vị trí trong trang; data-demo-html = nội dung thay thế. -->\n`
    + `<template data-demo-base="mobile" data-demo-media="${MEDIA}" data-demo-root='${esc(JSON.stringify({ desktop: rootD, mobile: rootM }))}'>`
    + ops.map(o => `<template data-demo-path="${o.p.join('.')}" data-demo-where="${o.w.replace(/"/g, '&quot;')}"${o.a ? ` data-demo-attrs='${esc(JSON.stringify(o.a))}'` : ''}${o.h === undefined ? '' : ' data-demo-html'}>${o.h ?? ''}</template>`).join('')
    + '</template>\n';
  const tail = '</div>\n<script src="../../assets/demo.js"></script>';
  if (!dh.includes(tail)) throw new Error(`${page}: không thấy cuối #demo-states`);
  const out = dh.replace(tail, `${base}${states.join('\n')}\n${tail}`)
    .replace(/"\.\.\/css\//g, '"css/') // file chuyển từ trang/desktop lên trang/
    .replace(/\.\.\/\.\.\//g, '../');
  fs.writeFileSync(path.join(DIR, `${page}.html`), out.replace(/[ \t]+$/gm, ''));
  for (const v of ['desktop', 'mobile']) fs.rmSync(path.join(DIR, v, `${page}.html`));
  console.log(`${page}.html: ${ops.length} khác biệt mobile, ${states.length} trạng thái mobile; ${Math.round(out.length / 1024)} KB`);
}
ab('close');
fs.rmSync(tmp, { recursive: true });
for (const v of ['desktop', 'mobile']) if (fs.existsSync(path.join(DIR, v)) && !fs.readdirSync(path.join(DIR, v)).length) fs.rmdirSync(path.join(DIR, v));
