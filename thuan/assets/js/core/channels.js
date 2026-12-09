/* Danh mục kênh phát sóng: nguồn duy nhất cho tên kênh -> logo.
 * Mọi nơi hiển thị kênh (trang chủ, chi tiết trận...) gọi window.vnChannels.resolve(tênKênh).
 * Thêm kênh mới: thêm 1 dòng vào CHANNELS + file logo trong /img/channels/ (xem README.md ở đó).
 * Thứ tự quan trọng: mẫu cụ thể (vtvcab) đứng trước mẫu chung (vtv). */
(function () {
  'use strict';
  var CHANNELS = [
    { id: 'fpt-play',  label: 'FPT Play',  match: /^fpt/,                  file: 'fpt-play.png' },
    { id: 'tv360',     label: 'TV360',     match: /^tv ?360/,              file: 'tv360.png' },
    { id: 'k-plus',    label: 'K+',        match: /^k\+/,                  file: 'k-plus.svg',   numbered: true },
    { id: 'on-sports', label: 'ON Sports', match: /^on (football|sports)/, file: 'on-sports.svg' },
    { id: 'vtvcab',    label: 'VTVcab',    match: /^vtvcab/,               file: 'vtvcab.svg' },
    { id: 'vtv',       label: 'VTV',       match: /^vtv/,                  file: 'vtv.png',      numbered: true },
    { id: 'htv',       label: 'HTV',       match: /^htv/,                  file: 'htv.png' },
    { id: 'sctv',      label: 'SCTV',      match: /^sctv/,                 file: 'sctv.svg',     numbered: true }
  ];

  function resolve(name) {
    var n = String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!n) return null;
    for (var i = 0; i < CHANNELS.length; i++) {
      var c = CHANNELS[i];
      if (!c.match.test(n)) continue;
      var num = c.numbered ? (n.match(/(\d+)\s*$/) || [])[1] || '' : '';
      return { id: c.id, label: c.label, src: __vnRoot+'img/channels/' + c.file, suffix: num };
    }
    return null; // chưa có logo: nơi gọi hiện tên kênh dạng chữ
  }

  window.vnChannels = { list: CHANNELS, resolve: resolve };
})();
