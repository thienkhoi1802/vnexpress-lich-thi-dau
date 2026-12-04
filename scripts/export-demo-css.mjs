// Gộp và lọc CSS dự án của một trang demo (trang/) thành 1 file: chỉ giữ rule có selector khớp DOM ở trạng thái mặc định
// hoặc ở bất kỳ trạng thái demo nào, trên cả Laptop và Mobile. Giữ nguyên CSS của VDS (tokens, fonts, components).
// Chạy sau export-demo-page.mjs và export-static-html-fix.mjs: node scripts/export-demo-css.mjs lich-thi-dau
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const HF = path.join(ROOT, 'html-frontend');
const ab = (...a) => execFileSync('agent-browser', ['--session', 'democss', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const KEEP_LINK = /vds-0\.5\.0|font-awesome|static-modal/;

// Tách CSS thành cây: {sel, body} cho rule thường, {at, kids} cho @media/@supports/@layer có rule con, {raw} cho phần giữ nguyên.
function parse(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  const block = () => {
    const out = [];
    while (i < css.length) {
      const rest = css.slice(i);
      const ws = rest.match(/^\s+/); if (ws) { i += ws[0].length; continue; }
      if (css[i] === '}') { i++; return out; }
      const semi = css.indexOf(';', i), brace = css.indexOf('{', i);
      if (css[i] === '@' && semi !== -1 && (brace === -1 || semi < brace)) { out.push({ raw: css.slice(i, semi + 1) }); i = semi + 1; continue; }
      const pre = css.slice(i, brace).trim(); i = brace + 1;
      if (/^@(media|supports|layer|container)/.test(pre)) { out.push({ at: pre, kids: block() }); continue; }
      let d = 1, j = i;
      while (d && j < css.length) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; }
      const body = css.slice(i, j - 1); i = j;
      out.push(pre.startsWith('@') ? { raw: `${pre}{${body}}` } : { sel: pre, body });
    }
    return out;
  };
  return block();
}
// Tách danh sách selector theo dấu phẩy ngoài ngoặc
const splitSel = s => { const r = []; let d = 0, cur = ''; for (const c of s) { if (c === '(' ) d++; if (c === ')') d--; if (c === ',' && !d) { r.push(cur.trim()); cur = ''; } else cur += c; } r.push(cur.trim()); return r.filter(Boolean); };
const walk = (nodes, f) => nodes.forEach(n => n.kids ? walk(n.kids, f) : f(n));

const page = process.argv[2] || 'lich-thi-dau';
const files = ['desktop', 'mobile'].map(d => path.join(HF, 'trang', d, `${page}.html`));
const html0 = fs.readFileSync(files[0], 'utf8');
const links = [...html0.matchAll(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g)].map(m => m[1]).filter(h => !KEEP_LINK.test(h) && !/^https?:/.test(h));
const sheets = links.map(h => parse(fs.readFileSync(path.join(HF, 'trang', 'desktop', h.split('?')[0]), 'utf8')));
const sels = new Set();
sheets.forEach(t => walk(t, n => n.sel && splitSel(n.sel).forEach(s => sels.add(s))));
const list = [...sels];

// Bỏ pseudo-class/element động để thử khớp DOM (:hover, ::before…); giữ :not/:is/:has/:where có đối số
const TEST = `(()=>{const L=${JSON.stringify(list)};const used=new Set();
const strip=s=>s.replace(/::?[\\w-]+(\\((?:[^()]|\\([^()]*\\))*\\))?/g,m=>/^:(not|is|where|has|nth-|first-|last-|only-|empty|root|checked|disabled|lang|dir|scope)/.test(m)?m:"").trim()||"*";
const test=()=>L.forEach((s,i)=>{if(used.has(i))return;try{if(document.querySelector(strip(s)))used.add(i)}catch(e){used.add(i)}});
test();for(const n of window.vdsDemo?.names||[]){vdsDemo.go(n);test()}vdsDemo?.go("");return JSON.stringify([...used])})()`;
const used = new Set();
for (const [f, vp] of [[files[0], ['1440', '900']], [files[1], ['375', '812']]]) {
  ab('set', 'viewport', ...vp);
  ab('open', `file://${f}`); ab('wait', '800');
  JSON.parse(JSON.parse(ab('eval', TEST))).forEach(i => used.add(list[i]));
}
ab('close');

const emit = nodes => nodes.map(n => {
  if (n.raw) return n.raw;
  if (n.kids) { const inner = emit(n.kids); return inner ? `${n.at}{\n${inner}\n}` : ''; }
  const keep = splitSel(n.sel).filter(s => used.has(s));
  return keep.length ? `${keep.join(',\n')}{${n.body.trim()}}` : '';
}).filter(Boolean).join('\n');
const out = sheets.map((t, k) => `/* ${links[k].split('?')[0].replace(/^(\.\.\/)+assets\//, '')} */\n${emit(t)}`).join('\n\n') + '\n';
const dst = path.join(HF, 'trang', 'css', `${page}.css`);
fs.mkdirSync(path.dirname(dst), { recursive: true });
fs.writeFileSync(dst, out.replace(/[ \t]+$/gm, ''));
const before = links.reduce((n, h) => n + fs.statSync(path.join(HF, 'trang', 'desktop', h.split('?')[0])).size, 0);
console.log(`${page}.css: ${list.length} selector, giữ ${used.size}; ${Math.round(before / 1024)} KB → ${Math.round(out.length / 1024)} KB`);

// Thay các link CSS dự án bằng 1 link tới file đã lọc
for (const f of files) {
  let h = fs.readFileSync(f, 'utf8');
  let first = true;
  h = h.replace(/<link rel="stylesheet" href="([^"]+)"[^>]*>\n?/g, (m, href) => {
    if (KEEP_LINK.test(href) || /^https?:/.test(href)) return m;
    if (!first) return '';
    first = false;
    return `<link rel="stylesheet" href="../css/${page}.css">\n`;
  });
  fs.writeFileSync(f, h.replace(/[ \t]+$/gm, ''));
}
