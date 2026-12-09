/* =========================================================================
   dom.js — dựng DOM không qua chuỗi HTML.
   vnH(thẻ, thuộc tính, ...con): thuộc tính false/null bị bỏ, true → thuộc tính rỗng;
   con là chuỗi (chữ nguyên văn), phần tử hoặc mảng (trải phẳng), null/false bị bỏ.
   Dùng cho khối ghép từ nhiều điều kiện; markup lặp lại thì dùng <template> trong HTML.
   ========================================================================= */
(() => {
  'use strict';
  window.vnH = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v); });
    el.append(...kids.flat(Infinity).filter(k => k != null && k !== false));
    return el;
  };
})();
