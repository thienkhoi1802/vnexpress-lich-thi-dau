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
  const LIMIT = { leagues: 10, teams: 8, favs: 3 };
  const expanded = { leagues: false, teams: false, favs: false };
  const base = { key: '', matches: null, promise: null };
  let query = '';
  let editMode = false; // chế độ Sửa danh sách Đội yêu thích (xoá, kéo thả đổi thứ tự)
  let undoItems = [];
  let toastTimer = 0;
  let frame = 0;

  /* ---------- Dữ liệu nền: toàn bộ trận của chế độ đang xem (không theo bộ lọc) ---------- */
  function baseKey() {
    return state.currentMode === 'past' ? `past|${TODAY_DATE}|${state.schedule.pastDays}` : `future|${TODAY_DATE}`;
  }

  function fetchPastBase() {
    // Cùng tham số + khoá cache với resultWindowMatches() khi không lọc: dùng chung một request
    const params = new URLSearchParams({ view: 'results' });
    params.set('from', addDaysIso(TODAY_DATE, -state.schedule.pastDays));
    params.set('to', TODAY_DATE);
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

  function railItem({ name, sub, logo, icon, count, pressed, action, arg, live, label }) {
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
    button.setAttribute('aria-label', label || [name, sub, count ? `${count} trận` : ''].filter(Boolean).join(', '));
    return item;
  }

  function leagueSub(stat) {
    if (!stat) return { sub: '' };
    if (stat.live) return { sub: `${stat.live} trận đang diễn ra`, live: true };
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

  function leagueRow(league, stats) {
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
    return item;
  }

  function teamRow(team, stats, favRow) {
    const id = Number(team.id);
    const { sub, live, label } = teamSub(stats.teams.get(scheduleTeamId(id)));
    const item = railItem({ name: team.name, sub: sub || team.country, live, logo: team.logo, pressed: teamPressed(id) && !(favRow && favoritesFilterActive()), action: favRow ? 'railPickFavTeam' : 'railPickTeam', arg: id,
      label: [team.name, label || sub || team.country].filter(Boolean).join(', ') });
    const fav = isFavTeam(id);
    const star = tpl('tpl-rail-star');
    star.setAttribute('data-arg', String(id));
    star.setAttribute('aria-pressed', String(fav));
    star.setAttribute('aria-label', fav ? `Bỏ theo dõi ${team.name}` : `Theo dõi ${team.name}`);
    star.title = star.getAttribute('aria-label');
    star.classList.toggle('is-on', fav);
    star.querySelector('vds-icon').setAttribute('name', fav ? 'Star__Filled__16' : 'Star__Regular__16');
    item.append(star);
    item.classList.add('has-star');
    return item;
  }

  function teamPool() {
    const pool = new Map();
    const add = team => { if (team && Number(team.id) > 0 && !pool.has(Number(team.id))) pool.set(Number(team.id), team); };
    favTeamPool().filter(team => isFavTeam(team.id)).forEach(add);
    (state.config?.hotTeams || []).forEach(add);
    return [...pool.values()];
  }

  /* ---------- Từng khối ---------- */
  function renderQuick(stats) {
    // Theo đúng thứ tự người dùng sắp xếp (state.favTeams), không theo thứ tự danh sách đội của hệ thống
    const pool = new Map(favTeamPool().map(team => [Number(team.id), team]));
    const favs = state.favTeams.map(id => pool.get(Number(id))).filter(Boolean);
    if (!favs.length) editMode = false;
    const favNames = favs.map(team => team.name).join(', ');
    const liveSub = stats.totals.live ? { sub: `${stats.totals.live} trận đang diễn ra`, live: true } : { sub: `Mọi giải · ${dayLabel(stats.day)}` };
    const favItem = railItem({ name: favs.length ? 'Đội yêu thích' : 'Thêm đội yêu thích', sub: favs.length ? favNames : 'Chọn đội để theo dõi', icon: favs.length ? 'Star__Filled__16' : 'Add__Regular__16', count: favs.length || null,
      pressed: favoritesFilterActive(), action: 'railPickFav', label: favs.length ? `Đội yêu thích: ${favNames}` : 'Thêm đội yêu thích để theo dõi' });
    // Đang chọn riêng một đội yêu thích: mục cha giữ trạng thái "chứa mục đang chọn" (nền xám + line xám)
    favItem.querySelector('.ltd-rail-btn').classList.toggle('is-parent-active', favs.length > 0 && !favoritesFilterActive() && favs.some(team => teamPressed(team.id)));
    if (favs.length) {
      favItem.append(tpl('tpl-rail-head-add'));
      favItem.classList.add('has-head-add');
    }
    document.getElementById('ltd-rail-quick').replaceChildren(
      railItem({ name: isPast() ? 'Tất cả kết quả' : 'Tất cả trận', ...liveSub, icon: 'List__Regular__16', count: stats.totals.day, pressed: filterIdle(), action: 'railPickAll' }),
      favItem,
      ...(favs.length && (favoritesFilterActive() || favs.some(team => teamPressed(team.id))) ? [favSubList(favs, stats)] : []));
  }

  // Đội yêu thích đang được chọn: liệt kê các đội đã chọn, quá LIMIT.favs thì có nút Xem thêm
  function favSubList(favs, stats) {
    const box = tpl('tpl-rail-fav-sub');
    const collapsible = favs.length > LIMIT.favs + 1; // chỉ ẩn khi còn ≥ 2 đội, tránh nút "Xem thêm 1 đội"
    const more = box.querySelector('.ltd-rail-more:not(.ltd-rail-edit)');
    const edit = box.querySelector('.ltd-rail-edit');
    const list = box.querySelector('[data-slot="list"]');
    if (editMode) {
      list.replaceChildren(...favs.map(editRow));
      list.classList.add('is-editing');
      more.hidden = true;
    } else {
      const visible = expanded.favs || !collapsible ? favs : favs.slice(0, LIMIT.favs);
      list.replaceChildren(...visible.map(team => teamRow(team, stats, true)));
      const hiddenCount = favs.length - LIMIT.favs;
      more.hidden = !collapsible;
      more.setAttribute('aria-expanded', String(expanded.favs));
      slot(more, 'more', expanded.favs ? 'Thu gọn' : `Xem thêm ${hiddenCount} đội`);
    }
    // Nút Sửa chỉ hiện khi nhóm có nhiều đội (hoặc đang ở chế độ Sửa để còn nút Xong)
    edit.hidden = !(editMode || favs.length > LIMIT.favs);
    edit.setAttribute('aria-pressed', String(editMode));
    edit.querySelector('vds-icon').setAttribute('name', editMode ? 'Check__Regular__16' : 'Edit__Regular__16');
    slot(edit, 'edit', editMode ? 'Xong' : 'Sửa danh sách');
    return box;
  }

  function editRow(team) {
    const id = Number(team.id);
    const row = tpl('tpl-rail-edit-row');
    row.dataset.id = String(id);
    const image = row.querySelector('[data-slot="logo"]');
    if (team.logo) { image.setAttribute('data-fallback-fn', 'railLogoFallback'); image.src = team.logo; }
    else { image.replaceWith(H('vds-icon', { name: 'SportSoccer__Regular__16', size: '16', 'aria-hidden': 'true' })); row.querySelector('[data-slot="logo-box"]').classList.add('is-icon'); }
    slot(row, 'name', team.name).title = team.name;
    row.querySelector('[data-slot="handle"]').setAttribute('aria-label', `Đổi thứ tự ${team.name}`);
    const remove = row.querySelector('[data-slot="remove"]');
    remove.setAttribute('data-arg', String(id));
    remove.setAttribute('aria-label', `Bỏ theo dõi ${team.name}`);
    remove.title = remove.getAttribute('aria-label');
    return row;
  }

  function renderGroup(kind, all, rowFn, isSelected, stats, unit) {
    const box = document.getElementById(kind === 'leagues' ? 'ltd-rail-leagues' : 'ltd-rail-teams');
    let visible = expanded[kind] ? all : all.slice(0, LIMIT[kind]);
    const selected = all.find(isSelected);
    if (selected && !visible.includes(selected)) visible = [...visible, selected]; // mục đang chọn luôn hiện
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
    ['ltd-rail-quick', 'ltd-rail-leagues', 'ltd-rail-teams'].forEach(id => { document.getElementById(id).hidden = searching; });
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
    const meta = loading || isPast() ? '' : `${dayLabel(stats.day).toLowerCase()}`;
    ['ltd-rail-leagues', 'ltd-rail-teams'].forEach(id => slot(document.getElementById(id), 'meta', id === 'ltd-rail-leagues' ? meta : ''));
    renderGroup('leagues', state.config.leagues || [], leagueRow, league => leaguePressed(league.id), stats, 'giải');
    const teams = teamPool();
    if (state.selectedTeam != null && !teams.some(team => teamPressed(team.id))) {
      const meta = state.selectedTeamMeta || favTeamPool().find(team => teamPressed(team.id));
      if (meta) teams.unshift(meta);
    }
    renderGroup('teams', teams, teamRow, team => teamPressed(team.id), stats, 'đội');
    renderResults(stats);
    window.VDS?.renderTags?.(rail);
    // Đội yêu thích chưa có tên (ngoài danh sách đội nổi bật): tải danh mục đội một lần để hiện đúng tên
    if (!state.allTeams && !state.allTeamsLoading && !state.allTeamsError && state.favTeams.some(id => !(state.config.hotTeams || []).some(team => Number(team.id) === Number(id)))) {
      ensureAllTeams().then(ltdRailRender);
    }
    if (railToTop) { railToTop = false; rail.querySelector('.ltd-rail-scroll')?.scrollTo({ top: 0, behavior: 'instant' }); }
    if (revealPending) { revealPending = false; revealActive(); }
  }

  // Giữ mục đang chọn trong tầm nhìn của cột trái (chỉ cuộn trong cột, không cuộn trang)
  let revealPending = false;
  // Chọn đội trong cụm Đội yêu thích: đưa cột trái về đầu để thấy mục cha cùng đội đang chọn (không bị cuộn lệch)
  let railToTop = false;
  function revealActive() {
    const scroller = rail.querySelector('.ltd-rail-scroll');
    const active = scroller?.querySelector('.ltd-rail-group .ltd-rail-btn.is-active');
    if (!active) return;
    const box = scroller.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.top < box.top) scroller.scrollBy({ top: item.top - box.top - 8, behavior: 'smooth' });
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
  function railPickFav() { scrollToScheduleTop(true); toggleFavoritesFilter(); afterPick(); }
  function railPickLeague(id) { scrollToScheduleTop(true);
    if (leaguePressed(id)) clearFilters();
    else { lastLeagueClick = { id: undefined, at: 0 }; selectLeagueTab(Number(id)); }
    afterPick();
  }
  function railPickTeam(id) { scrollToScheduleTop(true);
    if (teamPressed(id)) clearTeamFilter();
    else applyTeamIds([Number(id)]);
    afterPick();
  }
  // Trong danh sách yêu thích: chọn một đội; bấm lại đội đó thì quay về tất cả đội yêu thích
  function railPickFavTeam(id) { scrollToScheduleTop(true); railToTop = true;
    if (teamPressed(id)) applyTeamIds(state.favTeams);
    else applyTeamIds([Number(id)]);
    afterPick();
  }
  function railAddFav() { openTeamFilter('pick'); }
  function teamName(id) { return favTeamPool().find(team => Number(team.id) === Number(id))?.name || 'đội'; }
  function showToast(message, items) {
    const toast = document.getElementById('ltd-rail-toast');
    if (!toast) return;
    undoItems = items;
    toast.replaceChildren(
      H('vds-alert-toast', { context: 'positive' }, message),
      ...(items.length ? [H('vds-button-inline', { 'data-action': 'railUndoFav' }, 'Hoàn tác')] : [])
    );
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    const toast = document.getElementById('ltd-rail-toast');
    if (toast) toast.hidden = true;
    undoItems = [];
  }
  function railUndoFav() {
    const items = undoItems.slice().sort((a, b) => a.index - b.index);
    hideToast();
    items.forEach(({ id, index }) => {
      if (state.favTeams.includes(id)) return;
      state.favTeams.splice(Math.min(index, state.favTeams.length), 0, id);
    });
    saveFavTeams(state.favTeams);
    renderLeagueTabs();
    // Đang lọc theo cả nhóm (đã lọc lại sau khi xoá): lọc lại theo danh sách đầy đủ để cụm không bị đóng
    if (editMode && state.favTeams.length) applyTeamIds(state.favTeams);
    ltdRailRender();
  }
  function railToggleFav(id) {
    // Bỏ theo dõi một đội khi cụm Đội yêu thích đang mở: thu gọn cụm (thoát bộ lọc yêu thích)
    const wasFav = isFavTeam(id);
    const index = state.favTeams.indexOf(Number(id));
    const name = teamName(id);
    const collapse = wasFav && !query && (favoritesFilterActive() || teamPressed(id));
    toggleFavTeam(id);
    if (wasFav) showToast(`Đã bỏ theo dõi ${name}`, [{ id: Number(id), index }]);
    if (collapse) {
      // Chỉ bỏ lọc đội: giữ nguyên ngày, trạng thái, phạm vi và vị trí cuộn (không đặt lại như bấm Tất cả trận)
      expanded.favs = false;
      state.selectedTeams = [];
      state.selectedTeam = null;
      state.selectedTeamMeta = null;
      state.favMode = false;
      renderSidebarFilters();
      loadFixtures();
      return;
    }
    ltdRailRender();
  }

  /* ---------- Chế độ Sửa: xoá + kéo thả đổi thứ tự ---------- */
  function railToggleEdit() {
    editMode = !editMode;
    render();
    rail.querySelector('.ltd-rail-edit')?.focus({ preventScroll: true });
  }
  function railRemoveFav(id) {
    const wasFavFilter = favoritesFilterActive();
    const index = state.favTeams.indexOf(Number(id));
    const name = teamName(id);
    toggleFavTeam(id);
    showToast(`Đã bỏ theo dõi ${name}`, [{ id: Number(id), index }]);
    if (!state.favTeams.length) {
      editMode = false;
      expanded.favs = false;
      state.selectedTeams = [];
      state.selectedTeam = null;
      state.selectedTeamMeta = null;
      state.favMode = false;
      renderSidebarFilters();
      loadFixtures();
      return;
    }
    if (wasFavFilter) applyTeamIds(state.favTeams); // lọc lại theo danh sách còn lại
    ltdRailRender();
  }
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
  const rowOf = event => event.target.closest?.('.ltd-rail-edit-row');
  rail.addEventListener('dragstart', event => {
    const row = rowOf(event);
    if (!row) return;
    dragId = Number(row.dataset.id);
    row.classList.add('is-dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(dragId));
  });
  rail.addEventListener('dragover', event => {
    const row = rowOf(event);
    if (!row || dragId == null) return;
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
    moveFav(id, state.favTeams.indexOf(Number(row.dataset.id)));
  });
  rail.addEventListener('dragend', () => {
    dragId = null;
    rail.querySelectorAll('.is-dragging, .is-drop-target').forEach(el => el.classList.remove('is-dragging', 'is-drop-target'));
  });
  // Bàn phím: đứng ở tay cầm, mũi tên lên/xuống đổi thứ tự
  rail.addEventListener('keydown', event => {
    const handle = event.target.closest?.('.ltd-rail-handle');
    if (!handle || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const id = Number(handle.closest('.ltd-rail-edit-row').dataset.id);
    moveFav(id, state.favTeams.indexOf(id) + (event.key === 'ArrowUp' ? -1 : 1));
    rail.querySelector(`.ltd-rail-edit-row[data-id="${id}"] .ltd-rail-handle`)?.focus({ preventScroll: true });
  });
  function railToggleMore(kind) {
    expanded[kind] = !expanded[kind];
    render();
    if (expanded[kind]) {
      // Đưa mục đầu tiên vừa mở vào tầm nhìn trong cột (cuộn riêng của cột trái)
      const rows = document.querySelectorAll(`#ltd-rail-${kind} .ltd-rail-item`);
      rows[LIMIT[kind]]?.querySelector('.ltd-rail-btn')?.focus({ preventScroll: true });
      rows[LIMIT[kind]]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /* ---------- Tìm kiếm + bàn phím ---------- */
  const input = () => rail.querySelector('.ltd-rail-search input');

  function setQuery(value) {
    const field = input();
    if (field && field.value !== value) field.value = value;
    query = normalizeSearch(value);
    rail.classList.toggle('is-searching', query.length > 0);
    render();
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

  desktop.addEventListener('change', ltdRailRender);
  window.addEventListener('resize', () => { if (isOn() && !rail.querySelector('.ltd-rail-item')) ltdRailRender(); });
  Object.assign(window, { ltdRailRender, railPickAll, railPickFav, railPickLeague, railPickTeam, railPickFavTeam, railAddFav, railToggleFav, railToggleMore, railToggleEdit, railRemoveFav, railUndoFav });
  ltdRailRender();
})();
