/**
 * Match Detail Page Controller - VnExpress Thể Thao
 * Supports independent sub-URLs for all 4 tabs:
 *  - /tran-dau/:slug (or /tran-dau/:slug/dien-bien) -> Diễn biến
 *  - /tran-dau/:slug/thong-ke -> Thống kê
 *  - /tran-dau/:slug/doi-hinh-ra-san -> Đội hình ra sân
 *  - /tran-dau/:slug/ket-qua-gan-day -> Kết quả gần đây
 */

const mdState = {
  matchSlug: 'psg-vs-barca-1001',
  fixtureId: null,
  activeTab: 'dien-bien', // 'dien-bien' | 'thong-ke' | 'doi-hinh-ra-san' | 'ket-qua-gan-day'
  data: null,
  showAllLeagues: false,
  showAllTeams: false,
  sidebarSearch: '',
  newsItems: [],
  newsPage: 1
};
const MD_NEWS_PAGE_SIZE = 30;

// VnExpress Design System Football Event Icons
// VDS Date & Time: "Thứ năm, 5/11/2026, 00:45 - Lượt 4" (không số 0 đầu ở ngày/tháng, có dấu phẩy sau thứ)
// "Xem" + logo kênh: danh mục chung window.vnChannels (js/core/channels.js); kênh chưa có logo hiện tên chữ
function mdChannelItemEl(name) {
  const c = window.vnChannels.resolve(name);
  const label = String(name);
  const el = mdTpl('tpl-md-channel-item');
  const img = el.querySelector('img'), suffixEl = el.querySelector('.vne-md-ch-suffix');
  if (c) {
    img.alt = label; img.title = label; img.src = c.src;
    if (c.suffix) suffixEl.textContent = c.suffix; else suffixEl.remove();
  } else {
    const text = document.createElement('span');
    text.className = 'vne-md-ch-text';
    text.textContent = label;
    img.replaceWith(text);
    suffixEl.remove();
  }
  return el;
}

// Một ô chung cho 1-2 kênh, các logo cách nhau bằng vạch dọc (CSS)
function mdChannelPills(names) {
  if (!names.length) return [];
  const pill = mdTpl('tpl-md-channel-pill');
  pill.title = `Xem trực tiếp: ${names.join(', ')}`;
  names.forEach(n => pill.append(mdChannelItemEl(n)));
  return [pill];
}

function mdHeaderText(t) {
  const m = String(t || '').match(/^(Chủ nhật|Thứ [^\d,]+?),?\s+(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s*(\d{1,2}:\d{2})(.*)$/i);
  if (!m) return t || '';
  return `${m[1]}, ${Number(m[2])}/${Number(m[3])}/${m[4]}`; // bỏ giờ và "- Lượt N"
}
// Dựng DOM từ <template> trong match-detail.html (thay cho nối chuỗi HTML)
function mdTpl(id) { return document.getElementById(id).content.firstElementChild.cloneNode(true); }
function mdTplFrag(id) { return document.getElementById(id).content.cloneNode(true); }
function mdSlot(el, name, text) {
  const s = el.querySelector(`[data-slot="${name}"]`);
  if (s) s.textContent = text == null ? '' : text;
  return s;
}
window.mdTeamLogoFallback = function (img) {
  const fallback = document.getElementById(`${img.id}-fallback`);
  if (!fallback) return;
  img.hidden = true;
  fallback.hidden = false;
};

async function mdSetTeamLogo(img, logo) {
  if (!img) return;
  const fallback = document.getElementById(`${img.id}-fallback`);
  img.hidden = false;
  if (fallback) fallback.hidden = true;
  img.setAttribute('data-fallback-fn', 'mdTeamLogoFallback');
  if (!logo) { window.mdTeamLogoFallback(img); return; }
  img.src = logo;
  try {
    const response = await fetch(logo);
    if (!response.ok || !window.crypto?.subtle) return;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength !== 6746) return;
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const fingerprint = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    if (img.src === new URL(logo, document.baseURI).href && fingerprint === '78e6132b4b2566fbab177137480d0f883aee9c2370bd9a668787263c1a2d9138') window.mdTeamLogoFallback(img);
  } catch (_) {}
}

function mdNewsCardEl(n) {
  const el = mdTpl('tpl-md-news-card');
  el.href = typeof getArticleUrl === 'function' ? getArticleUrl(n.link) : mdArticleUrl(n.link);
  const img = el.querySelector('img');
  img.src = n.thumbnail == null ? '' : n.thumbnail;
  img.alt = n.title == null ? '' : n.title;
  mdSlot(el, 'title', n.title);
  mdSlot(el, 'lead', n.description || '');
  mdSlot(el, 'time', n.timeAgo);
  return el;
}
function mdFilterItemEl(href, logo, name, sub, active, fallback) {
  const el = mdTpl('tpl-md-filter-item');
  const a = el.firstElementChild;
  a.href = href;
  a.classList.toggle('active', !!active);
  const img = a.querySelector('img');
  img.src = logo; img.alt = name; img.setAttribute('data-fallback', fallback);
  const nm = mdSlot(a, 'name', name); nm.title = name;
  mdSlot(a, 'sub', sub);
  return el;
}
function mdStandingRowEl(s, idx, defaultForme, fullTable = false) {
  const rank = s.rank || idx + 1;
  const hl = !!(s.isHome || s.isAway);
  const el = mdTpl('tpl-md-st-row');
  el.classList.toggle('vne-md-inline-row-highlight', hl);
  const rk = mdSlot(el, 'rank', rank);
  if (!fullTable) rk.classList.add(rank <= 8 ? 'rank-blue-main' : 'rank-blue-sub');
  if (fullTable && ['champions', 'europa', 'conference', 'relegation'].includes(s.zone)) {
    el.classList.add('md-zone-' + s.zone);
    const zoneLabels = { champions: 'Dự Champions League', europa: 'Dự Europa League', conference: 'Vòng loại Conference League', relegation: 'Xuống hạng' };
    rk.title = zoneLabels[s.zone];
    rk.setAttribute('aria-label', `Hạng ${rank}: ${zoneLabels[s.zone]}`);
  }
  const img = el.querySelector('img');
  img.src = s.logo; img.alt = s.team_name;
  const a = mdSlot(el, 'team', s.team_name);
  a.href = '/doi-bong/' + toTeamSlug(s.team_name, s.team_id);
  a.title = s.team_name;
  a.classList.toggle('fw-bold', hl);
  ['played', 'win', 'draw', 'lose', 'gf', 'ga', 'gd', 'points'].forEach(k => mdSlot(el, k, s[k] ?? '—'));
  // Phong độ: W/T → T (xanh), D/H → H (xám), còn lại → B (đỏ)
  const group = el.querySelector('.vne-md-form-group');
  String(s.forme || defaultForme || '').toUpperCase().split('').filter(ch => 'WTDHLB'.includes(ch)).slice(-5).forEach(ch => {
    const k = (ch === 'W' || ch === 'T') ? ['win', 'T'] : (ch === 'D' || ch === 'H') ? ['draw', 'H'] : ['loss', 'B'];
    const b = document.createElement('span');
    b.className = 'vne-md-form-badge ' + k[0]; b.textContent = k[1];
    b.title = k[1] === 'T' ? 'Thắng' : k[1] === 'H' ? 'Hòa' : 'Bại';
    b.setAttribute('aria-label', b.title);
    group.appendChild(b);
  });
  if (!group.childElementCount) group.textContent = '—';
  return el;
}
function mdScorerEl(side, s) {
  const el = mdTpl(side === 'home' ? 'tpl-md-scorer-home' : 'tpl-md-scorer-away');
  mdSlot(el, 'name', s.player);
  mdSlot(el, 'min', String(s.minute).replace(/[()]/g, ''));
  return el;
}
function mdStatRowEl(row) {
  // Tỉ lệ 2 màu cho thanh so sánh (mobile)
  const hNum = parseFloat(String(row.home).replace('%', '')) || 0;
  const aNum = parseFloat(String(row.away).replace('%', '')) || 0;
  const total = hNum + aNum;
  const homePct = total > 0 ? Math.round((hNum / total) * 100) : 0;
  const awayPct = total > 0 ? 100 - homePct : 0;
  const el = mdTpl('tpl-md-stat-row');
  el.classList.add(hNum === aNum ? 'tie' : (hNum > aNum ? 'lead-home' : 'lead-away'));
  mdSlot(el, 'home', row.home); mdSlot(el, 'label', row.label); mdSlot(el, 'away', row.away);
  el.querySelector('.vne-md-stat-bar-fill.home').style.width = (homePct / 2) + '%';
  el.querySelector('.vne-md-stat-bar-fill.away').style.width = (awayPct / 2) + '%';
  return el;
}
function mdEmptyEl(text) { const el = mdTpl('tpl-md-rel-empty'); el.textContent = text; return el; }
function mdRowsGroupEl(rows) { const g = mdTpl('tpl-md-rows-group'); g.firstElementChild.replaceChildren(...rows); return g; }
function mdRosterEl(side, p) {
  const el = mdTpl('tpl-md-roster-' + side);
  mdSlot(el, 'num', p.number); mdSlot(el, 'name', p.name); mdSlot(el, 'pos', p.pos);
  return el;
}
function mdPitchRowEl(players, side) {
  const row = mdTpl('tpl-md-pitch-row');
  row.replaceChildren(...players.map(p => {
    const n = mdTpl('tpl-md-pitch-node');
    n.classList.add(side); n.firstElementChild.classList.add(side);
    mdSlot(n, 'num', p.number); mdSlot(n, 'name', p.name);
    return n;
  }));
  return row;
}
function mdFormBadgeEl(cls, ch, title) {
  const el = mdTpl('tpl-md-form-badge');
  el.classList.add(cls); el.textContent = ch;
  if (title) el.title = title;
  return el;
}
// Dòng trận sắp diễn ra theo mẫu thẻ trận của trang Lịch thi đấu (tab Trận liên quan, khối tóm tắt Tin tức)
// Tên + logo đội trong hàng trận là link tới trang đội (bỏ qua khi thiếu team_id).
function mdTeamSideLink(side, team) {
  if (!side) return side;
  if (!team || team.team_id == null || team.team_id === '') {
    if (side.matches('a')) {
      side.removeAttribute('href');
      side.removeAttribute('title');
    }
    return side;
  }
  const link = side.matches('a') ? side : document.createElement('a');
  link.className = side.className;
  link.href = `/doi-bong/${toTeamSlug(team.team_name, team.team_id)}`;
  link.title = `Xem chi tiết ${team.team_name}`;
  if (link !== side) {
    link.append(...side.childNodes);
    side.replaceWith(link);
  }
  return link;
}
function mdUpcomingMatchEl(mt) {
  const el = mdTpl('tpl-md-match-upcoming');
  const h = mt.home_team, a = mt.away_team;
  const link = el.querySelector('[data-slot="detail-link"]');
  link.href = `/tran-dau/${toSeoSlug(h.team_name)}-vs-${toSeoSlug(a.team_name)}-${mt.fixture_id}`;
  link.setAttribute('aria-label', `Chi tiết trận ${h.team_name} – ${a.team_name}`);
  const lg = (mt.league_meta && (mt.league_meta.vnName || mt.league_meta.name)) || '';
  if (lg) {
    const s = document.createElement('span');
    s.className = 'vne-match-status-label';
    s.textContent = Number(mt.league_meta.id) === 39 || /^(ngoại hạng anh|premier league)$/i.test(lg.trim()) ? 'NHA' : lg;
    s.title = lg;
    el.querySelector('.vne-match-time-status').append(s);
  }
  const [hn, an] = [mdSlot(el, 'home', h.team_name), mdSlot(el, 'away', a.team_name)];
  hn.title = h.team_name; an.title = a.team_name;
  const [hl, al] = el.querySelectorAll('img');
  hl.src = h.logo; hl.alt = h.team_name; al.src = a.logo; al.alt = a.team_name;
  el.querySelectorAll('.vne-team-side').forEach((side, i) => mdTeamSideLink(side, i ? a : h));
  const t = mdSlot(el, 'time', mdKickoffText(mt.event_date));
  t.dateTime = mt.event_date;
  mdSlot(el, 'date', mdKickoffDate(mt.event_date).split(', ')[1] || '');
  return el;
}
// Dòng trận đã kết thúc theo mẫu trang Lịch thi đấu (tab Phong độ)
function mdRecentMatchEl(item) {
  const el = mdTpl('tpl-md-match-finished');
  const h = item.home_team, a = item.away_team;
  const link = el.querySelector('[data-slot="detail-link"]');
  link.href = `/tran-dau/${toSeoSlug(h.team_name)}-vs-${toSeoSlug(a.team_name)}-${item.fixture_id || 5001}`;
  link.setAttribute('aria-label', `Chi tiết trận ${h.team_name} – ${a.team_name}`);
  const parts = String(item.score || '').split(/\s*[-–:]\s*/);
  const hs = parseInt(parts[0], 10), as = parseInt(parts[1], 10);
  const ok = !isNaN(hs) && !isNaN(as);
  const decided = ok && hs !== as;
  const [homeSide, awaySide] = [...el.querySelectorAll('.vne-team-side')].map((side, i) => mdTeamSideLink(side, i ? a : h));
  if (decided) {
    homeSide.classList.add(hs > as ? 'is-win' : 'is-lose');
    awaySide.classList.add(as > hs ? 'is-win' : 'is-lose');
  }
  const hn = mdSlot(el, 'home', h.team_name), an = mdSlot(el, 'away', a.team_name);
  hn.title = h.team_name; an.title = a.team_name;
  const [hl, al] = el.querySelectorAll('img');
  hl.src = h.logo; hl.alt = h.team_name; al.src = a.logo; al.alt = a.team_name;
  const homeScore = mdSlot(el, 'hs', ok ? hs : '');
  const awayScore = mdSlot(el, 'as', ok ? as : '');
  if (decided) (hs > as ? homeScore : awayScore).classList.add('is-lead');
  const date = item.event_date ? mdKickoffDate(item.event_date) : '';
  const kickoff = date ? new Intl.DateTimeFormat('vi-VN', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(item.event_date)) : '';
  const day = date ? new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(item.event_date)) : '';
  const dateEl = el.querySelector('[data-slot="date"]');
  dateEl.hidden = !date;
  if (date) {
    mdSlot(dateEl, 'day', day.replace('-', '/'));
    mdSlot(dateEl, 'date-time', `${day} | ${kickoff.replace(/^0(?=\d:)/, '')}`);
    dateEl.title = `${date} · ${kickoff}`;
    dateEl.dateTime = item.event_date;
  }
  return el;
}
function mdRelItemEl(m) {
  const el = mdTpl('tpl-md-rel-item');
  el.append(mdUpcomingMatchEl(m));
  return el;
}
function mdSidebarRowEl(s) {
  const el = mdTpl('tpl-md-sb-row');
  const isMatchTeam = s.isHome || s.isAway;
  if (isMatchTeam) el.className = 'vne-sidebar-row-match-highlight';
  const rank = mdSlot(el, 'rank', s.rank);
  if (s.rank <= 4) rank.classList.add('top-rank');
  const img = el.querySelector('img'); img.src = s.logo; img.alt = s.team_name;
  const link = mdSlot(el, 'team', s.team_name);
  link.href = `/doi-bong/${toTeamSlug(s.team_name, s.team_id)}`;
  link.title = `Xem chi tiết ${s.team_name}`;
  if (isMatchTeam) link.classList.add('match-team-bold');
  mdSlot(el, 'played', s.played);
  mdSlot(el, 'gd', s.gd > 0 ? `+${s.gd}` : s.gd);
  mdSlot(el, 'points', s.points);
  return el;
}
// Diễn biến: icon sự kiện + tên cầu thủ; đội khách đảo chiều (icon trước tên)
const MD_TL_ICON = {
  goal: ['Football__Goal', 'Bàn thắng', 'vne-md-ball-svg'],
  yellow_card: ['Football__CardYellow', 'Thẻ vàng'],
  red_card: ['Football__CardRed', 'Thẻ đỏ']
};
function mdTlOrder(wrap, side) {
  if (side !== 'away') return;
  const icon = wrap.querySelector('vds-icon'), span = wrap.querySelector('span');
  wrap.replaceChildren(icon, document.createTextNode(' '), span);
}
function mdTlDetailEl(e, side) {
  if (MD_TL_ICON[e.type]) {
    const el = mdTpl('tpl-md-tl-line');
    const [name, label, cls] = MD_TL_ICON[e.type];
    const icon = el.querySelector('vds-icon');
    icon.setAttribute('name', name); icon.setAttribute('aria-label', label);
    if (cls) icon.className = cls;
    mdSlot(el, 'player', e.player);
    mdTlOrder(el, side);
    return el;
  }
  if (e.type === 'sub') {
    const el = mdTpl('tpl-md-tl-sub');
    el.classList.add(side);
    mdSlot(el, 'in', e.playerIn); mdSlot(el, 'out', e.playerOut);
    mdTlOrder(el.querySelector('.vne-tl-sub-in'), side);
    return el;
  }
  return null;
}
function mdTlRowEl(ev, isFirst, isLast) {
  if (ev.type === 'whistle' || ev.type === 'penalty_shootout') {
    const el = mdTpl('tpl-md-tl-milestone');
    mdSlot(el, 'min', `${ev.minute}'`);
    mdSlot(el, 'text', ev.player || ev.text || 'Kết thúc trận đấu');
    return el;
  }
  const row = mdTpl('tpl-md-tl-row');
  const isHome = ev.side === 'home';
  const min = mdSlot(row, 'min', ev.minute);
  min.classList.toggle('first', isFirst); min.classList.toggle('last', isLast);
  const detail = mdTlDetailEl(ev, isHome ? 'home' : 'away');
  if (detail) row.querySelector(isHome ? '.vne-md-tl-side.home' : '.vne-md-tl-side.away').append(detail);
  return row;
}
function mdShootoutEl(match) {
  const penH = match.penalty_home ?? (match.penaltyScore ? match.penaltyScore.split('-')[0].trim() : 4);
  const penA = match.penalty_away ?? (match.penaltyScore ? match.penaltyScore.split('-')[1].trim() : 2);
  const card = mdTpl('tpl-md-shootout');
  mdSlot(card, 'score', `${penH} – ${penA}`);
  mdSlot(card, 'score2', `${penH} - ${penA}`);
  mdSlot(card, 'winner', Number(penH) > Number(penA) ? match.home_team.team_name : match.away_team.team_name);
  card.querySelector('.vne-md-shootout-list').replaceChildren(...match.penalties.map(p => {
    const isHome = p.team === 'home';
    const row = mdTpl('tpl-md-shootout-row');
    row.classList.add(p.team);
    const res = p.scored ? 'scored' : 'missed';
    const pl = mdTpl('tpl-md-shootout-player');
    mdSlot(pl, 'name', p.player);
    const tag = mdSlot(pl, 'tag', p.scored ? 'VÀO' : 'HỎNG');
    tag.classList.add(res);
    if (!isHome) pl.prepend(tag);
    row.querySelector(isHome ? '.vne-md-shootout-side.home' : '.vne-md-shootout-side.away').append(pl);
    mdSlot(row, 'dot', p.scored ? '✓' : '✕').classList.add(res);
    mdSlot(row, 'order', `#${p.order}`);
    return row;
  }));
  return card;
}

// Tỷ số trong khung tỷ số: 3 kiểu (thường, có loạt luân lưu, giờ đá, hoãn/hủy)
function mdScorePlainFrag(h, a, spaced) {
  const f = mdTplFrag('tpl-md-score-plain');
  mdSlot(f, 'h', h); mdSlot(f, 'a', a);
  if (spaced) { const dash = f.querySelector('.vne-md-score-dash'); dash.before(' '); dash.after(' '); } // tỷ số kết thúc: có khoảng trắng giữa số và gạch (thanh dính đọc lại chữ "1 – 9")
  return f;
}
function mdScoreFill(pill, id, slots) {
  const f = mdTplFrag(id);
  Object.entries(slots).forEach(([k, v]) => mdSlot(f, k, v));
  pill.replaceChildren(f);
}
// Nút "Xem thêm / Thu gọn" + mũi tên
function mdSetLabel(btn, text, icon, cls) {
  const i = document.createElement('vds-icon');
  i.setAttribute('name', icon); i.setAttribute('size', '16');
  if (cls) i.className = cls;
  btn.replaceChildren(text, i);
}

function toSeoSlug(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseMatchUrlRoute() {
  const path = window.location.pathname; // e.g. /tran-dau/psg-vs-barca-1001/thong-ke
  const parts = path.split('/').filter(Boolean);

  if (parts[0] === 'tran-dau' && parts[1]) {
    mdState.matchSlug = parts[1];
    const idMatch = parts[1].match(/-(\d+)$/);
    if (idMatch) mdState.fixtureId = parseInt(idMatch[1]);

    const rawTab = parts[2] || 'tin-tuc';
    if (rawTab === 'thong-ke') {
      mdState.activeTab = 'thong-ke';
    } else if (rawTab === 'doi-hinh-ra-san' || rawTab === 'doi-hinh') {
      mdState.activeTab = 'doi-hinh-ra-san';
    } else if (rawTab === 'ket-qua-gan-day' || rawTab === 'phong-do') {
      mdState.activeTab = 'ket-qua-gan-day';
    } else if (rawTab === 'bang-xep-hang') {
      mdState.activeTab = 'bang-xep-hang';
    } else if (rawTab === 'tran-lien-quan') {
      mdState.activeTab = 'tran-lien-quan';
    } else if (rawTab === 'tin-tuc') {
      mdState.activeTab = 'tin-tuc';
    } else if (rawTab === 'tuong-thuat' || rawTab === 'tong-thuat' || rawTab === 'thong-tin') {
      mdState.activeTab = rawTab;
    } else {
      mdState.activeTab = 'dien-bien';
    }
  } else {
    const params = new URLSearchParams(window.location.search);
    if (params.get('slug')) mdState.matchSlug = params.get('slug');
    if (params.get('id')) mdState.fixtureId = parseInt(params.get('id'));
    if (params.get('tab')) mdState.activeTab = params.get('tab');
  }
}
function initHeaderClock() {
  const el = document.getElementById('current-datetime-display');
  if (!el) return;
  const update = () => {
    if (window.vdsFormatDateTime) {
      el.innerText = window.vdsFormatDateTime(new Date());
    } else {
      const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
      const now = new Date();
      const dName = days[now.getDay()];
      const dd = now.getDate();
      const mm = now.getMonth() + 1;
      const yyyy = now.getFullYear();
      const hh = now.getHours();
      const min = String(now.getMinutes()).padStart(2, '0');
      el.innerText = `${dName}, ${dd}/${mm}/${yyyy}, ${hh}:${min} (GMT+7)`;
    }
  };
  update();
  setInterval(update, 30000);
}

function initMatchDetailApp() {
  if (window.lucide) lucide.createIcons();
  parseMatchUrlRoute();
  initHeaderClock();
  loadMatchDetailData();
  loadMatchNews();
}

function mdArticleUrl(link) {
  if (!link) return '#';
  const clean = link.split('?')[0].split('#')[0];
  const m = clean.match(/\/([a-zA-Z0-9_-]+-\d+\.html)$/);
  return m ? '/' + m[1] : link;
}

async function loadMatchNews() {
  const box = document.getElementById('md-news-list');
  if (!box) return;
  box.setAttribute('aria-busy', 'true');
  try {
    const res = await fetch('/api/news?page=1&limit=10');
    const data = await res.json();
    const items = data.items || [];
    box.replaceChildren(...items.map(mdNewsCardEl));
  } catch (e) {
    box.replaceChildren();
  } finally {
    box.setAttribute('aria-busy', 'false');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMatchDetailApp);
} else {
  initMatchDetailApp();
}

async function loadMatchDetailData() {
  const section = document.getElementById('tran-dau');
  const error = document.getElementById('md-load-error');
  const previewSearch = window.location.search;
  const previewKind = new URLSearchParams(previewSearch).get('demo-state');
  error.hidden = true;
  section.removeAttribute('data-match-error');
  section.setAttribute('data-detail-loading', '');
  section.setAttribute('aria-busy', 'true');
  try {
    const qs = new URLSearchParams();
    if (mdState.matchSlug) qs.set('slug', mdState.matchSlug);
    if (mdState.fixtureId) qs.set('fixture_id', mdState.fixtureId);

    const res = await fetch(`/api/match-detail?${qs.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.match || (mdState.fixtureId && Number(data.match.fixture_id) !== mdState.fixtureId)) {
      throw new Error('Không tải được đúng dữ liệu trận đấu');
    }
    mdState.demoEnabled = res.headers.get('X-Match-Demo') === 'enabled';
    mdState.data = data;

    if (data.match?.slug) {
      mdState.matchSlug = data.match.slug;
    }

    renderLeftSidebar();
    renderLeagueHeader(data.league);
    renderMatchHeader(data.match);
    updateTabLinks();
    renderTimelineTab(data.match, data.events);
    renderStatsTab(data.match, data.stats, data.standings, data.standingsGroupTitle);
    renderStandingsTab(data.standings, data.standingsGroupTitle, data.standingsTables);
    renderRelatedTab(data.match);
    renderNewsTab(data.match, data.league);
    renderLineupsTab(data.match, data.lineups);
    renderRecentFormTab(data.recentForm);

    await applyMatchState(data);
    if (mdState.demoEnabled && MD_DEMO_OPTS.some(option => option.kind === previewKind)) mdDemoSet(previewKind, previewSearch);
  } catch (err) {
    console.error('Error loading match detail data:', err);
    section.setAttribute('data-match-error', '');
    error.hidden = false;
    return;
  } finally {
    section.removeAttribute('data-detail-loading');
    section.setAttribute('aria-busy', 'false');
  }

  switchMatchTab(mdState.activeTab, null, false);
  if (window.lucide) lucide.createIcons();
}

function updateTabLinks() {
  const base = `/tran-dau/${mdState.matchSlug}`;
  const btnDienBien = document.getElementById('md-tab-btn-dien-bien');
  const btnThongKe = document.getElementById('md-tab-btn-thong-ke');
  const btnDoiHinh = document.getElementById('md-tab-btn-doi-hinh-ra-san');
  const btnKetQua = document.getElementById('md-tab-btn-ket-qua-gan-day');

  if (btnDienBien) btnDienBien.href = `${base}/dien-bien`;
  if (btnThongKe) btnThongKe.href = `${base}/thong-ke`;
  if (btnDoiHinh) btnDoiHinh.href = `${base}/doi-hinh-ra-san`;
  if (btnKetQua) btnKetQua.href = `${base}/ket-qua-gan-day`;
  const btnBxh = document.getElementById('md-tab-btn-bang-xep-hang');
  if (btnBxh) btnBxh.href = `${base}/bang-xep-hang`;
  const btnRel = document.getElementById('md-tab-btn-tran-lien-quan');
  if (btnRel) btnRel.href = `${base}/tran-lien-quan`;
  const btnNews = document.getElementById('md-tab-btn-tin-tuc');
  if (btnNews) btnNews.href = `${base}/tin-tuc`;
  ['tuong-thuat', 'tong-thuat', 'thong-tin'].forEach(t => { const b = document.getElementById(`md-tab-btn-${t}`); if (b) b.href = `${base}/${t}`; });
}

// Ảnh tin lỗi: ẩn ảnh nhưng giữ chỗ (trước đây onerror gán style.visibility)
function mdHideBrokenImg(img) { img.classList.add('is-broken'); }

function switchMatchTab(tab, evt = null, pushUrl = true) {
  if (evt) evt.preventDefault();
  mdState.activeTab = tab;

  const tabs = ['dien-bien', 'thong-ke', 'doi-hinh-ra-san', 'ket-qua-gan-day', 'bang-xep-hang', 'tran-lien-quan', 'tin-tuc', 'tuong-thuat', 'tong-thuat', 'thong-tin'];
  tabs.forEach(t => {
    const btn = document.getElementById(`md-tab-btn-${t}`);
    const pane = document.getElementById(`md-pane-${t}`);
    const isActive = t === tab;
    if (btn) {
      btn.classList.toggle('active', isActive);
      if (isActive && btn.parentElement) {
        // Chỉ cuộn thanh tab khi tab đang chọn bị che; khi cuộn thì đặt tab cách mép trái 20px (không cuộn dọc trang)
        const bar = btn.parentElement, bl = bar.getBoundingClientRect().left;
        const l = btn.getBoundingClientRect().left - bl + bar.scrollLeft, r = l + btn.offsetWidth;
        if (l < bar.scrollLeft + 20 || r > bar.scrollLeft + bar.clientWidth - 20) bar.scrollTo({ left: Math.max(0, l - 20), behavior: 'smooth' });
      }
    }
    if (pane) pane.classList.toggle('active', isActive);
  });

  // Bảng xếp hạng: nếu hàng của 2 đội đang thi đấu nằm ngoài màn hình thì tự cuộn tới
  if (tab === 'bang-xep-hang') {
    requestAnimationFrame(() => setTimeout(() => {
      const row = document.querySelector('#md-pane-bang-xep-hang tbody tr.vne-md-inline-row-highlight');
      if (!row || row.getClientRects().length === 0) return;
      const r = row.getBoundingClientRect(), top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vne-header-h')) || 64;
      if (r.top < top + 8 || r.bottom > window.innerHeight - 8) row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 120));
  }

  // Update page title
  const m = mdState.data?.match;
  const matchTitle = m ? `${m.home_team.team_name} ${m.homeScore} - ${m.awayScore} ${m.away_team.team_name}` : 'Chi tiết trận đấu';
  const tabLabels = {
    'dien-bien': 'Diễn biến',
    'thong-ke': 'Thống kê',
    'doi-hinh-ra-san': 'Đội hình ra sân',
    'ket-qua-gan-day': 'Kết quả gần đây',
    'bang-xep-hang': 'Bảng xếp hạng',
    'tran-lien-quan': 'Trận liên quan',
    'tin-tuc': 'Tin tức',
    'tuong-thuat': 'Tường thuật',
    'tong-thuat': 'Tổng thuật',
    'thong-tin': 'Thông tin'
  };
  document.title = `${matchTitle} | ${tabLabels[tab] || 'Chi tiết'} - VnExpress Thể Thao`;

  // Push independent sub-URL via HTML5 History API
  if (pushUrl && mdState.matchSlug) {
    const targetUrl = `/tran-dau/${mdState.matchSlug}/${tab}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ tab, matchSlug: mdState.matchSlug }, '', targetUrl);
    }
  }
}

window.addEventListener('popstate', () => {
  parseMatchUrlRoute();
  switchMatchTab(mdState.activeTab, null, false);
});

// =========================================================================
// 1. LEFT SIDEBAR (MENU CÁC GIẢI & ĐỘI BÓNG)
// =========================================================================
function renderLeftSidebar() {
  const leagues = mdState.data?.allLeagues || [];
  const hotTeams = mdState.data?.hotTeams || [];
  const currentLeagueId = mdState.data?.league?.id;
  const search = mdState.sidebarSearch.toLowerCase().trim();

  // Filter by search
  const filteredLeagues = search
    ? leagues.filter(l => l.vnName.toLowerCase().includes(search) || l.name.toLowerCase().includes(search) || l.country.toLowerCase().includes(search))
    : leagues;

  const visibleLeagues = mdState.showAllLeagues || search ? filteredLeagues : filteredLeagues.slice(0, 10);

  const leagueListEl = document.getElementById('league-filter-list');
  const leagueBadgeEl = document.getElementById('league-count-badge');
  const moreLeaguesBtn = document.getElementById('btn-toggle-more-leagues');
  const moreLeaguesTxt = document.getElementById('txt-more-leagues');

  if (leagueBadgeEl) leagueBadgeEl.innerText = `${visibleLeagues.length}/${filteredLeagues.length}`;

  if (leagueListEl) {
    leagueListEl.replaceChildren(...visibleLeagues.map(l =>
      mdFilterItemEl(`/giai-dau/${l.slug}`, l.logo, l.vnName, l.country, l.id === currentLeagueId, 'https://is.vnecdn.net/objects/leagues/39.png?v=1')));
  }

  if (moreLeaguesBtn && moreLeaguesTxt) {
    if (search || filteredLeagues.length <= 10) {
      moreLeaguesBtn.hidden = true;
    } else {
      moreLeaguesBtn.hidden = false;
      moreLeaguesTxt.innerText = mdState.showAllLeagues
        ? '∧ Thu gọn'
        : `∨ Xem thêm (${filteredLeagues.length - 10} giải khác)`;
    }
  }

  // Teams
  const filteredTeams = search
    ? hotTeams.filter(t => t.name.toLowerCase().includes(search) || t.country.toLowerCase().includes(search))
    : hotTeams;

  const visibleTeams = mdState.showAllTeams || search ? filteredTeams : filteredTeams.slice(0, 6);
  const teamListEl = document.getElementById('team-filter-list');
  const teamBadgeEl = document.getElementById('team-count-badge');
  const moreTeamsBtn = document.getElementById('btn-toggle-more-teams');
  const moreTeamsTxt = document.getElementById('txt-more-teams');

  if (teamBadgeEl) teamBadgeEl.innerText = `${visibleTeams.length}/${filteredTeams.length}`;

  const homeId = mdState.data?.match?.home_team?.team_id;
  const awayId = mdState.data?.match?.away_team?.team_id;

  if (teamListEl) {
    teamListEl.replaceChildren(...visibleTeams.map(t =>
      mdFilterItemEl(`/lich-thi-dau?team_id=${t.id}`, t.logo, t.name, t.country, t.id === homeId || t.id === awayId, 'https://is.vnecdn.net/objects/teams/42.png?v=1')));
  }

  if (moreTeamsBtn && moreTeamsTxt) {
    if (search || filteredTeams.length <= 6) {
      moreTeamsBtn.hidden = true;
    } else {
      moreTeamsBtn.hidden = false;
      moreTeamsTxt.innerText = mdState.showAllTeams
        ? '∧ Thu gọn'
        : `∨ Xem thêm (${filteredTeams.length - 6} đội khác)`;
    }
  }
}

function toggleMoreLeagues() {
  mdState.showAllLeagues = !mdState.showAllLeagues;
  renderLeftSidebar();
}

function toggleMoreTeams() {
  mdState.showAllTeams = !mdState.showAllTeams;
  renderLeftSidebar();
}

function onSidebarSearch(val) {
  mdState.sidebarSearch = val || '';
  renderLeftSidebar();
}

// =========================================================================
// 1.5. LEAGUE HEADER BAR (Image 1 top & Breadcrumbs)
// =========================================================================
function renderLeagueHeader(league) {
  const l = league || mdState.data?.league || {
    id: 2,
    slug: 'champions-league',
    name: 'UEFA Champions League',
    vnName: 'Champions League',
    logo: 'https://is.vnecdn.net/objects/leagues/2.png?v=1'
  };

  const leagueSlug = l.slug || 'champions-league';
  const leagueName = l.vnName || l.name || 'Champions League';
  const leagueHref = `/giai-dau/${leagueSlug}`;

  // 1. League Bar above match date/time
  const linkEl = document.getElementById('md-league-title-link');
  const logoEl = document.getElementById('md-league-title-logo');
  const nameEl = document.getElementById('md-league-title-name');

  if (linkEl) {
    linkEl.href = leagueHref;
    linkEl.setAttribute('title', `Xem chi tiết giải đấu ${leagueName}`);
  }
  if (logoEl) {
    logoEl.src = l.logo || 'https://is.vnecdn.net/objects/leagues/2.png?v=1';
  }
  if (nameEl) {
    nameEl.innerText = leagueName;
  }

  const leagueBreadcrumbEl = document.getElementById('breadcrumb-league-link');
  if (leagueBreadcrumbEl) {
    leagueBreadcrumbEl.href = leagueHref;
    leagueBreadcrumbEl.innerText = leagueName;
    leagueBreadcrumbEl.setAttribute('title', `Xem chi tiết giải đấu ${leagueName}`);
  }
}

// =========================================================================
// 2. MATCH HEADER BANNER (Image 1)
// =========================================================================
function renderMatchHeader(match) {
  if (!match) return;

  const topbar = document.getElementById('md-header-date-bar');
  const isFinished = match.isFinished || match.statusBadge === 'Kết thúc' || match.status_short === 'FT' || match.status_short === 'PEN';
  const broadcastChannels = match.channels || (match.broadcast ? [match.broadcast] : []);

  // Thanh trên chỉ còn ngày giờ; cụm "Xem + logo kênh" chuyển xuống dưới giờ đá/đếm ngược
  if (topbar) topbar.innerText = mdHeaderText(match.headerDateText || 'Thứ tư 21/10/2026, 02:00 - Lượt 3');
  const chRow0 = document.getElementById('md-channel-row');
  if (chRow0) chRow0.replaceChildren(...(isFinished ? [] : mdChannelPills(broadcastChannels)));

  const wmHome = document.getElementById('md-watermark-home');
  const wmAway = document.getElementById('md-watermark-away');
  if (wmHome) wmHome.src = match.home_team.logo;
  if (wmAway) wmAway.src = match.away_team.logo;

  const statusPill = document.getElementById('md-status-pill');
  if (statusPill) {
    statusPill.innerText = match.statusBadge || '';
    statusPill.classList.toggle('live', !!match.isLive);
  }

  const homeName = document.getElementById('md-home-name');
  const homeLogo = document.getElementById('md-home-logo');
  const awayName = document.getElementById('md-away-name');
  const awayLogo = document.getElementById('md-away-logo');
  bindTeamNameElement(homeName, match.home_team);
  mdSetTeamLogo(homeLogo, match.home_team.logo);
  bindTeamNameElement(awayName, match.away_team);
  mdSetTeamLogo(awayLogo, match.away_team.logo);

  const isPen = match.isPen || !!match.penaltyScore || !!match.penalties || (match.penalty_home !== undefined);
  const scorePill = document.getElementById('md-score-pill');
  if (scorePill) {
    if (isPen) {
      const penH = match.penalty_home ?? (match.penaltyScore ? match.penaltyScore.split('-')[0].trim() : 4);
      const penA = match.penalty_away ?? (match.penaltyScore ? match.penaltyScore.split('-')[1].trim() : 2);
      scorePill.classList.add('has-pen');
      const f = mdTplFrag('tpl-md-score-pen');
      f.querySelector('.vne-md-score-main').append(mdScorePlainFrag(match.homeScore ?? 0, match.awayScore ?? 0, true));
      mdSlot(f, 'pen', `Pen ${penH}–${penA}`);
      scorePill.replaceChildren(f);
    } else {
      scorePill.classList.remove('has-pen');
      scorePill.replaceChildren(mdScorePlainFrag(match.homeScore ?? 0, match.awayScore ?? 0, true));
    }
  }

  const htText = document.getElementById('md-halftime-text');
  if (htText) htText.innerText = match.halftimeText || 'Hiệp một: 0 - 0';

  const homeScorersEl = document.getElementById('md-home-scorers');
  const awayScorersEl = document.getElementById('md-away-scorers');

  if (homeScorersEl) {
    homeScorersEl.replaceChildren(...(match.homeScorers || []).map(s => mdScorerEl('home', s)));
  }

  if (awayScorersEl) {
    awayScorersEl.replaceChildren(...(match.awayScorers || []).map(s => mdScorerEl('away', s)));
  }
}

// =========================================================================
// 3. TAB 1: DIỄN BIẾN (Image 2)
// =========================================================================
function renderTimelineTab(match, events) {
  if (!match) return;

  const tlHomeName = document.getElementById('tl-home-name');
  const tlHomeLogo = document.getElementById('tl-home-logo');
  const tlAwayName = document.getElementById('tl-away-name');
  const tlAwayLogo = document.getElementById('tl-away-logo');

  bindTeamNameElement(tlHomeName, match.home_team);
  if (tlHomeLogo) tlHomeLogo.src = match.home_team.logo;
  bindTeamNameElement(tlAwayName, match.away_team);
  if (tlAwayLogo) tlAwayLogo.src = match.away_team.logo;

  const container = document.getElementById('md-timeline-container');
  if (!container) return;

  const eventMinute = event => String(event.minute ?? 0).split('+').reduce((total, part) => total + (Number.parseFloat(part) || 0), 0);
  const list = [...(events || [])].sort((first, second) => eventMinute(first) - eventMinute(second));
  const rows = list.map((ev, idx) => mdTlRowEl(ev, idx === 0, idx === list.length - 1));
  const shootout = match.penalties && match.penalties.length > 0 ? [mdShootoutEl(match)] : [];
  container.replaceChildren(...rows, ...shootout);
}

// =========================================================================
// 4. TAB 2: THỐNG KÊ (Image 3)
// =========================================================================
function renderStatsTab(match, stats, standings, groupTitle) {
  if (!match) return;

  const stHomeLogo = document.getElementById('st-home-logo');
  const stHomeName = document.getElementById('st-home-name');
  const stAwayLogo = document.getElementById('st-away-logo');
  const stAwayName = document.getElementById('st-away-name');

  if (stHomeLogo) stHomeLogo.src = match.home_team.logo;
  if (stHomeName) {
    stHomeName.textContent = match.home_team.team_name;
    mdTeamSideLink(stHomeName.parentElement, match.home_team);
  }
  if (stAwayLogo) stAwayLogo.src = match.away_team.logo;
  if (stAwayName) {
    stAwayName.textContent = match.away_team.team_name;
    mdTeamSideLink(stAwayName.parentElement, match.away_team);
  }

  const statsContainer = document.getElementById('md-stats-rows-container');
  if (statsContainer) {
    statsContainer.closest('.vne-md-stats-box').hidden = !stats?.length;
    statsContainer.replaceChildren(...(stats || []).map(mdStatRowEl));
    if (stats?.length) initStatsReveal(statsContainer);
  }

  // Inline Standings Table inside Thống kê tab (Image 3)
  const titleEl = document.getElementById('md-inline-table-title');
  if (titleEl) titleEl.innerText = groupTitle || 'Bảng e';

  const tbody = document.getElementById('md-inline-standings-tbody');
  if (!tbody) return;

  const rows = standings || [];
  tbody.replaceChildren(...rows.map((s, idx) => mdStandingRowEl(s, idx, 'WWW')));
  initStandingsCollapse(tbody, rows.length);
}

// Tab "Trận liên quan": 3 trận sắp diễn ra gần nhất của mỗi đội (trừ trận đang xem)
async function renderRelatedTab(match) {
  if (!match) return;
  const sides = [['home', match.home_team], ['away', match.away_team]];
  const nowSec = Math.floor(Date.now() / 1000);
  let relTotal = 0;
  let relFailed = false;
  await Promise.all(sides.map(async ([side, team]) => {
    const logo = document.getElementById(`rel-${side}-logo`);
    const name = document.getElementById(`rel-${side}-name`);
    if (logo) logo.src = team.logo;
    if (name) name.textContent = team.team_name;
    const col = document.getElementById(`md-rel-${side}-col`);
    if (!col) return;
    const group = col.closest('.md-related-team');
    mdState.relNext = mdState.relNext || {};
    mdState.relNext[side] = null;
    col.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(`/api/fixtures?mode=future&team_id=${team.team_id}`);
      if (!response.ok) throw new Error('Không tải được lịch thi đấu');
      const r = await response.json();
      const list = (r.matches || [])
        .filter(m => String(m.fixture_id) !== String(match.fixture_id) && (m.event_timestamp || 0) > nowSec - 3600 &&
          (m.home_team.team_id === team.team_id || m.away_team.team_id === team.team_id))
        .sort((a, b) => (a.event_timestamp || 0) - (b.event_timestamp || 0))
        .slice(0, 3);
      relTotal += list.length;
      mdState.relNext[side] = list[0] || null;
      if (group) group.hidden = list.length === 0;
      if (list.length) {
        const rows = mdTpl('tpl-md-rel-list');
        rows.replaceChildren(...list.map(mdRelItemEl));
        col.replaceChildren(rows);
      } else col.replaceChildren();
    } catch (e) {
      relFailed = true;
      if (group) group.hidden = false;
      col.replaceChildren(mdEmptyEl('Không tải được dữ liệu'));
    } finally {
      col.setAttribute('aria-busy', 'false');
    }
    if (mdState.statsLayout?.active) mdLimitRelatedMatches(true);
  }));
  // Không đội nào có trận sắp tới → tắt hẳn tab/phần "Trận liên quan"
  mdState.relEmpty = relTotal === 0 && !relFailed;
  mdApplyRelVisibility();
  if (mdState.statsLayout?.active) mdStatsLayout(true);
  mdRenderNewsSummary();
}

function mdApplyRelVisibility() {
  const btn = document.getElementById('md-tab-btn-tran-lien-quan');
  if (!mdState.relEmpty) return;
  if (btn) btn.hidden = true;
  document.querySelectorAll('.vne-md-dock-tabs [data-arg="tran-lien-quan"]').forEach(tab => tab.remove());
  mdState.hiddenTabs = mdState.hiddenTabs || [];
  if (!mdState.hiddenTabs.includes('tran-lien-quan')) mdState.hiddenTabs.push('tran-lien-quan');
  if (mdState.activeTab === 'tran-lien-quan') {
    const fallback = mdState.defaultTab || 'tin-tuc';
    switchMatchTab(fallback, null, false);
    if (mdState.matchSlug) history.replaceState({ tab: fallback, matchSlug: mdState.matchSlug }, '', `/tran-dau/${mdState.matchSlug}/${fallback}`);
  }
  const pane = document.getElementById('md-pane-tran-lien-quan');
  if (pane) pane.classList.remove('active');
}

function mdIsLaLiga(league) {
  return Number(league?.id) === 140 || league?.slug === 'la-liga';
}

const mdStandingsMobile = window.matchMedia('(max-width: 768px)');
function mdPositionStandingsPoints(table) {
  for (const row of table.rows) {
    const anchor = mdStandingsMobile.matches ? row.querySelector('[data-slot="gf"]') : row.lastElementChild;
    anchor.before(row.querySelector('[data-slot="points"]'));
  }
}
mdStandingsMobile.addEventListener('change', () => {
  document.querySelectorAll('#md-standings .md-standings-section table').forEach(mdPositionStandingsPoints);
});

// Tab "Bảng xếp hạng": bảng đầy đủ, tô đậm hai đội trong trận.
function renderStandingsTab(standings, groupTitle, tables) {
  const groups = (Array.isArray(tables) ? tables : [{ title: groupTitle, rows: standings }]).filter(table => Array.isArray(table?.rows) && table.rows.length);
  mdState.hasStandings = groups.length > 0;
  const container = document.getElementById('md-standings');
  if (!container) return;
  if (!groups.length) {
    container.replaceChildren();
    return;
  }
  const league = mdState.data?.league;
  const isLaLiga = mdIsLaLiga(league);
  const match = mdState.data?.match;
  const matchTeamIds = new Set([match?.home_team?.team_id, match?.away_team?.team_id]
    .filter(id => id != null).map(String));
  const matchingGroups = [];
  const otherGroups = [];
  for (const table of groups) {
    const containsMatchTeam = table.rows.some(row => row.isHome || row.isAway || matchTeamIds.has(String(row.team_id)));
    (containsMatchTeam ? matchingGroups : otherGroups).push(table);
  }
  const byTitle = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
  otherGroups.sort((a, b) => byTitle.compare(a.title || groupTitle || '', b.title || groupTitle || ''));
  const sections = [...matchingGroups, ...otherGroups].map((table, index) => {
    const section = mdTpl('tpl-md-standings-table');
    const tableTitle = table.title || groupTitle || 'Bảng xếp hạng';
    const leagueName = isLaLiga ? 'Giải Bóng đá Vô địch Quốc gia Tây Ban Nha' : league?.vnName || league?.name || '';
    const showGroup = groups.length > 1 || /^(?:group|bảng|nhóm|vòng)(?:\s|$)/i.test(tableTitle);
    const title = isLaLiga && !showGroup ? leagueName : tableTitle;
    // Giữ tên hạng đấu để phân biệt các bảng trùng chữ cái.
    const groupLabel = showGroup ? title.replace(/(^|\s)(?:group|bảng|nhóm)\s+(\S+)\s*$/i, '$1Bảng $2') : 'Thứ hạng';
    const mobileTitle = leagueName || title;
    const heading = section.querySelector('.md-standings-title');
    mdSlot(section, 'title', title);
    mdSlot(section, 'league-title', mobileTitle);
    mdSlot(section, 'rank-head', groupLabel);
    const leagueLogo = section.querySelector('.md-standings-league-logo');
    const leagueLogoSrc = mdState.data?.league?.logo;
    if (leagueLogo && leagueLogoSrc) leagueLogo.src = leagueLogoSrc;
    else if (leagueLogo) leagueLogo.hidden = true;
    section.classList.toggle('has-group', showGroup);
    if (index === 0 && (matchingGroups.length || groups.length === 1)) {
      heading.id = `md-standings-title-${index}`;
      section.setAttribute('aria-labelledby', heading.id);
    } else {
      heading.remove();
      section.setAttribute('aria-label', `Bảng xếp hạng ${title}`);
    }
    mdSlot(section, 'caption', `Bảng xếp hạng ${title}`);
    const hint = section.querySelector('[data-slot="hint"]');
    hint.id = `md-standings-hint-${index}`;
    const scroll = section.querySelector('.md-standings-scroll');
    scroll.setAttribute('aria-label', `Bảng xếp hạng ${title}`);
    scroll.setAttribute('aria-describedby', hint.id);
    section.querySelector('tbody').replaceChildren(...table.rows.map((row, rowIndex) => mdStandingRowEl(row, rowIndex, '', true)));
    if (mdStandingsMobile.matches) mdPositionStandingsPoints(section.querySelector('table'));
    const hasZones = table.rows.some(row => row.zone);
    section.querySelector('[data-slot="zones"]').hidden = !hasZones;
    section.querySelector('[data-slot="conference-zone"]').hidden = !table.rows.some(row => row.zone === 'conference');
    section.querySelector('[data-slot="zone-note"]').hidden = !isLaLiga || !hasZones;
    if (groups.length > 1 && index >= matchingGroups.length && index < groups.length - 1) {
      section.querySelector('.md-standings-notes').remove();
    }
    return section;
  });
  if (groups.length > 1 && otherGroups.length) {
    sections.splice(matchingGroups.length, 0, mdTpl('tpl-md-standings-other-title'));
  }
  container.replaceChildren(...sections);
}

const STANDINGS_LIMIT = 5;
function initStandingsCollapse(tbody, n) {
  const wrap = tbody.closest('.vne-md-inline-standings-wrap');
  if (!wrap) return;
  wrap.querySelectorAll('.vne-md-st-more').forEach(b => b.remove());
  wrap.classList.remove('is-expanded');
  if (n <= STANDINGS_LIMIT) { wrap.classList.remove('is-collapsible'); return; }
  wrap.classList.add('is-collapsible');
  // 2 đội đang thi đấu luôn hiện, dù xếp hạng thấp; chỉ gập các đội khác
  [...tbody.rows].forEach((tr, i) => tr.classList.toggle('st-extra', i >= STANDINGS_LIMIT && !tr.classList.contains('vne-md-inline-row-highlight')));
  const hiddenCount = tbody.querySelectorAll('tr.st-extra').length;
  if (!hiddenCount) { wrap.classList.remove('is-collapsible'); return; }
  const lbl = (b, open) => mdSetLabel(b, open ? 'Thu gọn' : `Xem thêm ${hiddenCount} đội`, `Chevron__${open ? 'Up' : 'Down'}__Regular__16`);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'vne-md-st-more'; lbl(btn, false);
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const open = wrap.classList.toggle('is-expanded');
    lbl(btn, open); btn.setAttribute('aria-expanded', String(open));
  });
  wrap.appendChild(btn);
}

function initStatsReveal(container) {
  const rows = [...container.querySelectorAll('.vne-md-stat-row')];
  if (!('IntersectionObserver' in window)) return;
  rows.forEach(r => r.classList.add('anim'));
  const io = new IntersectionObserver((es) => {
    es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    });
  }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
  rows.forEach(r => io.observe(r));
}

// =========================================================================
// 5. TAB 3: ĐỘI HÌNH RA SÂN (Image 4)
// =========================================================================
function renderLineupsTab(match, lineups) {
  if (!match || !lineups) return;

  const home = lineups.home;
  const away = lineups.away;

  // Set team names & logos
  document.getElementById('lu-home-logo').src = match.home_team.logo;
  bindTeamNameElement(document.getElementById('lu-home-name'), match.home_team);
  document.getElementById('lu-away-logo').src = match.away_team.logo;
  bindTeamNameElement(document.getElementById('lu-away-name'), match.away_team);

  // Set Mobile Roster Switcher tabs
  const rHomeLogo = document.getElementById('roster-tab-home-logo');
  const rHomeName = document.getElementById('roster-tab-home-name');
  const rAwayLogo = document.getElementById('roster-tab-away-logo');
  const rAwayName = document.getElementById('roster-tab-away-name');
  if (rHomeLogo) rHomeLogo.src = match.home_team.logo;
  if (rHomeName) rHomeName.innerText = match.home_team.team_name;
  if (rAwayLogo) rAwayLogo.src = match.away_team.logo;
  if (rAwayName) rAwayName.innerText = match.away_team.team_name;

  // Ensure default home roster is active on mobile
  switchMobileRoster('home');

  document.getElementById('pitch-home-logo').src = match.home_team.logo;
  bindTeamNameElement(document.getElementById('pitch-home-name'), match.home_team);
  document.getElementById('pitch-home-formation').innerText = home.formation || '4-3-3';

  document.getElementById('pitch-away-logo').src = match.away_team.logo;
  bindTeamNameElement(document.getElementById('pitch-away-name'), match.away_team);
  document.getElementById('pitch-away-formation').innerText = away.formation || '4-2-3-1';

  // Left Column: Home Starters & Subs ([number] [name] ... [pos])
  const homeStartersEl = document.getElementById('lu-home-starters');
  if (homeStartersEl) {
    homeStartersEl.replaceChildren(...(home.starters || []).map(p => mdRosterEl('home', p)));
  }

  const homeSubsEl = document.getElementById('lu-home-subs');
  if (homeSubsEl) {
    homeSubsEl.replaceChildren(...(home.subs || []).map(p => mdRosterEl('home', p)));
  }

  // Right Column: Away Starters & Subs (Mirrored: [pos] ... [name] [number])
  const awayStartersEl = document.getElementById('lu-away-starters');
  if (awayStartersEl) {
    awayStartersEl.replaceChildren(...(away.starters || []).map(p => mdRosterEl('away', p)));
  }

  const awaySubsEl = document.getElementById('lu-away-subs');
  if (awaySubsEl) {
    awaySubsEl.replaceChildren(...(away.subs || []).map(p => mdRosterEl('away', p)));
  }

  // Center Column: 2D Pitch Formation Nodes
  // Home Half (Top to Middle: line 0 GK -> line 1 DF -> line 2 MF -> line 3 FW)
  const homeLines = {};
  (home.starters || []).forEach(p => {
    const l = p.line ?? 1;
    if (!homeLines[l]) homeLines[l] = [];
    homeLines[l].push(p);
  });

  const homeHalfEl = document.getElementById('pitch-home-nodes');
  if (homeHalfEl) {
    const sortedLineKeys = Object.keys(homeLines).map(Number).sort((a, b) => a - b);
    homeHalfEl.replaceChildren(...sortedLineKeys.map(k => mdPitchRowEl(homeLines[k], 'home')));
  }

  // Away Half (Middle to Bottom: highest line FW near center -> ... -> line 0 GK at bottom)
  const awayLines = {};
  (away.starters || []).forEach(p => {
    const l = p.line ?? 1;
    if (!awayLines[l]) awayLines[l] = [];
    awayLines[l].push(p);
  });

  const awayHalfEl = document.getElementById('pitch-away-nodes');
  if (awayHalfEl) {
    const sortedAwayKeys = Object.keys(awayLines).map(Number).sort((a, b) => b - a);
    // Đội khách đảo thứ tự hàng để hai cánh trái/phải đối xứng
    awayHalfEl.replaceChildren(...sortedAwayKeys.map(k => mdPitchRowEl([...awayLines[k]].reverse(), 'away')));
  }
  mdRosterMore();
}

const mdRosterDesktop = window.matchMedia('(min-width: 1081px)');
mdRosterDesktop.addEventListener('change', mdRosterMore);

function mdRosterMore() {
  const grid = document.querySelector('#md-pane-doi-hinh-ra-san > .vne-md-lineup-grid');
  if (!grid) return;
  grid.querySelectorAll('.md-roster-more').forEach(button => button.remove());
  const columns = [...grid.querySelectorAll('.vne-md-lineup-col')];
  const hasMore = col => col.querySelector('[id$="-starters"]').children.length > 5 ||
    col.querySelector('[id$="-subs"]').children.length > 0;
  const groups = mdRosterDesktop.matches ? [columns] : columns.map(col => [col]);

  for (const group of groups) {
    const expandable = group.some(hasMore);
    const expanded = expandable && group.some(col => col.classList.contains('is-open'));
    group.forEach(col => mdSetRosterExpanded(col, expanded && hasMore(col)));
    if (!expandable) continue;
    const button = mdTpl('tpl-md-roster-more');
    const targetIds = group.flatMap(col => [...col.querySelectorAll('[id$="-starters"], [id$="-subs"]')].map(list => list.id));
    button.setAttribute('aria-controls', targetIds.join(' '));
    (mdRosterDesktop.matches ? grid : group[0]).append(button);
    mdSetRosterButton(button, expanded);
  }
}

function mdSetRosterExpanded(col, expanded) {
  col.classList.toggle('is-open', expanded);
  const starters = col.querySelector('[id$="-starters"]');
  Array.from(starters.children).forEach((row, index) => { row.hidden = !expanded && index >= 5; });
  const subs = col.querySelector('[id$="-subs"]');
  if (subs) subs.closest('.vne-md-roster-card').hidden = !expanded || !subs.children.length;
}

function mdSetRosterButton(button, expanded) {
  const col = button.closest('.vne-md-lineup-col');
  const teams = col ? col.querySelector('[id$="-name"]').textContent : 'hai đội';
  const label = expanded ? 'Thu gọn' : 'Xem thêm';
  button.setAttribute('aria-label', `${label} đội hình ${teams}`);
  button.setAttribute('aria-expanded', String(expanded));
  mdSlot(button, 'label', label);
  const icon = document.createElement('vds-icon');
  icon.setAttribute('name', `Chevron__${expanded ? 'Up' : 'Down'}__Regular__16`);
  icon.setAttribute('aria-hidden', 'true');
  button.querySelector('[data-slot="icon"]').replaceChildren(icon);
}

function toggleMatchRoster(button) {
  const col = button.closest('.vne-md-lineup-col');
  const columns = col ? [col] : button.closest('.vne-md-lineup-grid').querySelectorAll('.vne-md-lineup-col');
  const expanded = button.getAttribute('aria-expanded') !== 'true';
  columns.forEach(column => mdSetRosterExpanded(column, expanded));
  mdSetRosterButton(button, expanded);
}

// Switch Mobile Lineup Roster View (PSG vs Barca)
function switchMobileRoster(team) {
  const btnHome = document.getElementById('btn-roster-home');
  const btnAway = document.getElementById('btn-roster-away');
  const colHome = document.getElementById('md-lineup-home-col');
  const colAway = document.getElementById('md-lineup-away-col');

  if (btnHome) btnHome.classList.toggle('active', team === 'home');
  if (btnAway) btnAway.classList.toggle('active', team === 'away');
  if (colHome) colHome.classList.toggle('mobile-active', team === 'home');
  if (colAway) colAway.classList.toggle('mobile-active', team === 'away');
}

// =========================================================================
// 6. TAB 4: KẾT QUẢ GẦN ĐÂY (Image 5)
// =========================================================================
// Kết quả của 1 đội trong trận: 'win' | 'draw' | 'loss' | null
function mdFormResult(item, team) {
  const parts = String(item.score || '').split(/\s*[-–:]\s*/);
  const hs = parseInt(parts[0], 10), as = parseInt(parts[1], 10);
  if (isNaN(hs) || isNaN(as)) return null;
  const sameId = x => x != null && team && team.team_id != null && Number(x) === Number(team.team_id);
  let mine, other;
  if (sameId(item.home_team && item.home_team.team_id)) { mine = hs; other = as; }
  else if (sameId(item.away_team && item.away_team.team_id)) { mine = as; other = hs; }
  else if (team && item.home_team && item.home_team.team_name === team.team_name) { mine = hs; other = as; }
  else { mine = as; other = hs; }
  return mine > other ? 'win' : mine < other ? 'loss' : 'draw';
}

function renderRecentFormTab(recentForm) {
  if (!recentForm) return;

  const match = mdState.data?.match;
  if (match) {
    const hLogo = document.getElementById('recent-home-subhead-logo');
    const hName = document.getElementById('recent-home-subhead-name');
    const aLogo = document.getElementById('recent-away-subhead-logo');
    const aName = document.getElementById('recent-away-subhead-name');

    if (hLogo) hLogo.src = match.home_team.logo;
    bindTeamNameElement(hName, match.home_team);
    if (aLogo) aLogo.src = match.away_team.logo;
    bindTeamNameElement(aName, match.away_team);
  }

  const homeCol = document.getElementById('md-recent-home-col');
  const awayCol = document.getElementById('md-recent-away-col');

  // Phong độ dạng biểu tượng T / H / B (Thắng / Hòa / Bại) thay cho dòng chữ "5 trận gần nhất"
  const formBadges = (list, team) => (list || []).map(item => {
    const parts = String(item.score || '').split(/\s*[-–:]\s*/);
    const hs = parseInt(parts[0], 10), as = parseInt(parts[1], 10);
    if (isNaN(hs) || isNaN(as)) return null;
    const sameId = a => a != null && team && team.team_id != null && Number(a) === Number(team.team_id);
    let mine, other;
    if (sameId(item.home_team && item.home_team.team_id)) { mine = hs; other = as; }
    else if (sameId(item.away_team && item.away_team.team_id)) { mine = as; other = hs; }
    else if (team && item.home_team && item.home_team.team_name === team.team_name) { mine = hs; other = as; }
    else { mine = as; other = hs; }
    const [cls, ch, word] = mine > other ? ['win', 'T', 'Thắng'] : mine < other ? ['loss', 'B', 'Bại'] : ['draw', 'H', 'Hòa'];
    return mdFormBadgeEl(cls, ch, `${word} ${hs}–${as}`);
  }).filter(Boolean);
  const hForm = document.getElementById('recent-home-form');
  const aForm = document.getElementById('recent-away-form');
  if (hForm) hForm.replaceChildren(...formBadges(recentForm.home, match && match.home_team));
  if (aForm) aForm.replaceChildren(...formBadges(recentForm.away, match && match.away_team));
  for (const [side, list, team] of [['home', recentForm.home, match?.home_team], ['away', recentForm.away, match?.away_team]]) {
    const results = (list || []).slice(0, 5).map(item => mdFormResult(item, team)).filter(Boolean);
    const count = document.getElementById(`recent-${side}-count`);
    if (count) count.textContent = results.length ? `${results.filter(result => result === 'win').length}/${results.length} thắng` : '';
  }

  const fillRows = (col, list) => col && col.replaceChildren(...((list || []).length ? [mdRowsGroupEl(list.map(mdRecentMatchEl))] : []));
  fillRows(homeCol, recentForm.home);
  fillRows(awayCol, recentForm.away);
}

// =========================================================================
// 7. RIGHT SIDEBAR: TÓM TẮT BẢNG XẾP HẠNG + HIGHLIGHT 2 ĐỘI
// =========================================================================
function renderRightSidebarStandings(league, standings, match) {
  const container = document.getElementById('match-sidebar-standings-container');
  const badgeEl = document.getElementById('sidebar-league-badge');
  if (!container) return;

  const leagueName = league?.vnName || league?.name || 'Champions League';
  const leagueSlug = league?.slug || 'champions-league';
  if (badgeEl) badgeEl.innerText = leagueName;

  const allRows = standings || [];

  // Ensure the summary list shows top teams AND always includes the 2 highlighted teams
  let displayRows = allRows.slice(0, 10);
  const homeRow = allRows.find(r => r.isHome);
  const awayRow = allRows.find(r => r.isAway);

  if (homeRow && !displayRows.some(r => r.rank === homeRow.rank)) {
    displayRows.push(homeRow);
  }
  if (awayRow && !displayRows.some(r => r.rank === awayRow.rank)) {
    displayRows.push(awayRow);
  }
  displayRows.sort((a, b) => (a.rank || 0) - (b.rank || 0));

  const card = mdTpl('tpl-md-sb-standings');
  const listUrl = `/giai-dau/${leagueSlug}/bang-xep-hang`;
  card.querySelector('.vne-standings-header').href = listUrl;
  card.querySelector('.vne-standings-more-link').href = listUrl;
  mdSlot(card, 'league', leagueName);
  mdSlot(card, 'home', match?.home_team?.team_name || 'Đội nhà');
  mdSlot(card, 'away', match?.away_team?.team_name || 'Đội khách');
  card.querySelector('tbody').replaceChildren(...displayRows.map(mdSidebarRowEl));
  container.replaceChildren(card);
}


function toTeamSlug(name, id) {
  const base = toSeoSlug(name) || 'doi-bong';
  return id ? `${base}-${id}` : base;
}

function goToTeamDetail(name, id, evt = null) {
  if (evt) {
    evt.preventDefault();
    evt.stopPropagation();
  }
  window.location.href = '/doi-bong/' + toTeamSlug(name, id);
}

function bindTeamNameElement(el, teamObj) {
  if (!el || !teamObj) return;
  const tUrl = '/doi-bong/' + toTeamSlug(teamObj.team_name, teamObj.team_id);
  const a = document.createElement('a');
  a.setAttribute('href', tUrl); a.className = 'vne-team-link';
  a.title = `Xem chi tiết đội ${teamObj.team_name}`; a.textContent = teamObj.team_name;
  el.replaceChildren(a);
}


// =========================================================================
// TRẠNG THÁI TRẬN (chưa diễn ra / đang diễn ra / đã kết thúc) — bố cục theo trạng thái
// Nguồn trạng thái thật: /api/fixtures (API match-detail luôn trả "Kết thúc" + dữ liệu mô phỏng)
// =========================================================================
var MD_LIVE = ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE', 'INT'];
var MD_DONE = ['FT', 'AET', 'PEN', 'AWD', 'WO'];
var MD_OFF = { PST: 'Hoãn', CANC: 'Hủy', SUSP: 'Tạm hoãn', ABD: 'Bỏ dở', UNK: 'Chưa xác định' };
var MD_TAB_LABELS = {
  'dien-bien': 'Diễn biến', 'thong-ke': 'Thống kê',
  'doi-hinh-ra-san': 'Đội hình ra sân', 'ket-qua-gan-day': 'Kết quả gần đây',
  'bang-xep-hang': 'Bảng xếp hạng', 'tran-lien-quan': 'Trận liên quan', 'tin-tuc': 'Tin tức',
  'tuong-thuat': 'Tường thuật', 'tong-thuat': 'Tổng thuật', 'thong-tin': 'Thông tin'
};

async function fetchRealFixture(data) {
  const fid = Number(data.match?.fixture_id);
  const lid = data.league?.id || data.league?.league_id;
  const urls = [];
  // Ưu tiên tra theo ngày của trận (tránh giới hạn 150 trận/lần gọi với các trận xa)
  const dm = String(data.match?.headerDateText || '').match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (dm) urls.push(`/api/fixtures?mode=all&date=${dm[3]}-${dm[2]}-${dm[1]}`);
  if (lid) urls.push(`/api/fixtures?mode=all&league_id=${lid}`);
  urls.push('/api/fixtures?mode=all');
  for (const u of urls) {
    try {
      const r = await fetch(u);
      const j = await r.json();
      const list = j.matches || j.items || j.data || [];
      const hit = list.find(m => Number(m.fixture_id) === fid);
      if (hit) return hit;
    } catch (e) { /* thử nguồn tiếp theo */ }
  }
  return null;
}

function mdKickoffText(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Ho_Chi_Minh' }).replace(/^0(?=\d:)/, '');
}

function mdKickoffDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const p = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).formatToParts(d);
  const g = t => (p.find(x => x.type === t) || {}).value || '';
  const wd = g('weekday'); const wdc = wd ? wd.charAt(0).toUpperCase() + wd.slice(1) : '';
  return `${wdc}, ${g('day')}/${g('month')}`;
}

function mdCountdown(iso) {
  const ms = new Date(iso).getTime() - Date.now();
  if (!(ms > 0)) return '';
  const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000);
  if (d) return h ? `Còn ${d} ngày ${h} giờ` : `Còn ${d} ngày`;
  if (!h && m < 1) return 'Sắp bắt đầu';
  return h ? `Còn ${h} giờ ${m} phút` : `Còn ${m} phút`;
}

function mdCalendarIcs(lines) {
  const encoder = new TextEncoder();
  return lines.map(line => {
    let folded = '';
    let bytes = 0;
    for (const character of line) {
      const size = encoder.encode(character).length;
      if (bytes + size > 75) {
        folded += '\r\n ';
        bytes = 1;
      }
      folded += character;
      bytes += size;
    }
    return folded;
  }).join('\r\n') + '\r\n';
}

function mdUpdateCalendar(match, kickoff) {
  const start = new Date(kickoff ?? NaN);
  mdState.calendar = start.getTime() > Date.now() ? { match, start } : null;
  const dialog = document.getElementById('md-calendar');
  if (dialog.open) dialog.close();
}

function mdOpenCalendar() {
  const calendar = mdState.calendar;
  if (!calendar || calendar.start.getTime() <= Date.now()) {
    document.getElementById('md-calendar-action').hidden = true;
    return;
  }
  const { match, start } = calendar;
  const dialog = document.getElementById('md-calendar');
  const google = document.getElementById('md-calendar-google');
  const file = document.getElementById('md-calendar-file');
  const title = `${match.home_team.team_name} – ${match.away_team.team_name}`;
  const matchPath = location.pathname.split('/').slice(0, 3).join('/');
  const matchUrl = new URL(matchPath, location.origin).href;
  const stamp = date => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const from = stamp(start);
  const to = stamp(new Date(start.getTime() + 2 * 60 * 60 * 1000));
  const oldUrl = file.getAttribute('href');
  if (oldUrl?.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
  const escape = value => value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[;,]/g, '\\$&');
  const event = mdCalendarIcs([
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VnExpress//Lich thi dau//VI',
    'BEGIN:VEVENT', `UID:${escape(matchPath.slice(1))}@vnexpress.net`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${from}`, `DTEND:${to}`,
    `SUMMARY:${escape(title)}`, `URL:${matchUrl}`, 'END:VEVENT', 'END:VCALENDAR'
  ]);
  file.href = URL.createObjectURL(new Blob([event], { type: 'text/calendar;charset=utf-8' }));
  file.download = `${matchPath.split('/').pop()}.ics`;
  const params = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${from}/${to}`, details: matchUrl });
  google.href = `https://calendar.google.com/calendar/r/eventedit?${params}`;
  document.getElementById('md-calendar-match').textContent = title;
  mdSetTeamLogo(document.getElementById('md-calendar-home-logo'), match.home_team.logo);
  mdSetTeamLogo(document.getElementById('md-calendar-away-logo'), match.away_team.logo);
  document.getElementById('md-calendar-time').textContent = `${mdKickoffDate(start)}, ${mdKickoffText(start)}`;
  dialog.showModal();
  dialog.focus({ preventScroll: true });
}

function mdSetTabs(visible, labels, order, defaultTab) {
  if (!mdState.hasStandings) { visible = visible.filter(t => t !== 'bang-xep-hang'); if (order) order = order.filter(t => t !== 'bang-xep-hang'); }
  if (mdState.relEmpty) { visible = visible.filter(t => t !== 'tran-lien-quan'); if (order) order = order.filter(t => t !== 'tran-lien-quan'); }
  if (!mdHasRecentForm(mdState.data)) visible = visible.filter(t => t !== 'ket-qua-gan-day');
  if (!mdHasLineups(mdState.data)) visible = visible.filter(t => t !== 'doi-hinh-ra-san');
  const bar = document.querySelector('.vne-md-tabs-bar');
  Object.keys(MD_TAB_LABELS).forEach(t => {
    const b = document.getElementById(`md-tab-btn-${t}`);
    if (!b) return;
    b.hidden = !visible.includes(t);
    if (mdState.matchSlug) b.href = `/tran-dau/${mdState.matchSlug}/${t}`;
    b.textContent = (labels && labels[t]) || MD_TAB_LABELS[t];
  });
  const relH = document.querySelector('#md-pane-tran-lien-quan .vne-md-recent-heading');
  if (relH) { const t = (labels && labels['tran-lien-quan']) || MD_TAB_LABELS['tran-lien-quan']; relH.textContent = t; relH.dataset.orig = t; }
  if (bar && order) order.forEach(t => { const b = document.getElementById(`md-tab-btn-${t}`); if (b) bar.appendChild(b); });
  mdState.hiddenTabs = Object.keys(MD_TAB_LABELS).filter(t => !visible.includes(t));
  mdState.defaultTab = defaultTab;
  if (mdState.hiddenTabs.includes(mdState.activeTab)) {
    const target = mdStatsTabFor(mdState.activeTab);
    mdState.activeTab = visible.includes(target) ? target : defaultTab;
    if (mdState.matchSlug) history.replaceState({ tab: mdState.activeTab, matchSlug: mdState.matchSlug }, '', `/tran-dau/${mdState.matchSlug}/${mdState.activeTab}`);
  }
  mdApplyRelVisibility();
}

// Đang diễn ra / Đã kết thúc: bộ tab đầy đủ
const MD_LIVEDONE_TABS = ['tin-tuc', 'dien-bien', 'thong-ke', 'tuong-thuat', 'tong-thuat', 'bang-xep-hang'];
const MD_LIVEDONE_LABELS = { 'doi-hinh-ra-san': 'Đội hình ra sân', 'ket-qua-gan-day': 'Phong độ', 'tran-lien-quan': 'Trận sắp tới' };

async function applyMatchState(data) {
  const match = data.match;
  let fx = await fetchRealFixture(data);
  // Không tra được bản ghi: dùng trạng thái server trả kèm; vẫn không có thì "Chưa xác định", không đoán "đã kết thúc"
  if (!fx) { const m = match || {}; fx = { status_short: m.status_short || 'UNK', event_date: m.event_date, elapsed: m.elapsed, goals_home_team: m.goals_home_team, goals_away_team: m.goals_away_team }; }
  const sh = fx.status_short;
  let kind = 'off';
  if (sh) {
    if (MD_LIVE.includes(sh)) kind = 'live';
    else if (MD_DONE.includes(sh)) kind = 'finished';
    else if (MD_OFF[sh]) kind = 'off';
    else kind = 'upcoming';
  }
  mdState.real = { kind, fx };
  mdApplyState(data, kind, fx);
}

// Áp trạng thái (thật hoặc demo) lên header + tab
function mdApplyState(data, kind, fx) {
  mdStatsLayout(false);
  const match = data.match;
  const sh = fx ? fx.status_short : null;
  clearInterval(window.__mdCdTimer);
  mdState.kind = kind;
  document.body.dataset.mdState = kind;
  mdUpdateCalendar(match, kind === 'upcoming' ? fx?.event_date : null);
  const pageH1 = document.getElementById('md-page-title');
  if (pageH1 && match) pageH1.textContent = `${match.home_team.team_name} vs ${match.away_team.team_name}`;
  mdState.curEvents = data.events || [];
  setTimeout(mdRenderNewsSummary, 0);
  if (kind === 'live' || kind === 'finished') mdEnrichGoals(data, kind, fx);

  if (kind === 'finished') { mdApplyFinished(match); mdRenderCmRecap(match, 'finished'); return; }

  // ---- Chưa diễn ra / Đang diễn ra / Hoãn-hủy ----
  const topbar = document.getElementById('md-header-date-bar');
  const channels = match.channels ?? fx?.channels ?? (match.broadcast ? [match.broadcast] : []);
  // Trận hoãn/hủy: không hiện giờ đá dự kiến trên thanh ngày
  if (topbar) topbar.textContent = kind === 'off' ? mdHeaderText(match.headerDateText || '').replace(/,\s*\d{1,2}:\d{2}.*$/, '') : mdHeaderText(match.headerDateText || '');
  const chRow = document.getElementById('md-channel-row');
  if (chRow) chRow.replaceChildren(...mdChannelPills(channels));

  const pill = document.getElementById('md-status-pill');
  const score = document.getElementById('md-score-pill');
  const ht = document.getElementById('md-halftime-text');
  const grid = document.getElementById('md-scorers-grid');
  if (grid) grid.hidden = !(kind === 'live');

  if (kind === 'upcoming') {
    if (pill) { pill.textContent = 'Chưa diễn ra'; pill.classList.remove('live'); pill.classList.add('upcoming'); }
    if (score) { score.classList.remove('has-pen'); score.classList.add('is-kickoff'); mdScoreFill(score, 'tpl-md-score-kickoff', { time: mdKickoffText(fx.event_date) || '--:--', date: mdKickoffDate(fx.event_date) }); }
    if (ht) ht.hidden = true;
    const countdown = score && score.querySelector('.md-kickoff-countdown');
    if (countdown) {
      const calendarAction = score.querySelector('#md-calendar-action');
      const tick = () => {
        const remaining = mdCountdown(fx.event_date);
        countdown.textContent = remaining;
        countdown.hidden = !remaining;
        calendarAction.hidden = !mdState.calendar || !remaining;
      };
      tick();
      window.__mdCdTimer = setInterval(tick, 30000);
    }
  } else if (kind === 'live') {
    const el = fx.elapsed ? `${fx.elapsed}'` : '';
    if (pill) { pill.textContent = ({ HT: 'Nghỉ giữa hiệp', BT: 'Nghỉ trước hiệp phụ', P: 'Đá luân lưu', INT: 'Tạm ngưng' })[sh] || `Trực tiếp ${el}`.trim(); pill.classList.add('live'); }
    if (score) {
      score.classList.remove('has-pen');
      score.replaceChildren(mdScorePlainFrag(fx.goals_home_team ?? 0, fx.goals_away_team ?? 0));
    }
    if (ht) {
      const g1 = (mdState.curEvents || []).filter(e => e.type === 'goal' && e.minute <= 45);
      const h1 = g1.filter(e => e.side === 'home').length, a1 = g1.length - h1;
      ht.textContent = `Hiệp một: ${h1} - ${a1}`;
      ht.hidden = !((fx.elapsed || 0) > 45 || sh === 'HT');
    }
  } else {
    if (pill) { pill.textContent = MD_OFF[sh]; pill.classList.remove('live'); pill.classList.add('upcoming'); }
    if (score) { score.classList.add('is-kickoff'); mdScoreFill(score, 'tpl-md-score-off', { label: MD_OFF[sh] }); } // trạng thái nằm giữa, thay dấu –
    if (ht) ht.hidden = true;
  }

  // Tab: bỏ Diễn biến + Thống kê (chưa có dữ liệu thật); Phong độ lên đầu, đội hình là "dự kiến"
  const upTabs = kind === 'upcoming' ? ['tin-tuc', 'ket-qua-gan-day', 'doi-hinh-ra-san', 'bang-xep-hang', 'tran-lien-quan']
    : kind === 'live' ? MD_LIVEDONE_TABS
    : ['tin-tuc', 'ket-qua-gan-day', 'doi-hinh-ra-san', 'tran-lien-quan'];
  if (!upTabs.includes('bang-xep-hang') && mdIsLaLiga(data.league)) upTabs.push('bang-xep-hang');
  mdSetTabs(upTabs,
    kind === 'live' ? MD_LIVEDONE_LABELS : { 'ket-qua-gan-day': 'Phong độ', 'doi-hinh-ra-san': kind === 'upcoming' ? 'Đội hình dự kiến' : 'Đội hình' },
    upTabs, kind === 'live' ? 'dien-bien' : 'tin-tuc');
  if (kind === 'live') {
    mdTimelineTidy(true);
    mdRenderCmRecap(match, 'live', fx);
    if (!mdState.demoOn && !location.pathname.split('/').filter(Boolean)[2]) mdState.activeTab = 'dien-bien';
  }
}

// ---- Đã kết thúc: ưu tiên bàn thắng; HT/KT; thay người gọn, tiếng Việt ----
function mdApplyFinished(match) {
  mdSetTabs(MD_LIVEDONE_TABS, MD_LIVEDONE_LABELS, MD_LIVEDONE_TABS, 'tin-tuc');

  const goals = (match.homeScore || 0) + (match.awayScore || 0);
  const ht = document.getElementById('md-halftime-text');
  if (ht) ht.hidden = goals === 0;
  const grid = document.getElementById('md-scorers-grid');
  if (grid) grid.hidden = false;

  mdTimelineTidy(false);
}

// Chuẩn hoá dòng thời gian: tiếng Việt, đánh dấu mốc, mới → cũ. live=true: chưa có mốc "Kết thúc"
function mdTimelineTidy(live) {
  const box = document.getElementById('md-timeline-container');
  if (!box) return;
  box.querySelectorAll('.vne-tl-sub-out span').forEach(sp => {
    if (/^Substitution/i.test(sp.textContent.trim())) sp.textContent = 'Thay người';
  });
  box.querySelectorAll('.vne-md-tl-row').forEach(r => {
    if (r.querySelector('.vne-tl-sub-block')) r.classList.add('is-sub');
    if (r.querySelector('.vne-md-ball-svg')) r.classList.add('is-goal');
  });
  const mark = (txt, before) => {
    const d = mdTpl('tpl-md-tl-mark');
    mdSlot(d, 'text', txt);
    before ? before.before(d) : box.appendChild(d);
  };
  if (!box.querySelector('.vne-md-tl-mark')) {
    const rows = [...box.querySelectorAll('.vne-md-tl-row')];
    const second = rows.find(r => parseInt(r.querySelector('.vne-md-tl-minute')?.textContent, 10) > 45);
    if (second) mark('Hết hiệp 1', second);
    if (rows.length && !live) mark('Kết thúc', null);
  }
  mdOrderAndCollapse(box);
}

// Diễn biến: mới → cũ, mặc định chỉ hiện 3 tình huống + nút "Xem thêm"
const MD_TL_LIMIT = 3;
function mdOrderAndCollapse(box) {
  if (!box || box.querySelector('[data-desc]')) return;
  const kids = [...box.children];
  const isRow = el => el.classList.contains('vne-md-tl-row');
  const flow = kids.filter(el => isRow(el) || el.classList.contains('vne-md-tl-milestone-row'));
  const extra = kids.filter(el => !flow.includes(el));       // thẻ loạt luân lưu...
  if (!flow.length) return;
  flow.reverse();
  // đổi vai trò đầu/cuối của đường timeline
  const rowsOnly = flow.filter(isRow);
  rowsOnly.forEach(r => r.querySelector('.vne-md-tl-minute')?.classList.remove('first', 'last'));
  rowsOnly[0]?.querySelector('.vne-md-tl-minute')?.classList.add('first');
  rowsOnly[rowsOnly.length - 1]?.querySelector('.vne-md-tl-minute')?.classList.add('last');
  box.replaceChildren();
  box.classList.remove('md-tl-open', 'md-tl-fade');
  box.style.maxHeight = '';
  extra.forEach(e => box.appendChild(e));
  flow.forEach(e => box.appendChild(e));
  flow[0].dataset.desc = '1';
  document.getElementById('md-tl-more')?.remove();
  if (rowsOnly.length <= MD_TL_LIMIT) return;

  let seen = 0, cutAt = -1;
  flow.forEach((el, i) => { if (isRow(el)) { seen++; if (seen === MD_TL_LIMIT) cutAt = i; } });
  const hidden = flow.slice(cutAt + 1);
  hidden.forEach(el => el.classList.add('md-tl-hidden'));
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'md-tl-more'; btn.className = 'vne-md-tl-more';
  const setLabel = open => { mdSetLabel(btn, open ? 'Thu gọn' : 'Chi tiết', 'Chevron__Down__Regular__16', 'vne-md-tl-arrow'); btn.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  setLabel(false);
  btn.addEventListener('click', () => {
    const open = box.classList.toggle('md-tl-open');
    setLabel(open);
    if (!open) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  box.after(btn);
}

// Tab bị ẩn theo trạng thái → chuyển về tab mặc định
(function () {
  const orig = switchMatchTab;
  switchMatchTab = function (tab, evt, pushUrl) {
    const requestedTab = tab;
    tab = mdStatsTabFor(tab);
    if (tab !== requestedTab && pushUrl === false && mdState.matchSlug) history.replaceState({ tab, matchSlug: mdState.matchSlug }, '', `/tran-dau/${mdState.matchSlug}/${tab}`);
    if (mdState.hiddenTabs && mdState.hiddenTabs.includes(tab)) {
      const unavailableStandings = tab === 'bang-xep-hang' && !mdState.hasStandings;
      tab = mdState.defaultTab || tab;
      if (unavailableStandings && pushUrl === false && mdState.matchSlug) history.replaceState({ tab, matchSlug: mdState.matchSlug }, '', `/tran-dau/${mdState.matchSlug}/${tab}`);
    }
    mdStatsLayout(false);
    const r = orig(tab, evt, pushUrl);
    document.body.dataset.mdTab = tab;
    mdStatsLayout(tab === 'thong-ke');
    const bn = document.querySelector('.vne-md-news'); if (bn) bn.hidden = tab === 'tin-tuc';
    // Bấm tab khi thanh sticky đang dính → tự cuộn về đầu nội dung của tab đó (ngay dưới thanh sticky)
    if (evt) requestAnimationFrame(() => {
      const wrap = document.querySelector('.vne-md-dock-wrap.is-stuck'), body = document.querySelector('.vne-md-tab-body');
      if (!wrap || !body) return;
      const d = body.getBoundingClientRect().top - wrap.querySelector('.vne-md-dock').getBoundingClientRect().bottom;
      if (d < 0) window.scrollBy({ top: d, behavior: 'auto' });
    });
    if (tab === 'thong-ke' && requestedTab !== tab) requestAnimationFrame(() => {
      const key = requestedTab === 'doi-hinh-ra-san' ? 'lineups' : requestedTab === 'tran-lien-quan' ? 'next' : 'form';
      const section = document.getElementById(`md-stats-section-${key}`);
      if (section && !section.hidden) section.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    const m = mdState.data && mdState.data.match;
    if (m && (mdState.kind === 'upcoming' || mdState.kind === 'off')) {
      document.title = `${m.home_team.team_name} vs ${m.away_team.team_name} | ${MD_TAB_LABELS[tab] || 'Chi tiết'} - VnExpress Thể Thao`;
    } else if (m && MD_LIVEDONE_LABELS[tab]) {
      document.title = document.title.replace(/\|[^|]*- VnExpress Thể Thao$/, `| ${MD_LIVEDONE_LABELS[tab]} - VnExpress Thể Thao`);
    }
    return r;
  };
})();

/* Dock sticky (tỷ số mini + tab) — dính xuyên suốt cột nội dung, kể cả vùng tin tức */
(function () {
  const $ = id => document.getElementById(id);
  const col = document.querySelector('.vne-content-middle');
  const hero = document.querySelector('.vne-md-hero');
  const realBar = document.querySelector('.vne-md-tabs-bar');
  if (!col || !hero || !realBar) return;
  const wrap = document.createElement('div');
  wrap.className = 'vne-md-dock-wrap';
  wrap.append(mdTpl('tpl-md-dock'));
  col.insertBefore(wrap, col.firstChild);
  const header = $('vne-sticky-header');
  let raf = 0, sig = '';
  function sync() {
    raf = 0;
    const stuck = !col.matches('[data-detail-loading], [data-match-error]') &&
      hero.getBoundingClientRect().bottom <= Math.max(0, header.getBoundingClientRect().bottom);
    wrap.classList.toggle('is-stuck', stuck);
    if (!stuck) return;
    const sp = $('md-score-pill');
    const st = document.body.dataset.mdState;
    const tb = ($('md-header-date-bar') || {}).textContent || '';
    const dm = tb.match(/(\d{1,2})\/(\d{1,2})\/\d{4}/);
    const tm = sp && sp.textContent.match(/\d{1,2}:\d{2}/);
    const km = dm && tm ? [null, dm[1], dm[2], tm[0]] : null;
    const mid = $('md-dock-score');
    const span = t => { const e = document.createElement('span'); e.textContent = t; return e; };
    if ((st === 'upcoming' || st === 'off') && km) {
      const sep = document.createElement('i'); sep.className = 'vne-md-dock-sep';
      mid.replaceChildren(span(`${km[1]}/${km[2]}`), sep, span(km[3]));
    } else if (sp) mid.replaceChildren(span(sp.textContent.replace(/\s+/g, ' ').trim()));
    const nm = (a, b) => { const x = $(a), y = $(b); if (x && y) y.textContent = x.textContent.trim(); };
    nm('md-home-name', 'md-dock-home-name'); nm('md-away-name', 'md-dock-away-name');
    const l = (a, b) => { const x = $(a), y = $(b); if (x && y && y.src !== x.src) y.src = x.src; };
    l('md-home-logo', 'md-dock-home-logo'); l('md-away-logo', 'md-dock-away-logo');
    const btns = [...realBar.querySelectorAll('.vne-md-tab-btn')].filter(b => !b.hidden);
    const nsig = JSON.stringify(btns.map(b => [b.textContent.trim(), b.getAttribute('href'), b.classList.contains('active')]));
    if (nsig !== sig) {
      sig = nsig;
      $('md-dock-tabs').replaceChildren(...btns.map(b => { const c = b.cloneNode(true); c.removeAttribute('id'); return c; }));
      // Menu sticky cuộn ngang: đưa tab đang chọn vào giữa để luôn thấy
      const dock = $('md-dock-tabs'), act = dock.querySelector('.active');
      if (act) dock.scrollLeft += act.getBoundingClientRect().left - dock.getBoundingClientRect().left - (dock.clientWidth - act.offsetWidth) / 2;
    }
  }
  const on = () => { if (!raf) raf = requestAnimationFrame(sync); };
  const observer = new MutationObserver(on);
  observer.observe(col, { attributes: true, attributeFilter: ['data-detail-loading', 'data-match-error'] });
  observer.observe(hero, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src'] });
  observer.observe(realBar, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'href'] });
  window.addEventListener('scroll', on, { passive: true });
  window.addEventListener('resize', on);
  document.addEventListener('click', () => setTimeout(on, 60));
  on();
})();


/* Người ghi bàn: mới → cũ, mặc định chỉ hiện 2 tình huống gần nhất mỗi bên + nút "Xem thêm" */
(function () {
  const LIMIT = 2;
  const grid = document.getElementById('md-scorers-grid');
  if (!grid) return;
  let busy = false;
  function collapse() {
    if (busy) return; busy = true;
    try {
      const cols = [...grid.querySelectorAll('.vne-md-scorers-col')];
      let needMore = false;
      cols.forEach(col => {
        const items = [...col.querySelectorAll('.vne-md-scorer-item')];
        // Đã xử lý rồi (mọi phần tử có data-sc-done) thì bỏ qua; danh sách được dựng lại → xử lý lại
        if (!items.length || items.every(it => it.dataset.scDone)) { if (items.length > LIMIT) needMore = true; return; }
        items.reverse().forEach(it => col.appendChild(it));        // mới nhất lên đầu
        items.forEach((it, i) => { it.classList.toggle('md-sc-hidden', i >= LIMIT); it.dataset.scDone = '1'; });
        if (items.length > LIMIT) needMore = true;
      });
      let btn = document.getElementById('md-sc-more');
      if (!needMore) { btn?.remove(); return; }
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button'; btn.id = 'md-sc-more'; btn.className = 'vne-md-sc-more';
        const open = grid.classList.contains('md-sc-open');
        mdSetLabel(btn, open ? 'Thu gọn' : 'Xem thêm', 'Chevron__Down__Regular__16', 'vne-md-sc-arrow');
        btn.setAttribute('aria-controls', grid.id);
        btn.setAttribute('aria-expanded', String(open));
        btn.addEventListener('click', () => {
          const open = grid.classList.toggle('md-sc-open');
          btn.firstChild.textContent = open ? 'Thu gọn' : 'Xem thêm';
          btn.setAttribute('aria-expanded', String(open));
        });
        grid.after(btn);
      }
    } finally { setTimeout(() => { busy = false; }, 0); }
  }
  new MutationObserver(() => requestAnimationFrame(collapse)).observe(grid, { childList: true, subtree: true });
  collapse();
})();


/* Chia sẻ trận đấu */
(function () {
  const root = document.getElementById('md-share');
  if (!root) return;
  const btn = document.getElementById('md-share-btn');
  const isTouch = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;
  const data = () => ({ url: location.href.split('#')[0], title: document.title.replace(/\s*-\s*VnExpress.*$/, '') });
  const setOpen = o => { root.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', String(o)); };
  btn.addEventListener('click', async e => {
    e.stopPropagation();
    const d = data();
    if (isTouch() && navigator.share) {
      try { await navigator.share({ title: d.title, text: d.title, url: d.url }); } catch (_) { /* người dùng huỷ */ }
      return;
    }
    setOpen(!root.classList.contains('is-open'));
  });
  document.addEventListener('click', e => { if (!root.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  root.querySelectorAll('[data-share]').forEach(el => {
    el.addEventListener('click', async e => {
      const d = data(), u = encodeURIComponent(d.url), t = encodeURIComponent(d.title);
      const type = el.dataset.share;
      if (type === 'copy') {
        e.preventDefault();
        try { await navigator.clipboard.writeText(d.url); } catch (_) {
          const ta = document.createElement('textarea'); ta.value = d.url; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (__) {} ta.remove();
        }
        const span = el.querySelector('span'), old = span.textContent;
        span.textContent = 'Đã sao chép'; el.classList.add('is-done');
        setTimeout(() => { span.textContent = old; el.classList.remove('is-done'); setOpen(false); }, 1400);
        return;
      }
      el.href = type === 'facebook' ? `https://www.facebook.com/sharer/sharer.php?u=${u}`
        : type === 'x' ? `https://twitter.com/intent/tweet?url=${u}&text=${t}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
      setOpen(false);
    });
  });
})();

/* =========================================================================
   DEMO: nút nổi chuyển nhanh trạng thái của một trận
   — chỉ để trình bày concept; trạng thái thật của trận vẫn được đánh dấu "Thực tế".
   ========================================================================= */
const MD_DEMO_OPTS = [
  { kind: 'upcoming', label: 'Chưa diễn ra', hint: 'Đếm ngược, Phong độ, Đội hình dự kiến, BXH' },
  { kind: 'live', label: 'Đang diễn ra', hint: 'Tỷ số trực tiếp, Phong độ, Đội hình' },
  { kind: 'finished', label: 'Đã kết thúc', hint: 'Diễn biến, Thống kê, Đội hình' },
  { kind: 'off', label: 'Hoãn', hint: 'Phong độ, Đội hình, Trận liên quan' }
];

function mdDemoHeaderText(base, d) {
  const wd = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][d.getDay()];
  const pad = n => String(n).padStart(2, '0');
  const tail = (String(base || '').match(/(\s-\s.*)$/) || [''])[1];
  return `${wd} ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}, ${d.getHours()}:${pad(d.getMinutes())}${tail}`;
}

function mdDemoBuild(kind) {
  const data = mdState.data;
  const real = mdState.real || { kind: 'finished', fx: null };
  const base = data.match;
  if (kind === real.kind && !mdState.demoOn) return { match: base, events: data.events, fx: real.fx };
  const now = new Date();
  const round5 = d => { d.setMinutes(Math.round(d.getMinutes() / 5) * 5, 0, 0); return d; };
  const m = Object.assign({}, base);
  const starters = side => ((data.lineups && data.lineups[side] && data.lineups[side].starters) || []).filter(p => p.line >= 2);
  const nameAt = (side, i, fb) => { const a = starters(side); return a.length ? a[i % a.length].name : fb; };

  if (kind === 'upcoming') {
    const t = real.kind === 'upcoming' && real.fx ? new Date(real.fx.event_date) : round5(new Date(now.getTime() + 27 * 3600000));
    m.headerDateText = mdDemoHeaderText(base.headerDateText, t);
    m.isFinished = false; m.isLive = false; m.statusBadge = 'Chưa diễn ra';
    return { match: m, events: data.events, fx: { status_short: 'NS', event_date: t.toISOString() } };
  }
  if (kind === 'off') {
    m.isFinished = false;
    m.isLive = false;
    m.statusBadge = 'Hoãn';
    return { match: m, events: [], fx: { status_short: 'PST' } };
  }
  if (kind === 'live') {
    if (real.kind === 'live' && real.fx) return { match: base, events: data.events, fx: real.fx };
    const t = round5(new Date(now.getTime() - 67 * 60000));
    m.headerDateText = mdDemoHeaderText(base.headerDateText, t);
    m.isFinished = false; m.isLive = true; m.statusBadge = 'Đang diễn ra';
    const lg = [
      { minute: 23, side: 'home', type: 'goal', player: nameAt('home', 9, 'Cầu thủ A') },
      { minute: 41, side: 'away', type: 'goal', player: nameAt('away', 8, 'Cầu thủ B') },
      { minute: 63, side: 'home', type: 'goal', player: nameAt('home', 7, 'Cầu thủ C') }
    ];
    const lev = (data.events || []).filter(e => e.type !== 'goal' && e.minute <= 67).concat(lg).sort((a, b) => a.minute - b.minute);
    return { match: m, events: lev, fx: { status_short: '2H', elapsed: 67, goals_home_team: 2, goals_away_team: 1 } };
  }
  // finished
  if (real.kind === 'finished' && !mdState.demoOn) return { match: base, events: data.events, fx: real.fx };
  const t = round5(new Date(now.getTime() - 26 * 3600000));
  const hasScore = (base.homeScore || 0) + (base.awayScore || 0) > 0 && real.kind === 'finished';
  if (!hasScore) m.headerDateText = mdDemoHeaderText(base.headerDateText, t);
  m.isFinished = true; m.isLive = false; m.statusBadge = 'Kết thúc';
  let events = (data.events || []).filter(e => e.type !== 'goal');
  if (!hasScore) {
    const goals = [
      { minute: 23, side: 'home', type: 'goal', player: nameAt('home', 9, 'Cầu thủ A') },
      { minute: 41, side: 'away', type: 'goal', player: nameAt('away', 8, 'Cầu thủ B') },
      { minute: 67, side: 'home', type: 'goal', player: nameAt('home', 7, 'Cầu thủ C') }
    ];
    events = events.concat(goals).sort((a, b) => a.minute - b.minute);
    m.homeScore = 2; m.awayScore = 1; m.halftimeText = 'Hiệp một: 1 - 1';
    m.homeScorers = goals.filter(g => g.side === 'home').map(g => ({ player: g.player, minute: `${g.minute}'` }));
    m.awayScorers = goals.filter(g => g.side === 'away').map(g => ({ player: g.player, minute: `${g.minute}'` }));
  } else {
    events = data.events;
  }
  return { match: m, events, fx: null };
}

function mdDemoSet(kind, search = window.location.search) {
  if (!mdState.demoEnabled) return;
  const data = mdState.data;
  if (!data || !data.match) return;
  const b = mdDemoBuild(kind);
  mdState.demoOn = true;
  clearInterval(window.__mdCdTimer);

  // reset header
  const pill = document.getElementById('md-status-pill');
  const score = document.getElementById('md-score-pill');
  if (pill) pill.classList.remove('live', 'upcoming');
  if (score) score.classList.remove('is-kickoff', 'has-pen');
  renderMatchHeader(b.match);

  // reset timeline (đã bị đảo thứ tự / thu gọn ở lần áp trước)
  const box = document.getElementById('md-timeline-container');
  if (box) {
    document.getElementById('md-tl-more')?.remove();
    box.classList.remove('md-tl-open', 'md-tl-fade');
    box.style.maxHeight = '';
    renderTimelineTab(b.match, b.events);
  }

  const d2 = Object.assign({}, data, { match: b.match, events: b.events });
  mdState.kind = kind;
  mdApplyState(d2, kind, b.fx);

  const tab = mdState.defaultTab || 'dien-bien';
  switchMatchTab(tab, null, false);
  const params = new URLSearchParams(search);
  params.set('demo-state', kind);
  try { history.replaceState({ tab, matchSlug: mdState.matchSlug }, '', `/tran-dau/${mdState.matchSlug}/${tab}?${params}`); } catch (e) {}
  {
    const hn = b.match.home_team.team_name, an = b.match.away_team.team_name;
    const ttl = kind === 'finished' ? `${hn} ${b.match.homeScore ?? 0} - ${b.match.awayScore ?? 0} ${an}` : kind === 'live' ? `${hn} ${b.fx.goals_home_team ?? 0} - ${b.fx.goals_away_team ?? 0} ${an}` : `${hn} vs ${an}`;
    document.title = `${ttl} | ${MD_TAB_LABELS[tab] || 'Chi tiết'} - VnExpress Thể Thao`;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => window.dispatchEvent(new Event('scroll')), 50);
  mdDemoSync();
}

function mdDemoSync() {
  const root = document.getElementById('md-demo-sw');
  if (!root) return;
  const cur = mdState.kind;
  const real = mdState.real?.kind;
  root.dataset.kind = cur;
  root.querySelectorAll('.vne-demo-opt').forEach(b => {
    b.classList.toggle('is-active', b.dataset.kind === cur);
    b.setAttribute('aria-checked', b.dataset.kind === cur ? 'true' : 'false');
    const tag = b.querySelector('.vne-demo-real');
    if (tag) tag.hidden = !((!mdState.demoOn && b.dataset.kind === real) || (mdState.demoOn && b.dataset.kind === real && real !== null));
  });
  const o = MD_DEMO_OPTS.find(x => x.kind === cur);
  const lab = root.querySelector('.vne-demo-cur');
  if (lab && o) lab.textContent = o.label;
}

function mdDemoInit() {
  if (!mdState.demoEnabled || document.getElementById('md-demo-sw')) return;
  const root = mdTpl('tpl-md-demo');
  root.id = 'md-demo-sw';
  root.querySelector('.vne-demo-menu').append(...MD_DEMO_OPTS.map(o => {
    const b = mdTpl('tpl-md-demo-opt');
    b.dataset.kind = o.kind;
    b.querySelector('.vne-demo-dot').classList.add(o.kind);
    mdSlot(b, 'label', o.label); mdSlot(b, 'hint', o.hint);
    return b;
  }));
  document.body.appendChild(root);
  const btn = root.querySelector('.vne-demo-btn');
  const setOpen = o => { root.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(!root.classList.contains('is-open')); });
  root.querySelectorAll('.vne-demo-opt').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); mdDemoSet(b.dataset.kind); }));
  document.addEventListener('pointerdown', e => { if (!root.contains(e.target)) setOpen(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  mdDemoSync();
}
(function () {
  // chờ trạng thái thật được áp xong rồi mới hiện nút
  const t = setInterval(() => { if (mdState.real) { clearInterval(t); mdDemoInit(); } }, 200);
  setTimeout(() => clearInterval(t), 15000);
})();


// ---- Tab Tin tức: toàn bộ tin liên quan tới trận (2 đội / giải), không có thì hiện tin bóng đá chung ----
async function renderNewsTab(match, league) {
  const box = document.getElementById('md-news-tab-list');
  if (!box || !match) return;
  const info = document.getElementById('md-info-news-list');
  box.setAttribute('aria-busy', 'true');
  info?.setAttribute('aria-busy', 'true');
  // Listing nằm NGOÀI card Overview (card bo tròn chỉ gồm header + tab)
  const pane = document.getElementById('md-pane-tin-tuc');
  const card = document.querySelector('.vne-match-detail-card');
  if (pane && card && pane.parentElement !== card.parentElement) card.after(pane);
  const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const keys = [match.home_team.team_name, match.home_team.team_name_full, match.away_team.team_name, match.away_team.team_name_full, league && (league.name || league.league_name)]
    .filter(Boolean).map(norm).filter((v, i, a) => v.length > 2 && a.indexOf(v) === i);
  try {
    const data = await fetch('/api/news?page=1&limit=100').then(r => r.json());
    const all = data.items || [];
    let items = all.filter(n => { const t = norm(n.title + ' ' + (n.description || '')); return keys.some(k => t.includes(k)); });
    const general = !items.length;
    if (general) items = all;
    const sub = document.getElementById('md-news-tab-sub');
    if (sub) sub.textContent = general ? 'Chưa có tin riêng về trận này — hiển thị tin bóng đá mới nhất' : `${items.length} tin liên quan đến ${match.home_team.team_name} và ${match.away_team.team_name}`;
    mdState.newsItems = items;
    mdRenderNewsPage(1);
    info?.replaceChildren(...items.map(mdNewsCardEl));
  } catch (e) {
    mdState.newsItems = [];
    mdRenderNewsPage(1);
    info?.replaceChildren();
  } finally {
    box.setAttribute('aria-busy', 'false');
    info?.setAttribute('aria-busy', 'false');
  }
}

function mdNewsPageButton(page, label, icon) {
  const button = mdTpl('tpl-md-news-page');
  button.setAttribute('data-arg', page);
  button.setAttribute('aria-label', label);
  if (icon) button.setAttribute('icon', icon);
  else button.textContent = page;
  if (!icon && page === mdState.newsPage) {
    button.setAttribute('variant', 'accent');
    button.setAttribute('aria-current', 'page');
  }
  return button;
}

function mdRenderNewsPage(page) {
  const box = document.getElementById('md-news-tab-list');
  const pager = document.getElementById('md-news-pagination');
  const totalPages = Math.ceil(mdState.newsItems.length / MD_NEWS_PAGE_SIZE);
  if (!Number.isInteger(page) || page < 1 || page > Math.max(1, totalPages)) return;
  mdState.newsPage = page;
  const start = (page - 1) * MD_NEWS_PAGE_SIZE;
  box.replaceChildren(...mdState.newsItems.slice(start, start + MD_NEWS_PAGE_SIZE).map(mdNewsCardEl));
  mdRenderNewsSummary();

  pager.hidden = totalPages <= 1;
  if (pager.hidden) {
    pager.replaceChildren();
    return;
  }
  const buttons = Array.from({ length: totalPages }, (_, index) => mdNewsPageButton(index + 1, `Trang ${index + 1}`));
  if (page > 1) buttons.unshift(mdNewsPageButton(page - 1, 'Trang trước', 'Chevron__Left__Regular'));
  if (page < totalPages) buttons.push(mdNewsPageButton(page + 1, 'Trang sau', 'Chevron__Right__Regular'));
  pager.replaceChildren(...buttons);
}

function mdChangeNewsPage(page) {
  if (page === mdState.newsPage) return;
  mdRenderNewsPage(page);
  if (page !== mdState.newsPage) return;
  const box = document.getElementById('md-news-tab-list');
  box.firstElementChild?.focus({ preventScroll: true });
  box.scrollIntoView();
}

// ---- Tab Tin tức (trận đang diễn ra / đã kết thúc): sau tin thứ 3 chèn tóm tắt Diễn biến / Bảng xếp hạng / Đội hình / Trận sắp tới + nút xem chi tiết ----
// Bật/tắt từng khối tóm tắt (tạm ẩn Diễn biến chính; đặt true để hiện lại)
const MD_SUM_SHOW = { events: false, form: true, stats: true };

function mdHasRecentForm(data) {
  return ['home', 'away'].some(side => data?.recentForm?.[side]?.length);
}

function mdHasLineups(data) {
  return ['home', 'away'].some(side => {
    const lineup = data?.lineups?.[side];
    return lineup && (lineup.formation || lineup.starters?.length || lineup.subs?.length);
  });
}

function mdToggleSumForm(btn) {
  const wrap = btn.closest('.vne-md-sum-form-team');
  const list = wrap && wrap.querySelector('.vne-md-sum-form-list');
  if (!list) return;
  const open = list.hidden;
  list.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  wrap.classList.toggle('is-open', open);
}

function mdRenderNewsSummary() {
  const box = document.getElementById('md-news-tab-list');
  if (!box || mdState.newsPage !== 1) return;
  box.querySelectorAll('.vne-md-sum-stack').forEach(n => n.remove());
  const d = mdState.data, m = d && d.match;
  if (!m || !['finished', 'live', 'upcoming', 'off'].includes(mdState.kind)) return; // đang diễn ra / đã kết thúc: bộ đầy đủ; chưa diễn ra: Kết quả gần đây, Đội hình, Bảng xếp hạng
  const preMatch = mdState.kind === 'upcoming' || mdState.kind === 'off';
  const cards = box.querySelectorAll(':scope > .vne-news-card');
  if (!cards.length) return; // chờ danh sách tin tải xong
  const H = m.home_team, A = m.away_team, base = `/tran-dau/${mdState.matchSlug}`;
  const logo = (t, cls = '') => {
    const img = mdTpl('tpl-md-sum-logo');
    img.src = t.logo == null ? '' : t.logo;
    if (cls) img.classList.add(cls);
    return img;
  };
  const section = (title, body, tab, label) => {
    if (!body.length) return null;
    const card = mdTpl('tpl-md-sum-card');
    mdSlot(card, 'title', title);
    if (tab === 'ket-qua-gan-day') {
      card.classList.add('vne-md-sum-card--form');
      const subtitle = body.find(node => node.classList.contains('vne-md-sum-sub'));
      if (subtitle) card.querySelector('.vne-md-sum-title').append(subtitle);
      body = body.filter(node => node !== subtitle);
    }
    const btn = card.querySelector('vds-button-touch');
    btn.setAttribute('href', `${base}/${mdStatsTabFor(tab)}`); btn.setAttribute('data-arg', tab);
    btn.setAttribute('aria-label', label); btn.setAttribute('title', label);
    {
      const more = mdTpl('tpl-md-sum-form-more');
      more.setAttribute('href', `${base}/${mdStatsTabFor(tab)}`);
      more.setAttribute('data-arg', tab);
      card.querySelector('.vne-md-sum-act').append(more);
    }
    card.querySelector('.vne-md-sum-act').before(...body);
    return card;
  };

  // 1. Diễn biến: bàn thắng + thẻ đỏ, có nhãn loại sự kiện và tỉ số sau mỗi bàn
  const allEv = [...(mdState.curEvents || d.events || [])].filter(e => /goal/.test(e.type || '') || e.type === 'red_card')
    .sort((a, b) => (parseFloat(a.minute) || 0) - (parseFloat(b.minute) || 0));
  let sh = 0, sa = 0;
  const evRows = allEv.map(e => {
    const isGoal = /goal/.test(e.type || ''), own = /own/.test(e.type || ''), pen = /pen/.test(e.type || '');
    const row = mdTpl('tpl-md-sum-ev');
    const scoreEl = mdSlot(row, 'score', '');
    if (isGoal) {
      const forHome = (e.side === 'home') !== own;
      if (forHome) sh++; else sa++;
      scoreEl.textContent = `${sh} – ${sa}`;
    } else scoreEl.remove();
    const team = e.side === 'home' ? H : A;
    const [iconName, iconLabel, iconCls] = MD_TL_ICON[e.type === 'red_card' ? 'red_card' : 'goal'];
    const icon = row.querySelector('vds-icon');
    icon.setAttribute('name', iconName); icon.setAttribute('aria-label', iconLabel);
    if (iconCls) icon.className = iconCls;
    mdSlot(row, 'min', `${e.minute}'`);
    mdSlot(row, 'name', e.player || '');
    mdSlot(row, 'label', e.type === 'red_card' ? 'Thẻ đỏ' : own ? 'Phản lưới nhà' : pen ? 'Bàn thắng (phạt đền)' : 'Bàn thắng');
    mdSlot(row, 'teamname', team.team_name);
    row.querySelector('.vne-md-sum-ev-team').prepend(logo(team));
    return row;
  });
  let evBody = [];
  if (evRows.length) { const box = mdTpl('tpl-md-sum-events'); box.append(...evRows.slice(0, 8)); evBody = [box]; }

  // 0. Thống kê chính: 4 chỉ số dùng cùng mẫu hàng với tab Thống kê
  const allStats = d.stats || [];
  const wanted = ['Tỉ lệ kiểm soát bóng', 'Dứt điểm hướng mục tiêu', 'Số lần dứt điểm', 'Số đường chuyền'];
  let pick = wanted.map(l => allStats.find(r => r.label === l)).filter(Boolean);
  if (pick.length < 4) pick = allStats.slice(0, 4);
  let statBody = [];
  if (pick.length) {
    const box = mdTpl('tpl-md-sum-stats');
    const [homeTeam, awayTeam] = box.querySelectorAll('.vne-md-sum-team');
    mdSlot(box, 'home', H.team_name); mdSlot(box, 'away', A.team_name);
    homeTeam.prepend(logo(H, 'big')); awayTeam.append(logo(A, 'big'));
    mdTeamSideLink(homeTeam, H); mdTeamSideLink(awayTeam, A);
    box.append(...pick.map(mdStatRowEl));
    statBody = [box];
  }

  // 1b. Kết quả gần đây (kiểu Google): 5 biểu tượng thắng/hòa/bại mỗi đội
  const rf = d.recentForm || {};
  const word = { win: 'Thắng', draw: 'Hòa', loss: 'Thua' };
  const letter = { win: 'T', draw: 'H', loss: 'B' };
  const formTeam = (team, list) => {
    const items = (list || []).slice(0, 5);
    if (!items.length) return null;
    const res = items.map(it => ({ it, r: mdFormResult(it, team) })).reverse(); // cũ → mới, trận mới nhất nằm bên phải
    const el = mdTpl('tpl-md-sum-form-team');
    el.querySelector('.vne-md-sum-form-head').setAttribute('aria-label', `Phong độ 5 trận gần nhất của ${team.team_name}`);
    el.querySelector('.vne-md-sum-team').prepend(logo(team));
    bindTeamNameElement(el.querySelector('[data-slot="name"]'), team);
    const known = res.filter(({ r }) => r);
    mdSlot(el, 'count', known.length ? `${known.filter(({ r }) => r === 'win').length}/${known.length} thắng` : 'Chưa có kết quả');
    el.querySelector('.vne-md-sum-form-icons').replaceChildren(...res.map(({ it, r }) => {
      if (!r) return null;
      const span = mdFormBadgeEl(r, letter[r], `${word[r]} ${it.score || ''}`);
      span.setAttribute('aria-label', span.title);
      return span;
    }).filter(Boolean));
    return el;
  };
  const formTeams = [formTeam(H, rf.home), formTeam(A, rf.away)].filter(Boolean);
  let formBody = [];
  if (formTeams.length) { const grid = mdTpl('tpl-md-sum-form-grid'); grid.append(...formTeams); formBody = [mdTpl('tpl-md-sum-sub'), grid]; }

  // 2. Bảng xếp hạng: top 5 và đội của trận trong từng bảng liên quan
  const stBody = mdMatchStandingsTables(d, 5);

  // 3. Trận sắp tới của mỗi đội (1 trận) — dùng chung mẫu dòng trận của trang Lịch thi đấu (desktop và mobile)
  const next = mdState.relNext || {};
  const nextList = [next.home, next.away].filter(Boolean).filter((m, i, a) => a.findIndex(x => x.fixture_id === m.fixture_id) === i);
  let nxBody = [];
  if (nextList.length) { const g = mdTpl('tpl-md-sum-rows'); g.firstElementChild.replaceChildren(...nextList.map(mdUpcomingMatchEl)); nxBody = [g]; }

  // Đội hình (chỉ khi có dữ liệu): sơ đồ chiến thuật 2 đội
  const lu = d.lineups || {};
  const hasLineup = !!((lu.home && (lu.home.formation || (lu.home.starters || []).length)) || (lu.away && (lu.away.formation || (lu.away.starters || []).length)));
  const luBox = mdTpl('tpl-md-sum-lineups');
  luBox.append(...[[H, lu.home], [A, lu.away]].map(([t, l]) => {
    const el = mdTpl('tpl-md-sum-lu');
    bindTeamNameElement(el.querySelector('[data-slot="name"]'), t);
    mdSlot(el, 'form', (l && l.formation) || '—');
    el.prepend(logo(t));
    return el;
  }));

  const sections = preMatch ? [
    MD_SUM_SHOW.form && section('Phong độ', formBody, 'ket-qua-gan-day', 'Xem phong độ chi tiết'),
    hasLineup && section('Đội hình dự kiến', [luBox], 'doi-hinh-ra-san', 'Xem đội hình dự kiến'),
    mdState.hasStandings && section('Bảng xếp hạng', stBody, 'bang-xep-hang', 'Xem bảng xếp hạng')
  ] : [
    MD_SUM_SHOW.stats && section('Thống kê trận đấu', statBody, 'thong-ke', 'Xem thống kê đầy đủ'),
    MD_SUM_SHOW.form && section('Phong độ', formBody, 'ket-qua-gan-day', 'Xem phong độ chi tiết'),
    MD_SUM_SHOW.events && section('Diễn biến chính', evBody, 'dien-bien', 'Xem chi tiết diễn biến'),
    mdState.hasStandings && section('Bảng xếp hạng', stBody, 'bang-xep-hang', 'Xem bảng xếp hạng'),
    section('Trận sắp tới', nxBody, 'tran-lien-quan', 'Xem các trận sắp tới')
  ];
  const visibleSections = sections.filter(Boolean);
  if (!visibleSections.length) return;
  const stack = mdTpl('tpl-md-sum-stack');
  stack.append(...visibleSections);
  cards[Math.min(2, cards.length - 1)].after(stack);
}

function mdStatsTabFor(tab) {
  return ['live', 'finished'].includes(mdState.kind) && ['doi-hinh-ra-san', 'ket-qua-gan-day', 'tran-lien-quan'].includes(tab) ? 'thong-ke' : tab;
}

function mdMatchStandingsTables(data, topCount = 0) {
  const homeId = data.match?.home_team?.team_id;
  const awayId = data.match?.away_team?.team_id;
  const isHome = row => row.isHome || (homeId != null && String(row.team_id) === String(homeId));
  const isAway = row => row.isAway || (awayId != null && String(row.team_id) === String(awayId));
  const isMatchTeam = row => isHome(row) || isAway(row);
  const groups = data.standingsTables || [];
  if (!topCount) {
    const rows = groups.flatMap(group => group.rows || []).filter(isMatchTeam);
    return rows.length ? [mdRenderMatchStandingsTable(rows, isMatchTeam)] : [];
  }

  const relevant = groups.filter(group => group.rows?.some(isMatchTeam));
  const common = relevant.find(group => group.rows.some(isHome) && group.rows.some(isAway));
  const selected = common ? [common] : relevant;
  return selected.map(group => {
    const rows = [...group.rows.slice(0, topCount), ...group.rows.filter(isMatchTeam)]
      .sort((first, second) => first.rank - second.rank);
    return mdRenderMatchStandingsTable(rows, isMatchTeam, true, selected.length > 1 ? group.title : '');
  });
}

function mdRenderMatchStandingsTable(sourceRows, isMatchTeam, highlight = false, title = '') {
  const rows = sourceRows.filter((row, index, all) => all.findIndex(other =>
    row.team_id != null ? String(other.team_id) === String(row.team_id) : other.team_name === row.team_name) === index);
  const table = mdTpl('tpl-md-sum-table');
  const caption = mdSlot(table, 'caption', title);
  caption.hidden = !title;
  table.querySelector('table').setAttribute('aria-label', title || (highlight ? 'Bảng xếp hạng tóm tắt' : 'Bảng xếp hạng hai đội trong trận đấu'));
  table.querySelector('tbody').replaceChildren(...rows.map(row => {
    const tr = mdTpl('tpl-md-sum-st-row');
    if (highlight && isMatchTeam(row)) tr.classList.add('vne-md-inline-row-highlight');
    ['rank', 'played', 'win', 'draw', 'lose', 'gf', 'ga', 'gd', 'points'].forEach(key => mdSlot(tr, key, row[key]));
    const logo = mdTpl('tpl-md-sum-logo');
    logo.src = row.logo || '';
    tr.querySelector('.vne-md-sum-team').prepend(logo);
    bindTeamNameElement(tr.querySelector('[data-slot="name"]'), row);
    tr.querySelector('.vne-md-form-group').replaceChildren(...String(row.forme || '').split('').slice(-5).map(result => {
      if (result === 'W' || result === 'T') return mdFormBadgeEl('win', 'T');
      if (result === 'D' || result === 'H') return mdFormBadgeEl('draw', 'H');
      return mdFormBadgeEl('loss', 'B');
    }));
    return tr;
  }));
  return table;
}

function mdLimitRelatedMatches(limited) {
  ['home', 'away'].forEach(side => {
    const col = document.getElementById(`md-rel-${side}-col`);
    if (!col) return;
    col.querySelectorAll('.md-related-match-item').forEach((row, index) => {
      row.hidden = limited && index > 0;
    });
    const prefix = col.closest('.md-related-team')?.querySelector('.vne-md-pre');
    if (prefix) prefix.textContent = limited ? 'Trận tiếp theo của ' : '3 trận sắp tới của ';
  });
}

function mdStatsLayout(on) {
  const pane = document.getElementById('md-pane-thong-ke');
  if (!pane) return;
  const enabled = on && ['live', 'finished'].includes(mdState.kind);
  const data = mdState.data || {};
  const useFullStandings = mdIsLaLiga(data.league);
  let layout = mdState.statsLayout;
  if (!enabled) {
    if (!layout?.active) return;
    mdLimitRelatedMatches(false);
    layout.sources.forEach(({ node, anchor }) => anchor.replaceWith(node));
    layout.sections.forEach(section => section.remove());
    layout.active = false;
    return;
  }
  if (!layout) {
    const specs = [
      ['stats', 'Thống kê', pane.querySelector('.vne-md-stats-box')],
      ['next', 'Trận tiếp theo của hai đội', document.getElementById('md-pane-tran-lien-quan')],
      ['standings', 'Bảng xếp hạng', useFullStandings ? document.getElementById('md-pane-bang-xep-hang') : null],
      ['lineups', 'Đội hình', document.getElementById('md-pane-doi-hinh-ra-san')],
      ['form', 'Phong độ', document.getElementById('md-pane-ket-qua-gan-day')]
    ];
    layout = { active: false, sources: [], sections: [] };
    specs.forEach(([key, title, node]) => {
      const section = mdTpl('tpl-md-stats-section');
      section.id = `md-stats-section-${key}`;
      section.dataset.section = key;
      const heading = mdSlot(section, 'title', title);
      heading.id = `${section.id}-title`;
      section.setAttribute('aria-labelledby', heading.id);
      if (node) layout.sources.push({ node, anchor: document.createComment(key), section });
      layout.sections.push(section);
    });
    mdState.statsLayout = layout;
  }
  if (!layout.active) {
    layout.sources.forEach(({ node, anchor, section }) => {
      node.before(anchor);
      section.querySelector('.md-stats-section-body').append(node);
    });
    pane.append(...layout.sections);
    layout.active = true;
  }
  const table = useFullStandings ? null : mdMatchStandingsTables(data)[0];
  mdLimitRelatedMatches(true);
  layout.sections.forEach(section => {
    const key = section.dataset.section;
    if (key === 'stats') section.hidden = !data.stats?.length;
    if (key === 'next') section.hidden = !!mdState.relEmpty;
    if (key === 'standings') {
      if (useFullStandings) {
        section.hidden = !mdState.hasStandings;
        return;
      }
      section.hidden = !table;
      const body = section.querySelector('.md-stats-section-body');
      const heading = section.querySelector('.md-stats-section-heading');
      heading.querySelector('.md-stats-heading-action')?.remove();
      body.replaceChildren(...(table ? [table] : []));
      if (table && (mdState.hasStandings || data.league?.slug)) {
        const action = mdTpl('tpl-md-stats-standings-action');
        const headingButton = mdTpl('tpl-md-stats-heading-action');
        const href = mdState.hasStandings
          ? `/tran-dau/${mdState.matchSlug}/bang-xep-hang`
          : `/giai-dau/${data.league.slug}/bang-xep-hang`;
        [action.querySelector('vds-button'), headingButton].forEach(button => {
          button.setAttribute('href', href);
          if (!mdState.hasStandings) button.removeAttribute('data-action');
        });
        heading.append(headingButton);
        body.append(action);
      }
    }
    if (key === 'lineups') section.hidden = !mdHasLineups(data);
    if (key === 'form') section.hidden = !mdHasRecentForm(data);
  });
}


// ---- Tường thuật + Tổng thuật (nội dung dựng từ diễn biến trận) ----
function mdRenderCmRecap(match, kind, fx) {
  const cm = document.getElementById('md-commentary');
  const rc = document.getElementById('md-recap');
  if (!cm || !rc || !match) return;
  const H = match.home_team.team_name, A = match.away_team.team_name;
  const evs = (mdState.curEvents || []).filter(e => e.type !== 'whistle' && e.type !== 'penalty_shootout').slice().sort((a, b) => a.minute - b.minute);
  const tn = e => e.side === 'home' ? H : A;
  const elapsed = kind === 'live' ? ((fx && fx.elapsed) || 67) : 90;
  const finalH = kind === 'live' ? ((fx && fx.goals_home_team) ?? match.homeScore ?? 0) : (match.homeScore ?? 0);
  const finalA = kind === 'live' ? ((fx && fx.goals_away_team) ?? match.awayScore ?? 0) : (match.awayScore ?? 0);

  // Tường thuật: mới → cũ
  let sh = 0, sa = 0;
  const lines = [{ m: 0, t: `Trận đấu giữa ${H} và ${A} bắt đầu.`, k: 'whistle' }];
  evs.forEach(e => {
    if (e.type === 'goal') {
      e.side === 'home' ? sh++ : sa++;
      lines.push({ m: e.minute, k: 'goal', t: `Vào! ${e.player} ghi bàn cho ${tn(e)}, tỷ số là ${sh} - ${sa}.` });
    } else if (e.type === 'yellow_card') lines.push({ m: e.minute, k: 'yellow', t: `Thẻ vàng cho ${e.player} (${tn(e)}) sau pha vào bóng muộn.` });
    else if (e.type === 'red_card') lines.push({ m: e.minute, k: 'red', t: `Thẻ đỏ! ${e.player} (${tn(e)}) bị đuổi khỏi sân.` });
    else if (e.type === 'sub') lines.push({ m: e.minute, k: 'sub', t: `${tn(e)} thay người: ${e.playerIn || 'cầu thủ dự bị'} vào sân.` });
  });
  if (elapsed > 45) lines.push({ m: 45, k: 'whistle', t: 'Hết hiệp 1. Hai đội về phòng thay đồ nghỉ giải lao.' });
  if (kind === 'finished') lines.push({ m: 90, k: 'whistle', t: `Hết giờ. ${finalH === finalA ? 'Hai đội chia điểm' : (finalH > finalA ? H : A) + ' giành chiến thắng'} với tỷ số ${finalH} - ${finalA}.` });
  lines.sort((a, b) => a.m - b.m || (a.k === 'whistle' ? -1 : 0));
  const liveBlog = window.MD_LIVE_BLOG;
  if (liveBlog) {
    cm.replaceChildren(mdLiveBlocks(liveBlog, false));
  } else cm.replaceChildren(...lines.slice().reverse().map(l => {
    const row = mdTpl('tpl-md-cm-row');
    row.classList.add(`is-${l.k}`);
    mdSlot(row, 'min', l.m ? l.m + "'" : '0\'');
    mdSlot(row, 'text', l.t);
    return row;
  }));
  if (kind === 'live') {
    const live = mdTpl('tpl-md-cm-live');
    live.append(`Đang cập nhật trực tiếp · phút ${elapsed}'`);
    cm.prepend(live);
  }
  const cmTitle = mdTpl('tpl-md-cm-title');
  cmTitle.textContent = `${H} ${finalH} - ${finalA} ${A}: Tường thuật ${kind === 'live' ? 'trực tiếp' : 'trận đấu'}`;
  cm.prepend(cmTitle);
  if (liveBlog) {
    const sortBar = mdTpl('tpl-md-live-sort');
    cmTitle.after(sortBar);
  }

  // Tổng thuật
  const goals = evs.filter(e => e.type === 'goal');
  const g1 = goals.filter(e => e.minute <= 45), g2 = goals.filter(e => e.minute > 45);
  const cards = evs.filter(e => e.type === 'yellow_card' || e.type === 'red_card');
  const list = a => a.map(e => `${e.player} (${e.minute}')`).join(', ');
  const lead = kind === 'finished'
    ? (finalH === finalA ? `${H} và ${A} chia điểm với tỷ số ${finalH} - ${finalA} trong trận đấu thuộc ${match.headerDateText ? 'khuôn khổ vòng đấu' : 'giải'} này.` : `${finalH > finalA ? H : A} đánh bại ${finalH > finalA ? A : H} với tỷ số ${Math.max(finalH, finalA)} - ${Math.min(finalH, finalA)} trong trận đấu vừa diễn ra.`)
    : `Sau ${elapsed} phút, ${H} đang ${finalH === finalA ? 'hòa' : (finalH > finalA ? 'dẫn' : 'bị dẫn bởi')} ${A} với tỷ số ${finalH} - ${finalA}.`;
  const paras = [lead];
  paras.push(g1.length ? `Hiệp một chứng kiến ${g1.length} bàn thắng: ${list(g1)}.` : 'Hiệp một diễn ra cân bằng, chưa có bàn thắng nào được ghi.');
  if (elapsed > 45) paras.push(g2.length ? `Sang hiệp hai, ${g2.length} bàn thắng nữa được ghi: ${list(g2)}.` : 'Hiệp hai tiếp tục căng thẳng nhưng chưa có thêm bàn thắng.');
  if (cards.length) paras.push(`Trọng tài rút ${cards.length} thẻ trong trận: ${cards.map(e => `${e.player} (${tn(e)}, ${e.minute}')`).join(', ')}.`);
  paras.push(kind === 'finished' ? 'Kết quả này giúp hai đội cập nhật vị trí trên bảng xếp hạng. Xem thêm diễn biến và thống kê chi tiết ở các tab bên cạnh.' : 'Tổng thuật sẽ được hoàn thiện khi trận đấu kết thúc. Theo dõi diễn biến từng phút ở tab Tường thuật.');
  const recapTitle = mdTpl('tpl-md-recap-title');
  recapTitle.textContent = `${H} ${finalH} - ${finalA} ${A}: ${kind === 'finished' ? 'Tổng thuật trận đấu' : 'Tổng thuật tạm thời'}`;
  const art = window.MD_RECAP_ARTICLE;
  const recapNodes = [];
  if (art) {
    recapTitle.textContent = art.title;
    const lead = document.createElement('p');
    lead.className = 'vne-md-recap-text vne-md-recap-lead vds-text-article-paragraph-standard-bold-lg';
    lead.textContent = `${art.location} - ${art.lead}`;
    recapNodes.push(lead);
    let first = true;
    art.blocks.forEach(b => {
      if (b.type === 'img') {
        const fig = mdTpl('tpl-md-recap-figure');
        const img = fig.querySelector('[data-slot="img"]');
        img.setAttribute('src', b.src);
        img.setAttribute('alt', b.caption);
        if (!first) fig.querySelector('[data-slot="share"]')?.remove();
        first = false;
        mdSlot(fig, 'caption', b.caption);
        recapNodes.push(fig);
      } else {
        const p = document.createElement('p');
        p.className = 'vne-md-recap-text vds-text-article-paragraph-standard-regular-lg';
        p.textContent = b.text;
        recapNodes.push(p);
      }
    });
  }
  recapNodes.splice(Math.min(10, recapNodes.length), 0, mdTpl('tpl-md-recap-ad'));
  const byline = mdTpl('tpl-md-recap-byline');
  mdSlot(byline, 'author', art ? art.author : 'VnExpress tổng hợp');
  recapNodes.push(byline);
  rc.replaceChildren(recapTitle, ...recapNodes);
}


// Đảm bảo có đủ bàn thắng khớp tỷ số (dữ liệu mock thiếu) → hiện dưới tỷ số + trong Diễn biến
function mdEnrichGoals(data, kind, fx) {
  const m = data.match;
  const H = kind === 'live' ? ((fx && fx.goals_home_team) ?? 0) : (m.homeScore || 0);
  const A = kind === 'live' ? ((fx && fx.goals_away_team) ?? 0) : (m.awayScore || 0);
  const elapsed = kind === 'live' ? ((fx && fx.elapsed) || 67) : 90;
  let ev = (data.events || []).slice();
  const have = side => ev.filter(e => e.type === 'goal' && e.side === side).length;
  const names = side => ((data.lineups && data.lineups[side] && data.lineups[side].starters) || []).filter(p => p.line >= 2).map(p => p.name);
  const seed = Number(m.fixture_id) || 7;
  const slots = [9, 18, 27, 36, 44, 52, 61, 70, 79, 87];
  let added = false;
  ['home', 'away'].forEach((side, si) => {
    const need = Math.min(8, (side === 'home' ? H : A) - have(side));
    const nm = names(side);
    for (let i = 0; i < need; i++) {
      const base = slots[(seed + i * 3 + si * 2) % slots.length];
      let minute = Math.min(base, Math.max(3, elapsed - 2 - i));
      while (ev.some(e => e.minute === minute && e.type === 'goal')) minute = Math.max(2, minute - 1);
      const team = side === 'home' ? m.home_team.team_name : m.away_team.team_name;
      ev.push({ minute, side, type: 'goal', player: nm.length ? nm[(seed + i * 2 + si) % nm.length] : `Cầu thủ ${team}` });
      added = true;
    }
  });
  if (added) {
    ev.sort((a, b) => a.minute - b.minute);
    data.events = ev;
    mdState.curEvents = ev;
    const box = document.getElementById('md-timeline-container');
    if (box) {
      document.getElementById('md-tl-more')?.remove();
      box.classList.remove('md-tl-open', 'md-tl-fade'); box.style.maxHeight = '';
      renderTimelineTab(m, ev);
    }
  }
  // Danh sách ghi bàn dưới tỷ số
  const goals = ev.filter(e => e.type === 'goal');
  const fill = (id, side) => {
    const el = document.getElementById(id); if (!el) return;
    el.replaceChildren(...goals.filter(g => g.side === side).map(g => mdScorerEl(side, { player: g.player, minute: g.minute + "'" })));
  };
  fill('md-home-scorers', 'home'); fill('md-away-scorers', 'away');
  if (kind === 'finished') {
    const g1 = goals.filter(g => g.minute <= 45);
    const h1 = g1.filter(g => g.side === 'home').length;
    const ht = document.getElementById('md-halftime-text');
    if (ht && (m.halftimeText === undefined || /0 - 0/.test(m.halftimeText))) ht.textContent = `Hiệp một: ${h1} - ${g1.length - h1}`;
  }
}


/* Tổng thuật: Lưu + Chia sẻ (Facebook, X, email, sao chép liên kết) */
function mdRecapShareData() {
  return { url: location.href.split('#')[0], title: document.title.replace(/\s*-\s*VnExpress.*$/, '') };
}
function mdRecapShare(kind) {
  const d = mdRecapShareData(), u = encodeURIComponent(d.url), t = encodeURIComponent(d.title);
  if (kind === 'copy') {
    const done = () => {
      const b = document.querySelector('#md-recap [data-arg="copy"]');
      if (!b) return;
      b.setAttribute('aria-label', 'Đã sao chép liên kết');
      setTimeout(() => b.setAttribute('aria-label', 'Sao chép liên kết'), 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(d.url).then(done, () => {});
    else {
      const ta = document.createElement('textarea'); ta.value = d.url; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (_) { /* bỏ qua */ }
      ta.remove();
    }
    return;
  }
  if (kind === 'mail') { location.href = `mailto:?subject=${t}&body=${u}`; return; }
  if (kind === 'linkedin') { window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${u}`, '_blank', 'noopener,noreferrer,width=600,height=500'); return; }
  const href = kind === 'facebook' ? `https://www.facebook.com/sharer/sharer.php?u=${u}`
    : `https://twitter.com/intent/tweet?url=${u}&text=${t}`;
  window.open(href, '_blank', 'noopener,noreferrer,width=600,height=500');
}
function mdRecapSave(btn) {
  const on = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(on));
  btn.toggleAttribute('selected', on);
  const key = 'md-recap-saved:' + location.pathname;
  try { on ? localStorage.setItem(key, '1') : localStorage.removeItem(key); } catch (_) { /* bỏ qua */ }
}


/* Tường thuật: các khối diễn biến (ảnh, video) theo bài VnExpress */
function mdRemoveBrokenRecapMedia(img) {
  const block = img.closest('.vne-md-live-body');
  img.closest('figure')?.remove();
  if (block && !block.childElementCount) block.closest('.vne-md-live-block')?.remove();
}

function mdLiveBlocks(blog, oldestFirst) {
  const wrap = document.createElement('div');
  wrap.className = 'vne-md-live-list';
  wrap.id = 'md-live-list';
  (oldestFirst ? blog.slice().reverse() : blog).forEach(b => {
    const el = mdTpl('tpl-md-live-block');
    const head = el.querySelector('.vne-md-live-head');
    mdSlot(el, 'time', b.time);
    mdSlot(el, 'title', b.title);
    if (!b.time && !b.title) head.remove();
    else {
      if (!b.time) el.querySelector('[data-slot="time"]').remove();
      if (!b.title) el.querySelector('[data-slot="title"]').remove();
    }
    const body = el.querySelector('[data-slot="body"]');
    b.blocks.forEach(x => {
      if (x.type === 'p') {
        const p = document.createElement('p');
        p.className = 'vne-md-recap-text vds-text-article-paragraph-standard-regular-lg';
        p.textContent = x.text;
        body.append(p);
      } else {
        const fig = mdTpl(x.type === 'video' ? 'tpl-md-live-video' : 'tpl-md-recap-figure');
        const img = fig.querySelector('[data-slot="img"]');
        img.setAttribute('src', x.src);
        img.setAttribute('alt', x.caption || '');
        fig.querySelector('[data-slot="share"]')?.remove();
        if (x.caption) mdSlot(fig, 'caption', x.caption); else fig.querySelector('figcaption')?.remove();
        body.append(fig);
      }
    });
    wrap.append(el);
  });
  return wrap;
}
function mdLiveSort(order) {
  const list = document.getElementById('md-live-list');
  if (!list || !window.MD_LIVE_BLOG) return;
  list.replaceWith(mdLiveBlocks(window.MD_LIVE_BLOG, order === 'old'));
  document.querySelectorAll('#md-commentary .vne-md-live-sort [role="radio"]').forEach(c => {
    const on = c.getAttribute('data-arg') === order;
    c.setAttribute('aria-checked', String(on));
    c.setAttribute('tabindex', on ? '0' : '-1');
    c.classList.toggle('vds-selection-item-chip--selected', on);
  });
}


/* Thanh tiêu đề bài khi cuộn ở tab Tường thuật / Tổng thuật + khung ý kiến */
const MD_COMMENTS = [
  { name: 'Độc giả A', text: 'Đội tuyển có thêm nhiều gương mặt trẻ, nhìn lối chơi khá thú vị.', likes: 43, time: '23h trước', replies: 12, hot: 3 },
  { name: 'Độc giả B', text: 'Hy vọng HLV Kim tiếp tục trao cơ hội cho các tân binh ở trận tới.', likes: 34, time: '22h trước', replies: 4, hot: 2 },
  { name: 'Độc giả C', text: 'Hàng công chơi hiệu quả, cần cải thiện thêm khâu dứt điểm.', likes: 28, time: '23h trước', replies: 11, hot: 1 },
];
function mdRenderComments(order) {
  const list = document.getElementById('md-cmt-list');
  if (!list) return;
  const data = MD_COMMENTS.slice().sort((a, b) => order === 'new' ? a.time.localeCompare(b.time) : b.likes - a.likes);
  list.replaceChildren(...data.map(c => {
    const el = mdTpl('tpl-md-cmt-item');
    mdSlot(el, 'avatar', c.name.slice(-1));
    mdSlot(el, 'name', c.name);
    mdSlot(el, 'text', c.text);
    mdSlot(el, 'likes', c.likes);
    mdSlot(el, 'time', c.time);
    mdSlot(el, 'replies', `${c.replies} trả lời`);
    return el;
  }));
}
function mdOpenComments() {
  const box = document.getElementById('md-comments');
  if (!box) return;
  mdRenderComments('hot');
  box.hidden = false;
  document.body.classList.add('is-scroll-locked');
}
function mdCloseComments() {
  const box = document.getElementById('md-comments');
  if (box) box.hidden = true;
  document.body.classList.remove('is-scroll-locked');
}
function mdCommentSort(order) { mdRenderComments(order); }
function mdPrint() { window.print(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') mdCloseComments(); });
document.addEventListener('click', e => { if (e.target && e.target.id === 'md-comments') mdCloseComments(); });(function () {
  const bar = document.getElementById('md-abar');
  if (!bar) return;
  let lastY = window.scrollY, down = true;
  const update = () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 4) { down = y > lastY; lastY = y; }
    const tab = mdState.activeTab;
    const pane = document.getElementById(`md-pane-${tab}`);
    const inRange = (tab === 'tuong-thuat' || tab === 'tong-thuat') && pane && pane.getBoundingClientRect().top < -40;
    // Cuộn xuống: chỉ thanh tiêu đề bài; cuộn lên: menu header mặc định
    const show = !!inRange && down;
    bar.hidden = !show;
    document.body.classList.toggle('md-abar-on', show);
    if (!show) return;
    const t = document.getElementById('md-abar-title');
    if (t && !t.textContent) t.textContent = (window.MD_RECAP_ARTICLE && window.MD_RECAP_ARTICLE.title) || document.title;
    ['tuong-thuat', 'tong-thuat'].forEach(k => {
      const el = document.getElementById(`md-abar-tab-${k}`);
      if (el) { el.setAttribute('aria-selected', String(k === tab)); el.setAttribute('tabindex', k === tab ? '0' : '-1'); }
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  document.addEventListener('click', () => requestAnimationFrame(update));
  update();
})();
