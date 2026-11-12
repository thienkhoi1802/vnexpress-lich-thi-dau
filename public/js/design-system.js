/* =========================================================================
   design-system.js — Danh mục giao diện (công cụ nội bộ, không deploy).
   Mở các trang thật trong iframe ở 1440px và 375px, đo computed style của
   từng thành phần, so sánh giữa các trang, hiện ảnh cắt đúng vị trí, và tạo
   yêu cầu sửa từ cột "Muốn".

   Thêm thành phần mới: thêm một mục vào COMPONENTS (selector cho từng trang).
   ========================================================================= */
'use strict';

/* routes: kind → đường dẫn. Trang không có kind thì không có cột ở thành phần đó.
   shell = khung chung (header, footer, quảng cáo) đo ở trang chính của mỗi loại. */
const DS_PAGES = [
  { id: 'home', label: 'Trang chủ', routes: { schedule: '/lich-thi-dau', results: '/ket-qua', shell: '/lich-thi-dau' } },
  { id: 'league', label: 'Trang giải', routes: { schedule: '/giai-dau/premier-league/lich-thi-dau', results: '/giai-dau/premier-league/ket-qua', overview: '/giai-dau/premier-league', standings: '/giai-dau/premier-league/bang-xep-hang', shell: '/giai-dau/premier-league/lich-thi-dau' } },
  { id: 'team', label: 'Trang đội', routes: { schedule: '/doi-bong/psg-85/lich-thi-dau', results: '/doi-bong/psg-85/ket-qua', overview: '/doi-bong/psg-85', standings: '/doi-bong/psg-85/bang-xep-hang', shell: '/doi-bong/psg-85/lich-thi-dau' } },
  { id: 'match', label: 'Trận đấu', routes: { shell: '/tran-dau/galatasaray-vs-aston-villa-1635667' } },
  { id: 'player', label: 'Cầu thủ', routes: { shell: '/cau-thu/matvey-safonov-8539' } },
];
/* Phần tử phải có trước khi đo (đợi tối đa ~12 giây) */
const KIND_READY = {
  schedule: '.vne-match-row',
  results: '.vne-match-row',
  overview: '.vne-widget-match-item',
  standings: '.vne-full-standings-card tbody tr',
  shell: '.vne-site-footer',
};
const pagesFor = (comp) => DS_PAGES.filter((p) => p.routes[comp.kind]);

const DS_WIDTHS = [
  { id: 'desktop', label: 'Desktop', w: 1440, h: 900 },
  { id: 'mobile', label: 'Mobile', w: 375, h: 812 },
];

/* Thuộc tính đo được. tok: nhóm token để gợi ý tên (theo thứ tự ưu tiên). */
const DS_PROPS = {
  font: { label: 'Font' },
  size: { label: 'Cỡ chữ', tok: ['typography-font-size'] },
  lh: { label: 'Chiều cao dòng' },
  weight: { label: 'Độ đậm' },
  color: { label: 'Màu chữ', tok: ['text', 'component', 'icon'] },
  bg: { label: 'Nền', tok: ['surface', 'component', 'text'] },
  w: { label: 'Rộng', tok: ['dimension', 'spacing'] },
  h: { label: 'Cao', tok: ['dimension', 'spacing'] },
  pad: { label: 'Padding', tok: ['spacing'] },
  gap: { label: 'Khoảng cách con', tok: ['spacing'] },
  radius: { label: 'Bo góc', tok: ['radii'] },
  border: { label: 'Đường kẻ dưới', tok: ['component-divider', 'border'] },
  show: { label: 'Hiển thị' },
};

const ROW = { home: '.ltd-match', league: '.lg-schedule-match', team: '.tm-schedule-match' };
const inRow = (sub) => ({ home: `${ROW.home} ${sub}`, league: `${ROW.league} ${sub}`, team: `${ROW.team} ${sub}` });

const COMPONENTS = [
  {
    id: 'hang-tran', group: 'Hàng trận', name: 'Hàng trận',
    desc: 'Khung một trận trong danh sách: chiều cao, padding, đường kẻ phân tách.',
    kind: 'schedule', preview: ROW,
    parts: [{ label: '', sel: ROW, props: ['h', 'pad', 'border', 'bg'] }],
  },
  {
    id: 'ten-doi', group: 'Hàng trận', name: 'Tên đội',
    desc: 'Tên đội hai bên trong hàng trận.',
    kind: 'schedule', preview: ROW,
    parts: [{ label: '', sel: inRow('.vne-team-name'), props: ['font', 'size', 'lh', 'weight', 'color'] }],
  },
  {
    id: 'logo-doi', group: 'Hàng trận', name: 'Logo đội',
    desc: 'Logo cạnh tên đội.',
    kind: 'schedule', preview: ROW,
    parts: [{ label: '', sel: inRow('.vne-team-logo'), props: ['w', 'h'] }],
  },
  {
    id: 'gio-da', group: 'Hàng trận', name: 'Giờ đá',
    desc: 'Ô giữa hàng khi trận chưa đá: hiện giờ bóng lăn.',
    kind: 'schedule', preview: ROW,
    parts: [{ label: '', sel: inRow('.vne-score-box.upcoming'), props: ['font', 'size', 'weight', 'color', 'w', 'h', 'radius'] }],
  },
  {
    id: 'ti-so', group: 'Hàng trận', name: 'Tỉ số',
    desc: 'Ô giữa hàng khi trận đã đá (đo ở tab Kết quả).',
    kind: 'results', preview: ROW,
    parts: [
      { label: 'Số', sel: inRow('.vne-score-num'), props: ['font', 'size', 'weight', 'color'] },
      { label: 'Ô', sel: inRow('.vne-score-box:not(.upcoming)'), props: ['w', 'h', 'radius', 'bg'] },
    ],
  },
  {
    id: 'cot-trang-thai', group: 'Hàng trận', name: 'Cột trạng thái',
    desc: 'Cột trái của hàng trận: giờ, KT, phút đang đá (đo ở tab Kết quả).',
    kind: 'results', preview: ROW,
    parts: [{ label: '', sel: inRow('.vne-match-time-status'), props: ['show', 'w', 'pad', 'font', 'size', 'color'] }],
  },
  {
    id: 'tieu-de-ngay', group: 'Tiêu đề', name: 'Tiêu đề nhóm ngày',
    desc: 'Dòng "Thứ Bảy, ngày 21/11/2026" mở đầu mỗi nhóm trận.',
    kind: 'schedule',
    preview: { home: '.ltd-schedule-day-header', league: '.lg-day-header', team: '.tm-day-header' },
    parts: [
      { label: 'Chữ', sel: { home: '.ltd-schedule-day-header h2', league: '.lg-day-header h3', team: '.tm-day-header h3' }, props: ['font', 'size', 'lh', 'weight', 'color'] },
      { label: 'Khối', sel: { home: '.ltd-schedule-day-header', league: '.lg-day-header', team: '.tm-day-header' }, props: ['pad', 'border'] },
    ],
  },
  {
    id: 'tieu-de-khoi', group: 'Tiêu đề', name: 'Tiêu đề khối lịch',
    desc: 'Tiêu đề chính phía trên bộ chọn ngày ở trang giải và trang đội.',
    kind: 'schedule',
    preview: { league: '#fixtures-main-title', team: '#fixtures-main-title' },
    parts: [{ label: '', sel: { league: '#fixtures-main-title', team: '#fixtures-main-title' }, props: ['font', 'size', 'lh', 'weight', 'color'] }],
  },
  {
    id: 'nut-ngay', group: 'Điều hướng', name: 'Nút chọn ngày',
    desc: 'Dải nút ngày phía trên danh sách trận.',
    kind: 'schedule', previewParent: true,
    preview: { home: '.ltd-date-tab', league: '.lg-day-button', team: '.tm-day-button' },
    parts: [
      { label: 'Thường', sel: { home: '.ltd-date-tab:not(.active)', league: '.lg-day-button:not(.active)', team: '.tm-day-button:not(.active)' }, props: ['font', 'size', 'weight', 'color', 'bg', 'w', 'h', 'pad', 'radius'] },
      { label: 'Đang chọn', sel: { home: '.ltd-date-tab.active', league: '.lg-day-button.active', team: '.tm-day-button.active' }, props: ['color', 'bg'] },
      { label: 'Dòng ngày', sel: { home: '.ltd-date-tab .date-day-sub', league: '.lg-day-button .date-day-sub', team: '.tm-day-button .date-day-sub' }, props: ['size', 'weight'] },
    ],
  },
  {
    id: 'nut-vong', group: 'Điều hướng', name: 'Nút chọn vòng',
    desc: 'Nút vòng đấu khi xem theo vòng. Thường không hiện ở trạng thái mặc định.',
    kind: 'schedule', previewParent: true,
    preview: { league: '.lg-round-button', team: '.vne-round-pill' },
    parts: [{ label: '', sel: { league: '.lg-round-button', team: '.vne-round-pill' }, props: ['font', 'size', 'weight', 'color', 'bg', 'h', 'pad', 'radius'] }],
  },
  {
    id: 'trang-thai-o-giua', group: 'Trạng thái', name: 'Ô giữa hàng: đã đá và đang đá',
    desc: 'Trạng thái của ô tỉ số. Sắp đá xem mục Giờ đá. Trạng thái "Đang đá" chỉ đo được khi đang có trận live.',
    kind: 'results', preview: ROW,
    parts: [
      { label: 'Đã đá', sel: inRow('.vne-score-box:not(.upcoming):not(.live)'), props: ['color', 'bg', 'radius'] },
      { label: 'Đang đá', sel: inRow('.vne-score-box.live'), props: ['size', 'weight', 'color', 'bg', 'radius'] },
      { label: 'Trạng thái live (cột trái)', sel: inRow('.vne-match-status-label.live'), props: ['size', 'weight', 'color'] },
    ],
  },
  {
    id: 'trang-thai-doi', group: 'Trạng thái', name: 'Đội thắng và đội thua',
    desc: 'Tên đội thắng, đội thua trong hàng trận đã đá.',
    kind: 'results', preview: ROW,
    parts: [
      { label: 'Thắng', sel: inRow('.vne-team-side.is-win .vne-team-name'), props: ['size', 'weight', 'color'] },
      { label: 'Thua', sel: inRow('.vne-team-side.is-lose .vne-team-name'), props: ['size', 'weight', 'color'] },
    ],
  },
  {
    id: 'trang-thai-nut-ngay', group: 'Trạng thái', name: 'Nút chọn ngày: hôm nay và cuối tuần',
    desc: 'Các trạng thái đặc biệt của nút ngày, ngoài Thường và Đang chọn.',
    kind: 'schedule', previewParent: true,
    preview: { home: '.ltd-date-tab.is-today', league: '.lg-day-button.is-today', team: '.tm-day-button.is-today' },
    parts: [
      { label: 'Hôm nay', sel: { home: '.ltd-date-tab.is-today', league: '.lg-day-button.is-today', team: '.tm-day-button.is-today' }, props: ['color', 'bg', 'weight'] },
      { label: 'Thứ ngày cuối tuần', sel: { league: '.lg-day-button.is-weekend:not(.active) [data-slot="weekday"]', team: '.tm-day-button.is-weekend:not(.active) [data-slot="weekday"]' }, props: ['color', 'weight'] },
    ],
  },
  {
    id: 'tab-trang', group: 'Điều hướng', name: 'Tab của trang (Tổng quan, Lịch thi đấu…)',
    desc: 'Dải tab dưới đầu trang giải và trang đội.',
    kind: 'schedule', previewParent: true,
    preview: { league: '.lg-bar-tabs .vne-subnav-item.active', team: '.tm-bar-tabs .vne-subnav-item.active' },
    parts: [
      { label: 'Thường', sel: { league: '.lg-bar-tabs .vne-subnav-item:not(.active)', team: '.tm-bar-tabs .vne-subnav-item:not(.active)' }, props: ['font', 'size', 'weight', 'color', 'bg', 'h', 'pad'] },
      { label: 'Đang chọn', sel: { league: '.lg-bar-tabs .vne-subnav-item.active', team: '.tm-bar-tabs .vne-subnav-item.active' }, props: ['weight', 'color', 'bg', 'border'] },
    ],
  },
  {
    id: 'nut-vds', group: 'Nút', name: 'Nút Đội yêu thích và Xem thêm',
    desc: 'Hai nút VDS trong khối lịch: ghost (Đội yêu thích) và contained-bordered (Xem thêm).',
    kind: 'schedule', previewParent: true,
    preview: { league: '#fixtures-favorites-toggle', team: '.tm-day-more' },
    parts: [
      { label: 'Đội yêu thích', sel: { league: '#fixtures-favorites-toggle' }, props: ['font', 'size', 'weight', 'color', 'bg', 'h', 'pad', 'radius'] },
      { label: 'Xem thêm', sel: { league: '.lg-day-more', team: '.tm-day-more' }, props: ['color', 'bg', 'h', 'pad', 'radius'] },
    ],
  },
];

/* ---------- Thành phần mở rộng: mọi phần tử dùng chung ---------- */
const ALL = (sel) => ({ home: sel, league: sel, team: sel, match: sel, player: sel });
const LT = (sel) => ({ league: sel, team: sel });
const HLT = (sel) => ({ home: sel, league: sel, team: sel });
const TXT = ['font', 'size', 'lh', 'weight', 'color'];
COMPONENTS.push(
  {
    id: 'header-thanh', group: 'Khung trang', name: 'Header: thanh trên cùng',
    desc: 'Thanh header chung của mọi trang (5 loại trang).',
    kind: 'shell', preview: ALL('.vne-topbar'),
    parts: [
      { label: 'Thanh', sel: ALL('.vne-topbar'), props: ['h', 'pad', 'bg', 'border'] },
      { label: 'Logo', sel: ALL('.vne-topbar .vds-logo-link'), props: ['w', 'h'] },
    ],
  },
  {
    id: 'header-breadcrumb', group: 'Khung trang', name: 'Header: breadcrumb',
    desc: 'Đường dẫn chuyên mục cạnh logo.',
    kind: 'shell', preview: ALL('.vne-breadcrumbs'),
    parts: [
      { label: 'Link', sel: ALL('.vne-breadcrumbs a:not(.vds-logo-link)'), props: TXT },
      { label: 'Mục hiện tại', sel: ALL('.site-breadcrumb-current'), props: TXT },
      { label: 'Dấu gạch', sel: ALL('.vne-breadcrumb-slash'), props: ['color', 'size'] },
    ],
  },
  {
    id: 'header-tim-kiem', group: 'Khung trang', name: 'Header: ô tìm kiếm và thông báo',
    desc: 'Ô tìm kiếm (desktop) và nút chuông thông báo.',
    kind: 'shell', preview: ALL('.ltd-header-actions'),
    parts: [
      { label: 'Ô tìm kiếm', sel: ALL('.ltd-header-search-desktop .vds-input-text-field__field'), props: ['w', 'h', 'bg', 'radius'] },
      { label: 'Chữ gợi ý', sel: ALL('.ltd-header-search-desktop input'), props: ['font', 'size', 'color'] },
      { label: 'Nút thông báo', sel: ALL('.ltd-header-notifications'), props: ['w', 'h', 'color', 'bg', 'radius'] },
    ],
  },
  {
    id: 'footer', group: 'Khung trang', name: 'Footer',
    desc: 'Chân trang chung.',
    kind: 'shell', preview: ALL('.vne-site-footer-top'),
    parts: [
      { label: 'Khối', sel: ALL('.vne-site-footer'), props: ['bg', 'pad'] },
      { label: 'Link menu', sel: ALL('.vne-site-footer-menu a'), props: TXT },
      { label: 'Bản quyền', sel: ALL('.vne-site-footer-copyright'), props: TXT },
    ],
  },
  {
    id: 'quang-cao', group: 'Khung trang', name: 'Ô quảng cáo',
    desc: 'Khung quảng cáo cột phải hoặc trong trang.',
    kind: 'shell', preview: ALL('.vne-news-ad'),
    parts: [{ label: '', sel: ALL('.vne-news-ad'), props: ['w', 'h', 'pad', 'bg', 'radius'] }],
  },
  {
    id: 'banner-giai', group: 'Khung trang', name: 'Banner giải / đội',
    desc: 'Dải tên giải hoặc tên đội, logo, phía trên tab trang.',
    kind: 'schedule', preview: LT('.vne-league-banner'),
    parts: [
      { label: 'Khối', sel: LT('.vne-league-banner'), props: ['h', 'pad', 'bg', 'border'] },
      { label: 'Logo', sel: LT('.vne-league-banner-img'), props: ['w', 'h', 'radius'] },
      { label: 'Tên', sel: LT('.vne-league-banner-name'), props: TXT },
    ],
  },
  {
    id: 'nut-lich', group: 'Điều hướng', name: 'Nút lịch (chọn ngày bằng lịch)',
    desc: 'Nút mở lịch ở đầu dải ngày.',
    kind: 'schedule', previewParent: true, preview: HLT('.vne-calendar-btn'),
    parts: [{ label: '', sel: HLT('.vne-calendar-btn'), props: ['w', 'h', 'radius', 'color', 'bg', 'border'] }],
  },
  {
    id: 'cot-hanh-dong', group: 'Hàng trận', name: 'Cột hành động (Highlight, mũi tên)',
    desc: 'Cột phải của hàng trận: nút Highlight và mũi tên vào trang trận.',
    kind: 'results', preview: ROW,
    parts: [
      { label: 'Cột', sel: inRow('.vne-match-action-col'), props: ['w', 'pad'] },
      { label: 'Nút Highlight', sel: inRow('.vne-btn-highlight'), props: ['font', 'size', 'weight', 'color', 'bg', 'h', 'pad', 'radius'] },
      { label: 'Mũi tên', sel: inRow('.vne-match-detail-arrow'), props: ['w', 'h', 'color'] },
    ],
  },
  {
    id: 'gio-cot-trai', group: 'Hàng trận', name: 'Giờ và trạng thái ở cột trái',
    desc: 'Chữ "KT", giờ bóng lăn ở cột trạng thái (đo ở tab Lịch thi đấu).',
    kind: 'schedule', preview: ROW,
    parts: [
      { label: 'Nhãn', sel: inRow('.vne-match-status-label'), props: TXT },
      { label: 'Giờ', sel: inRow('.vne-match-kickoff'), props: TXT },
    ],
  },
  {
    id: 'widget-lich-tren', group: 'Tổng quan', name: 'Dải lịch trên đầu trang Tổng quan',
    desc: 'Các ô trận nhỏ trượt ngang ở tab Tổng quan.',
    kind: 'overview', preview: LT('.vne-widget-match-item'),
    parts: [
      { label: 'Ô trận', sel: LT('.vne-widget-match-item'), props: ['w', 'h', 'pad', 'bg', 'border', 'radius'] },
      { label: 'Thời gian', sel: LT('.vne-widget-match-time'), props: TXT },
      { label: 'Tên đội', sel: LT('.vne-widget-team-name'), props: TXT },
      { label: 'Logo', sel: LT('.vne-widget-team-logo'), props: ['w', 'h'] },
      { label: 'Tỉ số', sel: LT('.vne-widget-match-score'), props: TXT },
    ],
  },
  {
    id: 'tin-tuc', group: 'Tổng quan', name: 'Tin tức',
    desc: 'Danh sách tin ở tab Tổng quan.',
    kind: 'overview', preview: LT('.vne-league-news-item'),
    parts: [
      { label: 'Mục tin', sel: LT('.vne-league-news-item'), props: ['pad', 'border', 'gap'] },
      { label: 'Ảnh', sel: LT('.vne-league-news-thumb'), props: ['w', 'h', 'radius'] },
      { label: 'Tiêu đề', sel: LT('.vne-league-news-heading'), props: TXT },
      { label: 'Mô tả', sel: LT('.vne-league-news-lead'), props: TXT },
      { label: 'Thời gian', sel: LT('.vne-league-news-footer .vne-news-time'), props: TXT },
    ],
  },
  {
    id: 'du-doan', group: 'Tổng quan', name: 'Thẻ Dự đoán tỉ số',
    desc: 'Thẻ dự đoán ở cột phải tab Tổng quan.',
    kind: 'overview', preview: LT('.vne-prediction-card'),
    parts: [
      { label: 'Khung', sel: LT('.vne-prediction-card'), props: ['pad', 'bg', 'border', 'radius'] },
      { label: 'Tiêu đề', sel: LT('.vne-prediction-title'), props: TXT },
      { label: 'Mục trận', sel: LT('.vne-prediction-item'), props: ['pad', 'border'] },
      { label: 'Giờ', sel: LT('.vne-prediction-kickoff'), props: TXT },
      { label: 'Tên đội', sel: LT('.vne-prediction-team-name'), props: TXT },
      { label: 'Nút dự đoán', sel: LT('.vne-btn-predict'), props: ['font', 'size', 'weight', 'color', 'bg', 'h', 'pad', 'radius'] },
    ],
  },
  {
    id: 'top-ghi-ban', group: 'Tổng quan', name: 'Thẻ Top ghi bàn',
    desc: 'Bảng top cầu thủ ghi bàn ở cột phải tab Tổng quan.',
    kind: 'overview', preview: LT('.vne-sidebar-scorers-card'),
    parts: [
      { label: 'Khung', sel: LT('.vne-sidebar-scorers-card'), props: ['pad', 'bg', 'border', 'radius'] },
      { label: 'Tiêu đề', sel: { league: '.lg-topscorers-header h2', team: '.tm-topscorers-header h2' }, props: TXT },
      { label: 'Ô tiêu đề cột', sel: { league: '.lg-topscorers-table th', team: '.tm-topscorers-table th' }, props: ['font', 'size', 'weight', 'color', 'pad'] },
      { label: 'Ô dữ liệu', sel: { league: '.lg-topscorers-table td', team: '.tm-topscorers-table td' }, props: ['font', 'size', 'weight', 'color', 'pad', 'border'] },
      { label: 'Số bàn', sel: { league: '.lg-topscorers-goals', team: '.tm-topscorers-goals' }, props: TXT },
    ],
  },
  {
    id: 'bxh-tieu-de', group: 'Bảng xếp hạng', name: 'Tiêu đề khối Bảng xếp hạng',
    desc: 'Tiêu đề phía trên bảng xếp hạng đầy đủ.',
    kind: 'standings', preview: LT('.vne-subpage-header-bar'),
    parts: [
      { label: 'Khối', sel: LT('.vne-subpage-header-bar'), props: ['pad', 'border'] },
      { label: 'Chữ', sel: LT('.vne-subpage-title'), props: TXT },
    ],
  },
  {
    id: 'bxh-bang', group: 'Bảng xếp hạng', name: 'Bảng xếp hạng: hàng và ô',
    desc: 'Bảng đầy đủ ở tab Bảng xếp hạng.',
    kind: 'standings', preview: LT('.vne-full-standings-card'),
    parts: [
      { label: 'Ô tiêu đề cột', sel: LT('.vne-full-standings-card th'), props: ['font', 'size', 'weight', 'color', 'bg', 'pad', 'h'] },
      { label: 'Ô dữ liệu', sel: LT('.vne-full-standings-card tbody td:not(.td-left)'), props: ['font', 'size', 'weight', 'color', 'pad', 'h', 'border'] },
      { label: 'Tên đội', sel: LT('.vne-full-team-name'), props: TXT },
      { label: 'Logo', sel: LT('.vne-full-team-logo'), props: ['w', 'h'] },
    ],
  },
  {
    id: 'bxh-huy-hieu', group: 'Bảng xếp hạng', name: 'Bảng xếp hạng: hạng, điểm, phong độ',
    desc: 'Ô số hạng có màu khu vực, ô điểm, các chấm phong độ T/H/B.',
    kind: 'standings', preview: LT('.vne-full-standings-card tbody tr'),
    parts: [
      { label: 'Ô hạng', sel: LT('.rank-box'), props: ['w', 'h', 'radius', 'font', 'size', 'weight', 'color', 'bg'] },
      { label: 'Ô hạng (dự cúp C1)', sel: LT('.rank-box.zone-c1'), props: ['color', 'bg'] },
      { label: 'Ô hạng (xuống hạng)', sel: LT('.rank-box.zone-rel'), props: ['color', 'bg'] },
      { label: 'Điểm', sel: LT('.vne-pts-badge'), props: TXT },
      { label: 'Phong độ: Thắng', sel: LT('.forme-badge.forme-w'), props: ['w', 'h', 'radius', 'size', 'weight', 'color', 'bg'] },
      { label: 'Phong độ: Hòa', sel: LT('.forme-badge.forme-d'), props: ['color', 'bg'] },
      { label: 'Phong độ: Thua', sel: LT('.forme-badge.forme-l'), props: ['color', 'bg'] },
      { label: 'Chú thích', sel: LT('.vne-legend-item'), props: TXT },
    ],
  },
);

const GROUP_ORDER = ['Khung trang', 'Hàng trận', 'Trạng thái', 'Tiêu đề', 'Điều hướng', 'Nút', 'Tổng quan', 'Bảng xếp hạng'];
COMPONENTS.sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));

const STORE_KEY = 'ds-wants-v1';
const ds = {
  frames: {},        // `${kind}|${page}|${width}` → { iframe, ready: Promise }
  slots: {},         // `${page}|${width}` → { crop, empty, open }
  results: {},       // `${comp}|${part}|${prop}|${width}|${page}` → { text, token, swatch, missing }
  tokens: null,
  current: null,
  onlyDiff: false,
  wants: {},
  measured: 0,
};

/* ---------- Tiện ích ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const tpl = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);
const slot = (el, name) => el.querySelector(`[data-slot="${name}"]`);
const px = (v) => Math.round(parseFloat(v) * 10) / 10;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function loadWants() {
  try { ds.wants = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { ds.wants = {}; }
}
function saveWants() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(ds.wants)); } catch { /* bộ nhớ trình duyệt bị chặn: vẫn dùng được trong phiên */ }
}
function setStatus(text) { $('#ds-status').textContent = text; }

/* ---------- Token VDS: giá trị → tên ---------- */
function buildTokenIndex() {
  const names = new Set();
  for (const sheet of document.styleSheets) {
    if (!sheet.href || !sheet.href.includes('/tokens/vds.css')) continue;
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of rules) {
      if (!rule.style || !/^:root\b/.test(rule.selectorText || '')) continue;
      for (const prop of rule.style) if (prop.startsWith('--vds-')) names.add(prop);
    }
  }
  const probe = document.createElement('div');
  probe.className = 'ds-probe';
  document.body.append(probe);
  const index = { len: new Map(), color: new Map() };
  const add = (map, key, name) => { if (!map.has(key)) map.set(key, []); map.get(key).push(name); };
  for (const name of names) {
    const short = name.slice(6);
    if (/^(spacing|typography-font-size|radii|dimension|border-weight|component-divider-thickness)/.test(short)) {
      probe.style.setProperty('width', `var(${name})`);
      const w = getComputedStyle(probe).width;
      probe.style.removeProperty('width');
      if (w.endsWith('px')) add(index.len, String(px(w)), short);
    } else if (/^(text|surface|border|component|icon)/.test(short) && !/(thickness|radius|weight|size|spacing|height|width)/.test(short)) {
      probe.style.setProperty('color', `var(${name}, transparent)`);
      const c = getComputedStyle(probe).color;
      probe.style.removeProperty('color');
      if (c && c !== 'rgba(0, 0, 0, 0)') add(index.color, c, short);
    }
  }
  probe.remove();
  ds.tokens = index;
}

function tokenFor(kind, key, groups = []) {
  const list = (kind === 'color' ? ds.tokens.color : ds.tokens.len).get(key) || [];
  if (!list.length) return '';
  for (const g of groups) {
    const hit = list.find((n) => n.startsWith(g));
    if (hit) return hit;
  }
  return groups.length ? '' : list[0];
}

/* ---------- Đọc giá trị một thuộc tính ---------- */
function readProp(prop, el, win) {
  const cs = win.getComputedStyle(el);
  const groups = DS_PROPS[prop].tok || [];
  const rect = el.getBoundingClientRect();
  const lenVal = (v) => {
    const n = px(v);
    if (Number.isNaN(n)) return { text: v };
    const t = n === 0 ? '' : tokenFor('len', String(n), groups);
    return { text: `${n}px`, token: t };
  };
  switch (prop) {
    case 'font': return { text: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim() };
    case 'size': return lenVal(cs.fontSize);
    case 'lh': return { text: cs.lineHeight === 'normal' ? 'normal' : `${px(cs.lineHeight)}px` };
    case 'weight': return { text: cs.fontWeight };
    case 'color':
    case 'bg': {
      const c = prop === 'color' ? cs.color : cs.backgroundColor;
      if (c === 'rgba(0, 0, 0, 0)') return { text: 'Trong suốt' };
      return { text: c.replace(/\s+/g, ' '), token: tokenFor('color', c, groups), swatch: c };
    }
    case 'w': return { text: `${Math.round(rect.width)}px`, token: tokenFor('len', String(Math.round(rect.width)), groups) };
    case 'h': return { text: `${Math.round(rect.height)}px`, token: tokenFor('len', String(Math.round(rect.height)), groups) };
    case 'pad':
    case 'gap': {
      const parts = prop === 'pad'
        ? [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft]
        : [cs.rowGap, cs.columnGap];
      if (prop === 'gap' && parts[0] === 'normal') return { text: 'Không' };
      let vals = parts.map(px);
      if (prop === 'pad') {
        if (vals[1] === vals[3] && vals[0] === vals[2]) vals = vals[0] === vals[1] ? [vals[0]] : [vals[0], vals[1]];
      } else if (vals[0] === vals[1]) vals = [vals[0]];
      const tokens = vals.map((v) => (v === 0 ? '0' : tokenFor('len', String(v), groups) || '?'));
      return { text: vals.map((v) => `${v}px`).join(' '), token: tokens.every((t) => t === '0') ? '' : tokens.join(' · ') };
    }
    case 'radius': {
      const r = cs.borderTopLeftRadius;
      if (r === '0px') return { text: 'Không' };
      return lenVal(r);
    }
    case 'border': {
      if (cs.borderBottomStyle === 'none' || cs.borderBottomWidth === '0px') return { text: 'Không' };
      const c = cs.borderBottomColor;
      return { text: `${px(cs.borderBottomWidth)}px ${cs.borderBottomStyle}`, token: tokenFor('color', c, groups), swatch: c };
    }
    case 'show': return { text: 'Có hiện' };
    default: return { text: '' };
  }
}

/* Tìm phần tử hiển thị đầu tiên; nếu chỉ có phần tử bị ẩn thì trả về kèm cờ hidden */
function findEl(doc, win, sel) {
  if (!sel) return null;
  let list;
  try { list = [...doc.querySelectorAll(sel)]; } catch { return null; }
  const shown = list.find((e) => e.getClientRects().length && win.getComputedStyle(e).visibility !== 'hidden');
  if (shown) return { el: shown, hidden: false };
  return list.length ? { el: list[0], hidden: true } : null;
}

/* ---------- Iframe trang thật ---------- */
function frameKey(route, width) { return `${route}|${width}`; }

/* scrollIntoView / focus trong iframe cùng origin sẽ cuộn cả trang danh mục và khung cắt.
   Thay bằng bản chỉ cuộn các vùng cuộn bên trong trang thật. Trả về true khi đã vá. */
function patchScroll(win) {
  if (win.__dsPatched) return true;
  if (!win.Element || !win.document || !win.document.documentElement) return false;
  const proto = win.Element.prototype;
  proto.scrollIntoView = function scrollInside() {
    const r = this.getBoundingClientRect();
    for (let p = this.parentElement; p && p !== win.document.body; p = p.parentElement) {
      const cs = win.getComputedStyle(p);
      const canX = /(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth;
      const canY = /(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight;
      if (!canX && !canY) continue;
      const pr = p.getBoundingClientRect();
      if (canX) p.scrollLeft += (r.left + r.width / 2) - (pr.left + pr.width / 2);
      if (canY) p.scrollTop += (r.top + r.height / 2) - (pr.top + pr.height / 2);
    }
  };
  if (proto.scrollIntoViewIfNeeded) proto.scrollIntoViewIfNeeded = proto.scrollIntoView;
  const focus = win.HTMLElement.prototype.focus;
  win.HTMLElement.prototype.focus = function focusNoScroll(opts) { return focus.call(this, { ...(opts || {}), preventScroll: true }); };
  win.__dsPatched = true;
  return true;
}

function makeFrame(route, page, width, readySels) {
  const p = DS_PAGES.find((x) => x.id === page);
  const w = DS_WIDTHS.find((x) => x.id === width);
  const iframe = document.createElement('iframe');
  iframe.className = 'ds-frame';
  iframe.title = `${p.label}, ${w.label}`;
  iframe.setAttribute('tabindex', '-1');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.width = String(w.w);
  iframe.height = String(w.h);
  iframe.dataset.route = route;
  // API có thể lỗi khi nhiều trang tải cùng lúc: chưa có dữ liệu sau ~15 giây thì tải lại một lần
  let tries = 0;
  const ready = new Promise((resolve) => {
    iframe.addEventListener('load', async () => {
      tries += 1;
      patchScroll(iframe.contentWindow);
      const doc = iframe.contentDocument;
      const style = doc.createElement('style');
      style.textContent = '.ds-target{outline:2px solid var(--vds-border-focus) !important;outline-offset:2px !important}';
      doc.head.append(style);
      let ok = false;
      for (let i = 0; i < 50; i++) {
        if (readySels.every((sel) => doc.querySelector(sel))) { ok = true; break; }
        await wait(300);
      }
      if (!ok && tries < 2) { iframe.contentWindow.location.reload(); return; }
      await wait(600);
      resolve(iframe);
    });
  });
  ds.slots[`${page}|${width}`].crop.append(iframe);
  // Vá sớm nhất có thể, trước khi script của trang chạy xong
  const tryPatch = () => {
    let win = null;
    try { win = iframe.contentWindow; if (win.location.pathname !== route) win = null; } catch { win = null; }
    if (win && patchScroll(win)) return;
    if (!iframe.isConnected) return;
    requestAnimationFrame(tryPatch);
  };
  const frame = { iframe, ready, start: () => { iframe.src = route; requestAnimationFrame(tryPatch); return ready; } };
  ds.frames[frameKey(route, width)] = frame;
  return frame;
}

/* ---------- Đo ---------- */
function measureFrame(route, page, width) {
  const { iframe } = ds.frames[frameKey(route, width)];
  const doc = iframe.contentDocument;
  const win = iframe.contentWindow;
  if (!doc || !win) return;
  const pg = DS_PAGES.find((x) => x.id === page);
  for (const comp of COMPONENTS) {
    if (pg.routes[comp.kind] !== route) continue;
    comp.parts.forEach((part, pi) => {
      const found = findEl(doc, win, part.sel[page]);
      for (const prop of part.props) {
        const key = `${comp.id}|${pi}|${prop}|${width}|${page}`;
        if (!part.sel[page]) { ds.results[key] = { text: 'Không có', missing: true }; continue; }
        if (!found) { ds.results[key] = { text: 'Không thấy', missing: true }; continue; }
        if (found.hidden) {
          ds.results[key] = prop === 'show' ? { text: 'Ẩn' } : { text: 'Đang ẩn', missing: true };
          continue;
        }
        ds.results[key] = readProp(prop, found.el, win);
      }
    });
  }
}

/* Mỗi đường dẫn × bề rộng một iframe, dùng chung cho mọi kind trỏ cùng đường dẫn. Tải tối đa 4 trang cùng lúc. */
async function measureAll() {
  ds.measured = 0;
  const kinds = [...new Set(COMPONENTS.map((c) => c.kind))];
  const jobs = [];
  for (const width of DS_WIDTHS) {
    for (const page of DS_PAGES) {
      const byRoute = {};
      kinds.forEach((k) => { const r = page.routes[k]; if (r) (byRoute[r] = byRoute[r] || []).push(KIND_READY[k]); });
      Object.entries(byRoute).forEach(([route, sels]) => jobs.push({ route, page: page.id, width: width.id, sels: [...new Set(sels)] }));
    }
  }
  const total = jobs.length;
  const run = async (job) => {
    const frame = ds.frames[frameKey(job.route, job.width)] || makeFrame(job.route, job.page, job.width, job.sels);
    await frame.start();
    measureFrame(job.route, job.page, job.width);
    ds.measured += 1;
    setStatus(`Đã đo ${ds.measured}/${total} trang.`);
    renderNav();
    const cur = COMPONENTS.find((c) => c.id === ds.current);
    if (cur && DS_PAGES.find((x) => x.id === job.page).routes[cur.kind] === job.route) renderComponent();
  };
  const queue = jobs.slice();
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) await run(queue.shift());
  });
  await Promise.all(workers);
  setStatus(`Đo xong lúc ${new Date().toTimeString().slice(0, 5)}. Dữ liệu trận lấy từ API đang chạy.`);
}

/* ---------- So sánh ---------- */
function rowValues(comp, pi, prop, width) {
  return pagesFor(comp).map((p) => ds.results[`${comp.id}|${pi}|${prop}|${width}|${p.id}`]);
}
function rowDiff(values) {
  const present = values.filter((v) => v && !v.missing).map((v) => v.text);
  if (present.length < 2) return { diff: false, common: present[0] };
  const counts = {};
  present.forEach((t) => { counts[t] = (counts[t] || 0) + 1; });
  const common = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  return { diff: new Set(present).size > 1, common };
}
function compDiffCount(comp) {
  let n = 0;
  comp.parts.forEach((part, pi) => part.props.forEach((prop) => DS_WIDTHS.forEach((w) => {
    if (rowDiff(rowValues(comp, pi, prop, w.id)).diff) n += 1;
  })));
  return n;
}
function compMeasured(comp) {
  return pagesFor(comp).some((p) => ds.results[`${comp.id}|0|${comp.parts[0].props[0]}|desktop|${p.id}`]);
}

/* ---------- Điều hướng ---------- */
function renderNav() {
  const list = $('#ds-nav-list');
  list.replaceChildren();
  let totalDiff = 0;
  let group = '';
  COMPONENTS.forEach((comp, i) => {
    const measured = compMeasured(comp);
    const diff = measured ? compDiffCount(comp) : 0;
    totalDiff += diff;
    if (ds.onlyDiff && measured && diff === 0) return;
    const item = tpl('tpl-ds-nav-item');
    if (comp.group !== group) {
      group = comp.group;
      item.dataset.group = group;
    }
    const link = item.querySelector('a');
    link.href = `#${comp.id}`;
    if (comp.id === ds.current) link.setAttribute('aria-current', 'page');
    slot(item, 'name').textContent = `${i + 1}. ${comp.name}`;
    const meta = slot(item, 'meta');
    meta.textContent = !measured ? 'Đang đo' : diff ? `Lệch ${diff}` : 'Khớp';
    meta.classList.toggle('is-diff', measured && diff > 0);
    meta.classList.toggle('is-ok', measured && diff === 0);
    list.append(item);
  });
  const done = COMPONENTS.filter(compMeasured).length;
  $('#ds-summary').textContent = done < COMPONENTS.length
    ? `Đang đo… ${done}/${COMPONENTS.length} thành phần`
    : `${COMPONENTS.length} thành phần · ${totalDiff} chỗ lệch`;
}

/* ---------- Chi tiết thành phần ---------- */
function renderComponent() {
  const comp = COMPONENTS.find((c) => c.id === ds.current);
  if (!comp) return;
  const index = COMPONENTS.indexOf(comp);
  $('#ds-comp-index').textContent = `${comp.group} · ${index + 1}/${COMPONENTS.length}`;
  $('#ds-comp-name').textContent = comp.name;
  $('#ds-comp-desc').textContent = comp.desc;
  const measured = compMeasured(comp);
  const diff = measured ? compDiffCount(comp) : 0;
  const pill = $('#ds-comp-state');
  pill.textContent = !measured ? 'Đang đo' : diff ? `Lệch ${diff} chỗ` : 'Khớp giữa các trang';
  pill.classList.toggle('is-diff', measured && diff > 0);
  pill.classList.toggle('is-ok', measured && diff === 0);

  const dl = $('#ds-comp-selectors');
  dl.replaceChildren();
  pagesFor(comp).forEach((p) => {
    const sels = [...new Set(comp.parts.map((part) => part.sel[p.id]).filter(Boolean))];
    dl.append(
      vnH('dt', { class: 'vds-text-microcopy-label-bold-xs' }, p.label),
      vnH('dd', {}, sels.length ? sels.map((s) => vnH('code', {}, s)) : vnH('span', { class: 'ds-subdued' }, 'Không có')),
    );
  });

  DS_WIDTHS.forEach((w) => renderTable(comp, w.id));
  renderPreviews(comp);
  const note = noteInput();
  if (note) note.value = ds.wants[`${comp.id}|note`] || '';
}

function renderTable(comp, width) {
  const table = $(`.ds-table[data-width="${width}"]`);
  table.replaceChildren();
  const head = vnH('tr', {},
    vnH('th', { scope: 'col', class: 'vds-text-microcopy-label-bold-xs' }, 'Thuộc tính'),
    pagesFor(comp).map((p) => vnH('th', { scope: 'col', class: 'vds-text-microcopy-label-bold-xs' }, p.label)),
    vnH('th', { scope: 'col', class: 'vds-text-microcopy-label-bold-xs ds-want-head' }, 'Muốn'),
  );
  table.append(vnH('thead', {}, head));
  const body = vnH('tbody', {});
  let shown = 0;
  comp.parts.forEach((part, pi) => part.props.forEach((prop) => {
    const values = rowValues(comp, pi, prop, width);
    const { diff, common } = rowDiff(values);
    if (ds.onlyDiff && !diff) return;
    shown += 1;
    const row = tpl('tpl-ds-row');
    row.classList.toggle('is-diff', diff);
    slot(row, 'prop').textContent = DS_PROPS[prop].label;
    slot(row, 'part').textContent = part.label;
    const wantCell = slot(row, 'want');
    values.forEach((v) => {
      const cell = tpl('tpl-ds-cell');
      const text = slot(cell, 'text');
      if (!v) {
        text.textContent = '…';
        cell.classList.add('is-pending');
      } else {
        text.textContent = v.text;
        slot(cell, 'token').textContent = v.token || '';
        if (v.swatch) {
          const sw = slot(cell, 'swatch');
          sw.hidden = false;
          sw.style.setProperty('--ds-swatch', v.swatch);
        }
        cell.classList.toggle('is-missing', !!v.missing);
        cell.classList.toggle('is-odd', diff && !v.missing && v.text !== common);
      }
      const use = slot(cell, 'use');
      if (!v || v.missing) use.remove();
      else {
        use.dataset.key = `${comp.id}|${pi}|${prop}|${width}`;
        use.dataset.value = v.token ? `${v.text} (${v.token})` : v.text;
        use.setAttribute('aria-label', `Dùng ${v.text} làm giá trị muốn`);
      }
      row.insertBefore(cell, wantCell);
    });
    const key = `${comp.id}|${pi}|${prop}|${width}`;
    const field = vnH('vds-input-text-field', {
      size: 'sm', label: `Muốn: ${DS_PROPS[prop].label}${part.label ? ` (${part.label})` : ''}`,
      'label-hidden': true, id: `ds-want-${key.replace(/[^a-z0-9]+/gi, '-')}`, 'data-key': key,
    });
    wantCell.append(field);
    body.append(row);
  }));
  if (!shown) {
    body.append(vnH('tr', {}, vnH('td', { colspan: String(pagesFor(comp).length + 2), class: 'ds-table-empty vds-text-microcopy-helper-regular-sm' }, 'Không có chỗ lệch ở bề rộng này.')));
  }
  table.append(body);
  // vds-components.js dựng thẻ bất đồng bộ: điền giá trị đã lưu sau khi ô nhập xuất hiện
  requestAnimationFrame(() => fillWantInputs(table));
}

function fillWantInputs(root) {
  root.querySelectorAll('input[data-key]').forEach((input) => {
    input.value = ds.wants[input.dataset.key] || '';
  });
}

/* ---------- Ảnh cắt từ trang thật ---------- */
function renderPreviews(comp) {
  DS_PAGES.forEach((p) => DS_WIDTHS.forEach((w) => {
    const s = ds.slots[`${p.id}|${w.id}`];
    const route = p.routes[comp.kind];
    s.fig.hidden = !route;
    if (!route) return;
    s.open.href = route;
    Object.values(ds.frames).forEach(({ iframe }) => {
      if (iframe.parentElement === s.crop) iframe.classList.toggle('is-active', iframe.dataset.route === route);
    });
    showCrop(comp, p.id, w.id);
  }));
}

async function showCrop(comp, page, width) {
  const s = ds.slots[`${page}|${width}`];
  const frame = ds.frames[frameKey(DS_PAGES.find((x) => x.id === page).routes[comp.kind], width)];
  const setEmpty = (text) => {
    s.empty.textContent = text;
    s.empty.hidden = false;
    s.crop.classList.add('is-empty');
  };
  if (!comp.preview[page]) { setEmpty('Trang này không có thành phần này.'); return; }
  if (!frame) { setEmpty('Đang tải trang…'); return; }
  setEmpty('Đang tải trang…');
  await frame.ready;
  if (ds.current !== comp.id) return;
  const doc = frame.iframe.contentDocument;
  const win = frame.iframe.contentWindow;
  const found = findEl(doc, win, comp.preview[page]);
  if (!found || found.hidden) { setEmpty('Không hiện ở trạng thái mặc định của trang.'); return; }
  doc.querySelectorAll('.ds-target').forEach((e) => e.classList.remove('ds-target'));
  const target = comp.previewParent ? found.el.parentElement : found.el;
  const partHit = findEl(doc, win, comp.parts[0].sel[page]);
  (partHit && !partHit.hidden ? partHit.el : target).classList.add('ds-target');
  // Cuộn riêng cửa sổ iframe (scrollIntoView sẽ cuộn cả trang danh mục)
  const W = DS_WIDTHS.find((x) => x.id === width);
  const before = target.getBoundingClientRect();
  win.scrollTo(0, Math.max(0, before.top + win.scrollY - (W.h - before.height) / 2));
  const r = target.getBoundingClientRect();
  const pad = 12;
  const x0 = Math.max(0, r.left - pad);
  const y0 = Math.max(0, r.top - pad);
  const cw = Math.min(W.w - x0, r.width + pad * 2);
  const ch = Math.min(W.h - y0, r.height + pad * 2);
  const avail = s.crop.parentElement.clientWidth;
  const scale = Math.min(1, avail / cw);
  s.empty.hidden = true;
  s.crop.classList.remove('is-empty');
  s.crop.scrollTop = 0;
  s.crop.scrollLeft = 0;
  s.crop.style.setProperty('--ds-cw', `${Math.round(cw * scale)}px`);
  s.crop.style.setProperty('--ds-ch', `${Math.round(ch * scale)}px`);
  s.crop.style.setProperty('--ds-x', String(x0));
  s.crop.style.setProperty('--ds-y', String(y0));
  s.crop.style.setProperty('--ds-s', String(scale));
}

/* ---------- Yêu cầu sửa ---------- */
function buildRequest() {
  const lines = [];
  for (const comp of COMPONENTS) {
    const items = [];
    comp.parts.forEach((part, pi) => part.props.forEach((prop) => DS_WIDTHS.forEach((w) => {
      const want = (ds.wants[`${comp.id}|${pi}|${prop}|${w.id}`] || '').trim();
      if (!want) return;
      const now = pagesFor(comp).map((p) => {
        const v = ds.results[`${comp.id}|${pi}|${prop}|${w.id}|${p.id}`];
        return `${p.label} ${v ? v.text : '?'}`;
      }).join(', ');
      items.push(`- ${w.label}${part.label ? ` · ${part.label}` : ''} · ${DS_PROPS[prop].label}: hiện tại ${now} → muốn: ${want}`);
    })));
    const note = (ds.wants[`${comp.id}|note`] || '').trim();
    if (!items.length && !note) continue;
    const sels = pagesFor(comp).map((p) => {
      const s = [...new Set(comp.parts.map((part) => part.sel[p.id]).filter(Boolean))];
      return s.length ? `${p.label}: ${s.join(', ')}` : '';
    }).filter(Boolean).join(' | ');
    lines.push(`[${comp.name}] (selector: ${sels})`, ...items);
    if (note) lines.push(`- Ghi chú: ${note}`);
    lines.push('');
  }
  if (!lines.length) return '';
  return [
    'Áp dụng chuẩn giao diện theo Danh mục giao diện (public/design-system.html, đo ngày ' + new Date().toLocaleDateString('vi-VN') + ').',
    'Chỉ sửa CSS (css/pages/<trang>.css hoặc nối cuối css/vds-adaptations.css nếu là rule chung), dùng token var(--vds-*), "Desktop" = >768px, "Mobile" = ≤768px (trang chủ ≤640px). Tăng ?v= file đã sửa, kiểm git diff --check.',
    '',
    ...lines,
  ].join('\n');
}

/* ---------- Hành động (gọi qua data-action) ---------- */
function dsRemeasure() {
  Object.values(ds.frames).forEach(({ iframe }) => iframe.remove());
  ds.frames = {};
  ds.results = {};
  renderNav();
  renderComponent();
  setStatus('Đang tải lại các trang…');
  measureAll();
}

async function dsCopyRequest() {
  const text = buildRequest();
  const box = $('#ds-request');
  if (!text) {
    setStatus('Chưa có ô "Muốn" hay ghi chú nào được điền.');
    box.hidden = true;
    return;
  }
  $('#ds-request-text').textContent = text;
  box.hidden = false;
  try {
    await navigator.clipboard.writeText(text);
    setStatus('Đã sao chép yêu cầu. Dán vào Codex hoặc Claude.');
  } catch {
    setStatus('Không sao chép tự động được. Chọn khối "Yêu cầu đã tạo" rồi sao chép tay.');
  }
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function dsToggleOnlyDiff() {
  // vds-components.js đổi trạng thái chip trước; đọc lại sau một nhịp
  requestAnimationFrame(() => {
    const chip = document.getElementById('ds-only-diff');
    ds.onlyDiff = chip.classList.contains('vds-selection-item-chip--selected') || chip.getAttribute('aria-pressed') === 'true';
    renderNav();
    renderComponent();
  });
}

function dsUseValue(btn) {
  const key = btn.dataset.key;
  ds.wants[key] = btn.dataset.value;
  saveWants();
  const input = document.querySelector(`input[data-key="${CSS.escape(key)}"]`);
  if (input) input.value = btn.dataset.value;
}

function noteInput() { return document.querySelector('#ds-note-input input, input#ds-note-input'); }

/* ---------- Khởi động ---------- */
function buildSlots() {
  DS_WIDTHS.forEach((w) => {
    const host = $(`.ds-previews[data-width="${w.id}"]`);
    DS_PAGES.forEach((p) => {
      const fig = tpl('tpl-ds-preview');
      slot(fig, 'page').textContent = p.label;
      const crop = slot(fig, 'crop');
      crop.classList.add(`ds-crop--${w.id}`);
      crop.addEventListener('scroll', () => { crop.scrollTop = 0; crop.scrollLeft = 0; }, { passive: true });
      ds.slots[`${p.id}|${w.id}`] = { fig, crop, empty: slot(fig, 'empty'), open: slot(fig, 'open') };
      host.append(fig);
    });
  });
}

function route() {
  const id = location.hash.slice(1);
  ds.current = COMPONENTS.some((c) => c.id === id) ? id : COMPONENTS[0].id;
  renderNav();
  renderComponent();
}

document.addEventListener('input', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.dataset.key) {
    ds.wants[input.dataset.key] = input.value;
    saveWants();
  } else if (input === noteInput() && ds.current) {
    ds.wants[`${ds.current}|note`] = input.value;
    saveWants();
  }
});

/* Trang thật trong iframe có thể cuộn trang danh mục trước khi kịp vá (lúc script trang chạy).
   Chỉ cho trang danh mục cuộn khi người dùng vừa thao tác. */
let dsUserAt = 0;
let dsScrollY = 0;
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((type) => {
  window.addEventListener(type, () => { dsUserAt = Date.now(); }, { passive: true, capture: true });
});
window.addEventListener('scroll', () => {
  if (Date.now() - dsUserAt < 1500) dsScrollY = window.scrollY;
  else if (Math.abs(window.scrollY - dsScrollY) > 1) window.scrollTo(0, dsScrollY);
}, { passive: true });

window.addEventListener('hashchange', () => { dsUserAt = Date.now(); route(); });
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { const c = COMPONENTS.find((x) => x.id === ds.current); if (c) renderPreviews(c); }, 200);
});

document.addEventListener('DOMContentLoaded', () => {
  loadWants();
  buildTokenIndex();
  buildSlots();
  route();
  measureAll();
});
