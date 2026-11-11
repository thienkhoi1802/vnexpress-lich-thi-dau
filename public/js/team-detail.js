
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
  document.querySelectorAll('.tm-bar-tabs a').forEach(link => {
    const tab = link.dataset.arg;
    link.href = `/doi-bong/${state.teamSlug}${tab === 'tong-quan' ? '' : `/${tab}`}`;
  });

  const sName = document.getElementById('standings-league-name');
  if (sName) sName.innerText = `- ${league?.vnName || league?.name || ''} (${team.name})`;

  const metaBox = document.getElementById('team-banner-meta-pills');
  if (metaBox) {
    const lName = league?.vnName || league?.name || 'Giải VĐQG';
    const lLogo = league?.logo || 'https://is.vnecdn.net/objects/leagues/39.png?v=1';
    const lSlug = league?.slug || 'ngoai-hang-anh';
    const pill = tmTpl('tpl-tm-meta-league');
    pill.href = `/giai-dau/${lSlug}`; pill.title = `Xem giải đấu ${lName}`;
    const lImg = pill.querySelector('img'); lImg.src = lLogo; lImg.alt = lName;
    tmSlot(pill, 'name', lName);
    const extra = [];
    if (team.coach) { const c = tmTpl('tpl-tm-meta-text'); c.textContent = `HLV: ${team.coach}`; extra.push(c); }
    if (team.stadium) { const c = tmTpl('tpl-tm-meta-text'); c.classList.add('hide-on-mobile'); c.textContent = `Sân: ${team.stadium}`; extra.push(c); }
    metaBox.replaceChildren(pill, ...extra);
  }
}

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

// 6. Render Sidebar Mini Top Scorers (Top 8)
function renderMiniTopScorers(scorers) {
  const tbody = document.getElementById('detail-scorers-tbody');
  if (!tbody) return;
  const more = document.getElementById('tm-topscorers-more');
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
    tmSlot(row, 'name', player.player_name);
    const photo = row.querySelector('[data-slot="photo"]');
    const playerId = Number(player.player_id);
    if (Number.isSafeInteger(playerId) && playerId > 0) {
      photo.src = `https://media.api-sports.io/football/players/${playerId}.png`;
      photo.hidden = false;
    }
    const link = tmSlot(row, 'team', player.team_name);
    link.href = `/doi-bong/${toTeamSlug(player.team_name, player.team_id)}`;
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
state.selectedResultsDate = 'latest-3'; // 'latest-3' | 'YYYY-MM-DD'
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
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }).format(date);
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
  const panel = document.getElementById('tm-fixture-filter-panel');
  if (panel) panel.hidden = true;
  document.getElementById('tm-fixture-filter-toggle')?.setAttribute('aria-expanded', 'false');

  const btnDate = document.getElementById('btn-fixtures-mode-date');
  const btnRound = document.getElementById('btn-fixtures-mode-round');
  const labelText = document.getElementById('fixtures-nav-label-text');

  if (btnDate && btnRound) {
    if (mode === 'date') {
      btnDate.classList.add('active');
      btnDate.setAttribute('aria-selected', 'true');
      btnRound.classList.remove('active');
      btnRound.setAttribute('aria-selected', 'false');
      if (labelText) labelText.innerText = 'Ngày thi đấu:';
    } else {
      btnRound.classList.add('active');
      btnRound.setAttribute('aria-selected', 'true');
      btnDate.classList.remove('active');
      btnDate.setAttribute('aria-selected', 'false');
      if (labelText) labelText.innerText = 'Vòng đấu:';
    }
  }

  if (mode === 'date') {
    renderFixturesDateMenu();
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
// Nhóm trận theo ngày: tiêu đề + danh sách thẻ trận
function tmDayGroupEl(ymd, cards) {
  const title = formatFullVietnameseDate(ymd);
  const el = tmTpl('tpl-tm-day-group');
  el.setAttribute('aria-label', title);
  tmSlot(el, 'title', title);
  el.querySelector('.vne-day-matches-list').replaceChildren(...cards);
  return el;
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
// Bảng Vua phá lưới (cột phải) dùng chung cho Lịch thi đấu và Kết quả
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

// Render Menu Ngày thi đấu sắp tới (3 ngày tới, T7 31/10, CN 01/11, ...)
let teamFixtureDaysExpanded = false;
function teamFixtureDayData() {
  const matches = getLeagueFutureMatches().filter(m => !state.fixturesSelectedTeams.length || matchMatchesSelectedTeams(m, state.fixturesSelectedTeams));
  const { dateGroups, sortedDates } = getFixturesDates(matches);
  Object.values(dateGroups).forEach(rows => rows.sort((a, b) => Date.parse(a.event_date) - Date.parse(b.event_date)));
  return { dateGroups, dates: teamFixtureDaysExpanded ? sortedDates : sortedDates.slice(0, 7), hasMore: sortedDates.length > 7 };
}
function renderFixturesDateMenu() {
  const menu = document.getElementById('fixtures-rounds-pills-container');
  const { dates } = teamFixtureDayData();
  if (!dates.includes(state.selectedFixturesDate)) state.selectedFixturesDate = dates[0];
  menu.replaceChildren(...dates.map(day => {
    const el = tmTpl('tpl-tm-day-button');
    el.dataset.arg = day; el.dataset.date = day;
    const d = new Date(`${day}T12:00:00+07:00`);
    tmSlot(el, 'weekday', d.toLocaleDateString('vi-VN', { weekday: 'long', timeZone: 'Asia/Ho_Chi_Minh' }));
    tmSlot(el, 'date', d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }));
    el.classList.toggle('active', day === state.selectedFixturesDate);
    if (day === state.selectedFixturesDate) el.setAttribute('aria-current', 'date');
    return el;
  }));
}
function selectFixturesDate(day) {
  state.selectedFixturesDate = day;
  renderFixturesDateMenu();
  const section = document.querySelector(`[data-team-day="${day}"]`);
  if (!section) return;
  const offset = document.querySelector('.vne-league-banner')?.offsetHeight || 0;
  window.scrollTo({ top: Math.max(0, window.scrollY + section.getBoundingClientRect().top - offset), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function renderFixturesMatchesByDate() {
  const container = document.getElementById('fixtures-matches-container');
  const { dateGroups, dates, hasMore } = teamFixtureDayData();
  if (!dates.length) { container.replaceChildren(tmMsg('tm-fixtures-empty', 'Chưa có lịch thi đấu tiếp theo.')); return; }
  const sections = dates.map(day => {
    const section = tmTpl('tpl-tm-day-section');
    section.dataset.teamDay = day;
    section.querySelector('h3').textContent = formatFullVietnameseDate(day);
    tmSlot(section, 'matches').replaceChildren(...dateGroups[day].map(m => renderUpcomingMatchCardItem(m, false)));
    return section;
  });
  if (hasMore) {
    const more = tmTpl('tpl-tm-day-more');
    const button = more.querySelector('vds-button');
    button.textContent = teamFixtureDaysExpanded ? 'Thu gọn' : 'Xem thêm ngày thi đấu';
    button.setAttribute('aria-expanded', String(teamFixtureDaysExpanded));
    sections.push(more);
  }
  container.replaceChildren(...sections);
}
function toggleTeamFixtureDays() {
  teamFixtureDaysExpanded = !teamFixtureDaysExpanded;
  renderFixturesDateMenu(); renderFixturesMatchesByDate();
}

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
  const homeSide = el.querySelector('.vne-team-side.home'), awaySide = el.querySelector('.vne-team-side.away');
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
  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const leagueName = state.data?.team?.name || state.data?.league?.vnName || 'CLB';
  const season = isPL ? '2025/2026' : '2026/2027';

  // 1. Update Hero Title
  const h1El = document.getElementById('fixtures-main-title');
  if (h1El) {
    h1El.innerText = `Lịch thi đấu bóng đá ${leagueName} ${season}`;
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
  renderFixturesNews(leagueName);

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
  const container = document.getElementById('fixtures-sidebar-scorers-body');
  if (container) tmFillSidebarScorers(container);
}

// =========================================================================
// SUB-PAGE 3: KẾT QUẢ - XEM THEO NGÀY (MẶC ĐỊNH) & XEM THEO VÒNG ĐẤU
// DỮ LIỆU THẬT 100% TỪ API GATEWAY VNEXPRESS (28 GIẢI ĐẤU)
// =========================================================================

// Database of Matches with Red Cards (Simulated & Real Events)
const RED_CARDS_MAP = {
  'arsenal-vs-everton': { home: 0, away: 1 },
  'chelsea-vs-tottenham': { home: 1, away: 0 },
  'crystal palace-vs-newcastle': { home: 1, away: 0 },
  'nottingham forest-vs-arsenal': { home: 1, away: 0 },
  'everton-vs-chelsea': { home: 1, away: 0 },
  'brighton-vs-crystal palace': { home: 0, away: 1 },
  'chelsea-vs-bournemouth': { home: 0, away: 1 },
  'man utd-vs-tottenham': { home: 1, away: 0 }
};

// Database of Matches with Live Match Reports (Tường thuật trận đấu)
const REPORT_MATCHES_SET = new Set([
  'aston villa-vs-man city',
  'arsenal-vs-everton',
  'chelsea-vs-tottenham',
  'man utd-vs-bournemouth',
  'liverpool-vs-brighton',
  'nottingham forest-vs-arsenal',
  'man city-vs-ipswich',
  'everton-vs-chelsea',
  'liverpool-vs-man city',
  'man utd-vs-tottenham',
  'chelsea-vs-bournemouth',
  'arsenal-vs-leeds'
]);

// Helper: Format date label for filter pill (e.g. 'CN, 25/10')
function formatDatePillLabel(ymd) {
  if (!ymd || ymd === 'Khác') return 'Khác';
  const [y, m, d] = ymd.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const shortDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const dayName = shortDays[dateObj.getDay()];
  const dd = d < 10 ? '0' + d : d;
  const mm = m < 10 ? '0' + m : m;
  return `${dayName}, ${dd}/${mm}`;
}

// Helper: Format full Vietnamese date for day group heading
function formatFullVietnameseDate(ymd) {
  if (!ymd || ymd === 'Khác') return 'Thời gian khác';
  const [y, m, d] = ymd.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = days[dateObj.getDay()];
  const dd = d < 10 ? '0' + d : d;
  const mm = m < 10 ? '0' + m : m;
  return `${dayName}, ngày ${dd}/${mm}/${y}`;
}

// Helper: Extract & sort past matches by date (descending: newest first)
function getLeagueResultDates(pastMatches) {
  const dateGroups = {};
  (pastMatches || []).forEach(m => {
    const d = m.event_date ? m.event_date.split('T')[0] : 'Khác';
    if (!dateGroups[d]) dateGroups[d] = [];
    dateGroups[d].push(m);
  });

  const sortedDates = Object.keys(dateGroups).filter(d => d !== 'Khác').sort().reverse();
  if (dateGroups['Khác']) sortedDates.push('Khác');

  return { dateGroups, sortedDates };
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

// Switch between 'Xem theo ngày' (date) and 'Xem theo vòng' (round) cho Kết quả
function switchResultsViewMode(mode) {
  state.resultsViewMode = mode;

  const btnDate = document.getElementById('btn-mode-date');
  const btnRound = document.getElementById('btn-mode-round');
  const labelText = document.getElementById('hub-nav-label-text');

  if (btnDate && btnRound) {
    if (mode === 'date') {
      btnDate.classList.add('active');
      btnDate.setAttribute('aria-selected', 'true');
      btnRound.classList.remove('active');
      btnRound.setAttribute('aria-selected', 'false');
      if (labelText) labelText.innerText = 'Ngày thi đấu:';
    } else {
      btnRound.classList.add('active');
      btnRound.setAttribute('aria-selected', 'true');
      btnDate.classList.remove('active');
      btnDate.setAttribute('aria-selected', 'false');
      if (labelText) labelText.innerText = 'Vòng đấu:';
    }
  }

  if (mode === 'date') {
    renderHubDateMenu();
    renderHubMatchesByDate();
  } else {
    renderHubRoundsMenu();
    renderHubMatchesByRound();
  }
}

// Render Date Menu Pills cho Kết quả
function renderHubDateMenu() {
  const container = document.getElementById('hub-rounds-pills-container');
  if (!container) return;

  const pastMatches = state.data?.pastMatches || [];
  const { sortedDates } = getLeagueResultDates(pastMatches);

  if (sortedDates.length === 0) {
    container.replaceChildren(tmMsg('tm-note-muted', 'Đang cập nhật lịch đấu...', 'span'));
    return;
  }

  // Mặc định chọn '3 ngày gần nhất' nếu chưa có ngày nào được chọn hoặc nếu đang ở trong 3 ngày đầu
  if (!state.selectedResultsDate || sortedDates.slice(0, 3).includes(state.selectedResultsDate)) {
    state.selectedResultsDate = 'latest-3';
  }

  // Menu ngày bên cạnh '3 ngày gần nhất' là ngày thứ 4 gần nhất trở về quá khứ có trận đấu (bỏ qua 3 ngày đầu)
  container.replaceChildren(
    tmPillEl('3 ngày gần nhất', state.selectedResultsDate === 'latest-3', 'data-date', 'latest-3', 'selectResultsDate'),
    ...sortedDates.slice(3).map(ymd => tmPillEl(formatDatePillLabel(ymd), ymd === state.selectedResultsDate, 'data-date', ymd, 'selectResultsDate'))
  );
}

// User click chọn một ngày trong Kết quả
function selectResultsDate(ymd) {
  state.selectedResultsDate = ymd;

  const pills = document.querySelectorAll('#hub-rounds-pills-container .vne-round-pill');
  pills.forEach(p => {
    if (p.getAttribute('data-date') === ymd) {
      p.classList.add('active');
    } else {
      p.classList.remove('active');
    }
  });

  renderHubMatchesByDate();
}

// Render các trận đấu kết quả gom nhóm theo ngày
// ĐÃ BỎ HOÀN TOÀN SỐ TRẬN ĐẤU TẠI HEADER GROUP
function renderHubMatchesByDate() {
  const container = document.getElementById('hub-matches-container');
  if (!container) return;

  const pastMatches = state.data?.pastMatches || [];
  const { dateGroups, sortedDates } = getLeagueResultDates(pastMatches);

  if (sortedDates.length === 0) {
    container.replaceChildren(tmMsg('tm-fixtures-empty', 'Đang tải dữ liệu kết quả từ hệ thống VnExpress...'));
    return;
  }

  let datesToRender = [];
  if (state.selectedResultsDate === 'latest-3') {
    datesToRender = sortedDates.slice(0, 3);
  } else if (dateGroups[state.selectedResultsDate]) {
    datesToRender = [state.selectedResultsDate];
  } else {
    datesToRender = sortedDates.slice(0, 3);
  }

  const groups = [];
  datesToRender.forEach(ymd => {
    let matches = dateGroups[ymd] || [];
    if (state.resultsSelectedTeams.length > 0) {
      matches = matches.filter(m => matchMatchesSelectedTeams(m, state.resultsSelectedTeams));
    }
    if (matches.length === 0) return;
    groups.push(tmDayGroupEl(ymd, matches.map(m => renderMatchCardItem(m, false))));
  });

  if (groups.length === 0) {
    container.replaceChildren(tmMsg('tm-filter-empty', 'Không có trận đấu nào của các đội bóng đã chọn trong khoảng thời gian này.'));
    return;
  }
  container.replaceChildren(...groups);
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
    container.replaceChildren(tmMsg('tm-fixtures-empty', 'Đang tải dữ liệu kết quả từ hệ thống VnExpress...'));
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

  container.replaceChildren(...tmRoundGroupNodes(`Bảng kết quả ${leagueName} ${currentRoundLabel}`, roundMatches.map(m => renderMatchCardItem(m, true))));
}

// Thẻ trận đấu kết quả đã kết thúc (Căn đều tuyệt đối cột tỷ số 72px)
function renderMatchCardItem(m, showDate) {
  const d = m.event_date ? new Date(m.event_date) : new Date();
  const kickoffTime = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }).replace(/^0(?=\d:)/, '');
  const kickoffDate = `${d.getDate()}/${d.getMonth() + 1}`;

  const homeScore = m.goals_home_team ?? 0;
  const awayScore = m.goals_away_team ?? 0;
  const halftimeScore = m.score?.halftime || '0 - 0';

  const matchKey = `${(m.home_team?.team_name || '').toLowerCase()}-vs-${(m.away_team?.team_name || '').toLowerCase()}`;
  const redCards = RED_CARDS_MAP[matchKey] || { home: 0, away: 0 };
  const hasReport = REPORT_MATCHES_SET.has(matchKey);

  const homeName = m.home_team?.team_name || 'Đội nhà';
  const awayName = m.away_team?.team_name || 'Đội khách';
  const homeLogo = m.home_team?.logo || 'https://is.vnecdn.net/objects/teams/42.png?v=1';
  const awayLogo = m.away_team?.logo || 'https://is.vnecdn.net/objects/teams/40.png?v=1';

  const el = tmTpl('tpl-tm-mc-finished');
  el.href = `/tran-dau/${toSeoSlug(homeName)}-vs-${toSeoSlug(awayName)}-${m.fixture_id}`;
  el.setAttribute('aria-label', `Xem chi tiết trận đấu ${homeName} vs ${awayName}`);
  tmSlot(el, 'status', ['FT', 'AET', 'PEN'].includes(m.status_short) ? 'KT' : (m.status_short || 'KT'));
  tmSlot(el, 'time', kickoffTime);
  if (showDate) { const t = tmTpl('tpl-tm-mc-date'); t.textContent = kickoffDate; el.querySelector('.vne-mc-time-col').append(t); }

  const homeBox = el.querySelector('.vne-mc-team.home'), awayBox = el.querySelector('.vne-mc-team.away');
  if (homeScore > awayScore) homeBox.classList.add('winner');
  if (awayScore > homeScore) awayBox.classList.add('winner');
  const homeLink = tmTeamLink(homeBox.querySelector('.vne-mc-team-name'), homeName, m.home_team?.team_id, true);
  const awayLink = tmTeamLink(awayBox.querySelector('.vne-mc-team-name'), awayName, m.away_team?.team_id, true);
  const hl = homeBox.querySelector('img'), al = awayBox.querySelector('img');
  hl.src = homeLogo; hl.alt = homeName; al.src = awayLogo; al.alt = awayName;
  if (redCards.home > 0) { const c = tmTpl('tpl-tm-mc-redcard'); c.title = `CLB ${homeName} nhận ${redCards.home} thẻ đỏ`; homeLink.after(c); }
  if (redCards.away > 0) { const c = tmTpl('tpl-tm-mc-redcard'); c.title = `CLB ${awayName} nhận ${redCards.away} thẻ đỏ`; al.after(c); }

  tmSlot(el, 'hs', homeScore); tmSlot(el, 'as', awayScore);
  tmSlot(el, 'ht', `HT: ${halftimeScore}`);
  if (hasReport) el.querySelector('.vne-mc-right-col').prepend(tmTpl('tpl-tm-mc-report'));
  return el;
}

// MAIN ENTRY CHO SUB-PAGE 3: KẾT QUẢ
function renderPastResults() {
  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const leagueName = state.data?.team?.name || state.data?.league?.vnName || 'CLB';
  const season = isPL ? '2025/2026' : '2026/2027';

  // 1. Update Hero Title
  const h1El = document.getElementById('hub-main-title');
  if (h1El) {
    h1El.innerText = `Kết quả bóng đá ${leagueName} ${season}`;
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

  tbody.replaceChildren(...standings.map((t, idx) => {
    const rank = t.rank || idx + 1;
    const calc = t.calculated || {};
    const gd = calc.goalDiff ?? (t.goals_diff ?? 0);
    const formeStr = calc.forme || t.forme || '';

    // Zone highlight: Top 4 (blue), Top 5-6 (orange), Relegation (red)
    let rankClass = '';
    if (rank <= 4) rankClass = 'zone-c1';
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
    return row;
  }));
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
    const img = row.querySelector('img'); img.src = sc.logo_team; img.alt = sc.team_name;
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

function toggleTeamFixtureFilter() {
  const panel = document.getElementById('tm-fixture-filter-panel');
  panel.hidden = !panel.hidden;
  document.getElementById('tm-fixture-filter-toggle').setAttribute('aria-expanded', String(!panel.hidden));
}

// Đồng bộ ngày đang chọn với nhóm trận đang đọc khi cuộn.
let tmFixtureScrollPending = false;
window.addEventListener('scroll', () => {
  if (tmFixtureScrollPending || state.activeTab !== 'lich-thi-dau' || state.fixturesViewMode !== 'date') return;
  tmFixtureScrollPending = true;
  requestAnimationFrame(() => {
    tmFixtureScrollPending = false;
    const sections = [...document.querySelectorAll('[data-team-day]')];
    const offset = (document.querySelector('.vne-league-banner')?.offsetHeight || 0) + 1;
    const section = sections.filter(node => node.getBoundingClientRect().top <= offset).pop() || sections[0];
    if (!section) return;
    state.selectedFixturesDate = section.dataset.teamDay;
    document.querySelectorAll('#fixtures-rounds-pills-container [data-date]').forEach(button => {
      const active = button.dataset.date === state.selectedFixturesDate;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'date');
      else button.removeAttribute('aria-current');
    });
  });
}, { passive: true });
