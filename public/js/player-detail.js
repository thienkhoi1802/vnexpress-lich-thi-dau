// =========================================================================
// PLAYER DETAIL APPLICATION SCRIPT (VnExpress Thể Thao)
// Handles SEO routing, Tab Switching, Profile, Compact Stats after Item 3,
// and Positional In-Depth Statistics.
// =========================================================================

const state = {
  playerSlug: 'lamine-yamal-386828',
  activeTab: 'tong-quan', // 'tong-quan' | 'thong-ke'
  data: null,
  newsPage: 1,
  newsPerPage: 20
};

// Nhân bản phần tử mẫu từ <template id="…"> trong player-detail.html
const tpl = id => document.getElementById(id).content.firstElementChild.cloneNode(true);
const setSlot = (root, name, text) => { const el = root.querySelector(`[data-slot="${name}"]`); if (el) el.textContent = text; return el; };

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  parsePlayerUrlRoute();
  initHeaderClock();
  loadPlayerDetailData();
});

// Parse SEO URL Route: /cau-thu/:slug or /cau-thu/:slug/:tab
function parsePlayerUrlRoute() {
  const path = window.location.pathname;
  const match = path.match(/\/cau-thu\/([^/]+)(?:\/([^/]+))?/);

  if (match) {
    state.playerSlug = match[1] || 'lamine-yamal-386828';
    document.querySelectorAll('[data-tab-link="thong-ke"]').forEach(a => { a.href = `/cau-thu/${state.playerSlug}/thong-ke`; });
    const subTab = match[2];
    if (subTab === 'thong-ke') {
      state.activeTab = 'thong-ke';
    } else {
      state.activeTab = 'tong-quan';
    }
  } else {
    state.playerSlug = 'lamine-yamal-386828';
    state.activeTab = 'tong-quan';
  }
}

// Fetch Player Detail Data from API
async function loadPlayerDetailData() {
  try {
    const res = await fetch(`/api/player-detail?slug=${encodeURIComponent(state.playerSlug)}`);
    if (!res.ok) throw new Error('Failed to fetch player data');
    const data = await res.json();
    state.data = data;

    // Render components
    renderPlayerHero(data.player, data.totals);
    renderPlayerSidebar(data.player);
    renderNewsFeed();
    renderCompactStatsWidget(data.compactStats, data.player);
    renderTournamentBreakdown(data.tournaments, data.totals, data.player);
    renderDeepStatCategories(data.statCategories, data.player);

    // Activate the targeted tab
    switchPlayerTab(state.activeTab, null, false);

    if (window.lucide) lucide.createIcons();
  } catch (err) {
    console.error('Error loading player detail:', err);
  }
}

// Switch between Tab 1 ('tong-quan') and Tab 2 ('thong-ke')
function switchPlayerTab(tabKey, evt = null, pushHistory = true) {
  if (evt) evt.preventDefault();
  state.activeTab = tabKey;

  // Update Subnav button states
  document.querySelectorAll('.vne-subnav-btn').forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-selected', 'false');
  });
  const activeBtn = document.getElementById(`subnav-${tabKey}`);
  if (activeBtn) { activeBtn.classList.add('active'); activeBtn.setAttribute('aria-selected', 'true'); }

  // Toggle Tab Panes (class active + thuộc tính hidden; CSS trang xử lý hiển thị)
  const paneTongQuan = document.getElementById('tab-pane-tong-quan');
  const paneThongKe = document.getElementById('tab-pane-thong-ke');
  const showStats = tabKey === 'thong-ke';
  if (paneTongQuan) { paneTongQuan.hidden = showStats; paneTongQuan.classList.toggle('active', !showStats); }
  if (paneThongKe) { paneThongKe.hidden = !showStats; paneThongKe.classList.toggle('active', showStats); }

  // Update URL using PushState
  if (pushHistory) {
    const targetUrl = tabKey === 'thong-ke' ? `/cau-thu/${state.playerSlug}/thong-ke` : `/cau-thu/${state.playerSlug}`;
    window.history.pushState({ tab: tabKey }, '', targetUrl);
  }

  updatePlayerPageTitle();
  if (window.lucide) lucide.createIcons();
}

// Listen to Browser Back / Forward buttons
window.addEventListener('popstate', () => {
  parsePlayerUrlRoute();
  switchPlayerTab(state.activeTab, null, false);
});

// Update Page Title based on active tab
function updatePlayerPageTitle() {
  const pName = state.data?.player?.name || 'Hồ sơ cầu thủ';
  if (state.activeTab === 'thong-ke') {
    document.title = `${pName} - Thống kê chi tiết mùa giải 2025/2026 - VnExpress Thể Thao`;
  } else {
    document.title = `${pName} - Tổng quan & Tin tức mới nhất - VnExpress Thể Thao`;
  }
}

// 1. Render Hero Player Profile
function renderPlayerHero(player, totals) {
  if (!player) return;

  // Avatar & Number
  const avatarEl = document.getElementById('player-avatar');
  if (avatarEl) {
    avatarEl.src = player.photo || 'https://media.api-sports.io/football/players/386828.png';
    avatarEl.alt = player.name;
  }
  const jerseyNumEl = document.getElementById('player-jersey-number');
  if (jerseyNumEl) jerseyNumEl.innerText = player.number || '10';

  // Name
  const nameEl = document.getElementById('player-name');
  if (nameEl) nameEl.innerText = player.name;

  // Club Chip
  const clubChip = document.getElementById('player-club-chip');
  const clubLogo = document.getElementById('player-club-logo');
  const clubName = document.getElementById('player-club-name');
  if (clubChip && player.club) {
    clubChip.href = `/doi-bong/${player.club.slug || 'barcelona-529'}`;
    if (clubLogo) clubLogo.src = player.club.logo || '';
    if (clubName) clubName.innerText = player.club.name || 'CLB';
  }

  // National Team Chip
  const natLogo = document.getElementById('player-nat-flag');
  const natName = document.getElementById('player-nat-name');
  if (player.nationalTeam) {
    if (natLogo) natLogo.src = player.nationalTeam.flag || player.nationalTeam.logo || '';
    if (natName) natName.innerText = player.nationalTeam.name || 'ĐTQG';
  }

  // Position Badge
  const posBadge = document.getElementById('player-position-badge');
  if (posBadge) posBadge.innerText = player.positionVn || 'Tiền đạo';

  // Quick specs
  const ageEl = document.getElementById('player-age');
  if (ageEl) ageEl.innerText = `${player.age} tuổi`;

  const dobEl = document.getElementById('player-dob');
  if (dobEl) dobEl.innerText = player.birthDate || '13/07/2007';

  const pobEl = document.getElementById('player-pob');
  if (pobEl) pobEl.innerText = player.birthPlace || player.nationality;

  const physiqueEl = document.getElementById('player-physique');
  if (physiqueEl) physiqueEl.innerText = `${player.height} / ${player.weight}`;

  const footEl = document.getElementById('player-foot');
  if (footEl) footEl.innerText = player.foot || 'Chân phải';

  // Highlight Cards
  const appsEl = document.getElementById('hero-stat-apps');
  if (appsEl) appsEl.innerText = totals?.appearences || 28;

  const goalsEl = document.getElementById('hero-stat-goals');
  const goalsLabelEl = document.getElementById('hero-stat-goals-label');
  const assistsEl = document.getElementById('hero-stat-assists');
  const assistsLabelEl = document.getElementById('hero-stat-assists-label');
  const ratingEl = document.getElementById('hero-stat-rating');

  if (player.positionGroup === 'GOALKEEPER') {
    if (goalsEl) goalsEl.innerText = totals?.saves || 86;
    if (goalsLabelEl) goalsLabelEl.innerText = 'Cứu thua';
    if (assistsEl) assistsEl.innerText = totals?.cleanSheets || 12;
    if (assistsLabelEl) assistsLabelEl.innerText = 'Sạch lưới';
  } else if (player.positionGroup === 'DEFENDER') {
    if (goalsEl) goalsEl.innerText = totals?.tacklesWon || 46;
    if (goalsLabelEl) goalsLabelEl.innerText = 'Tắc bóng';
    if (assistsEl) assistsEl.innerText = totals?.interceptions || 42;
    if (assistsLabelEl) assistsLabelEl.innerText = 'Cắt bóng';
  } else {
    if (goalsEl) goalsEl.innerText = totals?.goals || 17;
    if (goalsLabelEl) goalsLabelEl.innerText = 'Bàn thắng';
    if (assistsEl) assistsEl.innerText = totals?.assists || 12;
    if (assistsLabelEl) assistsLabelEl.innerText = 'Kiến tạo';
  }

  if (ratingEl) ratingEl.innerText = totals?.rating || '7.96';
}

// 2. Render News Feed with Injected Compact Stats
function renderNewsFeed() {
  const news = state.data?.news || [];
  const heroContainer = document.getElementById('player-news-hero-container');
  const topListContainer = document.getElementById('player-news-top-list');
  const restListContainer = document.getElementById('player-news-rest-list');
  const rangeInfo = document.getElementById('player-news-range-info');
  const pagination = document.getElementById('player-news-pagination');

  if (news.length === 0) {
    if (topListContainer) topListContainer.replaceChildren(tpl('tpl-pl-news-empty'));
    return;
  }

  const page = state.newsPage;
  const perPage = state.newsPerPage;
  const startIdx = (page - 1) * perPage;
  const pageItems = news.slice(startIdx, startIdx + perPage);

  if (page === 1) {
    // Item 1: Hero article
    const hero = pageItems[0];
    if (heroContainer && hero) {
      heroContainer.hidden = false;
      heroContainer.replaceChildren(newsItemEl('tpl-pl-news-hero', hero, 42));
    }

    // Items 2 & 3: Rendered right before the compact stats box
    const items2and3 = pageItems.slice(1, 3);
    if (topListContainer) {
      topListContainer.replaceChildren(...items2and3.map(item => newsItemEl('tpl-pl-news-card', item, 25)));
    }

    // Items 4+: Rendered below the compact stats box
    const restItems = pageItems.slice(3);
    if (restListContainer) {
      restListContainer.replaceChildren(...restItems.map(item => newsItemEl('tpl-pl-news-card', item, 25)));
    }
  } else {
    // If on other pages, hide hero and render all in rest list
    if (heroContainer) heroContainer.hidden = true;
    if (topListContainer) topListContainer.replaceChildren();
    if (restListContainer) {
      restListContainer.replaceChildren(...pageItems.map(item => newsItemEl('tpl-pl-news-card', item, 25)));
    }
  }

  // Update Range Info
  const startItem = startIdx + 1;
  const endItem = Math.min(startIdx + perPage, news.length);
  if (rangeInfo) {
    rangeInfo.innerText = `Hiển thị ${startItem} - ${endItem} trên tổng số ${news.length} tin bài`;
  }

  // Update Pagination Buttons
  const totalPages = Math.ceil(news.length / perPage) || 1;
  if (pagination) {
    const pageBtn = (label, target, { active = false, disabled = false } = {}) => {
      const btn = tpl('tpl-pl-page-btn');
      btn.textContent = label;
      if (active) btn.classList.add('active');
      if (disabled) btn.disabled = true; else btn.dataset.arg = target;
      return btn;
    };
    const buttons = [pageBtn('‹ Trước', page - 1, { disabled: page <= 1 })];
    for (let p = 1; p <= totalPages; p++) buttons.push(pageBtn(String(p), p, { active: p === page }));
    buttons.push(pageBtn('Sau ›', page + 1, { disabled: page >= totalPages }));
    pagination.replaceChildren(...buttons);
  }
}

function changePlayerNewsPage(p) {
  state.newsPage = p;
  renderNewsFeed();
  window.scrollTo({ top: 380, behavior: 'smooth' });
}

// 3. Render Compact Stats Widget (Positioned after News Item #3)
function renderCompactStatsWidget(compact, player) {
  if (!compact) return;

  const badgeEl = document.getElementById('compact-badge-pos');
  if (badgeEl) badgeEl.innerText = compact.positionBadge || player?.positionVn || 'Cầu thủ';

  const titleEl = document.getElementById('compact-title');
  if (titleEl) titleEl.innerText = `Thống kê mùa giải ${compact.season || '2025/2026'} - ${player?.name || ''}`;

  const matchesEl = document.getElementById('compact-matches-played');
  if (matchesEl) {
    const strong = document.createElement('strong');
    strong.textContent = `${compact.totalMatchesText} (${compact.totalMinutesText})`;
    matchesEl.replaceChildren('Đã thi đấu: ', strong);
  }

  const gridEl = document.getElementById('compact-metrics-grid');
  if (gridEl && compact.metrics) {
    gridEl.replaceChildren(...compact.metrics.map(m => {
      const el = tpl('tpl-pl-metric');
      const val = el.querySelector('.vne-compact-metric-val');
      val.textContent = m.value;
      if (m.highlight) val.classList.add('highlight');
      el.querySelector('.vne-compact-metric-label').textContent = m.label;
      if (m.sub) {
        const sub = tpl('tpl-pl-metric-sub');
        sub.textContent = m.sub;
        el.append(sub);
      }
      return el;
    }));
  }
}

// 4. Render Sidebar
function renderPlayerSidebar(player) {
  if (!player) return;

  // Club widget
  if (player.club) {
    const clubLogo = document.getElementById('sidebar-club-logo');
    if (clubLogo) clubLogo.src = player.club.logo || '';

    const clubName = document.getElementById('sidebar-club-name');
    if (clubName) {
      clubName.innerText = player.club.name;
      clubName.href = `/doi-bong/${player.club.slug || 'barcelona-529'}`;
    }

    const clubLeague = document.getElementById('sidebar-club-league');
    if (clubLeague) clubLeague.innerText = `${player.club.league || 'La Liga'} • ${player.club.country || 'Tây Ban Nha'}`;

    const clubCoach = document.getElementById('sidebar-club-coach');
    if (clubCoach) clubCoach.innerText = player.club.coach || 'Hansi Flick';

    const clubStadium = document.getElementById('sidebar-club-stadium');
    if (clubStadium) clubStadium.innerText = player.club.stadium || 'Spotify Camp Nou';

    const clubLink = document.getElementById('sidebar-club-link');
    if (clubLink) clubLink.href = `/doi-bong/${player.club.slug || 'barcelona-529'}`;
  }

  // National team widget
  if (player.nationalTeam) {
    const natLogo = document.getElementById('sidebar-nat-logo');
    if (natLogo) natLogo.src = player.nationalTeam.flag || player.nationalTeam.logo || '';

    const natName = document.getElementById('sidebar-nat-name');
    if (natName) natName.innerText = player.nationalTeam.name || 'ĐTQG';

    const natRole = document.getElementById('sidebar-nat-role');
    if (natRole) natRole.innerText = `Số áo đội tuyển: #${player.nationalTeam.number || '19'}`;
  }

  // Bio specs widget
  const bioName = document.getElementById('sidebar-bio-fullname');
  if (bioName) bioName.innerText = player.lastname ? `${player.firstname} ${player.lastname}` : player.name;

  const bioDob = document.getElementById('sidebar-bio-dob');
  if (bioDob) bioDob.innerText = player.birthDate || '13/07/2007';

  const bioPob = document.getElementById('sidebar-bio-pob');
  if (bioPob) bioPob.innerText = player.birthPlace || 'Tây Ban Nha';

  const bioVal = document.getElementById('sidebar-bio-value');
  if (bioVal) bioVal.innerText = player.marketValue || '€150 triệu';

  const bioStatus = document.getElementById('sidebar-bio-status');
  if (bioStatus) bioStatus.innerText = player.status || 'Khỏe mạnh';
}

// 5. TAB 2: Render Tournament Breakdown Table
function renderTournamentBreakdown(tournaments, totals, player) {
  const tbody = document.getElementById('tournament-stats-tbody');
  const summaryEl = document.getElementById('table-total-matches-summary');

  if (summaryEl && totals) {
    summaryEl.innerText = `Tổng cộng: ${totals.appearences || 28} trận (${(totals.minutes || 2179).toLocaleString('vi-VN')} phút) • Đánh giá TB: ${totals.rating || '7.96'}`;
  }

  // Adjust table headers based on position
  const isGk = player?.positionGroup === 'GOALKEEPER';
  const isDf = player?.positionGroup === 'DEFENDER';

  const thGoals = document.getElementById('th-stat-goals');
  const thAssists = document.getElementById('th-stat-assists');
  const thShots = document.getElementById('th-stat-shots');
  const thDuels = document.getElementById('th-stat-duels');

  if (isGk) {
    if (thGoals) thGoals.innerText = 'Cứu thua';
    if (thAssists) thAssists.innerText = 'Sạch lưới';
    if (thShots) thShots.innerText = 'Bàn thua';
    if (thDuels) thDuels.innerText = 'Cản 11m';
  } else if (isDf) {
    if (thGoals) thGoals.innerText = 'Bàn thắng';
    if (thAssists) thAssists.innerText = 'Tắc bóng';
    if (thShots) thShots.innerText = 'Cắt bóng';
    if (thDuels) thDuels.innerText = 'Tranh chấp %';
  } else {
    if (thGoals) thGoals.innerText = 'Bàn thắng';
    if (thAssists) thAssists.innerText = 'Kiến tạo';
    if (thShots) thShots.innerText = 'Sút (Trúng đích)';
    if (thDuels) thDuels.innerText = 'Tranh chấp %';
  }

  if (!tbody || !tournaments) return;

  const rows = tournaments.map(t => {
    const isHigh = parseFloat(t.games.rating) >= 7.8;
    let colGoalsVal = t.goals.total;
    let colAssistsVal = t.goals.assists;
    let colShotsVal = `${t.goals.shotsTotal || 0} (${t.goals.shotsOn || 0})`;
    let colDuelsVal = `${t.defense.duelsWonPct || 50}%`;

    if (isGk) {
      colGoalsVal = t.defense.saves || 0;
      colAssistsVal = t.defense.cleanSheets || 0;
      colShotsVal = t.defense.conceded || 0;
      colDuelsVal = `${t.defense.cleanSheets || 0} trận`;
    } else if (isDf) {
      colGoalsVal = t.goals.total;
      colAssistsVal = t.defense.tackles || 0;
      colShotsVal = t.defense.interceptions || 0;
      colDuelsVal = `${t.defense.duelsWonPct || 70}%`;
    }

    const row = tpl('tpl-pl-stat-row');
    const logo = row.querySelector('.vne-stats-league-logo');
    if (t.league.logo) logo.src = t.league.logo; else logo.hidden = true;
    setSlot(row, 'league', t.league.vnName || t.league.name);
    setSlot(row, 'team', t.team.name);
    setSlot(row, 'apps', t.games.appearences);
    setSlot(row, 'lineups', `(${t.games.lineups})`);
    setSlot(row, 'minutes', `${(t.games.minutes || 0).toLocaleString('vi-VN')}'`);
    const goals = setSlot(row, 'goals', colGoalsVal);
    if (colGoalsVal > 0) goals.classList.add('is-scorer');
    setSlot(row, 'assists', colAssistsVal);
    setSlot(row, 'shots', colShotsVal);
    row.querySelector('[data-slot="pass-cell"]').prepend(`${t.passes.accuracy}% `);
    setSlot(row, 'key', `(${t.passes.key || 0})`);
    setSlot(row, 'duels', colDuelsVal);
    const rating = setSlot(row, 'rating', t.games.rating);
    if (isHigh) rating.classList.add('high');
    return row;
  });

  // Season Total Row
  let totGoals = totals?.goals || 0;
  let totAssists = totals?.assists || 0;
  let totShots = `${totals?.shotsTotal || 0} (${totals?.shotsOn || 0})`;
  let totDuels = `${totals?.duelWinPct || 50}%`;

  if (isGk) {
    totGoals = totals?.saves || 86;
    totAssists = totals?.cleanSheets || 12;
    totShots = totals?.conceded || 22;
    totDuels = `${totals?.cleanSheets || 12} trận`;
  } else if (isDf) {
    totGoals = totals?.goals || 2;
    totAssists = totals?.tacklesWon || 46;
    totShots = totals?.interceptions || 42;
    totDuels = `${totals?.duelWinPct || 71}%`;
  }

  const total = tpl('tpl-pl-total-row');
  setSlot(total, 'apps', totals?.appearences || 28);
  total.querySelector('[data-slot="apps-cell"]').append(` (${totals?.lineups || 27})`);
  setSlot(total, 'minutes', `${(totals?.minutes || 2179).toLocaleString('vi-VN')}'`);
  setSlot(total, 'goals', totGoals);
  setSlot(total, 'assists', totAssists);
  setSlot(total, 'shots', totShots);
  setSlot(total, 'pass', `${totals?.passAccuracyPct || 81}% (${totals?.keyPasses || 0})`);
  setSlot(total, 'duels', totDuels);
  setSlot(total, 'rating', totals?.rating || '7.96');

  tbody.replaceChildren(...rows, total);
}

// 6. TAB 2: Render In-Depth Metric Categories (Strict Ordering by Position)
function renderDeepStatCategories(categories, player) {
  const container = document.getElementById('deep-categories-grid');
  const badgeEl = document.getElementById('categories-ordering-badge');

  if (badgeEl && player) {
    if (player.positionGroup === 'GOALKEEPER') {
      badgeEl.innerText = 'Thứ tự ưu tiên: Cứu thua & Kiểm soát vòng cấm lên đầu';
    } else if (player.positionGroup === 'DEFENDER') {
      badgeEl.innerText = 'Thứ tự ưu tiên: Phòng ngự & Cắt bóng & Tranh chấp lên đầu';
    } else {
      badgeEl.innerText = 'Thứ tự ưu tiên: Tấn công & Ghi bàn & Sáng tạo lên đầu';
    }
  }

  if (!container || !categories) return;

  container.replaceChildren(...categories.map(cat => {
    const card = tpl('tpl-pl-deep-cat');
    if (cat.isPrimary) card.classList.add('primary');
    // Tên icon do API trả về (flame, sparkles, zap, shield…): vds-icons.js đổi <i data-lucide> thành <vds-icon>
    const icon = card.querySelector('[data-lucide]');
    icon.setAttribute('data-lucide', cat.icon || 'star');
    icon.classList.add(cat.isPrimary ? 'pl-deep-icon--primary' : 'pl-deep-icon--muted');
    setSlot(card, 'title', cat.title);
    const list = card.querySelector('.vne-deep-stat-list');
    list.replaceChildren(...cat.stats.map(st => {
      const row = tpl('tpl-pl-deep-stat');
      row.querySelector('.vne-deep-stat-name').textContent = st.label;
      if (st.sub) {
        const sub = tpl('tpl-pl-deep-stat-sub');
        sub.textContent = st.sub;
        row.querySelector('.vne-deep-stat-left').append(sub);
      }
      row.querySelector('.vne-deep-stat-val').textContent = st.value;
      return row;
    }));
    return card;
  }));
}

// Helper: dựng một tin (bài lớn hoặc bài thường) từ <template>
function newsItemEl(templateId, item, defaultComments) {
  const el = tpl(templateId);
  const href = getArticleUrl(item.link);
  el.querySelectorAll('[data-slot="link"]').forEach(a => { a.href = href; });
  const img = el.querySelector('img');
  img.src = item.thumbnail;
  img.alt = item.title;
  el.querySelector('h2 a, h3 a').textContent = item.title;
  el.querySelector('p').textContent = item.description;
  el.querySelector('.vne-news-time').textContent = item.timeAgo;
  el.querySelector('.vne-news-comments').textContent = `💬 ${item.commentsCount || defaultComments}`;
  return el;
}

// Helper: Transform URL to local article format
function getArticleUrl(link) {
  if (!link) return '#';
  try {
    const clean = link.split('?')[0].split('#')[0];
    const match = clean.match(/\/([a-zA-Z0-9_-]+-\d+\.html)$/);
    if (match) return '/' + match[1];
  } catch (e) {}
  return link;
}

// Helper: Header Clock in Vietnam Time
function initHeaderClock() {
  const clockEl = document.getElementById('current-datetime-display');
  if (!clockEl) return;
  const update = () => {
    const now = new Date();
    const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    const dStr = days[now.getDay()];
    const dateStr = now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).replace(/(^|\/)0(\d)/g, '$1$2');
    const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }).replace(/^0(?=\d:)/, '');
    clockEl.innerText = `${dStr}, ${dateStr} • ${timeStr} GMT+7`;
  };
  update();
  setInterval(update, 30000);
}
