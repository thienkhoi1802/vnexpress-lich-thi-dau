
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


function getMatchBroadcast(match) {
  // Chỉ dùng kênh biên tập viên đã chọn trong sheet (server gắn vào match.channels / match.broadcast)
  return match.broadcast || (match.channels && match.channels[0]) || null;
}

// Realtime dynamic date (GMT+7)
// Múi giờ cố định GMT+7 cho mọi độc giả (không phụ thuộc múi giờ máy)
function vnNow() { return new Date(Date.now() + 7 * 3600 * 1000); } // đọc bằng getUTC*
function getClientTodayYmd() {
  return vnNow().toISOString().slice(0, 10);
}
let TODAY_DATE = getClientTodayYmd();
let liveAvailability = { day: null, count: 0 };
window.history.scrollRestoration = 'manual';

// Standard VDS Date & Time Formatters (Follows https://vnexpress-design-system.vne-designops.workers.dev/content/time/)
function formatTemplateDateTime(eventDateStr) {
  if (window.vdsFormatDateTime) {
    return window.vdsFormatDateTime(eventDateStr);
  }
  if (!eventDateStr) return '';
  const d = new Date(eventDateStr);
  if (isNaN(d.getTime())) return eventDateStr;

  const dayNames = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const dayName = dayNames[d.getDay()];
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  const hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');

  return `${dayName}, ${day}/${month}/${year}, ${hours}:${minutes} (GMT+7)`;
}

// Match Item Time Formatter: "16/10, 2:00"
function formatMatchItemTime(eventDateStr) {
  if (window.vdsFormatMatchItemTime) {
    return window.vdsFormatMatchItemTime(eventDateStr);
  }
  if (!eventDateStr) return '';
  const d = new Date(eventDateStr);
  if (isNaN(d.getTime())) return eventDateStr;

  const day = d.getDate();
  const month = d.getMonth() + 1;
  const hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');

  return `${day}/${month}, ${hours}:${minutes}`;
}

function formatTemplateDateOnly(dateStr) {
  if (!dateStr) return '';
  const dayKey = dateStr.includes('T') ? window.vdsFixtureDay(dateStr) : dateStr;
  const d = new Date(`${dayKey}T00:00:00Z`);
  if (isNaN(d.getTime())) return dateStr;

  const dayNames = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const dayName = dayNames[d.getUTCDay()];
  const day = d.getUTCDate();
  const month = d.getUTCMonth() + 1;
  const year = d.getUTCFullYear();

  return `${dayName}, ${day}/${month}/${year}`;
}

// Detect initial mode from independent SEO URL or query param
function detectInitialMode() {
  const path = window.location.pathname.toLowerCase();
  const urlParams = new URLSearchParams(window.location.search);
  const modeParam = urlParams.get('mode');

  if (path === '/ket-qua' || path === '/ket-qua-bong-da' || modeParam === 'past') {
    return 'past';
  } else if (path === '/live' || modeParam === 'live') {
    return 'live';
  } else {
    return 'future';
  }
}

// Application State
const state = {
  currentMode: detectInitialMode(), // 'future' | 'past' | 'live'
  selectedDate: TODAY_DATE, // Active 'Hôm nay' immediately on access
  selectedLeague: null,
  selectedLeagues: [], // lọc nhiều giải (nút "Lọc các giải yêu thích")
  selectedTeam: null,
  selectedTeams: [],
  teamFilterOpen: false,
  teamFilterQuery: '',
  teamFilterMode: 'search',
  teamFilterLeague: null,
  teamFilterPopularOpen: false,
  teamFilterFavOpen: false,
  teamFilterTeamsOnly: false,
  teamFilterAnimateFrom: null,
  undoFavs: [],
  teamFilterLimit: 40,
  searchQuery: '',
  newsPage: 1,
  newsLimit: 20,
  filterPickerType: 'leagues',
  favMode: false,
  matchStatus: 'all',   // 'all' | 'live' | 'soon' (trong vòng 2h trước giờ đá)
  pickerExpand: { teams: false, leagues: false },
  rangeType: 'day',     // 'day' | 'date' (một ngày xa cửa sổ) | 'weekend' | 'week' | 'round'
  rangeOffset: 0,       // lệch theo tuần so với tuần hiện tại
  rangeRound: null,
  rounds: [],
  rangeSub: '',
  matchDays: null,      // { 'YYYY-MM-DD': số trận } theo bộ lọc hiện tại
  matchDaysKey: '',
  config: null,
  allFixtures: [],
  schedule: { matches: null, loadedAt: 0, day: TODAY_DATE, initial: true, todayFinished: false, loading: false, error: false, renderKey: '', focusDate: null, pastDays: 7 },
  standingsMap: {},
  liveMatches: []
};

// ---------------- Đội của tôi (theo dõi đội yêu thích, lưu localStorage) ----------------
const FAV_STORAGE_KEY = 'vne_fav_teams';
function isScheduleView() {
  return ['future', 'past'].includes(state.currentMode) && state.rangeType !== 'date';
}
function loadFavTeams() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.map(Number).filter(Number.isFinite) : [];
  } catch (e) { return []; }
}
function saveFavTeams(ids) {
  try { localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(ids)); } catch (e) { /* bỏ qua */ }
}
state.favTeams = loadFavTeams();
// Đội yêu thích đổi ở trang giải đấu (tab khác): tải lại danh sách
window.addEventListener('storage', event => {
  if (event.key !== FAV_STORAGE_KEY && event.key !== null) return;
  const updateGroup = favoritesFilterActive();
  state.favTeams = loadFavTeams();
  if (updateGroup && (state.selectedTeams.length !== state.favTeams.length || state.favTeams.some(id => !state.selectedTeams.includes(id)))) {
    applyTeamIds(state.favTeams, { keepDate: true, favoriteGroup: true });
    return;
  }
  if (typeof renderLeagueTabs === 'function') renderLeagueTabs();
});
function isFavTeam(id) { return state.favTeams.includes(Number(id)); }
function mobileScheduleFavorites() {
  return state.currentMode === 'future' && filterIsMobile();
}

function applyFavFilter(list) {
  if (!state.favMode) return list;
  const ids = new Set(state.selectedTeams.map(scheduleTeamId));
  return list.filter(match => [match.home_team?.team_id, match.away_team?.team_id].some(id => ids.has(scheduleTeamId(id))));
}

async function fetchTeamFilterFixtures(params) {
  if (!state.favMode) return fetchFixtures(params);
  const ids = [...new Set(state.selectedTeams.map(scheduleTeamId))];
  const lists = await Promise.all(ids.map(id => {
    const query = new URLSearchParams(params);
    query.set('team_id', id);
    return fetchFixtures(query);
  }));
  return [...new Map(lists.flat().map(match => [match.fixture_id, match])).values()];
}
// Đội yêu thích đổi: vẽ lại danh sách trận để cập nhật đánh dấu và nhóm ghim
function refreshFavMatches() {
  if (typeof renderMatches !== 'function' || !state.config || state.schedule?.loading) return;
  const top = window.scrollY;
  renderMatches();
  window.scrollTo({ top });
}
function toggleFavTeam(teamId, { notify = true, afterLogin = () => toggleFavTeam(teamId, { notify }) } = {}) {
  const id = Number(teamId);
  if (!Number.isFinite(id) || id <= 0) return;
  const removing = isFavTeam(id);
  if (!removing && !window.vneAuth?.loggedIn) {
    window.vneAuth?.requireLogin(() => {
      if (!isFavTeam(id)) afterLogin();
    }, 'favoriteTeam');
    return false;
  }
  const index = state.favTeams.indexOf(id);
  const updateGroup = favoritesFilterActive();
  state.favTeams = removing ? state.favTeams.filter(x => x !== id) : [...state.favTeams, id];
  saveFavTeams(state.favTeams);
  refreshFavMatches();
  if (notify && state.teamFilterOpen) {
    const message = `Đã ${removing ? 'bỏ theo dõi' : 'theo dõi'} ${favTeamPool().find(team => Number(team.id) === id)?.name || 'đội'}`;
    showUndoToast(message, removing ? [id] : [], removing ? 'negative' : 'positive', { index, updateGroup });
  }
  if (updateGroup) applyTeamIds(state.favTeams, { keepDate: true, favoriteGroup: true });
  else renderLeagueTabs();
  window.ltdRailRender?.();
  if (state.teamFilterOpen) renderTeamFilter(teamId, 'star');
  if (document.getElementById('modal-filter-picker').classList.contains('open')) renderFilterPickerOptions();
  return true;
}

let filterPickerTrigger = null;
let filterPickerBodyOverflow = '';
let fixturesRequestId = 0;
let scheduleSections = [];
let scheduleScrollFrame = 0;
let scheduleScrollTarget = null;
let scheduleRenderId = 0;
let scheduleYesterdayTimer;
let schedulePageTopVersion = 0;
let scheduleDayObserver;
const pendingScheduleDays = new WeakMap();
let scheduleFirstRenderPending = true;
let scheduleControlsScrollY = 0;
let scheduleControlsUserScroll = false;

// Initialize
async function initApp() {
  if (window.lucide) lucide.createIcons();
  if (isScheduleView()) window.scrollTo({ top: 0, behavior: 'instant' });
  setupEventListeners();

  const headerDateEl = document.getElementById('current-datetime-display');
  function updateHeaderClock() {
    if (headerDateEl) {
      headerDateEl.innerText = formatTemplateDateTime(new Date().toISOString());
    }
  }
  updateHeaderClock();
  setInterval(() => {
    updateHeaderClock();
    if (isScheduleView() && state.config && document.visibilityState === 'visible') {
      if (!state.schedule.loading && (getClientTodayYmd() !== TODAY_DATE || Date.now() - state.schedule.loadedAt >= 60000)) loadFixtures();
      return;
    }
    if (document.visibilityState === 'visible' && state.currentMode !== 'past' && state.config) {
      if (state.currentMode === 'live') { loadFixtures(); return; }
      renderMatches();
    }
  }, 30000);

  // Tự động cập nhật lại lịch thi đấu và kết quả mỗi 2 tiếng
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      loadFixtures();
    }
  }, 2 * 60 * 60 * 1000);

  updateModeUI(state.currentMode, false);
  await loadConfig();
  if (filterIsMobile() && state.favTeams.some(id => !state.config?.hotTeams?.some(team => Number(team.id) === id))) ensureAllTeams();
  if (new URLSearchParams(window.location.search).get('search') === '1') {
    openFilterPicker('leagues');
    const searchUrl = new URL(window.location.href);
    searchUrl.searchParams.delete('search');
    window.history.replaceState(window.history.state, '', searchUrl.pathname + searchUrl.search + searchUrl.hash);
  }

  // Support incoming ?team_id= or ?league_id= from Match Detail sidebar
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('team_id')) {
    state.selectedTeam = parseInt(urlParams.get('team_id'));
    if (state.currentMode !== 'future') state.selectedDate = null;
    renderSidebarFilters();
  } else if (urlParams.get('league_id')) {
    state.selectedLeague = parseInt(urlParams.get('league_id'));
    if (state.currentMode !== 'future') state.selectedDate = null;
    renderSidebarFilters();
  }

  const requestedDate = urlParams.get('date');
  if (state.currentMode === 'future' && requestedDate === addDaysIso(TODAY_DATE, 1)) {
    state.selectedDate = requestedDate;
    state.schedule.focusDate = requestedDate;
    state.schedule.initial = false;
  }

  generateDateTabs();
  await Promise.all([
    loadFixtures(),
    loadStandings(),
    loadNews()
  ]);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Event Listeners
function setupEventListeners() {
  document.addEventListener('click', event => {
    if (!event.target.closest('.ltd-header-notifications')) toggleHeaderNotifications(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') toggleHeaderNotifications(false);
  });
  // Phím tắt ⌘K / Ctrl+K: mở ô tìm kiếm đội bóng, giải đấu
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  document.querySelectorAll('.vne-mod-key').forEach(k => { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });
  document.querySelectorAll('.ltd-header-search-shortcut').forEach(shortcut => { shortcut.textContent = isMac ? '⌘ D' : 'Ctrl D'; });
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && ['k', 'd'].includes(event.key.toLowerCase())) {
      event.preventDefault();
      if (state.teamFilterOpen) {
        const id = window.isFavoriteManagerInFilter?.() ? 'ltd-fav-manager-search' : 'ltd-team-filter-search';
        const field = document.getElementById(id);
        if (field?.offsetParent) { field.focus(); field.select(); }
        return;
      }
      const modal = document.getElementById('modal-filter-picker');
      if (modal.classList.contains('open')) document.getElementById('filter-picker-search').select();
      else openFilterPicker('leagues');
    }
  });
  document.getElementById('filter-picker-search').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      document.querySelector('#filter-picker-options .vne-filter-item-btn')?.click();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      document.querySelector('#filter-picker-options .vne-filter-item-btn')?.focus();
    }
  });
  document.getElementById('filter-picker-options').addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...document.querySelectorAll('#filter-picker-options .vne-filter-item-btn, #filter-picker-options .vne-pick-more')];
    const i = items.indexOf(document.activeElement);
    if (i === -1) return;
    event.preventDefault();
    if (event.key === 'ArrowUp' && i === 0) document.getElementById('filter-picker-search').focus();
    else items[Math.max(0, Math.min(items.length - 1, i + (event.key === 'ArrowDown' ? 2 : -2)))]?.focus();
  });
  const dateSlider = document.getElementById('date-slider-container');
  dateSlider.addEventListener('scroll', updateDateNavigation, { passive: true });
  document.querySelector('.vne-date-nav-bar').addEventListener('scroll', updateDateNavigation, { passive: true });
  window.addEventListener('resize', () => {
    if (isScheduleView()) {
      requestAnimationFrame(scrollScheduleDateIntoView);
      queueScheduleScrollSync();
    }
    else updateDateNavigation();
  });
  window.addEventListener('scroll', () => {
    syncScheduleControls();
    queueScheduleScrollSync();
  }, { passive: true });
  window.addEventListener('scrollend', event => {
    if (event.target !== document) return;
    scheduleScrollTarget = null;
    queueScheduleScrollSync();
  });
  const interruptScheduleScroll = () => {
    if (!scheduleScrollTarget) return;
    scheduleScrollTarget = null;
    window.scrollTo({ top: window.scrollY, behavior: 'instant' });
    queueScheduleScrollSync();
  };
  window.addEventListener('wheel', interruptScheduleScroll, { passive: true });
  window.addEventListener('touchstart', interruptScheduleScroll, { passive: true });
  window.addEventListener('pointerdown', interruptScheduleScroll, { passive: true });
  window.addEventListener('wheel', event => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    scheduleControlsUserScroll = true;
    if (['future', 'past'].includes(state.currentMode) && !document.body.classList.contains('is-scroll-locked')) {
      setScheduleControls(window.scrollY <= 0 && event.deltaY < 0 ? 'full' : event.deltaY > 0 ? 'timeline' : 'filters');
    }
  }, { passive: true });
  window.addEventListener('touchmove', () => { scheduleControlsUserScroll = true; }, { passive: true });
  window.addEventListener('pointerdown', event => {
    if (event.clientX >= document.documentElement.clientWidth) scheduleControlsUserScroll = true;
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) &&
        !event.target.closest('input, textarea, select, [contenteditable="true"]')) {
      scheduleControlsUserScroll = true;
      interruptScheduleScroll();
    }
  });

  document.getElementById('modal-filter-picker').addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal('modal-filter-picker');
    if (event.key !== 'Tab') return;
    const controls = [...event.currentTarget.querySelectorAll('button, input')];
    const firstControl = controls[0];
    const lastControl = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === firstControl) {
      event.preventDefault();
      lastControl.focus();
    } else if (!event.shiftKey && document.activeElement === lastControl) {
      event.preventDefault();
      firstControl.focus();
    }
  });

  document.getElementById('ltd-favorite-overflow').addEventListener('cancel', event => {
    event.preventDefault();
    toggleFavoriteTeamsMore(false);
  });

  document.getElementById('ltd-team-filter').addEventListener('cancel', event => {
    event.preventDefault();
    if (window.isFavoriteManagerInFilter?.()) closeTeamFilter();
    else if (filterIsMobile() && state.teamFilterMode !== 'search' && !(mobileScheduleFavorites() && state.teamFilterMode === 'favorites')) teamFilterBack();
    else closeTeamFilter();
  });

}

// Fetch System Configuration
async function loadConfig() {
  try {
    const res = await fetch('/api/config');
    state.config = await res.json();
    renderSidebarFilters();
  } catch (err) {
    console.error('Error loading config:', err);
  }
}

// Render Left Sidebar Leagues & Hot Teams
function renderSidebarFilters() {
  const liveFilter = document.getElementById('ltd-live-filter');
  const liveOnly = state.matchStatus === 'live';
  liveFilter.setAttribute('aria-pressed', String(liveOnly));
  liveFilter.setAttribute('aria-label', liveOnly ? 'Bỏ lọc LIVE' : 'LIVE: chỉ xem trận đang diễn ra');
  if (!state.config) return;

  const leagueListEl = document.getElementById('league-filter-list');
  const teamListEl = document.getElementById('team-filter-list');
  const q = state.searchQuery;

  // Filter leagues
  let leagues = state.config.leagues || [];
  if (q) {
    leagues = leagues.filter(l => l.name.toLowerCase().includes(q) || l.vnName.toLowerCase().includes(q) || l.country.toLowerCase().includes(q));
  }
  const visibleLeagues = leagues.slice(0, 4);
  document.getElementById('league-count-badge').innerText = `${visibleLeagues.length}/${leagues.length}`;
  document.getElementById('txt-more-leagues').innerText = `Xem thêm (${leagues.length - visibleLeagues.length} giải khác)`;
  document.getElementById('btn-toggle-more-leagues').hidden = leagues.length <= 4;

  leagueListEl.replaceChildren(...visibleLeagues.map(l => {
    const el = tpl('tpl-filter-league');
    const btn = el.querySelector('button');
    if (state.selectedLeague === l.id) btn.classList.add('active');
    btn.setAttribute('data-arg', l.id);
    const img = el.querySelector('img'); img.src = l.logo; img.alt = l.vnName;
    slot(el, 'name', l.vnName).title = l.vnName;
    slot(el, 'sub', l.country);
    return el;
  }));

  // Filter hot teams
  let teams = state.config.hotTeams || [];
  if (q) {
    teams = teams.filter(t => t.name.toLowerCase().includes(q) || t.country.toLowerCase().includes(q));
  }
  const visibleTeams = teams.slice(0, 6);
  document.getElementById('team-count-badge').innerText = `${visibleTeams.length}/${teams.length}`;
  document.getElementById('txt-more-teams').innerText = `Xem thêm (${teams.length - visibleTeams.length} đội khác)`;
  document.getElementById('btn-toggle-more-teams').hidden = teams.length <= 6;

  teamListEl.replaceChildren(...visibleTeams.map(t => {
    const isActive = state.selectedTeam === t.id;
    const el = tpl('tpl-filter-team');
    const btn = el.querySelector('button');
    if (isActive) btn.classList.add('active');
    btn.setAttribute('data-arg', t.id); btn.title = t.name; btn.setAttribute('aria-pressed', String(isActive));
    el.querySelector('img').src = t.logo;
    slot(el, 'name', t.name);
    return el;
  }));

  // Show/hide reset filter box
  const hasFilter = state.favMode || state.selectedLeagues.length > 0 || state.selectedLeague !== null || state.selectedTeam !== null || state.searchQuery !== '';
  document.getElementById('reset-filter-box').hidden = !hasFilter;

  // Also render mobile quick league chips
  renderMobileLeagueChips();
  renderLeagueTabs();
  window.ltdRailRender?.();
}

function renderLeagueTabs() {
  const container = document.getElementById('league-tabs');
  if (!container || !state.config) return;
  const mobile = filterIsMobile();

  const defaultLeagues = [
    { id: 39, label: 'Ngoại hạng Anh', short: 'NHA' },
    { id: 2, label: 'C1' },
    { id: 340, label: 'V-League' },
    { id: 140, label: 'La Liga' },
    ...(mobile ? [{ id: 135, label: 'Serie A' }] : [])
  ];
  const savedLeagueIds = mobile ? window.getFavoriteLeagueIds?.() || [] : [];
  let featuredLeagues = [
    ...savedLeagueIds.map(id => defaultLeagues.find(item => item.id === id) || {
      id, label: state.config.leagues.find(league => Number(league.id) === id)?.vnName
    }),
    ...defaultLeagues.filter(item => !savedLeagueIds.includes(item.id))
  ].map(item => ({
    ...item,
    league: state.config.leagues.find(league => league.id === item.id)
  })).filter(item => item.league).map(item => ({ ...item, label: item.label || item.league.name }));
  if (mobile) {
    const have = new Set(featuredLeagues.map(item => item.id));
    const fill = state.config.leagues.filter(league => !have.has(league.id)).map(league => ({ id: league.id, label: league.vnName || league.name, league }));
    featuredLeagues = [...featuredLeagues, ...fill].slice(0, 10);
    // Giải đang lọc giữ nguyên vị trí (không nhảy lên đầu); chỉ giải ngoài top 10 mới chen vào đầu để còn thấy chip
    const sel = state.selectedLeague !== null && !featuredLeagues.some(item => item.id === state.selectedLeague)
      && state.config.leagues.map(league => ({ id: league.id, label: league.vnName || league.name, league })).find(item => item.id === state.selectedLeague);
    if (sel) featuredLeagues = [sel, ...featuredLeagues].slice(0, 10);
  }
  const featuredIds = new Set(featuredLeagues.map(item => item.id));
  const otherLeagues = state.config.leagues.filter(league => !featuredIds.has(league.id));
  const selectedOther = otherLeagues.find(league => league.id === state.selectedLeague);

  const hideImg = src => H('img', { src, alt: '', 'data-fallback': 'hide' });
  const leagueLogo = item => {
    const image = hideImg(item.league.logo);
    if (![2, 340].includes(item.id)) return image;
    image.className = 'ltd-league-logo-full';
    return [image, H('span', { class: 'ltd-league-logo-symbol', 'aria-hidden': 'true' }, hideImg(item.league.logo))];
  };
  const tabX = () => H('span', { class: 'vne-tab-x', role: 'button', tabindex: '0', 'aria-label': 'Bỏ lọc, về mặc định', title: 'Bỏ lọc', 'data-action': 'selectLeagueTab', 'data-arg': 'null', 'data-stop': true }, '✕');
  const allTab = H('button', { type: 'button', class: `vne-league-tab ${!state.favMode && state.selectedLeague === null && state.selectedTeam === null ? 'active' : ''}`, 'aria-label': 'Tất cả', 'data-league-id': '', 'data-action': 'selectLeagueTab', 'data-arg': 'null' },
    H('i', { class: 'fa-solid fa-list ltd-fa-icon ltd-filter-all-icon', 'aria-hidden': 'true' }), H('span', { class: 'ltd-filter-label' }, 'Tất cả'));
  const quick = tplFrag('tpl-team-quick');
  const favButton = quick.querySelector('.ltd-fav-toggle');
  const searchButton = quick.querySelector('.ltd-team-search');
  const favActive = favoritesFilterActive();
  favButton.classList.toggle('active', favActive);
  favButton.setAttribute('aria-pressed', String(favActive));
  favButton.querySelector('.ltd-fa-icon').className = `${favActive ? 'fa-solid' : 'fa-regular'} fa-star ltd-fa-icon`;
  const favCount = state.favTeams.length;
  const countEl = slot(favButton, 'count', favCount ? String(favCount) : '');
  countEl.hidden = !favCount;
  favButton.title = favCount ? (favActive ? 'Bỏ lọc đội yêu thích' : `Lọc ${favCount} đội yêu thích`) : 'Chọn đội yêu thích';
  favButton.setAttribute('aria-label', favButton.title);
  searchButton.setAttribute('aria-expanded', String(state.teamFilterOpen));
  const [favTab, searchTab] = [...quick.children];
  const featuredTabs = featuredLeagues.map(item => H('button', { type: 'button', class: `vne-league-tab ${state.selectedLeague === item.id ? 'active' : ''}`, 'aria-label': item.league.vnName || item.label, 'aria-pressed': String(!state.favMode && state.selectedTeam === null && state.selectedLeague === item.id), 'data-league-id': String(item.id), 'data-action': 'selectLeagueTab', 'data-arg': String(item.id) },
    leagueLogo(item), ' ', H('span', { class: 'vne-lg-full' }, item.label), H('span', { class: 'vne-lg-short', 'aria-hidden': 'true' }, item.short || item.label),
    mobile ? H('span', { class: 'ltd-mobile-league-name vds-text-microcopy-label-regular-sm', 'aria-hidden': 'true' }, item.short || item.label) : null,
    state.selectedLeague === item.id ? tabX() : null));
  const moreAttrs = { class: `vne-league-tab vne-league-more ${selectedOther ? 'active' : ''}`, 'aria-label': selectedOther ? selectedOther.vnName || selectedOther.name : 'Giải khác', 'data-league-id': selectedOther ? String(selectedOther.id) : 'other', 'data-action': 'toggleLeagueMore', 'aria-haspopup': 'dialog', 'aria-expanded': String(!!state.leagueMoreOpen), 'aria-controls': 'league-more-pop' };
  const moreTab = mobile ? H('vds-button', {
    ...moreAttrs, size: 'md', variant: selectedOther ? 'accent-subdued' : 'contained-bordered', 'data-action': 'openTeamFilter', 'data-arg': 'leagues', 'aria-controls': 'ltd-team-filter', 'aria-expanded': String(state.teamFilterOpen),
    'aria-label': selectedOther ? `Giải đấu khác, đang lọc ${selectedOther.vnName || selectedOther.name}` : 'Mở bộ lọc giải đấu'
  }, '…') : H('button', { ...moreAttrs, type: 'button' },
    selectedOther ? [hideImg(selectedOther.logo), H('span', { class: 'vne-league-more-name ltd-filter-label' }, selectedOther.vnName || selectedOther.name)] : H('span', { class: 'ltd-filter-label' }, 'Giải khác'), ' ',
    selectedOther ? tabX() : H('vds-icon', { name: 'Chevron__Down__Regular__12', size: '12', 'aria-hidden': 'true' }));
  if (mobile) favTab.replaceWith(renderMobileFavoriteControls());
  else toggleFavoriteTeamsMore(false);
  const favNode = quick.firstElementChild;
  const teamStrip = document.getElementById('ltd-team-strip');
  container.replaceChildren(...spaced([allTab, favNode, teamStrip, ...featuredTabs, moreTab]));
  document.getElementById('ltd-filter-anchor').replaceChildren(searchTab);
  container.classList.toggle('has-team', !!state.selectedTeam);
  syncLeagueTabActiveState();
  renderTeamStrip();
  renderLeagueMore();
  revealActiveLeagueTab();
}

// ---- Lọc theo trạng thái trận: Đang live | Sắp diễn ra (trong vòng 2h trước giờ đá) ----
const MATCH_STATUS_UI = false; // tạm ẩn lọc trạng thái trận (live / sắp diễn ra); đặt true để bật lại
const LIVE_STATUS_CODES = ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE', 'INT'];
function matchKind(match) {
  if (match.schedule_kind) return match.schedule_kind;
  const code = match.status_short || match.status;
  if (LIVE_STATUS_CODES.includes(code)) return 'live';
  if (['NS', 'TBD', 'Not Started'].includes(code)) return 'upcoming';
  return 'finished';
}

function matchStatusPass(match) {
  if (state.matchStatus === 'all') return true;
  const kind = matchKind(match);
  if (state.matchStatus === 'live') return kind === 'live';
  const start = (Number(match.event_timestamp) || Date.parse(match.event_date) / 1000) * 1000;
  return kind === 'upcoming' && start - Date.now() <= 2 * 3600000;
}

let liveRefreshTimer = 0;
function scheduleLiveRefresh() {
  clearInterval(liveRefreshTimer);
  if (state.matchStatus === 'all') return;
  liveRefreshTimer = setInterval(() => {
    if (document.hidden || state.cal.open) return;
    state.schedule.loadedAt = 0;
    loadFixtures();
  }, 45000);
}

function exitLiveFilter() {
  if (state.matchStatus !== 'live') return false;
  state.matchStatus = 'all';
  scheduleLiveRefresh();
  return true;
}

function applyMatchStatus(status) {
  state.matchStatus = status;
  if (status === 'live') {
    state.selectedLeague = null;
    state.selectedLeagues = [];
    state.selectedTeam = null;
    state.selectedTeamMeta = null;
    state.selectedTeams = [];
    state.favMode = false;
    favoriteFilterGroup = null;
    favoriteShortcutSelection = null;
    showFilterToast();
  }
  resetScheduleControls();
  if (['future', 'past'].includes(state.currentMode)) state.schedule.focusDate = TODAY_DATE;
  resetRange();
  state.selectedDate = TODAY_DATE;
  state.schedule.loadedAt = 0;
  renderSidebarFilters();
  loadFixtures();
  scheduleLiveRefresh();
}

function setMatchStatus(status) {
  closeCalendar(false);
  applyMatchStatus(state.matchStatus === status ? 'all' : status);
}

function clearMatchStatus() { applyMatchStatus('all'); }

function clearStripFilters() {
  state.matchStatus = 'all';
  scheduleLiveRefresh();
  clearTeamFilter();
}

function liveMatchCount() {
  return (state.schedule.matches || []).filter(match => matchKind(match) === 'live').length;
}

function matchStatusRow() {
  const live = liveMatchCount();
  const chip = (key, label, extra) => H('vds-selection-item-chip', { size: 'sm', selected: state.matchStatus === key, 'data-action': 'setMatchStatus', 'data-arg': key }, extra, label);
  return H('div', { class: 'cal-status-row', role: 'group', 'aria-label': 'Lọc theo trạng thái trận' },
    H('span', { class: 'cal-status-label vds-text-microcopy-label-regular-sm' }, 'Trạng thái'),
    chip('live', live ? `Đang live · ${live}` : 'Đang live', live ? H('span', { class: 'ltd-live-dot', 'aria-hidden': 'true' }) : null),
    chip('soon', 'Sắp diễn ra', null));
}

let teamStripMoreOpen = false;
let lastSearchedTeam = null;

function renderMobileFavoriteControls() {
  const popup = document.getElementById('ltd-favorite-overflow');
  const overflow = document.getElementById('ltd-favorite-overflow-list');
  const active = mobileFavoritesFilterActive();
  const all = favoritesFilterActive(); // một đội yêu thích đang chọn: sao chỉ nhạt, bấm sao để lọc lại toàn bộ
  const pool = active ? new Map(favTeamPool().map(team => [Number(team.id), team])) : null;
  const teams = active ? state.favTeams.map(id => pool.get(Number(id))).filter(Boolean) : [];
  const recent = lastSearchedTeam;
  const otherTeams = teams.filter(team => Number(team.id) !== recent?.id);
  const shortcuts = recent ? [recent, ...otherTeams].slice(0, 3) : otherTeams.slice(0, 3);
  const buttons = shortcuts.map(team => {
    const button = tpl('tpl-favorite-team-logo');
    const selected = Number(state.selectedTeam) === Number(team.id) && !favoritesFilterActive();
    button.setAttribute('data-arg', team.id);
    button.setAttribute('aria-label', `Lọc trận của ${team.name}`);
    button.setAttribute('aria-pressed', String(selected));
    if (selected) button.setAttribute('variant', 'accent');
    setTeamFilterLogo(button, team.logo);
    return button;
  });
  const moreTeamCount = otherTeams.length - (buttons.length - Number(Boolean(recent)));
  const focused = overflow.contains(document.activeElement) ? document.activeElement.dataset.arg : null;
  overflow.replaceChildren(...teams.map(team => favoriteFilterOption(
    team.id, team.name, Number(state.selectedTeam) === Number(team.id) && !favoritesFilterActive(), team.logo
  )));
  if (!moreTeamCount) toggleFavoriteTeamsMore(false);
  if (focused != null && !popup.hidden) {
    window.VDS?.renderTags?.(overflow);
    overflow.querySelector(`[data-arg="${Number(focused)}"]`)?.focus({ preventScroll: true });
  }
  const star = H('vds-button', {
    class: 'ltd-mobile-fav-toggle', size: 'md', variant: all ? 'accent' : active ? 'accent-subdued' : 'contained-bordered',
    icon: active ? 'Star__Filled' : 'Star__Regular',
    'aria-label': state.favTeams.length ? (all ? 'Bỏ lọc đội yêu thích' : 'Lọc theo đội yêu thích') : 'Chọn đội yêu thích',
    'aria-pressed': String(all), 'data-action': 'toggleFavoritesFilter'
  });
  const more = moreTeamCount ? H('vds-button', {
    id: 'ltd-favorite-overflow-trigger', variant: 'contained-bordered', size: 'md',
    'data-action': 'toggleFavoriteTeamsMore', 'aria-controls': popup.id, 'aria-haspopup': 'dialog',
    'icon-left': 'Chevron__Down__Regular', 'aria-expanded': String(!popup.hidden),
    'aria-label': `Xem thêm ${moreTeamCount} đội yêu thích`
  }, String(moreTeamCount)) : null;
  return H('div', { class: `ltd-mobile-fav-control${active ? ' active' : ''}` }, star, ...buttons, more);
}

function toggleFavoriteTeamsMore(force) {
  const popup = document.getElementById('ltd-favorite-overflow');
  const trigger = document.getElementById('ltd-favorite-overflow-trigger');
  if (popup.open) {
    popup.close();
    popup.hidden = true;
    trigger?.setAttribute('aria-expanded', 'false');
    trigger?.focus({ preventScroll: true });
  } else if (force !== false && trigger && popup.querySelector('li')) {
    popup.hidden = false;
    popup.querySelector('.ltd-favorite-overflow-body').scrollTop = 0;
    trigger.setAttribute('aria-expanded', 'true');
    popup.showModal();
  }
}

function toggleTeamStripMore(force) {
  teamStripMoreOpen = typeof force === 'boolean' ? force : !teamStripMoreOpen;
  const popup = document.getElementById('ltd-team-overflow');
  const trigger = document.getElementById('ltd-team-overflow-trigger');
  if (!popup || !trigger) return;
  popup.hidden = !teamStripMoreOpen;
  trigger.setAttribute('aria-expanded', String(teamStripMoreOpen));
  if (teamStripMoreOpen) popup.querySelector('button')?.focus();
}

document.addEventListener('click', event => {
  const clickedOverflow = event.composedPath().some(node => node.id === 'ltd-team-overflow' || node.id === 'ltd-team-overflow-trigger');
  if (teamStripMoreOpen && !clickedOverflow) toggleTeamStripMore(false);
  if (event.target.id === 'ltd-favorite-overflow') toggleFavoriteTeamsMore(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && teamStripMoreOpen) {
    toggleTeamStripMore(false);
    document.getElementById('ltd-team-overflow-trigger')?.focus();
  }
});

function renderTeamStrip() {
  const strip = document.getElementById('ltd-team-strip');
  if (!strip) return;
  const popup = document.getElementById('ltd-team-overflow');
  const restoreFocus = popup?.contains(document.activeElement);
  const ids = activeTeamFilterIds().map(Number);
  if (filterIsMobile() && mobileFavoritesFilterActive()) ids.length = 0;
  else if (filterIsMobile() && ids.length === 1 && ids[0] === lastSearchedTeam?.id) ids.length = 0;
  const status = state.matchStatus;
  if (ids.length <= 3) teamStripMoreOpen = false;
  if (popup) {
    popup.replaceChildren();
    popup.hidden = !teamStripMoreOpen;
  }
  strip.hidden = !ids.length && status === 'all';
  if (strip.hidden) { strip.replaceChildren(); return; }
  const pool = new Map(favTeamPool().map(team => [Number(team.id), team]));
  const chips = ids.map((id, index) => {
    const team = pool.get(id) || { id, name: `Đội #${id}` };
    const chip = tpl('tpl-team-strip-chip');
    setTeamFilterLogo(chip, team.logo);
    chip.title = team.name;
    const remove = chip.querySelector('.ltd-team-strip-x');
    remove.setAttribute('data-arg', id);
    remove.setAttribute('aria-label', `Bỏ ${team.name} khỏi bộ lọc`);
    if (index >= 3) {
      chip.classList.add('ltd-team-overflow-row');
      remove.before(H('span', { class: 'vds-text-microcopy-label-regular-md' }, team.name));
      popup?.append(chip);
      return null;
    }
    return chip;
  });
  strip.replaceChildren(...[
    status !== 'all' ? H('span', { class: 'ltd-team-strip-chip ltd-status-chip' }, status === 'live' ? H('span', { class: 'ltd-live-dot', 'aria-hidden': 'true' }) : null,
      H('span', { class: 'vds-text-microcopy-label-regular-sm' }, status === 'live' ? 'Đang live' : 'Sắp diễn ra'),
      H('button', { type: 'button', class: 'ltd-team-strip-x', 'data-action': 'clearMatchStatus', 'aria-label': 'Bỏ lọc trạng thái trận' }, H('vds-icon', { name: 'Dismiss__Regular__12', size: '12', 'aria-hidden': 'true' }))) : null,
    ...chips,
    ids.length > 3 ? H('vds-button', { id: 'ltd-team-overflow-trigger', variant: 'contained-bordered', size: 'sm', 'data-action': 'toggleTeamStripMore', 'aria-expanded': String(teamStripMoreOpen), 'aria-controls': 'ltd-team-overflow', 'aria-label': `Xem ${ids.length - 3} đội đang lọc khác` }, '…') : null,
    H('span', { class: 'ltd-team-quick-divider', 'aria-hidden': 'true' })
  ].filter(Boolean));
  if (restoreFocus) {
    const focusTarget = teamStripMoreOpen ? popup?.querySelector('button') : strip.querySelector('button');
    (focusTarget || document.querySelector('#ltd-filter-anchor button'))?.focus();
  }
}

function removeTeamFromFilter(teamId) {
  const rest = activeTeamFilterIds().map(Number).filter(id => id !== Number(teamId));
  if (rest.length) applyTeamIds(rest); else clearTeamFilter();
}

function syncLeagueTabActiveState() {
  const container = document.getElementById('league-tabs');
  if (!container) return;
  const favActive = state.favMode;
  container.querySelectorAll('[data-league-id]').forEach(tab => {
    const leagueId = tab.dataset.leagueId === '' ? null : Number(tab.dataset.leagueId);
    tab.classList.toggle('active', !favActive && state.selectedTeam === null && state.selectedLeague === leagueId);
    if (tab.hasAttribute('aria-pressed')) tab.setAttribute('aria-pressed', String(!favActive && state.selectedTeam === null && state.selectedLeague === leagueId));
  });
  container.querySelector('.vne-team-filter')?.classList.toggle('active', !favActive && state.selectedTeam !== null);
}

// Mobile: chip giải vừa chọn bị mép che thì tự đẩy ra để hiện đủ (chừa lề 16px)
function revealActiveLeagueTab() {
  requestAnimationFrame(() => {
    const nav = document.getElementById('league-tabs');
    const chip = nav && nav.querySelector('.vne-league-tab.active, .vne-fav-group.active, .ltd-mobile-fav-control.active');
    if (!chip || nav.scrollWidth <= nav.clientWidth + 1) return;
    const pad = 16, n = nav.getBoundingClientRect(), c = chip.getBoundingClientRect();
    let dx = 0;
    if (c.left < n.left + pad) dx = c.left - n.left - pad;
    else if (c.right > n.right - pad) dx = c.right - n.right + pad;
    if (dx) nav.scrollBy({ left: dx, behavior: 'smooth' });
  });
}

function otherLeagueList() {
  const featured = new Set([...document.querySelectorAll('#league-tabs [data-league-id][data-action="selectLeagueTab"]')]
    .map(tab => Number(tab.dataset.leagueId)));
  return (state.config?.leagues || []).filter(l => !featured.has(l.id));
}

function toggleLeagueMore(force) {
  state.leagueMoreOpen = typeof force === 'boolean' ? force : !state.leagueMoreOpen;
  renderLeagueTabs();
  if (state.leagueMoreOpen) document.getElementById('league-more-search')?.focus();
  else document.querySelector('.vne-league-more')?.focus();
}

function pickMoreLeague(id) {
  state.leagueMoreOpen = false;
  selectLeagueTab(id);
}

function positionLeagueMore() {
  const pop = document.getElementById('league-more-pop');
  const anchor = document.querySelector('.vne-league-more');
  if (!pop || pop.hidden || !anchor) return;
  document.getElementById('league-more-backdrop')?.remove();
  if (window.innerWidth <= 640) {
    pop.style.left = pop.style.top = '';
    const bd = document.createElement('div');
    bd.id = 'league-more-backdrop';
    bd.className = 'vne-fav-backdrop';
    bd.addEventListener('click', () => toggleLeagueMore(false));
    pop.insertAdjacentElement('beforebegin', bd);
    return;
  }
  const r = anchor.getBoundingClientRect();
  const w = Math.min(340, window.innerWidth - 16);
  pop.style.width = w + 'px';
  pop.style.left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8)) + 'px';
  pop.style.top = (r.bottom + 6) + 'px';
}

function renderLeagueMore() {
  const nav = document.getElementById('league-tabs');
  if (!nav) return;
  let pop = document.getElementById('league-more-pop');
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'league-more-pop';
    pop.className = 'vne-more-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Chọn giải đấu khác');
    pop.append(tplFrag('tpl-more-pop-body'));
    pop.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); toggleLeagueMore(false); return; }
      if (e.key === 'Enter' && e.target.id === 'league-more-search') { e.preventDefault(); pop.querySelector('.vne-more-item')?.click(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const items = [...pop.querySelectorAll('.vne-more-item')];
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      if (i === -1) items[0]?.focus();
      else if (e.key === 'ArrowUp' && i === 0) document.getElementById('league-more-search').focus();
      else items[Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
    });
    nav.insertAdjacentElement('afterend', pop);
  }
  document.getElementById('league-more-backdrop')?.remove();
  if (!state.leagueMoreOpen) { pop.hidden = true; return; }
  pop.hidden = false;
  renderLeagueMoreList();
  positionLeagueMore();
}

function renderLeagueMoreList() {
  const list = document.getElementById('league-more-list');
  if (!list) return;
  const norm = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
  const q = norm(document.getElementById('league-more-search')?.value);
  const all = otherLeagueList().filter(l => !q || norm(`${l.vnName || ''} ${l.name} ${l.country}`).includes(q));
  if (!all.length) { list.replaceChildren(H('p', { class: 'vne-fav-empty' }, 'Không tìm thấy giải đấu.')); return; }
  const item = l => {
    const on = state.selectedLeague === l.id;
    const el = tpl('tpl-more-item');
    if (on) el.classList.add('on');
    el.setAttribute('data-arg', l.id);
    el.querySelector('img').src = l.logo;
    slot(el, 'name', l.vnName || l.name); slot(el, 'country', l.country || ''); slot(el, 'mark', on ? '✓' : '');
    return el;
  };
  const groups = new Map();
  all.sort((a, b) => (a.tier || 9) - (b.tier || 9) || String(a.country).localeCompare(String(b.country)) || (a.vnName || a.name).localeCompare(b.vnName || b.name));
  all.forEach(l => { const k = (l.tier || 9) <= 1 ? 'Giải VĐQG & châu lục' : 'Cúp & giải khác'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(l); });
  const sel = state.selectedLeague && all.find(l => l.id === state.selectedLeague);
  const nodes = [];
  if (sel && !q) nodes.push(H('div', { class: 'vne-more-head' }, 'Đang chọn'), item(sel), H('button', { type: 'button', class: 'vne-more-reset', 'data-action': 'pickMoreLeague', 'data-arg': 'null' }, 'Bỏ chọn giải'));
  groups.forEach((arr, k) => { nodes.push(H('div', { class: 'vne-more-head' }, `${q ? 'Kết quả' : k} · ${arr.length}`), ...arr.map(item)); });
  list.replaceChildren(...nodes);
}

document.addEventListener('click', (event) => {
  if (!state.leagueMoreOpen || !event.target.isConnected) return;
  const inside = event.composedPath().some(n => n.id === 'league-more-pop' || (n.classList && n.classList.contains('vne-league-more')));
  if (!inside) toggleLeagueMore(false);
});
window.addEventListener('resize', () => positionLeagueMore());
window.addEventListener('scroll', () => positionLeagueMore(), { passive: true });

let teamFilterFocusDate = null;
let teamFilterTrigger = null;
let teamFilterHadScrollLock = false;
let teamFilterFavsAtOpen = null;
// Giữ ý định lọc cả nhóm, kể cả khi nhóm chỉ còn một đội.
let favoriteFilterGroup = null;
let favoriteShortcutSelection = null;

function activeTeamFilterIds() {
  return state.favMode ? state.selectedTeams : state.selectedTeam ? [Number(state.selectedTeam)] : [];
}

function favoritesFilterActive() {
  return state.selectedTeams === favoriteFilterGroup && state.selectedTeams.length > 0;
}

function mobileFavoritesFilterActive() {
  return favoritesFilterActive() || (state.selectedTeams === favoriteShortcutSelection && isFavTeam(state.selectedTeam));
}

function openMobileFavoriteFilter() {
  toggleFavoriteTeamsMore(false);
  openTeamFilter('favorites');
  if (state.teamFilterOpen) window.openMobileFavManager?.();
}

function pickMobileFavoriteTeam(teamId) {
  const fromOverflow = !document.getElementById('ltd-favorite-overflow').hidden;
  toggleFavoriteTeamsMore(false);
  const ids = teamId === null ? state.favTeams : [teamId];
  closeTeamFilter();
  applyTeamIds(ids, { keepDate: true, favoriteGroup: teamId === null, favoriteShortcut: teamId !== null, notifyFilter: true });
  requestAnimationFrame(() => {
    const target = fromOverflow ? document.getElementById('ltd-favorite-overflow-trigger')
      : document.querySelector(`.ltd-favorite-team-logo[data-arg="${Number(teamId)}"]`);
    target?.focus({ preventScroll: true });
  });
}

function toggleFavoritesFilter() {
  if (!state.config) return;
  if (!state.favTeams.length) {
    if (filterIsMobile()) openMobileFavoriteFilter();
    else openTeamFilter('pick');
    return;
  }
  const active = favoritesFilterActive();
  applyTeamIds(active ? [] : state.favTeams, { keepDate: true, favoriteGroup: !active, notifyFilter: true });
  if (filterIsMobile()) {
    requestAnimationFrame(() => document.querySelector('.ltd-mobile-fav-toggle')?.focus({ preventScroll: true }));
  }
}

function favTeamPool() {
  const teams = [...(state.config?.hotTeams || []), ...(state.allTeams || [])];
  if (state.selectedTeamMeta) teams.push(state.selectedTeamMeta);
  const pool = new Map(teams.map(team => [Number(team.id), team]));
  [...state.favTeams, ...activeTeamFilterIds()].forEach(id => {
    if (!pool.has(id)) pool.set(id, { id, name: `Đội #${id}` });
  });
  return [...pool.values()];
}

function openTeamFilter(mode) {
  if (!state.config) return;
  if (state.teamFilterOpen) return;
  if (document.getElementById('modal-filter-picker').classList.contains('open')) closeModal('modal-filter-picker');
  if (state.cal.open) closeCalendar(false);
  if (state.leagueMoreOpen) toggleLeagueMore(false);
  teamFilterTrigger = document.activeElement;
  teamFilterHadScrollLock = document.body.classList.contains('is-scroll-locked');
  teamFilterFavsAtOpen = favoritesFilterActive() ? [...state.favTeams] : null;
  state.teamFilterQuery = '';
  state.teamFilterLimit = 40;
  state.teamFilterLeague = null;
  state.teamFilterPopularOpen = false;
  state.teamFilterFavOpen = false;
  state.teamFilterTeamsOnly = mode === 'teams';
  state.teamFilterOpen = true;
  setTeamFilterMode(mode);
  hideUndoToast();
  renderTeamFilterChips();
  document.getElementById('ltd-team-filter-search').value = '';
  const dialog = document.getElementById('ltd-team-filter');
  dialog.hidden = false;
  document.body.classList.add('is-scroll-locked');
  document.getElementById('ltd-team-filter-list').scrollTop = 0;
  renderTeamFilter();
  dialog.showModal();
  document.querySelector('.ltd-mobile-fav-toggle')?.setAttribute('aria-expanded', String(['pick', 'favorites'].includes(mode)));
  document.querySelector('.ltd-team-search')?.setAttribute('aria-expanded', 'true');
  if (!filterIsMobile()) document.getElementById('ltd-team-filter-search').focus({ preventScroll: true });
  ensureAllTeams();
}

function closeTeamFilter() {
  if (!state.teamFilterOpen) return;
  window.detachFavoriteManager?.();
  state.teamFilterOpen = false;
  const dialog = document.getElementById('ltd-team-filter');
  dialog.close();
  dialog.hidden = true;
  if (!teamFilterHadScrollLock) document.body.classList.remove('is-scroll-locked');
  document.querySelector('.ltd-team-search')?.setAttribute('aria-expanded', 'false');
  const trigger = teamFilterTrigger?.isConnected ? teamFilterTrigger : document.querySelector('.ltd-team-search');
  const mobileTrigger = teamFilterTrigger?.id === 'ltd-favorite-overflow-trigger' ? '#ltd-favorite-overflow-trigger' :
    teamFilterTrigger?.classList.contains('ltd-mobile-fav-toggle') ? '.ltd-mobile-fav-toggle' : '.ltd-team-search';
  if (!filterIsMobile()) trigger?.focus({ preventScroll: true });
  hideUndoToast();
  const before = teamFilterFavsAtOpen;
  teamFilterFavsAtOpen = null;
  if (!mobileScheduleFavorites() && before && (before.length !== state.favTeams.length || !before.every(id => state.favTeams.includes(id)))) {
    applyTeamIds(state.favTeams, { keepDate: true, favoriteGroup: true });
  } else renderLeagueTabs();
  if (filterIsMobile()) requestAnimationFrame(() => document.querySelector(mobileTrigger)?.focus({ preventScroll: true }));
}

function closeTeamFilterOnBackdrop(event) {
  if (event.target === document.getElementById('ltd-team-filter')) closeTeamFilter();
}

function leagueFilterRow(league) {
  const row = tpl('tpl-team-filter-league-row');
  row.querySelector('.ltd-team-filter-choice').setAttribute('data-arg', league.id);
  setTeamFilterLogo(row, league.logo);
  slot(row, 'name', league.vnName || league.name);
  row.querySelector('.ltd-team-filter-page').setAttribute('href', `/giai-dau/${league.slug || ''}`);
  return row;
}

function toggleFilterFavLeague(id) {
  window.railToggleFavLeague?.(id);
  renderTeamFilter();
  renderLeaguesFooter();
}

function pickSearchLeague(leagueId) {
  closeTeamFilter();
  selectLeagueTab(Number(leagueId));
}

const LEAGUE_CHIP_SHORT = { 39: 'NHA', 2: 'C1', 3: 'C2' };
function renderTeamFilterChips() {
  const box = document.getElementById('ltd-team-filter-leagues');
  if (!box) return;
  const chip = (id, label, logo) => {
    const selected = state.teamFilterLeague === id;
    const chip = H('vds-selection-item-chip', {
      size: 'sm',
      class: selected ? 'ltd-filter-league-chip is-active' : 'ltd-filter-league-chip',
      selected,
      'data-action': 'selectTeamFilterLeague',
      'data-arg': id === null ? 'null' : String(id)
    }, id !== null ? H('img', { class: 'ltd-chip-logo', alt: '' }) : null, id !== null ? ' ' : null, label);
    if (id !== null) setTeamFilterLogo(chip, logo);
    return chip;
  };
  box.replaceChildren(chip(null, 'Tất cả'), ...(state.config?.leagues || []).map(league => chip(league.id, LEAGUE_CHIP_SHORT[league.id] || league.vnName || league.name, league.logo)));
}

function selectTeamFilterLeague(id) {
  state.teamFilterLeague = id === null || id === '' || id === 'null' || id === undefined ? null : Number(id);
  state.teamFilterLimit = 40;
  document.getElementById('ltd-team-filter-list').scrollTop = 0;
  renderTeamFilterChips();
  renderTeamFilter();
}

function pickSearchTeam(teamId) {
  const id = Number(teamId);
  if (!Number.isFinite(id) || id <= 0) return;
  if (state.teamFilterMode !== 'search') { toggleFavTeam(id); return; }
  const fromSearch = Boolean(normalizeSearch(state.teamFilterQuery));
  closeTeamFilter();
  applyTeamIds([id], { notifyFilter: true, fromSearch });
}

function showFilterToast(label) {
  const toast = document.getElementById('ltd-filter-toast');
  if (!label) { window.vneToast.close(toast); return; }
  toast.replaceChildren();
  const anchor = document.querySelector(filterIsMobile()
    ? '#ltd-controls .ltd-filter-bar' : '.ltd-site-header .vne-topbar');
  if (toast.parentElement !== anchor) anchor.append(toast);
  toast.append(H('vds-alert-toast', { context: 'info', dismissible: true, class: 'ltd-filter-toast-message' }, `Đang lọc theo ${label}`));
  window.vneToast.show(toast);
}

function showLeagueFilterToast(leagueId) {
  const league = state.config?.leagues.find(item => Number(item.id) === Number(leagueId));
  showFilterToast(league?.vnName || league?.name);
}

let teamFilterUndo = null;
const teamFilterToast = document.getElementById('ltd-team-filter-toast');
teamFilterToast.addEventListener('click', event => {
  if (event.target.closest('.vds-alert-toast__action')) undoUnfollow();
});
function hideUndoToast() {
  window.vneToast.close(teamFilterToast);
}

function clearTeamFilterUndo() {
  state.undoFavs = [];
  teamFilterUndo = null;
}

function showUndoToast(message, ids, context = 'positive', removed = null) {
  window.vneToast.close(teamFilterToast, true);
  state.undoFavs = ids;
  teamFilterUndo = removed;
  teamFilterToast.replaceChildren(H('vds-alert-toast', { context, dismissible: true, action: ids.length ? 'Hoàn tác' : null }, message));
  window.vneToast.show(teamFilterToast, clearTeamFilterUndo);
}

function undoUnfollow() {
  const ids = state.undoFavs.map(Number).filter(id => !state.favTeams.includes(id));
  const removed = teamFilterUndo;
  hideUndoToast();
  if (!ids.length) return;
  if (mobileScheduleFavorites() && removed?.index >= 0) state.favTeams.splice(removed.index, 0, ...ids);
  else state.favTeams = [...state.favTeams, ...ids];
  saveFavTeams(state.favTeams);
  refreshFavMatches();
  if (mobileScheduleFavorites() && (removed?.updateGroup || favoritesFilterActive())) {
    applyTeamIds(state.favTeams, { keepDate: true, favoriteGroup: true });
  } else renderLeagueTabs();
  renderTeamFilter();
}

function clearAllFavorites() {
  if (!state.favTeams.length) return;
  const removed = [...state.favTeams];
  state.favTeams = [];
  saveFavTeams(state.favTeams);
  refreshFavMatches();
  renderLeagueTabs();
  renderTeamFilter();
  showUndoToast(`Đã bỏ theo dõi ${removed.length} đội`, removed, 'negative');
}

function setTeamFilterMode(mode) {
  const next = ['pick', 'manage', 'leagues', 'favorites'].includes(mode) ? mode : 'search';
  state.teamFilterMode = next;
  const quickFavorites = next === 'favorites';
  document.getElementById('ltd-team-filter-title').textContent = quickFavorites ? 'Đội bóng' : next === 'pick' ? 'Chọn đội yêu thích' : next === 'manage' ? 'Quản lý đội yêu thích' : next === 'leagues' ? 'Giải đấu' : 'Bộ lọc';
  document.getElementById('ltd-team-filter-footer').hidden = next === 'search' || quickFavorites;
  document.querySelector('.ltd-team-done').hidden = next === 'leagues';
  renderLeaguesFooter();
  document.getElementById('ltd-team-filter-back').hidden = next === 'search' || quickFavorites;
  document.getElementById('ltd-team-clear-all').hidden = next !== 'manage';
  document.querySelector('.ltd-team-filter-search').hidden = quickFavorites;
  document.getElementById('ltd-team-filter-leagues').hidden = next === 'leagues' || quickFavorites;
  const entry = document.getElementById('ltd-mobile-favorites-entry');
  entry.hidden = next !== 'favorites';
  if (quickFavorites) document.getElementById('ltd-team-filter-list').after(entry);
  else document.querySelector('.ltd-team-filter-search').before(entry);
  document.getElementById('ltd-team-filter').classList.toggle('ltd-quick-favorites', quickFavorites);
}

function renderLeaguesFooter() {
  const footer = document.getElementById('ltd-team-filter-footer');
  footer.querySelector('.ltd-team-leagues-close').hidden = state.teamFilterMode !== 'leagues';
  footer.querySelector('.ltd-team-leagues-apply').hidden = true; // tạm ẩn: Lọc các giải yêu thích
}

function openTeamFilterScreen(mode) {
  setTeamFilterMode(mode);
  renderTeamFilterChips();
  document.getElementById('ltd-team-filter-list').scrollTop = 0;
  renderTeamFilter();
  document.getElementById('ltd-team-filter-back').focus({ preventScroll: true });
}

function teamFilterBack() {
  state.teamFilterLeague = null;
  setTeamFilterMode('search');
  renderTeamFilterChips();
  renderTeamFilter();
}

const filterIsMobile = () => window.matchMedia('(max-width: 768px)').matches;
function teamFilterLogoFallback(image) {
  image.hidden = true;
  const placeholder = image.previousElementSibling;
  if (placeholder?.classList.contains('ltd-team-filter-logo-placeholder')) placeholder.hidden = false;
}

function setTeamFilterLogo(row, logo) {
  const image = row.querySelector('img');
  image.removeAttribute('data-fallback');
  image.setAttribute('data-fallback-fn', 'teamFilterLogoFallback');
  const placeholder = tpl('tpl-team-filter-logo-placeholder');
  placeholder.hidden = Boolean(logo);
  image.before(placeholder);
  image.hidden = !logo;
  if (logo) image.src = logo;
}

function teamManageRow(team) {
  const row = tpl('tpl-team-manage-row');
  const id = Number(team.id);
  row.dataset.teamId = id;
  setTeamFilterLogo(row, team.logo);
  slot(row, 'name', team.name);
  const button = row.querySelector('vds-button');
  button.setAttribute('data-arg', id);
  button.setAttribute('aria-label', `Bỏ theo dõi ${team.name}`);
  return row;
}

function toggleFavoriteTeamList() {
  state.teamFilterFavOpen = !state.teamFilterFavOpen;
  renderTeamFilter();
}

function togglePopularTeams() {
  state.teamFilterPopularOpen = !state.teamFilterPopularOpen;
  if (state.teamFilterPopularOpen) state.teamFilterAnimateFrom = 5;
  renderTeamFilter();
}

function finishTeamPick() {
  const favorites = [...state.favTeams];
  const manage = state.teamFilterMode === 'manage';
  closeTeamFilter();
  if (!manage && favorites.length) applyTeamIds(favorites, { keepDate: filterIsMobile(), favoriteGroup: true, notifyFilter: true });
}

function teamPickItem(team) {
  const item = tpl('tpl-team-pick-item');
  const id = Number(team.id);
  const button = item.querySelector('button');
  button.setAttribute('data-arg', id);
  item.firstElementChild.dataset.teamId = id;
  const favorite = isFavTeam(id);
  button.setAttribute('aria-pressed', String(favorite));
  button.setAttribute('aria-label', `${favorite ? 'Bỏ theo dõi' : 'Theo dõi'} ${team.name}`);
  item.querySelector('.ltd-team-pick-star').setAttribute('name', favorite ? 'Star__Filled__16' : 'Star__Regular__16');
  setTeamFilterLogo(item, team.logo);
  slot(item, 'name', team.name);
  return item;
}

let teamSuggestCache = { key: '', list: [] };
let managerHotTeams = { source: null, list: [] };
function shuffled(list) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

// Đội nổi tiếng xếp sau đội hot (theo mức độ nổi tiếng): Dortmund, Napoli, Roma, Newcastle, Aston Villa, Benfica, Porto, Ajax, Leverkusen, Marseille, Lyon, Monaco, Al-Hilal, Galatasaray, Sevilla
const FAMOUS_TEAM_IDS = [165, 492, 497, 34, 66, 211, 212, 194, 168, 81, 80, 91, 2932, 645, 536];

// Gợi ý đội: toàn bộ đội hot theo đúng thứ tự biên tập, rồi các đội nổi tiếng có trong danh mục
function suggestedTeams(randomizeHot = false) {
  const hot = state.config?.hotTeams || [];
  const all = state.allTeams || [];
  if (randomizeHot && managerHotTeams.source !== hot) {
    managerHotTeams = { source: hot, list: shuffled(hot) };
  }
  const key = `${hot.length}|${all.length}`;
  if (teamSuggestCache.key !== key) {
    const byId = new Map(all.map(team => [Number(team.id), team]));
    const hotIds = new Set(hot.map(team => Number(team.id)));
    const famous = FAMOUS_TEAM_IDS.filter(id => !hotIds.has(id)).map(id => byId.get(id)).filter(Boolean);
    teamSuggestCache = { key, list: [...hot, ...famous] };
  }
  return randomizeHot ? [...managerHotTeams.list, ...teamSuggestCache.list.slice(hot.length)] : teamSuggestCache.list;
}

function teamFilterGroups() {
  const pool = favTeamPool();
  const query = normalizeSearch(state.teamFilterQuery);
  const leagues = state.config.leagues || [];
  const byName = (first, second) => Number(Boolean(second.hot)) - Number(Boolean(first.hot)) || first.name.localeCompare(second.name, 'vi');
  const manage = state.teamFilterMode === 'manage';
  if (state.teamFilterMode === 'leagues' && !query) {
    const favIds = (window.getFavoriteLeagueIds?.() || []).map(Number);
    const favLeagues = favIds.map(id => leagues.find(league => Number(league.id) === id)).filter(Boolean);
    const rest = leagues.filter(league => !favIds.includes(Number(league.id)));
    return [
      ...(favLeagues.length ? [{ title: 'Giải đấu yêu thích', items: favLeagues, kind: 'leagues' , idKey: 'leagues-fav', row: leagueFilterRow }] : []),
      { title: 'Tất cả giải đấu', items: rest, kind: 'leagues', row: leagueFilterRow }
    ];
  }
  if (state.teamFilterLeague !== null) {
    const league = leagues.find(item => Number(item.id) === state.teamFilterLeague);
    const inLeague = pool.filter(team => Number(team.leagueId) === state.teamFilterLeague);
    const teams = query ? searchEntities(inLeague, query, teamSearchRank) : inLeague.sort(byName);
    return [{ title: `${league?.vnName || league?.name || 'Giải đấu'} · ${teams.length} đội`, items: teams, kind: 'search', row: teamFilterRow }];
  }
  if (query) {
    const foundLeagues = searchEntities(leagues, query, leagueSearchRank);
    const foundTeams = searchEntities(pool, query, teamSearchRank);
    const seen = new Set(foundTeams.map(team => Number(team.id)));
    const matched = foundLeagues.length && foundLeagues.length <= 2 ? foundLeagues : [];
    const matchedIds = new Set(matched.map(league => Number(league.id)));
    const leagueTeams = matched.length ? pool.filter(team => matchedIds.has(Number(team.leagueId)) && !seen.has(Number(team.id))).sort(byName) : [];
    return [
      { title: `Giải đấu · ${foundLeagues.length}`, items: manage || state.teamFilterTeamsOnly ? [] : foundLeagues, kind: 'leagues', row: leagueFilterRow },
      { title: `Đội bóng · ${foundTeams.length}`, items: foundTeams, kind: 'search', row: teamFilterRow },
      { title: `Đội thuộc ${matched.map(league => league.vnName || league.name).join(', ')}`, items: leagueTeams, kind: 'leagueTeams', row: teamFilterRow }
    ];
  }
  // Đội yêu thích theo đúng thứ tự người dùng sắp xếp (giống cột trái)
  const poolById = new Map(pool.map(team => [Number(team.id), team]));
  const favorites = state.favTeams.map(id => poolById.get(Number(id))).filter(Boolean);
  const suggestions = suggestedTeams();
  if (state.teamFilterMode === 'pick') {
    return [{ title: 'Gợi ý đội bóng — chạm để theo dõi', items: suggestions.slice(0, 31), kind: 'pick', row: teamPickItem, grid: true }];
  }
  if (manage) {
    return [
      { title: `Đang theo dõi · ${favorites.length}`, items: favorites.sort(byName), kind: 'manage', row: teamManageRow },
      { title: 'Đội phổ biến', items: suggestions.filter(team => !isFavTeam(team.id)).slice(0, 10), kind: 'popular', row: teamFilterRow }
    ];
  }
  if (state.teamFilterTeamsOnly) {
    // Popup mở từ cột trái: chỉ đội bóng (yêu thích + 20 đội phổ biến), không có danh sách giải đấu
    return [
      { title: 'Đội yêu thích', items: favorites, kind: 'favorites', row: teamFilterRow },
      { title: 'Đội phổ biến', items: suggestions.filter(team => !isFavTeam(team.id)).slice(0, 10), kind: 'popular', row: teamFilterRow, all: true }
    ];
  }
  if (filterIsMobile()) {
    const favoriteLeagueIds = new Set((window.getFavoriteLeagueIds?.() || []).map(Number));
    const orderedLeagues = [...leagues].sort((first, second) =>
      Number(favoriteLeagueIds.has(Number(second.id))) - Number(favoriteLeagueIds.has(Number(first.id)))
    );
    return [
      { title: 'Đội bóng', items: [...favorites, ...suggestions.filter(team => !isFavTeam(team.id)).slice(0, 15)], kind: 'favorites', row: teamFilterRow },
      { title: 'Giải đấu', items: orderedLeagues.slice(0, 10), kind: 'leagues', row: leagueFilterRow, moreLeagues: leagues.length > 10 }
    ];
  }
  return [
    { title: 'Đội yêu thích', items: favorites, kind: 'favorites', row: teamFilterRow },
    { title: 'Đội phổ biến', items: suggestions.filter(team => !isFavTeam(team.id)).slice(0, 10), kind: 'popular', row: teamFilterRow },
    filterIsMobile() ? { title: 'Giải đấu', items: [leagues], kind: 'leaguesLink' } : { title: 'Tất cả giải đấu', items: leagues, kind: 'leagues', row: leagueFilterRow }
  ];
}

function teamFilterRow(team) {
  const row = tpl('tpl-team-filter-row');
  const id = Number(team.id);
  row.dataset.teamId = id;
  row.querySelector('.ltd-team-filter-choice').setAttribute('data-arg', id);
  row.querySelector('.ltd-team-filter-page').setAttribute('href', `/doi-bong/${toTeamSlug(team.name, id)}`);
  setTeamFilterLogo(row, team.logo);
  slot(row, 'name', team.name);
  const favorite = isFavTeam(id);
  const star = row.querySelector('.ltd-team-filter-star');
  star.setAttribute('icon', favorite ? 'Star__Filled' : 'Star__Regular');
  star.setAttribute('data-arg', id);
  star.setAttribute('aria-pressed', String(favorite));
  star.setAttribute('aria-label', `${favorite ? 'Bỏ theo dõi' : 'Theo dõi'} ${team.name}`);
  star.title = `${favorite ? 'Bỏ theo dõi' : 'Theo dõi'} ${team.name}`;
  return row;
}

/* ---------- Kéo thả đổi thứ tự đội yêu thích trong popup ---------- */
function favGripButton(row) {
  const name = row.querySelector('[data-slot="name"]')?.textContent || 'đội';
  return H('button', {
    type: 'button', class: 'ltd-team-filter-grip', 'data-fav-grip': '',
    'aria-label': `Đổi vị trí ${name}. Kéo, hoặc dùng mũi tên lên xuống`, title: 'Kéo để đổi vị trí'
  }, H('vds-icon', { name: 'ReOrderDots__Vertical__Regular__16', size: '16', 'aria-hidden': 'true' }));
}

function commitFavOrder(rowsEl, focusId) {
  const shown = [...rowsEl.children].map(row => Number(row.dataset.teamId));
  const rest = state.favTeams.filter(id => !shown.includes(Number(id)));
  const next = shown.concat(rest);
  if (next.length === state.favTeams.length && next.every((id, i) => id === Number(state.favTeams[i]))) return;
  state.favTeams = next;
  saveFavTeams(state.favTeams);
  window.ltdRailRender?.();
  if (focusId != null) {
    requestAnimationFrame(() => document.querySelector(`#ltd-team-filter-list [data-team-id="${focusId}"] .ltd-team-filter-grip`)?.focus({ preventScroll: true }));
  }
}

(function initFavGripDrag() {
  const list = document.getElementById('ltd-team-filter-list');
  if (!list) return;
  let drag = null;
  list.addEventListener('pointerdown', event => {
    const grip = event.target.closest?.('[data-fav-grip]');
    if (!grip || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const row = grip.closest('.ltd-team-filter-row');
    drag = { row, rows: row.parentElement, grip, id: event.pointerId };
    try { grip.setPointerCapture(event.pointerId); } catch (e) { /* con trỏ không còn hoạt động */ }
    row.classList.add('is-dragging');
    event.preventDefault();
  });
  list.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const y = event.clientY;
    const siblings = [...drag.rows.children].filter(r => r !== drag.row);
    const target = siblings.find(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; });
    const before = target || null;
    if (before ? drag.row.nextElementSibling !== before : drag.row !== drag.rows.lastElementChild) drag.rows.insertBefore(drag.row, before);
    const box = list.getBoundingClientRect();
    if (y < box.top + 40) list.scrollTop -= 12;
    else if (y > box.bottom - 40) list.scrollTop += 12;
  });
  const finish = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const { row, rows, grip } = drag;
    drag = null;
    row.classList.remove('is-dragging');
    try { grip.releasePointerCapture(event.pointerId); } catch (e) { /* đã nhả */ }
    if (event.type === 'pointercancel') { renderTeamFilter(); return; }
    commitFavOrder(rows, Number(row.dataset.teamId));
  };
  list.addEventListener('pointerup', finish);
  list.addEventListener('pointercancel', finish);
  list.addEventListener('keydown', event => {
    const grip = event.target.closest?.('[data-fav-grip]');
    if (!grip || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const row = grip.closest('.ltd-team-filter-row');
    const rows = row.parentElement;
    if (event.key === 'ArrowUp' && row.previousElementSibling) rows.insertBefore(row, row.previousElementSibling);
    else if (event.key === 'ArrowDown' && row.nextElementSibling) rows.insertBefore(row.nextElementSibling, row);
    else return;
    commitFavOrder(rows, Number(row.dataset.teamId));
    grip.focus({ preventScroll: true });
  });
})();

function favoriteFilterOption(id, name, selected, logo) {
  const row = tpl('tpl-favorite-filter-option');
  const button = row.querySelector('vds-button');
  button.setAttribute('data-arg', String(id));
  button.setAttribute('aria-pressed', String(selected));
  if (selected) button.setAttribute('variant', 'accent-subdued');
  if (id !== null) setTeamFilterLogo(row, logo);
  slot(row, 'name', name);
  return row;
}

function renderMobileFavoriteOptions(list) {
  const teams = new Map(favTeamPool().map(team => [Number(team.id), team]));
  const all = favoritesFilterActive();
  const options = H('ul', { class: 'ltd-favorite-filter-options' });
  if (state.favTeams.length) options.append(
    favoriteFilterOption(null, `Tất cả đội yêu thích (${state.favTeams.length})`, all),
    ...state.favTeams.map(id => {
      const team = teams.get(id);
      return favoriteFilterOption(id, team?.name || `Đội #${id}`, !all && state.selectedTeam === id, team?.logo);
    })
  );
  list.replaceChildren(options.childElementCount ? options : H('vds-alert-inline', { context: 'info' }, 'Bạn chưa theo dõi đội nào.'));
  list.setAttribute('aria-busy', 'false');
}

function renderTeamFilter(focusId, focusControl) {
  if (!state.teamFilterOpen) return;
  if (focusId == null) {
    const focusedRow = document.activeElement?.closest('.ltd-team-filter-row');
    if (focusedRow) {
      focusId = Number(focusedRow.dataset.teamId);
      focusControl = document.activeElement.classList.contains('ltd-team-filter-star') ? 'star' : 'choice';
    }
  }
  const list = document.getElementById('ltd-team-filter-list');
  if (state.teamFilterMode === 'favorites') { renderMobileFavoriteOptions(list); return; }
  const scrollTop = list.scrollTop;
  const nodes = [];
  const notice = teamCatalogNotice();
  if (notice) nodes.push(notice);
  teamFilterGroups().forEach(group => {
    if (!group.items.length) return;
    const section = tpl('tpl-team-filter-section');
    const heading = slot(section, 'title', group.title);
    heading.id = `ltd-team-filter-${group.idKey || group.kind}`;
    section.setAttribute('aria-labelledby', heading.id);
    section.querySelector('vds-button-inline').hidden = filterIsMobile() || !(group.kind === 'favorites' && state.teamFilterMode === 'search');
    const limited = ['search', 'others', 'leagueTeams'].includes(group.kind);
    const popular = group.kind === 'popular';
    const foldPopular = popular && !filterIsMobile() && !group.all;
    const foldFavorites = filterIsMobile() && group.kind === 'favorites' && !state.teamFilterQuery && group.items.length > 3;
    const visible = foldFavorites && !state.teamFilterFavOpen ? group.items.slice(0, 3)
      : foldPopular && !state.teamFilterPopularOpen ? group.items.slice(0, 5)
      : limited ? group.items.slice(0, state.teamFilterLimit) : group.items;
    const rows = section.querySelector('ul');
    if (group.grid) rows.classList.add('ltd-team-pick-grid');
    if (group.kind === 'leaguesLink') {
      rows.hidden = true;
      section.querySelector('.ltd-team-filter-section-header').append(H('vds-button-touch', {
        icon: 'Chevron__Right__Regular', 'aria-label': 'Xem tất cả giải đấu',
        'data-action': 'openTeamFilterScreen', 'data-arg': 'leagues'
      }));
    } else rows.append(...visible.map(group.row));
    if (filterIsMobile() && group.kind === 'leagues') {
      const favIds = (window.getFavoriteLeagueIds?.() || []).map(Number);
      [...rows.children].forEach((row, i) => {
        const id = group.items[i].id, fav = favIds.includes(Number(id));
        row.querySelector('.ltd-team-filter-page').after(H('vds-button-touch', {
          class: 'ltd-team-filter-star', icon: fav ? 'Star__Filled' : 'Star__Regular',
          'aria-pressed': String(fav), 'aria-label': `${fav ? 'Bỏ theo dõi' : 'Theo dõi'} ${group.items[i].vnName || group.items[i].name}`,
          'data-action': 'toggleFilterFavLeague', 'data-arg': String(id)
        }));
      });
      if (group.moreLeagues) section.querySelector('.ltd-team-filter-section-header').append(H('vds-button-inline', {
        'icon-right': 'Chevron__Right__Regular', 'aria-label': 'Xem tất cả giải đấu', 'data-action': 'openTeamFilterScreen', 'data-arg': 'leagues'
      }, 'Xem'));
    }
    if (filterIsMobile() && group.idKey === 'leagues-fav' && group.items.length > 1) {
      section.querySelector('.ltd-team-filter-section-header').append(H('vds-button-inline', {
        'icon-left': 'Edit__Regular', 'data-action': 'openMobileFavSort'
      }, 'Sắp xếp'));
    }
    if (filterIsMobile() && group.kind === 'favorites') {
      section.querySelector('.ltd-team-filter-section-header').append(H('vds-button-inline', {
        'icon-right': 'Chevron__Right__Regular', 'aria-label': 'Quản lý đội yêu thích', 'data-action': 'openMobileFavManager'
      }, 'Xem'));
    }
    if (!filterIsMobile() && group.kind === 'favorites' && !state.teamFilterQuery && rows.children.length > 1) {
      rows.classList.add('is-sortable');
      [...rows.children].forEach(row => row.prepend(favGripButton(row)));
    }
    const animateFrom = state.teamFilterAnimateFrom;
    if (animateFrom !== null && (popular || limited)) [...rows.children].slice(animateFrom).forEach(row => row.classList.add('ltd-row-enter'));
    if (limited && group.items.length > visible.length) section.append(tpl('tpl-team-filter-more'));
    if (foldPopular && group.items.length > 5) section.append(H('vds-button', { class: 'ltd-team-more', variant: 'uncontained', size: 'md', 'full-width': true, 'icon-right': state.teamFilterPopularOpen ? 'Chevron__Up__Regular' : 'Chevron__Down__Regular', 'data-action': 'togglePopularTeams', 'aria-expanded': String(state.teamFilterPopularOpen) }, state.teamFilterPopularOpen ? 'Thu gọn' : `Xem thêm ${group.items.length - 5} đội`));
    if (foldFavorites) section.append(H('vds-button', { class: 'ltd-team-more', variant: 'uncontained', size: 'md', 'full-width': true, 'icon-right': 'Chevron__Right__Regular', 'data-action': 'openMobileFavManager' }, `Xem thêm ${group.items.length - 3} đội`));
    if (group.moreLeagues) section.append(H('vds-button', { class: 'ltd-team-more', variant: 'uncontained', size: 'md', 'full-width': true, 'icon-right': 'Chevron__Right__Regular', 'data-action': 'openTeamFilterScreen', 'data-arg': 'leagues' }, 'Xem thêm'));
    nodes.push(section);
  });
  state.teamFilterAnimateFrom = null;
  if (!nodes.length) nodes.push(H('vds-alert-inline', { context: 'info-alternative' }, 'Không tìm thấy đội phù hợp.'));
  list.replaceChildren(...nodes);
  list.setAttribute('aria-busy', String(Boolean(state.allTeamsLoading)));
  list.scrollTop = scrollTop;
  if (state.teamFilterMode === 'pick') slot(document.getElementById('ltd-team-filter-footer'), 'label', state.favTeams.length ? `Xong (${state.favTeams.length})` : 'Xong');
  if (focusId) {
    requestAnimationFrame(() => {
      if (!state.teamFilterOpen) return;
      const row = list.querySelector(`[data-team-id="${Number(focusId)}"]`);
      const control = row?.querySelector(focusControl === 'star' ? '.ltd-team-filter-star, .ltd-team-pick-item' : '.ltd-team-filter-choice');
      (control || document.getElementById('ltd-team-filter-search'))?.focus({ preventScroll: true });
    });
  }
}

function searchTeamFilter() {
  state.teamFilterQuery = document.getElementById('ltd-team-filter-search').value;
  state.teamFilterLimit = 40;
  document.getElementById('ltd-team-filter-list').scrollTop = 0;
  renderTeamFilter();
}

function showMoreTeamFilters() {
  state.teamFilterAnimateFrom = state.teamFilterLimit;
  state.teamFilterLimit += 40;
  renderTeamFilter();
}

function applyTeamIds(list, { keepDate = false, favoriteGroup = false, favoriteShortcut = false, notifyFilter = false, fromSearch = false } = {}) {
  const ids = [...new Set(list.map(Number))].filter(id => Number.isFinite(id) && id > 0);
  if (state.currentMode === 'future' && ids.length === 1 && !favoriteGroup) keepDate = false;
  if (!ids.length && !keepDate) { clearTeamFilter(); return; }
  if (ids.length) exitLiveFilter();
  const selected = favTeamPool().find(team => Number(team.id) === ids[0]);
  if (fromSearch && selected) lastSearchedTeam = { ...selected, id: ids[0] };
  state.selectedTeams = ids;
  favoriteFilterGroup = favoriteGroup ? ids : null;
  favoriteShortcutSelection = favoriteShortcut ? ids : null;
  state.selectedTeam = ids.length === 1 ? ids[0] : null;
  state.selectedTeamMeta = ids.length === 1 ? selected : null;
  state.favMode = ids.length > 1;
  if (ids.length) { state.selectedLeague = null; state.selectedLeagues = []; }
  // Có lọc thì luôn về hôm nay rồi loadFixtures nhảy tới ngày có trận gần nhất (tương lai: từ hôm nay trở đi; kết quả: gần hôm nay nhất)
  teamFilterFocusDate = keepDate && !ids.length ? state.selectedDate : null;
  if (ids.length && state.rangeType === 'day') { state.cal.picked = null; state.selectedDate = TODAY_DATE; state.schedule.focusDate = TODAY_DATE; }
  if (keepDate) state.schedule.focusDate = state.selectedDate;
  if (ids.length || !keepDate) state.searchQuery = '';
  if (!keepDate) {
    resetScheduleControls();
    resetRange();
    state.selectedDate = TODAY_DATE;
    state.schedule.focusDate = TODAY_DATE;
  }
  renderSidebarFilters();
  if (filterIsMobile() && ids.length === 1 && (fromSearch || !isFavTeam(ids[0]))) {
    document.getElementById('league-tabs').scrollTo({ left: 0, behavior: 'instant' });
  }
  if (!ids.length || notifyFilter) showFilterToast(ids.length ? (favoriteGroup ? 'đội yêu thích' : selected?.name) : '');
  loadFixtures();
}

function clearTeamFilter() {
  showFilterToast();
  state.selectedTeams = [];
  state.selectedTeam = null;
  state.selectedTeamMeta = null;
  state.favMode = false;
  resetScheduleControls();
  resetRange();
  state.selectedDate = TODAY_DATE;
  state.schedule.focusDate = TODAY_DATE;
  renderSidebarFilters();
  loadFixtures();
}

let lastLeagueClick = { id: undefined, at: 0 };
function selectLeagueTab(leagueId) {
  // Nhấp đúp vào giải đang chọn để bỏ chọn (về "Tất cả")
  const now = Date.now();
  if (leagueId !== null && !state.favMode && state.selectedLeague === leagueId && lastLeagueClick.id === leagueId && now - lastLeagueClick.at < 450) {
    lastLeagueClick = { id: undefined, at: 0 };
    leagueId = null;
  } else {
    lastLeagueClick = { id: leagueId, at: now };
  }
  if (leagueId === null && ['future', 'past'].includes(state.currentMode)) {
    clearFilters({ restoreMobileTop: state.currentMode !== 'future' });
    return;
  }
  state.favMode = false;
  state.selectedTeams = [];
  state.selectedLeague = leagueId; state.selectedLeagues = [];
  teamFilterFocusDate = null;
  if (state.rangeType === 'day') { state.cal.picked = null; state.selectedDate = TODAY_DATE; state.schedule.focusDate = TODAY_DATE; }
  state.selectedTeam = null;
  renderSidebarFilters();
  showLeagueFilterToast(leagueId);
  loadFixtures();
}

// Render Mobile Quick League Filter Chips
function renderMobileLeagueChips() {
  const container = document.getElementById('mobile-league-chips-container');
  if (!container || !state.config) return;

  const topLeagueIds = [39, 2, 140, 340, 78, 135, 61, 307, 3, 253];
  const leagues = state.config.leagues.filter(l => topLeagueIds.includes(l.id));

  const chip = (league) => {
    const el = tpl('tpl-mobile-chip');
    const img = el.querySelector('img');
    if (league) {
      if (state.selectedLeague === league.id) el.classList.add('active');
      el.setAttribute('data-arg', league.id); img.src = league.logo; img.alt = league.vnName; slot(el, 'name', league.vnName);
    } else {
      if (state.selectedLeague === null) el.classList.add('active');
      el.setAttribute('data-arg', 'null'); img.remove(); slot(el, 'name', 'Tất cả giải');
    }
    return el;
  };
  container.replaceChildren(chip(null), ...leagues.map(chip));
}

function openFilterPicker(type) {
  if (!state.config) return;
  if (type === 'teams') { openTeamFilter(); return; }
  if (state.teamFilterOpen) closeTeamFilter();
  const modal = document.getElementById('modal-filter-picker');
  filterPickerTrigger = document.activeElement === document.body
    ? document.getElementById('btn-calendar')
    : document.activeElement;
  filterPickerBodyOverflow = document.body.style.overflow;
  document.getElementById('filter-picker-search').value = '';
  state.pickerExpand = { teams: false, leagues: false };
  switchFilterPicker(type);
  ensureAllTeams();
  modal.inert = false;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  document.getElementById('filter-picker-search').focus();
}

function switchFilterPicker(type) {
  state.filterPickerType = type;
  document.getElementById('filter-picker-title').textContent = 'Tìm đội bóng, giải đấu';
  const searchInput = document.getElementById('filter-picker-search');
  searchInput.placeholder = 'Gõ tên đội bóng hoặc giải đấu...';
  searchInput.setAttribute('aria-label', searchInput.placeholder);
  renderFilterPickerOptions();
}

function normalizeSearch(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim();
}

const TEAM_SEARCH_NAMES = [
  ['Manchester United', 'Man Utd', 'MU'],
  ['Manchester City', 'Man City', 'MC'],
  ['Barcelona', 'Barca'],
  ['Bayern Munich', 'Bayern München', 'Bayern'],
  ['Borussia Dortmund', 'Dortmund', 'BVB'],
  ['Paris Saint Germain', 'Paris Saint-Germain', 'PSG'],
  ['Hoàng Anh Gia Lai', 'HAGL'],
  ['Nam Định', 'Thép Xanh Nam Định'],
  ['Công An Hà Nội', 'CAHN'],
  ['Thể Công - Viettel', 'Thể Công', 'Viettel'],
  ['Sông Lam Nghệ An', 'SLNA']
].map(names => names.map(normalizeSearch));

function searchNameRank(names, query, country = '') {
  const normalized = names.filter(Boolean).map(normalizeSearch);
  if (normalized.includes(query)) return 0;
  if (normalized.some(name => name.startsWith(query))) return 1;
  if (normalized.some(name => name.split(' ').some(word => word.startsWith(query)))) return 2;
  if (query.length >= 3 && normalized.some(name => name.includes(query))) return 3;
  return normalizeSearch(country).includes(query) ? 4 : Infinity;
}

function teamSearchRank(team, query) {
  const names = [team.name, ...(team.names || [])].map(normalizeSearch);
  const aliases = TEAM_SEARCH_NAMES.filter(group => group.some(name => names.includes(name))).flat();
  return searchNameRank([...names, ...aliases], query, team.country);
}

function leagueSearchRank(league, query) {
  const aliases = { 2: ['C1', 'UCL', 'Cúp C1'], 3: ['C2', 'UEL', 'Cúp C2'], 39: ['NHA', 'EPL'], 340: ['V League', 'VLeague'] };
  return searchNameRank([league.vnName, league.name, ...(aliases[league.id] || [])], query, league.country);
}

function searchEntities(entities, query, rank) {
  const scored = entities.map(entity => ({ entity, score: rank(entity, query) })).filter(item => Number.isFinite(item.score));
  const exactOnly = query.length <= 3 && scored.some(item => item.score === 0);
  return scored.filter(item => !exactOnly || item.score === 0).sort((first, second) => first.score - second.score).map(item => item.entity);
}

function teamCatalogNotice() {
  if (state.allTeamsLoading) return H('p', { class: 'vne-filter-picker-empty vds-text-article-paragraph-standard-regular-xs', role: 'status' }, 'Đang tải đầy đủ các đội...');
  if (state.allTeamsError) return H('div', { class: 'ltd-team-catalog-error' },
    H('vds-alert-inline', { context: 'warning' }, 'Chưa tải được đầy đủ danh sách đội.'),
    H('vds-button', { variant: 'ghost', size: 'sm', 'data-action': 'ensureAllTeams' }, 'Thử lại'));
  return null;
}

async function ensureAllTeams() {
  if (state.allTeamsLoading || state.allTeams && Date.now() - state.allTeamsLoadedAt < 60000) return;
  state.allTeamsLoading = true;
  state.allTeamsError = false;
  if (document.getElementById('modal-filter-picker').classList.contains('open')) renderFilterPickerOptions();
  if (state.teamFilterOpen) renderTeamFilter();
  try {
    const response = await fetch('/api/teams');
    if (!response.ok) throw new Error('Chưa tải được danh sách đội');
    const data = await response.json();
    if (data.complete !== true || !Array.isArray(data.teams)) throw new Error('Danh sách đội chưa đầy đủ');
    state.allTeams = data.teams;
    state.allTeamsLoadedAt = Date.now();
    // Danh sách đã tải đủ: bỏ ID yêu thích không còn đội nào tương ứng (tránh hiện "Đội #id")
    const known = new Set([...(state.config?.hotTeams || []), ...data.teams].map(team => Number(team.id)));
    const valid = state.favTeams.filter(id => known.has(id));
    if (valid.length !== state.favTeams.length) {
      state.favTeams = valid;
      saveFavTeams(valid);
      window.ltdRailRender?.();
    }
  } catch (error) {
    state.allTeamsError = true;
  } finally {
    state.allTeamsLoading = false;
    if (document.getElementById('modal-filter-picker').classList.contains('open')) renderFilterPickerOptions();
    if (state.teamFilterOpen) renderTeamFilter();
    if (filterIsMobile() && state.favTeams.length && !state.allTeamsError) renderLeagueTabs();
    window.refreshFavoriteManager?.();
  }
}

function renderFilterPickerOptions() {
  if (!state.config) return;
  const query = normalizeSearch(document.getElementById('filter-picker-search').value);
  const container = document.getElementById('filter-picker-options');
  container.replaceChildren();

  const allTeams = state.allTeams || state.config.hotTeams || [];
  const notice = teamCatalogNotice();
  if (notice) container.append(notice);

  const addHeading = (text) => {
    const h = document.createElement('div');
    h.className = 'vne-pick-heading';
    h.textContent = text;
    container.append(h);
  };

  const addTeamRow = (team) => {
    const row = document.createElement('div');
    row.className = 'vne-pick-row';
    const main = document.createElement('button');
    main.type = 'button';
    const isSelected = activeTeamFilterIds().some(id => scheduleTeamId(id) === scheduleTeamId(team.id));
    main.className = `vne-filter-item-btn${isSelected ? ' active' : ''}`;
    main.setAttribute('aria-pressed', String(isSelected));
    const logo = document.createElement('img');
    logo.className = 'vne-filter-icon';
    logo.setAttribute('data-fallback', 'hide');
    logo.src = team.logo;
    logo.alt = '';
    const label = document.createElement('span');
    label.className = 'vne-filter-name-col';
    const name = document.createElement('span');
    name.className = 'vne-filter-name';
    name.textContent = team.name;
    const country = document.createElement('span');
    country.className = 'vne-filter-sub';
    country.textContent = team.country || '';
    label.append(name, country);
    main.append(logo, label);
    main.addEventListener('click', () => { closeModal('modal-filter-picker'); applyTeamIds([team.id], { notifyFilter: true, fromSearch: Boolean(query) }); });

    row.append(main);
    container.append(row);
  };

  const addLeagueBtn = (league) => {
    const button = document.createElement('button');
    button.type = 'button';
    const isSelected = state.selectedLeague === league.id;
    button.className = `vne-filter-item-btn${isSelected ? ' active' : ''}`;
    button.setAttribute('aria-pressed', String(isSelected));
    const logo = document.createElement('img');
    logo.className = 'vne-filter-icon';
    logo.setAttribute('data-fallback', 'hide');
    logo.src = league.logo;
    logo.alt = '';
    const label = document.createElement('span');
    label.className = 'vne-filter-name-col';
    const name = document.createElement('span');
    name.className = 'vne-filter-name';
    name.textContent = league.vnName || league.name;
    const country = document.createElement('span');
    country.className = 'vne-filter-sub';
    country.textContent = league.country || '';
    label.append(name, country);
    button.append(logo, label);
    button.addEventListener('click', () => { selectLeague(league.id); closeModal('modal-filter-picker'); });
    container.append(button);
  };

  const teams = searchEntities(allTeams, query, teamSearchRank);
  const leagues = searchEntities(state.config.leagues || [], query, leagueSearchRank);

  if (!query) {
    const PREVIEW = 6;
    const addMore = (key, total) => {
      if (total <= PREVIEW) return;
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'vne-pick-more';
      more.textContent = state.pickerExpand[key] ? 'Thu gọn ▴' : `Xem tất cả (${total}) ▾`;
      more.addEventListener('click', () => { state.pickerExpand[key] = !state.pickerExpand[key]; renderFilterPickerOptions(); });
      container.append(more);
    };
    const favs = allTeams.filter(t => isFavTeam(t.id));
    if (favs.length) { addHeading(`★ Đội của tôi (${favs.length})`); favs.forEach(addTeamRow); }
    const popular = allTeams.filter(t => !isFavTeam(t.id) && (state.allTeams ? t.hot : true));
    addHeading('Đội bóng phổ biến');
    (state.pickerExpand.teams ? popular : popular.slice(0, PREVIEW)).forEach(addTeamRow);
    addMore('teams', popular.length);
    addHeading('Giải đấu');
    (state.pickerExpand.leagues ? leagues : leagues.slice(0, PREVIEW)).forEach(addLeagueBtn);
    addMore('leagues', leagues.length);
  } else {
    if (teams.length) { addHeading(`Đội bóng (${teams.length})`); teams.forEach(addTeamRow); }
    if (leagues.length) { addHeading(`Giải đấu (${leagues.length})`); leagues.forEach(addLeagueBtn); }
    if (!teams.length && !leagues.length && !state.allTeamsLoading && !state.allTeamsError) {
      const message = document.createElement('p');
      message.className = 'vne-filter-picker-empty';
      message.textContent = 'Không tìm thấy kết quả phù hợp.';
      container.append(message);
    }
  }
  container.scrollTop = 0;
}

function selectLeague(leagueId) {
  if (['future', 'past'].includes(state.currentMode) && state.selectedLeague === leagueId) {
    clearFilters();
    return;
  }
  state.favMode = false;
  state.selectedTeams = [];
  state.selectedLeague = (state.selectedLeague === leagueId) ? null : leagueId; state.selectedLeagues = [];
  if (state.rangeType === 'day') { state.cal.picked = null; state.selectedDate = TODAY_DATE; state.schedule.focusDate = TODAY_DATE; }
  state.selectedTeam = null; // reset team when league clicked
  renderSidebarFilters();
  showLeagueFilterToast(state.selectedLeague);
  loadFixtures();
}

function filterFavoriteLeagues() {
  const ids = getFavoriteLeagueIds().map(Number);
  if (!ids.length) return;
  closeTeamFilter();
  state.favMode = false;
  state.selectedTeams = [];
  state.selectedTeam = null;
  state.selectedLeague = null;
  state.selectedLeagues = ids;
  if (state.rangeType === 'day') { state.cal.picked = null; state.selectedDate = TODAY_DATE; state.schedule.focusDate = TODAY_DATE; }
  state.searchQuery = '';
  renderSidebarFilters();
  showFilterToast('các giải yêu thích');
  loadFixtures();
}

function selectTeam(teamId) {
  exitLiveFilter();
  if (['future', 'past'].includes(state.currentMode)) {
    if (state.selectedTeam === teamId) { clearFilters(); return; }
    resetScheduleControls();
    resetRange();
    state.selectedDate = TODAY_DATE;
    state.schedule.focusDate = TODAY_DATE;
  }
  state.favMode = false;
  state.selectedTeams = [];
  state.selectedTeam = (state.selectedTeam === teamId) ? null : teamId;
  state.selectedLeague = null; // reset league when team clicked state.selectedLeagues = [];
  renderSidebarFilters();
  showFilterToast(state.selectedTeam ? favTeamPool().find(team => Number(team.id) === Number(state.selectedTeam))?.name : '');
  loadFixtures();
}

function clearFilters({ restoreMobileTop = true } = {}) {
  showFilterToast();
  state.matchStatus = 'all';
  scheduleLiveRefresh();
  resetScheduleControls();
  if (['future', 'past'].includes(state.currentMode)) state.schedule.focusDate = TODAY_DATE;
  state.favMode = false;
  state.selectedTeams = [];
  resetRange();
  state.selectedLeague = null; state.selectedLeagues = [];
  state.selectedTeam = null;
  state.searchQuery = '';
  state.selectedDate = TODAY_DATE; // Reset to Hôm nay
  document.querySelectorAll('#sidebar-search-input').forEach(searchInput => {
    searchInput.value = '';
  });
  renderSidebarFilters();
  generateDateTabs();
  const loaded = loadFixtures();
  if (restoreMobileTop) restoreMobileDefaultView(loaded);
}

// Mobile: sau khi đặt lại bộ lọc, trả trang về trạng thái mặc định (đầu trang: ads, header, hàng lọc hiện)
function restoreMobileDefaultView(pending) {
  if (!window.matchMedia('(max-width: 768px)').matches) return;
  const toTop = () => {
    scrollDirAccum = 0;
    document.body.classList.remove('is-header-hidden');
    document.getElementById('ltd-controls')?.classList.remove('is-filters-hidden');
    scheduleScrollTarget = null;
    window.scrollTo({ top: 0, behavior: 'instant' });
    scheduleControlsScrollY = 0;
  };
  toTop();
  // Render/cuộn-tới-hôm-nay chạy muộn sau khi tải xong: giữ về đầu trang tới khi ổn định, dừng ngay nếu người dùng chạm/cuộn
  let touched = false;
  const stop = () => { touched = true; };
  ['touchstart', 'wheel', 'pointerdown'].forEach(type => window.addEventListener(type, stop, { once: true, passive: true }));
  const again = () => { if (!touched) toTop(); };
  Promise.resolve(pending).catch(() => {}).then(() => {
    [0, 120, 350, 800].forEach(delay => setTimeout(again, delay));
    setTimeout(() => ['touchstart', 'wheel', 'pointerdown'].forEach(type => window.removeEventListener(type, stop)), 900);
  });
}

// ---------------- Gợi ý ngày có lịch theo bộ lọc (giải / đội / Đội của tôi) ----------------
let matchDaysRequestId = 0;

function hasMatchFilter() {
  return !!(state.selectedLeague || state.selectedLeagues.length || state.selectedTeam || state.favMode || state.matchStatus !== 'all');
}

function currentMatchDaysKey() {
  if (!hasMatchFilter() || state.currentMode === 'live') return '';
  return [state.currentMode, state.selectedLeague || '', state.selectedLeagues.join(','), state.selectedTeam || '', state.favMode ? state.selectedTeams.join(',') : ''].join('|');
}

function currentFilterLabel() {
  if (state.favMode) return `${state.selectedTeams.length} đội đã chọn`;
  if (state.selectedTeam) return favTeamPool().find(team => Number(team.id) === Number(state.selectedTeam))?.name || 'đội này';
  if (state.selectedLeague) {
    const l = (state.config?.leagues || []).find(x => x.id === state.selectedLeague);
    return l?.vnName || l?.name || 'giải này';
  }
  return '';
}

function formatDayLabel(dateStr) {
  const names = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const d = new Date(`${dateStr}T00:00:00Z`);
  const diff = Math.round((d - new Date(TODAY_DATE)) / 86400000);
  const title = diff === 0 ? 'Hôm nay' : diff === 1 ? 'Ngày mai' : diff === -1 ? 'Hôm qua' : names[d.getUTCDay()];
  return { title, sub: `${d.getUTCDate()}/${d.getUTCMonth() + 1}` };
}

// Lấy danh sách ngày có trận của bộ lọc hiện tại; nếu ngày đang chọn không có trận thì tự nhảy tới ngày gần nhất
async function ensureMatchDays() {
  const key = currentMatchDaysKey();
  if (!key) {
    if (state.matchDays) { state.matchDays = null; state.matchDaysKey = ''; generateDateTabs(); }
    return;
  }
  if (key === state.matchDaysKey && state.matchDays) return;

  const requestId = ++matchDaysRequestId;
  const mode = state.currentMode === 'past' ? 'past' : 'future';
  const base = { mode };
  let urls;
  if (state.favMode) urls = state.selectedTeams.map(id => new URLSearchParams({ ...base, team_id: id }));
  else {
    const p = new URLSearchParams(base);
    if (state.selectedLeague) p.set('league_id', state.selectedLeague);
    if (state.selectedTeam) p.set('team_id', state.selectedTeam);
    urls = [p];
  }
  let matches = [];
  try {
    matches = (await Promise.all(urls.map(p => fetchFixtures(p)))).flat();
  } catch (err) {
    console.error('Không tải được ngày có lịch:', err);
    return;
  }
  if (requestId !== matchDaysRequestId) return;

  const days = {};
  const seen = new Set();
  matches.forEach(m => {
    const id = m.fixture_id ?? `${m.event_date}-${m.home_team?.team_id}-${m.away_team?.team_id}`;
    if (seen.has(id)) return;
    seen.add(id);
    const day = window.vdsFixtureDay(m.event_date);
    if (day) days[day] = (days[day] || 0) + 1;
  });
  state.matchDays = days;
  state.matchDaysKey = key;

  const list = Object.keys(days).sort();
  if (list.length && !days[state.selectedDate]) {
    // Ngày đang chọn không có trận: tự chuyển tới ngày gần nhất có trận
    state.selectedDate = mode === 'past' ? list[list.length - 1] : list[0];
  }
  generateDateTabs();
}

// ---------------- Xem theo khoảng: Cuối tuần / Tuần / Vòng ----------------
const VN_DAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
function addDaysIso(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function dowOf(iso) { return new Date(`${iso}T00:00:00Z`).getUTCDay(); }
function mondayOf(iso) { return addDaysIso(iso, -((dowOf(iso) + 6) % 7)); }
function fmtDM(iso) { const [, m, d] = iso.split('-'); return `${Number(d)}/${Number(m)}`; }

function resetRange() {
  teamFilterFocusDate = null;
  state.schedule.pastDays = 7;
  state.cal.picked = null;
  state.rangeType = 'day';
  state.rangeOffset = 0;
  state.rangeRound = null;
  state.rounds = [];
  state.rangeSub = '';
  state.roundSpan = null;
}

const FINISHED_STATUS = ['FT', 'AET', 'PEN', 'AWD', 'WO'];
function roundLabel(r) {
  if (r == null) return 'Vòng đấu';
  const s = String(r);
  let m;
  if ((m = s.match(/^Regular Season - (\d+)/))) return `Vòng ${m[1]}`;
  if ((m = s.match(/^League Stage - (\d+)/))) return `Lượt ${m[1]}`;
  if ((m = s.match(/^Group Stage - (\d+)/))) return `Vòng bảng lượt ${m[1]}`;
  if ((m = s.match(/^(?:\d+\w* )?Qualifying Round - (\d+)|^(\d+)\w* Qualifying Round/))) return `Vòng loại thứ ${m[1] || m[2]}`;
  if (/^Round of 16/i.test(s)) return 'Vòng 1/8';
  if (/^Round of 32/i.test(s)) return 'Vòng 1/16';
  if (/^Quarter/i.test(s)) return 'Tứ kết';
  if (/^Semi/i.test(s)) return 'Bán kết';
  if (/^3rd Place/i.test(s)) return 'Tranh hạng ba';
  if (/^Final/i.test(s)) return 'Chung kết';
  if (/Play-?offs?/i.test(s)) return 'Play-off';
  return s.replace(/ - (\d+)$/, ' $1');
}

function activeSpan() {
  if (state.rangeType === 'round') return state.roundSpan || null;
  if (state.rangeType === 'week' || state.rangeType === 'weekend') return computeRange();
  if (state.rangeType === 'date') return { from: state.selectedDate, to: state.selectedDate };
  return null;
}

function roundKeysByDate(list) {
  const first = {};
  list.forEach(m => {
    if (!m.round) return;
    const t = m.event_timestamp || Date.parse(m.event_date) || 0;
    if (first[m.round] === undefined || t < first[m.round]) first[m.round] = t;
  });
  return Object.keys(first).sort((a, b) => first[a] - first[b]);
}

function computeRange() {
  if (state.rangeType === 'week') {
    const mon = addDaysIso(mondayOf(TODAY_DATE), 7 * state.rangeOffset);
    return { from: mon, to: addDaysIso(mon, 6) };
  }
  if (state.rangeType === 'weekend') {
    const fri = addDaysIso(mondayOf(TODAY_DATE), 4 + 7 * state.rangeOffset);
    return { from: fri, to: addDaysIso(fri, 2) };
  }
  return { from: state.selectedDate, to: state.selectedDate };
}

function weekOffsetLabel(o) {
  const past = state.currentMode === 'past';
  if (o === 0) return 'Tuần này';
  if (o === 1) return 'Tuần sau';
  if (o === 2) return 'Tuần kế tiếp';
  if (o === -1) return 'Tuần trước';
  return o > 0 ? `${o} tuần nữa` : `${-o} tuần trước`;
}

function presetDefs() {
  // "Tuần này" và các tuần khác đã gom vào nút Tuỳ chọn xem (cuối timeline)
  return [{ key: 'today', label: 'Hôm nay', sub: fmtDM(TODAY_DATE), type: 'day' }];
}

function computeRangeFor(type, offset) {
  if (type === 'weekend') {
    const fri = addDaysIso(mondayOf(TODAY_DATE), 4 + 7 * offset);
    return { from: fri, to: addDaysIso(fri, 2) };
  }
  const mon = addDaysIso(mondayOf(TODAY_DATE), 7 * offset);
  return { from: mon, to: addDaysIso(mon, 6) };
}

function isPresetActive(def) {
  if (def.type === 'day') return state.rangeType === 'day' && state.selectedDate === TODAY_DATE;
  if (def.type === 'round') return state.rangeType === 'round';
  return state.rangeType === def.type && state.rangeOffset === def.offset;
}

function todayInSpan() {
  const sp = state.currentMode !== 'live' && state.rangeType !== 'day' ? activeSpan() : null;
  return !!sp && sp.from <= TODAY_DATE && TODAY_DATE <= sp.to;
}

function showFixtureSkeleton(container) {
  container.setAttribute('aria-busy', 'true');
  if (!container.querySelector(':scope > .ltd-fixture-skeleton')) {
    container.replaceChildren(tpl('tpl-ltd-fixtures-skeleton'));
  }
}

function setTimelineLoading(loading) {
  document.getElementById('ltd-controls').classList.toggle('is-timeline-loading', loading);
  document.querySelector('.vne-date-nav-bar').setAttribute('aria-busy', String(loading));
}

function renderRangePresets() {
  const el = document.getElementById('range-presets');
  if (!el) return;
  if (isScheduleView()) { el.replaceChildren(); el.hidden = true; return; }
  if (state.currentMode === 'live') { el.replaceChildren(); el.hidden = true; return; }
  el.hidden = false;
  el.replaceChildren(...presetDefs().map(def => {
    const b = tpl('tpl-range-chip');
    if (isPresetActive(def)) b.classList.add('active');
    if (def.type === 'day' && todayInSpan()) b.classList.add('in-week');
    b.setAttribute('aria-pressed', String(isPresetActive(def))); b.setAttribute('data-arg', def.key);
    slot(b, 'label', def.label);
    if (def.sub) b.append(H('span', { class: 'date-day-sub' }, def.sub));
    return b;
  }));
}

// Khi đổi ngày/tuần lúc thanh timeline đang sticky: tự cuộn về đầu danh sách trận
function scrollToScheduleTop(instant) {
  const box = document.getElementById('matches-main-container');
  if (!box) return;
  const target = box.getBoundingClientRect().top + window.scrollY - scheduleScrollOffset();
  if (window.scrollY > target + 4) window.scrollTo({ top: Math.max(0, target), behavior: instant ? 'auto' : 'smooth' });
}

function applyRangePreset(key) {
  const def = presetDefs().find(d => d.key === key);
  if (!def) return;
  if (def.type === 'day') { selectDate(TODAY_DATE, true); return; }
  state.rangeType = def.type;
  state.rangeOffset = def.offset || 0;
  state.rangeRound = null;
  generateDateTabs();
  scrollToScheduleTop();
  loadFixtures();
}

function rangeNavLabel() {
  if (state.rangeType === 'round') {
    return { main: roundLabel(state.rangeRound), sub: state.rangeSub };
  }
  const { from, to } = computeRange();
  const sub = state.rangeType === 'week' ? weekOffsetLabel(state.rangeOffset) : state.rangeType === 'date' ? 'Ngày đã chọn' : 'Cuối tuần';
  return { main: `${fmtDM(from)} – ${fmtDM(to)}`, sub };
}

function navOff(dir) {
  if (state.rangeType === 'round') {
    const i = state.rounds.indexOf(state.rangeRound);
    return i === -1 || state.rounds[i + dir] === undefined;
  }
  const past = state.currentMode === 'past';
  if (state.rangeType === 'date') return past ? dir > 0 && state.selectedDate >= TODAY_DATE : false;
  return past ? (dir > 0 && state.rangeOffset >= 0) : (dir < 0 && state.rangeOffset <= -12);
}

function leagueNameById(id) {
  const l = (state.config?.leagues || []).find(x => x.id === id);
  return l?.vnName || l?.name || 'Giải đấu';
}

function renderRangeNavigator(container) {
  const label = rangeNavLabel();
  const step = (dir, text, name) => H('button', { type: 'button', class: 'vne-range-step', 'data-action': 'stepRange', 'data-arg': String(dir), 'aria-label': name, disabled: navOff(dir) }, text);
  const leagueName = leagueNameById(state.selectedLeague);
  container.replaceChildren(
    step(-1, '‹', 'Trước'),
    H('div', { class: 'vne-range-label' }, H('strong', null, label.main), label.sub ? H('span', null, label.sub) : null),
    step(1, '›', 'Sau'),
    state.rangeType === 'round' && state.selectedLeague ? H('button', { type: 'button', class: 'vne-range-league', 'data-action': 'selectLeagueTab', 'data-arg': 'null', 'aria-label': `Bỏ lọc giải ${leagueName}` }, `${leagueName} `, H('span', { 'aria-hidden': 'true' }, '✕')) : null);
}

function stepRange(dir) {
  if (navOff(dir)) return;
  if (state.rangeType === 'round') {
    const i = state.rounds.indexOf(state.rangeRound);
    const next = state.rounds[i + dir];
    if (i === -1 || next === undefined) return;
    state.rangeRound = next;
  } else if (state.rangeType === 'date') {
    state.selectedDate = addDaysIso(state.selectedDate, dir);
  } else {
    state.rangeOffset += dir;
  }
  generateDateTabs();
  scrollToScheduleTop();
  loadFixtures();
  // Mobile: giữ bộ chọn tuần (‹ nhãn ›) nằm trọn trong khung, nút lịch cố định ngoài cùng bên phải
  requestAnimationFrame(() => {
    const bar = document.querySelector('.vne-date-nav-bar.is-range');
    if (bar && window.matchMedia('(max-width: 640px)').matches) bar.scrollTo({ left: bar.scrollWidth, behavior: 'smooth' });
  });
}

function rangeBaseParams() {
  const p = new URLSearchParams({ mode: state.currentMode === 'past' ? 'past' : 'future' });
  if (state.selectedLeague) p.set('league_id', state.selectedLeague);
  if (state.selectedTeam) p.set('team_id', state.selectedTeam);
  if (state.searchQuery) p.set('search', state.searchQuery);
  return p;
}

async function loadRangeFixtures(requestId) {
  const container = document.getElementById('matches-main-container');
  showFixtureSkeleton(container);
  try {
    const base = rangeBaseParams();
    let matches = [];
    let live = [];
    if (state.rangeType === 'round') {
      const all = state.currentMode === 'future' && state.selectedLeague
        ? scheduleRoundMatches(filterScheduleMatches(await fetchLeagueWindow(state.selectedLeague)))
        : await fetchFixtures(base);
      const rounds = roundKeysByDate(all);
      state.rounds = rounds;
      if (state.rangeRound == null || !rounds.includes(state.rangeRound)) {
        state.rangeRound = state.currentMode === 'past' ? rounds[rounds.length - 1] : firstUpcomingRound(rounds, all);
      }
      matches = all.filter(m => m.round === state.rangeRound);
      const dates = matches.map(m => window.vdsFixtureDay(m.event_date)).filter(Boolean).sort();
      state.roundSpan = dates.length ? { from: dates[0], to: dates[dates.length - 1] } : null;
      state.rangeSub = dates.length ? (dates[0] === dates[dates.length - 1] ? fmtDM(dates[0]) : `${fmtDM(dates[0])} – ${fmtDM(dates[dates.length - 1])}`) : '';
    } else {
      const { from, to } = computeRange();
      const days = [];
      for (let d = from; d <= to; d = addDaysIso(d, 1)) days.push(d);
      if (state.currentMode === 'future' && from < TODAY_DATE) {
        matches = filterScheduleMatches(await fetchScheduleRange(from, to)); // có cả ngày đã qua: dùng nguồn lịch đầy đủ
      } else {
        const results = await Promise.all(days.map(d => {
          const p = new URLSearchParams(base);
          p.set('date', d);
          return fetchTeamFilterFixtures(p);
        }));
        matches = results.flat();
      }
      if (state.currentMode === 'future' && days.includes(TODAY_DATE)) live = await loadLivePreview(base);
    }
    if (requestId !== fixturesRequestId) return;

    const seen = new Set();
    matches = matches.filter(m => { const k = m.fixture_id; if (k == null) return true; if (seen.has(k)) return false; seen.add(k); return true; });
    matches = applyFavFilter(matches).filter(matchStatusPass);
    live = applyFavFilter(live).filter(matchStatusPass);
    state.allFixtures = matches;
    state.liveMatches = live;
    generateDateTabs();
    renderRangeMatches(matches, live);
    checkLiveMatches();
  } catch (err) {
    if (requestId !== fixturesRequestId) return;
    console.error('Error fetching range fixtures:', err);
    container.replaceChildren(H('div', { class: 'ltd-load-error' }, 'Không thể tải dữ liệu lúc này. Vui lòng thử lại sau!'));
  } finally {
    if (requestId === fixturesRequestId) container.setAttribute('aria-busy', 'false');
  }
}

function renderRangeMatches(matches, live) {
  const container = document.getElementById('matches-main-container');
  container.replaceChildren();
  if (!matches.length && !live.length) {
    const empty = document.createElement('div');
    empty.className = 'vne-range-empty';
    empty.textContent = 'Không có trận đấu nào trong khoảng thời gian này.';
    container.append(empty);
    return;
  }
  const addSection = (title, list, isToday) => {
    const section = document.createElement('section');
    section.className = 'vne-range-day';
    const heading = document.createElement('div');
    heading.className = 'vne-day-heading';
    const [dayName, ...dateParts] = String(title).split(',');
    const nameEl = document.createElement('span'); nameEl.className = 'vne-day-name'; nameEl.textContent = dayName.trim();
    heading.append(nameEl);
    if (dateParts.length) { const dEl = document.createElement('span'); dEl.className = 'vne-day-date'; dEl.textContent = dateParts.join(',').trim(); heading.append(dEl); }
    if (isToday) heading.classList.add('is-today');
    if (isToday) {
      const tag = document.createElement('span');
      tag.className = 'vne-day-tag';
      tag.textContent = 'Hôm nay';
      heading.append(tag);
    }
    const listEl = document.createElement('div');
    const grouped = {};
    list.forEach(match => {
      const id = match.league_id;
      if (!grouped[id]) grouped[id] = { league: match.league_meta || match.league, round: match.round, matches: [] };
      grouped[id].matches.push(match);
    });
    renderTimelineView(grouped, listEl);
    if (listEl.querySelector('.vne-past-empty')) return; // ngày chưa có trận kết thúc: ẩn cả mục
    section.append(heading, listEl);
    container.append(section);
  };
  if (live.length) addSection('Đang diễn ra', live, false);
  const byDay = {};
  matches.forEach(m => { const d = window.vdsFixtureDay(m.event_date); (byDay[d] = byDay[d] || []).push(m); });
  const days = Object.keys(byDay).sort();
  if (state.currentMode === 'past') days.reverse();
  days.forEach(d => addSection(`${VN_DAYS[dowOf(d)]}, ${fmtDM(d)}`, byDay[d], d === TODAY_DATE));
  if (!container.children.length) {
    const empty = document.createElement('div');
    empty.className = 'vne-range-empty';
    empty.textContent = 'Chưa có trận nào kết thúc trong khoảng thời gian này.';
    container.append(empty);
  }
  if (window.lucide) lucide.createIcons();
}

// ---------------- Lịch chọn ngày thông minh ----------------
state.cal = { open: false, tab: 'day', month: '', days: null, key: '', cache: {}, roundLeague: null, rounds: {}, counts: {}, weekGrid: false, leagueOpen: false };

// ---- Lịch theo khoảng ngày bất kỳ: API có dữ liệu bao nhiêu thì cho chọn bấy nhiêu ----
async function fetchScheduleRange(from, to, leagueId = null, results = false) {
  const params = new URLSearchParams({ view: results ? 'results' : 'schedule', from, to });
  if (leagueId) params.set('league_id', leagueId);
  const response = await fetch(`/api/fixtures?${params}`);
  if (!response.ok) throw new Error('Không thể tải lịch theo khoảng ngày');
  const data = await response.json();
  if (data.complete !== true || !Array.isArray(data.matches)) throw new Error('Dữ liệu chưa đầy đủ');
  return data.matches;
}

async function fetchLeagueWindow(leagueId) {
  const lists = await Promise.all([
    fetchScheduleRange(addDaysIso(TODAY_DATE, -60), TODAY_DATE, leagueId),
    fetchScheduleRange(addDaysIso(TODAY_DATE, 1), addDaysIso(TODAY_DATE, 62), leagueId),
    fetchScheduleRange(addDaysIso(TODAY_DATE, 63), addDaysIso(TODAY_DATE, 124), leagueId),
    fetchScheduleRange(addDaysIso(TODAY_DATE, 125), addDaysIso(TODAY_DATE, 186), leagueId)
  ]);
  return lists.flat();
}

function roundLastDate(all, key) {
  return all.filter(match => match.round === key).map(match => window.vdsFixtureDay(match.event_date)).filter(Boolean).sort().at(-1) || '';
}

// Dùng cùng tập trận cho bộ chọn vòng và danh sách trận đã lọc.
function scheduleRoundMatches(matches) {
  const { from, to } = computeRangeFor('week', 0);
  return matches.filter(match => {
    const day = match.schedule_day;
    return match.round && (
      schedulePending(match) && day >= TODAY_DATE ||
      match.schedule_kind === 'finished' && day >= from && day <= to
    );
  });
}

function firstUpcomingRound(rounds, all) {
  return rounds.find(key => roundLastDate(all, key) >= TODAY_DATE) || rounds[0];
}

function shiftMonthKey(yearMonth, delta) {
  const [year, month] = yearMonth.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}`;
}

function calDaySet() {
  const extra = (state.cal.extra || {})[calKey()];
  if (!state.cal.days && !extra) return null;
  return new Set([...(state.cal.days || []), ...(extra ? extra.days : [])]);
}

function calCounts() {
  const base = state.cal.counts[calKey()];
  const extra = (state.cal.extra || {})[calKey()];
  if (!base && !extra) return null;
  return { ...(base || {}), ...(extra ? extra.counts : {}) };
}

async function ensureCalSpan(from, to) {
  if (state.currentMode === 'live') return;
  const key = calKey();
  state.cal.extra = state.cal.extra || {};
  const entry = state.cal.extra[key] = state.cal.extra[key] || { days: new Set(), counts: {}, spans: new Set() };
  const spanKey = `${from}|${to}`;
  const past = state.currentMode === 'past';
  const end = past && to > TODAY_DATE ? TODAY_DATE : to;
  if (entry.spans.has(spanKey) || from > end) return;
  entry.spans.add(spanKey);
  try {
    const matches = filterScheduleMatches(await fetchScheduleRange(from, end, null, past), false);
    matches.forEach(match => {
      entry.days.add(match.schedule_day);
      entry.counts[match.schedule_day] = (entry.counts[match.schedule_day] || 0) + 1;
    });
  } catch (error) {
    entry.spans.delete(spanKey);
    console.error('Không tải được ngày có trận:', error);
    return;
  }
  if (state.cal.open && calKey() === key) renderCalendar();
}

function ensureCalMonth() {
  if (!state.cal.open || state.cal.tab === 'round') return;
  const [year, month] = state.cal.month.split('-').map(Number);
  const first = `${year}-${pad2(month)}-01`;
  const last = addDaysIso(`${month === 12 ? year + 1 : year}-${pad2(month === 12 ? 1 : month + 1)}-01`, -1);
  ensureCalSpan(mondayOf(first), addDaysIso(mondayOf(last), 6));
}

function ensureCalWeekSpan() {
  if (!state.cal.open || state.cal.tab !== 'week' || state.cal.weekGrid) return;
  const past = state.currentMode === 'past';
  ensureCalSpan(computeRangeFor('week', past ? -5 : -2).from, computeRangeFor('week', past ? 0 : 5).to);
}

function calKey() {
  return [state.currentMode === 'past' ? 'past' : 'future', state.selectedLeague || '', state.selectedLeagues.join(','), state.selectedTeam || '', state.favMode ? state.selectedTeams.join(',') : '',
    state.currentMode === 'future' ? `${TODAY_DATE}|${state.searchQuery}` : ''].join('|');
}

async function loadCalDays() {
  const key = calKey();
  if (state.currentMode === 'past' && state.rangeType === 'day') {
    const matches = filterScheduleMatches(await resultWindowMatches(), false);
    const counts = {};
    matches.forEach(match => { counts[match.schedule_day] = (counts[match.schedule_day] || 0) + 1; });
    state.cal.counts[key] = counts;
    return new Set(Object.keys(counts));
  }
  if (state.currentMode === 'future') {
    const matches = filterScheduleMatches(state.favMode && state.rangeType === 'day'
      ? await scheduleFavoriteMatches()
      : state.selectedTeam && state.rangeType === 'day'
      ? await scheduleFavoriteMatches([state.selectedTeam])
      : state.selectedLeague && state.rangeType === 'day'
      ? await scheduleLeagueMatches(state.selectedLeague)
      : await fetchScheduleMatches(addDaysIso(TODAY_DATE, -7), addDaysIso(mondayOf(TODAY_DATE), 41)), false);
    const counts = {};
    matches.forEach(match => { counts[match.schedule_day] = (counts[match.schedule_day] || 0) + 1; });
    state.cal.counts[key] = counts;
    return new Set(Object.keys(counts));
  }
  if (state.cal.cache[key]) return state.cal.cache[key];
  const mode = state.currentMode === 'past' ? 'past' : 'future';
  let urls;
  if (state.favMode && state.selectedTeams.length) urls = state.selectedTeams.map(id => new URLSearchParams({ mode, team_id: id }));
  else if (state.selectedLeague || state.selectedTeam) {
    const p = new URLSearchParams({ mode });
    if (state.selectedLeague) p.set('league_id', state.selectedLeague);
    if (state.selectedTeam) p.set('team_id', state.selectedTeam);
    urls = [p];
  } else {
    // Chưa lọc: API giới hạn 150 trận/lần gọi, nên tải theo từng giải để không thiếu ngày
    urls = (state.config?.leagues || []).map(l => new URLSearchParams({ mode, league_id: l.id }));
  }
  const lists = await Promise.all(urls.map(p => fetchFixtures(p).catch(() => [])));
  const set = new Set();
  const counts = {};
  const seenIds = new Set();
  lists.flat().forEach(m => {
    const d = window.vdsFixtureDay(m.event_date);
    if (!d) return;
    set.add(d);
    if (m.fixture_id != null) { if (seenIds.has(m.fixture_id)) return; seenIds.add(m.fixture_id); }
    counts[d] = (counts[d] || 0) + 1;
  });
  state.cal.cache[key] = set;
  state.cal.counts[key] = counts;
  return set;
}

function pad2(n) { return String(n).padStart(2, '0'); }

function toggleCalendar() {
  if (state.cal.open) closeCalendar(false); else openCalendar();
}

const calendarMobile = window.matchMedia('(max-width: 768px)');
calendarMobile.addEventListener('change', () => {
  if (state.cal.open) closeCalendar(true);
});

function openCalendar() {
  const pop = document.getElementById('cal-popover');
  const btn = document.getElementById('btn-calendar');
  if (!pop) return;
  const anchor = state.rangeType === 'week' || state.rangeType === 'weekend' ? computeRange().from : (state.rangeType === 'date' ? state.selectedDate : (state.cal.picked || TODAY_DATE));
  state.cal.open = true;
  state.cal.weekGrid = false;
  state.cal.leagueOpen = false;
  state.cal.roundLeague = state.selectedLeague || null; // đã lọc giải thì tab Vòng dùng luôn giải đó; chưa lọc thì để người dùng chọn
  state.cal.tab = state.rangeType === 'round' ? 'round' : (state.rangeType === 'week' || state.rangeType === 'weekend') ? 'week' : 'day';
  state.cal.month = anchor.slice(0, 7);
  const key = calKey();
  state.cal.days = state.cal.cache[key] || null;
  state.cal.key = key;
  pop.hidden = false;
  btn?.setAttribute('aria-expanded', 'true');
  if (calendarMobile.matches) {
    const bd = document.createElement('div');
    bd.id = 'cal-backdrop';
    bd.className = 'vne-fav-backdrop';
    bd.addEventListener('click', () => closeCalendar(false));
    document.body.append(bd, pop);
  }
  renderCalendar();
  if (state.cal.tab === 'round') ensureCalRounds();
  else { focusCalDay(anchor); ensureCalMonth(); ensureCalWeekSpan(); }
  if (!state.cal.days) {
    loadCalDays().then(set => {
      if (!state.cal.open || state.cal.key !== calKey()) return;
      state.cal.days = set;
      const focused = document.activeElement?.dataset?.date;
      renderCalendar();
      if (focused) focusCalDay(focused);
    }).catch(err => console.error('Không tải được ngày có trận:', err));
  }
}

function closeCalendar(returnFocus = true) {
  const pop = document.getElementById('cal-popover');
  const btn = document.getElementById('btn-calendar');
  state.cal.open = false;
  document.getElementById('cal-backdrop')?.remove();
  if (pop) {
    pop.hidden = true;
    if (pop.parentElement === document.body) btn?.after(pop);
  }
  btn?.setAttribute('aria-expanded', 'false');
  if (returnFocus) btn?.focus();
}

function toggleHeaderNotifications(open) {
  const panel = document.getElementById('ltd-notifications');
  panel.hidden = typeof open === 'boolean' ? !open : !panel.hidden;
  document.getElementById('ltd-notifications-toggle').setAttribute('aria-expanded', String(!panel.hidden));
}

function focusCalDay(iso) {
  const el = document.querySelector(`#cal-popover .cal-day[data-date="${iso}"]:not(:disabled)`)
    || document.querySelector('#cal-popover .cal-day[tabindex="0"]:not(:disabled)');
  if (el) el.focus({ preventScroll: true });
}

function stepCalMonth(dir) {
  const cm = TODAY_DATE.slice(0, 7), past = state.currentMode === 'past';
  const next = shiftMonthKey(state.cal.month, dir);
  if (next < shiftMonthKey(cm, -12) || (past ? next > cm : next > shiftMonthKey(cm, 12))) return;
  state.cal.month = next;
  renderCalendar();
  ensureCalMonth();
}

function nearestMatchDay() {
  const days = state.cal.days;
  if (!days || !days.size) return null;
  const list = [...days].sort();
  if (state.currentMode === 'past') return [...list].reverse().find(d => d <= TODAY_DATE) || null;
  return list.find(d => d >= TODAY_DATE) || null;
}

function renderCalendar() {
  const pop = document.getElementById('cal-popover');
  if (!pop) return;
  const tab = state.cal.tab || 'day';
  const tabs = [['day', 'Ngày'], ['week', 'Tuần'], ['round', 'Vòng']];
  const seg = H('div', { class: 'cal-seg', role: 'tablist', 'aria-label': 'Xem theo' }, ...tabs.map(([k, l]) =>
    H('button', { type: 'button', role: 'tab', class: `cal-seg-btn${tab === k ? ' active' : ''}`, 'aria-selected': String(tab === k), 'data-action': 'setCalTab', 'data-arg': k }, l)));
  const reset = H('div', { class: 'cal-reset-row' }, H('button', { type: 'button', class: 'cal-reset', 'data-action': 'resetCalView', disabled: !hasCalendarSelection() }, 'Đặt lại'));
  const head = H('div', { class: 'cal-sheet-head' }, H('h3', { class: 'cal-sheet-title' }, 'Tuỳ chọn xem'), H('button', { type: 'button', class: 'cal-sheet-close', 'data-action': 'closeCalendar', 'aria-label': 'Đóng' }, '×'));
  const rows = tab === 'round' ? calRoundBody() : tab === 'week' && !state.cal.weekGrid ? calWeekListBody() : calGridBody(tab);
  const content = H('div', { class: 'cal-sheet-content' }, ...(MATCH_STATUS_UI ? [matchStatusRow()] : []), ...rows.filter(Boolean));
  pop.replaceChildren(head, seg, content, reset);
}

function isCalDayDisabled(day, days) {
  if (state.currentMode === 'past' && day > TODAY_DATE) return true;
  if ((state.currentMode === 'live' || state.currentMode === 'future') && day < addDaysIso(TODAY_DATE, -1)) return true;
  return days !== null && !days.has(day);
}

function calGridBody(tab) {
  const isWeek = tab === 'week';
  const [y, m] = state.cal.month.split('-').map(Number);
  const first = `${y}-${pad2(m)}-01`;
  const nextFirst = `${m === 12 ? y + 1 : y}-${pad2(m === 12 ? 1 : m + 1)}-01`;
  const lastDay = addDaysIso(nextFirst, -1);
  const days = calDaySet();
  const hasData = days !== null;
  const range = state.rangeType === 'round' ? null : computeRange();
  const nearest = nearestMatchDay();
  const curM = TODAY_DATE.slice(0, 7);
  const isPast = state.currentMode === 'past';
  const prevOff = state.cal.month <= shiftMonthKey(state.currentMode === 'future' ? addDaysIso(TODAY_DATE, -1).slice(0, 7) : curM, state.currentMode === 'future' ? 0 : -12);
  const nextOff = isPast ? state.cal.month >= curM : state.cal.month >= shiftMonthKey(curM, 12);

  const weeks = [];
  for (let monday = mondayOf(first); monday <= lastDay; monday = addDaysIso(monday, 7)) {
    const cells = [];
    const weekDisabled = isPast ? monday > TODAY_DATE : false;
    for (let i = 0; i < 7; i++) {
      const d = addDaysIso(monday, i);
      const inMonth = d.slice(0, 7) === state.cal.month;
      const disabled = isWeek ? weekDisabled : isCalDayDisabled(d, days);
      const has = hasData && days.has(d);
      const selected = !isWeek && (state.rangeType === 'day' || state.rangeType === 'date') && d === (state.rangeType === 'date' ? state.selectedDate : (state.cal.picked || TODAY_DATE));
      const inRange = range && state.rangeType !== 'day' && d >= range.from && d <= range.to;
      const cls = ['cal-day', inMonth ? '' : 'out', d === TODAY_DATE ? 'today' : '', has ? 'has-match' : '', hasData && !has ? 'no-match' : '', selected && !disabled ? 'selected' : '', inRange ? 'in-range' : '', disabled ? 'is-disabled' : ''].filter(Boolean).join(' ');
      const label = `${VN_DAYS[dowOf(d)]}, ${fmtDM(d)}${has ? ', có trận' : hasData ? ', không có trận' : ''}`;
      cells.push(H('button', { type: 'button', class: cls, 'data-date': d, tabindex: '-1', 'aria-label': label, disabled, 'aria-pressed': selected && !disabled ? 'true' : null, 'data-action': isWeek ? 'pickCalWeek' : 'pickCalDay', 'data-arg': isWeek ? monday : d }, H('span', null, String(Number(d.slice(8))))));
    }
    weeks.push(H('div', { class: `cal-row${isWeek ? ' week-pick' : ''}` }, ...cells));
  }

  const grid = H('div', { class: 'cal-grid' }, ...weeks);
  const tabStop = grid.querySelector(`[data-date="${state.selectedDate || TODAY_DATE}"]:not(:disabled)`)
    || grid.querySelector('.cal-day:not(.out):not(:disabled)')
    || grid.querySelector('.cal-day:not(:disabled)');
  if (tabStop) tabStop.tabIndex = 0;
  const link = (action, arg, text, disabled = false) => H('button', { type: 'button', class: 'cal-link', 'data-action': action, 'data-arg': arg, disabled }, text);
  const foot = isWeek
    ? [link('setCalWeekGrid', 'false', '‹ Về danh sách tuần')]
    : [link('pickCalDay', TODAY_DATE, 'Hôm nay', isCalDayDisabled(TODAY_DATE, days)), nearest && nearest !== TODAY_DATE ? ' ' : null, nearest && nearest !== TODAY_DATE ? link('pickCalDay', nearest, `Ngày có trận gần nhất · ${fmtDM(nearest)}`) : null];

  return [
    H('div', { class: 'cal-head' },
      H('button', { type: 'button', class: 'cal-nav', 'data-action': 'stepCalMonth', 'data-arg': '-1', 'aria-label': 'Tháng trước', disabled: prevOff }, '‹'),
      H('div', { class: 'cal-title', 'aria-live': 'polite' }, `Tháng ${m}/${y}`),
      H('button', { type: 'button', class: 'cal-nav', 'data-action': 'stepCalMonth', 'data-arg': '1', 'aria-label': 'Tháng sau', disabled: nextOff }, '›')),
    H('div', { class: 'cal-dow' }, ...['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((n, i) => H('span', { class: i > 4 ? 'we' : '' }, n))),
    grid,
    H('div', { class: `cal-foot${isWeek ? '' : ' cal-day-foot'}` }, ...foot),
    isWeek ? H('div', { class: 'cal-hint' }, 'Chọn một ngày để xem cả tuần chứa ngày đó') : null,
  ];
}

function calRoundKey(lid) { return `${state.currentMode === 'past' ? 'past' : 'future'}|${lid}`; }

function calWeekListBody() {
  const isPast = state.currentMode === 'past';
  const counts = calCounts();
  const offs = isPast ? [0, -1, -2, -3, -4, -5] : [0, 1, 2, 3, 4, 5];
  const rows = offs.map(o => {
    const w = computeRangeFor('week', o);
    let n = null;
    if (counts) { n = 0; for (let d = w.from; d <= w.to; d = addDaysIso(d, 1)) n += counts[d] || 0; }
    const on = state.rangeType === 'week' && state.rangeOffset === o;
    const meta = n === null ? '…' : n ? `${n} trận` : 'Không có trận';
    return H('button', { type: 'button', class: `cal-list-row${on ? ' selected' : ''}${n === 0 ? ' is-empty' : ''}`, 'aria-pressed': String(on), 'data-action': 'pickCalWeek', 'data-arg': w.from },
      H('span', { class: 'cal-list-main' }, H('strong', null, weekOffsetLabel(o)), H('span', null, `${fmtDM(w.from)} – ${fmtDM(w.to)}`)),
      H('span', { class: 'cal-list-meta' }, meta));
  });
  return [H('div', { class: 'cal-list', role: 'list' }, ...rows)];
}

function hasCalendarSelection() {
  return state.currentMode !== 'live' && (state.rangeType !== 'day' || Boolean(state.cal.picked && state.cal.picked !== TODAY_DATE));
}

function syncCalendarButton() {
  const button = document.getElementById('btn-calendar');
  if (!button) return;
  const active = hasCalendarSelection();
  const base = 'Tuỳ chọn xem: ngày, tuần, vòng';
  let label = base;
  if (active) {
    const { rangeType, rangeRound, rangeOffset, selectedDate, cal } = state;
    const selection = rangeType === 'round' ? roundLabel(rangeRound)
      : rangeType === 'week' ? weekOffsetLabel(rangeOffset)
      : rangeType === 'weekend' ? 'Cuối tuần'
      : `Ngày ${fmtDM(rangeType === 'date' ? selectedDate : cal.picked)}`;
    label = `Tuỳ chọn xem · Đang lọc theo ${selection}`;
  }
  button.classList.toggle('is-active', active);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function resetCalView() {
  if (!hasCalendarSelection()) return;
  // Đang có bộ lọc (giải, đội, yêu thích, trạng thái, tìm kiếm): Đặt lại gỡ luôn bộ lọc và về Hôm nay
  if (hasMatchFilter() || state.searchQuery.trim()) {
    closeCalendar(false);
    state.cal.tab = 'day';
    state.cal.roundLeague = null;
    clearFilters();
    scrollToScheduleTop();
    return;
  }
  resetScheduleControls();
  if (state.currentMode === 'future') state.schedule.focusDate = TODAY_DATE;
  const wasRound = state.rangeType === 'round';
  closeCalendar(false);
  resetRange();
  state.selectedDate = TODAY_DATE;
  state.cal.tab = 'day';
  state.cal.roundLeague = null;
  if (wasRound) { state.selectedLeague = null; state.selectedTeam = null; renderSidebarFilters(); } // giải được đặt khi chọn vòng
  generateDateTabs();
  scrollToScheduleTop();
  loadFixtures();
}

function setCalWeekGrid(on) { state.cal.weekGrid = on; renderCalendar(); }

function calRoundAnchor() {
  return state.rangeType === 'day' ? (state.selectedDate || TODAY_DATE) : (state.rangeType === 'round' ? null : computeRange().from);
}

function calRoundBody() {
  const leagues = state.config?.leagues || [];
  const lid = state.cal.roundLeague;
  const list = state.cal.rounds[calRoundKey(lid)];
  const cur = leagues.find(l => l.id === lid);
  const badge = { done: 'Đã đá', live: 'Đang diễn ra', next: 'Sắp tới' };
  let body;
  if (list === undefined) body = [H('div', { class: 'cal-hint' }, 'Đang tải vòng đấu…')];
  else if (!list.length) body = [H('div', { class: 'cal-hint' }, 'Giải này chưa có vòng phù hợp.')];
  else {
    const isPast = state.currentMode === 'past';
    const anchor = calRoundAnchor();
    const cur = isPast ? list.find(r => anchor && r.from <= anchor && anchor <= r.to) || list[0] : null;
    body = [H('div', { class: 'cal-list cal-round-list', role: 'list' }, ...list.map((r, i) => {
      const on = state.rangeType === 'round' && state.selectedLeague === lid && state.rangeRound === r.key;
      const current = isPast ? r === cur : r.current;
      return H('button', { type: 'button', class: `cal-list-row${on ? ' selected' : ''}${current ? ' is-current' : ''}`, 'aria-pressed': String(on), 'data-action': 'pickCalRound', 'data-arg': String(i) },
        H('span', { class: 'cal-list-main' }, H('strong', null, roundLabel(r.key)), H('span', null, r.from === r.to ? fmtDM(r.from) : `${fmtDM(r.from)} – ${fmtDM(r.to)}`)),
        H('span', { class: `cal-badge ${r.status}` }, badge[r.status]));
    })),
      isPast || list.some(r => r.status !== 'done')
        ? H('div', { class: 'cal-foot' }, H('button', { type: 'button', class: 'cal-link', 'data-action': 'scrollCalRoundTo' }, isPast ? 'Về vòng gần nhất' : 'Về vòng sắp tới'))
        : null].filter(Boolean);
  }
  const open = state.cal.leagueOpen || lid == null; // chưa chọn giải: mở sẵn danh sách (giải nổi bật trước)
  const caret = () => H('vds-icon', { class: 'cal-combo-caret', name: 'Chevron__Down__Regular__12', size: '12', 'aria-hidden': 'true' });
  // Một vùng duy nhất vừa tìm vừa chọn: ô nhập nằm ngay trong trường "Giải đấu"
  if (open) {
    return [
      H('div', { class: 'cal-field' }, H('label', { for: 'cal-league-search', id: 'cal-league-label' }, 'Giải đấu'),
        H('div', { class: 'cal-select cal-combo cal-combo-input is-open' },
          H('input', { type: 'search', class: 'cal-combo-search', id: 'cal-league-search', placeholder: cur ? 'Tìm giải đấu khác…' : 'Chọn hoặc tìm giải đấu…', 'aria-label': 'Tìm hoặc chọn giải đấu', autocomplete: 'off', 'data-input-action': 'renderCalLeagueList', 'data-input-arg': '@value' }),
          lid != null ? H('button', { type: 'button', class: 'cal-combo-toggle', 'data-action': 'toggleCalLeague', 'aria-label': 'Đóng danh sách giải' }, caret()) : null)),
      H('div', { class: 'cal-combo-list', id: 'cal-league-list', role: 'listbox' }, ...calLeagueListNodes(''))
    ];
  }
  return [
    H('div', { class: 'cal-field' }, H('span', { id: 'cal-league-label' }, 'Giải đấu'),
      H('button', { type: 'button', class: 'cal-select cal-combo', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-labelledby': 'cal-league-label', 'data-action': 'toggleCalLeague' },
        calLeagueLogo(cur), H('span', { class: 'cal-combo-name' }, cur ? (cur.vnName || cur.name) : 'Chọn giải'), caret())),
    ...(list?.length ? [H('div', { class: 'cal-hint cal-note' }, 'Chọn vòng sẽ lọc trang theo giải này.')] : []),
    ...body
  ];
}

function calLeagueLogo(l) {
  return l && l.logo ? H('img', { class: 'cal-league-logo', src: l.logo, alt: '', width: '20', height: '20', loading: 'lazy' }) : H('span', { class: 'cal-league-logo ph' });
}

function calNorm(v) { return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim(); }

function calLeagueListNodes(q) {
  const nq = calNorm(q);
  const all = (state.config?.leagues || []).filter(l => !nq || calNorm(`${l.vnName || ''} ${l.name} ${l.country || ''}`).includes(nq));
  const row = l => H('button', { type: 'button', role: 'option', class: `cal-combo-opt${l.id === state.cal.roundLeague ? ' selected' : ''}`, 'aria-selected': String(l.id === state.cal.roundLeague), 'data-action': 'chooseCalLeague', 'data-arg': l.id }, calLeagueLogo(l), H('span', null, l.vnName || l.name));
  const top = all.filter(l => (l.tier || 9) <= 1), rest = all.filter(l => (l.tier || 9) > 1);
  if (!all.length) return [H('div', { class: 'cal-hint' }, 'Không tìm thấy giải đấu.')];
  if (nq) return all.map(row);
  return [...(top.length ? [H('div', { class: 'cal-combo-group' }, 'Giải quan trọng'), ...top.map(row)] : []), ...(rest.length ? [H('div', { class: 'cal-combo-group' }, 'Giải khác'), ...rest.map(row)] : [])];
}

function renderCalLeagueList(q) {
  const el = document.getElementById('cal-league-list');
  if (el) el.replaceChildren(...calLeagueListNodes(q));
}

function toggleCalLeague() {
  state.cal.leagueOpen = !state.cal.leagueOpen;
  renderCalendar();
  if (state.cal.leagueOpen) {
    document.getElementById('cal-league-search')?.focus();
    document.querySelector('#cal-league-list .selected')?.scrollIntoView({ block: 'nearest' });
  } else document.querySelector('#cal-popover .cal-combo')?.focus();
}

function chooseCalLeague(id) {
  state.cal.leagueOpen = false;
  state.cal.roundLeague = id;
  ensureCalRounds();
}

function scrollCalRoundTo() {
  const list = document.querySelector('#cal-popover .cal-round-list');
  const el = state.currentMode === 'past'
    ? list?.querySelector('.is-current')
    : list?.querySelector('.cal-list-row:has(.cal-badge.live, .cal-badge.next)');
  if (el) el.scrollIntoView({ block: 'center' });
}

function setCalTab(tab) {
  state.cal.tab = tab;
  state.cal.leagueOpen = false;
  if (tab === 'week') state.cal.weekGrid = false;
  if (tab === 'round' && !state.cal.roundLeague && state.selectedLeague) state.cal.roundLeague = state.selectedLeague;
  renderCalendar();
  if (tab === 'round') ensureCalRounds();
  else { ensureCalMonth(); ensureCalWeekSpan(); }
}

async function ensureCalRounds() {
  const lid = state.cal.roundLeague = state.cal.roundLeague || state.selectedLeague || null;
  if (lid == null) { renderCalendar(); return; } // chưa có giải: hiện danh sách giải nổi bật để chọn
  renderCalendar();
  const key = calRoundKey(lid);
  if (state.cal.rounds[key] !== undefined) return;
  let rounds = [];
  try {
    const past = state.currentMode === 'past';
    const all = past ? await resultWindowMatches(lid) : scheduleRoundMatches(await scheduleLeagueMatches(lid));
    const week = computeRangeFor('week', 0);
    rounds = roundKeysByDate(all).map(key => {
      const matches = all.filter(m => m.round === key);
      const dates = matches.map(m => m.schedule_day).filter(Boolean).sort();
      const from = dates[0], to = dates[dates.length - 1];
      const current = dates.some(day => day >= week.from && day <= week.to);
      const status = past || !matches.some(schedulePending) ? 'done'
        : matches.some(m => m.schedule_kind === 'live') ? 'live' : 'next';
      return { key, from, to, current, status };
    }).filter(r => r.from);
    if (past) rounds.sort((a, b) => b.to.localeCompare(a.to) || b.from.localeCompare(a.from));
  } catch (err) { console.error('Không tải được vòng đấu:', err); }
  state.cal.rounds[key] = rounds;
  if (state.cal.open && state.cal.tab === 'round' && calRoundKey(state.cal.roundLeague) === key) { renderCalendar(); scrollCalRoundTo(); }
}

function setCalRoundLeague(v) {
  state.cal.roundLeague = Number(v);
  ensureCalRounds();
}

function closeCalendarForSelection() {
  closeCalendar(false);
  if (exitLiveFilter()) renderSidebarFilters();
}

function pickCalRound(i) {
  const lid = state.cal.roundLeague;
  const list = state.cal.rounds[calRoundKey(lid)] || [];
  if (lid == null || !list[i]) return;
  closeCalendarForSelection();
  state.favMode = false;
  state.selectedTeams = [];
  state.selectedLeague = lid; state.selectedLeagues = [];
  state.selectedTeam = null;
  state.rangeType = 'round';
  state.rangeRound = list[i].key;
  state.roundSpan = { from: list[i].from, to: list[i].to };
  state.rounds = list.map(r => r.key);
  renderSidebarFilters();
  generateDateTabs();
  scrollToScheduleTop();
  loadFixtures();
}

function pickCalDay(iso) {
  if (isCalDayDisabled(iso, calDaySet())) return;
  closeCalendarForSelection();
  selectDate(iso, true);
}

function pickCalWeek(mondayIso) {
  closeCalendarForSelection();
  state.rangeType = 'week';
  state.rangeOffset = Math.round((new Date(`${mondayIso}T00:00:00Z`) - new Date(`${mondayOf(TODAY_DATE)}T00:00:00Z`)) / (7 * 86400000));
  state.rangeRound = null;
  generateDateTabs();
  loadFixtures();
}

document.addEventListener('click', (event) => {
  if (!state.cal.open) return;
  const inside = event.composedPath().some(n => n.id === 'cal-popover' || n.classList?.contains('vne-cal-wrap'));
  if (!inside && event.target.isConnected) closeCalendar(false);
});
document.addEventListener('keydown', (event) => {
  if (!state.cal.open) return;
  if (event.key === 'Escape') { event.preventDefault(); closeCalendar(true); return; }
  const cur = document.activeElement?.dataset?.date;
  if (!cur || !document.activeElement.classList.contains('cal-day')) return;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
  if (!step) return;
  event.preventDefault();
  const target = addDaysIso(cur, step);
  const days = Array.from(document.querySelectorAll('#cal-popover .cal-day:not(:disabled)'));
  const next = step > 0
    ? days.find(day => day.dataset.date >= target)
    : days.findLast(day => day.dataset.date <= target);
  if (next) next.focus({ preventScroll: true });
  else if (target.slice(0, 7) !== state.cal.month) {
    stepCalMonth(Math.sign(step));
    focusCalDay(target);
  }
});

// Date Strip Tabs Generator (Không có tab "Tất cả", mặc định Hôm nay active)
function generateDateTabs() {
  renderLiveTab();
  generateDateTabsCore();
  requestAnimationFrame(() => {
    if (isScheduleView()) {
      scrollScheduleDateIntoView();
      return;
    }
    const first = document.querySelector('#date-slider-container .vne-date-item-btn.in-week');
    const bar = document.querySelector('.vne-date-nav-bar');
    if (window.innerWidth > 640) {
      // Desktop: cuộn dải ngày để ngày đầu tiên của khoảng đang xem nằm sát mép trái
      const slider = document.getElementById('date-slider-container');
      if (slider) {
        const isToday = state.rangeType === 'day' && state.selectedDate === TODAY_DATE;
        if (first) slider.scrollTo({ left: Math.max(0, slider.scrollLeft + first.getBoundingClientRect().left - slider.getBoundingClientRect().left), behavior: 'smooth' });
        else if (isToday) slider.scrollTo({ left: 0, behavior: 'smooth' }); // chọn Hôm nay: dải ngày về đầu (các ngày kế tiếp)
        setTimeout(updateDateNavigation, 400);
      }
      return;
    }
    const active = first || (bar && bar.querySelector('.vne-date-item-btn.active'));
    if (!active || !bar) return;
    const target = active.offsetLeft - bar.clientWidth / 2 + active.offsetWidth / 2;
    bar.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  });
}

function dateStripScroller(slider, bar) {
  return window.innerWidth <= 640 && !slider.classList.contains('results-date-strip') ? bar : slider;
}

function scrollScheduleDateIntoView(onlyOutside = false) {
  const slider = document.getElementById('date-slider-container');
  const active = slider.querySelector('.active');
  const bar = document.querySelector('.vne-date-nav-bar');
  const scrollBox = dateStripScroller(slider, bar);
  const mobile = scrollBox === bar;
  const other = mobile ? slider : bar;
  other?.scrollTo({ left: 0, behavior: 'instant' });
  if (state.matchStatus === 'live') {
    const edge = state.currentMode === 'past' ? scrollBox?.scrollWidth : 0;
    scrollBox?.scrollTo({ left: edge, behavior: 'instant' });
    updateDateNavigation();
    return;
  }
  if (slider.classList.contains('results-date-strip')) {
    window.revealFootballDate(slider, active);
    updateDateNavigation();
    return;
  }
  if (active && scrollBox) {
    const rect = active.getBoundingClientRect();
    const bounds = scrollBox.getBoundingClientRect();
    const calendarWidth = mobile ? document.querySelector('.vne-cal-wrap').offsetWidth : 0;
    if (onlyOutside === true && rect.left >= bounds.left && rect.right <= bounds.right - calendarWidth) {
      updateDateNavigation();
      return;
    }
    if (state.rangeType !== 'day') {
      scrollBox.scrollTo({ left: Math.max(0, rect.left - bounds.left + scrollBox.scrollLeft), behavior: 'instant' });
    } else if (mobile) {
      // Mobile: ngày liền trước ngày đang chọn đứng sát mép trái (vd Hôm qua | Hôm nay | Ngày mai), không để tab bị cắt dở
      let before = active.previousElementSibling;
      while (before && !before.classList.contains('vne-date-item-btn')) before = before.previousElementSibling;
      const target = before || active;
      const pad = parseFloat(getComputedStyle(scrollBox).paddingLeft) || 0;
      const edge = target.getBoundingClientRect().left - bounds.left + scrollBox.scrollLeft - pad;
      scrollBox.scrollTo({ left: Math.max(0, edge), behavior: 'instant' });
    } else {
      // Desktop: Hôm qua | Hôm nay | ... tiếp theo; ngày trước đó (vd Chủ nhật) chỉ ló ra một nửa
      const tabBefore = el => { let prev = el?.previousElementSibling; while (prev && !prev.classList.contains('vne-date-item-btn')) prev = prev.previousElementSibling; return prev; };
      const before = tabBefore(active);
      const farther = tabBefore(before);
      const target = before || active;
      const gap = farther ? Math.max(0, target.getBoundingClientRect().left - farther.getBoundingClientRect().right) : 0;
      const peek = farther ? farther.offsetWidth / 2 + gap : 0;
      const edge = target.getBoundingClientRect().left - bounds.left + scrollBox.scrollLeft - peek;
      scrollBox.scrollTo({ left: Math.max(0, edge), behavior: 'instant' });
    }
  }
  updateDateNavigation();
}

// Giữ các nút VDS đã dựng của hai timeline mặc định để dùng lại khi chuyển tab.
const defaultDateStrips = new Map();
let mountedDateStrip = null;

function generateDateTabsCore() {
  const container = document.getElementById('date-slider-container');
  const navBar = document.querySelector('.vne-date-nav-bar');
  const resultsStrip = state.currentMode === 'past' && isScheduleView();
  syncCalendarButton();
  navBar?.classList.remove('is-range');
  navBar?.classList.toggle('is-results', resultsStrip);
  container.classList.toggle('results-date-strip', resultsStrip);
  const fullDayNames = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

  const baseDate = new Date(TODAY_DATE);
  const tabs = [];
  // Xem theo tuần/vòng: vẫn là dải ngày, kéo dài tới hết khoảng thời gian đang xem để cuộn tới đó
  const span = state.currentMode !== 'live' && state.rangeType !== 'day' ? activeSpan() : null;
  let dayCount = 31; // 30 ngày kế tiếp (hoặc 30 ngày trước ở tab Kết quả)
  if (span) {
    const far = state.currentMode === 'past' ? (new Date(TODAY_DATE) - new Date(span.from)) : (new Date(span.to) - new Date(TODAY_DATE));
    dayCount = Math.min(200, Math.max(31, Math.round(far / 86400000) + 2));
  }

  if (isScheduleView()) {
    const liveDayView = state.matchStatus === 'live' && state.rangeType === 'day';
    const pastLive = liveDayView && state.currentMode === 'past';
    for (const iso of scheduleDayDates()) {
      if (pastLive && iso !== TODAY_DATE) continue;
      if (state.rangeType === 'day' && !scheduleDayAvailable(iso)) continue;
      tabs.push({ dateStr: iso });
    }
    if (liveDayView) {
      for (let offset = 1; offset <= 4; offset++) {
        tabs.push({
          dateStr: addDaysIso(TODAY_DATE, pastLive ? -offset : offset),
          disabledPreview: true,
          desktopOnly: offset === 4
        });
      }
    }
    // Kết quả: Hôm nay ở góc phải cùng, các ngày quá khứ nối tiếp từ phải sang trái
    if (state.currentMode === 'past') tabs.reverse();
  } else if (state.currentMode === 'past') {
    // Show today and past 7 days (Hôm nay, Hôm qua, Thứ năm, Thứ tư...)
    for (let i = 1; i < dayCount; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const day = d.getDate();
      const month = d.getMonth() + 1;
      let title = i === 0 ? 'Hôm nay' : i === 1 ? 'Hôm qua' : fullDayNames[d.getDay()];
      tabs.push({
        dateStr: iso,
        title: title,
        sub: `${day}/${month}`
      });
    }
  } else {
    // LIVE mode
    tabs.push({
      dateStr: TODAY_DATE,
      title: 'Hôm nay',
      sub: `${baseDate.getDate()}/${baseDate.getMonth() + 1}`
    });
  }

  // Khi đang lọc theo giải/đội: dải ngày gồm các ngày CÓ trận (gần nhất trước)
  const dayKey = currentMatchDaysKey();
  if (!isScheduleView() && !span && dayKey && state.matchDays && state.matchDaysKey === dayKey) {
    let list = Object.keys(state.matchDays).filter(d => d !== TODAY_DATE).sort();
    if (state.currentMode === 'past') list = list.reverse();
    list = list.slice(0, 30);
    if (state.selectedDate && state.selectedDate !== TODAY_DATE && !list.includes(state.selectedDate)) {
      list.push(state.selectedDate);
      list.sort();
      if (state.currentMode === 'past') list.reverse();
    }
    if (list.length) {
      tabs.length = 0;
      list.forEach(dateStr => {
        const lab = formatDayLabel(dateStr);
        tabs.push({ dateStr, title: lab.title, sub: lab.sub, count: state.matchDays[dateStr] || 0 });
      });
    }
  }

  const weekRange = span;
  const cacheMode = isScheduleView() && state.rangeType === 'day' && !hasMatchFilter() &&
    !state.searchQuery && state.selectedDate === TODAY_DATE ? state.currentMode : null;
  const cacheKey = cacheMode && `${TODAY_DATE}|${state.matchStatus}|${tabs.map(tab => tab.dateStr).join(',')}`;
  if (mountedDateStrip && !mountedDateStrip.buttons) mountedDateStrip.buttons = [...container.children];
  let savedStrip = cacheMode && defaultDateStrips.get(cacheMode);
  if (savedStrip?.key === cacheKey) {
    if (mountedDateStrip !== savedStrip) container.replaceChildren(...savedStrip.buttons);
  } else {
    container.replaceChildren(...tabs.map((tab, index) => {
      if (isScheduleView()) {
        const button = scheduleDateTab(tab.dateStr, weekRange, tab.disabledPreview);
        if (tab.desktopOnly) {
          button.classList.add('ltd-live-desktop-date');
        }
        return button;
      }
      const isActive = state.rangeType === 'day' && state.selectedDate === tab.dateStr;
      const inWeek = weekRange && tab.dateStr >= weekRange.from && tab.dateStr <= weekRange.to;
      const dow = dowOf(tab.dateStr);
      const weekend = dow === 0 || dow === 6;
      const newWeek = index > 0 && mondayOf(tab.dateStr) !== mondayOf(tabs[index - 1].dateStr);
      const el = tpl('tpl-date-tab');
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-pressed', String(isActive));
      if (tab.dateStr === TODAY_DATE) el.classList.add('is-today');
      if (tab.title === 'Ngày mai') el.classList.add('is-tomorrow');
      if (inWeek) el.classList.add('in-week');
      if (weekend) el.classList.add('is-weekend');
      if (newWeek) el.classList.add('week-start');
      el.setAttribute('data-arg', tab.dateStr);
      slot(el, 'title', tab.title); slot(el, 'sub', tab.sub);
      return el;
    }));
    savedStrip = cacheMode ? { key: cacheKey, buttons: null } : null;
    if (savedStrip) defaultDateStrips.set(cacheMode, savedStrip);
  }
  mountedDateStrip = savedStrip;
  renderRangePresets();
  requestAnimationFrame(updateDateNavigation);
}

function updateDateNavigation() {
  const slider = document.getElementById('date-slider-container');
  const bar = document.querySelector('.vne-date-nav-bar');
  const previousButton = document.getElementById('btn-date-prev');
  if (!slider || !bar || !previousButton) return;
  const scrollBox = dateStripScroller(slider, bar);
  const showArrows = state.currentMode !== 'past' || state.matchStatus !== 'live';
  const hasNextDates = showArrows && scrollBox.scrollLeft + scrollBox.clientWidth < scrollBox.scrollWidth - 1;
  bar.classList.toggle('has-next-dates', hasNextDates);
  const firstDate = slider.querySelector('.vne-date-item-btn');
  const startGap = firstDate ? firstDate.getBoundingClientRect().left - scrollBox.getBoundingClientRect().left : 0;
  previousButton.hidden = !showArrows || scrollBox.scrollLeft <= 1 || startGap >= -40;
  const nextButton = document.getElementById('btn-date-next');
  if (nextButton) nextButton.hidden = !hasNextDates;
}

function selectFarDate(dateStr) {
  state.cal.picked = dateStr;
  state.schedule.initial = false;
  state.rangeType = 'date';
  state.rangeRound = null;
  state.selectedDate = dateStr;
  generateDateTabs();
  scrollToScheduleTop();
  loadFixtures();
}

function selectDate(dateStr, fromCalendar = false) {
  if (dateStr !== teamFilterFocusDate) teamFilterFocusDate = null;
  if (isScheduleView() && state.rangeType !== 'day' && !fromCalendar) {
    scrollToScheduleDate(dateStr);
    return;
  }
  if (state.rangeType === 'date') state.rangeType = 'day';
  if (isScheduleView()) {
    if (state.currentMode === 'future' && state.rangeType === 'day' && !hasMatchFilter() && scheduleYesterdayExpired(dateStr)) return;
    const bounds = scheduleDateBounds();
    if (dateStr < bounds.from || dateStr > bounds.to) { selectFarDate(dateStr); return; }
    if (!fromCalendar && hasMatchFilter() && state.rangeType === 'day' && !scheduleDayDates().includes(dateStr)) return;
    if (!fromCalendar && state.rangeType === 'day' && !scheduleDayAvailable(dateStr)) return;
    state.schedule.initial = false;
    const continuous = state.rangeType === 'day' && state.schedule.renderKey === scheduleViewKey();
    state.rangeType = 'day';
    state.selectedDate = dateStr;
    if (continuous && scheduleSections.some(section => section.isConnected && section.dataset.scheduleDay === dateStr)) {
      state.cal.picked = dateStr;
      syncCalendarButton();
      renderScheduleNotice();
      scrollToScheduleDate(dateStr);
      return;
    }
    state.schedule.focusDate = dateStr;
  }
  state.cal.picked = dateStr;
  state.rangeType = 'day';
  state.selectedDate = dateStr;
  generateDateTabs();
  if (!isScheduleView()) scrollToScheduleTop();
  loadFixtures();
}

function scheduleDateTab(date, span = null, disabledPreview = false) {
  const button = tpl('tpl-schedule-date-tab');
  const label = formatDayLabel(date);
  const active = !disabledPreview && state.selectedDate === date;
  button.classList.toggle('ltd-live-disabled-date', disabledPreview);
  button.dataset.arg = date;
  button.classList.toggle('active', active);
  button.classList.toggle('is-today', date === TODAY_DATE);
  button.classList.toggle('is-tomorrow', date === addDaysIso(TODAY_DATE, 1));
  button.classList.toggle('is-weekend', [0, 6].includes(dowOf(date)));
  button.classList.toggle('week-start', date > addDaysIso(TODAY_DATE, -7) && dowOf(date) === 1);
  button.classList.toggle('in-week', !!span && date >= span.from && date <= span.to);
  button.setAttribute('aria-pressed', String(active));
  if (disabledPreview || (state.rangeType === 'day' && !scheduleDayAvailable(date))) button.setAttribute('disabled', '');
  else button.setAttribute('aria-controls', `ltd-day-${date}`);
  button.setAttribute('aria-label', `${label.title}, ${fmtDM(date)}/${date.slice(0, 4)}`);
  if (active) {
    button.setAttribute('selected', 'a');
    button.setAttribute('aria-current', 'date');
  }
  slot(button, 'title', label.title);
  slot(button, 'sub', label.sub);
  return button;
}

function scheduleViewKey() {
  return [state.currentMode, state.rangeType, state.rangeOffset, state.rangeRound || '', scheduleFilterKey()].join('|');
}

function keepTeamFilterDate(day) {
  return Boolean(day) && state.rangeType === 'day' && day === teamFilterFocusDate;
}

function scheduleYesterdayExpired(day) {
  return day && day < TODAY_DATE && day === addDaysIso(TODAY_DATE, -1) && vnNow().getUTCHours() >= 12;
}

function scheduleDayAvailable(day) {
  if (state.currentMode === 'future' && !hasMatchFilter() && scheduleYesterdayExpired(day)) return false;
  if (keepTeamFilterDate(day)) return true;
  if (hasMatchFilter()) return state.allFixtures.some(match => match.schedule_day === day);
  return state.currentMode !== 'future' || day === TODAY_DATE || state.allFixtures.some(match => match.schedule_day === day);
}

function scheduleRangeMatches(matches) {
  const span = activeSpan();
  return matches.filter(match => (!span || (match.schedule_day >= span.from && match.schedule_day <= span.to)) &&
    (state.rangeType !== 'round' || match.round === state.rangeRound));
}

function scheduleDayDates(rangeType = state.rangeType) {
  if (rangeType !== 'day' && rangeType !== 'date') {
    const days = [...new Set(scheduleRangeMatches(state.allFixtures).map(match => match.schedule_day))].sort();
    return state.currentMode === 'past' ? days.reverse() : days;
  }
  if (state.currentMode === 'past') {
    // Mọi ngày có kết quả trong API (không giới hạn số ngày); không lọc thì luôn có thêm hôm nay
    const days = new Set(state.allFixtures.map(match => match.schedule_day));
    if (!hasMatchFilter()) days.add(TODAY_DATE);
    if (keepTeamFilterDate(teamFilterFocusDate)) days.add(teamFilterFocusDate);
    return [...days].sort().reverse();
  }
  if (!hasMatchFilter() && rangeType === 'day') {
    // Hôm qua chỉ hiện khi có kết quả và chưa tới 12:00 giờ Việt Nam.
    const yesterday = addDaysIso(TODAY_DATE, -1);
    const days = state.allFixtures.map(match => match.schedule_day).filter(day => day > TODAY_DATE || day === yesterday);
    return [...new Set([TODAY_DATE, ...days, ...(keepTeamFilterDate(teamFilterFocusDate) ? [teamFilterFocusDate] : [])])]
      .filter(day => !scheduleYesterdayExpired(day)).sort();
  }
  const matchDays = new Set(state.allFixtures
    .filter(match => !state.selectedLeague || Number(match.league_id) === Number(state.selectedLeague))
    .map(match => match.schedule_day));
  if (keepTeamFilterDate(teamFilterFocusDate)) matchDays.add(teamFilterFocusDate);
  return [...matchDays].sort();
}

function scheduleDateBounds() {
  const dates = scheduleDayDates('day').slice().sort();
  return { from: dates[0] || TODAY_DATE, to: dates.at(-1) || TODAY_DATE };
}

function setScheduleControls(view) {
  const controls = document.getElementById('ltd-controls');
  // Giữ thanh sticky cố định chiều cao, không thu gọn khi cuộn (tránh reflow cả danh sách gây giật)
  view = 'full';
  if (controls.dataset.view === view) return;
  const anchor = document.getElementById('matches-main-container');
  const before = anchor.getBoundingClientRect().top + window.scrollY;
  controls.dataset.view = view;
  document.getElementById('league-tabs').hidden = view === 'timeline';
  const shift = anchor.getBoundingClientRect().top + window.scrollY - before;
  if (window.scrollY > 0 && shift) window.scrollBy({ top: shift, behavior: 'instant' });
  scheduleControlsScrollY = window.scrollY;
}

function resetScheduleControls() {
  scheduleControlsUserScroll = false;
  const controls = document.getElementById('ltd-controls');
  controls?.classList.remove('is-filters-hidden');
  document.getElementById('league-tabs')?.removeAttribute('hidden');
  setScheduleControls('full');
  updateStickyTop();
}

function syncScheduleHeader(delta) {
  document.body.classList.remove('is-header-hidden');
  return; // header cuộn đi cùng trang (không ẩn/hiện), thanh lọc dính top:0
  const mobile = window.matchMedia('(max-width: 768px)').matches;
  const banner = document.querySelector('.ltd-top-ad')?.offsetHeight || 0;
  const hide = mobile && window.scrollY > banner + 1 && (delta > 0 || document.body.classList.contains('is-header-hidden') && delta === 0);
  if (!mobile || window.scrollY <= banner + 1 || delta < 0) document.body.classList.remove('is-header-hidden');
  else if (hide) document.body.classList.add('is-header-hidden');
}

let stickyTopFrame = 0;
function updateStickyTop() {
  if (stickyTopFrame) return;
  stickyTopFrame = requestAnimationFrame(() => {
    stickyTopFrame = 0;
    const controls = document.getElementById('ltd-controls');
    if (!controls) return;
    const hanging = controls.classList.contains('is-filters-hidden') ? 0 : (parseFloat(getComputedStyle(controls).marginBottom) || 0);
    const bottom = (controls.getBoundingClientRect().bottom || document.querySelector('.vne-header-wrapper')?.getBoundingClientRect().bottom || 0) + hanging;
    const value = `${Math.max(0, Math.round(bottom))}px`;
    if (value !== lastStickyTop) {
      lastStickyTop = value;
      document.documentElement.style.setProperty('--ltd-sticky-top', value);
    }
  });
}
let lastStickyTop = '';
window.addEventListener('resize', updateStickyTop);

// Gom hướng cuộn: chỉ đổi trạng thái (ẩn/hiện header, thu/mở bộ lọc) khi đã cuộn đủ ngưỡng cùng chiều,
// tránh đổi layout liên tục giữa lúc cuộn (gây giật trên mobile).
const SCROLL_DIR_THRESHOLD = 28;
let scrollDirAccum = 0;
function syncScheduleControls() {
  updateStickyTop();
  const delta = window.scrollY - scheduleControlsScrollY;
  scheduleControlsScrollY = window.scrollY;
  if (window.scrollY <= 0) scrollDirAccum = 0;
  else if (delta !== 0) scrollDirAccum = Math.sign(delta) === Math.sign(scrollDirAccum) ? scrollDirAccum + delta : delta;
  const passed = Math.abs(scrollDirAccum) >= SCROLL_DIR_THRESHOLD;
  const effective = passed ? scrollDirAccum : 0;
  if (passed || window.scrollY <= 0) syncScheduleHeader(effective);
  // Ẩn/hiện hàng lọc giải bằng class (transform/opacity, không đổi layout) - cả mobile và desktop
  const controls = document.getElementById('ltd-controls');
  if (controls) {
    const hide = scheduleControlsUserScroll && window.scrollY > 0 &&
      (passed ? effective > 0 : controls.classList.contains('is-filters-hidden'));
    if (controls.classList.contains('is-filters-hidden') !== hide) {
      controls.classList.toggle('is-filters-hidden', hide);
      updateStickyTop();
    }
  }
  if (!['future', 'past'].includes(state.currentMode) || !scheduleControlsUserScroll || scheduleScrollTarget || !passed) return;
  setScheduleControls(window.scrollY <= 0 ? 'full' : effective > 0 ? 'timeline' : 'filters');
}

function scheduleScrollOffset() {
  const controls = document.getElementById('ltd-controls');
  if (controls.classList.contains('is-schedule-controls')) {
    const rootStyle = getComputedStyle(document.documentElement);
    const gap = parseFloat(rootStyle.getPropertyValue('--vds-spacing-sm'));
    const cs = getComputedStyle(controls);
    // Hàng lọc đã ẩn thì không còn phần treo bên dưới: không cộng marginBottom, nếu không tiêu đề ngày dừng thấp hơn thanh dính ~61px
    const filterHeight = controls.querySelector('.ltd-filter-bar')?.offsetHeight || 0;
    const hanging = controls.classList.contains('is-filters-hidden') ? 0 : Math.max(parseFloat(cs.marginBottom) || 0, filterHeight);
    return (parseFloat(cs.top) || 0) + controls.offsetHeight + hanging + gap;
  }
  const bar = document.querySelector('.vne-date-nav-bar');
  const header = document.querySelector('.vne-header-wrapper');
  const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vds-spacing-xs'));
  return Math.max(header.getBoundingClientRect().bottom, parseFloat(getComputedStyle(bar).top) + bar.offsetHeight) + gap;
}

function setScheduleActiveDate(date) {
  const dateChanged = state.selectedDate !== date;
  state.selectedDate = date;
  renderLiveTab();
  if (dateChanged) window.ltdRailRender?.();
  const slider = document.getElementById('date-slider-container');
  const focusedDate = document.activeElement?.closest('.ltd-date-tab')?.dataset.arg;
  let changed = false;
  slider.querySelectorAll('.ltd-date-tab:not(.ltd-live-disabled-date)').forEach(button => {
    if (button.classList.contains('active') === (button.dataset.arg === date)) return;
    button.replaceWith(scheduleDateTab(button.dataset.arg, activeSpan()));
    changed = true;
  });
  if (!changed) return;
  if (mountedDateStrip) {
    defaultDateStrips.delete(state.currentMode);
    mountedDateStrip = null;
  }
  window.VDS.renderTags(slider);
  if (focusedDate) slider.querySelector(`[data-arg="${focusedDate}"]`)?.focus({ preventScroll: true });
  scrollScheduleDateIntoView(true);
}

function queueScheduleScrollSync() {
  if (scheduleScrollFrame || !isScheduleView()) return;
  scheduleScrollFrame = requestAnimationFrame(() => {
    scheduleScrollFrame = 0;
    syncScheduleScroll();
  });
}

// Mobile có banner Ads: F5 luôn thấy banner rồi tới Hôm nay; các ngày trước hôm nay gập sau nút "Xem N ngày trước"
const PAST_COLLAPSE_UI = false; // tạm tắt: gập các ngày trước hôm nay sau nút "Xem N ngày trước" (mobile có banner)
function applyPastCollapse() {
  document.getElementById('ltd-past-toggle')?.remove();
  if (!PAST_COLLAPSE_UI || state.schedule.pastOpen || !window.matchMedia('(max-width: 768px)').matches || !document.querySelector('.ltd-top-ad')) return;
  const past = scheduleSections.filter(section => section.dataset.scheduleDay < TODAY_DATE);
  if (!past.length || past.length === scheduleSections.length) return;
  past.forEach(section => { section.hidden = true; section.dataset.pastCollapsed = ''; });
  const button = H('vds-button', { id: 'ltd-past-toggle', class: 'ltd-past-toggle', variant: 'uncontained', size: 'md', 'full-width': true, 'icon-left': 'Chevron__Up__Regular', 'data-action': 'showPastDays' }, `Xem ${past.length} ngày trước`);
  scheduleSections[scheduleSections.indexOf(past.at(-1)) + 1].before(button);
}

function showPastDays(keepPosition = true) {
  state.schedule.pastOpen = true;
  const collapsed = scheduleSections.filter(section => section.dataset.pastCollapsed !== undefined);
  if (!collapsed.length) { document.getElementById('ltd-past-toggle')?.remove(); return; }
  const anchor = scheduleSections.find(section => section.dataset.pastCollapsed === undefined);
  const before = anchor?.getBoundingClientRect().top;
  document.getElementById('ltd-past-toggle')?.remove();
  collapsed.forEach(section => { section.hidden = false; delete section.dataset.pastCollapsed; });
  if (keepPosition !== false && anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
}

function scheduleSectionAt(visible, boundary) {
  let low = 0;
  let high = visible.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (visible[middle].getBoundingClientRect().top > boundary) high = middle;
    else low = middle + 1;
  }
  return visible[Math.max(0, low - 1)] || scheduleSections[0];
}

function syncScheduleScroll() {
  if (!isScheduleView() || !scheduleSections[0]?.isConnected) return;
  if (scheduleScrollTarget) {
    const top = scheduleScrollTarget.element.getBoundingClientRect().top + window.scrollY - scheduleScrollOffset();
    if (Math.abs(window.scrollY - Math.max(0, top)) > 1 && performance.now() - scheduleScrollTarget.started < 1800) return;
    scheduleScrollTarget = null;
  }
  const visible = scheduleSections.filter(section => !section.hidden);
  const active = scheduleSectionAt(visible, scheduleScrollOffset() + 1);
  if (state.selectedDate !== active.dataset.scheduleDay) setScheduleActiveDate(active.dataset.scheduleDay);
}

function scrollToScheduleDate(date, behavior = 'smooth', target = null) {
  const section = scheduleSections.find(element => element.dataset.scheduleDay === date && element.isConnected);
  if (!section) return;
  if (section.hidden) showPastDays(false);
  const wasPending = pendingScheduleDays.has(section);
  hydrateScheduleDay(section);
  scheduleControlsUserScroll = false;
  setScheduleActiveDate(date);
  const element = target || section;
  scheduleScrollTarget = { element, started: performance.now() };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + window.scrollY - scheduleScrollOffset()), behavior: reduced || wasPending ? 'instant' : behavior });
  queueScheduleScrollSync();
  setTimeout(queueScheduleScrollSync, 1850);
}

function scrollToScheduleStart() {
  schedulePageTopVersion++;
  scheduleScrollTarget = null;
  resetScheduleControls();
  window.scrollFootballPageToTop();
}

function captureSchedulePosition() {
  if (!isScheduleView() || !scheduleSections[0]?.isConnected) return null;
  const boundary = scheduleScrollOffset();
  const visible = scheduleSections.filter(candidate => !candidate.hidden);
  const section = scheduleSectionAt(visible, boundary + 1);
  const row = [...section.querySelectorAll('.ltd-match')].find(element => element.getBoundingClientRect().bottom > boundary);
  return {
    date: section.dataset.scheduleDay,
    top: section.getBoundingClientRect().top,
    href: row?.querySelector('.ltd-match-detail-link').getAttribute('href'),
    rowTop: row?.getBoundingClientRect().top,
    beforeList: (visible[0] || scheduleSections[0]).getBoundingClientRect().top > boundary,
    scrollY: window.scrollY
  };
}

function onCustomDateSelect(dateVal) {
  if (dateVal) {
    selectDate(dateVal, true);
  }
}

function slideDates(direction) {
  const slider = document.getElementById('date-slider-container');
  const container = dateStripScroller(slider, document.querySelector('.vne-date-nav-bar'));
  container.scrollBy({ left: direction * 140, behavior: 'smooth' });
}

// Mode Switcher (Lịch thi đấu / Kết quả / LIVE)
function switchMode(mode, updateUrl = true, evt = null, focusDate = null) {
  if (evt) evt.preventDefault();
  scheduleDayObserver?.disconnect();
  state.currentMode = mode;
  state.schedule.pastDays = 7;
  state.schedule.initial = ['future', 'past'].includes(mode);
  state.schedule.error = false;
  state.schedule.renderKey = '';
  state.schedule.focusDate = null;
  scheduleSections = [];
  scheduleScrollTarget = null;
  document.getElementById('ltd-schedule-notice').hidden = true;
  state.selectedDate = TODAY_DATE; // Khi đổi tab Lịch thi đấu hoặc Kết quả, luôn active ngay 'Hôm nay'
  resetRange();
  if (mode === 'past' && focusDate) {
    const daysBack = Math.ceil((new Date(TODAY_DATE) - new Date(focusDate)) / 86400000);
    state.schedule.pastDays = Math.max(7, daysBack + 6);
    state.schedule.initial = false;
    state.selectedDate = focusDate;
    state.schedule.focusDate = focusDate;
  }

  updateModeUI(mode, updateUrl);
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (!isScheduleView()) generateDateTabs();
  loadFixtures();
}

// Update UI and URL according to current mode
function updateModeUI(mode, updateUrl = true) {
  document.body.classList.toggle('ltd-live-mode', mode === 'live');
  document.getElementById('ltd-news-title').textContent = mode === 'live' ? 'Tin liên quan' : 'Tin tức bóng đá';
  document.getElementById('ltd-controls').classList.toggle('is-schedule-controls', ['future', 'past'].includes(mode));
  resetScheduleControls();
  window.history.scrollRestoration = ['future', 'past'].includes(mode) ? 'manual' : 'auto';
  const matchesContainer = document.getElementById('matches-main-container');
  if (matchesContainer) {
    matchesContainer.classList.remove('hide-broadcast-channels');
    if (mode !== 'future') matchesContainer.setAttribute('aria-busy', 'false');
  }

  // Update tabs active state
  document.querySelectorAll('.vne-tab-btn').forEach(b => b.classList.remove('active'));
  const activeTabBtn = document.getElementById(`tab-${mode}`);
  if (activeTabBtn) activeTabBtn.classList.add('active');

  // Tab trên tiêu đề: tab đang chọn đậm, tab còn lại màu nhạt
  const title = document.getElementById('page-title');
  title.classList.toggle('vds-visually-hidden', mode !== 'live');
  if (mode === 'live') renderLiveTab();
  else title.textContent = mode === 'past' ? 'Kết quả bóng đá' : 'Lịch thi đấu bóng đá';
  const current = document.getElementById('ltd-header-current');
  const results = document.getElementById('ltd-header-results');
  for (const link of [current, results]) {
    const active = link.dataset.arg === mode;
    link.classList.toggle('site-breadcrumb-current', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.querySelectorAll('.vne-title-tab').forEach(t => {
    const on = t.dataset.titleMode === mode;
    t.classList.toggle('active', on);
    if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
  });

  // Update document title
  if (mode === 'past') {
    document.title = 'Kết quả bóng đá hôm nay - VnExpress Thể Thao';
  } else if (mode === 'live') {
    document.title = 'Trực tiếp bóng đá hôm nay (LIVE) - VnExpress Thể Thao';
  } else {
    document.title = 'Lịch thi đấu bóng đá hôm nay - VnExpress Thể Thao';
  }

  // Update browser URL using HTML5 History API without reloading
  if (updateUrl) {
    const targetUrl = mode === 'past' ? '/ket-qua' : mode === 'live' ? '/live' : '/lich-thi-dau';
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ mode }, '', targetUrl);
    }
  }
}

// Support browser Back/Forward navigation between modes
window.addEventListener('popstate', (e) => {
  const newMode = detectInitialMode();
  if (newMode !== state.currentMode) {
    switchMode(newMode, false);
  }
});


// Load Fixtures and Results from API
function isLiveMatch(match) {
  return LIVE_STATUS_CODES.includes(match.status_short);
}

// ---- Tab "Hôm nay": khung giờ bóng lăn theo giờ độc giả đang xem (GMT+7) ----
function vnEpoch(ymd, hh) { return Date.parse(`${ymd}T${String(hh).padStart(2, '0')}:00:00+07:00`) / 1000; }
function matchTs(m) { return m.event_timestamp || Date.parse(m.event_date) / 1000; }
function todayWindow(mode) {
  const h = vnNow().getUTCHours(), t = TODAY_DATE, y = addDaysIso(t, -1), n = addDaysIso(t, 1);
  if (mode === 'future') return h < 12 ? { from: vnEpoch(t, 0), to: vnEpoch(n, 0), extra: null } : { from: vnEpoch(t, 12), to: vnEpoch(n, 6), extra: n };
  if (h < 12) return { from: vnEpoch(y, 18), to: vnEpoch(t, 12), extra: y };
  return h < 18 ? { from: vnEpoch(t, 0), to: vnEpoch(t, 18), extra: null } : { from: vnEpoch(t, 0), to: vnEpoch(n, 0), extra: null }; // 18:00–23:59: toàn bộ trận 0:00–23:59 hôm nay
}

async function fetchFixtures(params) {
  // API mode=future chỉ giữ trận có giờ đá > hiện tại. Với HÔM NAY: lấy theo trạng thái
  // (NS/TBD = chưa đá) để trận chưa có kết quả vẫn hiện dù đã quá giờ dự kiến.
  let todayNs = false;
  if (params.get('mode') === 'future' && params.get('date') === TODAY_DATE) {
    params = new URLSearchParams(params);
    params.set('mode', 'all');
    todayNs = true;
  }
  const response = await fetch(`/api/fixtures?${params}`);
  if (!response.ok) throw new Error('Không thể tải lịch thi đấu');
  const data = await response.json();
  let list = data.matches || [];
  if (todayNs) list = list.filter(m => ['NS', 'Not Started', 'TBD', 'PST'].includes(m.status_short || m.status));
  return list;
}

async function loadLivePreview(params) {
  try {
    const liveParams = new URLSearchParams(params);
    liveParams.set('mode', 'live');
    if (state.currentMode === 'live') liveParams.delete('date');
    return await fetchTeamFilterFixtures(liveParams);
  } catch (error) {
    console.error('Error fetching live matches:', error);
    return [];
  }
}

let scheduleWindowRequest = null;
const scheduleLeagueCache = new Map();
const MAX_SCHEDULE_TEAM_IDS = 100;

async function resultWindowMatches(leagueId = null) {
  const params = new URLSearchParams({ view: 'results' });
  if (leagueId) {
    params.set('league_id', leagueId);
  } else if (state.favMode || state.selectedTeam) {
    const ids = [...new Set(activeTeamFilterIds().map(scheduleTeamId))].sort((first, second) => first - second);
    // Danh sách dài hơn giới hạn API dùng dữ liệu đầy đủ để lọc ở trình duyệt.
    if (ids.length <= MAX_SCHEDULE_TEAM_IDS) params.set('team_ids', ids.join(','));
  } else if (state.selectedLeague) {
    params.set('league_id', state.selectedLeague);
  }
  params.set('match_days', 'all'); // toàn bộ ngày quá khứ có trận trong API, không giới hạn
  const key = `${TODAY_DATE}|${params}`;
  const cached = scheduleLeagueCache.get(key);
  if (cached && Date.now() - cached.loadedAt < 60000) return cached.promise;
  const promise = fetch(`/api/fixtures?${params}`).then(async response => {
    if (!response.ok) throw new Error('Không thể tải đầy đủ kết quả');
    const data = await response.json();
    if (!data.complete || !Array.isArray(data.matches)) throw new Error('Dữ liệu kết quả chưa đầy đủ');
    return data.matches;
  });
  const entry = { loadedAt: Date.now(), promise };
  scheduleLeagueCache.set(key, entry);
  try {
    return await promise;
  } catch (error) {
    if (scheduleLeagueCache.get(key) === entry) scheduleLeagueCache.delete(key);
    throw error;
  }
}

async function fetchScheduleMatches(from, to, leagueId = null, teamIds = null) {
  const params = new URLSearchParams(teamIds
    ? { view: 'schedule', match_days: 'all', ...(teamIds.length <= MAX_SCHEDULE_TEAM_IDS ? { team_ids: teamIds.join(',') } : {}) }
    : leagueId
    ? { view: 'schedule', league_id: leagueId, match_days: 'all' }
    : from == null ? { view: 'schedule', match_days: 'upcoming' }
    : { view: 'schedule', from, to });
  const response = await fetch(`/api/fixtures?${params}`);
  if (!response.ok) throw new Error('Không thể tải đầy đủ lịch thi đấu');
  const data = await response.json();
  if (data.complete !== true || !Array.isArray(data.matches)) throw new Error('Dữ liệu lịch thi đấu chưa đầy đủ');
  return data.matches;
}

async function scheduleFavoriteMatches(teamIds = activeTeamFilterIds()) {
  const ids = [...new Set(teamIds.map(scheduleTeamId))].sort((first, second) => first - second);
  const key = `${TODAY_DATE}|teams:${ids.join(',')}`;
  const cached = scheduleLeagueCache.get(key);
  if (cached && Date.now() - cached.loadedAt < 60000) return cached.promise;
  const entry = { loadedAt: Date.now(), promise: fetchScheduleMatches(null, null, null, ids) };
  scheduleLeagueCache.set(key, entry);
  try {
    return await entry.promise;
  } catch (error) {
    if (scheduleLeagueCache.get(key) === entry) scheduleLeagueCache.delete(key);
    throw error;
  }
}

async function scheduleLeagueMatches(leagueId) {
  const key = `${TODAY_DATE}|${leagueId}`;
  const cached = scheduleLeagueCache.get(key);
  if (cached && Date.now() - cached.loadedAt < 60000) return cached.promise;
  const entry = { loadedAt: Date.now(), promise: fetchScheduleMatches(null, null, leagueId) };
  scheduleLeagueCache.set(key, entry);
  try {
    return await entry.promise;
  } catch (error) {
    if (scheduleLeagueCache.get(key) === entry) scheduleLeagueCache.delete(key);
    throw error;
  }
}

async function scheduleWindowMatches() {
  const day = TODAY_DATE;
  if (state.schedule.matches && state.schedule.day === day && Date.now() - state.schedule.loadedAt < 60000) return state.schedule.matches;
  if (scheduleWindowRequest?.day === day) return scheduleWindowRequest.promise;
  const promise = fetchScheduleMatches(null, null).then(matches => {
    if (TODAY_DATE === day) {
      state.schedule.matches = matches;
      state.schedule.loadedAt = Date.now();
      state.schedule.day = day;
    }
    return matches;
  });
  scheduleWindowRequest = { day, promise };
  try {
    return await promise;
  } finally {
    if (scheduleWindowRequest?.promise === promise) scheduleWindowRequest = null;
  }
}

function scheduleFilterKey() {
  return [state.selectedLeague || '', state.selectedLeagues.join(','), state.selectedTeam || '', state.favMode ? state.selectedTeams.join(',') : '', state.searchQuery, state.matchStatus].join('|');
}

function scheduleTeamId(id) {
  return Number(state.config?.featuredTeams?.aliases?.[id] || id);
}

function filterScheduleMatches(matches, filterStatus = true) {
  const query = state.searchQuery.trim().toLowerCase();
  const selectedTeams = new Set(state.selectedTeams.map(scheduleTeamId));
  return matches.filter(match =>
    (!filterStatus || matchStatusPass(match)) &&
    (!state.favMode || [match.home_team?.team_id, match.away_team?.team_id].some(id => selectedTeams.has(scheduleTeamId(id)))) &&
    (!state.selectedLeague || Number(match.league_id) === Number(state.selectedLeague)) &&
    (!state.selectedLeagues.length || state.selectedLeagues.includes(Number(match.league_id))) &&
    (!state.selectedTeam || [match.home_team?.team_id, match.away_team?.team_id].some(id => scheduleTeamId(id) === scheduleTeamId(state.selectedTeam))) &&
    (!query || [match.home_team?.team_name, match.away_team?.team_name, match.league_meta?.name, match.league_meta?.vnName]
      .some(text => String(text || '').toLowerCase().includes(query))));
}

function schedulePending(match) {
  return ['live', 'upcoming'].includes(match.schedule_kind);
}

async function loadScheduleFixtures(requestId) {
  const pageTopVersion = schedulePageTopVersion;
  const day = getClientTodayYmd();
  if (day !== TODAY_DATE) {
    const wasToday = state.selectedDate === TODAY_DATE;
    TODAY_DATE = day;
    if (wasToday || (!hasMatchFilter() || state.rangeType !== 'day') &&
        (state.selectedDate < addDaysIso(day, -7) || state.selectedDate > addDaysIso(day, 7))) state.selectedDate = day;
    state.cal.cache = {};
    state.cal.rounds = {};
    scheduleLeagueCache.clear();
  }
  const container = document.getElementById('matches-main-container');
  const keepContent = state.schedule.renderKey === scheduleViewKey() && scheduleSections[0]?.isConnected;
  state.schedule.loading = true;
  state.schedule.error = false;
  setTimelineLoading(!keepContent);
  container.setAttribute('aria-busy', 'true');
  if (!keepContent && !scheduleSections[0]?.isConnected &&
      container.querySelector('[data-server-fixtures]')?.dataset.serverFixtures !== state.currentMode) {
    document.getElementById('ltd-schedule-notice').hidden = true;
    showFixtureSkeleton(container);
  }
  try {
    const week = ['week', 'weekend'].includes(state.rangeType) ? computeRange() : null;
    const all = state.currentMode === 'past' ? await resultWindowMatches()
      : week ? await fetchScheduleRange(week.from, week.to, state.selectedLeague)
      : state.favMode && state.rangeType === 'day'
      ? await scheduleFavoriteMatches()
      : state.selectedTeam && state.rangeType === 'day'
      ? await scheduleFavoriteMatches([state.selectedTeam])
      : state.selectedLeague && ['day', 'round'].includes(state.rangeType)
      ? await scheduleLeagueMatches(state.selectedLeague)
      : await scheduleWindowMatches();
    if (requestId !== fixturesRequestId) return;
    const filtered = filterScheduleMatches(all);
    state.schedule.todayFinished = filtered.some(match => match.schedule_day === TODAY_DATE && match.schedule_kind === 'finished');
    let matches = filtered;
    if (state.currentMode === 'future') {
      if (state.rangeType === 'round') matches = scheduleRoundMatches(filtered);
      else if (state.selectedTeam || state.selectedLeague || state.selectedLeagues.length || state.favMode) {
        matches = filtered.filter(match => schedulePending(match) && match.schedule_day >= TODAY_DATE);
      }
    }
    const initial = state.schedule.initial;
    if (initial && state.rangeType === 'day') state.selectedDate = TODAY_DATE;
    state.schedule.initial = false;
    // Lọc đội/giải ở Lịch thi đấu: không có trận ngày đang chọn (vd hôm nay) thì nhảy tới ngày có trận kế tiếp
    if (state.currentMode === 'future' && state.rangeType === 'day' && (state.selectedTeam || state.selectedLeague || state.selectedLeagues.length || state.favMode) && !keepTeamFilterDate(state.selectedDate) &&
        matches.length && !matches.some(match => match.schedule_day === state.selectedDate)) state.selectedDate = matches.map(match => match.schedule_day).sort()[0];
    if (state.rangeType === 'round') {
      state.rounds = roundKeysByDate(matches);
      if (!state.rounds.includes(state.rangeRound)) state.rangeRound = state.rounds[0] || null;
      const dates = matches.filter(match => match.round === state.rangeRound).map(match => match.schedule_day).sort();
      state.roundSpan = dates.length ? { from: dates[0], to: dates[dates.length - 1] } : null;
      state.rangeSub = dates.length ? `${fmtDM(dates[0])} – ${fmtDM(dates[dates.length - 1])}` : '';
    }
    state.allFixtures = matches;
    state.liveMatches = matches.filter(match => match.schedule_kind === 'live');
    if (state.currentMode === 'future' && state.rangeType === 'day' && !hasMatchFilter() && scheduleYesterdayExpired(state.cal.picked)) {
      state.cal.picked = null;
    }
    if (state.rangeType === 'day' && !scheduleDayAvailable(state.selectedDate)) {
      state.selectedDate = TODAY_DATE;
      state.schedule.focusDate = TODAY_DATE;
    }
    if (hasMatchFilter() && state.rangeType === 'day') {
      const dates = scheduleDayDates();
      if (!dates.includes(state.selectedDate)) {
        state.selectedDate = state.currentMode === 'past' ? dates[0] || TODAY_DATE : dates.find(date => date >= TODAY_DATE) || dates.at(-1) || TODAY_DATE;
        state.schedule.focusDate = dates.length ? state.selectedDate : null;
      }
    }
    if (state.rangeType !== 'day') {
      const dates = scheduleDayDates();
      const rangeChanged = state.schedule.renderKey !== scheduleViewKey();
      if (rangeChanged || !dates.includes(state.selectedDate)) {
        state.selectedDate = dates[0] || TODAY_DATE;
        state.schedule.focusDate = dates[0] || null;
      }
    }
    // Vừa lọc: cuộn danh sách tới ngày đang active (ngày có trận gần nhất)
    if (hasMatchFilter() && state.rangeType === 'day' && state.schedule.focusDate) state.schedule.focusDate = state.selectedDate;
    state.schedule.loading = false;
    container.setAttribute('aria-busy', 'false');
    setTimelineLoading(false);
    generateDateTabs();
    renderScheduleMatches(initial ? state.selectedDate : state.schedule.focusDate, pageTopVersion);
    state.schedule.focusDate = null;
    checkLiveMatches();
    window.ltdRailRender?.();
    if (!hasMatchFilter() && !state.searchQuery && !navigator.connection?.saveData) {
      // Defer the other tab's request until the current view has painted.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (requestId !== fixturesRequestId || !isScheduleView()) return;
        const preload = state.currentMode === 'past' ? scheduleWindowMatches : resultWindowMatches;
        preload().catch(() => {}); // The selected tab handles a retry if needed.
      }));
    }
  } catch (err) {
    if (requestId !== fixturesRequestId) return;
    state.schedule.loading = false;
    state.schedule.error = true;
    container.setAttribute('aria-busy', 'false');
    setTimelineLoading(false);
    const error = H('div', { class: 'ltd-schedule-empty' },
      H('p', { class: 'vds-text-article-paragraph-standard-regular-xs', role: 'alert' },
        keepContent ? 'Chưa cập nhật được dữ liệu. Đang hiển thị dữ liệu trước đó.' : 'Chưa tải được dữ liệu trận đấu. Vui lòng thử lại.'),
      H('vds-button', { variant: 'ghost', size: 'sm', 'data-action': 'retrySchedule' }, 'Thử lại'));
    if (keepContent) {
      const notice = scheduleSections.find(section => section.dataset.scheduleDay === state.selectedDate)?.querySelector('.ltd-schedule-day-notice') ||
        document.getElementById('ltd-schedule-notice');
      notice.replaceChildren(error);
      notice.hidden = false;
    } else {
      scheduleSections = [];
      container.replaceChildren(error);
    }
  }
}

function retrySchedule() {
  state.schedule.loadedAt = 0;
  if (state.favMode || state.selectedTeam || state.currentMode === 'past') scheduleLeagueCache.clear();
  scheduleLeagueCache.delete(`${TODAY_DATE}|${state.selectedLeague}`);
  loadFixtures();
}

function scheduleLeagueList(matches, prefix, upcoming = null) {
  const list = H('div');
  const grouped = {};
  mergeByLeaguePriority(matches.filter(match => match.schedule_kind === 'live'), matches.filter(match => match.schedule_kind !== 'live')).forEach(match => {
    const key = `L${match.league_id}`;
    if (!grouped[key]) grouped[key] = { league: match.league_meta || match.league, round: match.round, matches: [] };
    grouped[key].matches.push(match);
  });
  renderTimelineView(grouped, list, upcoming);
  list.querySelectorAll('.ltd-league-group').forEach((section, index) => {
    const heading = section.querySelector(':scope > .vne-league-group-header .vne-league-name');
    const id = upcoming ? `${prefix}-${index}` : `${prefix}-${heading.id}`;
    const level = section.parentElement.classList.contains('ltd-single-league-group') ? 'h4' : 'h3';
    heading.replaceWith(H(level, { id, class: heading.className }, heading.textContent));
    section.setAttribute('aria-labelledby', id);
  });
  return list;
}

function scheduleDayContent(matches, day) {
  const content = H('div');
  if (matches.length) content.append(scheduleLeagueList(matches, `schedule-${day}`));
  return content;
}

function scheduleTodayNotice(message) {
  const element = tpl('tpl-schedule-today-notice');
  slot(element, 'message', message);
  return element;
}

function scheduleNoUpcoming(message) {
  const empty = tpl('tpl-schedule-no-upcoming');
  slot(empty, 'message', message);
  return empty;
}

function renderScheduleNotice() {
  const notice = document.getElementById('ltd-schedule-notice');
  notice.hidden = true;
  document.querySelectorAll('.ltd-schedule-day-notice').forEach(element => { element.hidden = true; });
}

function scheduleEmptyDay(matches, day) {
  if (keepTeamFilterDate(day) && activeTeamFilterIds().length) {
    const subject = activeTeamFilterIds().length === 1 ? 'đội đang lọc' : 'các đội đang lọc';
    return H('div', { class: 'ltd-schedule-empty' }, scheduleTodayNotice(state.currentMode === 'past'
      ? `Không có kết quả của ${subject} trong ngày này.`
      : `Không có trận nào của ${subject} trong ngày này.`));
  }
  if (state.currentMode === 'past') return H('div', { class: 'ltd-schedule-empty' },
    scheduleTodayNotice(day === TODAY_DATE ? 'Hôm nay chưa có kết quả trận đấu.' : 'Không có kết quả trận đấu trong ngày này.'));
  const next = matches.find(match => match.schedule_day > day && schedulePending(match));
  const filtered = hasMatchFilter() || state.searchQuery;
  const statusLead = state.matchStatus === 'live' ? 'Hiện không có trận nào đang diễn ra.' : state.matchStatus === 'soon' ? 'Không có trận nào bắt đầu trong 2 giờ tới.' : '';
  const favLead = favoritesFilterActive() ? 'Các đội bạn theo dõi không có trận hôm nay.' : '';
  const lead = statusLead || favLead || (filtered ? 'Hôm nay không có trận đấu phù hợp.' : 'Hôm nay không có trận đấu.');
  const message = day === TODAY_DATE
    ? `${lead}${next ? ` Trận tiếp theo diễn ra vào ngày ${fmtDM(next.schedule_day)}.` : filtered ? '' : ' Chưa có lịch thi đấu trong 7 ngày tới.'}`
    : favoritesFilterActive() ? 'Các đội bạn theo dõi không có trận trong ngày này.'
    : filtered ? 'Không có trận phù hợp trong ngày này.' : 'Không có trận đấu trong ngày này.';
  return H('div', { class: 'ltd-schedule-empty' }, scheduleTodayNotice(message));
}

function hydrateScheduleDay(section) {
  const daily = pendingScheduleDays.get(section);
  if (!daily) return;
  pendingScheduleDays.delete(section);
  scheduleDayObserver?.unobserve(section);
  const content = section.querySelector('[data-slot="day-matches"]');
  content.append(scheduleDayContent(daily, section.dataset.scheduleDay));
  content.removeAttribute('data-day-loading');
}

function renderScheduleMatches(focusDate = null, pageTopVersion = schedulePageTopVersion) {
  clearTimeout(scheduleYesterdayTimer);
  if (state.currentMode !== 'past' && state.rangeType === 'day' && !state.schedule.matches && !hasMatchFilter()) return;
  const container = document.getElementById('matches-main-container');
  const keepPageTop = () => pageTopVersion !== schedulePageTopVersion;
  const position = keepPageTop() ? null : captureSchedulePosition();
  const selectedDate = state.selectedDate;
  const sameView = state.schedule.renderKey === scheduleViewKey();
  const renderId = ++scheduleRenderId;
  const renderKey = scheduleViewKey();
  scheduleDayObserver?.disconnect();
  scheduleScrollTarget = null;
  container.replaceChildren();
  const isDay = state.rangeType === 'day';
  const matches = isDay ? state.allFixtures : scheduleRangeMatches(state.allFixtures);
  const filteredSchedule = state.currentMode === 'future' && (state.selectedTeam || state.selectedLeague || state.selectedLeagues.length || state.favMode);
  if (isDay && filteredSchedule && !matches.length && !keepTeamFilterDate(selectedDate)) {
    scheduleSections = [];
    const label = state.selectedTeamMeta?.name || currentFilterLabel();
    container.append(scheduleNoUpcoming(`Chưa có lịch thi đấu sắp tới của ${label}.`));
  } else {
    scheduleSections = [];
    const matchesByDay = new Map();
    for (const match of matches) {
      if (!matchesByDay.has(match.schedule_day)) matchesByDay.set(match.schedule_day, []);
      matchesByDay.get(match.schedule_day).push(match);
    }
    const days = scheduleDayDates();
    const center = Math.max(0, days.indexOf(focusDate || position?.date || selectedDate));
    const deferred = [];
    for (const [index, day] of days.entries()) {
      const daily = matchesByDay.get(day) || [];
      const section = tpl('tpl-schedule-day');
      section.id = `ltd-day-${day}`;
      section.dataset.scheduleDay = day;
      if (day === TODAY_DATE) section.dataset.today = '';
      const heading = slot(section, 'day-title', `${formatDayLabel(day).title}, ${fmtDM(day)}${isDay ? '/' + day.slice(0, 4) : ''}`);
      heading.id = `ltd-day-title-${day}`;
      section.setAttribute('aria-labelledby', heading.id);
      const content = section.querySelector('[data-slot="day-matches"]');
      if (!daily.length) content.append(scheduleEmptyDay(matches, day));
      else if (!('IntersectionObserver' in window) || Math.abs(index - center) <= 1) content.append(scheduleDayContent(daily, day));
      else {
        content.setAttribute('data-day-loading', '');
        pendingScheduleDays.set(section, daily);
        deferred.push(section);
      }
      scheduleSections.push(section);
    }
    container.append(...scheduleSections);
    if (deferred.length) {
      scheduleDayObserver = new IntersectionObserver(entries => {
        if (renderId !== scheduleRenderId || !isScheduleView() || renderKey !== scheduleViewKey()) return;
        const visible = entries.filter(entry => entry.isIntersecting && entry.target.isConnected);
        if (!visible.length) return;
        const anchor = scheduleScrollTarget?.element || scheduleSectionAt(scheduleSections, scheduleScrollOffset());
        const before = anchor.getBoundingClientRect().top;
        visible.forEach(entry => hydrateScheduleDay(entry.target));
        const shift = anchor.getBoundingClientRect().top - before;
        if (window.scrollY > 0 && shift) window.scrollBy({ top: shift, behavior: 'instant' });
      }, { rootMargin: '320px 0px' });
      deferred.forEach(section => scheduleDayObserver.observe(section));
    }
    if (isDay && state.currentMode === 'future' && !hasMatchFilter() && scheduleSections.length) {
      const yesterday = addDaysIso(TODAY_DATE, -1);
      if (days.includes(yesterday) || document.querySelector(`#date-slider-container [data-arg="${yesterday}"]`)) {
        scheduleYesterdayTimer = setTimeout(() => {
          if (renderKey !== scheduleViewKey()) return;
          const viewingYesterday = state.selectedDate === yesterday;
          if (viewingYesterday) state.selectedDate = TODAY_DATE;
          if (state.cal.picked === yesterday) state.cal.picked = null;
          generateDateTabs();
          renderScheduleMatches(viewingYesterday ? TODAY_DATE : null);
          window.ltdRailRender?.();
        }, Math.max(0, vnEpoch(TODAY_DATE, 12) * 1000 - Date.now()));
      }
    }
    if (isDay) applyPastCollapse();
    if (!scheduleSections.length && isDay) {
      container.append(H('div', { class: 'ltd-schedule-empty' },
        scheduleTodayNotice(state.currentMode === 'past' ? 'Chưa có kết quả phù hợp với bộ lọc đã chọn.' : state.favMode
          ? 'Chưa có lịch thi đấu hoặc kết quả của các đội đã chọn.'
          : state.selectedTeam ? 'Chưa có lịch thi đấu hoặc kết quả của đội đã chọn.'
          : 'Không có trận của giải này trong khoảng thời gian đang xem.')));
    } else if (!scheduleSections.length) {
      const message = 'Không có trận phù hợp trong khoảng thời gian này.';
      container.append(filteredSchedule ? scheduleNoUpcoming(message)
        : H('p', { class: 'ltd-schedule-empty vds-text-article-paragraph-standard-regular-xs' }, message));
    }
  }
  state.schedule.renderKey = scheduleViewKey();
  renderScheduleNotice();
  requestAnimationFrame(() => {
    if (renderId !== scheduleRenderId || !isScheduleView() || renderKey !== scheduleViewKey()) return;
    scheduleControlsUserScroll = false;
    if (scheduleFirstRenderPending) {
      scheduleFirstRenderPending = false;
      if (!focusDate || keepPageTop()) return;
      if (PAST_COLLAPSE_UI && document.querySelector('.ltd-top-ad') && window.matchMedia('(max-width: 768px)').matches) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
    }
    if (keepPageTop()) return;
    if (!scheduleSections.length) {
      window.scrollTo({ top: Math.max(0, container.getBoundingClientRect().top + window.scrollY - scheduleScrollOffset()), behavior: 'instant' });
      return;
    }
    if (focusDate) {
      scrollToScheduleDate(focusDate, 'instant');
      const realign = () => {
        if (renderId === scheduleRenderId && isScheduleView() && renderKey === scheduleViewKey() &&
            state.selectedDate === focusDate && document.getElementById('ltd-controls').dataset.view === 'full' &&
            !scheduleControlsUserScroll && !keepPageTop()) scrollToScheduleDate(focusDate, 'instant');
      };
      document.fonts.ready.then(realign);
      // logo/ảnh tải xong làm các hàng phía trên cao hơn → căn lại vài lần cho tới khi người dùng cuộn
      [300, 900, 2000].forEach(delay => setTimeout(realign, delay));
      if (document.readyState !== 'complete') window.addEventListener('load', realign, { once: true });
    } else if (position?.beforeList) {
      window.scrollTo({ top: position.scrollY, behavior: 'instant' });
      queueScheduleScrollSync();
    } else if (position && sameView && position.date === selectedDate) {
      const section = scheduleSections.find(element => element.dataset.scheduleDay === position.date);
      const row = [...(section?.querySelectorAll('.ltd-match') || [])].find(element =>
        element.querySelector('.ltd-match-detail-link').getAttribute('href') === position.href);
      const anchor = row || section;
      if (anchor) window.scrollTo({ top: Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - (row ? position.rowTop : position.top)), behavior: 'instant' });
      queueScheduleScrollSync();
    } else if (position) scrollToScheduleDate(selectedDate, 'instant');
    else queueScheduleScrollSync();
  });
}

async function loadLiveUpcoming() {
  const today = getClientTodayYmd();
  try {
    return await fetchScheduleMatches(today, today);
  } catch (error) {
    console.error('Không tải được các trận sắp diễn ra:', error);
    return [];
  }
}

async function loadFixtures() {
  const requestId = ++fixturesRequestId;
  renderLiveTab();
  if (isLiveDemo()) {
    setTimelineLoading(false);
    const upcoming = loadLiveUpcoming();
    let matches = [];
    try {
      const response = await fetch('/api/live-matches', { cache: 'no-store' });
      if (response.ok) ({ matches } = await response.json());
    } catch (error) {
      console.error('Không tải được trận Live mô phỏng:', error);
    }
    const upcomingMatches = await upcoming;
    if (requestId !== fixturesRequestId || !isLiveDemo()) return;
    const search = (state.searchQuery || '').trim().toLocaleLowerCase('vi');
    state.allFixtures = upcomingMatches;
    state.liveMatches = applyFavFilter(matches.filter(match => {
      const teams = [match.home_team, match.away_team];
      return (!state.selectedLeague || Number(match.league_id) === Number(state.selectedLeague)) &&
        (!state.selectedTeam || teams.some(team => scheduleTeamId(team.team_id) === scheduleTeamId(state.selectedTeam))) &&
        (!search || [...teams.map(team => team.team_name), match.league_meta?.vnName, match.league_meta?.name]
          .join(' ').toLocaleLowerCase('vi').includes(search));
    }).map(match => ({ ...match, event_date: new Date(match.event_timestamp * 1000).toISOString() })));
    renderLiveTab(matches.length);
    renderMatches();
    return;
  }
  if (state.rangeType === 'round' && !state.selectedLeague) resetRange();
  if (isScheduleView()) {
    ++matchDaysRequestId;
    return loadScheduleFixtures(requestId);
  }
  setTimelineLoading(false);
  if (state.rangeType !== 'day' && state.currentMode !== 'live') return loadRangeFixtures(requestId);
  const container = document.getElementById('matches-main-container');
  showFixtureSkeleton(container);
  try {
    await ensureMatchDays();
    if (requestId !== fixturesRequestId) return;
    const params = new URLSearchParams({ mode: state.currentMode === 'live' ? 'all' : state.currentMode });
    const selectedDate = state.currentMode === 'live' ? TODAY_DATE : state.selectedDate;
    if (selectedDate) params.set('date', selectedDate);
    if (state.selectedLeague) params.set('league_id', state.selectedLeague);
    if (state.selectedTeam) params.set('team_id', state.selectedTeam);
    if (state.searchQuery) params.set('search', state.searchQuery);

    const showLivePreview = state.currentMode === 'live' ||
      (['future', 'past'].includes(state.currentMode) && selectedDate === TODAY_DATE); // Kết quả hôm nay gồm cả trận Live
    let [fixtures, liveMatches] = await Promise.all([
      state.currentMode === 'live' ? loadLiveUpcoming() : fetchTeamFilterFixtures(params),
      showLivePreview ? loadLivePreview(params) : Promise.resolve([]),
      state.currentMode === 'live' ? checkLiveMatches() : Promise.resolve()
    ]);
    // Tab Hôm nay (Lịch thi đấu / Kết quả): lọc theo khung giờ bóng lăn; trận Live luôn hiện đến khi kết thúc
    if (['future', 'past'].includes(state.currentMode) && selectedDate === TODAY_DATE) {
      const win = todayWindow(state.currentMode);
      if (win.extra) {
        const p2 = new URLSearchParams(params);
        p2.set('date', win.extra);
        try { fixtures = fixtures.concat(await fetchTeamFilterFixtures(p2)); } catch (e) { console.error('Không tải được ngày kế bên:', e); }
      }
      // Kết quả: trận Live chỉ hiện nếu giờ bóng lăn nằm trong khung; Lịch thi đấu: Live luôn hiện đến khi kết thúc
      if (state.currentMode === 'past') liveMatches = liveMatches.filter(m => { const ts = matchTs(m); return ts >= win.from && ts < win.to; });
      const seen = new Set();
      fixtures = fixtures.filter(m => {
        const ts = matchTs(m);
        // Lịch thi đấu: mọi trận chưa đá/hoãn của chính hôm nay luôn hiện; các trận ngày kế tiếp mới theo khung giờ
        const isToday = window.vdsFixtureDay(m.event_date) === TODAY_DATE;
        if (!(state.currentMode === 'future' && isToday) && !(ts >= win.from && ts < win.to)) return false;
        if (m.fixture_id != null) { if (seen.has(m.fixture_id)) return false; seen.add(m.fixture_id); }
        return true;
      });
    }
    if (requestId !== fixturesRequestId) return;
    state.allFixtures = applyFavFilter(fixtures);
    state.liveMatches = applyFavFilter(liveMatches);

    renderMatches();
    if (state.currentMode !== 'live') checkLiveMatches();
  } catch (err) {
    if (requestId !== fixturesRequestId) return;
    console.error('Error fetching fixtures:', err);
    container.replaceChildren(H('div', { class: 'ltd-load-error' }, 'Không thể tải dữ liệu lịch thi đấu lúc này. Vui lòng thử lại sau!'));
  } finally {
    if (requestId === fixturesRequestId) container.setAttribute('aria-busy', 'false');
  }
}

function isLiveDemo() {
  return state.currentMode === 'live' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) &&
    new URLSearchParams(location.search).get('demo-live') === '1';
}

function renderLiveTab(demoCount = 1) {
  const today = getClientTodayYmd();
  if (state.currentMode === 'live') {
    const title = document.getElementById('page-title');
    const text = `Các trận đang diễn ra hôm nay, ${today.slice(8)}/${today.slice(5, 7)}`;
    if (title.textContent !== text) title.textContent = text;
  }
  const demo = isLiveDemo();
  document.getElementById('ltd-live-demo-notice').hidden = !demo;
  const count = demo ? demoCount : liveAvailability.day === today ? liveAvailability.count : 0;
  const badge = document.getElementById('live-count-badge');
  badge.textContent = count;
  badge.hidden = count === 0;
  document.getElementById('ltd-live-filter').classList.toggle('has-live-matches', count > 0);
}

async function checkLiveMatches() {
  if (isLiveDemo()) return;
  try {
    const day = getClientTodayYmd();
    const res = await fetch('/api/fixtures?mode=live');
    if (!res.ok) throw new Error('Không thể tải số trận live');
    const data = await res.json();
    const count = data.totalMatches || 0;
    if (day !== getClientTodayYmd() || isLiveDemo()) return;
    liveAvailability = { day, count };
    renderLiveTab();
  } catch (e) {
    renderLiveTab();
  }
}

// Render Matches View
// Trống → nhảy tới ngày gần nhất còn trận chưa diễn ra
async function nextMatchDayInfo() {
  // Giữ nguyên bộ lọc hiện tại (giải / đội / tìm kiếm) để chỉ nhảy tới ngày THỰC SỰ có trận
  const p = rangeBaseParams();
  p.set('mode', 'future');
  const list = await fetchFixtures(p);
  const first = list.map(m => window.vdsFixtureDay(m.event_date)).filter(Boolean).sort()[0];
  if (!first) return null;
  return { date: first, count: list.filter(m => (m.event_date || '').startsWith(first)).length };
}
async function labelNextMatchDay() {
  const btn = document.getElementById('btn-next-match-day');
  if (!btn) return;
  try {
    const info = await nextMatchDayInfo();
    if (info) btn.textContent = `Xem lịch ${fmtDM(info.date)} (${info.count}${info.count >= 150 ? '+' : ''} trận)`;
  } catch (e) { /* giữ nhãn mặc định */ }
}
async function goNextMatchDay() {
  try {
    const info = await nextMatchDayInfo();
    if (info) { selectDate(info.date); return; }
  } catch (e) { /* rơi xuống mặc định */ }
  clearFilters(); switchMode('future');
}

// Giải theo thứ tự ưu tiên của config; trong mỗi giải: Live trước, rồi sắp đá theo giờ
function mergeByLeaguePriority(live, upcoming) {
  const order = new Map((state.config?.leagues || []).map((l, i) => [l.id, i]));
  const seen = new Set();
  const all = [...live, ...upcoming].filter(m => { if (m.fixture_id == null) return true; if (seen.has(m.fixture_id)) return false; seen.add(m.fixture_id); return true; });
  const liveOf = match => match.schedule_kind ? match.schedule_kind === 'live' : isLiveMatch(match);
  return all.sort((a, b) => (order.get(a.league_id) ?? 999) - (order.get(b.league_id) ?? 999) || (liveOf(b) - liveOf(a)) || matchTs(a) - matchTs(b));
}

function renderMatches() {
  const container = document.getElementById('matches-main-container');
  if (isScheduleView()) {
    if (!state.schedule.loading && !state.schedule.error) renderScheduleMatches();
    return;
  }
  if (state.rangeType !== 'day' && state.currentMode !== 'live') {
    renderRangeMatches(state.allFixtures, state.liveMatches);
    return;
  }
  const nowTs = Date.now() / 1000;
  const matches = state.currentMode === 'future' && (state.selectedDate || TODAY_DATE) === TODAY_DATE
    ? state.allFixtures.filter(match => ['NS', 'Not Started', 'TBD', 'PST'].includes(match.status_short || match.status))
    : state.currentMode === 'future'
    ? state.allFixtures.filter(match =>
      ['NS', 'Not Started', 'TBD'].includes(match.status_short || match.status) &&
      match.status !== 'Match Finished' &&
      (match.event_timestamp || Date.parse(match.event_date) / 1000) > nowTs
    )
    : state.currentMode === 'live'
      ? []
      : state.allFixtures;
  const totalMatches = matches.length + state.liveMatches.length;

  // Summary title (if element exists)
  const summaryEl = document.getElementById('matches-summary-text');
  if (summaryEl) {
    let modeName = state.currentMode === 'future' ? 'Lịch thi đấu' : state.currentMode === 'past' ? 'Kết quả' : 'Trận đấu trực tiếp';
    const dateFormatted = formatTemplateDateOnly(state.selectedDate || TODAY_DATE);
    summaryEl.innerText = `${modeName} - ${dateFormatted} (${totalMatches} trận)`;
  }

  if (totalMatches === 0 && state.currentMode === 'live') {
    const message = hasMatchFilter() || state.searchQuery
      ? 'Không có trận đang diễn ra phù hợp với bộ lọc.'
      : 'Hiện không có trận nào đang diễn ra.';
    container.replaceChildren(scheduleTodayNotice(message));
    renderLiveUpcoming(container);
    return;
  }
  if (totalMatches === 0) {
    const todayEmpty = state.currentMode === 'future' && (state.selectedDate || TODAY_DATE) === TODAY_DATE && !state.selectedLeague && !state.selectedTeam && !state.favMode && !state.searchQuery;
    const emptyMsg = todayEmpty ? 'Hôm nay không còn trận nào đang diễn ra hoặc sắp diễn ra.' : 'Không tìm thấy trận đấu nào phù hợp với điều kiện lọc.';
    if (state.currentMode === 'future') setTimeout(labelNextMatchDay, 0);
    container.replaceChildren(H('div', { class: 'ltd-empty' },
      H('vds-icon', { name: 'Info__Regular__32', size: '32', class: 'ltd-empty-icon', 'aria-hidden': 'true' }),
      H('div', { class: 'vne-empty-title' }, 'Không có dữ liệu trận đấu'),
      H('div', { class: 'vne-empty-sub' }, emptyMsg),
      H('button', { type: 'button', id: 'btn-next-match-day', class: 'vne-empty-btn', 'data-action': 'goNextMatchDay' }, 'Xem lịch thi đấu sắp tới'),
      state.currentMode === 'future' ? H('div', null, H('button', { type: 'button', class: 'vne-empty-link', 'data-action': 'switchMode', 'data-arg': 'past' }, 'Xem kết quả')) : null));
    if (window.lucide) lucide.createIcons();
    return;
  }

  // Lịch thi đấu: trận của ngày đang xem (kèm Live) trước, rồi mới tới các trận ngày kế tiếp
  const viewDay = state.selectedDate || TODAY_DATE;
  const dayOf = m => window.vdsFixtureDay(m.event_date);
  const sections = state.currentMode === 'future'
    ? [
        mergeByLeaguePriority(state.liveMatches, matches.filter(m => dayOf(m) === viewDay)),
        mergeByLeaguePriority([], matches.filter(m => dayOf(m) !== viewDay))
      ].filter(list => list.length)
    : state.currentMode === 'live'
    ? [[...state.liveMatches].sort((a, b) => matchTs(b) - matchTs(a))]
    : [state.liveMatches, matches].filter(sectionMatches => sectionMatches.length);
  container.replaceChildren();
  sections.forEach(sectionMatches => {
    const grouped = {};
    sectionMatches.forEach(match => {
      const leagueId = 'L' + match.league_id; // khoá chuỗi: giữ đúng thứ tự ưu tiên (khoá số bị JS tự sắp tăng dần)
      if (!grouped[leagueId]) grouped[leagueId] = {
        league: match.league_meta || match.league,
        round: match.round,
        matches: []
      };
      grouped[leagueId].matches.push(match);
    });
    const section = document.createElement('section');
    section.className = 'vne-match-section';
    const matchList = document.createElement('div');
    renderTimelineView(grouped, matchList);
    section.append(matchList);
    container.append(section);
  });

  if (state.currentMode === 'live') renderLiveUpcoming(container);
  if (window.lucide) lucide.createIcons();
}

function renderLiveUpcoming(container) {
  const today = getClientTodayYmd();
  const liveIds = new Set(state.liveMatches.map(match => String(match.fixture_id)));
  const upcoming = filterScheduleMatches(state.allFixtures, false).filter(match =>
    match.schedule_day === today && match.schedule_kind === 'upcoming' &&
    (match.fixture_id == null || !liveIds.has(String(match.fixture_id))));
  if (!upcoming.length) return;
  const section = tpl('tpl-schedule-day');
  const heading = slot(section, 'day-title', 'Các trận sắp diễn ra');
  heading.id = `ltd-live-upcoming-${today}`;
  section.setAttribute('aria-labelledby', heading.id);
  section.querySelector('[data-slot="day-matches"]').append(scheduleLeagueList(upcoming, heading.id, true));
  container.append(section);
}

// Trạng thái trận: chưa đá / đang đá / đã kết thúc / hoãn-hủy
function matchState(m) {
  const sh = m.status_short || (m.schedule_kind ? m.status : ''), st = m.status;
  const el = m.elapsed ? `${m.elapsed}'` : '';
  let pen = '';
  if (m.score && m.score.penalty) pen = String(m.score.penalty).replace('-', '–');
  else if (m.penalty_home != null && m.penalty_away != null) pen = `${m.penalty_home}–${m.penalty_away}`;
  if (['1H', '2H', 'LIVE'].includes(sh)) return { kind: 'live', label: el || 'Đang đá' };
  if (sh === 'HT') return { kind: 'live', label: 'Nghỉ giữa hiệp' };
  if (sh === 'ET') return { kind: 'live', label: `Hiệp phụ ${el}`.trim() };
  if (sh === 'BT') return { kind: 'live', label: 'Nghỉ trước hiệp phụ' };
  if (sh === 'P') return { kind: 'live', label: 'Đá luân lưu' };
  if (sh === 'INT') return { kind: 'live', label: 'Tạm ngưng' };
  if (sh === 'AET') return { kind: 'finished', label: 'KT' };
  if (sh === 'PEN') return { kind: 'finished', label: 'KT', sub: pen };
  if (['FT', 'AWD', 'WO', 'Match Finished'].includes(sh) || st === 'Match Finished') return { kind: 'finished', label: sh === 'AWD' ? 'Xử thắng/thua' : sh === 'WO' ? 'Bỏ cuộc' : 'KT' };
  if (sh === 'PST') return { kind: 'off', label: 'Hoãn' };
  if (sh === 'CANC') return { kind: 'off', label: 'Hủy' };
  if (sh === 'SUSP') return { kind: 'off', label: 'Tạm hoãn' };
  if (sh === 'ABD') return { kind: 'off', label: 'Bỏ dở' };
  if (sh === 'TBD') return { kind: 'upcoming', label: 'Chưa rõ giờ', tbd: true };
  if (m.schedule_kind === 'off') return { kind: 'off', label: 'Chưa xác định' };
  return { kind: 'upcoming', label: '' };
}

// Kênh phát sóng: dùng danh mục chung window.vnChannels (js/core/channels.js).
// Kênh chưa có trong danh mục: hiện tên kênh dạng chữ.
function channelInfo(name) {
  const c = window.vnChannels.resolve(name);
  return c ? { slug: c.id, src: c.src, suffix: c.suffix } : { slug: '' };
}

function channelBadgeEl(name) {
  const info = channelInfo(name);
  const label = String(name);
  if (!info.slug) return H('span', { class: 'vne-ch-text' }, label);
  return H('span', { class: 'vne-ch-logo-wrap', 'data-slug': info.slug },
    H('img', { class: 'vne-ch-logo', src: info.src, alt: label, title: label, 'data-fallback-fn': 'channelLogoFallback' }),
    info.suffix ? H('span', { class: 'vne-ch-suffix' }, info.suffix) : null);
}

function channelLogoFallback(img) {
  const span = document.createElement('span');
  span.className = 'vne-ch-text';
  span.textContent = img.alt;
  img.closest('.vne-ch-logo-wrap')?.replaceWith(span);
}

// Mode 1: Timeline View (demo-final.jpeg)
const GROUP_ROWS_SHOWN = 7;
const LEAGUE_PREVIEW_LIMIT = 5;
const expandedGroups = new Set();
function renderTimelineView(grouped, container = document.getElementById('matches-main-container'), upcoming = null) {
  const leagueById = new Map(Object.values(grouped).map(group => [Number(group.league.id), group.league]));
  const viewDate = state.rangeType === 'day' && state.currentMode !== 'live' && !isScheduleView() ? (state.selectedDate || TODAY_DATE) : null;
  const dateTagOf = m => {
    const d = state.currentMode === 'future' ? new Date(matchTs(m) * 1000 + 7 * 3600000).toISOString().slice(0, 10) : window.vdsFixtureDay(m.event_date);
    return viewDate && d && d !== viewDate ? fmtDM(d) : '';
  };
  // Tab Kết quả: chỉ hiện các trận đã diễn ra (đã kết thúc)
  if (state.currentMode === 'past') {
    const only = {};
    Object.entries(grouped).forEach(([k, g]) => {
      const ms = g.matches.filter(m => ['finished', 'live'].includes(matchState(m).kind)); // Kết quả: Đã kết thúc & Live
      if (ms.length) only[k] = { ...g, matches: ms };
    });
    grouped = only;
    if (!Object.keys(grouped).length) {
      container.replaceChildren(H('p', { class: 'vne-past-empty ltd-empty-note' }, 'Chưa có trận nào kết thúc trong ngày này.'));
      return;
    }
  }

  // Đội yêu thích: trận có đội yêu thích được đánh dấu; ở chế độ xem tổng hợp thì ghim lên đầu ngày
  const favIds = new Set(state.favTeams.map(Number));
  const isFavMatch = m => favIds.size > 0 && [m.home_team?.team_id, m.away_team?.team_id].some(id => favIds.has(scheduleTeamId(id)));
  const aggregated = !state.selectedLeague && !state.selectedTeam && !state.favMode && !state.searchQuery;
  // Xem tổng hợp hoặc chỉ lọc một giải: mỗi ngày xếp Đội yêu thích → Trận nổi bật → các trận còn lại
  const leagueOnly = !!state.selectedLeague && !state.selectedTeam && !state.favMode && !state.searchQuery;
  const boxed = upcoming || aggregated || leagueOnly;
  const selectedLeague = leagueOnly && isScheduleView()
    ? Object.entries(grouped).find(([, group]) => Number(group.league.id) === Number(state.selectedLeague))
    : null;
  if (boxed && favIds.size) {
    const pinned = [];
    const rest = {};
    Object.entries(grouped).forEach(([key, group]) => {
      const keep = group.matches.filter(m => !isFavMatch(m));
      group.matches.filter(isFavMatch).forEach(m => pinned.push(m));
      if (keep.length) rest[key] = { ...group, matches: keep };
    });
    if (pinned.length) {
      pinned.sort((a, b) => state.currentMode === 'live' && !upcoming ? matchTs(b) - matchTs(a) : matchTs(a) - matchTs(b));
      grouped = { FAV: { league: { id: 'fav', name: 'Đội yêu thích', vnName: 'Đội yêu thích', pinned: true }, round: '', matches: pinned }, ...rest };
    }
  } else if (favIds.size && !upcoming) {
    // Chế độ lọc (theo giải/đội/…): trận đội yêu thích lên đầu từng nhóm, giờ tăng dần
    grouped = Object.fromEntries(Object.entries(grouped).map(([key, group]) => {
      const favs = group.matches.filter(isFavMatch).sort((a, b) => matchTs(a) - matchTs(b));
      return [key, favs.length ? { ...group, matches: [...favs, ...group.matches.filter(m => !isFavMatch(m))] } : group];
    }));
  }

  // Trận nổi bật: có ít nhất một đội thuộc danh sách quan tâm (trận đội yêu thích đã nằm ở box trên nên không lặp lại)
  if (boxed && window.VneFeatured) {
    const featured = [];
    const rest = {};
    const wanted = m => window.VneFeatured.isFeaturedMatch(m, scheduleTeamId);
    Object.entries(grouped).forEach(([key, group]) => {
      if (group.league?.pinned) { rest[key] = group; return; }
      const keep = group.matches.filter(m => !wanted(m));
      group.matches.filter(wanted).forEach(m => featured.push(m));
      if (keep.length) rest[key] = { ...group, matches: keep };
    });
    if (featured.length) {
      featured.sort((first, second) => {
        const firstLive = matchState(first).kind === 'live';
        const secondLive = matchState(second).kind === 'live';
        if (firstLive !== secondLive) return firstLive ? -1 : 1;
        const byKickoff = matchTs(first) - matchTs(second);
        return firstLive ? -byKickoff : byKickoff;
      });
      const { FAV: favGroup, ...others } = rest;
      grouped = { ...(favGroup ? { FAV: favGroup } : {}), FEATURED: { league: { id: 'featured', name: 'Trận nổi bật', vnName: 'Trận nổi bật', pinned: true, featured: true, icon: 'Sparkle__Filled__20' }, round: '', matches: featured }, ...others };
    }
  }

  if (state.currentMode === 'live') {
    const { FAV: favGroup, FEATURED: featuredGroup, ...others } = grouped;
    const remaining = Object.values(others).flatMap(group =>
      group.matches.map(match => ({ match, group })))
      .sort((a, b) => upcoming ? matchTs(a.match) - matchTs(b.match) : matchTs(b.match) - matchTs(a.match));
    const ordered = {};
    remaining.forEach(({ match, group }, index) => {
      ordered[`live-${index}`] = { ...group, matches: [match] };
    });
    grouped = { ...(favGroup ? { FAV: favGroup } : {}), ...(featuredGroup ? { FEATURED: featuredGroup } : {}), ...ordered };
  }

  const groups = new Map(Object.entries(grouped).map(([key, group]) => {
    const league = group.league;

    const matchRows = group.matches.map(m => {
      const ms = matchState(m);
      const isLive = ms.kind === 'live';
      const isFinished = ms.kind === 'finished';
      const isOff = ms.kind === 'off';
      const broadcastChannel = m.broadcast || getMatchBroadcast(m, league.id);

      const SHOW_CHANNELS = false; // tab Lịch thi đấu: không hiển thị kênh phát sóng
      const channelPill = (!SHOW_CHANNELS || !channelInfo(broadcastChannel).slug) ? null : H('div', { class: 'vne-match-channel-pill', title: `Kênh phát sóng trực tiếp: ${broadcastChannel}` },
        H('vds-icon', { class: 'vne-tv-icon', name: 'Video__Regular__16', size: '16', 'aria-hidden': 'true' }), channelBadgeEl(broadcastChannel));
      const part = (cls, text) => H('span', { class: cls }, text);
      const dateTag = dateTagOf(m);

      // Cột trạng thái (bên phải trên mobile)
      let statusNodes;
      if (isLive) {
        statusNodes = [H('div', { class: 'vne-match-status-label live' }, H('span', { class: 'live-dot-pulse' }), H('span', null, ms.label, /^\d+'$/.test(ms.label) ? H('span', { class: 'ltd-live-caption' }, 'LIVE') : null)),
          dateTag ? part('vne-match-status-sub', dateTag) : null, channelPill];
      } else if (isFinished) {
        statusNodes = [part('vne-match-status-label', ms.label), part('vne-match-status-sub vne-match-kickoff', (formatMatchItemTime(m.event_date).split(', ')[1] || '').replace(/^0(?=\d:)/, '')),
          ms.sub ? part('vne-match-status-sub', ms.sub) : null, dateTag ? part('vne-match-status-sub', dateTag) : null];
      } else if (isOff) {
        statusNodes = [part('vne-match-status-label off', ms.label)];
      } else {
        statusNodes = state.currentMode === 'past' ? [] : [ms.tbd ? part('vne-match-status-sub', 'Chưa rõ giờ') : null, channelPill];
      }
      statusNodes = statusNodes.filter(Boolean);

      // Tỉ số / giờ đá (cột giữa)
      const gh = m.goals_home_team ?? 0, ga = m.goals_away_team ?? 0;
      let scoreEl;
      if (isLive || isFinished) {
        const [ph, pa] = ['PEN', 'P'].includes(m.status_short) ? window.fixturePenaltyScores(m) : [null, null];
        const margin = gh - ga || (isFinished && ph !== null ? Number(ph) - Number(pa) : 0);
        const hLead = margin > 0 ? ' is-lead' : margin < 0 ? ' is-trail' : '';
        const aLead = margin < 0 ? ' is-lead' : margin > 0 ? ' is-trail' : '';
        const mobilePenalty = penalty => penalty === null ? null
          : H('span', { class: 'ltd-pen-score ltd-pen-score-side', 'aria-label': `Luân lưu ${penalty}` }, `(${penalty})`);
        const mainScore = [
          H('span', { class: `vne-score-num${hLead}` }, String(gh), mobilePenalty(ph)),
          part('vne-score-dash', '–'),
          H('span', { class: `vne-score-num${aLead}` }, String(ga), mobilePenalty(pa))
        ];
        scoreEl = H('div', { class: `vne-score-box${isLive ? ' live' : ''}${ph !== null ? ' has-pen-score' : ''}` },
          ph === null ? mainScore : [
            H('span', { class: 'ltd-score-line' }, mainScore),
            H('span', { class: 'ltd-pen-score', 'aria-label': `Luân lưu ${ph}–${pa}` }, `(${ph}–${pa})`)
          ]);
      } else {
        const t = isOff ? (formatMatchItemTime(m.event_date).split(', ')[1] || '--:--') : (ms.tbd ? '--:--' : (formatMatchItemTime(m.event_date).split(', ')[1] || '--:--'));
        scoreEl = H('div', { class: `vne-score-box upcoming${isOff ? ' off' : ''}${dateTag ? ' has-date' : ''}`, title: isOff ? 'Giờ dự kiến (GMT+7)' : 'Giờ bắt đầu (GMT+7)' },
          H('time', { datetime: m.event_date }, t), dateTag ? part('vne-score-date', dateTag) : null);
      }

      // Đội thắng / thua (chỉ khi đã kết thúc)
      let homeCls = '', awayCls = '';
      if (isLive && gh !== ga) {
        if (gh > ga) { homeCls = ' is-win'; awayCls = ' is-lose'; } else { homeCls = ' is-lose'; awayCls = ' is-win'; }
      }
      if (isFinished) {
        let hw = gh > ga, aw = ga > gh;
        if (!hw && !aw && m.score && m.score.penalty) {
          const [ph, pa] = String(m.score.penalty).split('-').map(x => parseInt(x, 10));
          if (ph > pa) hw = true; else if (pa > ph) aw = true;
        }
        if (hw) { homeCls = ' is-win'; awayCls = ' is-lose'; }
        else if (aw) { homeCls = ' is-lose'; awayCls = ' is-win'; }
      }

      const matchLeague = league.pinned && !selectedLeague && !isFinished ? leagueById.get(Number(m.league_id)) : null;
      const rowEl = matchRowEl(m, {
        status: isLive ? 'live' : isFinished ? 'finished' : isOff ? 'off' : 'upcoming',
        noStatus: !statusNodes.length,
        statusNodes,
        scoreEl,
        homeCls,
        awayCls,
        leagueName: matchLeague?.vnName || matchLeague?.name
      });
      if (isFavMatch(m)) {
        rowEl.classList.add('is-fav-team');
        [['home', m.home_team], ['away', m.away_team]].forEach(([side, team]) => {
          if (favIds.has(scheduleTeamId(team?.team_id))) rowEl.querySelector(`[data-slot="${side}"] .vne-team-name`)?.classList.add('is-fav');
        });
      }
      return rowEl;
    });

    return [key, leagueGroupEl(group, matchRows)];
  }));

  if (selectedLeague && (groups.has('FAV') || groups.has('FEATURED'))) {
    const [key, originalGroup] = selectedLeague;
    const leagueSection = groups.get(key) || leagueGroupEl(originalGroup, []);
    leagueSection.classList.add('ltd-single-league-group');
    const prioritySections = [groups.get('FAV'), groups.get('FEATURED')].filter(Boolean);
    leagueSection.firstElementChild.after(...prioritySections);
    groups.delete('FAV');
    groups.delete('FEATURED');
    groups.set(key, leagueSection);
  }

  container.replaceChildren(...groups.values());
}

/* ---------- Dựng HTML từ <template> trong index.html (DEV đọc template là thấy cấu trúc) ---------- */
const tpl = id => document.getElementById(id).content.firstElementChild.cloneNode(true);
const tplFrag = id => document.getElementById(id).content.cloneNode(true);
const slot = (el, name, text) => { const s = el.querySelector(`[data-slot="${name}"]`); if (s) s.textContent = text == null ? '' : text; return s; };
const H = window.vnH; // dựng DOM: core/dom.js
const spaced = nodes => nodes.filter(Boolean).flatMap((n, i) => i ? [' ', n] : [n]); // khoảng trắng giữa các phần tử anh em (giữ nguyên khoảng cách như bản dựng bằng chuỗi)

// Đường dẫn trang chi tiết trận, cùng quy tắc với goToMatchDetail()
function matchDetailHref(m) {
  const hSlug = toSeoSlug(m.home_team.team_name) || 'home';
  const aSlug = toSeoSlug(m.away_team.team_name) || 'away';
  return `/tran-dau/${hSlug}-vs-${aSlug}-${m.fixture_id || 1001}`;
}

// Hàng trận: liên kết trận và liên kết đội độc lập.
function matchRowEl(m, { status, noStatus, statusNodes, scoreEl, homeCls, awayCls, leagueName }) {
  const li = tpl('tpl-match-row');
  const row = li.querySelector('.ltd-match');
  const matchLink = row.querySelector('.ltd-match-detail-link');
  matchLink.href = matchDetailHref(m);
  const matchLabel = `Chi tiết trận ${m.home_team.team_name} – ${m.away_team.team_name}`;
  matchLink.setAttribute('aria-label', leagueName ? `${matchLabel}, ${leagueName}` : matchLabel);
  row.dataset.status = status;
  if (noStatus) row.dataset.nostatus = '1';
  const statusBox = li.querySelector('[data-slot="status"]');
  statusBox.replaceChildren(...statusNodes);
  if (leagueName && status !== 'live') {
    const leagueLabel = Number(m.league_id) === 39 ? LEAGUE_CHIP_SHORT[39] : leagueName;
    const label = H('span', { class: 'ltd-match-league vds-text-microcopy-label-regular-xs', 'aria-hidden': 'true' }, leagueLabel);
    statusBox.prepend(label);
    const mobileLabel = label.cloneNode(true);
    mobileLabel.classList.add('ltd-match-league-mobile');
    scoreEl.append(mobileLabel);
  }
  const fillTeam = (side, team, cls) => {
    const el = li.querySelector(`[data-slot="${side}"]`);
    if (cls) el.classList.add(cls.trim());
    const name = el.querySelector('.vne-team-name');
    name.textContent = team.team_name;
    name.title = team.team_name;
    name.href = `/doi-bong/${toTeamSlug(team.team_name, team.team_id)}`;
    const logo = el.querySelector('.vne-team-logo');
    if (team.logo) logo.src = team.logo;
    else logo.hidden = true;
    logo.alt = team.team_name;
  };
  fillTeam('home', m.home_team, homeCls);
  fillTeam('away', m.away_team, awayCls);
  li.querySelector('[data-slot="score"]').replaceWith(scoreEl);
  return li;
}

// Nhóm giải: <template id="tpl-league-group"> → <section class="vne-league-group ltd-league-group">
function leagueGroupEl(group, rows) {
  const { league, round: roundCode } = group;
  const roundText = roundCode ? roundLabel(roundCode) : '';
  const el = tpl('tpl-league-group');
  const headingId = `lg-${league.id}-${window.vdsFixtureDay(group.matches[0]?.event_date)}`;
  el.setAttribute('aria-labelledby', headingId);
  const logo = el.querySelector('.vne-league-logo');
  if (league.featured) el.classList.add('ltd-featured-group');
  else if (league.pinned) el.classList.add('ltd-fav-group');
  let leagueHref;
  if (league.pinned) {
    // Nhóm "Đội yêu thích": không thuộc giải nào nên không có liên kết giải
    const icon = document.createElement('vds-icon');
    icon.setAttribute('name', league.icon || 'Star__Filled__20');
    icon.setAttribute('size', '20');
    icon.setAttribute('class', 'ltd-fav-group-icon');
    icon.setAttribute('aria-hidden', 'true');
    logo.replaceWith(icon);
    el.querySelectorAll('[data-field="league-href"]').forEach(a => { if (a.classList.contains('vne-view-detail-link')) a.remove(); else a.removeAttribute('href'); });
  } else {
    const leagueObj = state.config?.leagues?.find(item => item.id === league.id);
    const leagueSlug = league.slug || leagueObj?.slug || 'ngoai-hang-anh';
    leagueHref = `/giai-dau/${leagueSlug}`;
    el.querySelectorAll('[data-field="league-href"]').forEach(a => a.setAttribute('href', leagueHref));
    logo.src = league.logo;
    logo.alt = league.name;
  }
  const name = el.querySelector('.vne-league-name');
  name.id = headingId;
  name.textContent = league.vnName || league.name;
  const round = el.querySelector('.vne-round-tag');
  if (roundText) { round.textContent = roundText; round.hidden = false; } else round.remove();
  const list = el.querySelector('.ltd-match-list');
  if (!rows.length) { list.remove(); return el; }
  if (leagueHref && (state.currentMode === 'future' || state.currentMode === 'past')) {
    list.append(...rows.slice(0, LEAGUE_PREVIEW_LIMIT));
    const next = group.matches[LEAGUE_PREVIEW_LIMIT];
    if (next) {
      const tab = state.currentMode === 'past' ? 'ket-qua' : 'lich-thi-dau';
      const params = new URLSearchParams({
        ngay: window.vdsFixtureDay(next.event_date) || '',
        tran: next.fixture_id ?? ''
      });
      const more = tpl('tpl-league-more');
      more.setAttribute('href', `${leagueHref}/${tab}?${params}`);
      more.setAttribute('aria-label', `Xem thêm trận đấu ${name.textContent}`);
      list.after(more);
    }
    return el;
  }
  const more = groupRowsSplit(rows, group);
  list.append(...rows);
  if (more) list.after(more);
  return el;
}

// Danh sách dài: hiện GROUP_ROWS_SHOWN trận đầu (và mọi trận đang diễn ra), phần còn lại ẩn sau nút "Xem thêm N trận".
// Trả về nút (hoặc null); các <li> bị gập được gắn hidden + data-more và dồn xuống cuối danh sách.
function groupRowsSplit(rows, group) {
  if (rows.length <= GROUP_ROWS_SHOWN) return null;
  const key = `${group.league.id}|${window.vdsFixtureDay(group.matches[0]?.event_date)}`;
  const open = expandedGroups.has(key);
  const shown = [], hidden = [];
  rows.forEach((r, i) => {
    const live = matchState(group.matches[i]).kind === 'live';
    (i < GROUP_ROWS_SHOWN || live ? shown : hidden).push(r);
  });
  if (!hidden.length) return null;
  hidden.forEach(li => { li.dataset.more = ''; li.hidden = !open; });
  rows.splice(0, rows.length, ...shown, ...hidden);
  const btn = tpl('tpl-group-more');
  btn.dataset.key = key;
  btn.dataset.count = hidden.length;
  setGroupMoreLabel(btn, open);
  return btn;
}
function setGroupMoreLabel(btn, open) {
  btn.setAttribute('aria-expanded', open);
  btn.querySelector('span').textContent = open ? 'Thu gọn' : `Xem thêm ${btn.dataset.count} trận`;
  btn.querySelector('vds-icon').setAttribute('name', `Chevron__${open ? 'Up' : 'Down'}__Regular__16`);
}
function toggleGroupRows(btn) {
  const key = btn.dataset.key;
  const items = btn.previousElementSibling.querySelectorAll('li[data-more]');
  const open = [...items].some(li => li.hidden);
  items.forEach(li => { li.hidden = !open; });
  if (open) expandedGroups.add(key); else expandedGroups.delete(key);
  setGroupMoreLabel(btn, open);
}


async function loadStandings() {
  try {
    const res = await fetch('/api/standings');
    const json = await res.json();
    state.standingsMap = json.standings || {};
  } catch (err) {
    console.error('Error loading standings:', err);
  }
}

// Load Football News Feed
async function loadNews(page = 1) {
  state.newsPage = page;
  const container = document.getElementById('news-list-container');
  container.replaceChildren(H('div', { class: 'ltd-news-loading' }, 'Đang tải tin tức thể thao...'));

  try {
    const res = await fetch(`/api/news?page=${page}&limit=${state.newsLimit}`);
    const data = await res.json();
    const items = data.items || [];

    if (page === 1) {
      const liveNews = document.getElementById('ltd-live-news');
      const stories = items.filter(item => item.link && item.thumbnail && item.title).slice(0, 8);
      liveNews.replaceChildren(...stories.map(news => {
        const card = tpl('tpl-ltd-schedule-news');
        card.href = getArticleUrl(news.link);
        card.querySelector('img').src = news.thumbnail;
        slot(card, 'title', news.title);
        return card;
      }));
    }

    document.getElementById('news-page-info').innerText = `Trang ${data.page} / ${data.totalPages} (${data.total} tin bài)`;
    const startRange = (data.page - 1) * data.limit + 1;
    const endRange = Math.min(data.page * data.limit, data.total);
    document.getElementById('news-display-range').innerText = `Hiển thị ${startRange} - ${endRange} trên ${data.total} bài viết`;

    container.replaceChildren(...items.map(news => {
      const el = tpl('tpl-news-card');
      el.setAttribute('href', getArticleUrl(news.link));
      const img = el.querySelector('img'); img.src = news.thumbnail; img.alt = news.title;
      slot(el, 'title', news.title); slot(el, 'lead', news.description); slot(el, 'time', news.timeAgo); slot(el, 'cat', news.category);
      return el;
    }));

    // Pagination buttons
    renderNewsPagination(data.page, data.totalPages);
  } catch (err) {
    console.error('Error fetching news:', err);
    container.replaceChildren(H('div', { class: 'ltd-news-error' }, 'Không thể tải tin tức bóng đá lúc này.'));
  }
}

function renderNewsPagination(currentPage, totalPages) {
  const container = document.getElementById('news-pagination-controls');
  const button = (label, page, active) => {
    const b = tpl('tpl-page-btn');
    b.textContent = label; b.setAttribute('data-arg', page);
    if (active) b.classList.add('active');
    return b;
  };
  const buttons = [];
  if (currentPage > 1) buttons.push(button('< Trước', currentPage - 1));
  for (let p = 1; p <= totalPages; p++) buttons.push(button(String(p), p, p === currentPage));
  if (currentPage < totalPages) buttons.push(button('Sau >', currentPage + 1));
  container.replaceChildren(...buttons);
}

// Open Full League Standings
function openLeagueStandingsModal(leagueId) {
  const leagues = state.config?.leagues || [];
  const league = leagues.find(l => l.id === leagueId);
  const slug = league?.slug || 'ngoai-hang-anh';
  window.location.href = `/giai-dau/${slug}/bang-xep-hang`;
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('open');
  if (modalId === 'modal-filter-picker') {
    document.getElementById(modalId).inert = true;
    document.body.style.overflow = filterPickerBodyOverflow;
    filterPickerTrigger?.focus({ preventScroll: true });
  }
}

function closeModalOnBackdrop(e, modalId) {
  if (e.target.id === modalId) {
    closeModal(modalId);
  }
}

function filterLeague(leagueId) {
  selectLeague(leagueId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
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

// Mobile: chạm vào giờ đá để hiện/ẩn kênh phát sóng (không mở trang chi tiết)
document.addEventListener('click', e => {
  if (!window.matchMedia('(max-width: 640px)').matches) return;
  const box = e.target.closest('.vne-match-row .vne-score-box.upcoming');
  if (!box) return;
  const row = box.closest('.vne-match-row');
  if (!row.querySelector('.vne-match-channel-pill')) return;
  e.stopPropagation(); e.preventDefault();
  row.classList.toggle('is-ch-open');
}, true);


document.addEventListener('pointerdown', (event) => {
  if (!state.leagueMoreOpen) return;
  const path = event.composedPath();
  const inMore = path.some(n => n.id === 'league-more-pop' || (n.classList && n.classList.contains('vne-league-more')));
  if (state.leagueMoreOpen && !inMore) {
    state.leagueMoreOpen = false;
    const pop = document.getElementById('league-more-pop'); if (pop) pop.hidden = true;
    document.querySelector('.vne-league-more')?.setAttribute('aria-expanded', 'false');
  }
}, true);
