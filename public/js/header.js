(() => {
  'use strict';

  // Banner ADS mobile: mỗi lần tải lại luôn bắt đầu từ đầu trang để user thấy banner
  if (document.querySelector('.ltd-top-ad')) {
    try { window.history.scrollRestoration = 'manual'; } catch (error) { /* bỏ qua */ }
    if (window.matchMedia('(max-width: 768px)').matches) window.scrollTo(0, 0);
  }

  const header = document.querySelector('.ltd-site-header');
  if (!header || document.body.classList.contains('page--lich-thi-dau')) return;

  const panel = document.getElementById('ltd-notifications');
  const toggle = document.getElementById('ltd-notifications-toggle');
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  header.querySelectorAll('.ltd-header-search-shortcut').forEach(shortcut => {
    shortcut.textContent = isMac ? '⌘ D' : 'Ctrl D';
  });

  window.openFilterPicker = () => {
    window.location.assign('/lich-thi-dau?search=1');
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
