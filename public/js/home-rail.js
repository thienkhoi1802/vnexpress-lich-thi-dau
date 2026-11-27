/* =========================================================================
   home-rail.js — Bộ lọc kiểu v2 cho trang Lịch thi đấu / Kết quả (chỉ desktop ≥769px).
   Bật khi <html data-filter-layout="v2"> (js/core/filter-layout.js, ?filter=v2).
   Cột trái trong khung 760px: ô tìm (lọc tức thì giải + đội), "Tất cả trận", "Đội yêu thích",
   danh sách giải (số trận theo ngày đang xem, trận đang đá, ngày có trận tới) và đội (trận tới / kết quả gần nhất).
   Dùng lại state + hàm lọc của app.js (selectLeagueTab, applyTeamIds, clearFilters...): không có luồng lọc riêng.
   ========================================================================= */
(() => {
  'use strict';
  const rail = document.getElementById('ltd-rail');
  if (!rail || typeof state === 'undefined') return;

  // Cột trái chỉ hiện khi CSS bật nó (v2 + cột chính đủ rộng, xem home-rail.css): đọc trạng thái thật từ CSS
  const desktop = window.matchMedia('(min-width: 769px)');
  const isOn = () => document.documentElement.dataset.filterLayout === 'v2' && getComputedStyle(rail).display !== 'none';
  const LIMIT = { leagues: Infinity, teams: 5, shown: 5 };
  // Giải yêu thích: lưu localStorage, thứ tự do người dùng sắp xếp (giải yêu thích luôn nằm đầu nhóm Giải đấu)
  const FAV_LEAGUE_KEY = 'vne_fav_leagues';
  const favLeagues = readFavoriteLeagues();
  function readFavoriteLeagues() {
    try {
      const ids = JSON.parse(localStorage.getItem(FAV_LEAGUE_KEY) || '[]');
      return Array.isArray(ids) ? [...new Set(ids.map(Number).filter(id => Number.isFinite(id) && id > 0))] : [];
    } catch (e) { return []; }
  }
  const saveFavLeagues = () => {
    try { localStorage.setItem(FAV_LEAGUE_KEY, JSON.stringify(favLeagues)); } catch (e) { /* bỏ qua */ }
    if (filterIsMobile()) renderLeagueTabs();
  };
  const isFavLeague = id => favLeagues.includes(Number(id));
  const leagueName = id => { const league = (state.config?.leagues || []).find(item => Number(item.id) === Number(id)); return league ? (league.vnName || league.name) : 'giải'; };
  const expanded = { leagues: false, teams: false };
  const base = { key: '', matches: null, promise: null };
  let query = '';
  let undoItems = [];
  let frame = 0;

  /* ---------- Dữ liệu nền: toàn bộ trận của chế độ đang xem (không theo bộ lọc) ---------- */
  function baseKey() {
    return state.currentMode === 'past' ? `past|${TODAY_DATE}` : `future|${TODAY_DATE}`;
  }

  function fetchPastBase() {
    // Cùng tham số + khoá cache với resultWindowMatches() khi không lọc: dùng chung một request
    const params = new URLSearchParams({ view: 'results' });
    params.set('match_days', 'all');
    const key = `${TODAY_DATE}|${params}`;
    const cached = scheduleLeagueCache.get(key);
    if (cached && Date.now() - cached.loadedAt < 60000) return cached.promise;
    const promise = fetch(`/api/fixtures?${params}`).then(async response => {
      if (!response.ok) throw new Error('Không tải được kết quả');
      const data = await response.json();
      if (!Array.isArray(data.matches)) throw new Error('Dữ liệu kết quả chưa đầy đủ');
      return data.matches;
    });
    scheduleLeagueCache.set(key, { loadedAt: Date.now(), promise });
    promise.catch(() => scheduleLeagueCache.delete(key));
    return promise;
  }

  function ensureBase() {
    const key = baseKey();
    if (base.key === key && (base.matches || base.promise)) return;
    base.key = key;
    base.matches = null;
    const promise = state.currentMode === 'past' ? fetchPastBase() : scheduleWindowMatches();
    base.promise = promise;
    promise.then(matches => {
      if (base.promise !== promise) return;
      base.matches = matches;
      base.promise = null;
      ltdRailRender();
    }).catch(() => {
      if (base.promise === promise) { base.promise = null; base.key = ''; }
    });
  }

  /* ---------- Thống kê theo giải / đội cho ngày đang xem ---------- */
  const isPast = () => state.currentMode === 'past';
  const activeDay = () => state.selectedDate || TODAY_DATE;

  function dayLabel(iso) {
    if (iso === TODAY_DATE) return 'Hôm nay';
    if (iso === addDaysIso(TODAY_DATE, 1)) return 'Ngày mai';
    if (iso === addDaysIso(TODAY_DATE, -1)) return 'Hôm qua';
    return fmtDM(iso);
  }

  function computeStats() {
    const day = activeDay();
    const past = isPast();
    const leagues = new Map();
    const teams = new Map();
    const totals = { day: 0, live: 0 };
    (base.matches || []).forEach(match => {
      const leagueId = Number(match.league_id);
      const league = leagues.get(leagueId) || { day: 0, live: 0, next: '', last: '' };
      const live = match.schedule_kind === 'live';
      const pending = live || match.schedule_kind === 'upcoming';
      if (live) { league.live++; totals.live++; }
      if (match.schedule_day === day) { league.day++; totals.day++; }
      if (!past && pending && match.schedule_day > day && (!league.next || match.schedule_day < league.next)) league.next = match.schedule_day;
      if (past && match.schedule_day < day && (!league.last || match.schedule_day > league.last)) league.last = match.schedule_day;
      leagues.set(leagueId, league);
      [[match.home_team, match.away_team, true], [match.away_team, match.home_team, false]].forEach(([side, other, home]) => {
        const id = scheduleTeamId(side?.team_id);
        if (!id) return;
        const team = teams.get(id) || { live: null, next: null, last: null };
        const entry = { match, other, home };
        if (live) team.live = entry;
        if (!past && pending && (!team.next || matchTs(match) < matchTs(team.next.match))) team.next = entry;
        if (match.schedule_kind === 'finished' && (!team.last || matchTs(match) > matchTs(team.last.match))) team.last = entry;
        teams.set(id, team);
      });
    });
    return { leagues, teams, totals, day };
  }

  /* ---------- Dựng hàng ---------- */
  function railLogoFallback(image) {
    const box = image.closest('[data-slot="logo-box"]');
    if (!box) return;
    image.replaceWith(H('vds-icon', { name: 'SportSoccer__Regular__16', size: '16', 'aria-hidden': 'true' }));
    box.classList.add('is-icon');
  }
  window.railLogoFallback = railLogoFallback;

  function railItem({ name, sub, logo, icon, count, pressed, action, arg, live, label, chevron, isTeam }) {
    const item = tpl('tpl-rail-item');
    const button = item.querySelector('.ltd-rail-btn');
    button.setAttribute('data-action', action);
    if (arg != null) button.setAttribute('data-arg', String(arg));
    button.setAttribute('aria-pressed', String(!!pressed));
    button.classList.toggle('is-active', !!pressed);
    const image = item.querySelector('[data-slot="logo"]');
    if (icon) {
      image.replaceWith(H('vds-icon', { name: icon, size: '16', 'aria-hidden': 'true' }));
      item.querySelector('[data-slot="logo-box"]').classList.add('is-icon');
    } else if (isTeam) {
      managerLogo(item, { logo }, name);
    } else if (logo) {
      image.setAttribute('data-fallback-fn', 'railLogoFallback');
      image.src = logo;
    }
    else {
      // Không có logo: dùng icon bóng đá thay vì để trống
      image.replaceWith(H('vds-icon', { name: 'SportSoccer__Regular__16', size: '16', 'aria-hidden': 'true' }));
      item.querySelector('[data-slot="logo-box"]').classList.add('is-icon');
    }
    slot(item, 'name', name).title = name;
    const subEl = slot(item, 'sub', sub || '');
    subEl.hidden = !sub;
    subEl.classList.toggle('is-live', !!live);
    const countEl = slot(item, 'count', count ? String(count) : '');
    countEl.hidden = !count;
    if (chevron) button.append(H('vds-icon', { class: 'ltd-rail-chevron', name: 'Chevron__Right__Regular__16', size: '16', 'aria-hidden': 'true' }));
    button.setAttribute('aria-label', label || [name, sub, count ? `${count} trận` : ''].filter(Boolean).join(', '));
    return item;
  }

  function leagueSub(stat) {
    if (!stat) return { sub: '' };
    if (stat.live) return { sub: '' };
    if (!isPast() && !stat.day && stat.next) return { sub: `Trận tới: ${dayLabel(stat.next)}` };
    if (isPast() && !stat.day && stat.last) return { sub: `Gần nhất: ${dayLabel(stat.last)}` };
    return { sub: '' };
  }

  function teamSub(stat) {
    if (!stat) return { sub: '' };
    if (stat.live) return { sub: `Đang đá · ${stat.live.other?.team_name || ''}`, live: true };
    if (!isPast() && stat.next) return { sub: `${dayLabel(stat.next.match.schedule_day)} · ${stat.next.other?.team_name || ''}`, label: `Trận tới ${dayLabel(stat.next.match.schedule_day)} gặp ${stat.next.other?.team_name || ''}` };
    if (stat.last) {
      const { match, home } = stat.last;
      const mine = Number(home ? match.goals_home_team : match.goals_away_team);
      const theirs = Number(home ? match.goals_away_team : match.goals_home_team);
      if (Number.isFinite(mine) && Number.isFinite(theirs)) {
        const result = mine > theirs ? 'Thắng' : mine < theirs ? 'Thua' : 'Hòa';
        return { sub: `${result} ${mine}-${theirs} · ${stat.last.other?.team_name || ''}` };
      }
    }
    return { sub: '' };
  }

  const filterIdle = () => !state.favMode && state.selectedLeague == null && state.selectedTeam == null;
  const leaguePressed = id => !state.favMode && state.selectedTeam == null && Number(state.selectedLeague) === Number(id);
  const teamPressed = id => !state.favMode && state.selectedTeam != null && scheduleTeamId(state.selectedTeam) === scheduleTeamId(id);

  function leagueRow(league, stats, sortable) {
    const stat = stats.leagues.get(Number(league.id));
    const name = league.vnName || league.name;
    const { sub, live } = leagueSub(stat);
    const item = railItem({ name, sub: sub || league.country, live, logo: league.logo, count: stat?.day, pressed: leaguePressed(league.id), action: 'railPickLeague', arg: league.id,
      label: [name, stat?.day ? `${stat.day} ${isPast() ? 'kết quả' : 'trận'} ${dayLabel(stats.day).toLowerCase()}` : '', sub].filter(Boolean).join(', ') });
    if (league.slug) {
      const link = tpl('tpl-rail-link');
      link.href = `/giai-dau/${league.slug}`;
      link.title = `Trang ${name}`;
      link.setAttribute('aria-label', `Trang ${name}`);
      item.append(link);
    }
    const fav = isFavLeague(league.id);
    const star = tpl('tpl-rail-star');
    star.setAttribute('data-action', 'railToggleFavLeague');
    star.setAttribute('data-arg', String(league.id));
    star.setAttribute('aria-pressed', String(fav));
    star.setAttribute('aria-label', fav ? `Bỏ theo dõi ${name}` : `Theo dõi ${name}`);
    star.title = fav ? star.getAttribute('aria-label') : 'Thêm giải yêu thích';
    star.classList.toggle('is-on', fav);
    star.querySelector('vds-icon').setAttribute('name', fav ? 'Star__Filled__16' : 'Star__Regular__16');
    item.append(star);
    item.classList.add('has-star');
    if (fav && sortable) {
      item.draggable = true;
      item.dataset.id = String(league.id);
      item.classList.add('is-sortable');
      item.append(tpl('tpl-rail-grip'));
      item.title = 'Kéo để đổi thứ tự (hoặc Alt + mũi tên lên/xuống)';
    }
    return item;
  }

  function teamRow(team, stats, favRow) {
    const id = Number(team.id);
    const { sub, live, label } = teamSub(stats.teams.get(scheduleTeamId(id)));
    const item = railItem({ name: team.name, sub: sub || team.country, live, logo: team.logo, isTeam: true, pressed: teamPressed(id) && !(favRow && favoritesFilterActive()), action: favRow ? 'railPickFavTeam' : 'railPickTeam', arg: id,
      label: [team.name, label || sub || team.country].filter(Boolean).join(', ') });
    const fav = isFavTeam(id);
    const star = tpl('tpl-rail-star');
    star.setAttribute('data-arg', String(id));
    star.setAttribute('aria-pressed', String(fav));
    star.setAttribute('aria-label', fav ? `Bỏ theo dõi ${team.name}` : `Theo dõi ${team.name}`);
    star.title = fav ? star.getAttribute('aria-label') : 'Thêm đội yêu thích';
    star.classList.toggle('is-on', fav);
    star.querySelector('vds-icon').setAttribute('name', fav ? 'Star__Filled__16' : 'Star__Regular__16');
    item.append(star);
    item.classList.add('has-star');
    if (typeof toTeamSlug === 'function') {
      const link = tpl('tpl-rail-link');
      link.href = `/doi-bong/${toTeamSlug(team.name, id)}`;
      link.title = `Trang ${team.name}`;
      link.setAttribute('aria-label', `Trang ${team.name}`);
      item.append(link);
    }
    return item;
  }

  let shuffledRailTeams;
  function railSuggestedTeams() {
    shuffledRailTeams ??= shuffled(state.config.hotTeams || []);
    return shuffledRailTeams.filter(team => !isFavTeam(team.id)).slice(0, 20);
  }

  /* ---------- Từng khối ---------- */
  function renderQuick(stats) {
    // Theo đúng thứ tự người dùng sắp xếp (state.favTeams), không theo thứ tự danh sách đội của hệ thống
    const pool = new Map(favTeamPool().map(team => [Number(team.id), team]));
    const favs = state.favTeams.map(id => pool.get(Number(id))).filter(Boolean);
    const liveSub = stats.totals.live ? {} : { sub: `Mọi giải · ${dayLabel(stats.day)}` };
    const suggested = railSuggestedTeams();
    const favoriteActive = favoritesFilterActive();
    const favoriteLabel = 'Đội bóng';
    const favItem = railItem({ name: favoriteLabel, sub: favs.length ? '' : 'Bấm ★ để theo dõi đội', icon: favs.length ? 'Star__Filled__16' : 'Star__Regular__16', count: null, pressed: favoriteActive,
      action: 'railPickFav', label: favoriteLabel, chevron: state.favTeams.length > 0 });
    const favHeading = favItem.querySelector('.ltd-rail-btn');
    favHeading.disabled = state.favTeams.length === 0;
    favHeading.classList.toggle('is-parent-active', !favoriteActive);
    favHeading.classList.toggle('is-child-active', !favoriteActive && state.selectedTeam != null);
    favItem.classList.add('has-head-add');
    favItem.append(tpl('tpl-rail-head-settings'));
    document.getElementById('ltd-rail-quick').replaceChildren(
      railItem({ name: isPast() ? 'Tất cả kết quả' : 'Tất cả trận', ...liveSub, icon: 'List__Regular__16', count: stats.totals.day, chevron: true, pressed: filterIdle(), action: 'railPickAll' }),
      favItem,
      favSubList(favs, stats, suggested));
  }

  function favSubList(favs, stats, suggested) {
    const box = tpl('tpl-rail-fav-sub');
    const more = box.querySelector('.ltd-rail-more');
    const list = box.querySelector('[data-slot="list"]');
    const recent = lastSearchedTeam;
    const otherTeams = teams => teams.filter(team => Number(team.id) !== recent?.id);
    const limit = LIMIT.shown - Number(Boolean(recent));
    const recentRows = recent ? [teamRow(recent, stats, isFavTeam(recent.id))] : [];
    // Chưa có đội yêu thích: điền các vị trí còn lại bằng đội gợi ý.
    if (!window.vneAuth?.loggedIn || !favs.length) {
      list.replaceChildren(...recentRows, ...otherTeams(shuffledRailTeams).slice(0, limit).map(team => teamRow(team, stats)));
      more.hidden = true;
      return box;
    }
    const rows = otherTeams(favs).map(team => {
      const row = teamRow(team, stats, true);
      // Kéo thả để ưu tiên vị trí; bàn phím: Alt + mũi tên lên/xuống trên hàng đội
      row.draggable = true;
      row.dataset.id = String(team.id);
      row.classList.add('is-sortable');
      row.append(tpl('tpl-rail-grip'));
      row.title = 'Kéo để đổi thứ tự (hoặc Alt + mũi tên lên/xuống)';
      return row;
    });
    const hidden = Math.max(0, rows.length - limit);
    if (!hidden) expanded.teams = false;
    const visible = rows.slice(0, expanded.teams ? rows.length : limit);
    const remaining = Math.max(0, limit - visible.length);
    const suggestedRows = otherTeams(suggested).slice(0, remaining).map(team => teamRow(team, stats));
    if (favs.length) suggestedRows[0]?.classList.add('is-first-suggested');
    list.replaceChildren(...recentRows, ...visible, ...suggestedRows);
    more.hidden = !hidden;
    more.setAttribute('aria-expanded', String(expanded.teams));
    slot(more, 'more', expanded.teams ? 'Thu gọn' : `Mở rộng (${hidden})`);
    more.setAttribute('aria-label', expanded.teams ? 'Thu gọn' : `Xem thêm ${hidden} đội yêu thích`);
    return box;
  }

  function renderGroup(kind, all, rowFn, isSelected, stats, unit) {
    const box = document.getElementById(kind === 'leagues' ? 'ltd-rail-leagues' : 'ltd-rail-teams');
    let visible = expanded[kind] ? all : all.slice(0, LIMIT[kind]);
    const selected = all.find(isSelected);
    if (selected && !visible.includes(selected)) visible.push(selected);
    box.querySelector('[data-slot="list"]').replaceChildren(...visible.map(entity => rowFn(entity, stats)));
    const hiddenCount = all.length - Math.min(all.length, LIMIT[kind]);
    const more = box.querySelector('.ltd-rail-more');
    more.hidden = hiddenCount <= 0;
    more.setAttribute('aria-expanded', String(expanded[kind]));
    slot(more, 'more', expanded[kind] ? 'Thu gọn' : `Xem thêm ${hiddenCount} ${unit}`);
  }

  function renderResults(stats) {
    const resultsBox = document.getElementById('ltd-rail-results');
    const body = document.getElementById('ltd-rail-results-body');
    const searching = query.length > 0;
    resultsBox.hidden = !searching;
    ['ltd-rail-quick', 'ltd-rail-leagues'].forEach(id => { document.getElementById(id).hidden = searching; });
    if (!searching) { body.replaceChildren(); return; }
    const leagues = searchEntities(state.config?.leagues || [], query, leagueSearchRank).slice(0, 5);
    const pool = favTeamPool();
    const teams = searchEntities(pool, query, teamSearchRank).slice(0, 8);
    const group = (title, rows) => {
      const el = tpl('tpl-rail-results-group');
      slot(el, 'title', title);
      el.querySelector('[data-slot="list"]').replaceChildren(...rows);
      return el;
    };
    const parts = [];
    if (leagues.length) parts.push(group('Giải đấu', leagues.map(league => leagueRow(league, stats))));
    if (teams.length) parts.push(group('Đội bóng', teams.map(team => teamRow(team, stats))));
    if (!parts.length) {
      const empty = tpl('tpl-rail-empty');
      empty.textContent = state.allTeamsLoading ? 'Đang tải danh sách đội...' : 'Không tìm thấy giải hoặc đội phù hợp.';
      parts.push(empty);
    }
    body.replaceChildren(...parts);
    body.querySelector('.ltd-rail-btn')?.classList.add('is-hinted');
  }

  function render() {
    frame = 0;
    if (!isOn() || !state.config) return;
    ensureBase();
    const stats = computeStats();
    const loading = !base.matches;
    rail.classList.toggle('is-loading', loading);
    rail.setAttribute('aria-busy', String(loading));
    renderQuick(stats);
    const allLeagues = state.config.leagues || [];
    const favRows = favLeagues.map(id => allLeagues.find(league => Number(league.id) === id)).filter(Boolean);
    const otherRows = allLeagues.filter(league => !isFavLeague(league.id));
    renderGroup('leagues', [...favRows, ...otherRows], (league, st) => {
      const row = leagueRow(league, st, true);
      if (favRows.length && otherRows[0] === league) row.classList.add('is-first-suggested');
      return row;
    }, league => leaguePressed(league.id), stats, 'giải');
    renderResults(stats);
    window.VDS?.renderTags?.(rail);
    // Đội yêu thích chưa có tên (ngoài danh sách đội nổi bật): tải danh mục đội một lần để hiện đúng tên
    if (!state.allTeams && !state.allTeamsLoading && !state.allTeamsError && state.favTeams.some(id => !(state.config.hotTeams || []).some(team => Number(team.id) === Number(id)))) {
      ensureAllTeams().then(ltdRailRender);
    }
    if (revealPending) { revealPending = false; revealActive(); }
  }

  // Giữ mục đang chọn trong tầm nhìn của cột trái (chỉ cuộn trong cột, không cuộn trang)
  let revealPending = false;
  function revealActive() {
    const scroller = rail.querySelector('.ltd-rail-scroll');
    const active = scroller?.querySelector('.ltd-rail-group .ltd-rail-btn.is-active');
    if (!active) return;
    const box = scroller.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const heading = active.closest('.ltd-rail-group').querySelector('.ltd-rail-heading');
    const visibleTop = Math.max(box.top, heading?.getBoundingClientRect().bottom ?? box.top);
    if (item.top < visibleTop) scroller.scrollBy({ top: item.top - visibleTop - 8, behavior: 'smooth' });
    else if (item.bottom > box.bottom) scroller.scrollBy({ top: item.bottom - box.bottom + 8, behavior: 'smooth' });
  }

  function ltdRailRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  /* ---------- Hành động (data-action) ---------- */
  function afterPick() {
    revealPending = true;
    if (query) setQuery('');
    // Cuộn tức thì: danh sách mới có thể ngắn hơn, cuộn mượt sẽ bị ngắt và cột trái dính bị đẩy lên
    scrollToScheduleTop(true);
  }

  function railPickAll() { scrollToScheduleTop(true); clearFilters(); afterPick(); }
  function railPickFav() {
    if (favoritesFilterActive()) return;
    scrollToScheduleTop(true);
    toggleFavoritesFilter();
    afterPick();
  }
  function railPickLeague(id) { scrollToScheduleTop(true);
    if (leaguePressed(id)) clearFilters();
    else { lastLeagueClick = { id: undefined, at: 0 }; selectLeagueTab(Number(id)); }
    afterPick();
  }
  function railPickTeam(id) { scrollToScheduleTop(true);
    const fromSearch = Boolean(query);
    applyTeamIds(!fromSearch && teamPressed(id) ? [] : [Number(id)], { keepDate: true, notifyFilter: true, fromSearch });
    afterPick();
  }
  async function playFavoriteStarBurst(star) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    star.classList.add('is-bursting');
    const animations = star.getAnimations({ subtree: true })
      .filter(animation => animation.animationName === 'ltd-favorite-star-burst');
    await Promise.allSettled(animations.map(animation => animation.finished));
    star.classList.remove('is-bursting');
  }

  function animateFavoriteTeamStar(id) {
    requestAnimationFrame(() => {
      const star = document.querySelector(`#ltd-rail-fav-list .ltd-rail-star.is-on[data-arg="${Number(id)}"]`);
      if (star && !star.classList.contains('is-bursting')) playFavoriteStarBurst(star);
    });
  }

  // Trong danh sách yêu thích: chọn một đội; bấm lại đội đó thì quay về tất cả đội yêu thích
  function railPickFavTeam(id) { scrollToScheduleTop(true);
    const favoriteGroup = !favoritesFilterActive() && teamPressed(id);
    applyTeamIds(favoriteGroup ? state.favTeams : [Number(id)], { keepDate: true, favoriteGroup, notifyFilter: true });
    afterPick();
    animateFavoriteTeamStar(id);
  }
  function railAddFav() { openTeamFilter('pick'); }
  function teamName(id) { return favTeamPool().find(team => Number(team.id) === Number(id))?.name || 'đội'; }
  function showToast(message, items, context = 'positive') {
    hideToast(true);
    const toast = managerVisible() ? managerToast : railToast;
    if (toast === railToast && filterIsMobile() && filterDialog.open) filterDialog.append(railToast);
    undoItems = items;
    toast.replaceChildren(H('vds-alert-toast', { context, dismissible: true, action: items.length ? 'Hoàn tác' : null }, message));
    window.vneToast.show(toast, () => { undoItems = []; });
  }
  function hideToast(immediate = false) {
    window.vneToast.close(railToast, immediate);
    window.vneToast.close(managerToast, immediate);
  }
  function railUndoFav() {
    const wasFiltering = favoritesFilterActive();
    const items = undoItems.slice().sort((a, b) => a.index - b.index);
    const restoreFavoriteFilter = items.some(item => item.restoreFilter);
    hideToast();
    if (items.some(item => item.league)) {
      items.forEach(({ id, index, add }) => {
        const at = favLeagues.indexOf(id);
        if (add) { if (at >= 0) favLeagues.splice(at, 1); return; }
        if (at < 0) favLeagues.splice(Math.min(index, favLeagues.length), 0, id);
      });
      saveFavLeagues();
      ltdRailRender();
      if (managerVisible()) renderManager();
      return;
    }
    items.forEach(({ id, index, add }) => {
      if (add) { state.favTeams = state.favTeams.filter(x => x !== id); return; }
      if (state.favTeams.includes(id)) return;
      state.favTeams.splice(Math.min(index, state.favTeams.length), 0, id);
    });
    saveFavTeams(state.favTeams);
    window.refreshFavMatches?.();
    renderLeagueTabs();
    // Đang lọc theo cả nhóm (đã lọc lại sau khi xoá): lọc lại theo danh sách đầy đủ để cụm không bị đóng
    if (wasFiltering || restoreFavoriteFilter) {
      applyTeamIds(state.favTeams, { keepDate: true, favoriteGroup: true });
    }
    if (managerVisible()) renderManager();
    ltdRailRender();
  }
  async function railToggleFav(id) {
    const wasFav = isFavTeam(id);
    if (wasFav && this?.matches?.('.ltd-rail-star')) {
      if (this.classList.contains('is-bursting')) return;
      const user = window.vneAuth?.user;
      await playFavoriteStarBurst(this);
      if (user !== window.vneAuth?.user || !isFavTeam(id)) return;
    }
    const index = state.favTeams.indexOf(Number(id));
    const name = teamName(id);
    const restoreFilter = wasFav && favoritesFilterActive() && state.favTeams.length === 1;
    if (!toggleFavTeam(id, { notify: false, afterLogin: () => railToggleFav(id) })) return;
    if (wasFav) showToast(`Đã bỏ theo dõi ${name}`, [{ id: Number(id), index, restoreFilter }], 'negative');
    else showToast(`Đã thêm ${name} vào đội yêu thích`, [{ id: Number(id), add: true }]);
    if (managerVisible()) renderManager();
    ltdRailRender();
    if (!wasFav) animateFavoriteTeamStar(id);
  }

  async function railToggleFavLeague(id) {
    id = Number(id);
    const was = isFavLeague(id);
    const name = leagueName(id);
    if (!was && !window.vneAuth?.loggedIn) {
      window.vneAuth?.requireLogin(() => { if (!isFavLeague(id)) railToggleFavLeague(id); }, 'favoriteLeague');
      return;
    }
    // core/actions.js truyền nút được bấm qua this.
    if (this?.matches?.('.ltd-rail-star')) {
      if (this.classList.contains('is-bursting')) return;
      const user = window.vneAuth?.user;
      await playFavoriteStarBurst(this);
      if (user !== window.vneAuth?.user || was !== isFavLeague(id)) return;
    }
    const index = favLeagues.indexOf(id);
    if (was) favLeagues.splice(index, 1); else favLeagues.push(id);
    saveFavLeagues();
    if (was) showToast(`Đã bỏ theo dõi ${name}`, [{ id, index, league: true }], 'negative');
    else showToast(`Đã thêm ${name} vào giải yêu thích`, [{ id, add: true, league: true }]);
    ltdRailRender();
  }
  function moveFavLeague(id, toIndex) {
    const from = favLeagues.indexOf(Number(id));
    const to = Math.max(0, Math.min(favLeagues.length - 1, toIndex));
    if (from < 0 || from === to) return;
    const [moved] = favLeagues.splice(from, 1);
    favLeagues.splice(to, 0, moved);
    saveFavLeagues();
    ltdRailRender();
  }

  /* ---------- Kéo thả đổi thứ tự đội / giải yêu thích ---------- */
  function moveFav(id, toIndex) {
    const from = state.favTeams.indexOf(Number(id));
    const to = Math.max(0, Math.min(state.favTeams.length - 1, toIndex));
    if (from < 0 || from === to) return;
    const [moved] = state.favTeams.splice(from, 1);
    state.favTeams.splice(to, 0, moved);
    saveFavTeams(state.favTeams);
    ltdRailRender();
  }
  let dragId = null;
  const rowOf = event => event.target.closest?.('.ltd-rail-fav-sub .is-sortable, #ltd-rail-leagues .is-sortable');
  const isLeagueRow = row => Boolean(row.closest('#ltd-rail-leagues'));
  let dragLeague = false;
  rail.addEventListener('dragstart', event => {
    const row = rowOf(event);
    if (!row) return;
    dragId = Number(row.dataset.id);
    dragLeague = isLeagueRow(row);
    row.classList.add('is-dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(dragId));
  });
  rail.addEventListener('dragover', event => {
    const row = rowOf(event);
    if (!row || dragId == null || isLeagueRow(row) !== dragLeague) return;
    event.preventDefault();
    rail.querySelectorAll('.is-drop-target').forEach(el => el.classList.remove('is-drop-target'));
    if (Number(row.dataset.id) !== dragId) row.classList.add('is-drop-target');
  });
  rail.addEventListener('drop', event => {
    const row = rowOf(event);
    if (!row || dragId == null) return;
    event.preventDefault();
    const id = dragId;
    dragId = null;
    if (isLeagueRow(row) !== dragLeague) return;
    if (dragLeague) moveFavLeague(id, favLeagues.indexOf(Number(row.dataset.id)));
    else moveFav(id, state.favTeams.indexOf(Number(row.dataset.id)));
  });
  rail.addEventListener('dragend', () => {
    dragId = null;
    rail.querySelectorAll('.is-dragging, .is-drop-target').forEach(el => el.classList.remove('is-dragging', 'is-drop-target'));
  });
  // Bàn phím: Alt + mũi tên lên/xuống trên hàng đội yêu thích
  rail.addEventListener('keydown', event => {
    const row = event.target.closest?.('.ltd-rail-fav-sub .is-sortable, #ltd-rail-leagues .is-sortable');
    if (!row || !event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const id = Number(row.dataset.id);
    const step = event.key === 'ArrowUp' ? -1 : 1;
    const scope = isLeagueRow(row) ? '#ltd-rail-leagues' : '.ltd-rail-fav-sub';
    if (isLeagueRow(row)) moveFavLeague(id, favLeagues.indexOf(id) + step);
    else moveFav(id, state.favTeams.indexOf(id) + step);
    rail.querySelector(`${scope} .is-sortable[data-id="${id}"] .ltd-rail-btn`)?.focus({ preventScroll: true });
  });
  function railToggleMore(kind) {
    expanded[kind] = !expanded[kind];
    render();
    if (kind === 'teams') {
      const list = document.getElementById('ltd-rail-fav-list');
      const more = list?.parentElement.querySelector('.ltd-rail-more');
      const target = expanded.teams ? list?.children[LIMIT.shown]?.querySelector('.ltd-rail-btn') : more;
      (target?.hidden ? list?.lastElementChild?.querySelector('.ltd-rail-btn') : target)?.focus({ preventScroll: true });
      return;
    }
    if (expanded[kind]) {
      // Đưa mục đầu tiên vừa mở vào tầm nhìn trong cột (cuộn riêng của cột trái)
      const rows = document.querySelectorAll(`#ltd-rail-${kind} .ltd-rail-item`);
      rows[LIMIT[kind] ?? LIMIT.shown]?.querySelector('.ltd-rail-btn')?.focus({ preventScroll: true });
      rows[LIMIT[kind] ?? LIMIT.shown]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /* ---------- Tìm kiếm + bàn phím ---------- */
  const input = () => rail.querySelector('.ltd-rail-search input');

  function setQuery(value) {
    const field = input();
    if (field && field.value !== value) field.value = value;
    document.getElementById('ltd-rail-clear').hidden = value.length === 0;
    query = normalizeSearch(value);
    rail.classList.toggle('is-searching', query.length > 0);
    render();
  }

  function railClearSearch() {
    setQuery('');
    input()?.focus({ preventScroll: true });
  }

  rail.addEventListener('input', event => {
    if (!event.target.matches('.ltd-rail-search input')) return;
    if (!state.allTeams && !state.allTeamsLoading) ensureAllTeams().then(ltdRailRender);
    setQuery(event.target.value);
  });

  rail.addEventListener('focusin', event => {
    if (event.target.matches('.ltd-rail-search input') && !state.allTeams && !state.allTeamsLoading) ensureAllTeams().then(ltdRailRender);
  });

  const visibleButtons = () => [...rail.querySelectorAll('.ltd-rail-btn')].filter(button => button.offsetParent !== null);

  rail.addEventListener('keydown', event => {
    const field = event.target.closest('.ltd-rail-search input');
    if (field) {
      if (event.key === 'Escape') {
        if (field.value) { event.preventDefault(); setQuery(''); } else field.blur();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        visibleButtons()[0]?.focus();
      } else if (event.key === 'Enter' && query) {
        event.preventDefault();
        visibleButtons()[0]?.click();
      }
      return;
    }
    if (!event.target.matches('.ltd-rail-btn')) return;
    const buttons = visibleButtons();
    const index = buttons.indexOf(event.target);
    const go = target => { if (target) { event.preventDefault(); target.focus(); target.scrollIntoView({ block: 'nearest' }); } };
    if (event.key === 'ArrowDown') go(buttons[index + 1]);
    else if (event.key === 'ArrowUp') go(index === 0 ? input() : buttons[index - 1]);
    else if (event.key === 'Home') go(buttons[0]);
    else if (event.key === 'End') go(buttons.at(-1));
    else if (event.key === 'Escape' && query) { event.preventDefault(); setQuery(''); input()?.focus(); }
  });

  // Phím "/" mở ô tìm của cột trái (khi không gõ ở ô khác)
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || !isOn()) return;
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const field = input();
    if (!field || !field.offsetParent) return; // ô tìm đang ẩn: không chặn phím "/"
    event.preventDefault();
    field.focus();
    field.select();
  });


  /* ---------- Quản lý yêu thích (nút Cài đặt cạnh ô tìm): đội + giải, kéo đổi thứ tự, nhắc đăng nhập / hướng dẫn ---------- */
  const manager = document.getElementById('ltd-fav-manager');
  const managerPanel = document.getElementById('ltd-fav-manager-panel');
  const managerBody = document.getElementById('ltd-fav-manager-body');
  const managerToast = document.getElementById('ltd-fav-manager-toast');
  const railToast = document.getElementById('ltd-rail-toast');
  const railToastHome = railToast.parentElement;
  for (const toast of [managerToast, railToast]) {
    toast.addEventListener('click', event => {
      if (event.target.closest('.vds-alert-toast__action')) railUndoFav();
    });
  }
  const managerField = () => document.getElementById('ltd-fav-manager-search');
  const filterDialog = document.getElementById('ltd-team-filter');
  filterDialog.addEventListener('close', () => {
    if (!filterDialog.open && railToast.parentElement === filterDialog) railToastHome.append(railToast);
  });
  const isFavoriteManagerInFilter = () => managerPanel.parentElement === filterDialog;
  const managerVisible = () => manager.open || isFavoriteManagerInFilter();
  let managerFromFilter = false;
  let managerEditing = false;
  let managerInitialTab = 'team';
  let managerSnapshot = '';
  const favSignature = () => JSON.stringify([state.favTeams, window.getFavoriteLeagueIds?.() || []]);
  let managerReturnFocus = null;

  function managerRow(kind, item, index, items) {
    const row = tpl('tpl-fav-manage-row');
    const id = Number(item.id);
    row.dataset.kind = kind;
    row.dataset.favId = String(id);
    row.dataset.teamId = String(id);
    const name = kind === 'league' ? (item.vnName || item.name) : item.name;
    slot(row, 'name', name);
    managerLogo(row, item, name);
    row.querySelector('.ltd-team-filter-grip').setAttribute('aria-label', `Đổi vị trí ${name}. Kéo, hoặc dùng mũi tên lên xuống`);
    const star = row.querySelector('.ltd-fav-manage-remove');
    star.setAttribute('aria-label', `Bỏ theo dõi ${name}`);
    star.title = `Bỏ theo dõi ${name}`;
    if (filterIsMobile() && managerEditing && items.length > 1) {
      if (mobileScheduleFavorites()) {
        star.hidden = true;
        star.before(H('vds-button-touch', {
          icon: 'ArrowAutofit__Up__Regular',
          'aria-label': `Đưa lên đầu ${name}`,
          title: 'Đưa lên đầu',
          'data-fav-act': 'move-top',
          disabled: index === 0
        }));
      }
      star.before(...[-1, 1].map(step => H('vds-button-touch', {
        icon: step === -1 ? 'Chevron__Up__Regular' : 'Chevron__Down__Regular',
        'aria-label': `${step === -1 ? 'Đưa lên' : 'Đưa xuống'} ${name}`,
        'data-fav-act': 'move', 'data-fav-step': step,
        disabled: index + step < 0 || index + step >= items.length
      })));
    }
    return row;
  }

  function managerSection(title, rows, emptyText, moreKey, hiddenCount, hint) {
    const section = tpl('tpl-fav-manage-section');
    slot(section, 'title', title);
    const list = section.querySelector('ul');
    if (hint && rows.length > 1) section.querySelector('.ltd-team-filter-section-header').after(H('p', { class: 'ltd-fav-manage-hint vds-text-article-paragraph-standard-regular-xs' }, hint));
    if (rows.length) list.append(...rows);
    else list.hidden = true;
    const empty = section.querySelector('[data-slot="empty"]');
    empty.hidden = rows.length > 0 || !emptyText;
    if (!empty.hidden) empty.append(emptyText);
    // Tạm ẩn tiêu đề khi khách chưa đăng nhập và chưa có mục nào
    if (!empty.hidden && !window.vneAuth?.loggedIn) section.querySelector('.ltd-team-filter-section-header').hidden = true;
    if (moreKey && hiddenCount > 0) {
      section.append(H('vds-button', { class: 'ltd-fav-manage-more', variant: 'uncontained', size: 'md', 'full-width': true, 'icon-right': 'Chevron__Down__Regular', 'data-fav-act': 'more', 'data-fav-more': moreKey }, `Xem thêm ${hiddenCount} ${moreKey === 'teams' ? 'đội' : 'giải'}`));
    }
    return section;
  }

  // Danh sách đang theo dõi: quá 3 mục thì chỉ hiện 3, có nút Xem thêm / Thu gọn.
  // Hàng ẩn vẫn nằm trong DOM (thuộc tính hidden) để thứ tự kéo thả luôn gồm đủ mục.
  const FOLD_LIMIT = 3;
  function foldFavList(section, key, open, noun) {
    const rows = [...section.querySelectorAll('ul > li')];
    if (rows.length <= FOLD_LIMIT) return;
    if (!open) rows.slice(FOLD_LIMIT).forEach(row => { row.hidden = true; });
    section.append(H('vds-button', { class: 'ltd-fav-manage-more', variant: 'uncontained', size: 'md', 'full-width': true, 'icon-right': open ? 'Chevron__Up__Regular' : 'Chevron__Down__Regular', 'data-fav-act': 'fold', 'data-fav-fold': key, 'aria-expanded': String(open) }, open ? 'Thu gọn' : `Xem thêm ${rows.length - FOLD_LIMIT} ${noun}`));
  }

  // Logo: không có ảnh thì dùng chữ cái đầu trong vòng tròn (không dùng khiên có dấu tích dễ bị hiểu là "đã xác minh")
  function managerLogo(row, item, name) {
    if (item.logo) { setTeamFilterLogo(row, item.logo); return; }
    const img = row.querySelector('img');
    img?.replaceWith(H('span', { class: 'ltd-fav-initial', 'aria-hidden': 'true' }, String(name || '?').trim().charAt(0).toUpperCase()));
  }

  // Tìm + lọc theo giải: dùng chung bộ tìm của app.js (searchEntities, teamSearchRank, leagueSearchRank)
  const mgr = { tab: 'team', query: '', league: null, moreTeams: false, moreLeagues: false, foldTeams: false };

  function searchManagerLeagues(leagues, query) {
    const matches = new Set(searchEntities(leagues, query, leagueSearchRank));
    return leagues.filter(league => matches.has(league));
  }
  const SHOWN_TEAMS = 8, SHOWN_LEAGUES = 6;
  function managerAddRow(kind, item) {
    const row = tpl('tpl-team-filter-row');
    const league = kind === 'league';
    const id = Number(item.id);
    const name = kind === 'league' ? (item.vnName || item.name) : item.name;
    const fav = kind === 'league' ? isFavLeague(id) : state.favTeams.map(Number).includes(id);
    row.dataset.kind = kind;
    row.dataset.favId = String(id);
    slot(row, 'name', name);
    managerLogo(row, item, name);
    row.classList.add('ltd-fav-row', 'is-add');
    const star = row.querySelector('.ltd-team-filter-star');
    const choice = row.querySelector('.ltd-team-filter-choice');
    choice.removeAttribute('data-action');
    choice.dataset.favAct = 'filter';
    const link = row.querySelector('.ltd-team-filter-page');
    link.setAttribute('href', league ? `/giai-dau/${encodeURIComponent(item.slug || '')}` : `/doi-bong/${toTeamSlug(name, id)}`);
    link.hidden = league && !item.slug;
    link.setAttribute('aria-label', `Xem thêm về ${name}`);
    link.textContent = 'Xem thêm';
    star.removeAttribute('data-action');
    star.dataset.favAct = 'toggle';
    star.setAttribute('icon', fav ? 'Star__Filled' : 'Star__Regular');
    star.setAttribute('aria-pressed', String(fav));
    star.setAttribute('aria-label', `${fav ? 'Bỏ theo dõi' : 'Theo dõi'} ${name}`);
    if (!league && !fav) star.setAttribute('title', 'Thêm đội yêu thích');
    return row;
  }
  const mgrChips = document.getElementById('ltd-fav-manager-leagues');
  function managerChips() {
    const box = mgrChips;
    if (!box) return;
    const searching = Boolean(normalizeSearch(mgr.query));
    const chip = (id, label, logo) => {
      const selected = !searching && mgr.league === id;
      const el = H('vds-selection-item-chip', { size: 'sm', selected, 'data-fav-chip': id === null ? '' : String(id) },
        id !== null ? H('img', { class: 'ltd-chip-logo', alt: '' }) : null, id !== null ? ' ' : null, label);
      if (id !== null && typeof setTeamFilterLogo === 'function') setTeamFilterLogo(el, logo);
      return el;
    };
    box.replaceChildren(chip(null, 'Đề xuất', ''), ...(state.config?.leagues || []).map(league => chip(Number(league.id), (typeof LEAGUE_CHIP_SHORT !== 'undefined' && LEAGUE_CHIP_SHORT[league.id]) || league.vnName || league.name, league.logo)));
    window.VDS?.renderTags?.(box);
  }

  function syncManagerTabs() {
    document.getElementById('ltd-fav-manager-title').textContent = mgr.tab === 'league' ? 'Giải đấu yêu thích' : 'Đội bóng';
    const tabs = document.getElementById('ltd-fav-manager-tabs');
    tabs?.querySelectorAll('[data-fav-tab]').forEach(tab => {
      const on = tab.dataset.favTab === mgr.tab;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-pressed', String(on));
    });
    if (mgrChips) mgrChips.hidden = mgr.tab === 'league';
    const mobile = filterIsMobile();
    const teamFooter = !mobile && isOn() && mgr.tab === 'team';
    managerPanel.querySelector('[data-fav-act="close"]').hidden = !mobile && !teamFooter;
    managerPanel.querySelector('[data-fav-act="apply"]').hidden = mgr.tab !== 'team' || !(mobile || isOn()) || state.favTeams.length === 0;
    managerPanel.querySelector('[data-fav-act="done"]').hidden = mobile || teamFooter;
    // Lưu thay đổi: chỉ ở mobile khi không có nút Hoàn thành; sáng đỏ khi danh sách yêu thích khác lúc mở
    const save = managerPanel.querySelector('[data-fav-act="save"]');
    save.hidden = !mobile || !managerPanel.querySelector('[data-fav-act="apply"]').hidden || mgr.tab === 'team';
    save.toggleAttribute('disabled', favSignature() === managerSnapshot);
  }

  const reorderFavoriteHint = 'Kéo biểu tượng chấm để đổi thứ tự';
  function syncHintBox(kind) {
    const box = tpl('tpl-fav-manage-sync-hint');
    if (window.vneAuth?.loggedIn) {
      box.querySelector('[data-fav-act="login"]').remove();
      slot(box, 'text', `Chọn ${kind} bạn muốn theo dõi.`);
    } else {
      slot(box, 'text', `để thêm ${kind} yêu thích và không bỏ lỡ lịch thi đấu, kết quả.`);
    }
    return box;
  }

  function sortManagerTeams(teams) {
    const ranks = new Map(suggestedTeams().map((team, index) => [Number(team.id), index]));
    const rank = team => ranks.get(Number(team.id)) ?? ranks.size;
    return teams.sort((a, b) => rank(a) - rank(b) || String(a.name).localeCompare(String(b.name), 'vi'));
  }

  function renderMobileScheduleManager() {
    const q = managerEditing ? '' : normalizeSearch(mgr.query);
    const searching = Boolean(q);
    const leagueTab = mgr.tab === 'league';
    const kind = mgr.tab;
    const noun = leagueTab ? 'giải' : 'đội';
    const fieldLabel = leagueTab ? 'Tìm giải đấu' : 'Tìm đội bóng';
    const field = managerField();
    field.setAttribute('placeholder', `${fieldLabel}…`);
    field.setAttribute('aria-label', fieldLabel);
    field.closest('.ltd-team-filter-search').hidden = managerEditing;
    syncManagerTabs();
    mgrChips.hidden = leagueTab || managerEditing;
    managerBody.before(mgrChips);

    const all = leagueTab ? state.config.leagues || [] : favTeamPool();
    const byId = new Map(all.map(item => [Number(item.id), item]));
    const ids = leagueTab ? favLeagues : state.favTeams;
    const saved = ids.map(id => byId.get(id) || { id, name: `${leagueTab ? 'Giải' : 'Đội'} #${id}` });
    let candidates = q || leagueTab || mgr.league !== null ? all : suggestedTeams();
    candidates = candidates.filter(item => !ids.includes(Number(item.id)));
    const inScope = item => searching || leagueTab || mgr.league === null || Number(item.leagueId) === mgr.league;
    candidates = candidates.filter(inScope);
    if (!leagueTab) sortManagerTeams(candidates);
    const searchable = [...saved.filter(inScope), ...candidates];
    const found = !q ? null : leagueTab ? searchManagerLeagues(searchable, q) : searchEntities(searchable, q, teamSearchRank);
    const matches = found ? found.filter(item => ids.includes(Number(item.id))) : saved;
    const available = found ? found.filter(item => !ids.includes(Number(item.id))) : candidates;
    const nodes = [];
    if (!leagueTab && !managerEditing) {
      const notice = teamCatalogNotice();
      if (notice) nodes.push(notice);
    }
    if (!searching || matches.length) {
      const title = searching ? 'Đã yêu thích' : leagueTab ? `Giải đang theo dõi · ${ids.length}` : `Đội đang theo dõi · ${ids.length}`;
      const emptyText = syncHintBox(leagueTab ? 'giải đấu' : 'đội bóng');
      const section = managerSection(title, matches.map((item, index) => managerRow(kind, item, index, matches)), emptyText);
      if (!leagueTab && !searching && !managerEditing) foldFavList(section, 'teams', mgr.foldTeams, noun);
      if (!searching && (ids.length > 1 || managerEditing)) {
        section.querySelector('.ltd-team-filter-section-header').append(H('vds-button-inline', {
          'icon-left': 'Edit__Regular', 'data-fav-act': 'edit', 'aria-pressed': String(managerEditing)
        }, managerEditing ? 'Xong sắp xếp' : 'Sắp xếp'));
      }
      nodes.push(section);
    }
    if (!managerEditing && (!searching || available.length)) {
      const section = managerSection(searching ? 'Chưa yêu thích' : `Thêm ${noun} yêu thích`, available.map(item => managerAddRow(kind, item)),
        `Không có ${noun} để thêm trong danh sách này.`);
      if (!searching) section.querySelector('.ltd-team-filter-section-header').classList.add('vds-visually-hidden');
      nodes.push(section);
    }
    if (searching && !matches.length && !available.length && (leagueTab || !state.allTeamsLoading)) {
      nodes.push(H('vds-alert-inline', { context: 'info' }, `Không tìm thấy ${noun} phù hợp.`));
    }
    managerBody.replaceChildren(...nodes);
    managerBody.setAttribute('aria-busy', String(!leagueTab && !managerEditing && state.allTeamsLoading));
  }

  function renderManager() {
    if (!manager || !state.config) return;
    managerPanel.querySelector('[data-fav-act="clear-search"]').hidden = !mgr.query;
    const scrollTop = managerBody.scrollTop;
    if (mobileScheduleFavorites() || isFavoriteManagerInFilter()) {
      renderMobileScheduleManager();
      window.VDS?.renderTags?.(managerPanel);
      managerBody.scrollTop = scrollTop;
      return;
    }
    managerField().closest('.ltd-team-filter-search').hidden = false;
    managerBody.removeAttribute('aria-busy');
    managerField().setAttribute('placeholder', 'Tìm đội bóng hoặc giải đấu…');
    managerField().setAttribute('aria-label', 'Tìm đội bóng hoặc giải đấu');
    const q = normalizeSearch(mgr.query);
    const allLeagues = state.config.leagues || [];
    const pool = favTeamPool();
    const poolById = new Map(pool.map(team => [Number(team.id), team]));

    // 3. Thêm đội yêu thích
    let candidates;
    if (!q && mgr.league !== null) candidates = pool.filter(team => Number(team.leagueId) === mgr.league);
    else candidates = q ? pool : suggestedTeams();
    candidates = sortManagerTeams([...candidates]);
    if (q) candidates = searchEntities(candidates, q, teamSearchRank);
    const favSet = new Set(state.favTeams.map(Number));
    candidates = candidates.filter(team => !favSet.has(Number(team.id)));
    const filtering = Boolean(q) || mgr.league !== null;
    // Hiện đủ đội, không còn nút "Xem thêm"
    const shownTeams = candidates;
    const addTeams = managerSection('Thêm đội yêu thích', shownTeams.map(team => managerAddRow('team', team)), filtering ? 'Không tìm thấy đội phù hợp.' : 'Đang tải danh sách đội…', 'teams', candidates.length - shownTeams.length);
    const addTeamsHeader = addTeams.querySelector('.ltd-team-filter-section-header');
    addTeamsHeader.classList.add('vds-visually-hidden');

    // 4. Thêm giải yêu thích
    const leagueList = allLeagues.filter(league => !isFavLeague(league.id));
    const shownLeagues = q ? searchManagerLeagues(leagueList, q) : leagueList;
    const addLeagues = managerSection('Thêm giải yêu thích', shownLeagues.map(league => managerAddRow('league', league)), 'Không tìm thấy giải phù hợp.');
    addLeagues.querySelector('.ltd-team-filter-section-header').classList.add('vds-visually-hidden');

    // 5. Danh sách đang theo dõi: kéo để sắp xếp
    const teams = state.favTeams.map(id => poolById.get(Number(id)) || { id, name: `Đội #${id}`, logo: '' });
    const leagues = favLeagues.map(id => allLeagues.find(league => Number(league.id) === id)).filter(Boolean);
    const reorderHint = filterIsMobile() ? null : reorderFavoriteHint;
    const teamSection = managerSection(`Đội đang theo dõi · ${teams.length}`, teams.map((item, index) => managerRow('team', item, index, teams)), syncHintBox('đội bóng'), null, 0, reorderHint);
    const leagueSection = managerSection(`Giải đang theo dõi · ${leagues.length}`, leagues.map((item, index) => managerRow('league', item, index, leagues)), syncHintBox('giải đấu'), null, 0, reorderHint);
    if (!(filterIsMobile() && managerEditing)) {
      foldFavList(teamSection, 'teams', mgr.foldTeams, 'đội');
    }
    if (filterIsMobile()) {
      [[teamSection, teams], [leagueSection, leagues]].forEach(([section, items]) => {
        if (items.length < 2) return;
        section.querySelector('.ltd-team-filter-section-header').append(H('vds-button-inline', {
          'icon-left': 'Edit__Regular', 'data-fav-act': 'edit', 'aria-pressed': String(managerEditing)
        }, managerEditing ? 'Xong sắp xếp' : 'Sửa'));
      });
    }
    teamSection.querySelector('ul').classList.add('is-sortable');
    leagueSection.querySelector('ul').classList.add('is-sortable');
    // Tự chuyển tab khi đang tìm mà tab hiện tại không có kết quả còn tab kia có
    if (q && !filterIsMobile()) {
      if (mgr.tab === 'team' && !shownTeams.length && shownLeagues.length) mgr.tab = 'league';
      else if (mgr.tab === 'league' && !shownLeagues.length && shownTeams.length) mgr.tab = 'team';
    }
    syncManagerTabs();
    const leagueTab = mgr.tab === 'league';
    if (!leagueTab && mgrChips) addTeamsHeader.after(mgrChips);
    managerBody.replaceChildren(...(leagueTab ? [leagueSection, addLeagues] : [teamSection, addTeams]));
    window.VDS?.renderTags?.(manager);
    managerBody.scrollTop = scrollTop;
  }

  function openMobileFavManager() {
    openFavManager(state.teamFilterMode === 'leagues' ? 'league' : 'team', true);
  }

  // Từ danh sách giải yêu thích: mở quản lý và vào thẳng chế độ sắp xếp
  function openMobileFavSort() {
    openMobileFavManager();
    managerBody.querySelector('[data-fav-act="edit"]')?.click();
  }

  let managerStarPending = false;

  function playManagerEmptyStar() {
    if (!managerStarPending || (mgr.tab === 'team' && state.allTeamsLoading)) return;
    managerStarPending = false;
    managerBody.querySelector('.ltd-fav-manage-empty:not([hidden]) .ltd-fav-manage-sync-hint > :first-child')
      ?.classList.add('ltd-fav-star-enter');
  }

  function syncManagerBack() {
    document.getElementById('ltd-fav-manager-back').hidden =
      !filterIsMobile() || !(managerEditing || (managerFromFilter && filterDialog.open));
  }

  function setManagerEditing(editing) {
    const host = managerPanel.closest('dialog');
    if (editing) host.style.setProperty('--ltd-fav-h', `${host.offsetHeight}px`);
    managerEditing = editing;
    host.classList.toggle('is-fav-editing', editing);
    syncManagerBack();
    renderManager();
    const nextFocus = managerBody.querySelector('[data-fav-act="edit"]') ||
      managerPanel.querySelector('[data-action="favManagerClose"]');
    nextFocus?.focus({ preventScroll: true });
  }

  function openFavManager(kind, fromFilter = false) {
    if (!manager || !state.config || managerVisible()) return;
    const inFilter = fromFilter && filterIsMobile() && (mobileScheduleFavorites() || state.teamFilterMode === 'favorites');
    managerFromFilter = fromFilter;
    managerReturnFocus = document.activeElement;
    managerSnapshot = favSignature();
    managerEditing = false;
    syncManagerBack();
    filterDialog.classList.remove('is-fav-editing');
    manager.classList.remove('is-fav-editing');
    if (inFilter) {
      filterDialog.append(managerPanel);
      filterDialog.classList.add('ltd-managing-favorites', 'ltd-fav-manager');
      filterDialog.setAttribute('aria-labelledby', 'ltd-fav-manager-title');
      hideUndoToast();
    } else manager.hidden = false;
    document.body.classList.add('is-scroll-locked');
    mgr.query = '';
    mgr.moreTeams = mgr.moreLeagues = mgr.foldTeams = false;
    mgr.tab = managerInitialTab = kind === 'league' ? 'league' : 'team';
    mgr.league = !mobileScheduleFavorites() && (state.config.leagues || []).some(item => Number(item.id) === Number(state.selectedLeague))
      ? Number(state.selectedLeague) : null;
    managerField().value = '';
    managerChips();
    renderManager();
    if (!inFilter) manager.showModal();
    ensureAllTeams();
    if (state.allTeamsLoading && mobileScheduleFavorites()) renderManager();
    managerStarPending = true;
    playManagerEmptyStar();
    const target = kind === 'league' || kind === 'team' ? managerBody.querySelector(`[data-fav-add="${kind}"]`)?.closest('section') : null;
    if (filterIsMobile()) managerBody.scrollTop = 0;
    else if (target) managerBody.scrollTop = target.offsetTop - managerBody.offsetTop;
    manager.tabIndex = -1;
    if (filterIsMobile()) managerPanel.querySelector('[data-action="favManagerClose"]')?.focus({ preventScroll: true });
    else (target?.querySelector('[data-fav-grip], [data-fav-add]') || manager).focus({ preventScroll: true });
  }
  function closeFavManager() {
    if (isFavoriteManagerInFilter()) { closeTeamFilter(); return; }
    if (!manager?.open) return;
    manager.close();
    manager.hidden = true;
    if (!managerFromFilter) document.body.classList.remove('is-scroll-locked');
    ltdRailRender();
    hideToast();
    if (filterIsMobile()) {
      if (managerFromFilter && state.teamFilterOpen) renderTeamFilter();
      const trigger = managerReturnFocus?.isConnected ? managerReturnFocus : document.querySelector('.ltd-team-search');
      trigger?.focus({ preventScroll: true });
    } else rail.querySelector('.ltd-rail-head-settings')?.focus({ preventScroll: true });
    managerReturnFocus = null;
  }

  function favManagerBack() {
    if (managerEditing) { setManagerEditing(false); return; }
    if (!isFavoriteManagerInFilter()) { closeFavManager(); return; }
    detachFavoriteManager();
    ltdRailRender();
    if (state.teamFilterMode === 'favorites' && !state.favTeams.length) teamFilterBack();
    else renderTeamFilter();
  }

  function detachFavoriteManager() {
    if (!isFavoriteManagerInFilter()) return;
    manager.append(managerPanel);
    filterDialog.classList.remove('ltd-managing-favorites', 'ltd-fav-manager');
    filterDialog.setAttribute('aria-labelledby', 'ltd-team-filter-title');
    managerReturnFocus = null;
    managerFromFilter = false;
    hideToast();
  }
  // Đăng nhập / đăng xuất: nạp lại đội + giải yêu thích từ localStorage rồi vẽ lại cột trái và popup quản lý
  window.addEventListener('vne-auth-change', () => {
    hideToast();
    hideUndoToast();
    favLeagues.splice(0, favLeagues.length, ...readFavoriteLeagues());
    state.favTeams.splice(0, state.favTeams.length, ...loadFavTeams());
    window.refreshFavMatches?.();
    ltdRailRender();
    if (filterIsMobile()) renderLeagueTabs();
    if (managerVisible()) renderManager();
    if (state.teamFilterOpen) renderTeamFilter();
  });
  window.addEventListener('storage', event => {
    if (event.key === FAV_LEAGUE_KEY || event.key === null) {
      favLeagues.splice(0, favLeagues.length, ...readFavoriteLeagues());
      if (filterIsMobile()) renderLeagueTabs();
      ltdRailRender();
    } else if (event.key !== FAV_STORAGE_KEY) return;
    if (managerVisible()) renderManager();
  });
  managerPanel.addEventListener('input', event => {
    if (event.target.id !== 'ltd-fav-manager-search') return;
    const wasSearching = Boolean(normalizeSearch(mgr.query));
    mgr.query = event.target.value;
    if (wasSearching !== Boolean(normalizeSearch(mgr.query))) managerChips();
    managerBody.scrollTop = 0;
    renderManager();
  });
  manager?.addEventListener('cancel', event => { event.preventDefault(); closeFavManager(); });
  manager?.addEventListener('click', event => {
    if (event.target === manager) closeFavManager();
  });
  managerPanel.addEventListener('click', async event => {
    const tabEl = event.target.closest?.('[data-fav-tab]');
    if (tabEl) {
      managerStarPending = false;
      managerEditing = false;
      managerPanel.closest('dialog').classList.remove('is-fav-editing');
      syncManagerBack();
      const tab = tabEl.dataset.favTab;
      mgr.query = managerField().value = '';
      mgr.league = null;
      mgr.tab = tab;
      managerChips();
      managerBody.scrollTop = 0;
      renderManager();
      return;
    }
    const chip = event.target.closest?.('[data-fav-chip]');
    if (chip) {
      mgr.query = managerField().value = '';
      mgr.league = chip.dataset.favChip === '' ? null : Number(chip.dataset.favChip);
      managerBody.scrollTop = 0;
      managerChips();
      renderManager();
      mgrChips.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      return;
    }
    const control = event.target.closest?.('[data-fav-act], [data-fav-add], [data-action="favManagerClose"]');
    if (!control) return;
    if (['close', 'apply', 'done', 'save'].includes(control.dataset.favAct)) {
      closeFavManager();
      if (control.dataset.favAct === 'apply' && (filterIsMobile() || isOn()) && mgr.tab === 'team' && state.favTeams.length) railPickFav();
      return;
    }
    if (control.dataset.favAct === 'filter') {
      const { favId, kind } = control.closest('.ltd-fav-row').dataset;
      const id = Number(favId);
      closeFavManager();
      if (kind === 'league') {
        lastLeagueClick = { id: undefined, at: 0 };
        selectLeagueTab(id);
      } else applyTeamIds([id], { keepDate: filterIsMobile(), notifyFilter: true });
      return;
    }
    if (control.dataset.favAct === 'clear-search') {
      mgr.query = managerField().value = '';
      mgr.league = null;
      mgr.tab = managerInitialTab;
      managerBody.scrollTop = 0;
      managerChips();
      renderManager();
      managerField().focus({ preventScroll: true });
      return;
    }
    if (control.dataset.favAct === 'edit') {
      setManagerEditing(!managerEditing);
      return;
    }
    if (control.dataset.favAct === 'move') {
      moveManagerRow(control.closest('.ltd-team-filter-row'), Number(control.dataset.favStep));
      return;
    }
    if (control.dataset.favAct === 'move-top') {
      const row = control.closest('.ltd-team-filter-row');
      const list = row.parentElement;
      list.prepend(row);
      commitManagerOrder(list, Number(row.dataset.favId), -1);
      return;
    }
    if (control.dataset.favAct === 'fold') {
      mgr.foldTeams = !mgr.foldTeams;
      renderManager();
      return;
    }
    if (control.dataset.favAct === 'more') {
      if (control.dataset.favMore === 'teams') mgr.moreTeams = true; else mgr.moreLeagues = true;
      renderManager();
      return;
    }
    if (['toggle', 'remove'].includes(control.dataset.favAct)) {
      if (control.classList.contains('is-bursting')) return;
      const row = control.closest('.ltd-team-filter-row');
      const { favId, kind } = row.dataset;
      const id = Number(favId);
      // Hàng có thể đổi vị trí hoặc biến mất khi cập nhật danh sách.
      if (window.vneAuth?.loggedIn && kind === 'team') await playFavoriteStarBurst(control);
      if (filterIsMobile()) toggleMobileFavorite(kind, id);
      else if (kind === 'league') {
        railToggleFavLeague(id);
        renderManager();
      } else railToggleFav(id);
      return;
    }
    if (control.matches('[data-action="favManagerClose"]')) return; // core/actions.js
    if (control.dataset.favAct === 'login') {
      // Giữ nguyên panel và bộ lọc dưới popup đăng nhập, không mở lại từ đầu.
      const scrollTop = managerBody.scrollTop;
      window.vneAuth?.login({
        reason: window.vneAuth.loggedIn ? 'account' : 'favorites',
        switchAccount: true,
        onSuccess: () => {
          renderManager();
          managerBody.scrollTop = scrollTop;
          managerPanel.querySelector('[data-action="favManagerClose"]')?.focus({ preventScroll: true });
        }
      });
      return;
    }
    if (control.dataset.favAdd) {
      const kind = control.dataset.favAdd;
      closeFavManager();
      if (kind === 'team') openTeamFilter('pick');
      else openTeamFilter('leagues');
      return;
    }
  });

  function toggleMobileFavorite(kind, id) {
    if (kind === 'league') railToggleFavLeague(id);
    else {
      const index = state.favTeams.indexOf(id);
      const name = teamName(id);
      const restoreFilter = favoritesFilterActive();
      if (!toggleFavTeam(id, { notify: !mobileScheduleFavorites(), afterLogin: () => toggleMobileFavorite(kind, id) })) return;
      showToast(index < 0 ? `Đã theo dõi ${name}` : `Đã bỏ theo dõi ${name}`, [{ id, index, add: index < 0, restoreFilter }], index < 0 ? 'positive' : 'negative');
    }
    if (managerVisible()) {
      renderManager();
      const target = managerBody.querySelector(`[data-kind="${kind}"][data-fav-id="${id}"] .ltd-team-filter-star`);
      (target || managerPanel.querySelector('[data-action="favManagerClose"]'))?.focus({ preventScroll: true });
    }
  }

  function moveManagerRow(row, step) {
    const list = row.parentElement;
    const neighbor = step < 0 ? row.previousElementSibling : row.nextElementSibling;
    if (!neighbor || neighbor.hidden) return;
    list.insertBefore(step < 0 ? row : neighbor, step < 0 ? neighbor : row);
    commitManagerOrder(list, Number(row.dataset.favId), step);
  }

  // Kéo thả (pointer: chuột + cảm ứng) và bàn phím (↑/↓ trên tay nắm) cho cả hai danh sách
  function commitManagerOrder(list, focusId, step) {
    const ids = [...list.children].map(row => Number(row.dataset.favId));
    const league = list.children[0]?.dataset.kind === 'league';
    const current = league ? favLeagues : state.favTeams;
    const next = ids.concat(current.filter(id => !ids.includes(Number(id))));
    if (next.every((id, i) => id === Number(current[i]))) return;
    if (league) { favLeagues.splice(0, favLeagues.length, ...next); saveFavLeagues(); }
    else { state.favTeams = next; saveFavTeams(next); }
    ltdRailRender();
    renderManager();
    requestAnimationFrame(() => {
      const row = managerBody.querySelector(`[data-kind="${league ? 'league' : 'team'}"][data-fav-id="${focusId}"]`);
      const control = row?.querySelector(`[data-fav-step="${step}"]:not(:disabled)`) ||
        row?.querySelector('[data-fav-step]:not(:disabled), .ltd-team-filter-grip');
      control?.focus({ preventScroll: true });
      if (mobileScheduleFavorites()) row?.scrollIntoView({ block: 'nearest' });
    });
  }
  let managerDrag = null;
  manager?.addEventListener('pointerdown', event => {
    const grip = event.target.closest?.('[data-fav-grip]');
    if (!grip || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const row = grip.closest('.ltd-team-filter-row');
    managerDrag = { row, list: row.parentElement, grip, id: event.pointerId };
    try { grip.setPointerCapture(event.pointerId); } catch (e) { /* con trỏ không còn hoạt động */ }
    row.classList.add('is-dragging');
    event.preventDefault();
  });
  manager?.addEventListener('pointermove', event => {
    if (!managerDrag || event.pointerId !== managerDrag.id) return;
    const { row, list } = managerDrag;
    const y = event.clientY;
    const before = [...list.children].filter(item => item !== row).find(item => { const box = item.getBoundingClientRect(); return y < box.top + box.height / 2; }) || null;
    if (before ? row.nextElementSibling !== before : row !== list.lastElementChild) list.insertBefore(row, before);
    const box = managerBody.getBoundingClientRect();
    if (y < box.top + 40) managerBody.scrollTop -= 12; else if (y > box.bottom - 40) managerBody.scrollTop += 12;
  });
  const endManagerDrag = event => {
    if (!managerDrag || event.pointerId !== managerDrag.id) return;
    const { row, list, grip } = managerDrag;
    managerDrag = null;
    row.classList.remove('is-dragging');
    try { grip.releasePointerCapture(event.pointerId); } catch (e) { /* đã nhả */ }
    if (event.type === 'pointercancel') renderManager(); else commitManagerOrder(list, Number(row.dataset.favId));
  };
  manager?.addEventListener('pointerup', endManagerDrag);
  manager?.addEventListener('pointercancel', endManagerDrag);
  manager?.addEventListener('keydown', event => {
    const grip = event.target.closest?.('[data-fav-grip]');
    if (!grip || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const row = grip.closest('.ltd-team-filter-row');
    const list = row.parentElement;
    if (event.key === 'ArrowUp' && row.previousElementSibling) list.insertBefore(row, row.previousElementSibling);
    else if (event.key === 'ArrowDown' && row.nextElementSibling) list.insertBefore(row.nextElementSibling, row);
    else return;
    commitManagerOrder(list, Number(row.dataset.favId));
  });

  desktop.addEventListener('change', () => {
    renderLeagueTabs();
    if (isFavoriteManagerInFilter() && !mobileScheduleFavorites()) detachFavoriteManager();
    if (managerVisible()) renderManager();
    ltdRailRender();
  });
  window.addEventListener('resize', () => { if (isOn() && !rail.querySelector('.ltd-rail-item')) ltdRailRender(); });
  window.refreshFavoriteManager = () => {
    if (!managerVisible()) return;
    renderManager();
    playManagerEmptyStar();
  };
  Object.assign(window, { openMobileFavSort, ltdRailRender, railClearSearch, railPickAll, railPickFav, railPickLeague, railPickTeam, railPickFavTeam, railAddFav, railToggleFav, railToggleFavLeague, railToggleMore, railUndoFav, getFavoriteLeagueIds: () => [...favLeagues], openMobileFavManager, openFavManager, closeFavManager, favManagerClose: closeFavManager, favManagerBack, isFavoriteManagerInFilter, detachFavoriteManager });
  ltdRailRender();
})();
