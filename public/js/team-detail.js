
// Helper: Convert VnExpress news link to local app article URL
function getArticleUrl(link) {
  if (!link) return '#';
  try {
    const clean = link.split('?')[0].split('#')[0];
    const match = clean.match(/\/([a-zA-Z0-9_-]+-\d+\.html)$/);
    if (match) {
      return '/' + match[1];
    }
  } catch (e) {}
  return link;
}


// Dựng DOM từ <template> trong team-detail.html (thay cho nối chuỗi HTML)
function tmTpl(id) { return document.getElementById(id).content.firstElementChild.cloneNode(true); }
function tmFrag(id) { return document.getElementById(id).content.cloneNode(true); }
function tmSlot(el, name, text) {
  const s = el.querySelector(`[data-slot="${name}"]`);
  if (s) s.textContent = text == null ? '' : text;
  return s;
}
function tmMsg(cls, text, tag = 'div') {
  const el = document.createElement(tag);
  el.className = cls; el.textContent = text;
  return el;
}
function tmEmptyRow(cls, colspan, text) {
  const tr = tmTpl('tpl-tm-empty-row');
  const td = tr.firstElementChild;
  td.className = cls; td.setAttribute('colspan', colspan); td.textContent = text;
  return tr;
}
// Tên đội bấm được (chuyển sang trang đội): data-action đọc tên + id từ thuộc tính
function tmTeamLink(el, name, id, withTitle) {
  el.textContent = name;
  if (withTitle) el.title = `Xem chi tiết ${name}`;
  el.setAttribute('data-arg', name); el.setAttribute('data-arg2', id || 'null');
  return el;
}

function getMatchBroadcast(match, leagueId) {
  if (match.broadcast) return match.broadcast;
  if (match.channels && match.channels.length) return match.channels[0];
  const id = Number(leagueId || match.league_id || match.league_meta?.id || 0);
  const fid = Number(match.fixture_id || 0);
  const defaultBroadcasts = {
    39: ['K+ SPORT 1', 'K+ SPORT 2', 'TV360', 'ON Football'],
    2: ['TV360', 'FPT Play'],
    3: ['TV360', 'FPT Play'],
    340: ['FPT Play', 'VTV5', 'HTV Thể Thao', 'TV360'],
    140: ['SCTV15', 'VTVcab', 'K+'],
    135: ['ON Football', 'VTVcab'],
    78: ['ON Sports News', 'VTVcab'],
    61: ['ON Sports', 'VTVcab']
  };
  const chs = defaultBroadcasts[id] || ['TV360', 'FPT Play', 'K+ SPORT 1', 'VTVcab'];
  return chs[fid % chs.length];
}

/**
 * League Detail Page Scripts - VnExpress Football
 * Handles SEO slug routing, 4 sub-pages (Tổng quan, Lịch thi đấu, Kết quả, Bảng xếp hạng),
 * match widget slider, clean news pagination without view badges, prediction widget, standings & top scorers.
 */

const state = {
  teamSlug: 'arsenal-42',
  teamId: 42,
  leagueSlug: 'ngoai-hang-anh',
  leagueId: 39,
  activeTab: 'tong-quan', // 'tong-quan' | 'lich-thi-dau' | 'ket-qua' | 'bang-xep-hang' | 'doi-hinh'
  squadPosFilter: 'ALL',
  data: null,
  newsPage: 1,
  newsPerPage: 20,
  fixturesFilterRound: 'all',
  fixturesSearchText: '',
  resultsFilterRound: 'all',
  resultsSearchText: ''
};

// Initialize
function initLeagueDetailApp() {
  parseUrlRoute();
  initHeaderClock();
  loadLeagueDetailData();

  // Tự động làm mới dữ liệu sau mỗi 2 tiếng (đồng bộ chu kỳ 2h của server)
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      loadLeagueDetailData();
    }
  }, 2 * 60 * 60 * 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLeagueDetailApp);
} else {
  initLeagueDetailApp();
}

// Parse SEO Friendly URL Route: /giai-dau/:slug/:tab or /giai-dau/:slug
function parseUrlRoute() {
  const path = window.location.pathname; // e.g. /doi-bong/arsenal-42/lich-thi-dau
  const parts = path.split('/').filter(Boolean);

  if (parts[0] === 'doi-bong' && parts[1]) {
    state.teamSlug = parts[1];
    if (parts[2]) {
      const validTabs = ['tong-quan', 'lich-thi-dau', 'ket-qua', 'bang-xep-hang', 'doi-hinh'];
      if (validTabs.includes(parts[2])) {
        state.activeTab = parts[2];
      }
    } else {
      state.activeTab = 'tong-quan';
    }
  } else {
    const urlParams = new URLSearchParams(window.location.search);
    const qSlug = urlParams.get('slug');
    const qTeamId = parseInt(urlParams.get('team_id'));
    const qTab = urlParams.get('tab');
    if (qSlug) state.teamSlug = qSlug;
    if (qTeamId && !isNaN(qTeamId)) state.teamId = qTeamId;
    if (qTab) state.activeTab = qTab;
  }
}

// Update live header datetime clock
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

// Fetch all league detail data from server
async function loadLeagueDetailData() {
  try {
    const query = state.teamSlug 
      ? `slug=${encodeURIComponent(state.teamSlug)}` 
      : `team_id=${state.teamId}`;
    const res = await fetch(`/api/team-detail?${query}`);
    const data = await res.json();
    state.data = data;
    state.teamSlug = data.team?.slug || state.teamSlug;
    state.teamId = data.team?.id || state.teamId;
    state.leagueSlug = data.league?.slug || state.leagueSlug;
    state.leagueId = data.league?.id || state.leagueId;

    // Render Team Banner
    renderLeagueBanner(data.team, data.league);

    // Render Tab 1: Tổng quan & Tin tức
    renderTopMatchWidget(data.topMatches);
    renderSidebarSchedule();
    renderNewsSection();
    renderPredictionWidget(data.predictionMatches);
    renderMiniTopScorers(data.topscorers);

    // Render Tab 2: Lịch thi đấu
    renderUpcomingFixtures();

    // Render Tab 3: Kết quả
    renderPastResults();

    // Render Tab 4: Bảng xếp hạng chi tiết
    renderFullStandingsPage(data.standings);
    renderFullTopScorersPage(data.topscorers);

    // Render Tab 5: Đội hình
    renderSquadPage();

    // Activate the targeted tab
    switchLeagueTab(state.activeTab, null, false);

    if (window.lucide) lucide.createIcons();
  } catch (err) {
    console.error('Error loading team detail:', err);
  }
}

// Update Page Title based on league & active tab
function updatePageTitle() {
  const teamName = state.data?.team?.name || 'Chi tiết đội bóng';
  if (state.activeTab === 'lich-thi-dau') {
    document.title = `Lịch thi đấu ${teamName} 2025/2026 - VnExpress`;
  } else if (state.activeTab === 'ket-qua') {
    document.title = `Kết quả bóng đá ${teamName} 2025/2026 - VnExpress`;
  } else if (state.activeTab === 'bang-xep-hang') {
    document.title = `Bảng xếp hạng ${teamName} 2025/2026 - VnExpress`;
  } else if (state.activeTab === 'doi-hinh') {
    document.title = `Đội hình & Cầu thủ ${teamName} 2025/2026 - VnExpress`;
  } else {
    document.title = `${teamName} - Tổng quan & Tin tức - VnExpress Thể Thao`;
  }
}

// Switch between the 5 sub-pages / tabs
function switchLeagueTab(tab, evt, updateHistory = true) {
  if (evt) evt.preventDefault();
  const previousTarget = activeTeamMatchTarget();
  if (previousTarget) closeTeamFixtureFilter(previousTarget);
  state.activeTab = tab;

  const tabs = ['tong-quan', 'lich-thi-dau', 'ket-qua', 'bang-xep-hang', 'doi-hinh'];
  tabs.forEach(t => {
    const btn = document.getElementById(`subnav-${t}`);
    if (btn) {
      if (t === tab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      if (t === tab) btn.classList.add('active');
      else btn.classList.remove('active');
    }
  });

  tabs.forEach(t => {
    const pane = document.getElementById(`tab-pane-${t}`);
    if (pane) {
      if (t === tab) pane.classList.add('active');
      else pane.classList.remove('active');
    }
  });

  if (updateHistory && state.teamSlug) {
    const newUrl = tab === 'tong-quan' 
      ? `/doi-bong/${state.teamSlug}` 
      : `/doi-bong/${state.teamSlug}/${tab}`;
    if (window.location.pathname !== newUrl) {
      window.history.pushState({ tab, teamSlug: state.teamSlug }, '', newUrl);
    }
  }

  updatePageTitle();

  if (tab === 'ket-qua') {
    renderPastResults();
  } else if (tab === 'lich-thi-dau') {
    renderUpcomingFixtures();
  } else if (tab === 'doi-hinh') {
    renderSquadPage();
  }

  if (window.lucide) lucide.createIcons();
}

// Listen to browser Back / Forward buttons
window.addEventListener('popstate', (e) => {
  parseUrlRoute();
  switchLeagueTab(state.activeTab, null, false);
});

// 1. Render Title Tên Giải (League Banner - Cleaned per user request: no country badge, no subtitle)
function renderLeagueBanner(team, league) {
  if (!team) return;
  
  const logoEl = document.getElementById('detail-league-logo');
  const nameEl = document.getElementById('detail-league-name');
  
  if (logoEl) {
    logoEl.src = team.logo;
    logoEl.onerror = function() { this.src = 'https://is.vnecdn.net/objects/teams/42.png?v=1'; };
  }
  if (nameEl) nameEl.innerText = team.name;
  syncTeamPageFavorite();
  const bannerHome = document.getElementById('tm-banner-home');
  if (bannerHome) bannerHome.href = `/doi-bong/${state.teamSlug}`;
  document.querySelectorAll('.tm-bar-tabs a').forEach(link => {
    const tab = link.dataset.arg;
    link.href = `/doi-bong/${state.teamSlug}${tab === 'tong-quan' ? '' : `/${tab}`}`;
  });

  const sName = document.getElementById('standings-league-name');
  if (sName) sName.innerText = `- ${league?.vnName || league?.name || ''} (${team.name})`;
}

const TEAM_FAVORITES_KEY = 'vne_fav_teams';

function readTeamPageFavorites() {
  try {
    const ids = JSON.parse(localStorage.getItem(TEAM_FAVORITES_KEY) || '[]');
    return Array.isArray(ids) ? ids.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

const tmMobileBanner = matchMedia('(max-width: 768px)');
function positionTeamPageFavorite() {
  const button = document.getElementById('tm-favorite-team');
  const tabs = document.querySelector('.tm-bar-tabs');
  if (tmMobileBanner.matches) tabs.before(button);
  else tabs.append(button);
}
positionTeamPageFavorite();
tmMobileBanner.addEventListener('change', positionTeamPageFavorite);

function syncTeamPageFavorite() {
  const button = document.getElementById('tm-favorite-team');
  const id = Number(state.data?.team?.id);
  const favorite = readTeamPageFavorites().includes(id);
  button.toggleAttribute('disabled', !Number.isFinite(id) || id <= 0);
  button.setAttribute('aria-pressed', String(favorite));
  tmSlot(button, 'favorite-label', favorite ? 'Bỏ đội yêu thích' : 'Thêm đội yêu thích');
  const icon = button.querySelector('[data-vds-icon]');
  if (icon) {
    const next = document.createElement('vds-icon');
    next.setAttribute('name', favorite ? 'Star__Filled__16' : 'Star__Regular__16');
    next.setAttribute('aria-hidden', 'true');
    icon.replaceWith(next);
  } else {
    button.querySelector('vds-icon')?.setAttribute('name', favorite ? 'Star__Filled__16' : 'Star__Regular__16');
  }
}

let tmFavToastTimer = 0;
function tmShowFavToast(message) {
  const toast = document.getElementById('tm-fav-toast');
  if (!toast) return;
  const alert = document.createElement('vds-alert-toast');
  alert.setAttribute('context', 'positive');
  alert.textContent = message;
  toast.replaceChildren(alert);
  toast.hidden = false;
  clearTimeout(tmFavToastTimer);
  tmFavToastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}

function toggleTeamPageFavorite() {
  const id = Number(state.data?.team?.id);
  if (!Number.isFinite(id) || id <= 0) return;
  if (window.vneAuth && !window.vneAuth.loggedIn) { window.vneAuth.requireLogin(() => toggleTeamPageFavorite(), 'favorites'); return; }
  const favorites = readTeamPageFavorites();
  const next = favorites.includes(id) ? favorites.filter(favorite => favorite !== id) : [...favorites, id];
  try {
    localStorage.setItem(TEAM_FAVORITES_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  syncTeamPageFavorite();
  const name = state.data?.team?.name || 'đội bóng';
  tmShowFavToast(next.includes(id) ? `Đã thêm ${name} vào đội yêu thích` : `Đã bỏ ${name} khỏi đội yêu thích`);
}

window.addEventListener('storage', event => {
  if (event.key === TEAM_FAVORITES_KEY || event.key === null) syncTeamPageFavorite();
});

function onSwitchLeague(newSlug) {
  window.location.href = `/giai-dau/${newSlug}`;
}

// 2. Render Top Match Schedule Widget (chi-tiet-giai.jpg)
function tmWidgetScore(value, pen, isLive) {
  const sp = tmTpl('tpl-tm-widget-score');
  if (isLive) sp.classList.add('live');
  if (pen === null) sp.textContent = value;
  else {
    const p = document.createElement('span');
    p.className = 'vne-widget-pen-num'; p.textContent = `(${pen})`;
    sp.append(`${value} `, p);
  }
  return sp;
}

function renderTopMatchWidget(matches) {
  const container = document.getElementById('top-widget-matches-container');
  if (!container) return;

  if (!matches || matches.length === 0) {
    container.replaceChildren(tmMsg('tm-widget-empty', 'Chưa có lịch thi đấu mới cho giải này.'));
    return;
  }

  container.replaceChildren(...matches.map(m => {
    const isFinished = ['FT', 'AET', 'PEN', 'Match Finished'].includes(m.status_short) || m.status === 'Match Finished';
    const isLive = ['1H', '2H', 'HT', 'LIVE', 'ET', 'P'].includes(m.status_short);
    const isPen = m.status_short === 'PEN' || m.penalty_home !== undefined || (m.score && m.score.penalty);
    const penH = m.penalty_home ?? (m.score?.penalty ? m.score.penalty.split('-')[0].trim() : 4);
    const penA = m.penalty_away ?? (m.score?.penalty ? m.score.penalty.split('-')[1].trim() : 2);

    const el = tmTpl('tpl-tm-widget-match');
    el.setAttribute('data-arg', m.fixture_id);
    el.setAttribute('data-arg2', m.home_team.team_name);
    el.setAttribute('data-arg3', m.away_team.team_name);
    tmSlot(el, 'date', formatWidgetMatchDate(m.event_date, isFinished));
    const timeBox = el.querySelector('.vne-widget-match-time');
    if (isLive) timeBox.append(tmMsg('live-dot-pulse tm-dot-sm', '', 'span'));
    if (isFinished) timeBox.append(tmMsg('tm-kt-label', 'KT', 'span'));

    const rows = el.querySelectorAll('.vne-widget-team-row');
    [[rows[0], m.home_team, m.goals_home_team, penH], [rows[1], m.away_team, m.goals_away_team, penA]].forEach(([row, team, goals, pen]) => {
      const img = row.querySelector('img'); img.src = team.logo; img.alt = team.team_name;
      tmTeamLink(row.querySelector('.vne-widget-team-name'), team.team_name, team.team_id, true);
      if (isFinished || isLive) row.append(tmWidgetScore(goals ?? 0, isPen ? pen : null, isLive));
    });
    return el;
  }));
}

// Dùng cùng một box cho cột bên desktop và luồng tin mobile.
function positionOverviewSchedule() {
  const box = document.getElementById('tm-sidebar-schedule');
  const list = document.getElementById('league-news-list-container');
  const sidebar = document.querySelector('#tab-pane-tong-quan .vne-league-sidebar-column');
  if (tmMobileBanner.matches) {
    const articles = list.querySelectorAll(':scope > article');
    const hero = document.getElementById('league-hero-article-container');
    const heroCount = !hero.hidden && hero.childElementCount ? 1 : 0;
    const anchor = articles[Math.min(articles.length, 3 - heroCount) - 1];
    (anchor || list).after(box);
  } else {
    sidebar.querySelector('.vne-news-ad').after(box);
  }
}
tmMobileBanner.addEventListener('change', positionOverviewSchedule);

// Box Lịch thi đấu: 1 trận gần nhất đã đá + 2 trận tiếp theo.
function renderSidebarSchedule() {
  const list = document.getElementById('tm-sidebar-schedule-list');
  if (!list) return;
  const more = document.getElementById('tm-sidebar-schedule-more');
  if (more && state.teamSlug) more.setAttribute('href', `/doi-bong/${state.teamSlug}/lich-thi-dau`);
  const ts = m => Number(m.event_timestamp) || Date.parse(m.event_date) / 1000 || 0;
  const past = (state.data?.pastMatches || [])
    .filter(m => ['FT', 'AET', 'PEN', 'Match Finished'].includes(m.status_short || m.status))
    .sort((a, b) => ts(b) - ts(a)).slice(0, 1);
  const now = Date.now() / 1000;
  const upcoming = getLeagueFutureMatches()
    .filter(m => ts(m) > now && ['NS', 'TBD', 'Not Started', 'Time to be defined'].includes(m.status_short || m.status))
    .sort((a, b) => ts(a) - ts(b)).slice(0, 2);
  const rows = [...past.map(m => tmScheduleRowEl(m, true, true)), ...upcoming.map(m => tmScheduleRowEl(m, false, true))];
  // Sidebar hẹp: cả hàng dẫn tới trận chi tiết, nên tên/logo đội không là link riêng (tránh link lồng nhau).
  rows.forEach(row => row.querySelectorAll('a.vne-team-side').forEach(side => {
    const plain = document.createElement('div');
    plain.className = side.className;
    plain.replaceChildren(...side.childNodes);
    side.replaceWith(plain);
  }));
  rows.forEach(row => {
    const date = row.querySelector('.vne-score-date');
    if (date) date.textContent = date.textContent.replace(/\/\d{4}$/, '');
  });
  list.replaceChildren(...(rows.length ? rows : [tmMsg('tm-widget-empty', 'Chưa có lịch thi đấu.')]));
}

function slideTopMatches(direction) {
  const container = document.getElementById('top-widget-matches-container');
  if (container) {
    container.scrollBy({ left: direction * 280, behavior: 'smooth' });
  }
}

// 3. Render News Section (Hero Article + 20 items list per page)
// Cleaned per user request: removed '7.382 Educate' and eye icon 👁
function tmNewsHeroEl(hero) {
  const el = tmTpl('tpl-tm-news-hero');
  const url = getArticleUrl(hero.link);
  el.querySelectorAll('a').forEach(a => a.setAttribute('href', url));
  const img = el.querySelector('img'); img.src = hero.thumbnail; img.alt = hero.title;
  tmSlot(el, 'title', hero.title); tmSlot(el, 'lead', hero.description); tmSlot(el, 'time', hero.timeAgo);
  tmSlot(el, 'comments', `💬 ${Math.floor(Math.random() * 50 + 10)}`);
  return el;
}

function tmPageBtn(label, active, page) {
  const b = tmTpl('tpl-tm-page-btn');
  b.textContent = label;
  if (active) b.classList.add('active');
  if (page === null) b.disabled = true;
  else { b.setAttribute('data-action', 'changeNewsPage'); b.setAttribute('data-arg', page); }
  return b;
}

function renderNewsSection() {
  const allNews = state.data?.news || [];
  const heroContainer = document.getElementById('league-hero-article-container');
  const listContainer = document.getElementById('league-news-list-container');
  const rangeInfo = document.getElementById('league-news-range-info');
  const pagination = document.getElementById('league-news-pagination');

  if (allNews.length === 0) {
    listContainer.replaceChildren(tmMsg('tm-news-empty', 'Đang cập nhật tin tức...'));
    positionOverviewSchedule();
    return;
  }

  // Page 1: Top item is Hero article (chi-tiet-giai.jpg)
  const page = state.newsPage;
  const perPage = state.newsPerPage;
  const startIdx = (page - 1) * perPage;
  const pageItems = allNews.slice(startIdx, startIdx + perPage);

  if (page === 1) {
    const hero = pageItems[0];
    const restItems = pageItems.slice(1);

    if (heroContainer) {
      heroContainer.hidden = false;
      heroContainer.replaceChildren(tmNewsHeroEl(hero));
    }

    if (listContainer) {
      listContainer.replaceChildren(...restItems.map(renderNewsCardHtml));
    }
  } else {
    // Other pages: all 20 items in list
    if (heroContainer) heroContainer.hidden = true;
    if (listContainer) {
      listContainer.replaceChildren(...pageItems.map(renderNewsCardHtml));
    }
  }
  positionOverviewSchedule();

  // Update Range info
  const startItem = startIdx + 1;
  const endItem = Math.min(startIdx + perPage, allNews.length);
  if (rangeInfo) {
    rangeInfo.innerText = `Hiển thị ${startItem} - ${endItem} trên tổng số ${allNews.length} bài viết`;
  }

  // Update Pagination Controls
  const totalPages = Math.ceil(allNews.length / perPage) || 1;
  if (pagination) {
    const btns = [tmPageBtn('‹ Trước', false, page <= 1 ? null : page - 1)];
    for (let p = 1; p <= totalPages; p++) btns.push(tmPageBtn(String(p), p === page, p));
    btns.push(tmPageBtn('Sau ›', false, page >= totalPages ? null : page + 1));
    pagination.replaceChildren(...btns);
  }
}

// Clean News Card Html: NO eye icon, NO '7.382 Educate'
function renderNewsCardHtml(item) {
  const el = tmTpl('tpl-tm-news-item');
  el.querySelectorAll('a').forEach(a => a.setAttribute('href', getArticleUrl(item.link)));
  const img = el.querySelector('img'); img.src = item.thumbnail; img.alt = item.title;
  tmSlot(el, 'title', item.title); tmSlot(el, 'lead', item.description); tmSlot(el, 'time', item.timeAgo);
  tmSlot(el, 'comments', `💬 ${Math.floor(Math.random() * 70 + 5)}`);
  return el;
}

function changeNewsPage(p) {
  state.newsPage = p;
  renderNewsSection();
  const el = document.getElementById('league-hero-article-container');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// 4. Render Widget "Dự đoán tỷ số" (chi-tiet-giai.jpg)
function renderPredictionWidget(matches) {
  const container = document.getElementById('prediction-matches-list');
  if (!container) return;

  if (!matches || matches.length === 0) {
    container.replaceChildren(tmMsg('tm-predict-empty', 'Chưa có trận dự đoán hôm nay.'));
    return;
  }

  container.replaceChildren(...matches.map(m => {
    const h = m.home_team, a = m.away_team;
    const el = tmTpl('tpl-tm-predict');
    const args = node => { node.setAttribute('data-arg', m.fixture_id); node.setAttribute('data-arg2', h.team_name); node.setAttribute('data-arg3', a.team_name); };
    args(el); args(el.querySelector('.vne-btn-predict'));
    tmSlot(el, 'kickoff', formatPredictionDate(m.event_date));
    const [hl, al] = el.querySelectorAll('img');
    hl.src = h.logo; hl.alt = h.team_name; al.src = a.logo; al.alt = a.team_name;
    const [hn, an] = el.querySelectorAll('.vne-prediction-team-name');
    tmTeamLink(hn, h.team_name, h.team_id, false); tmTeamLink(an, a.team_name, a.team_id, false);
    return el;
  }));
}

// Top 5 ghi bàn ở cột phải của Tổng quan và Lịch thi đấu.
function renderMiniTopScorers(scorers, bodyId = 'detail-scorers-tbody', moreId = 'tm-topscorers-more') {
  const tbody = document.getElementById(bodyId);
  if (!tbody) return;
  const more = document.getElementById(moreId);
  if (more) {
    const leaguePath = window.location.pathname.replace(/\/(lich-thi-dau|ket-qua|bang-xep-hang|doi-hinh)\/?$/, '').replace(/\/$/, '');
    more.setAttribute('href', `${leaguePath}/bang-xep-hang#full-topscorers-tbody`);
  }
  if (!scorers || scorers.length === 0) {
    tbody.replaceChildren(tmEmptyRow('tm-table-empty-row', 3, 'Đang cập nhật danh sách ghi bàn.'));
    if (more) more.hidden = true;
    return;
  }
  if (more) more.hidden = false;
  tbody.replaceChildren(...scorers.slice(0, 5).map((player, idx) => {
    const row = tmTpl('tpl-tm-mini-scorer-row');
    tmSlot(row, 'rank', idx + 1);
    tmSlot(row, 'name', player.player_name || player.name || 'Cầu thủ');
    const photo = row.querySelector('[data-slot="photo"]');
    const playerId = Number(player.player_id);
    if (Number.isSafeInteger(playerId) && playerId > 0) {
      photo.src = `https://media.api-sports.io/football/players/${playerId}.png`;
      photo.hidden = false;
    }
    const teamName = player.team_name || player.team?.name || '';
    const link = tmSlot(row, 'team', teamName);
    link.href = `/doi-bong/${toTeamSlug(teamName, player.team_id || player.team?.id)}`;
    tmSlot(row, 'goals', player.goals?.total ?? player.goals ?? 0);
    return row;
  }));
}

// =========================================================================
// SUB-PAGE 2: LỊCH THI ĐẤU (TỪ HÔM NAY ĐI VỀ CÁC NGÀY TIẾP THEO TRONG TƯƠNG LAI)
// ĐỒNG BỘ CẤU TRÚC, LAYOUT, GIAO DIỆN VỚI TRANG KẾT QUẢ, CĂN ĐỀU CỘT VS
// =========================================================================

state.fixturesViewMode = 'date'; // 'date' | 'round' (Mặc định: 'date')
state.selectedFixturesDate = 'upcoming-3'; // 'upcoming-3' | 'YYYY-MM-DD'
state.selectedFixturesRound = null;
state.fixturesSelectedTeams = []; // Lọc theo đội bóng (Lịch thi đấu)

state.resultsViewMode = 'date'; // 'date' | 'round' (Mặc định: 'date')
state.selectedResultsDate = null;
state.selectedResultsRound = null;
state.resultsSelectedTeams = []; // Lọc theo đội bóng (Kết quả)

// Modal filter state
let teamModalTarget = 'fixtures'; // 'fixtures' | 'results'
let modalTempSelectedTeams = new Set();
let modalSearchKeyword = '';

// Lấy danh sách tất cả các đội bóng trong giải (từ standings và fixtures)
function getLeagueAllTeams() {
  const teamsMap = new Map();
  (state.data?.standings || []).forEach(s => {
    const name = s.team_name || s.team?.name;
    const logo = s.logo || s.team?.logo || 'https://is.vnecdn.net/objects/teams/42.png?v=1';
    if (name) teamsMap.set(name, { id: s.team_id || name, name, logo });
  });

  const allMatches = [...(state.data?.pastMatches || []), ...(state.data?.upcomingMatches || [])];
  allMatches.forEach(m => {
    if (m.home_team?.team_name && !teamsMap.has(m.home_team.team_name)) {
      teamsMap.set(m.home_team.team_name, {
        id: m.home_team.team_id || m.home_team.team_name,
        name: m.home_team.team_name,
        logo: m.home_team.logo || 'https://is.vnecdn.net/objects/teams/42.png?v=1'
      });
    }
    if (m.away_team?.team_name && !teamsMap.has(m.away_team.team_name)) {
      teamsMap.set(m.away_team.team_name, {
        id: m.away_team.team_id || m.away_team.team_name,
        name: m.away_team.team_name,
        logo: m.away_team.logo || 'https://is.vnecdn.net/objects/teams/40.png?v=1'
      });
    }
  });

  return [...teamsMap.values()].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
}

// Kiểm tra trận đấu có thuộc danh sách đội được lọc hay không
function matchMatchesSelectedTeams(m, selectedTeams) {
  if (!selectedTeams || selectedTeams.length === 0) return true;
  const hName = (m.home_team?.team_name || '').toLowerCase();
  const aName = (m.away_team?.team_name || '').toLowerCase();
  return selectedTeams.some(t => {
    const target = t.toLowerCase();
    return hName === target || aName === target;
  });
}

// =========================================================================
// TEAM PICKER MODAL CONTROLLERS (DÙNG CHUNG CHO LỊCH THI ĐẤU & KẾT QUẢ)
// =========================================================================
function openTeamFilterModal(target) {
  teamModalTarget = target;
  const currentSelected = target === 'fixtures' ? state.fixturesSelectedTeams : state.resultsSelectedTeams;
  modalTempSelectedTeams = new Set(currentSelected);
  modalSearchKeyword = '';

  const searchInput = document.getElementById('team-modal-search-input');
  if (searchInput) searchInput.value = '';

  const modalTitle = document.getElementById('vne-modal-title');
  if (modalTitle) {
    modalTitle.innerText = target === 'fixtures' 
      ? 'Chọn đội bóng xem Lịch thi đấu' 
      : 'Chọn đội bóng xem Kết quả';
  }

  renderTeamModalGrid();
  updateModalSelectedCount();

  const modal = document.getElementById('vne-team-modal');
  if (modal) modal.hidden = false;
  document.body.classList.add('is-scroll-locked');
}

function closeTeamFilterModal() {
  const modal = document.getElementById('vne-team-modal');
  if (modal) modal.hidden = true;
  document.body.classList.remove('is-scroll-locked');
}

function closeTeamModalOnOverlay(e) {
  if (e.target && e.target.id === 'vne-team-modal') {
    closeTeamFilterModal();
  }
}

function onTeamModalSearch(val) {
  modalSearchKeyword = (val || '').toLowerCase().trim();
  renderTeamModalGrid();
}

function toggleModalTeam(teamName) {
  if (modalTempSelectedTeams.has(teamName)) {
    modalTempSelectedTeams.delete(teamName);
  } else {
    modalTempSelectedTeams.add(teamName);
  }
  renderTeamModalGrid();
  updateModalSelectedCount();
}

function selectAllModalTeams() {
  const allTeams = getLeagueAllTeams();
  allTeams.forEach(t => {
    if (!modalSearchKeyword || t.name.toLowerCase().includes(modalSearchKeyword)) {
      modalTempSelectedTeams.add(t.name);
    }
  });
  renderTeamModalGrid();
  updateModalSelectedCount();
}

function deselectAllModalTeams() {
  if (modalSearchKeyword) {
    const allTeams = getLeagueAllTeams();
    allTeams.forEach(t => {
      if (t.name.toLowerCase().includes(modalSearchKeyword)) {
        modalTempSelectedTeams.delete(t.name);
      }
    });
  } else {
    modalTempSelectedTeams.clear();
  }
  renderTeamModalGrid();
  updateModalSelectedCount();
}

function updateModalSelectedCount() {
  const countEl = document.getElementById('modal-selected-count');
  if (countEl) {
    countEl.innerText = `Đã chọn: ${modalTempSelectedTeams.size} đội`;
  }
}

function renderTeamModalGrid() {
  const grid = document.getElementById('team-modal-grid');
  if (!grid) return;

  const allTeams = getLeagueAllTeams();
  const filtered = allTeams.filter(t => !modalSearchKeyword || t.name.toLowerCase().includes(modalSearchKeyword));

  if (filtered.length === 0) {
    grid.replaceChildren(tmMsg('tm-modal-empty', 'Không tìm thấy đội bóng phù hợp.'));
    return;
  }

  grid.replaceChildren(...filtered.map(t => {
    const isSelected = modalTempSelectedTeams.has(t.name);
    const el = tmTpl('tpl-tm-modal-team');
    if (isSelected) { el.classList.add('selected'); el.querySelector('.vne-team-checkbox').append(tmTpl('tpl-tm-check')); }
    el.setAttribute('data-arg', t.name);
    const img = el.querySelector('img'); img.src = t.logo; img.alt = t.name;
    tmSlot(el, 'name', t.name).title = t.name;
    return el;
  }));
}

function confirmTeamFilterSelection() {
  const selectedArr = Array.from(modalTempSelectedTeams);
  if (teamModalTarget === 'fixtures') {
    state.fixturesSelectedTeams = selectedArr;
    updateActiveTeamsBanner('fixtures');
    if (state.fixturesViewMode === 'date') renderFixturesMatchesByDate();
    else renderFixturesMatchesByRound();
  } else {
    state.resultsSelectedTeams = selectedArr;
    updateActiveTeamsBanner('results');
    if (state.resultsViewMode === 'date') renderHubMatchesByDate();
    else renderHubMatchesByRound();
  }
  closeTeamFilterModal();
}

function removeSelectedTeam(target, teamName) {
  if (target === 'fixtures') {
    state.fixturesSelectedTeams = state.fixturesSelectedTeams.filter(t => t !== teamName);
    updateActiveTeamsBanner('fixtures');
    if (state.fixturesViewMode === 'date') renderFixturesMatchesByDate();
    else renderFixturesMatchesByRound();
  } else {
    state.resultsSelectedTeams = state.resultsSelectedTeams.filter(t => t !== teamName);
    updateActiveTeamsBanner('results');
    if (state.resultsViewMode === 'date') renderHubMatchesByDate();
    else renderHubMatchesByRound();
  }
}

function clearAllSelectedTeams(target) {
  if (target === 'fixtures') {
    state.fixturesSelectedTeams = [];
    updateActiveTeamsBanner('fixtures');
    if (state.fixturesViewMode === 'date') renderFixturesMatchesByDate();
    else renderFixturesMatchesByRound();
  } else {
    state.resultsSelectedTeams = [];
    updateActiveTeamsBanner('results');
    if (state.resultsViewMode === 'date') renderHubMatchesByDate();
    else renderHubMatchesByRound();
  }
}

function updateActiveTeamsBanner(target) {
  const selected = target === 'fixtures' ? state.fixturesSelectedTeams : state.resultsSelectedTeams;
  const btn = document.getElementById(`btn-${target === 'fixtures' ? 'fixtures' : 'results'}-team-filter`);
  const badge = document.getElementById(`${target === 'fixtures' ? 'fixtures' : 'results'}-team-badge`);
  const banner = document.getElementById(`${target === 'fixtures' ? 'fixtures' : 'results'}-active-teams-banner`);

  if (btn && badge) {
    if (selected.length > 0) {
      btn.classList.add('has-filter');
      badge.hidden = false;
      badge.innerText = selected.length;
    } else {
      btn.classList.remove('has-filter');
      badge.hidden = true;
    }
  }

  if (banner) {
    if (selected.length > 0) {
      const allTeams = getLeagueAllTeams();
      const tags = selected.map(teamName => {
        const teamObj = allTeams.find(t => t.name === teamName);
        const tag = tmTpl('tpl-tm-team-tag');
        const img = tag.querySelector('img');
        img.src = teamObj?.logo || 'https://is.vnecdn.net/objects/teams/42.png?v=1'; img.alt = teamName;
        tmSlot(tag, 'name', teamName);
        const rm = tag.querySelector('button');
        rm.setAttribute('data-arg', target); rm.setAttribute('data-arg2', teamName); rm.setAttribute('aria-label', `Bỏ chọn ${teamName}`);
        return tag;
      });

      banner.hidden = false;
      const frag = tmFrag('tpl-tm-banner');
      tmSlot(frag, 'label', `Đang xem ${selected.length} đội:`);
      const clearBtn = frag.querySelector('button');
      clearBtn.setAttribute('data-arg', target);
      clearBtn.before(...tags);
      banner.replaceChildren(frag);
    } else {
      banner.hidden = true;
      banner.replaceChildren();
    }
  }
}

// =========================================================================
// SUB-PAGE 2: LỊCH THI ĐẤU (HÔM NAY ĐI VỀ TƯƠNG LAI)
// =========================================================================

// Lấy danh sách trận đấu từ hôm nay trở về tương lai (KHÔNG show trận trước đó)
function tmFixtureDay(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 10);
}
function getLeagueFutureMatches() {
  const today = tmFixtureDay(Date.now());
  return (state.data?.upcomingMatches || []).filter(match => {
    const day = tmFixtureDay(match.event_date);
    return day && day >= today && !['FT', 'AET', 'PEN', 'Match Finished'].includes(match.status_short || match.status);
  });
}

// Gom nhóm và sắp xếp ngày thi đấu TĂNG DẦN (từ ngày gần nhất đi về tương lai)
function getFixturesDates(matches) {
  const dateGroups = {};
  (matches || []).forEach(m => {
    const d = tmFixtureDay(m.event_date) || 'Khác';
    if (!dateGroups[d]) dateGroups[d] = [];
    dateGroups[d].push(m);
  });

  const sortedDates = Object.keys(dateGroups).filter(d => d !== 'Khác').sort();
  if (dateGroups['Khác']) sortedDates.push('Khác');

  return { dateGroups, sortedDates };
}

// Gom nhóm và sắp xếp vòng đấu TĂNG DẦN (vòng sắp diễn ra sớm nhất lên đầu)
function getFixturesRounds(matches) {
  const grouped = {};
  (matches || []).forEach(m => {
    const r = m.round || 'Lịch thi đấu';
    if (!grouped[r]) grouped[r] = [];
    grouped[r].push(m);
  });

  const keys = Object.keys(grouped);
  keys.sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, '')) || 0;
    const numB = parseInt(b.replace(/\D/g, '')) || 0;
    if (numA !== 0 && numB !== 0) {
      return numA - numB; // Tăng dần: vòng sớm nhất trước
    }
    return 0;
  });

  return { grouped, keys };
}

// Chuyển đổi chế độ xem 'Xem theo ngày' hoặc 'Xem theo vòng' cho Lịch thi đấu
function switchFixturesViewMode(mode) {
  state.fixturesViewMode = mode;
  closeTeamFixtureFilter('fixtures');

  if (mode === 'date') {
    renderTeamDateMenu('fixtures');
    renderFixturesMatchesByDate();
  } else {
    renderFixturesRoundsMenu();
    renderFixturesMatchesByRound();
  }
}

// Nút lọc ngày / vòng (pill)
function tmPillEl(label, active, dataKey, dataVal, action) {
  const b = tmTpl('tpl-tm-pill');
  if (active) b.classList.add('active');
  b.setAttribute(dataKey, dataVal); b.setAttribute('data-action', action); b.setAttribute('data-arg', dataVal);
  b.textContent = label;
  return b;
}
// Nhóm trận theo vòng: tiêu đề vòng + danh sách thẻ trận
function tmRoundGroupNodes(title, cards) {
  const head = tmTpl('tpl-tm-round-group');
  tmSlot(head, 'title', title);
  const list = tmTpl('tpl-tm-round-list');
  list.replaceChildren(...cards);
  return [head, list];
}
// Thẻ tin ở cuối trang Lịch thi đấu / Kết quả
function tmResultsNewsEl(item, leagueName) {
  return renderNewsCardHtml(item);
}
// Bảng Vua phá lưới ở cột phải của Kết quả.
function tmFillSidebarScorers(container) {
  const topscorers = state.data?.topscorers || [];
  if (topscorers.length === 0) {
    container.replaceChildren(tmMsg('tm-sidebar-msg', 'Đang cập nhật danh sách ghi bàn...'));
    return;
  }
  const table = tmTpl('tpl-tm-sb-scorers');
  table.querySelector('tbody').replaceChildren(...topscorers.slice(0, 5).map((sc, idx) => {
    const tName = sc.team_name || sc.team?.name || '';
    const pName = sc.player_name || sc.name || 'Cầu thủ';
    const row = tmTpl('tpl-tm-mini-scorer-row');
    tmSlot(row, 'rank', idx + 1);
    tmSlot(row, 'name', pName).title = pName;
    const img = row.querySelector('[data-slot="photo"]');
    const playerId = Number(sc.player_id);
    if (Number.isSafeInteger(playerId) && playerId > 0) {
      img.src = `https://media.api-sports.io/football/players/${playerId}.png`;
      img.hidden = false;
    }
    const link = tmSlot(row, 'team', tName);
    link.href = `/doi-bong/${toTeamSlug(tName, sc.team_id || sc.team?.id)}`; link.title = `Xem chi tiết ${tName}`;
    tmSlot(row, 'goals', sc.goals?.total ?? sc.goals ?? 0);
    return row;
  }));
  container.replaceChildren(table);
}

const TEAM_FIXTURE_DAY_LIMIT = 7;
const TM_FINISHED_STATUSES = ['FT', 'AET', 'PEN', 'AWD', 'WO', 'Match Finished'];
const TM_LIVE_STATUSES = ['1H', '2H', 'HT', 'LIVE', 'ET', 'BT', 'P', 'INT'];
const teamMatchViews = {
  fixtures: { expanded: false, mode: 'date', value: '', strip: 'fixtures-rounds-pills-container', list: 'fixtures-matches-container', selectedDay: 'selectedFixturesDate' },
  results: { expanded: false, mode: 'date', value: '', strip: 'hub-rounds-pills-container', list: 'hub-matches-container', selectedDay: 'selectedResultsDate' }
};
let teamFixtureFilterMode = 'date';

function tmFixtureWeek(day) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}

function tmFixtureGroups(today, target) {
  const matches = [...(state.data?.pastMatches || []), ...(state.data?.upcomingMatches || [])];
  const groups = {};
  const seen = new Set();
  for (const match of matches) {
    const timestamp = Number(match.event_timestamp) * 1000 || Date.parse(match.event_date);
    const date = tmFixtureDay(timestamp);
    if (!date) continue;
    const status = match.status_short || match.status;
    const finished = TM_FINISHED_STATUSES.includes(status) || match.status === 'Match Finished';
    const live = TM_LIVE_STATUSES.includes(status);
    const day = live && date < today ? today : date;
    if (target === 'results' && (day > today || !(finished || day === today && live))) continue;
    if (target === 'fixtures' && day < today && !finished) continue;
    const selected = state[`${target}SelectedTeams`];
    if (selected.length && !matchMatchesSelectedTeams(match, selected)) continue;
    if (match.fixture_id != null) {
      const key = String(match.fixture_id);
      if (seen.has(key)) continue;
      seen.add(key);
    }
    (groups[day] ||= []).push({ match, timestamp, finished });
  }
  for (const rows of Object.values(groups)) rows.sort((a, b) => a.timestamp - b.timestamp);
  return groups;
}

function teamFixtureDayData(target) {
  const today = tmFixtureDay(Date.now());
  const dateGroups = tmFixtureGroups(today, target);
  const { mode, value } = teamMatchViews[target];
  const allDays = Object.keys(dateGroups).sort();
  if (target === 'results') allDays.reverse();
  if (value) {
    const dates = mode === 'week' ? allDays.filter(day => tmFixtureWeek(day) === value) : [value];
    return { today, dateGroups, dates, hasMore: false };
  }
  const defaultDays = target === 'results' ? allDays : allDays.filter(day => day >= today);
  // Hiện đủ mọi ngày theo API, không có nút "Xem thêm".
  return { today, dateGroups, dates: defaultDays, hasMore: false };
}
function renderTeamDateMenu(target) {
  const { strip, selectedDay } = teamMatchViews[target];
  const menu = document.getElementById(strip);
  const { dates, today } = teamFixtureDayData(target);
  if (!dates.includes(state[selectedDay])) state[selectedDay] = dates[0];
  menu.replaceChildren(...dates.map(day => {
    const el = tmTpl('tpl-tm-day-button');
    el.dataset.arg = day; el.dataset.arg2 = target; el.dataset.date = day;
    const d = new Date(`${day}T12:00:00+07:00`);
    const weekday = d.getUTCDay();
    tmSlot(el, 'weekday', day === today ? 'Hôm nay' : d.toLocaleDateString('vi-VN', { weekday: 'long', timeZone: 'Asia/Ho_Chi_Minh' }));
    el.classList.toggle('is-today', day === today);
    el.classList.toggle('is-weekend', weekday === 0 || weekday === 6);
    el.setAttribute('aria-label', formatFullVietnameseDate(day));
    tmSlot(el, 'date', d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }));
    el.classList.toggle('active', day === state[selectedDay]);
    if (day === state[selectedDay]) el.setAttribute('aria-current', 'date');
    return el;
  }));
  requestAnimationFrame(() => revealTeamFixtureDate(target));
}
function selectFixturesDate(day, target) {
  const { selectedDay, list } = teamMatchViews[target];
  state[selectedDay] = day;
  renderTeamDateMenu(target);
  const section = document.getElementById(list).querySelector(`[data-team-day="${day}"]`);
  if (!section) return;
  const offset = teamFixtureScrollOffset(target);
  window.scrollTo({ top: Math.max(0, window.scrollY + section.getBoundingClientRect().top - offset), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function renderTeamMatchesByDate(target) {
  const { list, expanded } = teamMatchViews[target];
  const container = document.getElementById(list);
  const { today, dateGroups, dates, hasMore } = teamFixtureDayData(target);
  const empty = () => {
    const message = tmTpl('tpl-tm-fixture-empty');
    message.textContent = target === 'results' ? 'Chưa có kết quả trận đấu.' : 'Chưa có lịch thi đấu phù hợp.';
    return message;
  };
  if (!dates.length) { container.replaceChildren(empty()); return; }
  const sections = dates.map(day => {
    const section = tmTpl('tpl-tm-day-section');
    section.dataset.teamDay = day;
    const heading = section.querySelector('h3');
    heading.id = `tm-${target}-day-${day}`;
    section.setAttribute('aria-labelledby', heading.id);
    heading.textContent = day === today ? 'Hôm nay' : formatFullVietnameseDate(day);
    const rows = dateGroups[day] || [];
    tmSlot(section, 'matches').replaceChildren(...(rows.length
      ? rows.map(({ match, finished }) => tmScheduleRowEl(match, finished, false))
      : [empty()]));
    return section;
  });
  if (hasMore) {
    const more = tmTpl('tpl-tm-day-more');
    const button = more.querySelector('vds-button');
    button.dataset.arg = target;
    button.textContent = expanded ? 'Thu gọn' : target === 'results' ? 'Xem thêm kết quả' : 'Xem thêm ngày thi đấu';
    button.setAttribute('aria-expanded', String(expanded));
    sections.push(more);
  }
  container.replaceChildren(...sections);
}
function toggleTeamFixtureDays(target) {
  const view = teamMatchViews[target];
  view.expanded = !view.expanded;
  renderTeamDateMenu(target);
  renderTeamMatchesByDate(target);
}

function renderFixturesMatchesByDate() { renderTeamMatchesByDate('fixtures'); }
function renderHubMatchesByDate() { renderTeamMatchesByDate('results'); }

function renderFixturesRoundsMenu() {
  const container = document.getElementById('fixtures-rounds-pills-container');
  if (!container) return;

  const futureMatches = getLeagueFutureMatches();
  const { keys } = getFixturesRounds(futureMatches);

  if (keys.length === 0) {
    container.replaceChildren(tmMsg('tm-note-muted', 'Đang cập nhật vòng đấu...', 'span'));
    return;
  }

  // Mặc định active vào vòng đấu sắp tới sớm nhất (keys[0])
  if (!state.selectedFixturesRound || !keys.includes(state.selectedFixturesRound)) {
    state.selectedFixturesRound = keys[0];
  }

  container.replaceChildren(...keys.map(rk => tmPillEl(formatRoundName(rk), rk === state.selectedFixturesRound, 'data-round', rk, 'selectFixturesRound')));
}

// User click chọn một vòng trong Lịch thi đấu
function selectFixturesRound(roundKey) {
  roundKey = String(roundKey);
  state.selectedFixturesRound = roundKey;

  const pills = document.querySelectorAll('#fixtures-rounds-pills-container .vne-round-pill');
  pills.forEach(p => {
    if (p.getAttribute('data-round') === roundKey) {
      p.classList.add('active');
    } else {
      p.classList.remove('active');
    }
  });

  renderFixturesMatchesByRound();
}

// Render các trận đấu trong vòng đấu được chọn (kèm ngày, giờ trên từng item)
// ĐÃ BỎ HOÀN TOÀN SỐ TRẬN ĐẤU TẠI HEADER GROUP
function renderFixturesMatchesByRound() {
  const container = document.getElementById('fixtures-matches-container');
  if (!container) return;

  const leagueName = state.data?.team?.name || state.data?.league?.vnName || 'CLB';
  const futureMatches = getLeagueFutureMatches();
  const { grouped, keys } = getFixturesRounds(futureMatches);

  if (keys.length === 0) {
    container.replaceChildren(tmMsg('tm-fixtures-empty', 'Chưa có lịch thi đấu tiếp theo cho giải đấu này.'));
    return;
  }

  if (!state.selectedFixturesRound || !grouped[state.selectedFixturesRound]) {
    state.selectedFixturesRound = keys[0];
  }

  const currentRoundKey = state.selectedFixturesRound;
  const currentRoundLabel = formatRoundName(currentRoundKey);
  let roundMatches = grouped[currentRoundKey] || [];

  if (state.fixturesSelectedTeams.length > 0) {
    roundMatches = roundMatches.filter(m => matchMatchesSelectedTeams(m, state.fixturesSelectedTeams));
  }

  if (roundMatches.length === 0) {
    container.replaceChildren(tmMsg('tm-filter-empty', `Không có trận đấu nào của các đội bóng đã chọn trong ${currentRoundLabel}.`));
    return;
  }

  container.replaceChildren(...tmRoundGroupNodes(`Lịch thi đấu ${leagueName} ${currentRoundLabel}`, roundMatches.map(m => renderUpcomingMatchCardItem(m, true))));
}

// Thẻ trận đấu sắp diễn ra (Căn đều tuyệt đối cột VS 72px)
// Logo + tên đội trong thẻ trận luôn là link tới trang đội (thẻ trận vẫn là link tới trang trận).
function tmTeamSideLink(side, name, id) {
  if (!side || id == null || id === '') return side;
  const link = document.createElement('a');
  link.className = side.className;
  link.href = `/doi-bong/${toTeamSlug(name, id)}`;
  link.title = `Xem chi tiết ${name}`;
  link.append(...side.childNodes);
  side.replaceWith(link);
  return link;
}

function tmScheduleRowEl(m, finished, showDate) {
  const timestamp = (Number(m.event_timestamp) || Date.parse(m.event_date) / 1000);
  const kickoff = timestamp ? new Date(timestamp * 1000) : null;
  const ev = kickoff?.toISOString() || '';
  const hhmm = kickoff ? kickoff.toLocaleTimeString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }).replace(/^0(?=\d:)/, '') : '--:--';
  const dateTxt = kickoff ? kickoff.toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }) : '';
  const home = m.home_team || {}, away = m.away_team || {};
  const homeName = home.team_name || 'Đội nhà', awayName = away.team_name || 'Đội khách';
  const sh = m.status_short || m.status;
  const isOff = ['PST', 'CANC', 'SUSP', 'ABD'].includes(sh);
  const isLive = ['1H', '2H', 'HT', 'LIVE', 'ET', 'BT', 'P', 'INT'].includes(sh);
  const offLabel = { PST: 'Hoãn', CANC: 'Hủy', SUSP: 'Tạm hoãn', ABD: 'Bỏ dở' }[sh] || '';
  const span = (cls, text) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; return e; };
  const el = tmTpl('tpl-tm-match-row');
  el.href = `/tran-dau/${toSeoSlug(homeName)}-vs-${toSeoSlug(awayName)}-${m.fixture_id}`;
  const homeSide = tmTeamSideLink(el.querySelector('.vne-team-side.home'), homeName, home.team_id), awaySide = tmTeamSideLink(el.querySelector('.vne-team-side.away'), awayName, away.team_id);
  let status = '';
  let score;
  if ((finished || isLive) && !isOff) {
    const gh = m.goals_home_team, ga = m.goals_away_team;
    status = isLive ? (sh === 'HT' ? 'Nghỉ giữa hiệp' : 'Trực tiếp') : 'KT';
    let hp = null, ap = null;
    if (sh === 'PEN') {
      let ph = m.penalty_home, pa = m.penalty_away;
      if ((ph == null || pa == null) && m.score && m.score.penalty) [ph, pa] = String(m.score.penalty).split('-').map(x => parseInt(x, 10));
      if (ph != null && pa != null && Number.isFinite(Number(ph)) && Number.isFinite(Number(pa))) { hp = ph; ap = pa; }
    }
    score = tmTpl('tpl-tm-score-finished');
    if (isLive) score.classList.add('live');
    if (hp !== null) score.classList.add('has-pen-score');
    const [hn, an] = score.querySelectorAll('.vne-score-num');
    hn.textContent = gh ?? '–'; an.textContent = ga ?? '–';
    if (gh != null && ga != null && Number(gh) > Number(ga)) { hn.classList.add('is-lead'); an.classList.add('is-trail'); }
    else if (gh != null && ga != null && Number(gh) < Number(ga)) { an.classList.add('is-lead'); hn.classList.add('is-trail'); }
    if (hp !== null) {
      hn.append(span('vne-score-pen', `(${hp})`)); an.append(span('vne-score-pen', `(${ap})`));
      score.setAttribute('aria-label', `Tỷ số ${gh ?? '–'} - ${ga ?? '–'}, luân lưu ${hp} - ${ap}`);
    }
    let hw = gh != null && ga != null && Number(gh) > Number(ga), aw = gh != null && ga != null && Number(ga) > Number(gh);
    if (!hw && !aw && hp !== null) { hw = Number(hp) > Number(ap); aw = Number(ap) > Number(hp); }
    if (hw) { homeSide.classList.add('is-win'); awaySide.classList.add('is-lose'); }
    else if (aw) { homeSide.classList.add('is-lose'); awaySide.classList.add('is-win'); }
  } else {
    if (isOff) status = offLabel;
    score = tmTpl('tpl-tm-score-upcoming');
    if (isOff) score.classList.add('off');
    if (showDate && dateTxt) score.classList.add('has-date');
    const t = tmSlot(score, 'time', sh === 'TBD' ? 'Chưa rõ giờ' : hhmm);
    if (ev && sh !== 'TBD') t.setAttribute('datetime', ev);
    if (showDate && dateTxt) score.append(span('vne-score-date', dateTxt));
  }
  const statusBox = el.querySelector('.vne-match-time-status');
  if (status) {
    statusBox.append(span(`vne-match-status-label${isOff ? ' off' : isLive ? ' live' : ''}`, status));
    if (finished && !isOff) statusBox.append(span('vne-match-status-sub vne-match-kickoff', hhmm));
    if ((finished || isLive) && showDate && dateTxt) statusBox.append(span('vne-match-status-sub', dateTxt));
  }
  el.dataset.status = isLive ? 'live' : finished && !isOff ? 'finished' : isOff ? 'off' : 'upcoming';
  if (!status) el.setAttribute('data-nostatus', '1');
  const [hl, al] = el.querySelectorAll('img');
  hl.src = home.logo || ''; hl.alt = homeName; al.src = away.logo || ''; al.alt = awayName;
  const [hName, aName] = el.querySelectorAll('.vne-team-name');
  hName.textContent = homeName; hName.title = homeName; aName.textContent = awayName; aName.title = awayName;
  homeSide.after(score);
  return el;
}

function renderUpcomingMatchCardItem(m, showDate) { return tmScheduleRowEl(m, false, showDate); }

// MAIN ENTRY CHO SUB-PAGE 2: LỊCH THI ĐẤU
function renderUpcomingFixtures() {
  const teamName = state.data?.team?.name || 'CLB';

  // 1. Update Hero Title
  const h1El = document.getElementById('fixtures-main-title');
  if (h1El) {
    h1El.innerText = `Lịch thi đấu bóng đá ${teamName}`;
  }

  // 2. Default to 'date' mode if not set
  if (!state.fixturesViewMode) {
    state.fixturesViewMode = 'date';
  }

  // 3. Update active teams banner
  updateActiveTeamsBanner('fixtures');

  // 4. Render according to current view mode
  switchFixturesViewMode(state.fixturesViewMode);

  // 5. Render 20 Latest News at bottom
  renderFixturesNews(teamName);

  // 6. Render Sidebar Widgets (Standings + Top Scorers)
  renderFixturesSidebarScorers();

  if (window.lucide) lucide.createIcons();
}

// Render 20 tin tức mới nhất ở cuối trang Lịch thi đấu
function renderFixturesNews(leagueName) {
  const container = document.getElementById('fixtures-league-news-container');
  if (!container) return;

  const leagueTitleEl = document.getElementById('fixtures-news-league-name');
  if (leagueTitleEl) {
    leagueTitleEl.innerText = leagueName || 'giải đấu';
  }

  const newsList = (state.data?.news || []).slice(0, 20);

  if (newsList.length === 0) {
    container.replaceChildren(tmMsg('tm-news-load-msg', 'Đang tải tin tức giải đấu...'));
    return;
  }

  container.replaceChildren(...newsList.map(item => tmResultsNewsEl(item, leagueName)));
}

// Render Vua phá lưới cho Sidebar của Lịch thi đấu
function renderFixturesSidebarScorers() {
  renderMiniTopScorers(state.data?.topscorers, 'fixtures-sidebar-scorers-body', 'tm-fixtures-topscorers-more');
}

// =========================================================================
// SUB-PAGE 3: KẾT QUẢ - XEM THEO NGÀY (MẶC ĐỊNH) & XEM THEO VÒNG ĐẤU
// DỮ LIỆU THẬT 100% TỪ API GATEWAY VNEXPRESS (28 GIẢI ĐẤU)
// =========================================================================

// Helper: Format full Vietnamese date for day group heading
function formatFullVietnameseDate(ymd) {
  if (!ymd || ymd === 'Khác') return 'Thời gian khác';
  const [y, m, d] = ymd.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const dayName = days[dateObj.getDay()];
  const dd = d < 10 ? '0' + d : d;
  const mm = m < 10 ? '0' + m : m;
  return `${dayName}, ${dd}/${mm}/${y}`;
}

// Helper: Format friendly round display name
function formatRoundName(rKey) {
  if (!rKey) return 'Vòng đấu';
  if (rKey.startsWith('Regular Season - ')) {
    return 'Vòng ' + rKey.replace('Regular Season - ', '').trim();
  }
  if (rKey.startsWith('League Stage - ')) {
    return 'Lượt ' + rKey.replace('League Stage - ', '').trim();
  }
  if (/^Round\s*-?\s*\d+/i.test(rKey)) {
    return 'Vòng ' + rKey.replace(/^Round\s*-?\s*/i, '').trim();
  }
  return rKey;
}

// Helper: Extract & sort past matches by round (descending: latest round first)
function getLeagueResultRounds(pastMatches) {
  const grouped = {};
  (pastMatches || []).forEach(m => {
    const r = m.round || 'Kết quả';
    if (!grouped[r]) grouped[r] = [];
    grouped[r].push(m);
  });

  const keys = Object.keys(grouped);
  keys.sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, '')) || 0;
    const numB = parseInt(b.replace(/\D/g, '')) || 0;
    if (numA !== 0 && numB !== 0) {
      return numB - numA; // Giảm dần: mới nhất trước
    }
    return 0;
  });

  return { grouped, keys };
}

function switchResultsViewMode(mode) {
  state.resultsViewMode = mode;
  closeTeamFixtureFilter('results');
  if (mode === 'date') {
    renderTeamDateMenu('results');
    renderHubMatchesByDate();
  } else {
    renderHubRoundsMenu();
    renderHubMatchesByRound();
  }
}

// Render Menu Vòng đấu đã kết thúc (Vòng 8, Vòng 7, ...)
function renderHubRoundsMenu() {
  const container = document.getElementById('hub-rounds-pills-container');
  if (!container) return;

  const pastMatches = state.data?.pastMatches || [];
  const { keys } = getLeagueResultRounds(pastMatches);

  if (keys.length === 0) {
    container.replaceChildren(tmMsg('tm-note-muted', 'Đang cập nhật vòng đấu...', 'span'));
    return;
  }

  // Mặc định active vào vòng đấu mới nhất có trận đấu đã kết thúc
  if (!state.selectedResultsRound || !keys.includes(state.selectedResultsRound)) {
    state.selectedResultsRound = keys[0];
  }

  container.replaceChildren(...keys.map(rk => tmPillEl(formatRoundName(rk), rk === state.selectedResultsRound, 'data-round', rk, 'selectResultsRound')));
}

// User click chọn một vòng trong Kết quả
function selectResultsRound(roundKey) {
  roundKey = String(roundKey);
  state.selectedResultsRound = roundKey;

  const pills = document.querySelectorAll('#hub-rounds-pills-container .vne-round-pill');
  pills.forEach(p => {
    if (p.getAttribute('data-round') === roundKey) {
      p.classList.add('active');
    } else {
      p.classList.remove('active');
    }
  });

  renderHubMatchesByRound();
}

// Render các trận đấu trong vòng đấu kết quả được chọn
// ĐÃ BỎ HOÀN TOÀN SỐ TRẬN ĐẤU TẠI HEADER GROUP
function renderHubMatchesByRound() {
  const container = document.getElementById('hub-matches-container');
  if (!container) return;

  const leagueName = state.data?.team?.name || state.data?.league?.vnName || 'CLB';
  const pastMatches = state.data?.pastMatches || [];
  const { grouped, keys } = getLeagueResultRounds(pastMatches);

  if (keys.length === 0) {
    container.replaceChildren(tmMsg('tm-fixtures-empty', 'Chưa có kết quả trận đấu.'));
    return;
  }

  if (!state.selectedResultsRound || !grouped[state.selectedResultsRound]) {
    state.selectedResultsRound = keys[0];
  }

  const currentRoundKey = state.selectedResultsRound;
  const currentRoundLabel = formatRoundName(currentRoundKey);
  let roundMatches = grouped[currentRoundKey] || [];

  if (state.resultsSelectedTeams.length > 0) {
    roundMatches = roundMatches.filter(m => matchMatchesSelectedTeams(m, state.resultsSelectedTeams));
  }

  if (roundMatches.length === 0) {
    container.replaceChildren(tmMsg('tm-filter-empty', `Không có trận đấu nào của các đội bóng đã chọn trong ${currentRoundLabel}.`));
    return;
  }

  container.replaceChildren(...tmRoundGroupNodes(`Bảng kết quả ${leagueName} ${currentRoundLabel}`, roundMatches.map(m => tmScheduleRowEl(m, true, true))));
}

// MAIN ENTRY CHO SUB-PAGE 3: KẾT QUẢ
function renderPastResults() {
  const leagueName = state.data?.team?.name || state.data?.league?.vnName || 'CLB';

  // 1. Update Hero Title
  const h1El = document.getElementById('hub-main-title');
  if (h1El) {
    h1El.innerText = `Kết quả bóng đá ${leagueName}`;
  }

  // 2. Default to 'date' mode if not set
  if (!state.resultsViewMode) {
    state.resultsViewMode = 'date';
  }

  // 3. Update active teams banner
  updateActiveTeamsBanner('results');

  // 4. Render according to current view mode (default is 'date')
  switchResultsViewMode(state.resultsViewMode);

  // 5. Render 20 Latest News at bottom
  renderResultsNews(leagueName);

  // 6. Render Sidebar Widgets (Standings + Top Scorers)
  renderHubSidebarScorers();

  // 7. Update JSON-LD Schema
  updateHubSchemaMarkup(leagueName);

  if (window.lucide) lucide.createIcons();
}

// Render 20 Latest News Cards at the Bottom of Results Hub
function renderResultsNews(leagueName) {
  const container = document.getElementById('results-league-news-container');
  if (!container) return;

  const leagueTitleEl = document.getElementById('results-news-league-name');
  if (leagueTitleEl) {
    leagueTitleEl.innerText = leagueName || 'giải đấu';
  }

  const newsList = (state.data?.news || []).slice(0, 20);

  if (newsList.length === 0) {
    container.replaceChildren(tmMsg('tm-news-load-msg', 'Đang tải tin tức giải đấu...'));
    return;
  }

  container.replaceChildren(...newsList.map(item => tmResultsNewsEl(item, leagueName)));
}

// Render Top Scorers Widget (100% Real API Data)
function renderHubSidebarScorers() {
  const container = document.getElementById('hub-sidebar-scorers-body');
  if (container) tmFillSidebarScorers(container);
}

// Update JSON-LD Schema Markup Dynamically from Real Matches
function updateHubSchemaMarkup(leagueName) {
  let schemaEl = document.getElementById('schema-sports-event');
  if (!schemaEl) return;

  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const pastMatches = state.data?.pastMatches || [];

  // Filter Round 8 matches
  const round8Matches = pastMatches.filter(m => m.round === 'Regular Season - 8' || m.round === '4th Round Qualifying');
  const targetMatches = round8Matches.length ? round8Matches : pastMatches.slice(0, 5);

  const subEvents = targetMatches.map(m => ({
    "@type": "SportsEvent",
    "name": `${m.home_team.team_name} vs ${m.away_team.team_name}`,
    "startDate": m.event_date || new Date().toISOString(),
    "eventStatus": "https://schema.org/EventCompleted",
    "homeTeam": {
      "@type": "SportsTeam",
      "name": m.home_team.team_name,
      "logo": m.home_team.logo
    },
    "awayTeam": {
      "@type": "SportsTeam",
      "name": m.away_team.team_name,
      "logo": m.away_team.logo
    },
    "location": {
      "@type": "Place",
      "name": m.venue || "England"
    }
  }));

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    "name": `${leagueName} 2025/2026`,
    "url": window.location.href,
    "sport": "Soccer",
    "subEvent": subEvents
  };

  schemaEl.textContent = JSON.stringify(schemaData, null, 2);
}

// =========================================================================
// SUB-PAGE 4: BẢNG XẾP HẠNG CHI TIẾT (FULL STATS & PHONG ĐỘ 5 TRẬN)
// =========================================================================
function renderFullStandingsPage(standings) {
  const tbody = document.getElementById('full-standings-tbody');
  if (!tbody) return;

  if (!standings || standings.length === 0) {
    tbody.replaceChildren(tmEmptyRow('tm-standings-empty-row', 11, 'Chưa có dữ liệu bảng xếp hạng.'));
    return;
  }

  // Giải chia bảng (vd Nations League): gom theo bảng, vùng màu tính trong từng bảng.
  const groupNames = [...new Set(standings.map(t => t.group).filter(Boolean))];
  const isGrouped = groupNames.length > 1;
  const groupSize = {};
  if (isGrouped) standings.forEach(t => { groupSize[t.group] = (groupSize[t.group] || 0) + 1; });
  tmSyncStandingsLegend(isGrouped);
  // Bảng có đội đang xem lên đầu, các bảng còn lại giữ thứ tự gốc dưới tiêu đề "Các bảng khác".
  const ownGroup = (standings.find(t => t.isCurrentTeam || t.team_id === state.teamId) || {}).group;
  const groupOrder = ownGroup ? [ownGroup, ...groupNames.filter(g => g !== ownGroup)] : groupNames;
  const ordered = isGrouped
    ? [...standings].sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || (a.rank || 0) - (b.rank || 0))
    : standings;
  let lastGroup = null;

  tbody.replaceChildren(...ordered.flatMap((t, idx) => {
    const rank = t.rank || idx + 1;
    const calc = t.calculated || {};
    const extraRows = [];
    if (isGrouped && t.group !== lastGroup) {
      if (ownGroup && lastGroup === ownGroup) extraRows.push(tmTpl('tpl-tm-st-other-groups'));
      lastGroup = t.group;
      const head = tmTpl('tpl-tm-st-group-row');
      tmSlot(head, 'name', tmGroupLabel(t.group));
      extraRows.push(head);
    }
    const gd = calc.goalDiff ?? (t.goals_diff ?? 0);
    const formeStr = calc.forme || t.forme || '';

    // Zone highlight: Top 4 (blue), Top 5-6 (orange), Relegation (red)
    let rankClass = '';
    if (isGrouped) {
      if (rank === 1) rankClass = 'zone-c1';
      else if (groupSize[t.group] >= 3 && rank === groupSize[t.group]) rankClass = 'zone-rel';
    } else if (rank <= 4) rankClass = 'zone-c1';
    else if (rank <= 6) rankClass = 'zone-el';
    else if (rank > standings.length - 3) rankClass = 'zone-rel';

    // Form badges (W = Thắng, D = Hoà, L = Bại)
    const formeMap = { W: ['forme-w', 'Thắng', 'T'], D: ['forme-d', 'Hoà', 'H'], L: ['forme-l', 'Bại', 'B'] };
    const formeEls = formeStr.split('').slice(-5).map(f => {
      if (!formeMap[f]) return null;
      const [cls, title, ch] = formeMap[f];
      const b = tmTpl('tpl-tm-forme-badge');
      b.classList.add(cls); b.title = title; b.textContent = ch;
      return b;
    }).filter(Boolean);

    const isCur = t.isCurrentTeam || t.team_id === state.teamId;
    const row = tmTpl('tpl-tm-full-st-row');
    if (isCur) row.className = 'vne-current-team-row';
    const rankEl = tmSlot(row, 'rank', rank);
    if (rankClass) rankEl.classList.add(rankClass);
    const img = row.querySelector('img'); img.src = t.logo || t.team_logo; img.alt = t.team_name;
    const link = tmSlot(row, 'team', t.team_name);
    link.href = `/doi-bong/${toTeamSlug(t.team_name, t.team_id)}`; link.title = `Xem chi tiết ${t.team_name}`;
    if (isCur) link.after(' ', tmTpl('tpl-tm-cur-tag'));
    tmSlot(row, 'played', calc.played ?? (t.all?.matchs_played ?? 0));
    tmSlot(row, 'win', calc.win ?? (t.all?.win ?? 0));
    tmSlot(row, 'draw', calc.draw ?? 0);
    tmSlot(row, 'lose', calc.lose ?? 0);
    tmSlot(row, 'gf', calc.goalsFor ?? (t.all?.goals_for ?? 0));
    tmSlot(row, 'ga', calc.goalsAgainst ?? (t.all?.goals_against ?? 0));
    tmSlot(row, 'gd', gd > 0 ? `+${gd}` : gd).classList.add(gd > 0 ? 'is-pos' : gd < 0 ? 'is-neg' : 'is-zero');
    tmSlot(row, 'pts', calc.points ?? (t.points ?? 0));
    row.querySelector('.forme-list').replaceChildren(...(formeEls.length ? formeEls : [tmTpl('tpl-tm-forme-empty')]));
    return [...extraRows, row];
  }));
}

// "League A - Group B" -> "Bảng B · League A"
function tmGroupLabel(group) {
  const m = /^(.*?)\s*-\s*Group\s+(\S+)$/i.exec(group || '');
  return m ? `Bảng ${m[2]} · ${m[1]}` : String(group || '');
}

// Chú thích đúng với kiểu bảng: giải chia bảng chỉ có nhất bảng / cuối bảng.
function tmSyncStandingsLegend(isGrouped) {
  const items = document.querySelectorAll('#standings-legend-container .vne-legend-item');
  if (items.length < 3) return;
  const labels = isGrouped
    ? ['Nhất bảng / Đi tiếp hoặc thăng hạng', null, 'Cuối bảng / Xuống hạng hoặc play-off']
    : ['Vòng bảng Champions League / Top đầu', 'Dự Europa League / Play-off', 'Nhóm cuối bảng / Xuống hạng'];
  items.forEach((item, i) => {
    item.hidden = labels[i] === null;
    if (labels[i]) item.lastElementChild.textContent = labels[i];
  });
}

function renderFullTopScorersPage(scorers) {
  const tbody = document.getElementById('full-topscorers-tbody');
  if (!tbody) return;

  if (!scorers || scorers.length === 0) {
    tbody.replaceChildren(tmEmptyRow('tm-standings-empty-row', 8, 'Đang cập nhật danh sách ghi bàn.'));
    return;
  }

  tbody.replaceChildren(...scorers.map((sc, idx) => {
    const rank = idx + 1;
    const row = tmTpl('tpl-tm-full-sc-row');
    const rankEl = tmSlot(row, 'rank', rank);
    if (rank <= 3) rankEl.classList.add('zone-c1');
    tmSlot(row, 'name', sc.player_name);
    const photo = row.querySelector('[data-slot="photo"]');
    const playerId = Number(sc.player_id);
    if (Number.isSafeInteger(playerId) && playerId > 0) {
      photo.src = `https://media.api-sports.io/football/players/${playerId}.png`;
      photo.hidden = false;
    }
    const img = row.querySelector('.vne-full-team-logo'); img.src = sc.logo_team; img.alt = sc.team_name;
    const link = tmSlot(row, 'team', sc.team_name);
    link.href = `/doi-bong/${toTeamSlug(sc.team_name, sc.team_id)}`;
    tmSlot(row, 'nat', sc.nationality || '-');
    tmSlot(row, 'pos', sc.position || '-');
    tmSlot(row, 'apps', sc.games?.appearences ?? 0);
    tmSlot(row, 'assists', sc.goals?.assists ?? 0);
    tmSlot(row, 'goals', sc.goals?.total ?? 0);
    return row;
  }));
}

// Formatters according to VnExpress Design System (VDS)
function formatWidgetMatchDate(dateStr, compact) {
  // Giống box lịch thi đấu của vnexpress.net: "Hôm nay, 18:00" / "Ngày mai, 17:00" / "Chủ nhật, 8/11, 00:30" (GMT+7)
  if (!dateStr) return '';
  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const ymd = String(dateStr).slice(0, 10);
  const hhmm = String(dateStr).slice(11, 16).replace(/^0(?=\d:)/, '');
  const [y, m, d] = ymd.split('-').map(Number);
  const day = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  if (ymd === today) return `Hôm nay, ${hhmm}`;
  if (ymd === day(today, 1)) return `Ngày mai, ${hhmm}`;
  if (ymd === day(today, -1)) return `Hôm qua, ${hhmm}`;
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return compact ? `${d}/${m}, ${hhmm}` : `${days[dow]}, ${d}/${m}, ${hhmm}`; // trận đã đá: bỏ thứ để còn chỗ cho nhãn KT
}

function formatPredictionDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const dd = d.getDate();
  const mm = d.getMonth() + 1;
  const yyyy = d.getFullYear();
  const hh = d.getHours();
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${min}, ${dd}/${mm}/${yyyy}`;
}

function formatSubpageKickoff(dateStr) {
  if (!dateStr) return { date: '', time: '' };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { date: dateStr, time: '' };

  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const dayName = days[d.getDay()];
  const dd = d.getDate();
  const mm = d.getMonth() + 1;
  const yyyy = d.getFullYear();
  const hh = d.getHours();
  const min = String(d.getMinutes()).padStart(2, '0');

  return {
    date: `${dayName}, ${dd}/${mm}/${yyyy}`,
    time: `${hh}:${min}`
  };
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

function goToMatchDetail(fixtureId, homeName, awayName, evt = null) {
  if (evt) evt.stopPropagation();
  const hSlug = toSeoSlug(homeName) || 'home';
  const aSlug = toSeoSlug(awayName) || 'away';
  const idPart = fixtureId || 1001;
  window.location.href = `/tran-dau/${hSlug}-vs-${aSlug}-${idPart}`;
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


// =========================================================================
// SUB-PAGE 5: ĐỘI HÌNH & DANH SÁCH CẦU THỦ (SQUAD & TACTICAL FORMATION)
// =========================================================================
function renderSquadPage() {
  const squad = state.data?.squad;
  const team = state.data?.team;
  if (!squad || !team) return;

  const titleEl = document.getElementById('squad-main-title');
  if (titleEl) {
    titleEl.innerText = `Đội hình & Danh sách cầu thủ ${team.name} 2025/2026`;
  }

  // 1. Render 4 Quick Summary Cards
  const cardsEl = document.getElementById('squad-overview-cards');
  if (cardsEl && squad.overview) {
    cardsEl.replaceChildren(...[
      ['Tổng nhân sự đội 1', `${squad.overview.totalPlayers} cầu thủ`, `HLV: ${squad.coach?.name || 'Đang cập nhật'}`],
      ['Độ tuổi trung bình', `${squad.overview.avgAge} tuổi`, 'Mùa giải 2025/2026'],
      ['Cầu thủ quốc tế / Ngoại binh', `${squad.overview.foreignPlayers} cầu thủ`, 'Đa quốc tịch'],
      ['Giá trị đội hình ước tính', `${squad.overview.marketValue}`, `Sơ đồ chính: ${squad.formation || '4-3-3'}`]
    ].map(([label, val, sub]) => {
      const box = tmTpl('tpl-tm-squad-stat');
      tmSlot(box, 'label', label); tmSlot(box, 'val', val); tmSlot(box, 'sub', sub);
      return box;
    }));
  }

  // Update position filter pill counts
  const players = squad.players || [];
  const counts = {
    ALL: players.length,
    GK: players.filter(p => p.posCode === 'GK').length,
    DF: players.filter(p => p.posCode === 'DF').length,
    MF: players.filter(p => p.posCode === 'MF').length,
    FW: players.filter(p => p.posCode === 'FW').length
  };
  const labels = {
    ALL: `Tất cả (${counts.ALL})`,
    GK: `Thủ môn (${counts.GK})`,
    DF: `Hậu vệ (${counts.DF})`,
    MF: `Tiền vệ (${counts.MF})`,
    FW: `Tiền đạo (${counts.FW})`
  };
  document.querySelectorAll('#squad-pos-pills-container .vne-round-pill').forEach(btn => {
    const pos = btn.getAttribute('data-pos');
    if (labels[pos]) btn.innerText = labels[pos];
    btn.classList.toggle('active', pos === (state.squadPosFilter || 'ALL'));
  });

  renderSquadGroups();
  renderSquadVisualPitch();
  renderSquadKeyLeaders();
}

function filterSquadByPosition(pos) {
  state.squadPosFilter = pos || 'ALL';
  document.querySelectorAll('#squad-pos-pills-container .vne-round-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-pos') === state.squadPosFilter);
  });
  renderSquadGroups();
}

function renderSquadGroups() {
  const container = document.getElementById('squad-groups-container');
  const squad = state.data?.squad;
  if (!container || !squad) return;

  const players = squad.players || [];
  const posFilter = state.squadPosFilter || 'ALL';

  const groupDefs = [
    { code: 'GK', title: 'Thủ môn (Goalkeepers)', dotClass: 'gk' },
    { code: 'DF', title: 'Hậu vệ (Defenders)', dotClass: 'df' },
    { code: 'MF', title: 'Tiền vệ (Midfielders)', dotClass: 'mf' },
    { code: 'FW', title: 'Tiền đạo (Forwards)', dotClass: 'fw' }
  ];

  const activeGroups = posFilter === 'ALL'
    ? groupDefs
    : groupDefs.filter(g => g.code === posFilter);

  container.replaceChildren(...activeGroups.map(g => {
    const gPlayers = players.filter(p => p.posCode === g.code);
    if (gPlayers.length === 0) return null;

    const card = tmTpl('tpl-tm-squad-group');
    card.querySelector('.vne-pos-dot').classList.add(g.dotClass);
    tmSlot(card, 'title', g.title);
    tmSlot(card, 'count', `${gPlayers.length} cầu thủ`);
    card.querySelector('tbody').replaceChildren(...gPlayers.map(p => {
      const pSlug = (p.fullName && p.fullName.toLowerCase().includes('yamal')) ? 'lamine-yamal-386828' : `${toSeoSlug(p.fullName)}-${p.id || p.number}`;
      const row = tmTpl('tpl-tm-squad-row');
      tmSlot(row, 'num', p.number).classList.add(g.dotClass);
      const photoUrl = typeof p.photo === 'string' && /^https:\/\//.test(p.photo) ? p.photo : '';
      if (photoUrl) { const photo = row.querySelector('[data-slot="photo"]'); photo.src = photoUrl; photo.hidden = false; }
      const link = tmSlot(row, 'name', p.fullName);
      link.href = `/cau-thu/${pSlug}`;
      if (p.isStarter) { link.append(' '); link.after(tmTpl('tpl-tm-starter-badge')); } // khoảng trắng nằm trong thẻ a như bản cũ
      tmSlot(row, 'role', p.role); tmSlot(row, 'nat', p.nationality); tmSlot(row, 'age', p.age);
      tmSlot(row, 'height', p.height); tmSlot(row, 'foot', p.foot); tmSlot(row, 'apps', p.appearances);
      const goalsEl = tmSlot(row, 'goals', p.goals);
      if (p.goals > 0) goalsEl.classList.add('is-scorer');
      tmSlot(row, 'assists', p.assists);
      const ratingEl = tmSlot(row, 'rating', p.rating);
      if (parseFloat(p.rating) >= 7.35) ratingEl.classList.add('high');
      return row;
    }));
    return card;
  }).filter(Boolean));
}

function renderSquadVisualPitch() {
  const pitchBox = document.getElementById('squad-visual-pitch-box');
  const formBadge = document.getElementById('squad-formation-badge');
  const squad = state.data?.squad;
  if (!pitchBox || !squad) return;

  if (formBadge) formBadge.innerText = squad.formation || '4-3-3';

  const starters = squad.starters || [];
  const fws = starters.filter(p => p.line === 3);
  const mfs = starters.filter(p => p.line === 2);
  const dfs = starters.filter(p => p.line === 1);
  const gks = starters.filter(p => p.line === 0);

  const renderRow = (list, isGk = false) => {
    const row = tmTpl('tpl-tm-pitch-row');
    row.replaceChildren(...list.map(p => {
      const pSlug = (p.fullName && p.fullName.toLowerCase().includes('yamal')) ? 'lamine-yamal-386828' : `${toSeoSlug(p.fullName || p.name)}-${p.number}`;
      const node = tmTpl('tpl-tm-pitch-node');
      node.href = `/cau-thu/${pSlug}`; node.title = `${p.fullName} (#${p.number})`;
      const num = tmSlot(node, 'num', p.number);
      if (isGk) num.classList.add('gk');
      tmSlot(node, 'name', p.name);
      return node;
    }));
    return row;
  };

  const pitch = tmTpl('tpl-tm-pitch');
  pitch.querySelector('.vne-squad-pitch-inner').replaceChildren(renderRow(fws, false), renderRow(mfs, false), renderRow(dfs, false), renderRow(gks, true));
  tmSlot(pitch, 'coach', squad.coach?.name || 'HLV CLB');
  tmSlot(pitch, 'formation', squad.formation || '4-3-3');
  pitchBox.replaceChildren(pitch);
}

function renderSquadKeyLeaders() {
  const box = document.getElementById('squad-key-leaders-box');
  const squad = state.data?.squad;
  if (!box || !squad) return;

  const players = [...(squad.players || [])];
  if (players.length === 0) return;

  const topScorer = [...players].sort((a, b) => b.goals - a.goals)[0];
  const topAssister = [...players].sort((a, b) => b.assists - a.assists)[0];
  const topRated = [...players].sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating))[0];

  const getSlug = (p) => (p.fullName && p.fullName.toLowerCase().includes('yamal')) ? 'lamine-yamal-386828' : `${toSeoSlug(p.fullName)}-${p.number}`;

  const leader = (outerCls, label, p, valCls, val, unitCls, unit) => {
    const el = tmTpl('tpl-tm-leader');
    el.className = outerCls;
    tmSlot(el, 'label', label);
    const link = tmSlot(el, 'player', `#${p.number} ${p.fullName}`);
    link.href = `/cau-thu/${getSlug(p)}`;
    tmSlot(el, 'meta', `${p.role} • ${p.appearances} trận`);
    tmSlot(el, 'val', val).className = valCls;
    const unitEl = tmSlot(el, 'unit', unit);
    unitEl.className = unitCls;
    return el;
  };
  box.replaceChildren(
    leader('tm-leader', 'Vua phá lưới CLB', topScorer, 'tm-leader-goals', topScorer.goals, 'tm-leader-unit', 'bàn thắng'),
    leader('tm-leader', 'Vua kiến tạo CLB', topAssister, 'tm-leader-assists', topAssister.assists, 'tm-leader-unit', 'kiến tạo'),
    leader('tm-leader-last', 'Điểm phong độ cao nhất', topRated, 'vne-rating-badge high', topRated.rating, 'tm-leader-unit-top', 'điểm TB')
  );
}

// Nút trượt của box lịch thi đấu đầu trang: ẩn mũi tên ở đầu/cuối dải (như vnexpress.net)
(function () {
  function update() {
    var c = document.getElementById('top-widget-matches-container');
    var w = c && c.closest('.vne-top-schedule-widget');
    if (!w) return;
    var l = w.querySelector('.vne-top-widget-arrow.left'), r = w.querySelector('.vne-top-widget-arrow.right');
    var max = c.scrollWidth - c.clientWidth;
    if (l) l.classList.toggle('is-off', c.scrollLeft <= 1);
    if (r) r.classList.toggle('is-off', c.scrollLeft >= max - 1);
  }
  document.addEventListener('scroll', function (e) { if (e.target && e.target.id === 'top-widget-matches-container') update(); }, true);
  window.addEventListener('resize', update);
  document.addEventListener('DOMContentLoaded', function () {
    var c = document.getElementById('top-widget-matches-container');
    if (c && window.MutationObserver) new MutationObserver(update).observe(c, { childList: true });
    update();
  });
})();

function activeTeamMatchTarget() {
  if (state.activeTab === 'ket-qua') return 'results';
  if (state.activeTab === 'lich-thi-dau') return 'fixtures';
  return null;
}

function teamFilterElement(target, part) {
  return document.getElementById(`tm-${target === 'results' ? 'results' : 'fixture'}-filter-${part}`);
}

function closeTeamFixtureFilter(target) {
  teamFilterElement(target, 'panel').hidden = true;
  teamFilterElement(target, 'toggle').setAttribute('aria-expanded', 'false');
}

let tmFilterMonth = '';
let tmWeekGrid = false;

function tmEl(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children) if (child) el.append(child);
  return el;
}

function tmOffsetDay(day, delta) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

function tmShiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + delta, 1)).toISOString().slice(0, 7);
}

function stepTeamFixtureMonth(delta) {
  tmFilterMonth = tmShiftMonth(tmFilterMonth, Number(delta));
  setTeamFixtureFilterMode(teamFixtureFilterMode);
}

// Lưới tháng cho tab Ngày (chọn ngày) và tab Tuần (chọn tuần chứa ngày đó), cùng giao diện trang giải/trang Lịch thi đấu.
function tmFilterGrid(target, mode, today, days, view) {
  const results = target === 'results';
  const hasDay = new Set(days);
  const sorted = [...days].sort();
  const isWeek = mode === 'week';
  const [year, month] = tmFilterMonth.split('-').map(Number);
  const first = `${tmFilterMonth}-01`;
  const lastDay = tmOffsetDay(`${tmShiftMonth(tmFilterMonth, 1)}-01`, -1);
  const minMonth = (sorted[0] || today).slice(0, 7);
  const maxMonth = (sorted.at(-1) || today).slice(0, 7);
  const rows = [];
  for (let monday = tmFixtureWeek(first); monday <= lastDay; monday = tmOffsetDay(monday, 7)) {
    const weekDays = Array.from({ length: 7 }, (_, index) => tmOffsetDay(monday, index));
    const weekHas = weekDays.some(day => hasDay.has(day));
    rows.push(tmEl('div', { class: `cal-row${isWeek ? ' week-pick' : ''}` }, ...weekDays.map(day => {
      const has = hasDay.has(day);
      const disabled = isWeek ? !weekHas : !has;
      const selected = isWeek ? false : view.mode === 'date' && view.value === day;
      const inRange = isWeek && view.mode === 'week' && view.value === monday;
      const cls = ['cal-day', day.slice(0, 7) === tmFilterMonth ? '' : 'out', day === today ? 'today' : '', has ? 'has-match' : 'no-match',
        selected ? 'selected' : '', inRange ? 'in-range' : '', disabled ? 'is-disabled' : ''].filter(Boolean).join(' ');
      const button = tmEl('button', {
        type: 'button', class: cls, disabled, 'data-date': day,
        'aria-label': `${formatFullVietnameseDate(day)}${has ? ', có trận' : ', không có trận'}`,
        'aria-pressed': selected ? 'true' : null,
        'data-action': 'applyTeamFixtureFilter', 'data-arg': isWeek ? monday : day
      }, tmEl('span'));
      button.firstElementChild.textContent = String(Number(day.slice(8)));
      return button;
    })));
  }
  const nearest = results ? [...sorted].reverse().find(day => day !== today) : sorted.find(day => day !== today);
  const link = (day, text) => {
    const button = tmEl('button', { type: 'button', class: 'cal-link', 'data-action': 'applyTeamFixtureFilter', 'data-arg': day });
    button.textContent = text;
    return button;
  };
  const shortDate = day => `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`;
  const nav = (delta, label, glyph, disabled) => {
    const button = tmEl('button', { type: 'button', class: 'cal-nav', 'data-action': 'stepTeamFixtureMonth', 'data-arg': String(delta), 'aria-label': label, disabled });
    button.textContent = glyph;
    return button;
  };
  const title = tmEl('div', { class: 'cal-title', 'aria-live': 'polite' });
  title.textContent = `Tháng ${month}/${year}`;
  const dow = tmEl('div', { class: 'cal-dow' });
  ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((name, index) => {
    const cell = tmEl('span', { class: index > 4 ? 'we' : '' });
    cell.textContent = name;
    dow.append(cell);
  });
  const foot = tmEl('div', { class: `cal-foot${isWeek ? '' : ' cal-day-foot'}` });
  if (isWeek) {
    const back = tmEl('button', { type: 'button', class: 'cal-link', 'data-action': 'setTeamFixtureWeekGrid', 'data-arg': 'false' });
    back.textContent = '‹ Về danh sách tuần';
    foot.append(back);
    const hint = tmEl('span', { class: 'cal-hint' });
    hint.textContent = 'Chọn một ngày để xem cả tuần chứa ngày đó';
    foot.append(hint);
  } else {
    if (hasDay.has(today)) foot.append(link(today, 'Hôm nay'));
    else if (nearest) foot.append(link(nearest, `Ngày có trận gần nhất · ${shortDate(nearest)}`));
    const hint = tmEl('span', { class: 'cal-hint cal-empty-hint' }, tmEl('span', { class: 'cal-empty-day-key', 'aria-hidden': 'true' }));
    hint.firstElementChild.textContent = '12';
    hint.append('Ngày không có trận');
    foot.append(hint);
  }
  return [
    tmEl('div', { class: 'cal-head' }, nav(-1, 'Tháng trước', '‹', tmFilterMonth <= minMonth), title, nav(1, 'Tháng sau', '›', tmFilterMonth >= maxMonth)),
    dow,
    tmEl('div', { class: 'cal-grid' }, ...rows),
    foot
  ];
}

function setTeamFixtureFilterMode(mode) {
  const target = activeTeamMatchTarget();
  if (!target) return;
  teamFixtureFilterMode = mode;
  const panel = teamFilterElement(target, 'panel');
  const view = teamMatchViews[target];
  const results = target === 'results';
  for (const button of panel.querySelectorAll('[data-action="setTeamFixtureFilterMode"]')) {
    const active = button.dataset.arg === mode;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  const today = tmFixtureDay(Date.now());
  const days = Object.keys(tmFixtureGroups(today, target)).sort().filter(day => results ? day <= today : day >= today);
  const options = teamFilterElement(target, 'options');
  const showGrid = mode === 'date' || mode === 'week' && tmWeekGrid;
  options.classList.toggle('is-grid', showGrid);
  const shortDate = day => `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`;
  const row = (arg, main, sub, side, selected, empty) => {
    const button = tmEl('button', {
      type: 'button', class: `cal-list-row${selected ? ' selected' : ''}${empty ? ' is-empty' : ''}`,
      'aria-pressed': String(Boolean(selected)), 'data-action': 'applyTeamFixtureFilter', 'data-arg': arg
    }, tmEl('span', { class: 'cal-list-main' }, tmEl('strong'), tmEl('span')), side);
    button.querySelector('strong').textContent = main;
    button.querySelector('.cal-list-main > span').textContent = sub;
    return button;
  };
  if (showGrid) {
    if (!tmFilterMonth) {
      const anchor = view.mode === 'date' && view.value ? view.value : view.mode === 'week' && view.value ? view.value
        : (results ? days.at(-1) : days.find(day => day >= today)) || today;
      tmFilterMonth = anchor.slice(0, 7);
    }
    options.replaceChildren(...tmFilterGrid(target, mode, today, days, view));
    return;
  }
  const groups = tmFixtureGroups(today, target);
  const allDays = Object.keys(groups).sort().filter(day => results ? day <= today : day >= today);
  if (mode === 'week') {
    const count = day => (groups[day] || []).length;
    const thisWeek = tmFixtureWeek(today);
    const list = [];
    if (allDays.length) {
      const lo = tmFixtureWeek(allDays[0]);
      const hi = tmFixtureWeek(allDays.at(-1));
      if (results) for (let monday = hi; monday >= lo && list.length < 80; monday = tmOffsetDay(monday, -7)) list.push(monday);
      else for (let monday = thisWeek; monday <= hi && list.length < 80; monday = tmOffsetDay(monday, 7)) list.push(monday);
    }
    const rows = list.map(monday => {
      const sunday = tmOffsetDay(monday, 6);
      const total = allDays.filter(day => day >= monday && day <= sunday).reduce((sum, day) => sum + count(day), 0);
      const offset = Math.round((Date.parse(monday) - Date.parse(thisWeek)) / 604800000);
      const label = offset === 0 ? 'Tuần này' : offset === 1 ? 'Tuần sau' : offset === 2 ? 'Tuần kế tiếp' : offset > 2 ? `${offset} tuần nữa`
        : offset === -1 ? 'Tuần trước' : `${-offset} tuần trước`;
      const side = tmEl('span', { class: 'cal-list-meta' });
      side.textContent = total ? `${total} trận` : 'Không có trận';
      return row(monday, label, `${shortDate(monday)} – ${shortDate(sunday)}`, side, view.mode === 'week' && view.value === monday, !total);
    });
    const link = tmEl('button', { type: 'button', class: 'cal-link', 'data-action': 'setTeamFixtureWeekGrid', 'data-arg': 'true' });
    link.textContent = 'Chọn tuần khác trong lịch';
    options.replaceChildren(tmEl('div', { class: 'cal-list', role: 'list' }, ...rows), tmEl('div', { class: 'cal-foot' }, link));
    return;
  }
  const rounds = {};
  for (const day of allDays) for (const { match, timestamp } of groups[day]) {
    if (!match.round || !String(match.round).trim()) continue;
    const item = rounds[match.round] ||= { key: match.round, from: day, to: day, first: timestamp };
    if (day < item.from) item.from = day;
    if (day > item.to) item.to = day;
    item.first = Math.min(item.first, timestamp);
  }
  const list = Object.values(rounds).sort((a, b) => results ? b.first - a.first : a.first - b.first);
  if (!list.length) {
    const hint = tmEl('div', { class: 'cal-hint' });
    hint.textContent = 'Chưa có thông tin vòng đấu.';
    options.replaceChildren(hint);
    return;
  }
  const badge = { live: 'Đang diễn ra', next: 'Sắp tới', done: 'Đã kết thúc' };
  const selectedRound = state[results ? 'selectedResultsRound' : 'selectedFixturesRound'];
  options.replaceChildren(tmEl('div', { class: 'cal-list cal-round-list', role: 'list' }, ...list.map(item => {
    const status = results && item.to < today ? 'done' : item.from <= today ? 'live' : 'next';
    const side = tmEl('span', { class: `cal-badge ${status}` });
    side.textContent = badge[status];
    return row(item.key, formatRoundName(item.key), item.from === item.to ? shortDate(item.from) : `${shortDate(item.from)} – ${shortDate(item.to)}`,
      side, state[`${target}ViewMode`] === 'round' && selectedRound === item.key, false);
  })));
}

function setTeamFixtureWeekGrid(on) {
  tmWeekGrid = String(on) === 'true';
  tmFilterMonth = '';
  setTeamFixtureFilterMode('week');
}

function applyTeamFixtureFilter(value) {
  const target = activeTeamMatchTarget();
  if (!target) return;
  const view = teamMatchViews[target];
  const results = target === 'results';
  const switchView = results ? switchResultsViewMode : switchFixturesViewMode;
  view.expanded = false;
  state[view.selectedDay] = null;
  if (teamFixtureFilterMode === 'round') {
    state[results ? 'selectedResultsRound' : 'selectedFixturesRound'] = String(value);
    switchView('round');
  } else {
    view.mode = teamFixtureFilterMode;
    view.value = value;
    switchView('date');
  }
  teamFilterElement(target, 'toggle').focus();
}

function resetTeamFixtureFilter() {
  teamFixtureFilterMode = 'date';
  applyTeamFixtureFilter('');
}

function toggleTeamFixtureFilter() {
  const target = activeTeamMatchTarget();
  if (!target) return;
  const panel = teamFilterElement(target, 'panel');
  if (!panel.hidden) {
    closeTeamFixtureFilter(target);
    teamFilterElement(target, 'toggle').focus();
    return;
  }
  panel.hidden = false;
  tmFilterMonth = '';
  tmWeekGrid = false;
  teamFilterElement(target, 'toggle').setAttribute('aria-expanded', 'true');
  setTeamFixtureFilterMode(state[`${target}ViewMode`] === 'round' ? 'round' : teamMatchViews[target].mode);
  panel.querySelector('.cal-seg-btn.active')?.focus();
}

document.addEventListener('keydown', event => {
  const target = activeTeamMatchTarget();
  if (event.key === 'Escape' && target && !teamFilterElement(target, 'panel').hidden) toggleTeamFixtureFilter();
});
document.addEventListener('click', event => {
  const target = activeTeamMatchTarget();
  if (target && event.target.isConnected && !event.target.closest('.tm-fixture-filter')) closeTeamFixtureFilter(target);
});

function teamFixtureScrollOffset(target) {
  const banner = document.querySelector('.vne-league-banner');
  const controls = document.getElementById(teamMatchViews[target].strip).closest('.tm-fixture-controls');
  return (banner?.offsetHeight || 0) + (controls?.offsetHeight || 0);
}

function revealTeamFixtureDate(target) {
  const strip = document.getElementById(teamMatchViews[target].strip);
  const active = strip.querySelector('[aria-current="date"]');
  if (!active) return;
  const bounds = strip.getBoundingClientRect();
  const button = active.getBoundingClientRect();
  const delta = button.left < bounds.left ? button.left - bounds.left : Math.max(0, button.right - bounds.right);
  if (delta) strip.scrollLeft += delta;
}

// Đồng bộ ngày đang chọn với nhóm trận đang đọc khi cuộn.
let tmFixtureScrollPending = false;
window.addEventListener('scroll', () => {
  const target = activeTeamMatchTarget();
  if (tmFixtureScrollPending || !target || state[`${target}ViewMode`] !== 'date') return;
  tmFixtureScrollPending = true;
  requestAnimationFrame(() => {
    tmFixtureScrollPending = false;
    if (target !== activeTeamMatchTarget() || state[`${target}ViewMode`] !== 'date') return;
    const { list, strip, selectedDay } = teamMatchViews[target];
    const sections = [...document.getElementById(list).querySelectorAll('[data-team-day]')];
    const offset = teamFixtureScrollOffset(target) + 1;
    const section = sections.filter(node => node.getBoundingClientRect().top <= offset).pop() || sections[0];
    if (!section || state[selectedDay] === section.dataset.teamDay) return;
    state[selectedDay] = section.dataset.teamDay;
    document.getElementById(strip).querySelectorAll('[data-date]').forEach(button => {
      const active = button.dataset.date === state[selectedDay];
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'date');
      else button.removeAttribute('aria-current');
    });
    revealTeamFixtureDate(target);
  });
}, { passive: true });
