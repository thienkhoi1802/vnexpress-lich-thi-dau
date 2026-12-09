(() => {
  'use strict';

  // Banner ADS mobile: mỗi lần tải lại luôn bắt đầu từ đầu trang để user thấy banner
  if (document.querySelector('.ltd-top-ad')) {
    try { window.history.scrollRestoration = 'manual'; } catch (error) { /* bỏ qua */ }
    if (window.matchMedia('(max-width: 768px)').matches) window.scrollTo(0, 0);
  }

  const header = document.querySelector('.ltd-site-header');
  if (!header) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.revealFootballDate = (strip, active = strip.querySelector('[aria-current="date"]')) => {
    if (!active || !strip.clientWidth) return;
    const today = strip.classList.contains('results-date-strip') ? strip.querySelector('.is-today') : null;
    if (active === today) {
      strip.scrollTo({ left: strip.scrollWidth, behavior: 'instant' });
      return;
    }
    const bounds = strip.getBoundingClientRect();
    const button = active.getBoundingClientRect();
    const right = today?.getBoundingClientRect().left ?? bounds.right;
    const delta = button.left < bounds.left ? button.left - bounds.left : Math.max(0, button.right - right);
    if (delta) strip.scrollBy({ left: delta, behavior: 'instant' });
  };
  window.scrollFootballPageToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };

  const detailPage = document.body.matches('.page--doi-bong, .page--giai-dau, .page--tran-dau');
  if (detailPage) {
    const body = document.body;
    const measureHeader = () => body.style.setProperty('--football-header-height', `${header.offsetHeight}px`);
    new ResizeObserver(measureHeader).observe(header);
    measureHeader();

    const revealHeader = () => body.classList.remove('is-football-header-hidden');
    let lastScrollY = Math.max(0, window.scrollY);
    window.addEventListener('scroll', () => {
      const scrollY = Math.max(0, window.scrollY);
      if (scrollY === 0 || scrollY < lastScrollY) revealHeader();
      else if (scrollY > lastScrollY && !header.querySelector(':focus-visible')) {
        body.classList.add('is-football-header-hidden');
      }
      lastScrollY = scrollY;
    }, { passive: true });
    header.addEventListener('focusin', revealHeader);

    const detailBanner = document.querySelector('body > .vne-league-banner');
    if (detailBanner) window.scrollToFootballDateSection = (section, controls, behavior = 'smooth') => {
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const topWithBanner = sectionTop - (controls?.offsetHeight || 0) - detailBanner.offsetHeight;
      const topWithBoth = topWithBanner - header.offsetHeight;
      const top = topWithBoth > window.scrollY ? topWithBanner : topWithBoth;
      window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion.matches ? 'instant' : behavior });
    };
  }

  if (document.body.classList.contains('page--lich-thi-dau')) return;

  const panel = document.getElementById('ltd-notifications');
  const toggle = document.getElementById('ltd-notifications-toggle');
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  header.querySelectorAll('.ltd-header-search-shortcut').forEach(shortcut => {
    shortcut.textContent = isMac ? '⌘ D' : 'Ctrl D';
  });

  const searchTemplate = document.getElementById('tpl-header-search');
  let searchDialog, searchTrigger, searchCatalog, searchConfig, showAllTeams = false;
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const teamSlug = team => `${normalize(team.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'doi-bong'}-${team.id}`;
  function renderSearch() {
    if (!searchCatalog) return;
    const query = normalize(document.getElementById('ltd-search-query').value).trim();
    let favorites = [];
    try { const stored = JSON.parse(localStorage.getItem('vne_fav_teams') || '[]'); if (Array.isArray(stored)) favorites = stored.map(Number); } catch (error) { /* Bộ nhớ không khả dụng */ }
    const matches = item => normalize(`${item.name} ${item.country || ''} ${(item.names || []).join(' ')}`).includes(query);
    const teams = searchCatalog.filter(item => item.kind === 'team');
    const favoriteTeams = teams.filter(item => favorites.includes(Number(item.id)));
    const popular = (searchConfig.hotTeams || []).map(team => teams.find(item => Number(item.id) === Number(team.id))).filter(Boolean).filter(item => !favorites.includes(Number(item.id)));
    const groups = [
      { title: `★ ĐỘI CỦA TÔI (${favoriteTeams.length})`, items: favoriteTeams.filter(matches) },
      { title: query ? 'ĐỘI BÓNG' : 'ĐỘI BÓNG PHỔ BIẾN', items: query ? teams.filter(matches).filter(item => !favorites.includes(Number(item.id))) : popular, expandable: !query },
      { title: 'GIẢI ĐẤU', items: searchCatalog.filter(item => item.kind === 'league' && matches(item)) }
    ];
    const results = searchDialog.querySelector('.ltd-search-results');
    results.replaceChildren(...groups.filter(group => group.items.length).map(group => {
      const section = document.getElementById('tpl-header-search-group').content.cloneNode(true);
      section.querySelector('h3').textContent = group.title;
      if (group.expandable) section.querySelector('section').dataset.expandable = 'true';
      const shown = group.expandable && !showAllTeams ? group.items.slice(0, 6) : group.items;
      section.querySelector('.ltd-search-grid').append(...shown.map(item => {
        const fragment = document.getElementById('tpl-header-search-result').content.cloneNode(true);
        fragment.querySelector('a').href = item.href;
        fragment.querySelector('[data-slot="name"]').textContent = item.name;
        const logo = fragment.querySelector('img');
        if (item.logo) { logo.src = item.logo; logo.addEventListener('error', () => { logo.hidden = true; }, { once: true }); } else logo.hidden = true;
        return fragment;
      }));
      const more = section.querySelector('.ltd-search-more');
      more.hidden = !group.expandable || showAllTeams || group.items.length <= 6;
      more.textContent = `Xem tất cả (${group.items.length})`;
      return section;
    }));
    window.VDS?.renderTags(results);
    searchDialog.querySelector('.ltd-search-status').textContent = groups.some(group => group.items.length) ? '' : 'Không tìm thấy đội bóng hoặc giải đấu.';
  }
  window.expandHeaderSearch = () => {
    showAllTeams = true;
    renderSearch();
    searchDialog.querySelector('[data-expandable]')?.querySelectorAll('.ltd-search-result')[6]?.focus();
  };
  window.closeHeaderSearch = () => searchDialog?.close();
  window.openFilterPicker = async () => {
    if (!searchTemplate) return;
    if (!searchDialog) {
      document.body.append(searchTemplate.content.cloneNode(true));
      searchDialog = document.querySelector('.ltd-search-dialog');
      window.VDS?.renderTags(searchDialog);
      searchDialog.querySelector('[data-slot="shortcut"]').textContent = isMac ? '⌘ D' : 'Ctrl D';
      searchDialog.addEventListener('input', () => { showAllTeams = false; renderSearch(); });
      searchDialog.addEventListener('keydown', event => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        const links = [...searchDialog.querySelectorAll('.ltd-search-result')];
        if (!links.length) return;
        event.preventDefault();
        const index = links.indexOf(document.activeElement);
        links[(index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
      });
      document.getElementById('ltd-search-query').addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); searchDialog.querySelector('.ltd-search-result')?.click(); }
      });
      searchDialog.addEventListener('click', event => { if (event.target === searchDialog) searchDialog.close(); });
      searchDialog.addEventListener('close', () => {
        document.body.classList.remove('is-scroll-locked');
        searchTrigger?.focus({ preventScroll: true });
      });
    }
    if (!searchDialog.open) {
      searchTrigger = document.activeElement;
      searchDialog.showModal();
      document.body.classList.add('is-scroll-locked');
    }
    const input = document.getElementById('ltd-search-query');
    input.value = '';
    input.focus({ preventScroll: true });
    showAllTeams = false;
    if (searchCatalog) { renderSearch(); return; }
    searchDialog.querySelector('.ltd-search-status').textContent = 'Đang tải...';
    try {
      const [configResponse, teamsResponse] = await Promise.all([fetch('/api/config'), fetch('/api/teams')]);
      if (!configResponse.ok || !teamsResponse.ok) throw new Error('Search unavailable');
      const [config, data] = await Promise.all([configResponse.json(), teamsResponse.json()]);
      searchConfig = config;
      searchCatalog = [
        ...(config.leagues || []).map(league => ({ ...league, kind: 'league', name: league.vnName || league.name, href: `/giai-dau/${league.slug}` })),
        ...(data.teams || config.hotTeams || []).map(team => ({ ...team, kind: 'team', href: `/doi-bong/${teamSlug(team)}` }))
      ];
      renderSearch();
    } catch (error) {
      searchDialog.querySelector('.ltd-search-status').textContent = 'Chưa tải được dữ liệu. Vui lòng thử lại.';
    }
  };
  window.toggleHeaderNotifications = open => {
    panel.hidden = typeof open === 'boolean' ? !open : !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  };

  document.addEventListener('click', event => {
    if (!event.target.closest('.ltd-header-notifications')) window.toggleHeaderNotifications(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      window.toggleHeaderNotifications(false);
      toggle.focus({ preventScroll: true });
    }
    if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && ['k', 'd'].includes(event.key.toLowerCase())) {
      event.preventDefault();
      window.openFilterPicker();
    }
  });
})();
