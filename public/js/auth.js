/* Đăng nhập demo (mô phỏng popup VnExpress). Mặc định luôn là chưa đăng nhập.
   API: window.vneAuth = { loggedIn, user, login({reason}), requireLogin(cb, reason), logout(), onChange(fn) }
   Lưu: vne_auth_user (phiên), vne_account_data (dữ liệu từng tài khoản: đội/giải yêu thích) trong localStorage. */
(() => {
  'use strict';
  const USER_KEY = 'vne_auth_user';
  const DATA_KEY = 'vne_account_data';
  const FAV_KEYS = { teams: 'vne_fav_teams', leagues: 'vne_fav_leagues' };
  const GUEST_FAV_KEY = 'vne_guest_favorites';
  const SYNC_INVITE_KEY = 'vne_favorite_sync_invite';
  const DEMO = { email: 'demo@vnexpress.net', password: 'Demo@1234', code: '123456' };
  const PROVIDERS = {
    google: { label: 'Google', logo: 'Logo__ThirdParty__Google', user: { name: 'Minh Anh', email: 'minhanh.demo@gmail.com' } },
    facebook: { label: 'Facebook', logo: 'Logo__ThirdParty__Facebook', user: { name: 'Minh Anh', email: 'minhanh.demo@facebook.com' } },
    apple: { label: 'Apple', logo: 'Logo__ThirdParty__Apple', user: { name: 'Minh Anh', email: 'minhanh.demo@icloud.com' } }
  };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const CODE_LENGTH = 6;
  const RESEND_SECONDS = 30;

  const readJSON = (key, fallback) => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; } };
  const rawSet = Storage.prototype.setItem;
  const writeJSON = (key, value) => { try { rawSet.call(localStorage, key, JSON.stringify(value)); } catch (e) { /* bỏ qua */ } };
  const ids = key => { const list = readJSON(key, []); return Array.isArray(list) ? list.map(Number).filter(Number.isFinite) : []; };

  const REASONS = {
    favorites: 'Danh sách yêu thích được lưu trên thiết bị này, chưa đồng bộ sang thiết bị khác.',
    account: ''
  };
  let reasonKey = '';
  let syncInviteShown = (() => {
    try { return sessionStorage.getItem(SYNC_INVITE_KEY) === '1'; } catch { return false; }
  })();

  let user = (() => { const saved = readJSON(USER_KEY, null); return saved && EMAIL_RE.test(saved.email || '') ? saved : null; })();
  const listeners = new Set();
  let pending = [];

  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      if (key === 'class') el.className = value;
      else if (key === 'text') el.textContent = value;
      else el.setAttribute(key, value === true ? '' : value);
    }
    for (const kid of kids.flat()) if (kid != null) el.append(kid);
    return el;
  }
  const renderTags = el => window.VDS?.renderTags?.(el);
  const initialOf = u => (u?.name || u?.email || '?').trim().charAt(0).toUpperCase();
  const nameFromEmail = email => {
    const part = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    return part.replace(/\b\w/g, c => c.toUpperCase()) || 'Bạn đọc';
  };

  /* ---------- Đồng bộ yêu thích theo tài khoản ---------- */
  function mirrorToAccount() {
    if (!user) return;
    const data = readJSON(DATA_KEY, {});
    data[user.email] = { teams: ids(FAV_KEYS.teams), leagues: ids(FAV_KEYS.leagues), updatedAt: Date.now() };
    writeJSON(DATA_KEY, data);
  }
  Storage.prototype.setItem = function (key, value) {
    rawSet.call(this, key, value);
    if (user && this === window.localStorage && (key === FAV_KEYS.teams || key === FAV_KEYS.leagues)) mirrorToAccount();
  };
  function announce() {
    for (const key of Object.values(FAV_KEYS)) {
      try { window.dispatchEvent(new StorageEvent('storage', { key })); } catch (e) { /* bỏ qua */ }
    }
    window.dispatchEvent(new CustomEvent('vne-auth-change', { detail: { loggedIn: !!user, user } }));
    listeners.forEach(fn => { try { fn(user); } catch (e) { /* bỏ qua */ } });
    syncHeader();
  }
  function mergeOnLogin(guest) {
    const saved = readJSON(DATA_KEY, {})[user.email] || {};
    writeJSON(GUEST_FAV_KEY, guest);
    for (const [kind, key] of Object.entries(FAV_KEYS)) {
      const account = Array.isArray(saved[kind]) ? saved[kind] : [];
      const guestIds = Array.isArray(guest[kind]) ? guest[kind] : [];
      const merged = [...new Set([...account, ...guestIds].map(Number).filter(id => Number.isFinite(id) && id > 0))];
      writeJSON(key, merged);
    }
    mirrorToAccount();
  }

  /* ---------- Phiên ---------- */
  function completeLogin(account, provider) {
    const previous = user;
    const guest = previous ? readJSON(GUEST_FAV_KEY, {}) || {} : { teams: ids(FAV_KEYS.teams), leagues: ids(FAV_KEYS.leagues) };
    if (previous) mirrorToAccount();
    user = { email: account.email, name: account.name || nameFromEmail(account.email), provider: provider || 'email', at: Date.now() };
    if (previous?.email !== user.email) mergeOnLogin(guest);
    writeJSON(USER_KEY, user);
    const callbacks = pending;
    closeDialog();
    announce();
    toast('positive', 'Đăng nhập thành công', `Xin chào ${user.name}. Danh sách yêu thích của bạn được lưu trên trình duyệt này.`);
    callbacks.forEach(fn => { try { fn(user); } catch (e) { /* bỏ qua */ } });
  }
  function logout() {
    if (!user) return;
    mirrorToAccount();
    const guest = readJSON(GUEST_FAV_KEY, {}) || {};
    user = null;
    for (const [kind, key] of Object.entries(FAV_KEYS)) {
      writeJSON(key, Array.isArray(guest[kind]) ? guest[kind] : []);
    }
    try { localStorage.removeItem(USER_KEY); } catch (e) { /* bỏ qua */ }
    closeMenu();
    announce();
    toast('info', 'Đã đăng xuất', 'Bạn đang dùng danh sách yêu thích của khách trên trình duyệt này.');
  }

  /* ---------- Toast ---------- */
  function toast(context, title, message) {
    document.querySelector('.vne-auth-toast')?.remove();
    const el = h('vds-alert-toast', { class: 'vne-auth-toast', context, title, dismissible: true, text: message });
    document.body.append(el);
    renderTags(document.body);
    setTimeout(() => document.querySelector('.vne-auth-toast')?.remove(), 5000);
  }

  /* ---------- Popup đăng nhập ---------- */
  let dialog = null;
  let body = null;
  let timer = 0;
  let lastFocus = null;
  let codeHandler = null;

  function ensureDialog() {
    if (dialog) return;
    const close = h('vds-button-touch', { class: 'vne-auth__close', size: 'sm', icon: 'Dismiss__Regular', 'aria-label': 'Đóng', 'data-auth-close': true });
    body = h('div', { class: 'vne-auth__body' });
    dialog = h('dialog', { class: 'vne-auth', 'aria-labelledby': 'vne-auth-title', hidden: true }, close, body);
    document.body.append(dialog);
    renderTags(dialog);
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-auth-close]')) closeDialog();
      else if (event.target.closest('[data-auth-continue]')) {
        renderEmail();
        focusFirst();
      }
    });
  }
  function openDialog(reason, render = renderEmail) {
    reasonKey = reason || '';
    ensureDialog();
    if (dialog.open) return;
    lastFocus = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add('is-scroll-locked');
    render();
    dialog.showModal();
    focusFirst();
  }
  function closeDialog() {
    clearInterval(timer);
    if (!dialog?.open) return;
    pending = [];
    dialog.close();
    dialog.hidden = true;
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('is-scroll-locked');
    lastFocus?.focus?.({ preventScroll: true });
  }
  function focusFirst() {
    body.querySelector('input:not([disabled])')?.focus({ preventScroll: true });
  }
  function setBody(...nodes) {
    clearInterval(timer);
    body.replaceChildren(...nodes);
    renderTags(body);
  }
  const logo = () => h('div', { class: 'vne-auth__logo' }, h('vds-logo', { name: 'Logo__VnExpress__Standard' }));
  const title = text => h('h2', { id: 'vne-auth-title', class: 'vne-auth__title vds-text-heading-md', text });

  function maybeInviteFavoriteSync(kind, count) {
    if (user || syncInviteShown || count < 3) return;
    queueMicrotask(() => {
      if (user || syncInviteShown || dialog?.open || ids(FAV_KEYS[kind]).length < 3) return;
      openDialog('favorites', () => {
        setBody(
          title('Mang theo danh sách yêu thích'),
          h('p', { class: 'vne-auth__lead vds-text-article-paragraph-standard-regular-sm',
            text: 'Đăng nhập hoặc tạo tài khoản để đồng bộ đội và giải bạn theo dõi. Khi đổi thiết bị, bạn có thể xem lại danh sách đã lưu.' }),
          h('div', { class: 'vne-auth__row' },
            h('vds-button', { variant: 'ghost', 'data-auth-close': true, 'autofocus': true, text: 'Đóng' }),
            h('vds-button', { variant: 'accent', 'data-auth-continue': true, text: 'Tiếp tục' }))
        );
      });
      syncInviteShown = true;
      try { sessionStorage.setItem(SYNC_INVITE_KEY, '1'); } catch { /* Giữ trạng thái trong trang hiện tại. */ }
    });
  }

  // Bước báo trước khi mở form đăng nhập: khách bấm thêm đội yêu thích.
  const INTROS = {
    favoriteTeam: ['Đăng nhập để lưu đội yêu thích', 'Bạn cần đăng nhập để lưu đội bóng và không bỏ lỡ lịch thi đấu, kết quả của đội.'],
    favoriteLeague: ['Đăng nhập để lưu giải đấu yêu thích', 'Bạn cần đăng nhập để lưu giải đấu và không bỏ lỡ lịch thi đấu, kết quả của giải.']
  };
  function renderFavoriteIntro() {
    const [heading, lead] = INTROS[reasonKey];
    setBody(
      title(heading),
      h('p', { class: 'vne-auth__lead vne-auth__lead--intro vds-text-article-paragraph-standard-regular-sm',
        text: lead }),
      h('div', { class: 'vne-auth__row' },
        h('vds-button', { variant: 'ghost', 'data-auth-close': true, text: 'Đóng' }),
        h('vds-button', { variant: 'accent', 'data-auth-continue': true, 'autofocus': true, text: 'Đăng nhập' }))
    );
  }

  function renderEmail(value = DEMO.email, error = '') {
    const terms = h('p', { class: 'vne-auth__terms vds-text-microcopy-helper-regular-sm' },
      'Tiếp tục là đồng ý với ',
      h('a', { href: 'https://vnexpress.net/', target: '_blank', rel: 'noopener' }, 'Điều khoản sử dụng'),
      ' và ',
      h('a', { href: 'https://vnexpress.net/', target: '_blank', rel: 'noopener' }, 'Chính sách bảo mật'),
      ' của VnExpress.');
    const field = h('vds-input-text-field', { label: 'Email', id: 'vne-auth-email', error: error || false });
    const submit = h('vds-button', { type: 'submit', variant: 'contained', size: 'lg', 'full-width': true, disabled: true }, 'Tiếp tục');
    const demo = h('p', { class: 'vne-auth__demo vds-text-microcopy-helper-regular-sm', text: 'Demo: tài khoản, mật khẩu và mã xác thực đã được điền sẵn, chỉ cần bấm Tiếp tục.' });
    const social = h('div', { class: 'vne-auth__social' }, Object.entries(PROVIDERS).map(([key, p]) =>
      h('button', { type: 'button', class: 'vne-auth__social-btn vds-text-microcopy-label-bold-md', 'data-auth-provider': key },
        h('vds-logo', { name: p.logo }), `Tiếp tục với ${p.label}`)));
    const form = h('form', { novalidate: true, class: 'vne-auth__form' }, field, terms, submit);
    setBody(logo(), title('Đăng nhập / Tạo tài khoản'), REASONS[reasonKey] ? h('p', { class: 'vne-auth__lead vds-text-microcopy-label-regular-md', text: REASONS[reasonKey] }) : null, form, demo,
      h('p', { class: 'vne-auth__or vds-text-microcopy-helper-regular-sm', text: 'Hoặc' }), social,
      h('p', { class: 'vne-auth__note vds-text-microcopy-helper-regular-sm', text: 'Chúng tôi chỉ sử dụng tên, email và ảnh đại diện từ tài khoản liên kết của bạn' }),
      h('p', { class: 'vne-auth__note vds-text-microcopy-helper-regular-sm', text: 'Tài khoản của bạn được reCAPTCHA bảo vệ.' }));
    const input = body.querySelector('#vne-auth-email');
    const cta = body.querySelector('.vds-button');
    input.type = 'email'; input.placeholder = 'Nhập Email của bạn'; input.autocomplete = 'email'; input.inputMode = 'email';
    input.value = value;
    const sync = () => {
      const valid = EMAIL_RE.test(input.value.trim());
      cta.disabled = !valid;
      cta.classList.toggle('vds-button--contained', !valid);
      cta.classList.toggle('vds-button--accent', valid);
      cta.classList.toggle('vds-state-layer--on-color', valid);
    };
    input.addEventListener('input', sync);
    sync();
    body.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const email = input.value.trim();
      if (!EMAIL_RE.test(email)) { renderEmail(email, 'Email chưa đúng định dạng. Ví dụ: ten@email.com'); focusFirst(); return; }
      renderPassword(email);
      body.querySelector('#vne-auth-password')?.focus({ preventScroll: true });
    });
    body.querySelectorAll('[data-auth-provider]').forEach(btn => btn.addEventListener('click', () => connectProvider(btn.dataset.authProvider)));
  }

  function renderPassword(email, error = '', value = DEMO.password) {
    const toggle = h('vds-button-inline', { 'data-auth-peek': true }, 'Hiện');
    const field = h('vds-input-text-field', { label: 'Mật khẩu', id: 'vne-auth-password', error: error || false }, toggle);
    const submit = h('vds-button', { type: 'submit', variant: 'accent', size: 'lg', 'full-width': true }, 'Tiếp tục');
    const back = h('vds-button-inline', { 'data-auth-back': true, 'icon-left': 'ChevronLeft__Regular' }, 'Đổi email');
    const form = h('form', { novalidate: true, class: 'vne-auth__form' }, field, submit);
    setBody(logo(), title('Nhập mật khẩu'),
      h('p', { class: 'vne-auth__lead vds-text-microcopy-label-regular-md' }, 'Tài khoản ', h('strong', { text: email })), form,
      h('div', { class: 'vne-auth__row' }, back));
    const input = body.querySelector('#vne-auth-password');
    input.type = 'password'; input.autocomplete = 'current-password'; input.placeholder = 'Nhập mật khẩu'; input.value = value;
    const peek = body.querySelector('[data-auth-peek]');
    peek.addEventListener('click', () => { const show = input.type === 'password'; input.type = show ? 'text' : 'password'; peek.textContent = show ? 'Ẩn' : 'Hiện'; });
    body.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      if (input.value.length < 6) { renderPassword(email, 'Mật khẩu tối thiểu 6 ký tự.', input.value); body.querySelector('#vne-auth-password')?.focus(); return; }
      renderCode(email);
      focusCode();
    });
    body.querySelector('[data-auth-back]').addEventListener('click', () => { renderEmail(email); focusFirst(); });
  }

  function focusCode() { body.querySelector('.vds-input-code-field__cell')?.focus({ preventScroll: true }); }

  function renderCode(email, error = '') {
    const code = h('vds-input-code-field', { length: CODE_LENGTH, label: 'Mã xác thực', helper: `Mã demo: ${DEMO.code}`, error: error || false });
    const note = h('p', { class: 'vne-auth__lead vds-text-microcopy-label-regular-md' }, 'Chúng tôi đã gửi mã gồm 6 chữ số tới ', h('strong', { text: email }), '.');
    const confirm = h('vds-button', { type: 'submit', variant: 'accent', size: 'lg', 'full-width': true }, 'Xác nhận');
    const resend = h('p', { class: 'vne-auth__note vds-text-microcopy-helper-regular-sm', 'data-auth-resend': true });
    const back = h('vds-button-inline', { 'data-auth-back': true, 'icon-left': 'ChevronLeft__Regular' }, 'Đổi email');
    const form = h('form', { novalidate: true, class: 'vne-auth__form' }, code, confirm);
    setBody(logo(), title('Nhập mã xác thực'), note, form, resend, h('div', { class: 'vne-auth__row' }, back));
    const cellEls = [...body.querySelectorAll('.vds-input-code-field__cell')];
    if (!error) cellEls.forEach((cell, i) => { cell.value = DEMO.code[i] || ''; });
    let left = RESEND_SECONDS;
    const tick = () => {
      const slot = body.querySelector('[data-auth-resend]');
      if (!slot) return;
      if (left > 0) { slot.textContent = `Gửi lại mã sau ${left} giây`; left -= 1; return; }
      clearInterval(timer);
      const again = h('vds-button-inline', { 'data-auth-again': true }, 'Gửi lại mã');
      slot.replaceChildren(again);
      renderTags(slot);
      slot.querySelector('[data-auth-again]').addEventListener('click', () => { renderCode(email); focusCode(); toast('info', 'Đã gửi lại mã', `Mã mới đã được gửi tới ${email}.`); });
    };
    tick();
    timer = setInterval(tick, 1000);
    const read = () => [...body.querySelectorAll('.vds-input-code-field__cell')].map(cell => cell.value).join('');
    const verify = () => {
      if (read() === DEMO.code) completeLogin({ email }, 'email');
      else { renderCode(email, 'Mã chưa đúng. Vui lòng kiểm tra và nhập lại.'); focusCode(); }
    };
    if (codeHandler) body.removeEventListener('input', codeHandler);
    codeHandler = event => {
      if (!event.target.matches?.('.vds-input-code-field__cell') || read().length !== CODE_LENGTH) return;
      body.removeEventListener('input', codeHandler);
      verify();
    };
    body.addEventListener('input', codeHandler);
    body.querySelector('form').addEventListener('submit', event => { event.preventDefault(); verify(); });
    body.querySelector('[data-auth-back]').addEventListener('click', () => { renderPassword(email); });
  }

  function connectProvider(key) {
    const p = PROVIDERS[key];
    if (!p) return;
    setBody(logo(), title(`Đang kết nối với ${p.label}`),
      h('div', { class: 'vne-auth__busy', role: 'status' }, h('div', { class: 'vne-auth__spinner', 'aria-hidden': 'true' }),
        h('p', { class: 'vne-auth__note vds-text-microcopy-helper-regular-sm', text: `Vui lòng chờ trong giây lát, chúng tôi đang xác thực tài khoản ${p.label} của bạn.` })));
    timer = setTimeout(() => completeLogin(p.user, key), 900);
  }

  /* ---------- Menu tài khoản ---------- */
  let menu = null;
  let menuAnchor = null;
  function closeMenu() { if (menu) menu.hidden = true; menuAnchor?.setAttribute('aria-expanded', 'false'); }
  function openMenu(anchor) {
    menuAnchor = anchor;
    menu?.remove();
    const items = [];
    if (typeof window.openFavManager === 'function') items.push(h('button', { type: 'button', class: 'vne-account-menu__item vds-text-microcopy-label-regular-md', 'data-auth-menu': 'favs' }, h('vds-icon', { name: 'Star__Regular__20' }), 'Đội và giải yêu thích'));
    items.push(h('button', { type: 'button', class: 'vne-account-menu__item vds-text-microcopy-label-regular-md', 'data-auth-menu': 'logout' }, h('vds-icon', { name: 'SignOut__Regular__20' }), 'Đăng xuất'));
    menu = h('div', { class: 'vne-account-menu', role: 'menu', 'aria-label': 'Tài khoản' },
      h('div', { class: 'vne-account-menu__head' },
        h('span', { class: 'vne-account-avatar vds-text-microcopy-label-bold-md', 'aria-hidden': 'true', text: initialOf(user) }),
        h('div', { class: 'vne-account-menu__who' },
          h('p', { class: 'vds-text-microcopy-label-bold-md', text: user.name }),
          h('p', { class: 'vne-account-menu__email vds-text-microcopy-helper-regular-sm', text: user.email }))),
      items);
    document.body.append(menu);
    renderTags(menu);
    const rect = anchor.getBoundingClientRect();
    menu.style.top = `${Math.round(rect.bottom + 8)}px`;
    menu.style.insetInlineStart = 'auto';
    menu.style.right = `${Math.max(8, Math.round(document.documentElement.clientWidth - rect.right))}px`;
    anchor.setAttribute('aria-expanded', 'true');
    menu.querySelector('button')?.focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const account = event.target.closest?.('[data-auth-account]');
    if (account) {
      event.preventDefault();
      if (!user) { api.login({ reason: 'account' }); return; }
      if (menu && !menu.hidden && menuAnchor === account) closeMenu(); else openMenu(account);
      return;
    }
    const item = event.target.closest?.('[data-auth-menu]');
    if (item) {
      const action = item.dataset.authMenu;
      closeMenu();
      if (action === 'logout') logout();
      else if (action === 'favs') window.openFavManager?.();
      return;
    }
    if (menu && !menu.hidden && !event.target.closest('.vne-account-menu')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu && !menu.hidden) { const a = menuAnchor; closeMenu(); a?.focus?.({ preventScroll: true }); }
  });

  const originalIcon = new WeakMap();
  function syncHeader() {
    document.querySelectorAll('[data-auth-account]').forEach(el => {
      if (!originalIcon.has(el)) originalIcon.set(el, [...el.childNodes].map(node => node.cloneNode(true)));
      if (user) el.replaceChildren(h('span', { class: 'vne-header-avatar vds-text-microcopy-label-bold-sm', 'aria-hidden': 'true', text: initialOf(user) }));
      else el.replaceChildren(...originalIcon.get(el).map(node => node.cloneNode(true)));
      el.classList.toggle('has-avatar', !!user);
      const label = user ? `Tài khoản: ${user.name}` : 'Đăng nhập';
      el.setAttribute('aria-label', label);
      el.setAttribute('title', label);
      el.setAttribute('aria-haspopup', user ? 'menu' : 'dialog');
      el.dataset.authState = user ? 'in' : 'out';
    });
  }

  const api = {
    get loggedIn() { return !!user; },
    get user() { return user; },
    login(options = {}) { if (dialog?.open || (user && !options.switchAccount)) return; options.onSuccess && pending.push(options.onSuccess); openDialog(options.reason, INTROS[options.reason] ? renderFavoriteIntro : renderEmail); },
    requireLogin(callback, reason) { if (user) { callback?.(user); return true; } api.login({ reason, onSuccess: callback }); return false; },
    maybeInviteFavoriteSync,
    logout,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
  window.vneAuth = api;

  const init = () => {
    syncHeader();
    window.addEventListener('storage', event => {
      if (event.key !== USER_KEY) return;
      user = readJSON(USER_KEY, null);
      announce();
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
