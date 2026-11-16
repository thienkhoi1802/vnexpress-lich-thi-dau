// F5/vào lại luôn bắt đầu ở đầu trang (thấy tiêu đề, active đúng ngày), không khôi phục vị trí cuộn cũ
try { history.scrollRestoration = 'manual'; } catch (e) { /* bỏ qua */ }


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


// Dựng DOM từ <template> trong league-detail.html (thay cho nối chuỗi HTML)
function lgTpl(id) { return document.getElementById(id).content.firstElementChild.cloneNode(true); }

window.lgTeamLogoFallback = function (img) {
  const icon = document.createElement('vds-icon');
  icon.className = img.className;
  icon.setAttribute('name', 'SportSoccer__Regular__24');
  icon.setAttribute('aria-hidden', 'true');
  img.replaceWith(icon);
};

function lgSetTeamLogo(img, logo) {
  if (!logo?.trim()) {
    window.lgTeamLogoFallback(img);
    return;
  }
  img.setAttribute('data-fallback-fn', 'lgTeamLogoFallback');
  img.src = logo;
}
function lgFrag(id) { return document.getElementById(id).content.cloneNode(true); }
function lgSlot(el, name, text) {
  const s = el.querySelector(`[data-slot="${name}"]`);
  if (s) s.textContent = text == null ? '' : text;
  return s;
}
function lgMsg(cls, text, tag = 'div') {
  const el = document.createElement(tag);
  el.className = cls; el.textContent = text;
  return el;
}
function lgEmptyState(message) {
  const element = lgTpl('tpl-lg-day-empty');
  lgSlot(element, 'message', message);
  return element;
}
function lgEmptyRow(cls, colspan, text) {
  const tr = lgTpl('tpl-lg-empty-row');
  const td = tr.firstElementChild;
  td.className = cls; td.setAttribute('colspan', colspan); td.textContent = text;
  return tr;
}
// Tên đội bấm được (chuyển sang trang đội): data-action đọc tên + id từ thuộc tính
function lgTeamLink(el, name, id, withTitle) {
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
  leagueSlug: 'champions-league',
  leagueId: 2,
  activeTab: 'tong-quan', // 'tong-quan' | 'lich-thi-dau' | 'ket-qua' | 'bang-xep-hang'
  data: null,
  newsPage: 1,
  newsPerPage: 20,
  fixturesFilterRound: 'all',
  fixturesSearchText: '',
  resultsFilterRound: 'all',
  resultsSearchText: ''
};

const LEAGUE_BANNER_THEME_BY_SLUG = Object.freeze({
  'ngoai-hang-anh': 'premier-league',
  'premier-league': 'premier-league',
  'la-liga': 'la-liga',
  'bundesliga': 'bundesliga',
  'serie-a': 'serie-a',
  'ligue-1': 'ligue-1',
  'champions-league': 'champions-league',
  'europa-league': 'europa-league',
  'conference-league': 'conference-league',
  'fifa-world-cup': 'world-cup',
  'world-cup': 'world-cup',
  'euro': 'euro',
  'uefa-euro': 'euro',
  'eredivisie': 'eredivisie',
  'liga-portugal': 'liga-portugal',
  'super-lig': 'super-lig',
  'scottish-premiership': 'scottish-premiership',
  'championship': 'championship',
  'v-league': 'v-league',
  'j1-league': 'j1-league',
  'k-league-1': 'k-league',
  'saudi-pro-league': 'saudi-pro-league',
  'thai-league-1': 'thai-league',
  'mls': 'mls',
  'liga-mx': 'liga-mx',
  'brasileirao': 'brasileirao',
  'primera-division': 'primera-division',
  'copa-america': 'copa-america',
  'afc-asian-cup': 'asian-cup',
  'asian-cup': 'asian-cup',
  'afcon': 'afcon',
  'africa-cup-of-nations': 'afcon',
  'afc-champions-league-elite': 'afc-champions-league-elite',
  'copa-libertadores': 'copa-libertadores',
  'concacaf-champions-cup': 'concacaf-champions-cup',
  'coupe-de-france': 'coupe-de-france',
  'fa-cup': 'fa-cup',
  'copa-del-rey': 'copa-del-rey',
  'dfb-pokal': 'dfb-pokal',
  'coppa-italia': 'coppa-italia',
  'carabao-cup': 'carabao-cup',
  'kings-cup': 'saudi-pro-league',
  'fifa-club-world-cup': 'world-cup',
  'vong-loai-wc-chau-au': 'world-cup',
  'vong-loai-wc-nam-my': 'world-cup',
  'vong-loai-wc-chau-a': 'world-cup',
  'nations-league': 'euro',
  'asian-cup-qualification': 'asian-cup',
  'afc-champions-league-two': 'afc-champions-league-elite',
  'asean-championship': 'v-league',
  'giai-hang-nhat': 'v-league',
  'cup-quoc-gia': 'v-league'
});

function getLeagueBannerTheme(league) {
  const slug = String(league?.slug || state.leagueSlug || '').toLowerCase();
  if (LEAGUE_BANNER_THEME_BY_SLUG[slug]) return LEAGUE_BANNER_THEME_BY_SLUG[slug];

  const label = `${slug} ${league?.name || ''} ${league?.vnName || ''}`.toLowerCase();
  if (label.includes('champions league')) return 'champions-league';
  if (label.includes('europa conference')) return 'conference-league';
  if (label.includes('europa league')) return 'europa-league';
  if (label.includes('world cup')) return 'world-cup';
  if (label.includes('premier')) return 'premier-league';
  if (label.includes('bundesliga')) return 'bundesliga';
  if (label.includes('la liga')) return 'la-liga';
  if (label.includes('serie a')) return 'serie-a';
  if (label.includes('ligue 1') || label.includes('coupe de france')) return 'ligue-1';
  return null;
}

// Initialize
function initLeagueDetailApp() {
  parseUrlRoute();
  initHeaderClock();
  const banner = document.querySelector('.vne-league-banner');
  if (banner) {
    new ResizeObserver(() => {
      document.body.style.setProperty('--lg-measured-banner-height', `${banner.getBoundingClientRect().height}px`);
    }).observe(banner);
  }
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
  const path = window.location.pathname; // e.g. /giai-dau/champions-league/lich-thi-dau
  const parts = path.split('/').filter(Boolean);

  if (parts[0] === 'giai-dau' && parts[1]) {
    state.leagueSlug = parts[1];
    if (parts[2]) {
      const validTabs = ['tong-quan', 'lich-thi-dau', 'ket-qua', 'bang-xep-hang'];
      if (validTabs.includes(parts[2])) {
        state.activeTab = parts[2];
      }
    } else {
      state.activeTab = 'tong-quan';
    }
  } else {
    // Query param fallback support: /league-detail.html?league_id=39&tab=lich-thi-dau
    const urlParams = new URLSearchParams(window.location.search);
    const qSlug = urlParams.get('slug');
    const qLeagueId = parseInt(urlParams.get('league_id'));
    const qTab = urlParams.get('tab');
    if (qSlug) state.leagueSlug = qSlug;
    if (qLeagueId && !isNaN(qLeagueId)) state.leagueId = qLeagueId;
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
    const query = state.leagueSlug 
      ? `slug=${state.leagueSlug}` 
      : `league_id=${state.leagueId}`;
    const res = await fetch(`/api/league-detail?${query}`);
    const data = await res.json();
    state.data = data;
    state.leagueSlug = data.league?.slug || state.leagueSlug;
    state.leagueId = data.league?.id || state.leagueId;

    // Render Banner
    renderLeagueBanner(data.league, data.allLeagues);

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

    // Activate the targeted tab
    switchLeagueTab(state.activeTab, null, false);
    scrollToLeagueHash();

    if (window.lucide) lucide.createIcons();
  } catch (err) {
    console.error('Error loading league detail:', err);
  }
}

// Neo #lg-full-scorers: dữ liệu render xong mới cuộn, đầu khối nằm ngay dưới header + thanh giải (scroll-margin-top trong CSS)
function scrollToLeagueHash() {
  if (state.activeTab !== 'bang-xep-hang' || !/^#(lg-full-scorers|full-topscorers-tbody)$/.test(window.location.hash)) return;
  const target = document.getElementById('lg-full-scorers');
  if (!target) return;
  requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
}

// Update Page Title based on league & active tab
function updatePageTitle() {
  const leagueName = state.data?.league?.vnName || state.data?.league?.name || 'Chi tiết giải đấu';
  if (state.activeTab === 'lich-thi-dau') {
    document.title = `Lịch thi đấu ${leagueName} 2026/2027 - VnExpress`;
  } else if (state.activeTab === 'ket-qua') {
    document.title = `Kết quả ${leagueName} 2026/2027 - VnExpress`;
  } else if (state.activeTab === 'bang-xep-hang') {
    document.title = `Bảng xếp hạng ${leagueName} 2026/2027 - VnExpress`;
  } else {
    document.title = `${leagueName} - Tổng quan - VnExpress Thể Thao`;
  }
}

// Switch between the 4 sub-pages / tabs
function switchLeagueTab(tab, evt, updateHistory = true) {
  if (evt) evt.preventDefault();
  state.activeTab = tab;

  // Update subnav buttons active state
  const tabs = ['tong-quan', 'lich-thi-dau', 'ket-qua', 'bang-xep-hang'];
  tabs.forEach(t => {
    const btn = document.getElementById(`subnav-${t}`);
    if (btn) {
      if (t === tab) btn.classList.add('active');
      else btn.classList.remove('active');
      if (t === tab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
  });

  // Update tab panes visibility
  tabs.forEach(t => {
    const pane = document.getElementById(`tab-pane-${t}`);
    if (pane) {
      if (t === tab) pane.classList.add('active');
      else pane.classList.remove('active');
    }
  });

  // Update browser URL using HTML5 History API (without reloading)
  if (updateHistory && state.leagueSlug) {
    const newUrl = tab === 'tong-quan' 
      ? `/giai-dau/${state.leagueSlug}` 
      : `/giai-dau/${state.leagueSlug}/${tab}`;
    if (window.location.pathname !== newUrl) {
      window.history.pushState({ tab, leagueSlug: state.leagueSlug }, '', newUrl);
    }
  }

  updatePageTitle();
  requestAnimationFrame(() => {
    const activeTab = document.getElementById(`subnav-${tab}`);
    const nav = activeTab?.parentElement;
    if (nav && activeTab) {
      const tabRect = activeTab.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      nav.scrollLeft += tabRect.left - navRect.left - (nav.clientWidth - tabRect.width) / 2;
    }
  });

  if (tab === 'ket-qua') {
    renderPastResults();
  } else if (tab === 'lich-thi-dau') {
    renderUpcomingFixtures();
  }

  if (tab === 'lich-thi-dau' && state.fixturesViewMode === 'date' || tab === 'ket-qua' && state.resultsViewMode === 'date') {
    const target = tab === 'lich-thi-dau' ? 'fixtures' : 'results';
    requestAnimationFrame(() => leagueFocusDay(target, leagueAnchorDay(leagueDayData(target).dates, leagueToday())));
  }

  if (window.lucide) lucide.createIcons();
}

// Listen to browser Back / Forward buttons
window.addEventListener('popstate', (e) => {
  parseUrlRoute();
  switchLeagueTab(state.activeTab, null, false);
});

// 1. Render Title Tên Giải (League Banner - Cleaned per user request: no country badge, no subtitle)
function renderLeagueBanner(league, allLeagues) {
  if (!league) return;
  
  const bannerEl = document.querySelector('.vne-league-banner');
  const logoEl = document.getElementById('detail-league-logo');
  const nameEl = document.getElementById('detail-league-name');

  if (bannerEl) {
    const theme = getLeagueBannerTheme(league);
    if (theme) bannerEl.dataset.leagueTheme = theme;
    else delete bannerEl.dataset.leagueTheme;
  }
  
  if (logoEl) logoEl.src = league.logo;
  const homeEl = document.getElementById('detail-league-home');
  if (homeEl && state.leagueSlug) {
    homeEl.href = `/giai-dau/${state.leagueSlug}`;
    const homeLabel = `Về trang chủ ${league.name || league.vnName}`;
    homeEl.setAttribute('aria-label', homeLabel);
    homeEl.title = homeLabel;
  }
  if (nameEl) nameEl.innerText = league.name || league.vnName;

  // Set league names on subpage headers
  const fName = document.getElementById('fixtures-league-name');
  const rName = document.getElementById('results-league-name');
  const sName = document.getElementById('standings-league-name');
  if (fName) fName.innerText = `- ${league.vnName || league.name}`;
  if (rName) rName.innerText = `- ${league.vnName || league.name}`;
  if (sName) sName.innerText = `- ${league.vnName || league.name}`;

  renderLeaguePicker(league, allLeagues);
  syncLeaguePageFavorite();
}

// Nút "Đổi giải" hoạt động ngay khi trang tải, kể cả lúc danh sách giải còn đang tải về
const leaguePickerHooks = { renderList: null, reset: null };
function initLeaguePickerShell() {
  const toggle = document.getElementById('league-picker-toggle');
  const mobileToggle = document.getElementById('league-picker-mobile-toggle');
  const panel = document.getElementById('league-picker-panel');
  const search = document.getElementById('league-picker-search');
  const list = document.getElementById('league-picker-list');
  if (!toggle || !mobileToggle || !panel || !search || !list || toggle.dataset.ready) return;
  const toggles = [toggle, mobileToggle];
  const mobileMq = window.matchMedia('(max-width: 768px)');
  const setOpen = open => {
    panel.hidden = !open;
    toggles.forEach(button => button.setAttribute('aria-expanded', String(open)));
    document.body.classList.toggle('is-scroll-locked', open && mobileMq.matches);
  };
  const togglePanel = () => {
    const open = panel.hidden;
    setOpen(open);
    if (!open) return;
    if (leaguePickerHooks.renderList) {
      leaguePickerHooks.reset(); leaguePickerHooks.renderList();
      if (!mobileMq.matches) search.focus();
    } else {
      list.replaceChildren(lgMsg('lg-league-picker-empty', 'Đang tải danh sách giải…'));
    }
  };
  const closeAndFocus = () => {
    setOpen(false);
    (mobileMq.matches ? mobileToggle : toggle).focus();
  };
  toggles.forEach(button => button.addEventListener('click', togglePanel));
  mobileMq.addEventListener('change', () => { if (!panel.hidden) setOpen(false); });
  document.getElementById('league-picker-close')?.addEventListener('click', closeAndFocus);
  search.addEventListener('input', () => { if (leaguePickerHooks.renderList) leaguePickerHooks.renderList(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) closeAndFocus();
  });
  document.addEventListener('click', event => {
    if (panel.hidden || panel.contains(event.target) || toggles.some(button => button.contains(event.target))) return;
    setOpen(false);
  });
  toggle.dataset.ready = 'true';
}
document.addEventListener('DOMContentLoaded', initLeaguePickerShell);

function renderLeaguePicker(currentLeague, allLeagues) {
  const toggle = document.getElementById('league-picker-toggle');
  const panel = document.getElementById('league-picker-panel');
  const search = document.getElementById('league-picker-search');
  const list = document.getElementById('league-picker-list');
  if (!toggle || !panel || !search || !list || !Array.isArray(allLeagues)) return;

  const popularIds = [39, 2, 3, 340, 140, 135, 78, 61];
  const leagues = [...allLeagues].sort((a, b) => {
    const tierA = Number(a.leagueTier ?? a.tier ?? 99);
    const tierB = Number(b.leagueTier ?? b.tier ?? 99);
    if (tierA !== tierB) return tierA - tierB;
    const rankA = popularIds.indexOf(Number(a.id));
    const rankB = popularIds.indexOf(Number(b.id));
    return (rankA < 0 ? 999 : rankA) - (rankB < 0 ? 999 : rankB) || String(a.vnName || a.name).localeCompare(String(b.vnName || b.name), 'vi');
  });
  const label = toggle.querySelector('.lg-league-picker-label') || document.createElement('span');
  label.className = 'lg-league-picker-label';
  label.textContent = 'Giải khác';
  const arrow = toggle.querySelector('.lg-league-picker-arrow') || document.createElement('span');
  arrow.className = 'lg-league-picker-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '▾';
  toggle.replaceChildren(label, arrow);

  const LEAGUE_PICK_LIMIT = 8;
  let showAllLeagues = false;
  const leagueOption = item => {
    const active = Number(item.id) === Number(currentLeague.id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lg-league-picker-option';
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', String(active));
    button.dataset.slug = item.slug || '';
    const logo = document.createElement('img');
    logo.src = item.logo || '';
    logo.alt = '';
    logo.loading = 'lazy';
    const name = document.createElement('span');
    name.textContent = item.vnName || item.name;
    const country = document.createElement('small');
    country.textContent = item.country || '';
    const text = document.createElement('span');
    text.append(name, country);
    button.append(logo, text);
    button.append(lgNode('vds-icon', {
      name: active ? 'Checkmark__Regular__16' : 'Chevron__Right__Regular__16',
      class: active ? null : 'lg-league-picker-chevron',
      'aria-hidden': 'true'
    }));
    button.addEventListener('click', () => { if (!active) onSwitchLeague(item.slug); });
    return button;
  };
  const leagueGroupTitle = text => {
    const h = document.createElement('div');
    h.className = 'lg-league-picker-group';
    h.setAttribute('role', 'presentation');
    h.textContent = text;
    return h;
  };

  const renderList = () => {
    const query = search.value.trim().toLocaleLowerCase('vi');
    const nodes = [];
    if (query) {
      const visible = leagues.filter(item => `${item.vnName || ''} ${item.name || ''} ${item.country || ''}`.toLocaleLowerCase('vi').includes(query));
      nodes.push(...visible.map(leagueOption));
      if (!visible.length) nodes.push(lgMsg('lg-league-picker-empty', 'Không tìm thấy giải phù hợp.'));
    } else {
      const current = leagues.find(item => Number(item.id) === Number(currentLeague.id));
      const others = leagues.filter(item => item !== current);
      if (current) nodes.push(leagueGroupTitle('Đang xem'), leagueOption(current));
      const showFullList = showAllLeagues || window.matchMedia('(max-width: 768px)').matches;
      const shown = showFullList ? others : others.slice(0, LEAGUE_PICK_LIMIT);
      if (shown.length) nodes.push(leagueGroupTitle('Giải khác'), ...shown.map(leagueOption));
      if (others.length > shown.length) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'lg-league-picker-more';
        more.textContent = `Xem thêm ${others.length - shown.length} giải`;
        more.addEventListener('click', () => { showAllLeagues = true; renderList(); });
        nodes.push(more);
      }
    }
    list.replaceChildren(...nodes);
    list.scrollTop = 0;
  };

  leaguePickerHooks.renderList = renderList;
  leaguePickerHooks.reset = () => { showAllLeagues = false; search.value = ''; };
  if (!panel.hidden) { leaguePickerHooks.reset(); renderList(); }
  renderList();
}

function onSwitchLeague(newSlug) {
  window.location.href = `/giai-dau/${newSlug}`;
}

// 2. Render Top Match Schedule Widget (chi-tiet-giai.jpg)
function lgWidgetScore(value, pen, isLive) {
  const sp = lgTpl('tpl-lg-widget-score');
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

  const more = lgTpl('tpl-lg-widget-more');
  more.querySelector('vds-button').setAttribute('href', `/giai-dau/${encodeURIComponent(state.leagueSlug)}/lich-thi-dau`);

  if (!matches || matches.length === 0) {
    container.replaceChildren(lgMsg('lg-widget-empty', 'Chưa có lịch thi đấu mới cho giải này.'), more);
    return;
  }

  const matchItems = matches.map(m => {
    const isFinished = ['FT', 'AET', 'PEN', 'Match Finished'].includes(m.status_short) || m.status === 'Match Finished';
    const isLive = ['1H', '2H', 'HT', 'LIVE', 'ET', 'P'].includes(m.status_short);
    const isPen = m.status_short === 'PEN' || m.penalty_home !== undefined || (m.score && m.score.penalty);
    const penH = m.penalty_home ?? (m.score?.penalty ? m.score.penalty.split('-')[0].trim() : 4);
    const penA = m.penalty_away ?? (m.score?.penalty ? m.score.penalty.split('-')[1].trim() : 2);

    const el = lgTpl('tpl-lg-widget-match');
    el.setAttribute('data-arg', m.fixture_id);
    el.setAttribute('data-arg2', m.home_team.team_name);
    el.setAttribute('data-arg3', m.away_team.team_name);
    lgSlot(el, 'date', formatWidgetMatchDate(m.event_date, isFinished));
    const timeBox = el.querySelector('.vne-widget-match-time');
    if (isLive) timeBox.append(lgMsg('live-dot-pulse lg-dot-sm', '', 'span'));
    if (isFinished) timeBox.append(lgMsg('lg-kt-label', 'KT', 'span'));

    const rows = el.querySelectorAll('.vne-widget-team-row');
    [[rows[0], m.home_team, m.goals_home_team, penH], [rows[1], m.away_team, m.goals_away_team, penA]].forEach(([row, team, goals, pen]) => {
      lgSetTeamLogo(row.querySelector('img'), team.logo);
      lgTeamLink(row.querySelector('.vne-widget-team-name'), team.team_name, team.team_id, true);
      if (isFinished || isLive) row.append(lgWidgetScore(goals ?? 0, isPen ? pen : null, isLive));
    });
    return el;
  });
  container.replaceChildren(...matchItems, more);
}

function slideTopMatches(direction) {
  const container = document.getElementById('top-widget-matches-container');
  if (container) {
    container.scrollBy({ left: direction * 280, behavior: 'smooth' });
  }
}

// 3. Render News Section (Hero Article + 20 items list per page)
// Cleaned per user request: removed '7.382 Educate' and eye icon 👁
function lgNewsHeroEl(hero) {
  const el = lgTpl('tpl-lg-news-hero');
  const url = getArticleUrl(hero.link);
  el.querySelectorAll('a').forEach(a => a.setAttribute('href', url));
  const img = el.querySelector('img'); img.src = hero.thumbnail; img.alt = hero.title;
  lgSlot(el, 'title', hero.title); lgSlot(el, 'lead', hero.description); lgSlot(el, 'time', hero.timeAgo);
  if (hero.source === 'vnexpress-category') el.querySelector('[data-slot="comments"]').remove();
  else lgSlot(el, 'comments', `💬 ${Math.floor(Math.random() * 50 + 10)}`);
  return el;
}

function lgPageBtn(page, current = false, direction) {
  const b = lgTpl('tpl-lg-page-btn');
  b.setAttribute('data-arg', page);
  if (direction) {
    b.setAttribute('icon', direction === 'next' ? 'Chevron__Right__Regular' : 'Chevron__Left__Regular');
    b.setAttribute('aria-label', direction === 'next' ? 'Trang sau' : 'Trang trước');
  } else {
    b.textContent = page;
    b.setAttribute('aria-label', `Trang ${page}`);
  }
  if (current) {
    b.setAttribute('variant', 'accent');
    b.setAttribute('aria-current', 'page');
  }
  return b;
}

const lgMobileNews = window.matchMedia('(max-width: 768px)');

function lgPositionOverviewScorers() {
  const box = document.getElementById('lg-topscorers-title')?.closest('.lg-topscorers');
  if (!box) return;
  const standings = document.querySelector('#league-news-list-container > .lg-news-standings');
  if (lgMobileNews.matches && standings) standings.after(box);
  else document.querySelector('#tab-pane-tong-quan .vne-league-sidebar-column')?.append(box);
}
lgMobileNews.addEventListener('change', lgPositionOverviewScorers);

function renderNewsSection() {
  const allNews = state.data?.news || [];
  const heroContainer = document.getElementById('league-hero-article-container');
  const listContainer = document.getElementById('league-news-list-container');
  const pagination = document.getElementById('league-news-pagination');
  const scorers = listContainer.querySelector('#lg-topscorers-title')?.closest('.lg-topscorers');
  if (scorers) document.querySelector('#tab-pane-tong-quan .vne-league-sidebar-column').append(scorers);

  if (allNews.length === 0) {
    heroContainer.replaceChildren();
    listContainer.replaceChildren(lgMsg('lg-news-empty', 'Chưa có tin tức liên quan đến giải đấu.'));
    pagination.hidden = true;
    pagination.replaceChildren();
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
      heroContainer.replaceChildren(lgNewsHeroEl(hero));
    }

    if (listContainer) {
      listContainer.replaceChildren(...restItems.map(renderNewsCardHtml));
      const box = lgNewsStandings();
      if (box) {
        const thirdArticle = listContainer.children[Math.min(restItems.length, 2) - 1];
        if (thirdArticle) thirdArticle.after(box);
        else listContainer.append(box);
        lgPositionOverviewScorers();
      }
    }
  } else {
    // Other pages: all 20 items in list
    if (heroContainer) heroContainer.hidden = true;
    if (listContainer) {
      listContainer.replaceChildren(...pageItems.map(renderNewsCardHtml));
    }
  }

  // Update Pagination Controls
  const totalPages = Math.ceil(allNews.length / perPage);
  if (pagination) {
    pagination.hidden = totalPages <= 1;
    const btns = [];
    if (page > 1) btns.push(lgPageBtn(page - 1, false, 'prev'));
    const firstPage = Math.max(1, Math.min(page - 2, totalPages - 4));
    const lastPage = Math.min(totalPages, firstPage + 4);
    if (firstPage > 1) btns.push(lgPageBtn(1));
    for (let p = firstPage; p <= lastPage; p++) btns.push(lgPageBtn(p, p === page));
    if (lastPage < totalPages) btns.push(lgPageBtn(totalPages));
    if (page < totalPages) btns.push(lgPageBtn(page + 1, false, 'next'));
    pagination.replaceChildren(...btns);
  }
}

function lgNewsStandings() {
  const standings = state.data?.standings;
  if (!standings?.length || !state.leagueSlug) return null;
  const box = lgTpl('tpl-lg-news-standings');
  box.querySelector('tbody').replaceChildren(...standings.slice(0, 5).map((team, index) => {
    const row = lgTpl('tpl-lg-news-standings-row');
    lgSlot(row, 'rank', team.rank || index + 1);
    lgSetTeamLogo(row.querySelector('img'), team.logo || team.team_logo);
    lgSlot(row, 'team', team.team_name).href = `/doi-bong/${toTeamSlug(team.team_name, team.team_id)}`;
    lgSlot(row, 'played', team.calculated?.played ?? team.all?.matchs_played ?? 0);
    lgSlot(row, 'win', team.calculated?.win ?? team.all?.win ?? '–');
    lgSlot(row, 'draw', team.calculated?.draw ?? team.all?.draw ?? '–');
    lgSlot(row, 'lose', team.calculated?.lose ?? team.all?.lose ?? '–');
    lgSlot(row, 'pts', team.calculated?.points ?? team.points ?? 0);
    return row;
  }));
  box.querySelector('[data-slot="more"]').setAttribute('href', `/giai-dau/${state.leagueSlug}/bang-xep-hang`);
  return box;
}

// Clean News Card Html: NO eye icon, NO '7.382 Educate'
function renderNewsCardHtml(item) {
  const el = lgTpl('tpl-lg-news-item');
  el.querySelectorAll('a').forEach(a => a.setAttribute('href', getArticleUrl(item.link)));
  const img = el.querySelector('img'); img.src = item.thumbnail; img.alt = item.title;
  lgSlot(el, 'title', item.title); lgSlot(el, 'lead', item.description); lgSlot(el, 'time', item.timeAgo);
  if (item.source === 'vnexpress-category') el.querySelector('[data-slot="comments"]').remove();
  else lgSlot(el, 'comments', `💬 ${Math.floor(Math.random() * 70 + 5)}`);
  return el;
}

function changeNewsPage(p) {
  state.newsPage = p;
  renderNewsSection();
  const el = document.getElementById(p === 1 ? 'league-hero-article-container' : 'league-news-list-container');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// 4. Render Widget "Dự đoán tỷ số" (chi-tiet-giai.jpg)
function renderPredictionWidget(matches) {
  const container = document.getElementById('prediction-matches-list');
  if (!container) return;

  if (!matches || matches.length === 0) {
    container.replaceChildren(lgMsg('lg-predict-empty', 'Chưa có trận dự đoán hôm nay.'));
    return;
  }

  container.replaceChildren(...matches.map(m => {
    const h = m.home_team, a = m.away_team;
    const el = lgTpl('tpl-lg-predict');
    const args = node => { node.setAttribute('data-arg', m.fixture_id); node.setAttribute('data-arg2', h.team_name); node.setAttribute('data-arg3', a.team_name); };
    args(el); args(el.querySelector('.vne-btn-predict'));
    lgSlot(el, 'kickoff', formatPredictionDate(m.event_date));
    const [hl, al] = el.querySelectorAll('img');
    lgSetTeamLogo(hl, h.logo);
    lgSetTeamLogo(al, a.logo);
    const [hn, an] = el.querySelectorAll('.vne-prediction-team-name');
    lgTeamLink(hn, h.team_name, h.team_id, false); lgTeamLink(an, a.team_name, a.team_id, false);
    return el;
  }));
}

// 6. Render Sidebar Mini Top Scorers (Top 5)
function renderMiniTopScorers(scorers, tbodyId = 'detail-scorers-tbody', moreId = 'lg-topscorers-more') {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  const more = document.getElementById(moreId);
  if (more) {
    const leaguePath = window.location.pathname.replace(/\/(lich-thi-dau|ket-qua|bang-xep-hang)\/?$/, '').replace(/\/$/, '');
    more.setAttribute('href', `${leaguePath}/bang-xep-hang#lg-full-scorers`);
  }
  if (!scorers || scorers.length === 0) {
    tbody.replaceChildren(lgEmptyRow('lg-table-empty-row', 3, 'Đang cập nhật danh sách ghi bàn.'));
    if (more) more.hidden = true;
    return;
  }
  if (more) more.hidden = false;
  tbody.replaceChildren(...scorers.slice(0, 5).map((player, idx) => {
    const row = lgTpl('tpl-lg-mini-scorer-row');
    lgSlot(row, 'rank', idx + 1);
    lgSlot(row, 'name', player.player_name || player.name || 'Cầu thủ');
    const photo = row.querySelector('[data-slot="photo"]');
    const playerId = Number(player.player_id);
    if (Number.isSafeInteger(playerId) && playerId > 0) {
      photo.src = `https://media.api-sports.io/football/players/${playerId}.png`;
      photo.hidden = false;
    }
    const teamName = player.team_name || player.team?.name || '';
    const link = lgSlot(row, 'team', teamName);
    link.href = `/doi-bong/${toTeamSlug(teamName, player.team_id || player.team?.id)}`;
    const rawGoals = player.goals?.total ?? player.goals;
    const goals = typeof rawGoals === 'string' && /^\d+$/.test(rawGoals.trim()) ? Number(rawGoals) : rawGoals;
    lgSlot(row, 'goals', Number.isSafeInteger(goals) && goals >= 0 ? goals : 'Đang cập nhật');
    return row;
  }));
}

// =========================================================================
// SUB-PAGE 2: LỊCH THI ĐẤU (TỪ HÔM NAY ĐI VỀ CÁC NGÀY TIẾP THEO TRONG TƯƠNG LAI)
// ĐỒNG BỘ CẤU TRÚC, LAYOUT, GIAO DIỆN VỚI TRANG KẾT QUẢ, CĂN ĐỀU CỘT VS
// =========================================================================

state.fixturesViewMode = 'date'; // 'date' | 'round' (Mặc định: 'date')
state.selectedFixturesDate = null;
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
    const logo = s.logo || s.team_logo || s.team?.logo;
    if (name) teamsMap.set(name, { id: s.team_id || name, name, logo });
  });

  const allMatches = [...(state.data?.pastMatches || []), ...(state.data?.upcomingMatches || [])];
  allMatches.forEach(m => {
    if (m.home_team?.team_name && !teamsMap.has(m.home_team.team_name)) {
      teamsMap.set(m.home_team.team_name, {
        id: m.home_team.team_id || m.home_team.team_name,
        name: m.home_team.team_name,
        logo: m.home_team.logo
      });
    }
    if (m.away_team?.team_name && !teamsMap.has(m.away_team.team_name)) {
      teamsMap.set(m.away_team.team_name, {
        id: m.away_team.team_id || m.away_team.team_name,
        name: m.away_team.team_name,
        logo: m.away_team.logo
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
  if (target === 'fixtures') closeFixturesFilter();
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
    grid.replaceChildren(lgMsg('lg-modal-empty', 'Không tìm thấy đội bóng phù hợp.'));
    return;
  }

  grid.replaceChildren(...filtered.map(t => {
    const isSelected = modalTempSelectedTeams.has(t.name);
    const el = lgTpl('tpl-lg-modal-team');
    if (isSelected) { el.classList.add('selected'); el.querySelector('.vne-team-checkbox').append(lgTpl('tpl-lg-check')); }
    el.setAttribute('data-arg', t.name);
    lgSetTeamLogo(el.querySelector('img'), t.logo);
    lgSlot(el, 'name', t.name).title = t.name;
    return el;
  }));
}

function confirmTeamFilterSelection() {
  const selectedArr = Array.from(modalTempSelectedTeams);
  if (teamModalTarget === 'fixtures') {
    state.fixturesSelectedTeams = selectedArr;
    updateActiveTeamsBanner('fixtures');
    if (state.fixturesViewMode === 'date') resetLeagueDays('fixtures');
    else { renderFixturesRoundsMenu(); renderFixturesMatchesByRound(); }
  } else {
    state.resultsSelectedTeams = selectedArr;
    updateActiveTeamsBanner('results');
    if (state.resultsViewMode === 'date') resetLeagueDays('results');
    else { renderHubRoundsMenu(); renderHubMatchesByRound(); }
  }
  closeTeamFilterModal();
}

function removeSelectedTeam(target, teamName) {
  if (target === 'fixtures') {
    state.fixturesSelectedTeams = state.fixturesSelectedTeams.filter(t => t !== teamName);
    updateActiveTeamsBanner('fixtures');
    if (state.fixturesViewMode === 'date') resetLeagueDays('fixtures');
    else { renderFixturesRoundsMenu(); renderFixturesMatchesByRound(); }
  } else {
    state.resultsSelectedTeams = state.resultsSelectedTeams.filter(t => t !== teamName);
    updateActiveTeamsBanner('results');
    if (state.resultsViewMode === 'date') resetLeagueDays('results');
    else { renderHubRoundsMenu(); renderHubMatchesByRound(); }
  }
}

function clearAllSelectedTeams(target) {
  if (target === 'fixtures') {
    state.fixturesSelectedTeams = [];
    updateActiveTeamsBanner('fixtures');
    if (state.fixturesViewMode === 'date') resetLeagueDays('fixtures');
    else { renderFixturesRoundsMenu(); renderFixturesMatchesByRound(); }
  } else {
    state.resultsSelectedTeams = [];
    updateActiveTeamsBanner('results');
    if (state.resultsViewMode === 'date') resetLeagueDays('results');
    else { renderHubRoundsMenu(); renderHubMatchesByRound(); }
  }
}

function updateActiveTeamsBanner(target) {
  lgSyncViewToggle(target);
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
        const tag = lgTpl('tpl-lg-team-tag');
        const img = tag.querySelector('img');
        lgSetTeamLogo(img, teamObj?.logo);
        lgSlot(tag, 'name', teamName);
        const rm = tag;
        rm.setAttribute('data-arg', target); rm.setAttribute('data-arg2', teamName); rm.setAttribute('aria-label', `Bỏ chọn ${teamName}`);
        return tag;
      });

      banner.hidden = false;
      const frag = lgFrag('tpl-lg-banner');
      lgSlot(frag, 'label', `Đang xem ${selected.length} đội:`);
      const clearBtn = frag.querySelector('[data-action="clearAllSelectedTeams"]');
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
function getLeagueFutureMatches() {
  const now = new Date();
  const d = new Date(now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const todayYmd = `${y}-${m}-${day}`;

  const upcoming = state.data?.upcomingMatches || [];
  return upcoming.filter(m => {
    if (!m.event_date) return false;
    const matchYmd = m.event_date.split('T')[0];
    return matchYmd >= todayYmd;
  });
}

// Gom nhóm và sắp xếp vòng đấu TĂNG DẦN (vòng sắp diễn ra sớm nhất lên đầu)
function getFixturesRounds(matches) {
  const grouped = {};
  (matches || []).forEach(m => {
    const r = m.round;
    if (!r || !r.trim()) return;
    if (!grouped[r]) grouped[r] = [];
    grouped[r].push(m);
  });

  const keys = Object.keys(grouped);
  Object.values(grouped).forEach(rows => rows.sort((first, second) => leagueMatchTimestamp(first) - leagueMatchTimestamp(second)));
  keys.sort((first, second) => leagueMatchTimestamp(grouped[first][0]) - leagueMatchTimestamp(grouped[second][0]));

  return { grouped, keys };
}

// Chuyển đổi chế độ xem 'Xem theo ngày' hoặc 'Xem theo vòng' cho Lịch thi đấu
function closeFixturesFilter() {
  const panel = document.getElementById('fixtures-filter-panel');
  const toggle = document.getElementById('fixtures-filter-toggle');
  if (panel) panel.hidden = true;
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}

function toggleFixturesFilter() {
  const panel = document.getElementById('fixtures-filter-panel');
  const toggle = document.getElementById('fixtures-filter-toggle');
  if (!panel || !toggle) return;
  panel.hidden = !panel.hidden;
  toggle.setAttribute('aria-expanded', String(!panel.hidden));
  if (!panel.hidden) panel.querySelector('button')?.focus();
}

document.addEventListener('click', event => {
  if (!event.target.closest('.lg-fixtures-filter')) closeFixturesFilter();
});

document.addEventListener('keydown', event => {
  const panel = document.getElementById('fixtures-filter-panel');
  if (event.key !== 'Escape' || !panel || panel.hidden) return;
  closeFixturesFilter();
  document.getElementById('fixtures-filter-toggle')?.focus();
});

function switchFixturesViewMode(mode) {
  closeFixturesFilter();
  const previousMode = state.fixturesViewMode;
  state.fixturesViewMode = mode;

  const btnDate = document.getElementById('btn-fixtures-mode-date');
  const btnRound = document.getElementById('btn-fixtures-mode-round');
  const labelText = document.getElementById('fixtures-nav-label-text');

  if (btnDate && btnRound) {
    if (mode === 'date') {
      btnDate.classList.add('active');
      btnDate.setAttribute('aria-pressed', 'true');
      btnRound.classList.remove('active');
      btnRound.setAttribute('aria-pressed', 'false');
      if (labelText) labelText.innerText = 'Ngày thi đấu:';
    } else {
      btnRound.classList.add('active');
      btnRound.setAttribute('aria-pressed', 'true');
      btnDate.classList.remove('active');
      btnDate.setAttribute('aria-pressed', 'false');
      if (labelText) labelText.innerText = 'Vòng đấu:';
    }
  }

  if (mode === 'date') {
    renderFixturesDateMenu();
    renderFixturesMatchesByDate();
    if (previousMode !== mode) resetLeagueDays('fixtures');
  } else {
    renderFixturesRoundsMenu();
    renderFixturesMatchesByRound();
  }
}


function lgPillEl(label, active, dataKey, dataVal, action) {
  const b = lgTpl('tpl-lg-pill');
  if (active) b.classList.add('active');
  b.setAttribute('aria-pressed', String(active));
  b.setAttribute(dataKey, dataVal); b.setAttribute('data-action', action); b.setAttribute('data-arg', dataVal);
  b.textContent = label;
  return b;
}

// Tin trong tab Lịch thi đấu / Kết quả dùng đúng thẻ tin của trang chủ giải (tpl-lg-news-item)
function lgResultsNewsEl(item) {
  return renderNewsCardHtml(item);
}

function leagueToday() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}

function leagueMatchTimestamp(match) {
  return Number(match.event_timestamp) || Date.parse(match.event_date) / 1000 || 0;
}

// Mặc định chỉ hiện 7 ngày có trận gần nhất; nút "Mở rộng"/"Thu gọn" bật tắt phần còn lại
const LEAGUE_DAY_LIMIT = 7;
const leagueDaysExpanded = { fixtures: false, results: false };

function leagueOffsetDay(day, offset) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function leagueDayData(target, ignoreView = false) {
  const today = leagueToday();
  const results = target === 'results';
  const view = !ignoreView ? (state[`${target}View`] || { type: 'default' }) : { type: 'default' };
  const favoritesOnly = !results && state.fixturesFavoritesOnly;
  const selected = favoritesOnly ? lgFavoriteTeamNames() : results ? state.resultsSelectedTeams : state.fixturesSelectedTeams;
  const finishedStatuses = ['FT', 'AET', 'PEN', 'AWD', 'WO', 'Match Finished'];
  const liveStatuses = ['1H', '2H', 'HT', 'LIVE', 'ET', 'BT', 'P', 'INT'];
  const matches = [...(state.data?.pastMatches || []), ...(state.data?.upcomingMatches || [])];
  const seen = new Set();
  const groups = {};
  matches.forEach(match => {
    const timestamp = Number(match.event_timestamp) || Date.parse(match.event_date) / 1000;
    if (!Number.isFinite(timestamp)) return;
    const originalDay = new Date(timestamp * 1000 + 7 * 3600000).toISOString().slice(0, 10);
    const status = match.status_short || match.status;
    const finished = finishedStatuses.includes(status) || match.status === 'Match Finished';
    const live = liveStatuses.includes(status);
    const day = live && originalDay <= today ? today : originalDay;
    if (favoritesOnly && !selected.length || selected.length && !matchMatchesSelectedTeams(match, selected)) return;
    if (results && (day > today || !(finished || day === today && live))) return;
    if (!results && day < today && !finished) return;
    if (view.type === 'round' && match.round !== view.round) return;
    const key = String(match.fixture_id ?? `${match.event_date}|${match.home_team?.team_id}|${match.away_team?.team_id}`);
    if (seen.has(key)) return;
    seen.add(key);
    (groups[day] ||= []).push(match);
  });
  const expanded = leagueDaysExpanded[target];
  let dates;
  let hasMore = false;
  if (results) {
    // Chỉ hiện ngày có kết quả: mới nhất trước; mặc định 7 ngày gần nhất
    const resultDays = Object.keys(groups).filter(day => groups[day].length).sort().reverse();
    if (view.type === 'day') dates = [view.day];
    else if (view.type === 'week') dates = resultDays.filter(day => day >= view.week && day <= leagueOffsetDay(view.week, 6));
    else if (view.type === 'round') dates = resultDays;
    else {
      dates = resultDays;
      hasMore = false;
    }
  } else {
    // Chỉ hiện ngày có trận (Hôm nay không có trận thì ẩn); mặc định 7 ngày có trận gần nhất tính từ hôm nay
    const matchDays = Object.keys(groups).filter(day => groups[day].length).sort();
    const nearDays = matchDays.filter(day => day >= today);
    if (view.type === 'day') dates = [view.day];
    else if (view.type === 'week') dates = matchDays.filter(day => day >= view.week && day <= leagueOffsetDay(view.week, 6));
    else if (view.type === 'round') dates = matchDays;
    else {
      dates = nearDays;
      hasMore = false;
    }
  }
  dates.forEach(day => (groups[day] || []).sort((first, second) =>
    (Number(first.event_timestamp) || Date.parse(first.event_date) / 1000) -
    (Number(second.event_timestamp) || Date.parse(second.event_date) / 1000)));
  return { today, dates, groups, hasMore, expanded, view };
}

function renderLeagueDayMenu(target) {
  const menu = document.getElementById(target === 'fixtures' ? 'fixtures-rounds-pills-container' : 'hub-rounds-pills-container');
  if (!menu) return;
  const selectedKey = target === 'fixtures' ? 'selectedFixturesDate' : 'selectedResultsDate';
  const { today, dates } = leagueDayData(target);
  if (!dates.includes(state[selectedKey])) state[selectedKey] = leagueAnchorDay(dates, today);
  const buttons = dates.map(day => {
    const button = lgTpl('tpl-lg-day-button');
    button.setAttribute('data-arg', target);
    button.setAttribute('data-arg2', day);
    button.setAttribute('data-date', day);
    const [year, month, date] = day.split('-').map(Number);
    const weekday = new Date(year, month - 1, date).getDay();
    button.querySelector('[data-slot="weekday"]').textContent = day === today
      ? 'Hôm nay'
      : ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][weekday];
    button.querySelector('[data-slot="date"]').textContent = `${date}/${month}`;
    button.setAttribute('aria-label', `${day === today ? 'Hôm nay' : ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][weekday]}, ${date}/${month}/${year}`);
    button.classList.toggle('is-today', day === today);
    button.classList.toggle('is-weekend', weekday === 0 || weekday === 6);
    if (day === state[selectedKey]) {
      button.classList.add('active');
      button.setAttribute('aria-current', 'date');
    }
    return button;
  });
  menu.replaceChildren(...buttons);
  requestAnimationFrame(() => setLeagueActiveDay(target, state[selectedKey]));
}

function leagueAnchorDay(dates, today) {
  return dates.includes(today) ? today : dates.find(day => day > today) || dates[0] || today;
}

function leagueDayToggleNode(target, expanded) {
  const node = lgTpl('tpl-lg-day-more');
  const button = node.querySelector('vds-button');
  button.setAttribute('data-arg', target);
  button.setAttribute('icon-right', expanded ? 'Chevron__Up__Regular' : 'Chevron__Down__Regular');
  button.setAttribute('aria-expanded', String(expanded));
  button.textContent = expanded ? 'Thu gọn' : 'Mở rộng';
  return node;
}

function toggleLeagueDays(target) {
  if (!(target in leagueDaysExpanded)) return;
  const expanded = !leagueDaysExpanded[target];
  leagueDaysExpanded[target] = expanded;
  const selectedKey = target === 'fixtures' ? 'selectedFixturesDate' : 'selectedResultsDate';
  renderLeagueDayMenu(target);
  renderLeagueDayMatches(target);
  // Thu gọn: quay về đầu danh sách để không bị lạc giữa trang ngắn lại
  if (!expanded) requestAnimationFrame(() => selectLeagueDay(target, state[selectedKey], 'auto'));
}

function setLeagueActiveDay(target, day) {
  const selectedKey = target === 'fixtures' ? 'selectedFixturesDate' : 'selectedResultsDate';
  state[selectedKey] = day;
  const menu = document.getElementById(target === 'fixtures' ? 'fixtures-rounds-pills-container' : 'hub-rounds-pills-container');
  menu?.querySelectorAll('[data-date]').forEach(button => {
    const active = button.dataset.date === day;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'date');
    else button.removeAttribute('aria-current');
  });
  const activeButton = menu?.querySelector('[aria-current="date"]');
  if (activeButton && menu.clientWidth) {
    const menuRect = menu.getBoundingClientRect();
    const buttonRect = activeButton.getBoundingClientRect();
    if (buttonRect.left < menuRect.left) menu.scrollLeft += buttonRect.left - menuRect.left;
    else if (buttonRect.right > menuRect.right) menu.scrollLeft += buttonRect.right - menuRect.right;
  }
}

function selectLeagueDay(target, day, behavior = 'smooth') {
  const container = document.getElementById(target === 'fixtures' ? 'fixtures-matches-container' : 'hub-matches-container');
  const section = container?.querySelector(`[data-league-day="${day}"]`);
  if (!section) return;
  setLeagueActiveDay(target, day);
  const subnav = document.querySelector('.vne-league-banner');
  const controls = document.getElementById(`${target}-controls`);
  const offset = (subnav?.offsetHeight || 0) + (controls?.offsetHeight || 0);
  window.scrollTo({ top: Math.max(0, window.scrollY + section.getBoundingClientRect().top - offset), behavior });
}

// Vào tab / đổi bộ lọc: ngày đầu danh sách thì chỉ đặt active, không cuộn để luôn thấy tiêu đề
function leagueFocusDay(target, day) {
  const container = document.getElementById(target === 'fixtures' ? 'fixtures-matches-container' : 'hub-matches-container');
  const first = container?.querySelector('[data-league-day]');
  if (first && first.dataset.leagueDay === day) setLeagueActiveDay(target, day);
  else selectLeagueDay(target, day, 'auto');
}

function resetLeagueDays(target) {
  const anchor = leagueAnchorDay(leagueDayData(target).dates, leagueToday());
  state[target === 'fixtures' ? 'selectedFixturesDate' : 'selectedResultsDate'] = anchor;
  renderLeagueDayMenu(target);
  renderLeagueDayMatches(target);
  requestAnimationFrame(() => leagueFocusDay(target, anchor));
}

function renderLeagueDayMatches(target) {
  const container = document.getElementById(target === 'fixtures' ? 'fixtures-matches-container' : 'hub-matches-container');
  if (!container) return;
  const { today, dates, groups, hasMore, expanded } = leagueDayData(target);
  if (!dates.length) {
    container.replaceChildren(lgEmptyState(target === 'results' ? 'Chưa có kết quả trận đấu.' : 'Chưa có lịch thi đấu phù hợp.'));
    return;
  }
  const teamId = id => Number(state.data?.teamIdAliases?.[id] || id);
  const favoriteIds = new Set(lgFavTeamIds().map(teamId));
  const matchPriority = match => {
    if (favoriteIds.has(teamId(match.home_team?.team_id)) || favoriteIds.has(teamId(match.away_team?.team_id))) return 0;
    return window.VneFeatured?.isFeaturedMatch(match, teamId, true) ? 1 : 2;
  };
  container.replaceChildren(...dates.map(day => {
    const section = lgTpl('tpl-lg-day-section');
    section.dataset.leagueDay = day;
    const heading = section.querySelector('h3');
    heading.id = `lg-${target}-day-${day}`;
    section.setAttribute('aria-labelledby', heading.id);
    heading.textContent = day === today ? 'Hôm nay' : formatFullVietnameseDate(day);
    const rows = groups[day] || [];
    const content = section.querySelector('[data-slot="matches"]');
    if (rows.length) {
      const buckets = [[], [], []];
      rows.forEach(match => {
        const status = match.status_short || match.status;
        const row = lgMatchRowEl(match, ['FT', 'AET', 'PEN', 'AWD', 'WO', 'Match Finished'].includes(status) || match.status === 'Match Finished', false);
        buckets[matchPriority(match)].push(row);
      });
      const highlights = [
        ['favorite', 'Đội yêu thích', 'Star__Filled__20'],
        ['featured', 'Trận nổi bật', 'Sparkle__Filled__20']
      ].flatMap(([type, title, icon], index) => {
        if (!buckets[index].length) return [];
        const group = lgTpl('tpl-lg-fixture-highlight');
        const groupHeading = group.querySelector('h4');
        group.dataset.kind = type;
        groupHeading.id = `${heading.id}-${type}`;
        groupHeading.textContent = title;
        group.setAttribute('aria-labelledby', groupHeading.id);
        group.querySelector('vds-icon').setAttribute('name', icon);
        group.lastElementChild.replaceChildren(...buckets[index]);
        return [group];
      });
      content.replaceChildren(...highlights, ...buckets[2]);
    } else {
      let message = day === today
        ? target === 'results' ? 'Hôm nay chưa có kết quả trận đấu.' : 'Hôm nay không có trận đấu.'
        : target === 'results' ? 'Không có kết quả trận đấu trong ngày này.' : 'Không có trận đấu trong ngày này.';
      if (target === 'fixtures' && day === today) {
        const next = Object.keys(groups).sort().find(date => date > today && groups[date].length);
        if (next) message += ` Trận tiếp theo diễn ra vào ngày ${next.split('-').reverse().join('/')}.`;
      }
      content.replaceChildren(lgEmptyState(message));
    }
    return section;
  }));
  if (hasMore) container.append(leagueDayToggleNode(target, expanded));
}

let leagueDayScrollPending = false;
window.addEventListener('scroll', () => {
  if (leagueDayScrollPending) return;
  leagueDayScrollPending = true;
  requestAnimationFrame(() => {
    leagueDayScrollPending = false;
    const target = state.activeTab === 'lich-thi-dau' ? 'fixtures' : state.activeTab === 'ket-qua' ? 'results' : null;
    if (!target || state[target === 'fixtures' ? 'fixturesViewMode' : 'resultsViewMode'] !== 'date') return;
    const container = document.getElementById(target === 'fixtures' ? 'fixtures-matches-container' : 'hub-matches-container');
    const sections = [...(container?.querySelectorAll('[data-league-day]') || [])];
    if (!sections.length || container.getBoundingClientRect().bottom <= 0) return;
    const menu = document.getElementById(target === 'fixtures' ? 'fixtures-filter-nav-label' : 'hub-filter-nav-label');
    const threshold = menu?.parentElement.getBoundingClientRect().bottom || 0;
    let active = sections[0];
    sections.forEach(section => { if (section.getBoundingClientRect().top <= threshold + 1) active = section; });
    setLeagueActiveDay(target, active.dataset.leagueDay);
  });
}, { passive: true });

// =========================================================================
// TUỲ CHỌN XEM (Ngày | Tuần | Vòng) — dùng lại giao diện/luồng của trang Lịch thi đấu
// =========================================================================
state.resultsView = { type: 'default' };
state.fixturesView = { type: 'default' }; // 'default' | 'day' {day} | 'week' {week: thứ Hai} | 'round' {round}
const lgView = { open: false, target: 'fixtures', tab: 'day', month: '', weekGrid: false, teamQuery: '', draft: null };
const lgViewState = () => state[`${lgView.target}View`] || { type: 'default' };

function lgNode(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (value === null || value === undefined || value === false) return;
    if (key === 'class') el.className = value;
    else el.setAttribute(key, value === true ? '' : value);
  });
  children.forEach(child => { if (child !== null && child !== undefined && child !== false) el.append(child.nodeType ? child : document.createTextNode(child)); });
  return el;
}

function lgMondayOf(day) {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return leagueOffsetDay(day, -((weekday + 6) % 7));
}

function lgShortDate(day) {
  const [, month, date] = day.split('-').map(Number);
  return `${date}/${month}`;
}

function lgWeekdayName(day) {
  const [year, month, date] = day.split('-').map(Number);
  return ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][new Date(year, month - 1, date).getDay()];
}

function lgViewRow(action, arg, main, sub, meta, selected, empty) {
  return lgNode('button', {
    type: 'button',
    class: `cal-list-row${selected ? ' selected' : ''}${empty ? ' is-empty' : ''}`,
    'aria-pressed': String(Boolean(selected)),
    'data-action': action,
    'data-arg': arg
  }, lgNode('span', { class: 'cal-list-main' }, lgNode('strong', {}, main), lgNode('span', {}, sub)), lgNode('span', { class: 'cal-list-meta' }, meta));
}

function lgViewListBody(tab) {
  const results = lgView.target === 'results';
  const { today, groups } = leagueDayData(lgView.target, true);
  const view = lgViewState();
  const days = Object.keys(groups).filter(day => groups[day].length).sort();
  const count = day => (groups[day] || []).length;
  if (tab === 'week') {
    const thisWeek = lgMondayOf(today);
    const rows = [];
    const weekList = [];
    if (results) for (let monday = lgMondayOf(days.at(-1) || today); monday >= lgMondayOf(days[0] || today) && weekList.length < 80; monday = leagueOffsetDay(monday, -7)) weekList.push(monday);
    else for (let monday = thisWeek; monday <= lgMondayOf(days.at(-1) || today) && weekList.length < 80; monday = leagueOffsetDay(monday, 7)) weekList.push(monday);
    for (const monday of weekList) {
      const sunday = leagueOffsetDay(monday, 6);
      const total = days.filter(day => day >= monday && day <= sunday).reduce((sum, day) => sum + count(day), 0);
      const offset = Math.round((Date.parse(monday) - Date.parse(thisWeek)) / 604800000);
      const label = offset === 0 ? 'Tuần này' : offset === 1 ? 'Tuần sau' : offset === 2 ? 'Tuần kế tiếp' : offset > 2 ? `${offset} tuần nữa`
        : offset === -1 ? 'Tuần trước' : `${-offset} tuần trước`;
      rows.push(lgViewRow('pickFixturesViewWeek', monday, label, `${lgShortDate(monday)} – ${lgShortDate(sunday)}`,
        total ? `${total} trận` : 'Không có trận', view.type === 'week' && view.week === monday, !total));
    }
    return [lgNode('div', { class: 'cal-list', role: 'list' }, ...rows),
      lgNode('div', { class: 'cal-foot' }, lgNode('button', { type: 'button', class: 'cal-link', 'data-action': 'setFixturesViewWeekGrid', 'data-arg': 'true' }, 'Chọn tuần khác trong lịch'))];
  }
  const rounds = {};
  days.forEach(day => groups[day].forEach(match => {
    if (!match.round || !String(match.round).trim()) return;
    const item = rounds[match.round] ||= { key: match.round, from: day, to: day, first: leagueMatchTimestamp(match) };
    if (day < item.from) item.from = day;
    if (day > item.to) item.to = day;
    item.first = Math.min(item.first, leagueMatchTimestamp(match));
  }));
  const list = Object.values(rounds).filter(item => results || item.to >= today).sort((a, b) => results ? b.first - a.first : a.first - b.first);
  if (!list.length) return [lgNode('div', { class: 'cal-hint' }, 'Giải này chưa có thông tin vòng đấu.')];
  const badge = { live: 'Đang diễn ra', next: 'Sắp tới', done: 'Đã kết thúc' };
  return [lgNode('div', { class: 'cal-list cal-round-list', role: 'list' }, ...list.map(item => {
    const status = results && item.to < today ? 'done' : item.from <= today ? 'live' : 'next';
    const selected = view.type === 'round' && view.round === item.key;
    return lgNode('button', {
      type: 'button', class: `cal-list-row${selected ? ' selected' : ''}`, 'aria-pressed': String(selected),
      'data-action': 'pickFixturesViewRound', 'data-arg': item.key
    }, lgNode('span', { class: 'cal-list-main' }, lgNode('strong', {}, formatRoundName(item.key)),
      lgNode('span', {}, item.from === item.to ? lgShortDate(item.from) : `${lgShortDate(item.from)} – ${lgShortDate(item.to)}`)),
    lgNode('span', { class: `cal-badge ${status}` }, badge[status]));
  }))];
}

function lgShiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + delta, 1)).toISOString().slice(0, 7);
}

// Lưới tháng cho tab Ngày (chọn một ngày) và tab Tuần (chọn tuần chứa ngày đó), giống trang Lịch thi đấu
function lgViewGridBody(tab) {
  const results = lgView.target === 'results';
  const { today, groups } = leagueDayData(lgView.target, true);
  const view = lgViewState();
  const days = new Set(Object.keys(groups).filter(day => groups[day].length && (results ? day <= today : day >= today)));
  const sorted = [...days].sort();
  const isWeek = tab === 'week';
  const [year, month] = lgView.month.split('-').map(Number);
  const first = `${lgView.month}-01`;
  const lastDay = leagueOffsetDay(`${lgShiftMonth(lgView.month, 1)}-01`, -1);
  const minMonth = results ? (sorted[0] || today).slice(0, 7) : today.slice(0, 7);
  const maxMonth = results ? (sorted.at(-1) || today).slice(0, 7) : [lgShiftMonth(minMonth, 12), (sorted.at(-1) || minMonth).slice(0, 7)].sort().at(-1);
  const selectedRange = view.type === 'week' ? [view.week, leagueOffsetDay(view.week, 6)] : null;

  const weeks = [];
  for (let monday = lgMondayOf(first); monday <= lastDay; monday = leagueOffsetDay(monday, 7)) {
    const weekDays = Array.from({ length: 7 }, (_, index) => leagueOffsetDay(monday, index));
    const weekHas = weekDays.some(day => days.has(day));
    const cells = weekDays.map(day => {
      const has = days.has(day);
      const disabled = isWeek ? !weekHas : !has;
      const selected = !isWeek && view.type === 'day' && view.day === day;
      const inRange = isWeek && selectedRange && day >= selectedRange[0] && day <= selectedRange[1];
      const cls = ['cal-day', day.slice(0, 7) === lgView.month ? '' : 'out', day === today ? 'today' : '', has ? 'has-match' : 'no-match',
        selected ? 'selected' : '', inRange ? 'in-range' : '', disabled ? 'is-disabled' : ''].filter(Boolean).join(' ');
      return lgNode('button', {
        type: 'button', class: cls, 'data-date': day, disabled,
        'aria-label': `${lgWeekdayName(day)}, ${lgShortDate(day)}${has ? ', có trận' : ', không có trận'}`,
        'aria-pressed': selected ? 'true' : null,
        'data-action': isWeek ? 'pickFixturesViewWeek' : 'pickFixturesViewDay',
        'data-arg': isWeek ? monday : day
      }, lgNode('span', {}, String(Number(day.slice(8)))));
    });
    weeks.push(lgNode('div', { class: `cal-row${isWeek ? ' week-pick' : ''}` }, ...cells));
  }

  const link = (action, arg, text) => lgNode('button', { type: 'button', class: 'cal-link', 'data-action': action, 'data-arg': arg }, text);
  const nearest = results ? [...sorted].reverse().find(day => day !== today) : sorted.find(day => day !== today);
  const foot = isWeek
    ? [link('setFixturesViewWeekGrid', 'false', '‹ Về danh sách tuần')]
    : [days.has(today) ? link('pickFixturesViewDay', today, 'Hôm nay') : null,
      nearest && !days.has(today) ? link('pickFixturesViewDay', nearest, `Ngày có trận gần nhất · ${lgShortDate(nearest)}`) : null,
      lgNode('span', { class: 'cal-hint cal-empty-hint' }, lgNode('span', { class: 'cal-empty-day-key', 'aria-hidden': 'true' }, '12'), 'Ngày không có trận')];
  return [
    lgNode('div', { class: 'cal-head' },
      lgNode('button', { type: 'button', class: 'cal-nav', 'data-action': 'stepFixturesViewMonth', 'data-arg': '-1', 'aria-label': 'Tháng trước', disabled: lgView.month <= minMonth }, '‹'),
      lgNode('div', { class: 'cal-title', 'aria-live': 'polite' }, `Tháng ${month}/${year}`),
      lgNode('button', { type: 'button', class: 'cal-nav', 'data-action': 'stepFixturesViewMonth', 'data-arg': '1', 'aria-label': 'Tháng sau', disabled: lgView.month >= maxMonth }, '›')),
    lgNode('div', { class: 'cal-dow' }, ...['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((name, index) => lgNode('span', { class: index > 4 ? 'we' : '' }, name))),
    lgNode('div', { class: 'cal-grid' }, ...weeks),
    lgNode('div', { class: `cal-foot${isWeek ? '' : ' cal-day-foot'}` }, ...foot),
    isWeek ? lgNode('div', { class: 'cal-hint' }, 'Chọn một ngày để xem cả tuần chứa ngày đó') : null
  ];
}

function stepFixturesViewMonth(direction) {
  lgView.month = lgShiftMonth(lgView.month, direction);
  renderFixturesView();
}

function setFixturesViewWeekGrid(on) {
  lgView.weekGrid = on;
  renderFixturesView();
}

// ---- Tab "Đội" của bộ lọc: lọc theo đội bóng + đội yêu thích đã lưu (cùng khoá localStorage với trang chủ) ----
function lgReadFavoriteIds(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw.map(Number).filter(Number.isFinite) : [];
  } catch (error) {
    return [];
  }
}

function lgFavTeamIds() {
  return lgReadFavoriteIds('vne_fav_teams');
}

function lgFavoriteTeamNames() {
  const ids = lgFavTeamIds();
  return getLeagueAllTeams().filter(team => ids.includes(Number(team.id))).map(team => team.name);
}

function lgRefreshFavoritesFilter() {
  lgSyncViewToggle('fixtures');
  lgSyncViewToggle('results');
  if (state.activeTab === 'lich-thi-dau' && state.fixturesViewMode === 'date') {
    renderLeagueDayMatches('fixtures');
  } else if (state.activeTab === 'ket-qua' && state.resultsViewMode === 'date') {
    renderLeagueDayMatches('results');
  }
}

const lgSelectedTeams = target => state[`${target}SelectedTeams`] || [];
// Đội đang chọn trong popover (bản nháp) — chỉ áp dụng vào danh sách khi bấm "Áp dụng"
const lgDraftTeams = () => lgView.draft ?? lgSelectedTeams(lgView.target);

function lgSaveFavTeamIds(ids) {
  try { localStorage.setItem('vne_fav_teams', JSON.stringify(ids)); } catch (error) { /* bỏ qua */ }
}

function lgTeamRow(team, selected, fav) {
  const numericId = Number(team.id);
  const canFav = Number.isFinite(numericId) && numericId > 0;
  return lgNode('div', { class: `cal-list-row lg-team-row${selected ? ' selected' : ''}`, 'data-team': team.name },
    lgNode('button', {
      type: 'button', class: 'lg-team-row-btn', 'aria-pressed': String(selected),
      'data-action': 'toggleViewTeam', 'data-arg': team.name
    }, lgNode('span', { class: 'lg-team-row-main' },
      lgNode('img', { src: team.logo, alt: '', width: '24', height: '24', loading: 'lazy', 'data-fallback': 'hide' }),
      lgNode('strong', {}, team.name)),
    lgNode('span', { class: 'lg-team-check', 'aria-hidden': 'true' }, selected ? '✓' : '')),
    canFav ? lgNode('button', {
      type: 'button', class: `lg-team-star${fav ? ' is-fav' : ''}`, 'aria-pressed': String(fav),
      'aria-label': `${fav ? 'Bỏ theo dõi' : 'Theo dõi'} ${team.name}`, title: fav ? 'Bỏ khỏi đội yêu thích' : 'Thêm vào đội yêu thích',
      'data-action': 'toggleViewFavTeam', 'data-arg': String(numericId)
    }, lgNode('vds-icon', { name: fav ? 'Star__Filled__16' : 'Star__Regular__16', size: '16' })) : null);
}

// Toast nhanh khi thêm/bỏ đội yêu thích (cùng kiểu thông báo với trang chủ)
let lgFavToastTimer = 0;
function lgShowFavToast(message, context) {
  const toast = document.getElementById('lg-fav-toast');
  if (!toast) return;
  toast.replaceChildren(lgNode('vds-alert-toast', { context, dismissible: true }, message));
  toast.hidden = false;
  clearTimeout(lgFavToastTimer);
  lgFavToastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}

const LG_FAVORITE_LEAGUES_KEY = 'vne_fav_leagues';

function syncLeaguePageFavorite() {
  const button = document.getElementById('lg-favorite-league');
  const id = Number(state.data?.league?.id);
  const following = lgReadFavoriteIds(LG_FAVORITE_LEAGUES_KEY).includes(id);
  button.toggleAttribute('disabled', !Number.isInteger(id) || id <= 0);
  button.setAttribute('aria-pressed', String(following));
  lgSlot(button, 'favorite-label', following ? 'Bỏ theo dõi' : 'Theo dõi');
}

function toggleLeaguePageFavorite() {
  const league = state.data?.league;
  const id = Number(league?.id);
  if (!Number.isInteger(id) || id <= 0) return;
  const favorites = lgReadFavoriteIds(LG_FAVORITE_LEAGUES_KEY);
  const removing = favorites.includes(id);
  if (!removing && !window.vneAuth?.loggedIn) {
    window.vneAuth?.requireLogin(() => {
      if (Number(state.data?.league?.id) === id && !lgReadFavoriteIds(LG_FAVORITE_LEAGUES_KEY).includes(id)) {
        toggleLeaguePageFavorite();
      }
    }, 'favoriteLeague');
    return;
  }
  const next = removing ? favorites.filter(favorite => favorite !== id) : [...favorites, id];
  try {
    localStorage.setItem(LG_FAVORITE_LEAGUES_KEY, JSON.stringify(next));
  } catch {
    lgShowFavToast('Chưa lưu được thay đổi. Vui lòng thử lại.', 'negative');
    return;
  }
  syncLeaguePageFavorite();
  const name = league.name || league.vnName;
  lgShowFavToast(`Đã ${removing ? 'bỏ theo dõi' : 'theo dõi'} ${name}`, removing ? 'negative' : 'positive');
}

// Đổi đội yêu thích ngay trong bộ lọc: ghi cùng khoá localStorage với trang chủ nên hai nơi luôn đồng bộ
function toggleViewFavTeam(teamId) {
  const id = Number(teamId);
  if (!Number.isFinite(id)) return;
  const current = lgFavTeamIds();
  const removing = current.includes(id);
  if (!removing && !window.vneAuth?.loggedIn) {
    window.vneAuth?.requireLogin(() => {
      if (!lgFavTeamIds().includes(id)) toggleViewFavTeam(id);
    }, 'favoriteTeam');
    return;
  }
  const next = removing ? current.filter(item => item !== id) : [...current, id];
  lgSaveFavTeamIds(next);
  const teamName = getLeagueAllTeams().find(team => Number(team.id) === id)?.name || 'đội';
  lgShowFavToast(`Đã ${removing ? 'bỏ theo dõi' : 'theo dõi'} ${teamName}`, removing ? 'negative' : 'positive');
  lgRefreshFavoritesFilter();
  lgRefreshTeamList();
}

function lgRefreshTeamList() {
  const list = document.getElementById('lg-team-list');
  if (!list) return;
  const top = list.scrollTop;
  list.replaceChildren(...lgTeamListNodes());
  list.scrollTop = top;
  lgSyncTeamUi();
}

// Trang chủ (hoặc tab khác) đổi đội yêu thích: cập nhật lại danh sách đang mở
window.addEventListener('storage', event => {
  if (event.key === LG_FAVORITE_LEAGUES_KEY || event.key === null) syncLeaguePageFavorite();
  if (event.key === 'vne_fav_teams' || event.key === null) {
    lgRefreshFavoritesFilter();
    lgRefreshTeamList();
  }
});

function lgTeamListNodes() {
  const query = lgView.teamQuery.trim().toLowerCase();
  const selected = new Set(lgDraftTeams());
  const favIds = lgFavTeamIds();
  const all = getLeagueAllTeams().filter(team => !query || team.name.toLowerCase().includes(query));
  const favs = all.filter(team => favIds.includes(Number(team.id)));
  const others = all.filter(team => !favIds.includes(Number(team.id)));
  const nodes = [];
  if (favs.length) {
    nodes.push(lgNode('div', { class: 'lg-team-group' },
      lgNode('span', {}, 'Đội yêu thích'),
      lgNode('button', { type: 'button', class: 'cal-link', 'data-action': 'toggleViewFavTeams' },
        favs.every(team => selected.has(team.name)) ? 'Bỏ chọn' : 'Chọn tất cả')));
    nodes.push(...favs.map(team => lgTeamRow(team, selected.has(team.name), true)));
  } else if (!query) {
    nodes.push(lgNode('div', { class: 'cal-hint lg-team-note' }, 'Bạn chưa theo dõi đội nào trong giải này. Bấm ngôi sao cạnh đội để lưu.'));
  }
  if (others.length) {
    if (favs.length) nodes.push(lgNode('div', { class: 'lg-team-group' }, lgNode('span', {}, 'Tất cả đội')));
    nodes.push(...others.map(team => lgTeamRow(team, selected.has(team.name), false)));
  }
  if (!all.length) nodes.push(lgNode('div', { class: 'cal-hint' }, 'Không tìm thấy đội bóng phù hợp.'));
  return nodes;
}

function lgViewTeamBody() {
  return [
    lgNode('input', {
      type: 'search', class: 'lg-team-search', placeholder: 'Tìm đội bóng', 'aria-label': 'Tìm đội bóng',
      value: lgView.teamQuery, autocomplete: 'off', 'data-input-action': 'searchViewTeams', 'data-input-arg': '@value'
    }),
    lgNode('div', { class: 'cal-list lg-team-list', id: 'lg-team-list' }, ...lgTeamListNodes()),
    lgNode('div', { class: 'cal-foot lg-team-foot' },
      lgNode('span', { class: 'cal-hint', id: 'lg-team-count' }, ''),
      lgNode('button', { type: 'button', class: 'cal-link', id: 'lg-team-clear', 'data-action': 'clearViewTeams' }, 'Bỏ chọn tất cả'))
  ];
}

// Cập nhật tại chỗ (giữ nguyên vị trí cuộn và ô tìm kiếm) sau khi đổi lựa chọn đội
function lgSyncTeamUi() {
  const selected = new Set(lgDraftTeams());
  document.querySelectorAll(`#${lgView.target}-view-popover .lg-team-row`).forEach(row => {
    const on = selected.has(row.dataset.team);
    row.classList.toggle('selected', on);
    row.querySelector('.lg-team-row-btn').setAttribute('aria-pressed', String(on));
    row.querySelector('.lg-team-check').textContent = on ? '✓' : '';
  });
  const count = document.getElementById('lg-team-count');
  if (count) count.textContent = selected.size ? `Đã chọn ${selected.size} đội` : 'Chưa chọn đội nào';
  const clear = document.getElementById('lg-team-clear');
  if (clear) clear.disabled = !selected.size;
  const favToggle = document.querySelector(`#${lgView.target}-view-popover .lg-team-group .cal-link`);
  if (favToggle) {
    const favNames = getLeagueAllTeams().filter(team => lgFavTeamIds().includes(Number(team.id))).map(team => team.name);
    favToggle.textContent = favNames.length && favNames.every(name => selected.has(name)) ? 'Bỏ chọn' : 'Chọn tất cả';
  }
  const tabLabel = document.querySelector(`#${lgView.target}-view-popover [data-arg="team"]`);
  if (tabLabel) tabLabel.textContent = selected.size ? `Đội · ${selected.size}` : 'Đội';
  const reset = document.querySelector(`#${lgView.target}-view-popover .cal-reset`);
  if (reset) reset.disabled = lgViewState().type === 'default' && !selected.size && !lgSelectedTeams(lgView.target).length;
}

function lgApplyTeams(names) {
  const target = lgView.target;
  if (target === 'fixtures') state.fixturesFavoritesOnly = false;
  state[`${target}SelectedTeams`] = names;
  updateActiveTeamsBanner(target);
  resetLeagueDays(target);
  lgSyncTeamUi();
}

function lgSetDraftTeams(names) {
  lgView.draft = names;
  lgSyncTeamUi();
}

function toggleViewTeam(name) {
  const current = lgDraftTeams();
  lgSetDraftTeams(current.includes(name) ? current.filter(item => item !== name) : [...current, name]);
}

function toggleViewFavTeams() {
  const favIds = lgFavTeamIds();
  const favNames = getLeagueAllTeams().filter(team => favIds.includes(Number(team.id))).map(team => team.name);
  const current = lgDraftTeams();
  const all = favNames.every(name => current.includes(name));
  lgSetDraftTeams(all ? current.filter(name => !favNames.includes(name)) : [...new Set([...current, ...favNames])]);
}

function clearViewTeams() { lgSetDraftTeams([]); }

// "Áp dụng": lọc theo các đội đã chọn rồi đóng popover
function applyViewTeams() {
  lgApplyTeams([...lgDraftTeams()]);
  closeFixturesView(true);
}

function searchViewTeams(value) {
  lgView.teamQuery = String(value ?? '');
  document.getElementById('lg-team-list')?.replaceChildren(...lgTeamListNodes());
}

function lgSyncViewToggle(target) {
  const active = (state[`${target}View`]?.type || 'default') !== 'default' || lgSelectedTeams(target).length > 0;
  document.getElementById(`${target}-view-toggle`)?.classList.toggle('is-active', active);
  const star = document.getElementById(`${target}-favorites-star`);
  if (star) {
    const favorites = lgFavoriteTeamNames();
    const selected = lgFavoritesActive(target, favorites);
    const label = favorites.length ? 'Chỉ hiện trận của đội yêu thích' : 'Chọn đội bóng trong giải';
    star.setAttribute('aria-label', label);
    star.title = label;
    star.setAttribute('aria-pressed', String(selected));
    star.classList.toggle('is-active', selected);
  }
}

function renderFixturesView() {
  const pop = document.getElementById(`${lgView.target}-view-popover`);
  if (!pop) return;
  const teamCount = lgDraftTeams().length;
  const tabs = [['day', 'Ngày'], ['week', 'Tuần'], ['round', 'Vòng'], ['team', teamCount ? `Đội · ${teamCount}` : 'Đội']];
  const head = lgNode('div', { class: 'cal-sheet-head' },
    lgNode('h3', { class: 'cal-sheet-title' }, 'Bộ lọc'),
    lgNode('button', { type: 'button', class: 'cal-sheet-close', 'data-action': 'closeFixturesView', 'aria-label': 'Đóng' }, '×'));
  const seg = lgNode('div', { class: 'cal-seg', role: 'tablist', 'aria-label': 'Xem theo' }, ...tabs.map(([key, label]) =>
    lgNode('button', {
      type: 'button', role: 'tab', class: `cal-seg-btn${lgView.tab === key ? ' active' : ''}`,
      'aria-selected': String(lgView.tab === key), 'data-action': 'setFixturesViewTab', 'data-arg': key
    }, label)));
  const isDefault = lgViewState().type === 'default' && !teamCount && !lgSelectedTeams(lgView.target).length;
  const reset = lgNode('div', { class: 'cal-reset-row' },
    lgNode('button', { type: 'button', class: 'cal-reset', 'data-action': 'resetFixturesView', disabled: isDefault }, 'Đặt lại'),
    lgView.tab === 'team' ? lgNode('vds-button', { variant: 'accent', size: 'sm', class: 'lg-view-apply', 'data-action': 'applyViewTeams' }, 'Áp dụng') : null);
  const body = lgView.tab === 'team' ? lgViewTeamBody()
    : lgView.tab === 'day' || lgView.tab === 'week' && lgView.weekGrid ? lgViewGridBody(lgView.tab) : lgViewListBody(lgView.tab);
  pop.replaceChildren(head, seg, ...body.filter(Boolean), reset);
  if (lgView.tab === 'team') lgSyncTeamUi();
}

function openFixturesView(target = 'fixtures', opener = null, initialTab = null) {
  if (lgView.open) closeFixturesView();
  lgView.target = target === 'results' ? 'results' : 'fixtures';
  const pop = document.getElementById(`${lgView.target}-view-popover`);
  const toggle = opener || document.getElementById(`${lgView.target}-view-toggle`);
  if (!pop || !toggle) return;
  lgView.opener = toggle;
  closeFixturesFilter();
  const current = lgViewState();
  const type = current.type;
  lgView.tab = initialTab || (type === 'week' || type === 'round' ? type : 'day');
  lgView.weekGrid = false;
  lgView.teamQuery = '';
  lgView.draft = [...lgSelectedTeams(lgView.target)];
  const { today, groups } = leagueDayData(lgView.target, true);
  const matchDays = Object.keys(groups).filter(day => groups[day].length).sort();
  const anchor = type === 'day' ? current.day : type === 'week' ? current.week
    : (lgView.target === 'results' ? matchDays.filter(day => day <= today).at(-1) : matchDays.find(day => day >= today)) || today;
  lgView.month = anchor.slice(0, 7);
  lgView.open = true;
  renderFixturesView();
  pop.hidden = false;
  toggle.setAttribute('aria-expanded', 'true');
}

function closeFixturesView(returnFocus = false) {
  const pop = document.getElementById(`${lgView.target}-view-popover`);
  const toggle = lgView.opener || document.getElementById(`${lgView.target}-view-toggle`);
  lgView.open = false;
  lgView.draft = null;
  if (pop) pop.hidden = true;
  if (toggle) {
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus === true) toggle.focus();
  }
}

function toggleFixturesView(target = 'fixtures') {
  if (lgView.open && lgView.target === target) closeFixturesView(); else openFixturesView(target);
}

function toggleResultsView() { toggleFixturesView('results'); }

// Ngôi sao bật = các đội đang chọn đúng bằng danh sách đội yêu thích của giải này
function lgFavoritesActive(target, fav) {
  const sel = lgSelectedTeams(target);
  return fav.length > 0 && sel.length === fav.length && fav.every(name => sel.includes(name));
}

function openLeagueFavorites(target = 'fixtures') {
  const favorites = lgFavoriteTeamNames();
  if (!favorites.length) {
    const star = document.getElementById(`${target}-favorites-star`);
    if (lgView.open && lgView.opener === star) closeFixturesView(true);
    else openFixturesView(target, star, 'team');
    return;
  }
  closeFixturesView();
  if (target === 'fixtures') state.fixturesFavoritesOnly = false;
  state[`${target}SelectedTeams`] = lgFavoritesActive(target, favorites) ? [] : favorites;
  updateActiveTeamsBanner(target);
  resetLeagueDays(target);
}

function manageFixturesFavorites() {
  openFixturesView('fixtures', null, 'team');
}

function setFixturesViewTab(tab) {
  lgView.tab = tab;
  lgView.weekGrid = false;
  renderFixturesView();
}

function applyFixturesView(view) {
  const target = lgView.target;
  const selectedKey = target === 'fixtures' ? 'selectedFixturesDate' : 'selectedResultsDate';
  state[`${target}View`] = view;
  lgSyncViewToggle(target);
  closeFixturesView();
  state[selectedKey] = null;
  renderLeagueDayMenu(target);
  renderLeagueDayMatches(target);
  const anchor = state[selectedKey];
  requestAnimationFrame(() => anchor && selectLeagueDay(target, anchor, 'auto'));
}

function pickFixturesViewDay(day) { applyFixturesView({ type: 'day', day }); }
function pickFixturesViewWeek(week) { applyFixturesView({ type: 'week', week }); }
function pickFixturesViewRound(round) { applyFixturesView({ type: 'round', round }); }
function resetFixturesView() {
  const target = lgView.target;
  if (target === 'fixtures') state.fixturesFavoritesOnly = false;
  lgView.draft = null;
  state[`${target}SelectedTeams`] = [];
  updateActiveTeamsBanner(target);
  applyFixturesView({ type: 'default' });
}

document.addEventListener('click', event => {
  if (lgView.open && event.target.isConnected && !event.target.closest('.lg-view-wrap, .lg-fav-star, #fixtures-favorites-toggle, #fixtures-favorites-manage')) closeFixturesView();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && lgView.open) closeFixturesView(true);
});

function renderFixturesDateMenu() {
  renderLeagueDayMenu('fixtures');
}

// Render các trận đấu gom nhóm theo ngày (từ hôm nay trở về tương lai)
// ĐÃ BỎ HOÀN TOÀN SỐ TRẬN ĐẤU TẠI HEADER GROUP
function renderFixturesMatchesByDate() {
  renderLeagueDayMatches('fixtures');
}

// Render Menu Vòng đấu sắp tới (Vòng 9, Vòng 10, ...)
function renderFixturesRoundsMenu() {
  const container = document.getElementById('fixtures-rounds-pills-container');
  if (!container) return;

  const futureMatches = getLeagueFutureMatches().filter(match => matchMatchesSelectedTeams(match, state.fixturesSelectedTeams));
  const { keys } = getFixturesRounds(futureMatches);

  if (keys.length === 0) {
    container.replaceChildren(lgMsg('lg-text-muted-sm', 'Đang cập nhật vòng đấu...', 'span'));
    return;
  }

  // Mặc định active vào vòng đấu sắp tới sớm nhất (keys[0])
  if (!state.selectedFixturesRound || !keys.includes(state.selectedFixturesRound)) {
    state.selectedFixturesRound = keys[0];
  }

  container.replaceChildren(...keys.map(rk => lgPillEl(formatRoundName(rk), rk === state.selectedFixturesRound, 'data-round', rk, 'selectFixturesRound')));
}

// User click chọn một vòng trong Lịch thi đấu
function selectFixturesRound(roundKey) {
  state.selectedFixturesRound = roundKey;

  const pills = document.querySelectorAll('#fixtures-rounds-pills-container .lg-round-button');
  pills.forEach(p => {
    p.setAttribute('aria-pressed', String(p.getAttribute('data-round') === roundKey));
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

  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const leagueName = state.data?.league?.vnName || state.data?.league?.name || (isPL ? 'Ngoại hạng Anh' : 'giải đấu');
  const futureMatches = getLeagueFutureMatches().filter(match => matchMatchesSelectedTeams(match, state.fixturesSelectedTeams));
  const { grouped, keys } = getFixturesRounds(futureMatches);

  if (keys.length === 0) {
    container.replaceChildren(lgEmptyState('Chưa có lịch thi đấu theo vòng phù hợp với bộ lọc.'));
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
    container.replaceChildren(lgEmptyState(`Không có trận đấu nào của các đội bóng đã chọn trong ${currentRoundLabel}.`));
    return;
  }

  container.replaceChildren(lgGroupEl(`Lịch thi đấu ${leagueName} ${currentRoundLabel}`, roundMatches.map(m => renderUpcomingMatchCardItem(m, true))));
}

// Logo + tên đội trong thẻ trận luôn là link tới trang đội (thẻ trận vẫn là link tới trang trận).
function lgTeamSideLink(side, name, id) {
  if (!side || id == null || id === '') return side;
  const link = document.createElement('a');
  link.className = side.className;
  link.href = `/doi-bong/${toTeamSlug(name, id)}`;
  link.title = `Xem chi tiết ${name}`;
  link.append(...side.childNodes);
  side.replaceWith(link);
  return link;
}

// Thẻ trận đấu sắp diễn ra (Căn đều tuyệt đối cột VS 72px)
// Dòng trận dùng chung mẫu thẻ trận của trang Lịch thi đấu / Kết quả (vne-match-row)
function lgMatchRowEl(m, finished, showDate) {
  const timestamp = leagueMatchTimestamp(m);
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
  const el = lgTpl('tpl-lg-match-row');
  el.href = `/tran-dau/${toSeoSlug(homeName)}-vs-${toSeoSlug(awayName)}-${m.fixture_id}`;
  const homeSide = lgTeamSideLink(el.querySelector('.vne-team-side.home'), homeName, home.team_id), awaySide = lgTeamSideLink(el.querySelector('.vne-team-side.away'), awayName, away.team_id);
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
    score = lgTpl('tpl-lg-score-finished');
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
    score = lgTpl('tpl-lg-score-upcoming');
    if (isOff) score.classList.add('off');
    if (showDate && dateTxt) score.classList.add('has-date');
    const t = lgSlot(score, 'time', sh === 'TBD' ? 'Chưa rõ giờ' : hhmm);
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
  lgSetTeamLogo(hl, home.logo);
  lgSetTeamLogo(al, away.logo);
  const [hName, aName] = el.querySelectorAll('.vne-team-name');
  hName.textContent = homeName; hName.title = homeName; aName.textContent = awayName; aName.title = awayName;
  homeSide.after(score);
  return el;
}

// Khối nhóm theo ngày / theo vòng: cùng khung bo viền + thanh tiêu đề như trang Lịch thi đấu
function lgGroupEl(title, rows) {
  const el = lgTpl('tpl-lg-group');
  el.setAttribute('aria-label', title);
  lgSlot(el, 'title', title);
  el.lastElementChild.replaceChildren(...rows);
  return el;
}

function renderUpcomingMatchCardItem(m, showDate) {
  return lgMatchRowEl(m, false, showDate);
}

// MAIN ENTRY CHO SUB-PAGE 2: LỊCH THI ĐẤU
function renderUpcomingFixtures() {
  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const leagueName = state.data?.league?.vnName || state.data?.league?.name || (isPL ? 'Ngoại hạng Anh' : 'Chi tiết giải đấu');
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

  const newsList = (state.data?.news || []).slice(0, 20);
  const section = document.getElementById('fixtures-results-news-section');
  section.hidden = newsList.length === 0;

  if (newsList.length === 0) {
    container.replaceChildren();
    return;
  }

  container.replaceChildren(...newsList.map(item => lgResultsNewsEl(item, leagueName)));
}

// Render Vua phá lưới cho Sidebar của Lịch thi đấu
function renderFixturesSidebarScorers() {
  renderMiniTopScorers(state.data?.topscorers, 'fixtures-sidebar-scorers-body', 'fixtures-topscorers-more');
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
  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const dayName = days[dateObj.getDay()];
  const dd = d < 10 ? '0' + d : d;
  const mm = m < 10 ? '0' + m : m;
  return `${dayName}, ${dd}/${mm}/${y}`;
}

// Helper: Format friendly round display name
function formatRoundName(rKey) {
  if (!rKey) return 'Vòng đấu';
  const normalized = rKey.trim().toLowerCase();
  const labels = {
    final: 'Chung kết', finals: 'Chung kết',
    'semi-finals': 'Bán kết', 'quarter-finals': 'Tứ kết',
    'preliminary round': 'Vòng sơ loại', 'extra preliminary round': 'Vòng sơ loại đầu tiên'
  };
  if (labels[normalized]) return labels[normalized];
  const knockout = normalized.match(/^1\/(\d+)-finals$/);
  if (knockout) {
    if (Number(knockout[1]) === 2) return 'Bán kết';
    if (Number(knockout[1]) === 4) return 'Tứ kết';
    return `Vòng ${Number(knockout[1]) * 2} đội`;
  }
  const qualifying = normalized.match(/^(\d+)(?:st|nd|rd|th)? (?:round qualifying|qualifying round)$/);
  if (qualifying) return `Vòng loại ${qualifying[1]}`;
  const cupRound = normalized.match(/^(\d+)(?:st|nd|rd|th)? round$/);
  if (cupRound) return `Vòng ${cupRound[1]}`;
  if (normalized.endsWith(' replays')) return `${formatRoundName(rKey.slice(0, -8))} · Đá lại`;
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
    const r = m.round;
    if (!r || !r.trim()) return;
    if (!grouped[r]) grouped[r] = [];
    grouped[r].push(m);
  });

  const keys = Object.keys(grouped);
  Object.values(grouped).forEach(rows => rows.sort((first, second) => leagueMatchTimestamp(second) - leagueMatchTimestamp(first)));
  keys.sort((first, second) => leagueMatchTimestamp(grouped[second][0]) - leagueMatchTimestamp(grouped[first][0]));

  return { grouped, keys };
}

// Switch between 'Xem theo ngày' (date) and 'Xem theo vòng' (round) cho Kết quả
function switchResultsViewMode(mode) {
  const previousMode = state.resultsViewMode;
  state.resultsViewMode = mode;

  const btnDate = document.getElementById('btn-mode-date');
  const btnRound = document.getElementById('btn-mode-round');
  const labelText = document.getElementById('hub-nav-label-text');

  if (btnDate && btnRound) {
    if (mode === 'date') {
      btnDate.classList.add('active');
      btnDate.setAttribute('aria-pressed', 'true');
      btnRound.classList.remove('active');
      btnRound.setAttribute('aria-pressed', 'false');
      if (labelText) labelText.innerText = 'Ngày thi đấu:';
    } else {
      btnRound.classList.add('active');
      btnRound.setAttribute('aria-pressed', 'true');
      btnDate.classList.remove('active');
      btnDate.setAttribute('aria-pressed', 'false');
      if (labelText) labelText.innerText = 'Vòng đấu:';
    }
  }

  if (mode === 'date') {
    renderHubDateMenu();
    renderHubMatchesByDate();
    if (previousMode !== mode) resetLeagueDays('results');
  } else {
    renderHubRoundsMenu();
    renderHubMatchesByRound();
  }
}

// Render Date Menu Pills cho Kết quả
function renderHubDateMenu() {
  renderLeagueDayMenu('results');
}

// Render các trận đấu kết quả gom nhóm theo ngày
// ĐÃ BỎ HOÀN TOÀN SỐ TRẬN ĐẤU TẠI HEADER GROUP
function renderHubMatchesByDate() {
  renderLeagueDayMatches('results');
}

// Render Menu Vòng đấu đã kết thúc (Vòng 8, Vòng 7, ...)
function renderHubRoundsMenu() {
  const container = document.getElementById('hub-rounds-pills-container');
  if (!container) return;

  const pastMatches = (state.data?.pastMatches || []).filter(match => matchMatchesSelectedTeams(match, state.resultsSelectedTeams));
  const { keys } = getLeagueResultRounds(pastMatches);

  if (keys.length === 0) {
    container.replaceChildren(lgMsg('lg-text-muted-sm', 'Đang cập nhật vòng đấu...', 'span'));
    return;
  }

  // Mặc định active vào vòng đấu mới nhất có trận đấu đã kết thúc
  if (!state.selectedResultsRound || !keys.includes(state.selectedResultsRound)) {
    state.selectedResultsRound = keys[0];
  }

  container.replaceChildren(...keys.map(rk => lgPillEl(formatRoundName(rk), rk === state.selectedResultsRound, 'data-round', rk, 'selectResultsRound')));
}

// User click chọn một vòng trong Kết quả
function selectResultsRound(roundKey) {
  state.selectedResultsRound = roundKey;

  const pills = document.querySelectorAll('#hub-rounds-pills-container .lg-round-button');
  pills.forEach(p => {
    p.setAttribute('aria-pressed', String(p.getAttribute('data-round') === roundKey));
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

  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const leagueName = state.data?.league?.vnName || state.data?.league?.name || (isPL ? 'Ngoại hạng Anh' : 'giải đấu');
  const pastMatches = (state.data?.pastMatches || []).filter(match => matchMatchesSelectedTeams(match, state.resultsSelectedTeams));
  const { grouped, keys } = getLeagueResultRounds(pastMatches);

  if (keys.length === 0) {
    container.replaceChildren(lgEmptyState('Chưa có kết quả theo vòng phù hợp với bộ lọc.'));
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
    container.replaceChildren(lgEmptyState(`Không có trận đấu nào của các đội bóng đã chọn trong ${currentRoundLabel}.`));
    return;
  }

  container.replaceChildren(lgGroupEl(`Bảng kết quả ${leagueName} ${currentRoundLabel}`, roundMatches.map(m => renderMatchCardItem(m, true))));
}

// Thẻ trận đấu kết quả đã kết thúc (Căn đều tuyệt đối cột tỷ số 72px)
function renderMatchCardItem(m, showDate) {
  return lgMatchRowEl(m, true, showDate);
}

// MAIN ENTRY CHO SUB-PAGE 3: KẾT QUẢ
function renderPastResults() {
  const isPL = state.leagueSlug === 'ngoai-hang-anh' || state.leagueId === 39;
  const leagueName = state.data?.league?.vnName || state.data?.league?.name || (isPL ? 'Ngoại hạng Anh' : 'Chi tiết giải đấu');
  const season = isPL ? '2025/2026' : '2026/2027';

  // 1. Update Hero Title
  const h1El = document.getElementById('hub-main-title');
  if (h1El) {
    h1El.innerText = `Kết quả bóng đá ${leagueName} ${season}`;
  }
  lgSlot(document.getElementById('results-controls'), 'league-context', `Kết quả · ${leagueName}`);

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
  const section = document.getElementById('hub-results-news-section');
  section.hidden = newsList.length === 0;
  section.querySelector('.vne-news-header-badge').textContent = `${newsList.length} bài viết mới`;

  if (newsList.length === 0) {
    container.replaceChildren();
    return;
  }

  container.replaceChildren(...newsList.map(item => lgResultsNewsEl(item, leagueName)));
}

// Render Top Scorers Widget (100% Real API Data)
function renderHubSidebarScorers() {
  renderMiniTopScorers(state.data?.topscorers, 'hub-sidebar-scorers-body', 'hub-topscorers-more');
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
// Vùng xếp hạng theo giải, mùa 2026/27 (tạm cấu hình tay vì nguồn dữ liệu không có trường mô tả vùng).
// total: số đội của bảng; chỉ tô màu và hiện chú thích khi bảng trả về đúng số đội này. type: c1 (xanh dương), el (cam), rel (đỏ).
const LG_STANDINGS_ZONES = {
  39: { total: 20, zones: [[1, 4, 'c1', 'Dự Champions League'], [5, 5, 'el', 'Dự Europa League'], [18, 20, 'rel', 'Xuống hạng']] },
  140: { total: 20, zones: [[1, 4, 'c1', 'Dự Champions League'], [5, 6, 'el', 'Dự Europa League'], [18, 20, 'rel', 'Xuống hạng']] },
  135: { total: 20, zones: [[1, 4, 'c1', 'Dự Champions League'], [5, 6, 'el', 'Dự Europa League'], [18, 20, 'rel', 'Xuống hạng']] },
  78: { total: 18, zones: [[1, 4, 'c1', 'Dự Champions League'], [5, 6, 'el', 'Dự Europa League'], [17, 18, 'rel', 'Xuống hạng']] },
  2: { total: 36, zones: [[1, 8, 'c1', 'Vào thẳng vòng 1/8'], [9, 24, 'el', 'Vào play-off vòng 1/8'], [25, 36, 'rel', 'Bị loại']] },
  3: { total: 36, zones: [[1, 8, 'c1', 'Vào thẳng vòng 1/8'], [9, 24, 'el', 'Vào play-off vòng 1/8'], [25, 36, 'rel', 'Bị loại']] },
  848: { total: 36, zones: [[1, 8, 'c1', 'Vào thẳng vòng 1/8'], [9, 24, 'el', 'Vào play-off vòng 1/8'], [25, 36, 'rel', 'Bị loại']] }
};

function lgStandingsZones(count) {
  const config = LG_STANDINGS_ZONES[Number(state.leagueId)];
  return config && config.total === count ? config.zones : [];
}

function lgRenderStandingsLegend(zones) {
  const box = document.getElementById('standings-legend-container');
  if (!box) return;
  box.hidden = !zones.length;
  const seen = new Set();
  box.replaceChildren(...zones.filter(([, , type]) => !seen.has(type) && seen.add(type)).map(([, , type]) => {
    const item = lgTpl('tpl-lg-legend-item');
    item.querySelector('.vne-legend-color').classList.add(`lg-legend-${type}`);
    // Gộp nhãn của các vùng cùng màu (vd 2 mức cùng xanh) thành một mục.
    item.querySelector('[data-slot="label"]').textContent = zones.filter(zone => zone[2] === type).map(zone => zone[3]).filter((label, index, all) => all.indexOf(label) === index).join(' / ');
    return item;
  }));
}

function renderFullStandingsPage(standings) {
  const tbody = document.getElementById('full-standings-tbody');
  if (!tbody) return;

  if (!standings || standings.length === 0) {
    tbody.replaceChildren(lgEmptyRow('lg-standings-empty-row', 11, 'Chưa có dữ liệu bảng xếp hạng.'));
    return;
  }

  const zones = lgStandingsZones(standings.length);
  lgRenderStandingsLegend(zones);
  tbody.replaceChildren(...standings.map((t, idx) => {
    const rank = t.rank || idx + 1;
    const calc = t.calculated || {};
    const gd = calc.goalDiff ?? (t.goals_diff ?? 0);
    const formeStr = calc.forme || t.forme || '';

    // Vùng xếp hạng theo cấu hình của giải (LG_STANDINGS_ZONES).
    const zone = zones.find(([from, to]) => rank >= from && rank <= to);
    const rankClass = zone ? `zone-${zone[2]}` : '';

    // Form badges (W = Thắng, D = Hoà, L = Bại)
    const formeMap = { W: ['forme-w', 'Thắng', 'T'], D: ['forme-d', 'Hoà', 'H'], L: ['forme-l', 'Bại', 'B'] };
    const formeEls = formeStr.split('').slice(-5).map(f => {
      if (!formeMap[f]) return null;
      const [cls, title, ch] = formeMap[f];
      const b = lgTpl('tpl-lg-forme-badge');
      b.classList.add(cls); b.title = title; b.textContent = ch;
      return b;
    }).filter(Boolean);

    const row = lgTpl('tpl-lg-full-st-row');
    const rankEl = lgSlot(row, 'rank', rank);
    if (rankClass) rankEl.classList.add(rankClass);
    lgSetTeamLogo(row.querySelector('img'), t.logo || t.team_logo);
    const link = lgSlot(row, 'team', t.team_name);
    link.href = `/doi-bong/${toTeamSlug(t.team_name, t.team_id)}`; link.title = `Xem chi tiết ${t.team_name}`;
    lgSlot(row, 'played', calc.played ?? (t.all?.matchs_played ?? 0));
    lgSlot(row, 'win', calc.win ?? (t.all?.win ?? 0));
    lgSlot(row, 'draw', calc.draw ?? 0);
    lgSlot(row, 'lose', calc.lose ?? 0);
    lgSlot(row, 'gf', calc.goalsFor ?? (t.all?.goals_for ?? 0));
    lgSlot(row, 'ga', calc.goalsAgainst ?? (t.all?.goals_against ?? 0));
    lgSlot(row, 'gd', gd > 0 ? `+${gd}` : gd).classList.add(gd > 0 ? 'is-pos' : gd < 0 ? 'is-neg' : 'is-zero');
    lgSlot(row, 'pts', calc.points ?? (t.points ?? 0));
    row.querySelector('.forme-list').replaceChildren(...(formeEls.length ? formeEls : [lgTpl('tpl-lg-forme-empty')]));
    return row;
  }));
}

function renderFullTopScorersPage(scorers) {
  const tbody = document.getElementById('full-topscorers-tbody');
  if (!tbody) return;

  if (!scorers || scorers.length === 0) {
    tbody.replaceChildren(lgEmptyRow('lg-standings-empty-row', 8, 'Đang cập nhật danh sách ghi bàn.'));
    return;
  }

  tbody.replaceChildren(...scorers.map((sc, idx) => {
    const rank = idx + 1;
    const row = lgTpl('tpl-lg-full-sc-row');
    const rankEl = lgSlot(row, 'rank', rank);
    if (rank <= 3) rankEl.classList.add('zone-c1');
    lgSlot(row, 'name', sc.player_name);
    const photo = row.querySelector('[data-slot="photo"]');
    const playerId = Number(sc.player_id);
    if (Number.isSafeInteger(playerId) && playerId > 0) {
      photo.src = `https://media.api-sports.io/football/players/${playerId}.png`;
      photo.hidden = false;
    }
    lgSetTeamLogo(row.querySelector('.vne-full-team-logo'), sc.logo_team);
    const link = lgSlot(row, 'team', sc.team_name);
    link.href = `/doi-bong/${toTeamSlug(sc.team_name, sc.team_id)}`;
    lgSlot(row, 'nat', sc.nationality || '-');
    lgSlot(row, 'pos', sc.position || '-');
    lgSlot(row, 'apps', sc.games?.appearences ?? 0);
    lgSlot(row, 'assists', sc.goals?.assists ?? 0);
    lgSlot(row, 'goals', sc.goals?.total ?? 0);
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
