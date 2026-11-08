/* =========================================================================
   actions.js — gắn hành vi bằng thuộc tính data-*, thay cho onclick/onerror nội tuyến.
   Nạp TRƯỚC file JS của trang. Hàm được gọi phải là hàm toàn cục (khai báo `function` trong file trang).

   Cách dùng trong HTML / template:
     <button data-action="selectDate" data-arg="2026-11-06">          → selectDate('2026-11-06')
     <button data-action="stepRange" data-arg="-1">                   → stepRange(-1)   (số, null, true/false tự đổi kiểu)
     <button data-action="toggleGroupRows" data-arg="@this">          → toggleGroupRows(phần tử)
     <a data-action="switchMode" data-arg="future" data-pass-event>   → switchMode('future', event)
     <span role="button" tabindex="0" data-action="…" data-stop>      → Enter/Space cũng kích hoạt; data-stop chặn nổi bọt
     <input data-input-action="renderFavResults">                     → gọi khi gõ (input)
     <input data-input-action="renderCalLeagueList" data-input-arg="@value"> → renderCalLeagueList(giá trị ô)
     <div data-action="closeModalOnBackdrop" data-arg="modal-x" data-pass-event data-event-first>
                                                                      → closeModalOnBackdrop(event, 'modal-x')
     <img data-fallback="https://…/42.png">                           → ảnh lỗi thì thay ảnh dự phòng
     <img data-fallback="hide">                                       → ảnh lỗi thì ẩn
     <img data-fallback-fn="channelLogoFallback">                     → ảnh lỗi thì gọi channelLogoFallback(img)
   ========================================================================= */
(() => {
  'use strict';

  const parseArg = (raw) => {
    if (raw === undefined) return undefined;
    if (raw === 'null') return null;
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    if (raw !== '' && !Number.isNaN(Number(raw))) return Number(raw);
    return raw;
  };

  const run = (el, event, attr) => {
    const name = el.getAttribute(attr);
    const fn = window[name];
    if (typeof fn !== 'function') { console.warn('[actions] Không có hàm', name); return; }
    if (el.hasAttribute('data-stop')) event.stopPropagation();
    if (el.hasAttribute('data-prevent')) event.preventDefault();
    const args = [];
    const raw = el.getAttribute(attr === 'data-input-action' ? 'data-input-arg' : 'data-arg');
    if (raw !== null) args.push(raw === '@this' ? el : raw === '@value' ? el.value : parseArg(raw));
    const raw2 = el.getAttribute('data-arg2');
    if (raw2 !== null) args.push(parseArg(raw2));
    if (el.hasAttribute('data-pass-event')) {
      if (el.hasAttribute('data-event-first')) args.unshift(event); else args.push(event);
    }
    fn.apply(el, args);
  };

  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.matches('[disabled], [aria-disabled="true"]')) return;
    run(el, event, 'data-action');
  });

  // Phần tử không phải button/link nhưng đóng vai nút (role="button"): Enter/Space kích hoạt
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const el = event.target.closest('[data-action][role="button"]');
    if (!el || el !== event.target || /^(BUTTON|A)$/.test(el.tagName)) return;
    event.preventDefault();
    run(el, event, 'data-action');
  });

  document.addEventListener('input', (event) => {
    const el = event.target.closest('[data-input-action]');
    if (el) run(el, event, 'data-input-action');
  });

  // Ảnh lỗi: sự kiện error không nổi bọt nên bắt ở pha capture
  document.addEventListener('error', (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    const fnName = img.getAttribute('data-fallback-fn');
    if (fnName && typeof window[fnName] === 'function') { img.removeAttribute('data-fallback-fn'); window[fnName](img); return; }
    if (!img.hasAttribute('data-fallback')) return;
    const fb = img.getAttribute('data-fallback');
    img.removeAttribute('data-fallback'); // tránh lặp nếu ảnh dự phòng cũng lỗi
    if (fb === 'hide') img.hidden = true; else img.src = fb;
  }, true);
})();
