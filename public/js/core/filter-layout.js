/* =========================================================================
   filter-layout.js — chọn kiểu bộ lọc trang Lịch thi đấu / Kết quả (desktop).
   Nạp trong <head> (đồng bộ) để gắn data-filter-layout lên <html> trước khi vẽ, tránh nháy bố cục.
     classic : hàng chip giải phía trên danh sách (bản cũ, mốc git tag `ban-filter-hien-tai`)
     v2      : cột điều hướng trái (tìm kiếm + giải + đội) — js/home-rail.js, css/pages/home-rail.css
   Xem thử: ?filter=v2 | ?filter=classic (lựa chọn được nhớ trong localStorage).
   Mặc định: v2. Quay lại bản cũ cho mọi người: đặt DEFAULT_LAYOUT = 'classic'.
   ========================================================================= */
(() => {
  'use strict';
  const DEFAULT_LAYOUT = 'v2';
  const LAYOUTS = ['classic', 'v2'];
  const KEY = 'ltd_filter_layout';
  let layout = DEFAULT_LAYOUT;
  try {
    const fromUrl = new URLSearchParams(location.search).get('filter');
    if (LAYOUTS.includes(fromUrl)) {
      layout = fromUrl;
      localStorage.setItem(KEY, fromUrl);
    } else {
      const saved = localStorage.getItem(KEY);
      if (LAYOUTS.includes(saved)) layout = saved;
    }
  } catch (error) { /* localStorage bị chặn: dùng mặc định */ }
  document.documentElement.dataset.filterLayout = layout;
})();
