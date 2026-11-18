/* Dữ liệu cho công cụ Specs (dev-specs.js). Mỗi vùng: sel (CSS selector), id (mã trong specs), status, what,
   topicSummary { overview, display, rule } (danh sách mẫu Header CH-10), display / detail (nội dung Xem thêm), mobile, code, risks.
   status: ok = Đã chạy · sim = Mô phỏng · hidden = Đang ẩn · bug = Có lỗi đã biết.
   Tài liệu docs/specs-lich-thi-dau.html mục “Đặc tả theo vùng” được sinh từ file này: node scripts/specs-doc-sync.mjs */
(() => {
const a = (label, href) => ({ label, href });
// ---------- Khối dùng chung giữa trang Giải và trang Đội (nhiều tab) ----------
// Mỗi hàm trả nội dung Specs của một loại khối; vùng cụ thể chỉ thêm key, sel, tab, name, id, status.
const PAGE = { giai: 'Chi tiết giải', doi: 'Chi tiết đội' };
const block = (base, extra) => Object.assign({}, base, extra);

const SH = {
  dayStrip: (page, results) => ({
    name: results ? 'Thanh ngày (Kết quả)' : 'Thanh ngày (Lịch thi đấu)',
    what: 'Thanh “Ngày thi đấu” dính đầu danh sách: mỗi ô là một ngày có trận, cuối thanh là nút lọc.',
    shared: 'Cùng hành vi ở tab Lịch thi đấu và Kết quả của trang Giải và trang Đội. Trang Giải có thêm nút ★ đội yêu thích và tab Đội trong Bộ lọc.',
    topicSummary: {
      overview: ['Cho biết đang đọc ngày nào và nhảy nhanh tới ngày đó trong danh sách bên dưới.'],
      display: [
        `Nhãn “Ngày thi đấu:” kèm icon lịch, dải ô ngày cuộn ngang, cuối thanh là ${page === 'giai' ? 'nút ★ và nút Bộ lọc' : 'nút Bộ lọc'}.`,
        'Mỗi ô: “Hôm nay” hoặc tên thứ, dòng dưới d/m (bỏ số 0). Ô cuối tuần có kiểu riêng; ô đang chọn active, aria-current="date".',
        results ? 'Kết quả: ngày mới nhất ở bên trái, lùi dần sang phải.' : 'Lịch thi đấu: ngày gần nhất ở bên trái, tăng dần sang phải.',
        'Thanh dính ngay dưới banner khi cuộn trên desktop và mobile (cao khoảng 61–69px).'
      ],
      rule: [
        'Chỉ có ngày đang hiện trong danh sách theo chế độ và bộ lọc; không có ô cho ngày trống.',
        'Bấm ô: cuộn tới nhóm ngày, chừa chiều cao banner và thanh ngày. Cuộn danh sách: ô đổi theo nhóm ngày vừa chạm mép dưới thanh; ô đang chọn tự trượt vào tầm nhìn.',
        results ? 'Ngày neo khi vào tab: ngày mới nhất.' : page === 'giai'
          ? 'Ngày neo khi vào tab: Hôm nay nếu có trận, nếu không thì ngày có trận gần nhất phía sau.'
          : 'Ngày neo khi vào tab: ngày đầu dải (ngày có trận gần nhất từ Hôm nay).'
      ]
    },
    detail: [
      { title: 'Ẩn thanh', items: results ? ['Không ẩn ở Kết quả. Không có kết quả thì danh sách hiện thông báo rỗng.'] : [
        'Chỉ có đúng một trận và chưa lọc gì: ẩn cả thanh và nút lọc.',
        page === 'doi' ? 'Đội không còn trận sắp tới: ẩn thanh, danh sách hiện nút “Xem kết quả đã diễn ra”.' : 'Không có trận nào: danh sách hiện “Chưa có lịch thi đấu phù hợp.”'
      ] }
    ],
    code: page === 'giai'
      ? ['league-detail.js renderLeagueDayMenu / setLeagueActiveDay / selectLeagueDay / leagueAnchorDay', 'league-detail.html #tpl-lg-day-button']
      : ['team-detail.js renderTeamDateMenu / selectFixturesDate / revealTeamFixtureDate', 'team-detail.html #tpl-tm-day-button']
  }),

  dayList: (page, results) => ({
    name: results ? 'Danh sách kết quả' : 'Danh sách lịch thi đấu',
    what: results ? 'Kết quả nhóm theo ngày, ngày mới nhất trước.' : 'Lịch thi đấu nhóm theo ngày, từ Hôm nay về sau.',
    shared: 'Cùng khung nhóm ngày ở tab Lịch thi đấu và Kết quả của trang Giải và trang Đội; hàng trận dùng chung “Hàng trận giải/đội”.',
    topicSummary: {
      overview: [results ? 'Xem lại mọi trận đã đá, theo từng ngày.' : 'Xem mọi trận sắp tới, theo từng ngày.'],
      display: [
        page === 'giai'
          ? `Tiêu đề ngày: ${results ? '“Hôm nay”' : '“Hôm nay, 18/11/2026”'} hoặc “Thứ bảy, 21/11/2026”, bỏ số 0 đầu.`
          : `Tiêu đề ngày: ${results ? '“Hôm nay”' : '“Hôm nay, 18/11/2026”'} hoặc “Chủ nhật, 22/11/2026”; ngày một chữ số còn số 0 (“03/12/2026”, R-21).`,
        page === 'giai'
          ? 'Trong mỗi ngày: khối Đội yêu thích, khối Trận nổi bật, rồi các trận còn lại theo giờ.'
          : 'Trong mỗi ngày: các trận của đội theo giờ, gồm mọi giải đội tham gia.',
        'Hiện mọi ngày, không gập, không có nút Xem thêm.'
      ],
      rule: [
        results
          ? 'Chỉ trận đã kết thúc (FT, AET, PEN, AWD, WO) và trận đang đá Hôm nay. Trận đang đá có ngày cũ được tính vào Hôm nay.'
          : 'Trận chưa đá, đang đá, hoãn/hủy từ Hôm nay; trận ngày cũ chưa kết thúc bị bỏ.',
        'Khi lọc theo ngày, tuần, vòng hoặc đội: chỉ giữ ngày có trận khớp. Mỗi trận chỉ hiện một lần (theo fixture_id).',
        results ? 'Rỗng: “Chưa có kết quả trận đấu.” Ngày Hôm nay chưa có: “Hôm nay chưa có kết quả trận đấu.”'
          : 'Rỗng: “Chưa có lịch thi đấu phù hợp.”'
      ]
    },
    detail: [
      { title: 'Nguồn dữ liệu', items: page === 'giai'
        ? [[a('/api/league-detail', '/api/league-detail?slug=ngoai-hang-anh'), ': upcomingMatches và pastMatches của giải, lấy từ gw.vnexpress.net/football (cache server).']]
        : [[a('/api/team-detail', '/api/team-detail?slug=barcelona-529'), ': gom trận của đội trong cache fixture của 28 giải, so theo team_id hoặc slug tên đội.'],
          'Giải chưa nạp cache trên server có thể thiếu trận; server nạp trước 10 giải lớn khi gọi API.'] },
      ...(page === 'giai' ? [{ title: 'Khối ưu tiên trong ngày', items: [
        'Đội yêu thích (icon sao): trận có đội trong vne_fav_teams, so ID qua teamIdAliases.',
        'Trận nổi bật (icon lấp lánh): trận theo featured-teams.js (một đội trong danh sách là đủ).',
        'Không có trận thuộc nhóm thì không hiện khối đó.'
      ] }] : [])
    ],
    code: page === 'giai'
      ? ['league-detail.js leagueDayData / renderLeagueDayMatches', 'league-detail.html #tpl-lg-day-section / #tpl-lg-fixture-highlight']
      : ['team-detail.js tmFixtureGroups / teamFixtureDayData / renderTeamMatchesByDate', 'team-detail.html #tpl-tm-day-section']
  }),

  matchRow: page => ({
    name: 'Hàng trận',
    what: 'Một trận trong danh sách giải/đội: trạng thái, hai đội, giờ hoặc tỷ số.',
    shared: 'Dùng chung cho tab Lịch thi đấu, Kết quả của trang Giải (lgMatchRowEl) và trang Đội (tmScheduleRowEl), cùng box Lịch thi đấu cột phải trang Đội. Khác hàng trận trang Lịch (CH-02) ở template và nhãn đang đá.',
    topicSummary: {
      overview: ['Cho biết giờ, trạng thái, tỷ số; bấm hàng để mở trang trận, bấm tên đội để mở trang đội.'],
      display: [
        'Desktop một dòng: cột trạng thái · tên + logo đội nhà · giờ hoặc tỷ số · logo + tên đội khách.',
        'Đã kết thúc: “KT” và giờ đá ở cột trạng thái; đội thắng chữ đậm, đội thua chữ nhạt. Luân lưu thêm “(5)” sau tỷ số.',
        'Mobile: hàng cao khoảng 67px, tên đội rút gọn bằng dấu …'
      ],
      rule: [
        'Chưa đá: giờ GMT+7 bỏ số 0 đầu (9:30); TBD → “Chưa rõ giờ”. Hoãn/Hủy/Tạm hoãn/Bỏ dở: nhãn ở cột trạng thái, vẫn hiện giờ dự kiến.',
        'Đang đá: “Trực tiếp” (không có phút), Nghỉ giữa hiệp, Nghỉ trước hiệp phụ, Đá luân lưu, Tạm ngưng; tỷ số màu đỏ.',
        page === 'giai'
          ? 'Cả hàng là thẻ a tới /tran-dau/{nhà}-vs-{khách}-{id}; tên đội là liên kết /doi-bong/{slug}-{id}.'
          : 'Lớp liên kết phủ hàng tới trang trận; tên đội là liên kết trang đội. Trong box cột phải chỉ tên đội là liên kết đội.'
      ]
    },
    code: page === 'giai' ? ['league-detail.js lgMatchRowEl / lgTeamSideLink', 'league-detail.html #tpl-lg-match-row'] : ['team-detail.js tmScheduleRowEl / tmTeamSideLink', 'team-detail.html #tpl-tm-match-row']
  }),

  tabNews: (page, results) => ({
    name: 'Tin cuối tab',
    what: `20 tin đầu của danh sách tin ${page === 'giai' ? 'giải' : 'đội'}, dạng lưới dưới danh sách trận.`,
    shared: 'Cùng khối ở tab Lịch thi đấu và Kết quả của trang Giải và trang Đội; dùng lại thẻ tin của Tổng quan.',
    topicSummary: {
      overview: ['Gợi ý bài đọc sau khi xem lịch hoặc kết quả.'],
      display: [
        page === 'giai' && results ? 'Đầu khối: “Tin tức {giải} mới nhất” và nhãn “N bài viết mới”.' : 'Không có tiêu đề khối; các thẻ tin nối ngay dưới danh sách trận.',
        'Mỗi thẻ: ảnh, tiêu đề, sapo, thời gian, số bình luận. Desktop lưới trong cột chính; mobile mỗi tin một hàng.'
      ],
      rule: [
        page === 'giai' ? 'Lấy 20 tin đầu của tin giải (cùng nguồn Tổng quan). Không có tin: ẩn cả khối.'
          : 'Lấy 20 tin đầu của tin đội (cùng nguồn Tổng quan, có lẫn tin thể thao khác, R-18). Không có tin: “Chưa có tin tức liên quan đến đội bóng.”',
        page === 'giai' ? 'Số bình luận là số ngẫu nhiên (dữ liệu giả) với tin RSS; tin Bundesliga không có số này.' : 'Số bình luận là số ngẫu nhiên 5–74 (dữ liệu giả).'
      ]
    },
    risks: page === 'doi' ? ['R-18'] : undefined,
    code: page === 'giai' ? ['league-detail.js renderFixturesNews / renderResultsNews / renderNewsCardHtml'] : ['team-detail.js renderFixturesNews / renderResultsNews / renderNewsCardHtml']
  }),

  scorersBox: tabTitle => ({
    name: tabTitle === 'Top cầu thủ ghi bàn' ? 'Top cầu thủ ghi bàn' : 'Vua phá lưới',
    what: 'Box 5 cầu thủ ghi nhiều bàn nhất của giải.',
    shared: 'Một box dùng ở ba tab trang Giải: Tổng quan (tiêu đề Top cầu thủ ghi bàn), Lịch thi đấu và Kết quả (tiêu đề Vua phá lưới).',
    topicSummary: {
      overview: ['Cho biết ai đang dẫn đầu danh sách ghi bàn và dẫn tới bảng đầy đủ.'],
      display: [
        'Bảng #, Cầu thủ / CLB (ảnh, tên; tên CLB là liên kết đội), Bàn. Nút Xem tất cả ở cuối.',
        'Desktop: cột phải dưới quảng cáo 300×600 (Tổng quan: dưới BXH rút gọn). Mobile: Tổng quan chèn trong luồng tin; Lịch và Kết quả nằm cuối tab, sau tin.'
      ],
      rule: [
        '5 người đầu của topscorers. Ảnh lấy theo player_id; thiếu ID thì ẩn ảnh. Bàn không phải số nguyên thì hiện “Đang cập nhật”.',
        'Rỗng: “Đang cập nhật danh sách ghi bàn.” và ẩn Xem tất cả.',
        'Xem tất cả mở /giai-dau/{slug}/bang-xep-hang#lg-full-scorers và cuộn tới bảng đầy đủ.'
      ]
    },
    code: ['league-detail.js renderMiniTopScorers / renderFixturesSidebarScorers / renderHubSidebarScorers']
  }),

  tmSched: () => ({
    name: 'Box Lịch thi đấu',
    what: 'Box 3 trận sắp tới của đội ở cột phải.',
    shared: 'Cùng box ở cột phải các tab Kết quả, Bảng xếp hạng, Đội hình trang Đội (tm-sched-extra). Ở Tổng quan box có thể đổi thành “Kết quả” (xem vùng Lịch thi đấu (box)).',
    topicSummary: {
      overview: ['Nhắc người đọc trận tiếp theo của đội khi đang ở tab khác.'],
      display: [
        'Tiêu đề Lịch thi đấu, 3 hàng trận gọn (đội, giờ, ngày d/m bỏ năm), nút Xem thêm.',
        'Chỉ desktop (trên 768px). Từ 768px trở xuống ẩn hoàn toàn.'
      ],
      rule: [
        'Lấy 3 trận chưa đá (NS, TBD) sớm nhất có giờ sau hiện tại; không bao giờ đổi sang Kết quả.',
        'Không có trận sắp tới: ẩn box. Xem thêm mở /doi-bong/{slug}/lich-thi-dau.',
        'Chỉ tên đội là liên kết trang đội; phần còn lại của hàng mở trang trận.'
      ]
    },
    mobile: 'Ẩn từ 768px trở xuống.',
    code: ['team-detail.js renderSidebarSchedule (.tm-sched-box)', 'css/pages/team-detail.css .tm-sched-extra']
  }),

  tmStand: () => ({
    name: 'Box Bảng xếp hạng',
    what: 'Box 5 hàng BXH giải chính ở cột phải, đội đang xem tô nổi.',
    shared: 'Cùng box ở cột phải tab Tổng quan, Lịch thi đấu, Kết quả, Đội hình trang Đội (.tm-sidebar-standings); cùng dữ liệu và cùng lỗi R-19.',
    topicSummary: {
      overview: ['Cho biết vị trí của đội trong giải chính khi đang ở tab khác.'],
      display: [
        'Bảng #, Đội (logo, tên là liên kết), Trận, Điểm; hàng đội đang xem có nền nổi. Nút Xem thêm tới tab Bảng xếp hạng.',
        'Ngoài Tổng quan, box chỉ có trên desktop; từ 768px trở xuống bị ẩn.'
      ],
      rule: [
        '5 đội đầu cùng bảng với đội đang xem; đội hạng 6 trở xuống thay hàng thứ 5.',
        'Không thấy đội trong bảng: ẩn box. Nguồn trống dùng BXH mẫu C1 và ghi đè hàng hạng 1 (R-19).'
      ]
    },
    risks: ['R-19'],
    code: ['team-detail.js renderSidebarStandings (.tm-sidebar-standings)']
  }),

  ad: () => ({
    name: 'Quảng cáo 300×600',
    what: 'Ô quảng cáo đầu cột phải.',
    shared: 'Có ở mọi tab trang Giải và trang Đội, cùng kích thước và nhãn giữ chỗ.',
    topicSummary: {
      overview: ['Vị trí quảng cáo cột phải trên desktop.'],
      display: ['300×600, đầu cột phải. Từ 768px trở xuống không hiện.'],
      rule: ['Đang là khung giữ chỗ “ADS (300×600)”, chưa nạp mã quảng cáo.']
    },
    mobile: 'Không có.',
    code: ['.vne-news-ad.ad-slot']
  }),

  newsPager: page => ({
    name: 'Phân trang tin',
    what: 'Nút trang dưới danh sách tin Tổng quan.',
    shared: 'Cùng kiểu ở Tổng quan trang Giải (20 tin/trang) và trang Đội (30 tin/trang).',
    topicSummary: {
      overview: ['Đọc tiếp tin cũ hơn.'],
      display: [
        'Nút trang trước/sau dạng icon, tối đa 5 số trang quanh trang hiện tại, thêm trang 1 và trang cuối khi bị cắt. Trang hiện tại nền đỏ, aria-current="page".',
        'Ẩn khi chỉ có 1 trang.'
      ],
      rule: [
        `${page === 'giai' ? '20' : '30'} tin mỗi trang; trang 1 gồm tin lớn và ${page === 'giai' ? '19' : '29'} tin, trang sau ẩn tin lớn.`,
        'Bấm số trang: dựng lại danh sách và cuộn mượt về đầu khối tin.'
      ]
    },
    code: page === 'giai' ? ['league-detail.js renderNewsSection / lgPageBtn / changeNewsPage'] : ['team-detail.js renderNewsSection / tmPageBtn / changeNewsPage']
  })
};
// Header, Tìm kiếm, Masthead của trang Giải, Đội, Trận (js/header.js): cùng giao diện với trang Lịch, khác hành vi.
SH.topAd = () => ({
  name: 'Quảng cáo Masthead', what: 'Khối quảng cáo đầu trang, chỉ có trên mobile.',
  shared: 'Cùng khối với trang Lịch (CH-10): có ở cả 4 trang Lịch, Giải, Đội, Trận.',
  topicSummary: {
    overview: ['Vị trí Masthead trên mobile; người đọc không thao tác.'],
    display: ['Từ 768px trở xuống: trên Header, rộng hết màn hình, tỷ lệ 2:1 (khoảng 188px ở khung 375px). Trên 768px: ẩn.'],
    rule: ['Khung giữ chỗ “Ads Masthead”. Có Masthead thì mỗi lần tải lại, mobile cuộn về đầu trang để người đọc thấy banner (header.js).']
  },
  mobile: 'Chỉ có trên mobile.', code: ['css/header.css .ltd-top-ad', 'header.js (scrollRestoration)']
});
SH.detailHeader = () => ({
  name: 'Header', what: 'Header chung: logo, Thể thao, Lịch thi đấu, Kết quả và ba nút Tìm kiếm, Tài khoản, Thông báo.',
  shared: 'Cùng giao diện với Header trang Lịch (CH-10). Khác: Lịch thi đấu, Kết quả là liên kết tải trang (không đổi tại chỗ) và không mục nào ở trạng thái hiện tại.',
  topicSummary: {
    overview: ['Đưa người đọc về Lịch thi đấu, Kết quả hoặc mở các tiện ích dùng chung từ trang chi tiết.'],
    display: [
      'Giống trang Lịch: điều hướng bên trái, ba nút tiện ích bên phải. Từ 640px dùng logo thu gọn, từ 414px ẩn mục Thể thao.',
      'Không có tab chế độ dưới Header; ngay dưới là banner giải/đội hoặc khung trận.'
    ],
    rule: [
      'Lịch thi đấu → /lich-thi-dau, Kết quả → /ket-qua (tải trang mới, ngày về Hôm nay).',
      'Thông báo: bật/tắt bảng “Chưa có thông báo”, đóng khi bấm ngoài hoặc Esc. Tài khoản dùng chung auth.js.',
      'Trang Trận trên mobile: Header ẩn khi cuộn qua chiều cao Header, hiện lại khi về đầu trang.'
    ]
  },
  code: ['js/header.js', 'css/header.css', 'auth.js syncHeader']
});
SH.detailSearch = () => ({
  name: 'Tìm kiếm đội bóng, giải đấu', what: 'Kính lúp (hoặc ô tìm desktop) mở hộp tìm; chọn kết quả để mở trang đội hoặc giải.',
  shared: 'Cùng vị trí và phím tắt với Tìm kiếm trang Lịch (CH-11). Khác: kết quả là liên kết sang /doi-bong/… hoặc /giai-dau/…, không lọc danh sách tại chỗ.',
  topicSummary: {
    overview: ['Chuyển nhanh sang trang của một đội hoặc giải khác.'],
    display: [
      'Hộp có ô nhập, phím tắt ⌘ D (Ctrl D trên Windows) và ba nhóm: ★ ĐỘI CỦA TÔI (n), ĐỘI BÓNG PHỔ BIẾN (6, Xem tất cả), GIẢI ĐẤU.',
      'Khi gõ, nhóm thứ hai đổi thành ĐỘI BÓNG (mọi đội khớp). Khi mở, trang bị khoá cuộn (is-scroll-locked).'
    ],
    rule: [
      'Mở bằng nút, ô tìm desktop hoặc ⌘/Ctrl + K hay D. Lần đầu tải /api/config và /api/teams (“Đang tải...”).',
      'Tìm theo tên, tên khác, quốc gia, không dấu (khớp chuỗi con). Không khớp: “Không tìm thấy đội bóng hoặc giải đấu.” Lỗi: “Chưa tải được dữ liệu. Vui lòng thử lại.”',
      'Mũi tên lên/xuống đi qua kết quả, Enter mở kết quả đầu; Esc hoặc bấm nền để đóng, tiêu điểm trả về nút mở.'
    ]
  },
  code: ['js/header.js openFilterPicker / renderSearch', 'detail HTML #tpl-header-search']
});
window.VNE_SPECS = {
  doc: 'https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ',
  updated: '18/11/2026',
  risks: {
    'R-04': ['hi', 'Diễn biến, thống kê, đội hình, người ghi bàn ở trang trận là dữ liệu giả do server tự sinh.'],
    'R-10': ['mid', 'Yêu thích mới lưu localStorage; chưa có backend MyVnE để đồng bộ giữa thiết bị.'],
    'R-14': ['lo', 'Trận nổi bật dùng luật “một đội trong danh sách”, chờ Product chốt.'],
    'R-16': ['hi', 'Tổng thuật dùng một bài mẫu cố định cho mọi trận.'],
    'R-17': ['mid', 'Tường thuật tự sinh câu từ sự kiện giả; Ý kiến là 3 bình luận mẫu.'],
    'R-18': ['mid', 'Tin trang đội lấp thêm mọi tin thể thao (quần vợt, cờ vua…) khi tin về đội ít.'],
    'R-19': ['mid', 'BXH trang đội dùng bảng mẫu Champions League khi nguồn trống; đội không có trong bảng bị ghi đè vào hàng hạng 1; thiếu phong độ thì điền “WWDWW”.'],
    'R-20': ['lo', 'Đội hình tự điền sơ đồ 4-3-3 / 4-2-3-1 khi nguồn thiếu.'],
    'R-21': ['lo', 'Trang đội còn ngày có số 0 đầu ở tiêu đề ngày tab Lịch/Kết quả (“Thứ năm, 03/12/2026”, kiểm 18/11/2026); icon chia sẻ dùng <img>.'],
    'R-22': ['mid', 'Tin trang trận lọc theo chuỗi con: “Anh” khớp cả “nhanh”, “thành” → tin không liên quan.'],
    'R-23': ['lo', 'Mùa giải lệch giữa tiêu đề trang (2025/2026) và nội dung (2026/2027).'],
    'R-24': ['lo', 'Đã sửa nút “…” mở khung rỗng. Thông báo lọc còn đè thanh ngày.']
  },
  pages: [
    {
      key: 'lich', name: 'Lịch thi đấu · Kết quả · Live', id: 'LTD-01',
      match: /^\/($|lich-thi-dau|ket-qua|live)/,
      what: 'Danh sách trận theo ngày của mọi giải trong cấu hình. Ba chế độ Lịch, Kết quả, Trực tiếp dùng chung một trang và một bộ lọc.',
      rules: ['Luôn mở ở Hôm nay; giờ và ngày tính theo GMT+7 cho mọi người đọc.', 'Lịch không lọc: Hôm qua + Hôm nay + mọi ngày tới có trận. Kết quả: mọi ngày quá khứ có kết quả + Hôm nay.', 'Server dựng sẵn danh sách ngày đầu để máy tìm kiếm đọc được.'],
      regions: [
        {
          key: 'top-ad', sel: '.ltd-top-ad', name: 'Quảng cáo Masthead', id: 'CH-10', status: 'ok',
          what: 'Khối quảng cáo đầu trang Lịch và Kết quả, chỉ có trên mobile.',
          topicSummary: {
            overview: ['Vị trí quảng cáo Masthead trên mobile. Người đọc không thao tác trong vùng này.'],
            display: [
              'Từ 768px trở xuống: nằm trên Header, rộng hết màn hình, tỷ lệ 2:1 (khung 375px cao khoảng 188px), cuộn đi cùng trang.',
              'Trên 768px: ẩn hoàn toàn; quảng cáo desktop nằm ở ô 300×600 cột phải.'
            ],
            rule: [
              'Đang là khung giữ chỗ có nhãn “Ads Masthead”, chưa nạp mã quảng cáo.',
              'Khi mở trang và cần cuộn tới một ngày, mobile có Masthead sẽ ẩn Header trước để tính đúng vị trí dừng dưới cụm điều khiển.'
            ]
          },
          mobile: 'Chỉ có trên mobile (≤768px), tỷ lệ 2:1, cuộn cùng trang.',
          code: ['index.html .ltd-top-ad', 'css/header.css .ltd-top-ad', 'app.js renderScheduleMatches (is-header-hidden)']
        },
        {
          key: 'header', sel: '.ltd-site-header', name: 'Header', id: 'CH-10', status: 'ok',
          what: 'Header trên Lịch thi đấu và Kết quả cho biết người đọc đang ở trang nào và mở các tiện ích dùng chung.',
          display: [
            { title: 'Hiển thị những gì', items: [
              'Điều hướng gồm logo VnExpress, Thể thao, Lịch thi đấu và Kết quả. Mục bóng đá hiện tại in đậm.',
              'Tiện ích gồm kính lúp Tìm kiếm, biểu tượng Tài khoản và chuông Thông báo. Khi đăng nhập, Tài khoản hiện chữ cái đầu của tên.',
              'Từ 640px trở xuống, dùng biểu trưng VnExpress thu gọn. Từ 414px trở xuống, ẩn mục Thể thao và dấu phân cách đi kèm.'
            ] },
            { title: 'Vị trí', items: [
              'Header nằm đầu trang, phía trên tab Lịch thi đấu và Kết quả. Điều hướng ở trái, tiện ích ở phải trên cùng một hàng.',
              'Khi mở, bảng Thông báo nằm ngay dưới chuông và canh theo mép phải của nút.',
              'Trên mobile, Header cuộn cùng trang. Cụm điều khiển lịch bám mép trên khi Header ra khỏi màn hình.'
            ] }
          ],
          topicSummary: {
            overview: [
              ['Dùng chung cho ', { label: 'Lịch thi đấu', href: '/lich-thi-dau?specs=0' }, ' và ', { label: 'Kết quả', href: '/ket-qua?specs=0' }, '. Mục đang xem được in đậm.'],
              'Có ba tiện ích: Tìm kiếm đội hoặc giải, Tài khoản và Thông báo.'
            ],
            display: [
              'Nằm ở đầu trang. Logo và điều hướng ở trái, ba nút tiện ích ở phải.',
              'Từ 640px trở xuống dùng logo thu gọn. Từ 414px trở xuống ẩn mục Thể thao. Trên mobile, Header cuộn cùng trang.'
            ],
            rule: [
              'Đổi Lịch thi đấu hoặc Kết quả ngay trên trang, cập nhật URL và đưa ngày về Hôm nay.',
              ['Kính lúp hoặc ⌘/Ctrl + K hay D mở hộp tìm. Chọn đội hoặc giải để lọc trận. Xem ', { label: 'Specs Tìm kiếm', href: '/lich-thi-dau?spec=header-search' }, '.'],
              'Tài khoản mở hộp đăng nhập cho khách hoặc menu cho người đã đăng nhập. Chuông mở bảng Thông báo ngay bên dưới.'
            ]
          },
          detail: [
            { title: 'Điều hướng và trạng thái trang', items: [
              ['Logo dẫn đến ', { label: 'trang chủ VnExpress', href: 'https://vnexpress.net/' }, '. Mục Thể thao dẫn đến ', { label: 'chuyên mục Thể thao', href: 'https://vnexpress.net/the-thao' }, '.'],
              ['Bấm ', { label: 'Lịch thi đấu', href: '/lich-thi-dau?specs=0' }, ' hoặc ', { label: 'Kết quả', href: '/ket-qua?specs=0' }, ' để đổi chế độ tại chỗ. Cập nhật đường dẫn và tiêu đề trình duyệt, đặt ngày và khoảng xem về mặc định, cuộn lên đầu và nạp dữ liệu của chế độ mới.'],
              'Chỉ mục khớp chế độ hiện tại được in đậm và có aria-current="page". Khi bấm Quay lại hoặc Tiến tới của trình duyệt, chế độ được đọc lại từ URL.',
              'Header chỉ có hai liên kết bóng đá Lịch thi đấu và Kết quả. Trên tuyến Trực tiếp, cả hai mục đều không ở trạng thái hiện tại.'
            ] },
            { title: 'Tìm kiếm', items: [
              'Bấm kính lúp hoặc dùng ⌘/Ctrl + K hay D để mở hộp tìm và đưa tiêu điểm vào ô nhập. Chọn đội hoặc giải đóng hộp và lọc danh sách trận ở chế độ đang xem.',
              ['Xem ', { label: 'CH-11 · Specs Tìm kiếm', href: '/lich-thi-dau?spec=header-search' }, ' để biết nguồn gợi ý và cách xếp kết quả. ', { label: 'Mở hộp tìm kiếm để thử', href: '/ket-qua?search=1&specs=0' }, ' trên trang Kết quả.']
            ] },
            { title: 'Tài khoản và Thông báo', items: [
              'Khách bấm Tài khoản để mở hộp đăng nhập demo. Sau khi đăng nhập, nút hiện chữ cái đầu của tên, dùng email khi thiếu tên, và mở menu tài khoản khi bấm.',
              'Trong menu tài khoản, bấm mục yêu thích để mở quản lý yêu thích hoặc Đăng xuất để trở về trạng thái khách. Bấm ngoài menu hoặc nhấn Esc để đóng.',
              'Chuông bật hoặc tắt bảng dưới nút và cập nhật aria-expanded. Bảng hiện “Chưa có thông báo”. Bấm ngoài bảng hoặc nhấn Esc để đóng.',
              [{ label: 'Thử Tài khoản trên trang Lịch', href: '/lich-thi-dau?specs=0' }, ' hoặc ', { label: 'thử nút Thông báo', href: '/lich-thi-dau?specs=0#ltd-notifications-toggle' }, '.']
            ] },
            { title: 'Tài liệu cho DEV', items: [
              [{ label: 'Markup Header trong index.html', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/index.html#L37-L106' }],
              [{ label: 'Logic chuyển chế độ trong app.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/js/app.js#L3473-L3557' }],
              [{ label: 'Đồng bộ trạng thái Tài khoản trong auth.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/js/auth.js#L325-L363' }]
            ] }
          ],
          mobile: 'Từ 640px trở xuống dùng biểu trưng VnExpress thu gọn. Từ 414px trở xuống ẩn mục Thể thao. Trên mobile, Header cuộn đi cùng trang.',
          code: ['index.html .ltd-site-header', 'app.js switchMode / openFilterPicker', 'auth.js syncHeader', 'css/header.css']
        },
        {
          key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', name: 'Tìm kiếm đội bóng, giải đấu', id: 'CH-11', status: 'ok',
          what: 'Nút kính lúp ở Header mở hộp tìm đội bóng hoặc giải đấu để lọc danh sách trận ngay trên trang đang xem.',
          topicSummary: {
            overview: [
              'Tìm một đội hoặc một giải rồi lọc danh sách trận ngay trên chế độ đang xem (Lịch, Kết quả hoặc Live).',
              'Mở bằng kính lúp, ô tìm trên Header desktop hoặc phím ⌘/Ctrl + K hay D.'
            ],
            display: [
              'Desktop có ô “Tìm đội, giải đấu” kèm phím tắt ⌘ D; ô này ẩn khi cột lọc trái đang hiện. Mobile chỉ có nút kính lúp.',
              'Hộp tìm có tiêu đề, nút Đóng, ô nhập và gợi ý: Đội của tôi, Đội bóng phổ biến (6 đội), Giải đấu (6 giải). Hai nhóm sau có Xem tất cả / Thu gọn.',
              'Từ 640px trở xuống, hộp tìm là bottom sheet có tiêu đề và nút Đóng.'
            ],
            rule: [
              'Gõ để tìm theo tên, tên khác, viết tắt hoặc quốc gia, không phân biệt dấu. Đội và giải xếp riêng theo mức khớp.',
              'Chọn kết quả: đóng hộp và lọc ngay. Đóng, bấm ngoài hoặc Esc: không đổi bộ lọc.',
              [a('Mở hộp tìm kiếm để thử', '/lich-thi-dau?search=1&specs=0'), '. Gõ PSG để tìm đội hoặc C1 để tìm Champions League.']
            ]
          },
          detail: [
            { title: 'Mở và đóng', items: [
              'Bấm kính lúp hoặc dùng ⌘/Ctrl + K hay D. Khi mở, ô tìm kiếm trống và tự nhận tiêu điểm.',
              'Bấm nút Đóng, bấm ngoài hộp hoặc nhấn Esc để đóng mà không áp dụng bộ lọc.',
              'Trong chế độ Specs, rê chuột lên kính lúp để thấy nhãn CH-11. Bấm hoặc chạm để mở ngay hộp tìm kiếm. Khi đóng hộp, bảng CH-11 vẫn mở.'
            ] },
            { title: 'Gợi ý khi ô tìm còn trống', items: [
              'Đội của tôi: hiện tất cả đội đã lưu có trong danh mục đang tải, theo thứ tự của danh mục. Nếu chưa có đội khớp thì ẩn nhóm.',
              'Đội bóng phổ biến: lấy HOT_TEAMS do biên tập xếp sẵn và bỏ các đội đã hiện ở Đội của tôi.',
              'Với danh sách yêu thích trống, sáu đội đầu là Barcelona, Atlético Madrid, Manchester United, Liverpool, Arsenal và Tottenham.',
              'Giải đấu lấy theo thứ tự cấu hình. Sáu giải đầu là Ngoại hạng Anh, Champions League, V-League, La Liga, Serie A và Bundesliga.',
              'Đội bóng phổ biến và Giải đấu có nút Xem tất cả kèm tổng số mục nếu còn mục ngoài sáu mục ban đầu. Mỗi nút mở rộng nhóm tương ứng và đổi thành Thu gọn.'
            ] },
            { title: 'Nguồn dữ liệu và xếp kết quả', items: [
              ['Lấy danh sách đội phổ biến và giải từ ', { label: 'GET /api/config', href: '/api/config' }, '. Tìm trong các đội phổ biến trong lúc chờ danh mục đầy đủ.'],
              [{ label: 'GET /api/teams', href: '/api/teams' }, ' giữ đội phổ biến ở đầu rồi thêm đội nhà, đội khách từ lịch VnExpress theo thứ tự giải trong cấu hình. Gộp theo ID chuẩn, giữ các tên đã gặp và lấy thông tin giải ưu tiên cao hơn cho đội ngoài danh sách phổ biến.'],
              'Tìm theo tên đội, tên khác, tên viết tắt hoặc quốc gia. Với giải, tìm cả tên tiếng Việt và tên gốc. Chuẩn hóa chữ thường, dấu tiếng Việt, dấu gạch và khoảng trắng.',
              'Ưu tiên theo thứ tự: trùng tên hoặc tên viết tắt, khớp đầu tên, khớp đầu một từ, chứa từ khóa từ 3 ký tự, rồi khớp quốc gia.',
              'Đội và giải xếp riêng. Cùng mức khớp thì giữ thứ tự danh mục. Với từ khóa tối đa 3 ký tự, nhóm có kết quả chính xác chỉ hiển thị kết quả chính xác. Ví dụ PSG và C1.'
            ] },
            { title: 'Trạng thái dữ liệu', items: [
              'Khi tải danh mục đội, hiện “Đang tải đầy đủ các đội...” và vẫn cho tìm trong các đội phổ biến cùng danh sách giải.',
              'Nếu tải lỗi, hiện thông báo kèm nút Thử lại. Nếu tải thành công và cả hai nhóm đều không khớp, hiện “Không tìm thấy kết quả phù hợp.”'
            ] },
            { title: 'Chọn kết quả', items: [
              'Chọn một đội hoặc giải để đóng hộp và lọc danh sách trận tại chỗ. Dùng phím mũi tên để di chuyển, Enter để chọn.',
              'Từ 640px trở xuống, hộp tìm kiếm là bottom sheet có tiêu đề và nút Đóng.',
              [{ label: 'Mở hộp tìm kiếm để thử', href: '/lich-thi-dau?search=1&specs=0' }, '. Gõ PSG, rồi chọn đội để kiểm tra danh sách trận. Mở lại và gõ C1 để thử lọc theo giải.']
            ] },
            { title: 'Tài liệu cho DEV', items: [
              [{ label: 'Hướng dẫn duy trì Specs trong repo', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/docs/SPECS-HUONG-DAN.md' }],
              [{ label: 'Mã mở popup và xếp kết quả trong app.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/js/app.js#L1653-L1869' }],
              [{ label: 'Mã dựng danh mục đội trong server.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/server.js#L472-L530' }]
            ] }
          ],
          mobile: 'Chạm kính lúp để mở. Từ 640px trở xuống, hộp tìm kiếm là bottom sheet có tiêu đề và nút Đóng.',
          code: ['index.html .ltd-header-search-mobile / #modal-filter-picker', 'app.js ensureAllTeams / searchEntities / renderFilterPickerOptions', 'server.js HOT_TEAMS / LEAGUES / GET /api/teams', 'dev-specs.js swallow']
        },
        {
          key: 'modes', sel: '.ltd-controls .vne-schedule-heading', name: 'Tab chế độ', id: 'LTD-01', status: 'ok',
          what: 'Ba tab Lịch thi đấu · Live · Kết quả ở đầu cụm điều khiển, đổi chế độ ngay trên cùng một trang.',
          topicSummary: {
            overview: [
              'Chuyển giữa lịch sắp đá, trận đang đá và kết quả mà không tải lại trang.',
              'Danh sách, thanh ngày và nút về đầu đổi theo chế độ. Bộ lọc giải hoặc đội đang chọn được giữ.'
            ],
            display: [
              'Thứ tự: Lịch thi đấu · Live · Kết quả. Tab Live chỉ hiện khi có trận đang đá.',
              'Tab đang chọn in đậm và có aria-current="page"; tab còn lại màu nhạt.',
              'Cụm tab, thanh ngày và hàng lọc ghim ở mép trên khi cuộn. Mobile (≤768px) dùng nút cao cỡ sm, chữ vẫn 16px.'
            ],
            rule: [
              'Bấm tab: đổi URL (/lich-thi-dau, /live, /ket-qua) bằng pushState, đổi tiêu đề trình duyệt, đưa ngày về Hôm nay, cuộn lên đầu và tải dữ liệu chế độ mới.',
              ['Tab Live hiện khi ', a('/api/fixtures?mode=live', '/api/fixtures?mode=live'), ' có totalMatches > 0. Vào /live mà không còn trận thì tự về /lich-thi-dau.'],
              'Quay lại / Tiến tới của trình duyệt đọc lại chế độ từ URL.'
            ]
          },
          detail: [
            { title: 'URL và tiêu đề', items: [
              'Lịch: /, /lich-thi-dau hoặc ?mode=future. Kết quả: /ket-qua, /ket-qua-bong-da hoặc ?mode=past. Live: /live hoặc ?mode=live.',
              'Tiêu đề trình duyệt: “Lịch thi đấu bóng đá hôm nay - VnExpress Thể Thao”, “Kết quả bóng đá hôm nay - …”, “Trực tiếp bóng đá hôm nay (LIVE) - …”.',
              'Tham số vào trang: ?team_id= hoặc ?league_id= để mở sẵn bộ lọc, ?search=1 để mở hộp tìm, ?filter=classic|v2 để chọn bố cục desktop.'
            ] },
            { title: 'Dữ liệu từng chế độ', items: [
              [a('Lịch', '/api/fixtures?view=schedule&match_days=upcoming'), ': Hôm qua (nếu có trận) + Hôm nay + mọi ngày tới có trận.'],
              [a('Kết quả', '/api/fixtures?view=results&match_days=all'), ': mọi ngày đã có kết quả + Hôm nay (gồm trận đang đá).'],
              'Live: mọi trận đang đá hôm nay, mỗi trận một khối có tên giải, trận bắt đầu muộn nhất đứng đầu. Thanh ngày ẩn; tiêu đề “Các trận đang diễn ra hôm nay, dd/mm”.',
              'Sau khi Lịch hoặc Kết quả vẽ xong (không lọc, không bật Tiết kiệm dữ liệu), trang tải ngầm dữ liệu của tab còn lại. Dữ liệu dùng lại trong 60 giây.'
            ] },
            { title: 'Tự làm mới', items: [
              'Mỗi 30 giây khi tab trình duyệt đang hiện: Lịch/Kết quả tải lại nếu dữ liệu đã cũ 60 giây hoặc đã sang ngày mới, giữ vị trí đọc. Live tải lại mỗi 30 giây.',
              'Mỗi 2 giờ tải lại toàn bộ danh sách. Số trận Live được kiểm lại sau mỗi lần tải.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch', '/lich-thi-dau?specs=0'), ', bấm Kết quả: URL thành /ket-qua, tab Kết quả in đậm, thanh ngày chọn Hôm nay ở mép phải.'],
              'Bấm Quay lại của trình duyệt: về Lịch thi đấu, không tải lại trang.',
              [a('Mở /live', '/live?specs=0'), ' khi không có trận đang đá: trang tự về /lich-thi-dau.']
            ] }
          ],
          code: ['index.html .ltd-mode-tabs', 'app.js detectInitialMode / switchMode / updateModeUI', 'app.js checkLiveMatches / renderLiveTab', 'app.js initApp (setInterval 30 giây, 2 giờ)']
        },
        {
          key: 'datebar', sel: '.ltd-controls .vne-date-nav-bar', name: 'Thanh ngày', id: 'LTD-05', status: 'ok',
          what: 'Thanh ngày cho biết đang xem trận của ngày nào và cho phép chuyển nhanh đến một nhóm ngày trong Lịch thi đấu hoặc Kết quả.',
          topicSummary: {
            overview: [
              'Cho biết đang xem ngày nào và nhảy nhanh tới một ngày trong danh sách Lịch thi đấu hoặc Kết quả.',
              'Thanh ngày và danh sách đồng bộ hai chiều: bấm ô thì cuộn, cuộn thì đổi ô.'
            ],
            display: [
              'Mỗi ô: nhãn Hôm qua, Hôm nay, Ngày mai hoặc tên thứ, dòng dưới d/m bỏ số 0. Ô đang xem có nền đỏ.',
              'Lịch: ngày tăng dần từ trái sang phải. Kết quả: ngày cũ bên trái, Hôm nay ở mép phải. Live: ẩn thanh ngày.',
              'Desktop có mũi tên trái/phải; từ 640px trở xuống vuốt ngang. Nút lịch nằm cuối thanh. Đang tải thì hiện ô giữ chỗ.'
            ],
            rule: [
              'Chỉ có ngày có trận theo chế độ và bộ lọc đang dùng; khi không lọc luôn có Hôm nay.',
              'Bấm ô: cuộn tới nhóm ngày, tiêu đề ngày dừng ngay dưới cụm ghim. Nhóm chưa dựng sẽ được dựng trước khi cuộn.',
              ['Mũi tên trượt 140px mỗi lần. Nút lịch mở ', a('Tuỳ chọn xem', '/lich-thi-dau?spec=calendar'), '.']
            ]
          },
          detail: [
            { title: 'Nguồn và thứ tự ngày', items: [
              'Ngày lấy từ ngày thi đấu theo giờ Việt Nam (GMT+7) trong dữ liệu trận của chế độ và bộ lọc đang dùng. Mỗi ngày chỉ có một ô.',
              'Lịch thi đấu mặc định hiện Hôm qua nếu có trận, luôn có Hôm nay, rồi các ngày tới có trận. Dải ngày tăng dần từ trái sang phải.',
              'Kết quả lấy mọi ngày có kết quả trong dữ liệu. Khi không lọc luôn có thêm Hôm nay. Dải ngày đặt ngày cũ bên trái, ngày mới bên phải và mở ở đầu bên phải.',
              'Khi lọc đội hoặc giải, chỉ hiện ngày có trận khớp bộ lọc. Luồng lọc đội có thể giữ ngày mà bộ lọc đang nhắm tới. Chế độ Trực tiếp ẩn thanh ngày.',
              'Ngày liền trước và liền sau Hôm nay dùng nhãn Hôm qua và Ngày mai khi có trong dải. Các ngày khác dùng tên thứ. Dòng dưới theo dạng ngày/tháng, bỏ số 0 đầu, ví dụ 5/1.'
            ] },
            { title: 'Chọn ngày và đồng bộ cuộn', items: [
              'Bấm ngày đã có nhóm trong timeline để cuộn tại chỗ. Tiêu đề ngày dừng dưới cụm điều khiển đang ghim, theo chiều cao thực tế của cụm.',
              'Nếu nhóm chưa có sẵn cho trạng thái đang xem, tải dữ liệu cần thiết. Chọn ngày ngoài khoảng hiện có trong nút lịch sẽ chuyển sang xem riêng ngày đó.',
              'Khi người đọc cuộn dọc ở chế độ xem theo ngày, nhóm ngày ngay dưới cụm ghim quyết định ô đang chọn. Ô đang xem có aria-current="date" và aria-pressed="true".',
              'Mũi tên trái/phải trượt mỗi lần 140 px. Mũi tên phải ẩn khi đã tới cuối dải. Mũi tên trái chỉ hiện khi dải đã trượt đủ để ô đầu lệch khỏi mép trái hơn 40 px.',
              'Khi timeline chưa có dữ liệu, thanh ngày hiện các ô giữ chỗ và đặt aria-busy="true".',
              ['Nút lịch có đặc tả riêng tại ', { label: 'LTD-12 · Tuỳ chọn xem', href: '/lich-thi-dau?spec=calendar' }, '.']
            ] },
            { title: 'Desktop và mobile', items: [
              'Desktop cuộn trong dải ô ngày. Khi đưa ô đang chọn vào vùng nhìn thấy, dải có thể để lộ một phần ô trước đó để báo còn ngày.',
              'Từ 640px trở xuống, vuốt ngang trên thanh ngày. Dải được căn để thấy trọn ô liền trước ô đang chọn khi còn đủ chỗ. Nút lịch nằm ở mép phải.',
              'Thanh ngày ghim cùng cụm điều khiển. Hàng bộ lọc có thể thu gọn khi cuộn xuống và hiện lại khi cuộn lên.'
            ] },
            { title: 'Tài liệu cho DEV', items: [
              [{ label: 'API dữ liệu Lịch thi đấu', href: '/api/fixtures?view=schedule&match_days=upcoming' }, ' và ', { label: 'API dữ liệu Kết quả', href: '/api/fixtures?view=results&match_days=all' }, '.'],
              [{ label: 'Markup thanh ngày và nút lịch trong index.html', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/index.html#L155-L182' }],
              [{ label: 'Mã dựng dải ngày, chọn ngày và đồng bộ cuộn trong app.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/js/app.js#L3015-L3471' }]
            ] }
          ],
          mobile: 'Từ 640px trở xuống, vuốt ngang dải ngày. Thanh ngày ghim cùng cụm điều khiển khi cuộn danh sách trận.',
          code: ['index.html #date-slider-container', 'app.js generateDateTabsCore / scheduleDayDates', 'app.js selectDate / syncScheduleScroll / slideDates', 'css/pages/home.css .vne-date-nav-bar']
        },
        {
          key: 'controls', sel: '#ltd-controls', name: 'Cụm điều khiển dính (timeline)', id: 'LTD-05', status: 'ok',
          what: 'Khối gồm tab chế độ, thanh ngày và hàng lọc; dính ở mép trên khi cuộn danh sách trận.',
          topicSummary: {
            overview: ['Giữ thanh ngày và chế độ trong tầm mắt khi cuộn danh sách dài; thanh ngày đổi theo ngày đang đọc.'],
            display: [
              'Desktop: Header cũng dính (cao 49px); cụm dính ngay dưới Header (top 49px). Cột lọc trái dính cùng mốc.',
              'Mobile (≤768px): Masthead và Header cuộn đi; cụm dính sát mép trên (cao khoảng 112px), hàng chip treo bên dưới.',
              'Khi cuộn xuống: hàng lọc (chip giải hoặc hàng đội) trượt lên ẩn (lớp is-filters-hidden); cuộn lên lại hiện. Bản v2 desktop không có hàng chip nên chỉ còn tab + thanh ngày.'
            ],
            rule: [
              'Đổi trạng thái chỉ khi đã cuộn cùng chiều ít nhất 28px, tránh nháy khi cuộn nhẹ. Về đầu trang: hiện lại đầy đủ.',
              'Chiều cao cụm luôn cố định (không thu gọn) để danh sách không bị giật; hàng lọc ẩn bằng transform, không đổi bố cục.',
              'Đáy cụm được ghi vào biến --ltd-sticky-top; tiêu đề nhóm giải dính ngay dưới mốc này.'
            ]
          },
          detail: [
            { title: 'Đồng bộ khi cuộn', flow: true, items: [
              'Người đọc cuộn → tính hướng cuộn tích luỹ (ngưỡng 28px).',
              'Cuộn xuống đủ ngưỡng: thêm is-filters-hidden (hàng lọc trượt ẩn), cập nhật --ltd-sticky-top.',
              'Cuộn lên đủ ngưỡng hoặc về đầu trang: bỏ is-filters-hidden, hàng lọc hiện lại.',
              'Song song: nhóm ngày nằm ngay dưới đáy cụm quyết định ô ngày đang chọn trên thanh ngày (LTD-05).',
              'Bấm nút về đầu, đổi chế độ hoặc bỏ lọc: đặt lại cụm về đầy đủ.'
            ] },
            { title: 'Vị trí dừng khi bấm ngày', items: [
              'Khoảng chừa = top của cụm + chiều cao cụm + phần hàng lọc đang treo (nếu chưa ẩn) + 12px. Tiêu đề ngày dừng ngay dưới cụm.',
              'Live: cụm không dính (không có lớp is-schedule-controls); thanh ngày ẩn.'
            ] }
          ],
          mobile: 'Masthead và Header cuộn đi; cụm dính sát mép trên, hàng chip trượt ẩn khi cuộn xuống.',
          code: ['app.js syncScheduleControls / updateStickyTop / resetScheduleControls / scheduleScrollOffset', 'css/pages/home.css .ltd-controls.is-schedule-controls / .is-filters-hidden']
        },
        {
          key: 'calendar', sel: '.ltd-controls .vne-cal-wrap', name: 'Tuỳ chọn xem (nút lịch)', id: 'LTD-12', status: 'ok',
          what: 'Nút lịch cuối thanh ngày mở hộp Tuỳ chọn xem để xem danh sách theo một ngày, một tuần hoặc một vòng đấu.',
          topicSummary: {
            overview: [
              'Người đọc chọn cách xem Ngày, Tuần hoặc Vòng. Chọn xong, danh sách trận đổi ngay, không có nút Áp dụng.',
              'Dùng cho Lịch thi đấu và Kết quả. Chế độ Live ẩn thanh ngày nên không có nút này.'
            ],
            display: [
              'Nút icon lịch nằm cuối thanh ngày. Khi đang xem khác Hôm nay, nút có chấm đỏ và nhãn “Tuỳ chọn xem · Đang lọc theo …”.',
              'Hộp gồm tiêu đề Tuỳ chọn xem, nút ×, ba tab Ngày · Tuần · Vòng, phần nội dung và nút Đặt lại ở đáy.',
              'Trên 768px, hộp là popover dưới nút. Từ 768px trở xuống, hộp là bottom sheet có lớp phủ, cao theo nội dung; khi thiếu chỗ chỉ phần giữa cuộn.'
            ],
            rule: [
              'Ngày: lưới tháng T2–CN. Chọn ngày có trong dải thì cuộn tới ngày đó; ngày ngoài dải thì xem riêng ngày đó.',
              'Tuần: 6 tuần kèm số trận (Lịch: tuần này và 5 tuần tới; Kết quả: tuần này và 5 tuần trước). Chọn tuần để xem cả tuần.',
              'Vòng: chọn giải rồi chọn vòng. Trang lọc theo giải đó và chỉ hiện trận của vòng đã chọn.',
              'Đặt lại chỉ bật khi đang xem khác Hôm nay. Nếu đang lọc đội hoặc giải, Đặt lại gỡ cả bộ lọc và về Hôm nay.'
            ]
          },
          detail: [
            { title: 'Tab Ngày', items: [
              'Lưới hiện Tháng m/yyyy, nút ‹ › đổi tháng. Lịch đi từ tháng của Hôm qua tới 12 tháng sau. Kết quả đi từ 12 tháng trước tới tháng hiện tại.',
              'Ngày bị khoá: ở Lịch là các ngày trước Hôm qua; ở Kết quả là các ngày sau Hôm nay; và mọi ngày không có trận khi đã tải xong danh sách ngày có trận.',
              'Ô Hôm nay có viền riêng, ô đang chọn có nền nhấn và aria-pressed="true". Nhãn đọc màn hình có dạng “Thứ năm, 20/11, có trận”.',
              'Chân hộp có liên kết Hôm nay và “Ngày có trận gần nhất · d/m” khi ngày đó khác Hôm nay. Phím mũi tên di chuyển giữa các ngày, sang tháng khi vượt mép.'
            ] },
            { title: 'Tab Tuần', items: [
              'Danh sách tuần: Tuần này, Tuần sau / Tuần trước… kèm khoảng d/m – d/m và số trận (“…” khi đang đếm, “Không có trận” khi bằng 0).',
              'Có thể mở lưới tháng để chọn một ngày bất kỳ; trang xem cả tuần chứa ngày đó. Liên kết “‹ Về danh sách tuần” để quay lại.',
              ['Tuần nằm ngoài ±7 ngày tải riêng bằng ', a('GET /api/fixtures?view=schedule&from=&to=', '/api/fixtures?view=schedule&from=2026-11-23&to=2026-11-29'), '; server giới hạn 62 ngày.']
            ] },
            { title: 'Tab Vòng', items: [
              'Chưa lọc giải thì danh sách giải mở sẵn, nhóm Giải quan trọng (tier 1) trước Giải khác; ô nhập tìm theo tên, tên gốc, quốc gia, không dấu.',
              'Đã lọc giải thì tab Vòng dùng luôn giải đó. Mỗi vòng có khoảng ngày và nhãn Đã đá, Đang diễn ra hoặc Sắp tới; liên kết Về vòng sắp tới (Kết quả: Về vòng gần nhất).',
              'Trạng thái: “Đang tải vòng đấu…”, “Giải này chưa có thông tin vòng đấu.”, “Không tìm thấy giải đấu.”'
            ] },
            { title: 'Đóng và trạng thái nút', items: [
              'Đóng bằng nút ×, phím Esc, bấm ngoài hộp, hoặc khi màn hình đổi qua mốc 768px. Esc trả tiêu điểm về nút lịch.',
              'Đặt lại khi không có bộ lọc: về Hôm nay, bỏ tuần hoặc vòng. Nếu vừa xem theo vòng, bỏ luôn giải mà tab Vòng đã đặt.',
              'Hàng lọc trạng thái Đang live / Sắp diễn ra có code nhưng đang tắt (MATCH_STATUS_UI = false).'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch thi đấu', '/lich-thi-dau?specs=0'), ', bấm nút lịch, chọn tab Tuần rồi chọn Tuần sau. Danh sách chỉ còn trận của tuần đó và nút lịch có chấm đỏ.'],
              'Mở lại hộp, bấm Đặt lại: danh sách về Hôm nay, chấm đỏ mất, nút Đặt lại bị khoá.',
              'Ở Kết quả, chọn tab Vòng, chọn Ngoại hạng Anh rồi một vòng Đã đá: chỉ hiện trận vòng đó, hàng lọc đánh dấu giải Ngoại hạng Anh.'
            ] }
          ],
          mobile: 'Từ 768px trở xuống, Tuỳ chọn xem là bottom sheet có tiêu đề, nút × và lớp phủ toàn màn hình.',
          code: ['app.js openCalendar / renderCalendar / calGridBody', 'app.js calWeekListBody / calRoundBody / ensureCalRounds', 'app.js pickCalDay / pickCalWeek / pickCalRound / resetCalView', 'app.js syncCalendarButton']
        },
        {
          key: 'chips', sel: '.ltd-controls .ltd-filter-bar', name: 'Hàng lọc đội và giải', id: 'LTD-08', status: 'ok',
          what: 'Hàng chip dưới thanh ngày để lọc nhanh theo tất cả, đội yêu thích hoặc một giải, kèm nút mở Bộ lọc.',
          topicSummary: {
            overview: [
              'Lọc danh sách trận bằng một chạm: Tất cả, đội yêu thích hoặc một giải nổi bật. Nút Bộ lọc mở hộp tìm đội và giải đầy đủ.',
              'Hiện trên mobile và trên desktop khi cột lọc trái không hiện (màn hẹp hoặc bản classic).'
            ],
            display: [
              'Thứ tự: Tất cả · ★ đội yêu thích · đội đang lọc · các giải · Giải khác (desktop) hoặc … (mobile). Nút Bộ lọc nằm sát mép phải.',
              'Desktop: Ngoại hạng Anh, C1, V-League, La Liga. Mobile: giải yêu thích trước, rồi Ngoại hạng Anh, C1, V-League, La Liga, Serie A và bổ sung theo cấu hình cho đủ 10 giải.',
              'Hàng treo dưới cụm điều khiển ghim, trượt ẩn khi cuộn xuống và hiện lại khi cuộn lên. Mobile cuộn ngang; chip đang chọn tự trượt vào tầm nhìn, cách mép 16px.'
            ],
            rule: [
              'Chip giải: lọc theo giải, về Hôm nay rồi nhảy tới ngày có trận gần nhất, hiện thông báo “Đang lọc theo {giải}”. Chip đang chọn có ✕ để bỏ lọc.',
              '★: chưa có đội yêu thích thì mở hộp chọn đội (mobile: sheet Đội bóng). Có đội thì bật hoặc tắt lọc cả nhóm đội yêu thích.',
              'Mobile: tối đa 3 logo đội yêu thích để lọc riêng từng đội (nền đỏ khi chọn). Nút số mở sheet Đội yêu thích có đủ danh sách và nút Thêm đội yêu thích.',
              ['Nút Bộ lọc mở hộp tìm và chọn đội, giải. Lọc một đội ngoài danh sách yêu thích trên mobile sẽ cuộn hàng chip về đầu. ', a('Thử trên Lịch', '/lich-thi-dau?specs=0'), '.']
            ]
          },
          display: [
            { title: 'Thành phần và trạng thái', items: [
              'Tất cả: icon danh sách, active khi không lọc giải, đội hoặc nhóm yêu thích.',
              'Desktop ★: icon sao, số đội yêu thích; nhãn “Chọn đội yêu thích”, “Lọc N đội yêu thích” hoặc “Bỏ lọc đội yêu thích”.',
              'Mobile ★: nút sao nền đỏ khi lọc cả nhóm, nền đỏ nhạt khi đang lọc một đội yêu thích. Logo đội dùng tối đa 3 đội đầu theo thứ tự người dùng.',
              'Đội đang lọc (khi lọc nhiều đội ngoài nhóm ★): tối đa 3 chip logo có ✕; đội thứ 4 trở đi nằm trong hộp mở từ nút …',
              'Giải: logo và tên; C1, V-League có logo thu gọn riêng; Ngoại hạng Anh hiện NHA ở dạng rút gọn. Giải đang lọc ngoài top 10 (mobile) chen vào đầu.',
              'Giải khác (desktop): droplist có ô Tìm giải đấu, phím mũi tên và Enter. Khi đang lọc một giải ngoài hàng, chip này hiện logo, tên và ✕.'
            ] },
            { title: 'Breakpoint thực tế', items: [
              'Mobile: ≤768px (filterIsMobile). Hàng treo dưới thanh dính bằng position: absolute.',
              'Desktop 769px trở lên: hàng chỉ hiện khi html[data-filter-layout="classic"] hoặc khi cột chính hẹp hơn 700px. Bản v2 cột rộng thay hàng này bằng cột lọc trái.',
              'Dải chip cũ #mobile-league-chips-container vẫn được dựng nhưng luôn ẩn bằng CSS; không dùng để soi.'
            ] }
          ],
          detail: [
            { title: 'Hộp Bộ lọc (#ltd-team-filter)', items: [
              'Desktop chưa gõ: Đội yêu thích (kéo thả để sắp xếp), Đội phổ biến 10 đội (gập còn 5, nút “Xem thêm N đội”) và Tất cả giải đấu.',
              'Mobile chưa gõ: Đội bóng gồm đội yêu thích và 15 đội gợi ý (gập còn 3 khi có hơn 3 đội yêu thích), Giải đấu 10 giải đầu (giải yêu thích trước) và nút Xem để mở toàn bộ giải.',
              'Đội gợi ý: 14 đội HOT theo thứ tự biên tập, sau đó các đội nổi tiếng có trong danh mục (Dortmund, Napoli, Roma…).',
              'Khi gõ: nhóm Giải đấu · N, Đội bóng · N (40 đội mỗi lần, có nút xem thêm) và “Đội thuộc {giải}” khi chỉ 1–2 giải khớp. Không khớp: “Không tìm thấy đội phù hợp.”',
              'Chọn đội hoặc giải đóng hộp và lọc ngay. Hộp có tiêu đề, nút Đóng; mobile là sheet toàn chiều rộng và khoá cuộn trang.'
            ] },
            { title: 'Đội yêu thích và đăng nhập', items: [
              'Khách bấm sao để theo dõi đội hoặc giải sẽ mở hộp đăng nhập. Đăng nhập xong, thao tác đang chờ được áp dụng.',
              'Bỏ theo dõi hiện thông báo có Hoàn tác. “Xoá tất cả” trong Quản lý đội yêu thích cũng có Hoàn tác.',
              'Dữ liệu yêu thích đang lưu demo ở localStorage (vne_fav_teams, vne_fav_leagues); chưa đồng bộ tài khoản.'
            ] },
            { title: 'Dữ liệu và ngày sau khi lọc', items: [
              [a('Lọc đội ở Lịch', '/api/fixtures?view=schedule&match_days=all&team_ids=529'), ' dùng team_ids (tối đa 100 đội); ', a('lọc giải', '/api/fixtures?view=schedule&match_days=all&league_id=39'), ' dùng league_id. Kết quả dùng view=results.'],
              'Lịch có lọc chỉ giữ trận đang đá hoặc chưa đá từ Hôm nay. Không có trận Hôm nay thì chọn ngày có trận gần nhất phía sau.',
              'Kết quả mỗi tổ hợp bộ lọc được giữ trong cache 60 giây. Request lỗi bị xoá khỏi cache để lần sau gọi lại.',
              'Bấm lại chip giải đang chọn trong 450 ms (nhấp đúp) cũng bỏ lọc.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch ở 375px', '/lich-thi-dau?specs=0'), ', chạm Ngoại hạng Anh: danh sách chỉ còn trận Ngoại hạng Anh, chip có ✕, thông báo “Đang lọc theo Ngoại hạng Anh”.'],
              'Chạm ✕ trên chip: về Tất cả và Hôm nay.',
              'Chạm ★ khi chưa có đội yêu thích: mở sheet Đội bóng có lời nhắc đăng nhập; không tự lọc.'
            ] }
          ],
          mobile: 'Cuộn ngang. ★ kèm tối đa 3 logo đội yêu thích và nút số đội còn lại. Nút Bộ lọc thay cho cột lọc trái.',
          risks: ['R-24', 'R-10'],
          code: ['index.html .ltd-filter-bar / #league-tabs / #ltd-team-filter', 'app.js renderLeagueTabs / renderMobileFavoriteControls / renderTeamStrip', 'app.js selectLeagueTab / toggleFavoritesFilter / applyTeamIds', 'app.js openTeamFilter / teamFilterGroups / renderTeamFilter', 'css/pages/home.css .ltd-filter-bar']
        },
        {
          key: 'rail', sel: '#ltd-rail', name: 'Cột lọc trái', id: 'RL-01', status: 'ok',
          what: 'Cột trái trên desktop rộng để tìm và lọc theo đội hoặc giải mà không mở hộp thoại.',
          topicSummary: {
            overview: [
              'Tìm và lọc ngay trong cột: Tất cả trận, nhóm Đội bóng và toàn bộ Giải đấu. Dùng chung trạng thái lọc với hàng chip và hộp Bộ lọc.',
              'Mỗi giải và đội kèm số trận hoặc trận tới để người đọc biết nơi có dữ liệu trước khi bấm.'
            ],
            display: [
              'Chỉ hiện khi bản v2 (mặc định) và cột chính rộng từ 700px (màn khoảng 1.060px trở lên). Cột rộng 220px, dính khi cuộn, ngăn với danh sách bằng đường kẻ 1px.',
              'Thứ tự: ô tìm (phím /), Tất cả trận (Kết quả: Tất cả kết quả), Đội bóng, danh sách đội, Giải đấu.',
              'Khi cột trái hiện, Header ẩn ô tìm desktop; hàng chip giải dưới thanh ngày cũng ẩn.'
            ],
            rule: [
              'Gõ để lọc tức thì: tối đa 5 giải và 8 đội. Không khớp: “Không tìm thấy giải hoặc đội phù hợp.”',
              'Bấm một hàng để lọc; bấm lại hàng đang chọn để bỏ lọc. Tất cả trận bỏ mọi bộ lọc. Sau khi chọn, danh sách cuộn về đầu.',
              ['Số liệu tính trên toàn bộ trận của chế độ, không theo bộ lọc: ', a('Lịch', '/api/fixtures?view=schedule&match_days=upcoming'), ' hoặc ', a('Kết quả', '/api/fixtures?view=results&match_days=all'), '.']
            ]
          },
          detail: [
            { title: 'Ô tìm và bàn phím', items: [
              'Phím / đưa con trỏ vào ô tìm. Mũi tên xuống chọn kết quả, Esc xoá từ khoá.',
              'Lần gõ đầu tải danh mục đội đầy đủ; trong lúc tải hiện “Đang tải danh sách đội...”.',
              'Kết quả đầu tiên được đánh dấu gợi ý. Chọn một kết quả sẽ xoá từ khoá và quay lại danh sách thường.'
            ] },
            { title: 'Trạng thái mục', items: [
              'Mục đang lọc: nền đỏ nhạt, vạch đỏ bên trái, aria-pressed="true". Cột tự cuộn trong khung để mục đang chọn không bị che.',
              'Tất cả trận: dòng phụ “Mọi giải · {ngày đang xem}”, số bên phải là số trận của ngày đang xem.',
              'Trong lúc chưa có dữ liệu nền, cột đặt aria-busy="true" và lớp is-loading.'
            ] },
            { title: 'Bản classic và mốc rộng', items: [
              'Thêm ?filter=classic để xem bản cũ (lựa chọn được nhớ trong localStorage ltd_filter_layout); ?filter=v2 để quay lại.',
              'Từ 769px nhưng cột chính dưới 700px, cột trái ẩn và hàng chip giải hiện lại.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch ở màn ≥1.280px', '/lich-thi-dau?specs=0'), ', gõ “arsenal”: chỉ còn nhóm Đội bóng với Arsenal; bấm để lọc, cột về danh sách thường và Arsenal được đánh dấu.'],
              'Bấm lại Arsenal: bỏ lọc, Tất cả trận được đánh dấu.'
            ] }
          ],
          mobile: 'Không có. Mobile dùng hàng chip và hộp Bộ lọc.',
          code: ['home-rail.js render / computeStats / renderResults', 'home-rail.js railPickAll / railPickLeague / railPickTeam', 'css/pages/home-rail.css @container ltd-col (min-width: 700px)', 'js/core/filter-layout.js']
        },
        {
          key: 'rail-all', sel: '#ltd-rail-quick > .ltd-rail-item:first-child', name: 'Tất cả trận', id: 'RL-01', status: 'ok',
          what: 'Mục đầu cột trái: bỏ mọi bộ lọc, xem toàn bộ trận của chế độ đang xem.',
          topicSummary: {
            overview: ['Một chạm để quay về danh sách đầy đủ sau khi đã lọc đội hoặc giải.'],
            display: [
              'Icon danh sách, nhãn “Tất cả trận” (Kết quả: “Tất cả kết quả”), mũi tên phải. Số bên phải: số trận của ngày đang xem.',
              'Dòng phụ “Mọi giải · {Hôm nay | Hôm qua | Ngày mai | d/m}” theo ngày đang đọc; khi có trận đang đá dòng phụ để trống.',
              'Đang không lọc gì: mục ở trạng thái chọn (nền đỏ nhạt, vạch đỏ trái, aria-pressed="true").'
            ],
            rule: [
              'Bấm: cuộn tức thì về đầu danh sách, bỏ lọc giải, đội, nhóm yêu thích, tìm kiếm, tuần/vòng; về Hôm nay; tải lại danh sách; xoá ô tìm của cột trái.',
              'Số trận và ngày đếm trên toàn bộ dữ liệu của chế độ, không theo bộ lọc; đổi khi người đọc cuộn sang ngày khác.',
              'Không có thông báo “Đang lọc theo …” sau khi bỏ lọc.'
            ]
          },
          detail: [
            { title: 'Nguồn số liệu', items: [
              [a('Lịch', '/api/fixtures?view=schedule&match_days=upcoming'), ' hoặc ', a('Kết quả', '/api/fixtures?view=results&match_days=all'), ', dùng chung cache 60 giây với danh sách.'],
              'Đếm theo schedule_day; trận đang đá có ngày cũ được tính vào Hôm nay.'
            ] }
          ],
          code: ['home-rail.js renderQuick (railItem Tất cả) / railPickAll', 'app.js clearFilters']
        },
        {
          key: 'rail-fav-head', sel: '#ltd-rail-quick > .ltd-rail-item.has-head-add', name: 'Mục Đội bóng', id: 'RL-02', status: 'ok',
          what: 'Tiêu đề nhóm Đội bóng ở cột trái: bấm để lọc cả nhóm đội yêu thích; bên phải là nút lọc (Quản lý đội yêu thích).',
          topicSummary: {
            overview: ['Lối tắt lọc mọi trận của các đội mình theo dõi.'],
            display: [
              'Icon sao (đặc khi đã có đội yêu thích, rỗng khi chưa), nhãn “Đội bóng”. Chưa có đội: dòng phụ “Bấm ★ để theo dõi đội”, mục bị khoá (disabled).',
              'Có đội: có mũi tên phải. Đang lọc cả nhóm: nền chọn. Đang lọc một đội trong nhóm: mục cha có kiểu “con đang chọn”.',
              'Góc phải: nút icon lọc 40×40 “Quản lý đội yêu thích” (vùng riêng).'
            ],
            rule: [
              'Bấm khi có đội và chưa lọc nhóm: cuộn về đầu, lọc theo toàn bộ đội yêu thích (thông báo “Đang lọc theo đội yêu thích”), giữ ngày đang xem.',
              'Bấm khi đang lọc nhóm: không làm gì (bỏ lọc bằng Tất cả trận).',
              'Danh sách bên dưới: khách hoặc chưa có đội → 5 đội gợi ý; đã đăng nhập và có đội → đội yêu thích (vùng Đội bóng (cột trái)).'
            ]
          },
          code: ['home-rail.js renderQuick (favItem) / railPickFav', 'app.js toggleFavoritesFilter / applyTeamIds']
        },
        {
          key: 'rail-settings', sel: '#ltd-rail-quick .ltd-rail-head-settings', name: 'Nút lọc ở Đội bóng', id: 'RL-04', status: 'ok',
          what: 'Nút icon lọc cạnh “Đội bóng”: mở hộp Quản lý đội yêu thích ở tab Đội bóng.',
          shared: 'Cùng hộp Quản lý yêu thích với nút “Xem thêm đội” và nút lọc cạnh tiêu đề Giải đấu (mở ở tab Giải đấu).',
          topicSummary: {
            overview: ['Thêm, bỏ và sắp xếp đội yêu thích ở một chỗ.'],
            display: ['Nút vuông 40px icon Filter, tooltip “Quản lý đội yêu thích”, aria-haspopup="dialog".'],
            rule: [
              'Bấm: mở hộp Quản lý yêu thích (#ltd-fav-manager) ở tab Đội bóng, khoá cuộn trang, tải danh mục đội đầy đủ.',
              'Đang lọc một giải: chip giải đó được chọn sẵn để gợi ý đội của giải. Đóng hộp: tiêu điểm trở lại nút này.',
              'Không cần đăng nhập để mở; cần đăng nhập để theo dõi (xem luồng ở vùng Hộp Quản lý yêu thích).'
            ]
          },
          code: ['index.html #tpl-rail-head-settings', 'home-rail.js openFavManager("team")']
        },
        {
          key: 'rail-teams', sel: '#ltd-rail-fav-list', name: 'Đội bóng (cột trái)', id: 'RL-02', status: 'ok',
          what: 'Danh sách đội dưới mục Đội bóng: đội gợi ý cho khách, đội yêu thích cho người đã đăng nhập.',
          topicSummary: {
            overview: [
              'Lọc nhanh theo một đội và quản lý đội yêu thích ngay trên cột trái.',
              'Mỗi đội có dòng phụ cho biết trận đang đá, trận tới hoặc kết quả gần nhất.'
            ],
            display: [
              'Khách, hoặc đã đăng nhập nhưng chưa có đội: 5 đội gợi ý ngẫu nhiên từ 14 đội HOT (xáo một lần mỗi lần tải trang); không có nút mở rộng.',
              'Đã đăng nhập và có đội: đội yêu thích đúng thứ tự người dùng sắp; hiện 5 đội, quá 5 thì nút “Mở rộng (N)” / “Thu gọn”. Mỗi hàng có tay nắm kéo (chấm dọc).',
              'Mỗi hàng: logo, tên, dòng phụ, sao (đặc nếu đã theo dõi), mũi tên sang trang đội. Cuối danh sách luôn có nút “Xem thêm đội”.'
            ],
            rule: [
              'Bấm hàng: lọc đội đó (bấm lại để bỏ). Trong danh sách yêu thích, bấm lại đội đang chọn sẽ quay về lọc cả nhóm.',
              'Sao: thêm hoặc bỏ theo dõi; khách được yêu cầu đăng nhập trước. Thông báo kèm Hoàn tác.',
              'Desktop đã đăng nhập: kéo thả hàng hoặc Alt + ↑/↓ để đổi thứ tự; thứ tự mới lưu ngay và dùng ở mọi nơi (hàng chip mobile, hộp Bộ lọc, hộp tìm).'
            ]
          },
          detail: [
            { title: 'Dòng phụ của đội', items: [
              'Đang đá: “Đang đá · {đối thủ}”, chữ đỏ.',
              'Lịch: “{Hôm nay | Ngày mai | d/m} · {đối thủ}” của trận chưa đá sớm nhất.',
              'Không có trận tới hoặc đang ở Kết quả: “Thắng | Hòa | Thua x-y · {đối thủ}” của trận đã kết thúc gần nhất. Không có dữ liệu: quốc gia.'
            ] },
            { title: 'Khi đã theo dõi: desktop và mobile', items: [
              'Desktop (cột trái, màn ≥ khoảng 1.060px): kéo thả bằng chuột hoặc Alt + ↑/↓ trên hàng; đích thả có viền; chỉ đổi chỗ trong nhóm đội (không kéo sang nhóm giải).',
              'Mở rộng (N): hiện toàn bộ đội trong cột, tiêu điểm vào đội thứ 6; Thu gọn: quay về 5 đội, tiêu điểm về nút.',
              'Mobile không có cột trái. Đội yêu thích hiện ở hàng chip (★ + tối đa 3 logo + nút số đội còn lại) và trong hộp Bộ lọc nhóm Đội bóng (gập còn 3, “Xem thêm N đội”).',
              'Mobile đổi thứ tự trong hộp Quản lý yêu thích: nút “Sắp xếp” → mỗi hàng có Đưa lên đầu, ↑, ↓ → “Xong sắp xếp”.'
            ] },
            { title: 'Luồng theo dõi một đội từ cột trái', flow: true, items: [
              'Bấm sao ở hàng đội. Khách: mở hộp “Theo dõi đội bóng yêu thích” → đăng nhập → tự theo dõi đội vừa chọn.',
              'Đã đăng nhập: đội thêm vào cuối danh sách yêu thích, thông báo “Đã thêm {đội} vào đội yêu thích” kèm Hoàn tác.',
              'Danh sách chuyển từ 5 đội gợi ý sang danh sách yêu thích; mục Đội bóng hết bị khoá.',
              'Bỏ theo dõi: thông báo “Đã bỏ theo dõi {đội}” kèm Hoàn tác (trả về đúng vị trí cũ). Nếu đang lọc cả nhóm và bỏ đội cuối, bộ lọc nhóm được khôi phục khi Hoàn tác.'
            ] }
          ],
          risks: ['R-10'],
          code: ['home-rail.js renderQuick / favSubList / teamRow / teamSub', 'home-rail.js railToggleFav / railUndoFav / moveFav / railToggleMore', 'app.js toggleFavTeam']
        },
        {
          key: 'rail-more-teams', sel: '#ltd-rail-favs .ltd-rail-open', name: 'Nút Xem thêm đội', id: 'RL-04', status: 'ok',
          what: 'Nút cuối nhóm Đội bóng ở cột trái, mở hộp Quản lý yêu thích để chọn thêm đội.',
          shared: 'Mở cùng hộp với nút lọc ở Đội bóng.',
          topicSummary: {
            overview: ['Tìm và theo dõi đội ngoài 5 đội đang hiện.'],
            display: ['Nút chữ “Xem thêm đội” toàn chiều rộng cột (cao 32px), luôn hiện dưới danh sách đội, cả với khách.'],
            rule: [
              'Bấm: không chuyển trang; mở hộp Quản lý yêu thích (dialog giữa màn hình, rộng 520px) ở tab Đội bóng.',
              'Hộp hiện: Đội đang theo dõi · N (hoặc lời mời đăng nhập khi trống) và danh sách Thêm đội yêu thích với chip giải (Đề xuất + 28 giải).',
              'Khác nút “Mở rộng (N)”: nút đó chỉ mở rộng danh sách đội yêu thích tại chỗ.'
            ]
          },
          code: ['index.html #tpl-rail-fav-sub (.ltd-rail-open)', 'home-rail.js openFavManager("team")']
        },
        {
          key: 'fav-manager', sel: '#ltd-fav-manager[open] #ltd-fav-manager-panel', name: 'Hộp Quản lý yêu thích', id: 'RL-04', status: 'ok',
          what: 'Hộp thoại quản lý đội và giải yêu thích: tìm, thêm, bỏ, sắp xếp, lọc.',
          topicSummary: {
            overview: ['Một nơi để thêm, bỏ, sắp xếp đội và giải yêu thích, hoặc lọc ngay theo một đội/giải.'],
            display: [
              'Tiêu đề “Đội bóng” hoặc “Giải đấu yêu thích”, nút X; ô “Tìm đội bóng hoặc giải đấu…”; hai tab Đội bóng · Giải đấu; tab Đội có hàng chip giải (Đề xuất, NHA, C1…).',
              'Phần “Đội đang theo dõi · N”: tay nắm kéo, logo (thiếu thì chữ cái đầu), tên, sao đặc để bỏ. Quá 3 đội thì gập, nút “Xem thêm N đội”. Gợi ý “Kéo biểu tượng chấm để đổi thứ tự” khi có từ 2 đội.',
              'Phần “Thêm đội yêu thích”: hàng có tên (bấm để lọc), liên kết “Xem thêm” sang trang đội, sao rỗng để theo dõi. Chân hộp: Đóng / Lọc theo đội yêu thích / Xong tuỳ ngữ cảnh.'
            ],
            rule: [
              'Chưa có mục nào: hiện “Đăng nhập để thêm đội bóng yêu thích và không bỏ lỡ lịch thi đấu, kết quả.” (kể cả khi đã đăng nhập — cần sửa câu cho người đã đăng nhập).',
              'Gõ tìm: lọc cả đội và giải; tab hiện tại không có kết quả mà tab kia có thì tự chuyển tab. Chip giải giới hạn đội gợi ý theo giải.',
              'Bấm tên đội/giải: đóng hộp và lọc ngay. Sao: theo dõi / bỏ (khách cần đăng nhập). “Lọc theo đội yêu thích” (khi có đội): đóng và lọc cả nhóm.'
            ]
          },
          detail: [
            { title: 'Desktop và mobile', items: [
              'Desktop: dialog giữa màn hình, kéo thả hàng đang theo dõi để sắp xếp; mở từ nút lọc, Xem thêm đội hoặc nút lọc cạnh Giải đấu.',
              'Mobile: mở từ hộp Bộ lọc (Quản lý yêu thích, Xem) — hộp thay nội dung sheet Bộ lọc, có nút Quay lại; sắp xếp bằng nút “Sắp xếp”, Đưa lên đầu, ↑, ↓, xác nhận bằng “Xong sắp xếp”.',
              'Mobile tab Giải đấu: nút “Lưu thay đổi” sáng khi danh sách khác lúc mở.'
            ] },
            { title: 'Luồng quản lý đội yêu thích', flow: true, items: [
              'Mở hộp (nút lọc / Xem thêm đội). Hộp chụp lại danh sách hiện tại để biết có thay đổi.',
              'Chọn chip giải hoặc gõ tên để tìm đội; bấm sao để theo dõi (khách → đăng nhập, xong quay lại đúng hộp).',
              'Kéo thả (desktop) hoặc Sắp xếp (mobile) để đổi thứ tự; mỗi thay đổi lưu ngay vào vne_fav_teams.',
              'Bỏ theo dõi: thông báo trong hộp có Hoàn tác.',
              'Đóng (X, Đóng, Xong, Esc): cột trái và hàng chip vẽ lại theo danh sách mới; tiêu điểm về nút đã mở hộp.'
            ] }
          ],
          risks: ['R-10'],
          code: ['index.html #ltd-fav-manager', 'home-rail.js openFavManager / renderManager / renderMobileScheduleManager / closeFavManager', 'home-rail.js managerRow / managerAddRow / foldFavList']
        },
        {
          key: 'rail-leagues', sel: '#ltd-rail-leagues', name: 'Giải đấu (cột trái)', id: 'RL-01', status: 'ok',
          what: 'Nhóm Giải đấu ở cột trái: toàn bộ giải trong cấu hình, giải yêu thích đứng đầu.',
          topicSummary: {
            overview: [
              'Lọc theo một giải và theo dõi giải yêu thích ngay trên cột trái.',
              'Số bên phải cho biết giải có bao nhiêu trận trong ngày đang xem.'
            ],
            display: [
              'Tiêu đề Giải đấu kèm nút Quản lý giải yêu thích. Liệt kê đủ 28 giải, không gập.',
              'Giải yêu thích theo thứ tự người dùng đứng đầu, sau đó các giải còn lại theo thứ tự cấu hình. Có đường phân cách trước giải gợi ý đầu tiên.',
              'Mỗi hàng: logo, tên, dòng phụ, số trận, sao theo dõi và liên kết sang trang giải.'
            ],
            rule: [
              'Bấm hàng để lọc giải, bấm lại để bỏ lọc.',
              'Dòng phụ: quốc gia; khi ngày đang xem không có trận thì “Trận tới: {ngày}” (Lịch) hoặc “Gần nhất: {ngày}” (Kết quả).',
              'Sao: thêm hoặc bỏ giải yêu thích; khách được yêu cầu đăng nhập trước. Đổi thứ tự giải yêu thích bằng kéo thả hoặc Alt + ↑/↓.'
            ]
          },
          detail: [
            { title: 'Quy tắc dữ liệu', items: [
              'Số trận đếm theo ngày đang xem trên toàn bộ trận của chế độ. Ở Kết quả, nhãn đọc màn hình dùng “kết quả” thay cho “trận”.',
              'Giải có trận đang đá không có dấu riêng; dòng phụ giữ quốc gia.',
              'Giải yêu thích lưu ở localStorage vne_fav_leagues (demo). Trên mobile, danh sách này đưa giải yêu thích lên đầu hàng chip và hộp Bộ lọc.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch ở màn rộng', '/lich-thi-dau?specs=0'), ', bấm Champions League: danh sách chỉ còn trận C1, hàng C1 được đánh dấu.'],
              'Bấm liên kết mũi tên cạnh tên giải: mở trang giải tương ứng.'
            ] }
          ],
          risks: ['R-10'],
          code: ['home-rail.js leagueRow / leagueSub / railToggleFavLeague / moveFavLeague', 'home-rail.js openFavManager']
        },
        {
          key: 'day', sel: '.ltd-schedule-day', name: 'Một ngày', id: 'LTD-04', status: 'ok',
          what: 'Mỗi ngày trong dải là một nhóm có tiêu đề ngày và các khối trận theo thứ tự ưu tiên.',
          topicSummary: {
            overview: [
              'Người đọc cuộn liên tục qua các ngày; thanh ngày đổi theo nhóm ngày ở đầu màn hình.',
              'Ngày nào có trong dải thì có một nhóm. Hôm nay luôn có, kể cả khi không có trận.'
            ],
            display: [
              'Tiêu đề dạng “Hôm nay, 18/11/2026”, “Ngày mai, 19/11/2026”, “Thứ bảy, 21/11/2026”; ngày và tháng bỏ số 0 đầu.',
              'Trong ngày: Đội yêu thích → Trận nổi bật → các nhóm giải theo thứ tự cấu hình.',
              'Lịch xếp ngày cũ trên, ngày mới dưới. Kết quả xếp Hôm nay trên cùng, ngày cũ dần xuống dưới.'
            ],
            rule: [
              'Lịch không lọc: Hôm qua (chỉ khi có trận đã kết thúc), Hôm nay (mọi trận trong ngày) và mọi ngày tới có trận.',
              'Lịch có lọc: chỉ trận đang đá hoặc chưa đá từ Hôm nay. Kết quả: trận đã kết thúc và trận đang đá Hôm nay.',
              'Ngày trống hiện thông báo theo ngữ cảnh. Lỗi tải hiện nút Thử lại; đang tải mà chưa có nội dung thì hiện skeleton.'
            ]
          },
          detail: [
            { title: 'Thông báo ngày trống', items: [
              'Lịch Hôm nay: “Hôm nay không có trận đấu.” kèm “Trận tiếp theo diễn ra vào ngày d/m.” hoặc “Chưa có lịch thi đấu trong 7 ngày tới.”',
              'Có lọc: “Hôm nay không có trận đấu phù hợp.” Lọc nhóm yêu thích: “Các đội bạn theo dõi không có trận hôm nay.”',
              'Kết quả: “Hôm nay chưa có kết quả trận đấu.” hoặc “Không có kết quả trận đấu trong ngày này.”',
              'Lọc đội ở Lịch mà không còn trận sắp tới: “Chưa có lịch thi đấu sắp tới của {đội}.” kèm nút “Xem kết quả các trận đã diễn ra”.'
            ] },
            { title: 'Tải, lỗi và hiệu năng', items: [
              'Lần đầu hoặc đổi bộ lọc: thanh ngày và danh sách hiện skeleton (#tpl-ltd-fixtures-skeleton) và aria-busy="true".',
              'Tải lại cùng bộ lọc giữ nội dung cũ. Lỗi lúc này hiện “Chưa cập nhật được dữ liệu. Đang hiển thị dữ liệu trước đó.” trong ngày đang xem.',
              'Lỗi khi chưa có nội dung: “Chưa tải được dữ liệu trận đấu. Vui lòng thử lại.” và nút Thử lại (xoá cache của bộ lọc rồi gọi lại).',
              'Chỉ dựng sẵn ngày đang xem và hai ngày kề. Ngày khác dựng khi cuộn tới cách 320px, giữ nguyên vị trí đọc.',
              'Server dựng sẵn danh sách ngày đầu (data-server-fixtures) để máy tìm kiếm đọc được; JS giữ nội dung đó cho tới khi có dữ liệu mới.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch', '/lich-thi-dau?specs=0'), ': nhóm đầu là Hôm qua nếu hôm qua có trận, sau đó Hôm nay. F5 ở cuối trang vẫn mở lại tại Hôm nay.'],
              [a('Mở Kết quả', '/ket-qua?specs=0'), ': Hôm nay ở đầu danh sách, các ngày cũ xếp xuống dưới.']
            ] }
          ],
          code: ['app.js loadScheduleFixtures / renderScheduleMatches', 'app.js scheduleDayDates / scheduleEmptyDay / hydrateScheduleDay', 'server.js sendScheduleFixtures']
        },
        {
          key: 'featured', sel: '.ltd-featured-group', name: 'Trận nổi bật', id: 'CH-05', status: 'ok',
          what: 'Khối viền xanh đầu mỗi ngày gom các trận có đội người đọc Việt Nam quan tâm.',
          topicSummary: {
            overview: [
              'Đưa các trận đáng chú ý lên trước danh sách giải để người đọc không phải tìm.',
              'Không có trận phù hợp thì không hiện khối.'
            ],
            display: [
              'Khối có viền xanh 2px, icon lấp lánh và tiêu đề Trận nổi bật; không có liên kết giải.',
              'Đứng sau khối Đội yêu thích (nếu có) và trước các nhóm giải. Hàng trận chưa kết thúc ghi tên giải nhỏ cạnh trạng thái.',
              'Khi lọc một giải, tiêu đề giải đứng trên; Đội yêu thích và Trận nổi bật lồng bên trong nhóm giải.'
            ],
            rule: [
              'Chọn trận có Việt Nam hoặc U23 Việt Nam, hoặc có ít nhất một đội trong danh sách quan tâm. Loại trận có Al-Nassr hoặc Inter Miami.',
              'Chỉ áp dụng khi xem tổng hợp hoặc lọc một giải. Lọc đội, nhóm yêu thích hoặc tìm kiếm thì không có khối này.',
              'Trận đã nằm ở Đội yêu thích không lặp lại. Xếp theo giờ bắt đầu tăng dần; chế độ Live xếp trận bắt đầu muộn nhất trước.'
            ]
          },
          detail: [
            { title: 'Danh sách quan tâm (featured-teams.js)', items: [
              'Đội tuyển Việt Nam, U23 Việt Nam; 14 CLB V-League; đội tuyển ASEAN, châu Á và một số đội châu Âu.',
              'Ngoại hạng Anh: Man Utd, Man City, Liverpool, Chelsea, Arsenal, Tottenham. CLB châu Âu khác: Real Madrid, Barcelona, Atlético Madrid, Bayern Munich, PSG, Juventus, Inter, AC Milan. Thêm hai CLB Ả Rập Xê Út (ID 2938, 2929).',
              'ID đội được chuẩn hoá qua featuredTeams.aliases trong /api/config trước khi so khớp.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch', '/lich-thi-dau?specs=0'), ': nếu ngày có trận của đội trong danh sách, khối Trận nổi bật đứng trên các nhóm giải và trận đó không xuất hiện lại trong nhóm giải.'],
              'Lọc Ngoại hạng Anh: tiêu đề Ngoại hạng Anh ở trên, Trận nổi bật nằm bên trong nhóm.'
            ] }
          ],
          risks: ['R-14'],
          code: ['featured-teams.js isFeaturedMatch', 'app.js renderTimelineView', 'css/pages/home.css .ltd-featured-group']
        },
        {
          key: 'league-group', sel: '.vne-league-group:not(.ltd-featured-group)', name: 'Nhóm giải', id: 'LTD-06', status: 'ok',
          what: 'Một giải trong một ngày: tiêu đề giải (logo, tên, liên kết) và danh sách trận của giải đó.',
          topicSummary: {
            overview: [
              'Gom trận theo giải để người đọc quét nhanh giải mình theo dõi và mở trang giải.',
              'Nhóm Đội yêu thích dùng cùng khung nhưng có icon sao và không có liên kết giải.'
            ],
            display: [
              'Tiêu đề: logo giải + tên tiếng Việt (+ nhãn vòng nếu có) bên trái, “Chi tiết ›” bên phải. Bên dưới là các hàng trận.',
              'Tiêu đề nhóm dính ngay dưới cụm điều khiển khi cuộn (top = --ltd-sticky-top), để luôn biết đang đọc giải nào.',
              'Nhóm có hơn 7 trận: hiện 7 trận đầu và mọi trận đang đá, nút “Xem thêm N trận” / Thu gọn ở cuối.'
            ],
            rule: [
              ['Bấm logo, tên giải hoặc “Chi tiết ›”: mở trang Tổng quan của giải /giai-dau/{slug} (vd ', a('/giai-dau/ngoai-hang-anh', '/giai-dau/ngoai-hang-anh?specs=0'), ') trong cùng tab. Slug lấy từ cấu hình giải; thiếu thì dùng ngoai-hang-anh.'],
              'Khối Đội yêu thích và Trận nổi bật: không có liên kết giải, bỏ “Chi tiết”; tên giải của từng trận hiện nhỏ trong hàng.',
              'Thứ tự nhóm theo thứ tự giải trong cấu hình; trong nhóm: trận đang đá trước, sau đó theo giờ bắt đầu.'
            ]
          },
          detail: [
            { title: 'Chi tiết hiển thị', items: [
              'Nhãn vòng đổi từ trường round (roundLabel): Regular Season - 12 → Vòng 12, League Stage - 5 → Lượt 5, Quarter-finals → Tứ kết, Final → Chung kết.',
              'Logo giải lỗi: dùng logo mặc định. Ở Kết quả chỉ giữ trận đã kết thúc và đang đá; ngày không còn trận hiện “Chưa có trận nào kết thúc trong ngày này.”',
              'Chế độ Live: mỗi trận đang đá là một nhóm riêng có tên giải, trận bắt đầu muộn nhất đứng đầu.',
              'Lọc một giải: tiêu đề giải đứng trên; Đội yêu thích và Trận nổi bật lồng bên trong nhóm (ltd-single-league-group).'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch', '/lich-thi-dau?specs=0'), ', cuộn qua nhiều giải: tiêu đề giải đang đọc luôn dính dưới thanh ngày.'],
              'Bấm “Chi tiết ›” của nhóm Nations League: mở /giai-dau/nations-league.',
              'Nhóm hơn 7 trận: bấm “Xem thêm N trận” hiện đủ, nút đổi thành Thu gọn; trạng thái giữ theo giải + ngày đến khi tải lại trang.'
            ] }
          ],
          code: ['index.html #tpl-league-group / #tpl-group-more', 'app.js leagueGroupEl / groupRowsSplit / toggleGroupRows / mergeByLeaguePriority', 'css/pages/home.css .ltd-league-group > .vne-league-group-header (sticky)']
        },
        {
          key: 'row', sel: '.vne-match-row', name: 'Hàng trận', id: 'CH-02', status: 'ok',
          what: 'Một trận: trạng thái hoặc giờ, hai đội, tỷ số. Cả hàng là liên kết sang trang trận.',
          topicSummary: {
            overview: [
              'Cho biết nhanh giờ đá, trạng thái và tỷ số. Bấm hàng để mở chi tiết trận, bấm tên đội để mở trang đội.'
            ],
            display: [
              'Desktop: cột trạng thái · đội nhà (tên, logo) · giờ hoặc tỷ số · đội khách (logo, tên) · mũi tên.',
              'Từ 640px trở xuống: hai đội xếp hai dòng, tỷ số bên phải, cột trạng thái ngoài cùng.',
              'Đội thắng chữ đậm, đội thua chữ text/subdued. Trận đang đá có chấm đỏ nhấp nháy và tỷ số màu text/negative.'
            ],
            rule: [
              'Chưa đá: giờ bắt đầu GMT+7, bỏ số 0 đầu giờ (9:30). Chưa có giờ: “--:--” và “Chưa rõ giờ”.',
              'Đang đá: phút (68’ kèm chữ LIVE), Nghỉ giữa hiệp, Hiệp phụ, Nghỉ trước hiệp phụ, Đá luân lưu, Tạm ngưng.',
              'Kết thúc: KT và giờ đá; luân lưu hiện thêm tỷ số pen như “1 (5) – 1 (3)”. Hoãn, Hủy, Tạm hoãn, Bỏ dở hiện giờ dự kiến.',
              ['Liên kết trận: /tran-dau/{đội-nhà}-vs-{đội-khách}-{fixture_id}. Liên kết đội: /doi-bong/{slug}-{id}. ', a('Thử một hàng trận', '/lich-thi-dau?specs=0'), '.']
            ]
          },
          detail: [
            { title: 'Bảng trạng thái', items: [
              '1H, 2H, LIVE → phút hoặc “Đang đá”. HT → Nghỉ giữa hiệp. ET → Hiệp phụ {phút}. BT → Nghỉ trước hiệp phụ. P → Đá luân lưu. INT → Tạm ngưng.',
              'FT, AET, Match Finished → KT. PEN → KT kèm tỷ số luân lưu. AWD → Xử thắng/thua. WO → Bỏ cuộc.',
              'PST → Hoãn. CANC → Hủy. SUSP → Tạm hoãn. ABD → Bỏ dở. TBD → Chưa rõ giờ.',
              'Trận ngoài ngày đang xem (chế độ cũ) có thêm nhãn ngày d/m dưới giờ.'
            ] },
            { title: 'Kênh phát sóng và dữ liệu', items: [
              'Kênh phát sóng chưa hiện trên hàng trận trang Lịch (SHOW_CHANNELS = false). Kênh hiện ở trang chi tiết trận (CH-07).',
              ['Dữ liệu từ ', a('/api/fixtures', '/api/fixtures?view=schedule&match_days=upcoming'), '; server lấy gw.vnexpress.net/football theo từng giải và gắn schedule_kind, schedule_day.'],
              'Nhãn đọc màn hình của liên kết: “Chi tiết trận {đội nhà} – {đội khách}”, thêm tên giải khi hàng nằm trong khối Đội yêu thích hoặc Trận nổi bật.'
            ] },
            { title: 'Tiêu chí chấp nhận', items: [
              'Bấm vùng trống của hàng mở trang trận; bấm tên đội mở trang đội, không mở trang trận.',
              'Trận luân lưu hiện đủ tỷ số chính và tỷ số pen; đội thắng luân lưu được in đậm.'
            ] }
          ],
          mobile: 'Từ 640px trở xuống: hai đội xếp hai dòng, tỷ số bên phải, cột trạng thái ngoài cùng.',
          code: ['index.html #tpl-match-row', 'app.js matchState / matchRowEl / matchDetailHref', 'server.js sendScheduleFixtures / scheduleKind']
        },
        {
          key: 'more-results', sel: '#ltd-more-results', name: 'Nút Xem thêm kết quả', id: 'LTD-03', status: 'ok',
          what: 'Nút cuối ngày đầu tiên của Lịch không lọc, mở trang Kết quả tại Hôm qua.',
          topicSummary: {
            overview: [
              'Đưa người đang xem Lịch sang xem kết quả các trận vừa đá.'
            ],
            display: [
              'Nút đỏ nhấn, rộng hết cột, icon mũi tên xuống, nhãn “Xem thêm kết quả”.',
              'Nằm cuối nhóm ngày đầu tiên: Hôm qua nếu hôm qua có trận, nếu không thì Hôm nay. Có lọc đội hoặc giải thì không có nút.'
            ],
            rule: [
              'Bấm: chuyển sang Kết quả (/ket-qua), chọn và cuộn tới Hôm qua, tải đủ số ngày để có Hôm qua.',
              'Hôm qua không có kết quả: giữ chọn ngày đó; cần DEV kiểm lại trường hợp này với dữ liệu thật.'
            ]
          },
          detail: [
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch', '/lich-thi-dau?specs=0'), ', bấm Xem thêm kết quả: URL đổi thành /ket-qua, thanh ngày chọn Hôm qua và danh sách dừng ở nhóm Hôm qua.'],
              'Lọc một giải: nút không còn.'
            ] }
          ],
          code: ['app.js renderScheduleMatches (ltd-more-results)', 'app.js moreResults / switchMode(focusDate)']
        },
        {
          key: 'news', sel: '#tin-tuc', name: 'Tin tức bóng đá', id: 'LTD-14', status: 'ok',
          what: 'Tin mới nhất của chuyên mục Thể thao dưới danh sách trận.',
          topicSummary: {
            overview: [
              'Gợi ý bài đọc tiếp theo sau khi xem lịch hoặc kết quả.'
            ],
            display: [
              'Tiêu đề Tin tức bóng đá và dòng “Trang x / y (n tin bài)”. Mỗi tin: ảnh, tiêu đề, sapo, thời gian và nhãn chuyên mục.',
              'Cuối khối: “Hiển thị a - b trên n bài viết” và nút trang “< Trước”, số trang, “Sau >”.'
            ],
            rule: [
              ['Lấy ', a('/api/news?page=1&limit=20', '/api/news?page=1&limit=20'), ': server đọc RSS vnexpress.net/rss/the-thao.rss, giữ tối đa 40 tin, cache 10 phút. 20 tin mỗi trang.'],
              'Bấm tin mở bài trong ứng dụng (/{slug}-{id}.html) khi đọc được mã bài, nếu không thì mở liên kết gốc.',
              'Đang tải: “Đang tải tin tức thể thao...”. Lỗi: “Không thể tải tin tức bóng đá lúc này.”'
            ]
          },
          detail: [
            { title: 'Quy tắc dữ liệu', items: [
              'Nhãn chuyên mục do server đoán từ tiêu đề và sapo: Ngoại Hạng Anh, V-League, Cúp C1 Châu Âu… mặc định Bóng đá.',
              'Thiếu ảnh dùng ảnh giữ chỗ của VnExpress.',
              'Tin không lọc theo giải hoặc đội đang lọc ở danh sách trận.'
            ] }
          ],
          code: ['app.js loadNews / renderNewsPagination / getArticleUrl', 'server.js getFootballNews / GET /api/news']
        },
        {
          key: 'ad-right', sel: '.vne-news-ad', name: 'Quảng cáo 300×600', id: 'CH-10', status: 'ok',
          what: 'Ô quảng cáo cột phải trên desktop.',
          topicSummary: {
            overview: ['Vị trí quảng cáo 300×600 của trang Lịch và Kết quả trên desktop.'],
            display: [
              'Cột phải, kích thước 300×600, nền giấy ấm, nhãn giữ chỗ “ADS (300×600)”.',
              'Từ 768px trở xuống không có ô này; mobile dùng Ads Masthead ở đầu trang.'
            ],
            rule: ['Đang là khung giữ chỗ, chưa nạp mã quảng cáo.']
          },
          mobile: 'Không có.',
          code: ['index.html #sis_right', 'css/pages/home.css #sis_right.vne-news-ad']
        },
        {
          key: 'back', sel: '#ltd-back-to-start', name: 'Nút về đầu', id: 'LTD-15', status: 'ok',
          what: 'Nút tròn nổi ở góc dưới bên phải, đưa danh sách về Hôm nay hoặc về đầu danh sách đang lọc.',
          topicSummary: {
            overview: ['Giúp quay lại điểm bắt đầu sau khi cuộn xa trong danh sách dài.'],
            display: [
              'Nút tròn 44px, viền, icon mũi tên lên, luôn hiện ở Lịch, Kết quả và Live.',
              'Mobile: cách mép phải và mép dưới 16px. Từ 769px: neo theo khung trang, sát mép phải cột danh sách.'
            ],
            rule: [
              'Không lọc: cuộn tới nhóm Hôm nay. Đang lọc: cuộn tới ngày đầu tiên của danh sách lọc.',
              'Xem theo tuần, vòng hoặc Live: cuộn về đầu danh sách. Cụm điều khiển và hàng lọc hiện lại khi bấm.',
              'Tôn trọng cài đặt giảm chuyển động: cuộn tức thì thay vì cuộn mượt.'
            ]
          },
          code: ['index.html #ltd-back-to-start', 'app.js scrollToScheduleStart', 'css/vds-adaptations.css .ltd-back-to-start-dock']
        }
      ]
    },
    {
      key: 'giai', name: 'Chi tiết giải', id: 'LG-05',
      match: /^\/giai-dau\//,
      what: 'Trang của một giải: Tổng quan (trận, tin, BXH rút gọn, Top ghi bàn), Lịch thi đấu, Kết quả, Bảng xếp hạng.',
      rules: ['URL /giai-dau/{slug}[/tab]; slug lạ trả 404.', 'Đổi tab dùng History API, Back quay lại tab trước.'],
      regions: [
        block(SH.topAd(), { key: 'top-ad', sel: '.ltd-top-ad', id: 'CH-10', status: 'ok' }),
        block(SH.detailHeader(), { key: 'header', sel: '.ltd-site-header', id: 'CH-10', status: 'ok' }),
        block(SH.detailSearch(), { key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', id: 'CH-11', status: 'ok' }),
        {
          key: 'banner', sel: '.vne-league-banner', name: 'Banner giải', id: 'LG-05', status: 'ok',
          what: 'Thanh màu đầu trang giải: logo, tên giải, nút đổi giải, hàng tab và nút Theo dõi.',
          topicSummary: {
            overview: [
              'Cho biết đang xem giải nào, chuyển giữa các mục của giải và đổi sang giải khác.',
              'Là điểm vào của Bộ chọn giải, Thanh tab và nút Theo dõi.'
            ],
            display: [
              'Trái: logo và tên giải (liên kết về Tổng quan), nút mũi tên đổi giải. Giữa: hàng tab. Phải: nút Theo dõi.',
              'Màu nền theo giải (data-league-theme). Banner dính ở mép trên khi cuộn trên cả desktop và mobile.',
              'Từ 768px trở xuống, banner cao theo nội dung, tab xuống dòng dưới tên giải.'
            ],
            rule: [
              ['Dữ liệu từ ', a('/api/league-detail?slug=ngoai-hang-anh', '/api/league-detail?slug=ngoai-hang-anh'), '. Slug không có trong cấu hình trả 404.'],
              'Trong lúc tải, các vùng có data-detail-placeholder hiện skeleton. Lỗi lần đầu hiện “Chưa tải được dữ liệu giải đấu.” và nút Thử lại.',
              'Trang tự tải lại dữ liệu mỗi 2 giờ khi tab trình duyệt đang hiện.'
            ]
          },
          detail: [
            { title: 'URL và tiêu đề trình duyệt', items: [
              'URL: /giai-dau/{slug} (Tổng quan), /giai-dau/{slug}/lich-thi-dau, /ket-qua, /bang-xep-hang. Đường dẫn dự phòng ?slug=, ?league_id=, ?tab=.',
              'Tiêu đề: “{Giải} - Tổng quan - VnExpress Thể Thao”, “Lịch thi đấu {Giải} 2026/2027 - VnExpress”, “Kết quả …”, “Bảng xếp hạng …” (FA Cup: “Top cầu thủ ghi bàn …”).',
              'Server dựng sẵn tiêu đề, mô tả và danh sách trận từ cache 60 giây để máy tìm kiếm đọc được.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh?specs=0'), ': banner hiện logo, tên “Ngoại hạng Anh”, tab Tổng quan đang chọn.'],
              [a('Mở slug sai', '/giai-dau/khong-co-giai'), ': trả 404.']
            ] }
          ],
          mobile: 'Dính khi cuộn; tab Tổng quan là icon nhà, “Bảng xếp hạng” rút thành BXH.',
          code: ['league-detail.html .vne-league-banner', 'league-detail.js parseUrlRoute / loadLeagueDetailData / renderLeagueBanner', 'server.js GET /api/league-detail / renderFootballPage']
        },
        {
          key: 'picker', sel: '#league-picker-toggle', name: 'Bộ chọn giải', id: 'LG-04', status: 'ok',
          what: 'Nút mũi tên cạnh tên giải mở danh sách mọi giải để chuyển sang trang giải khác.',
          topicSummary: {
            overview: ['Chuyển nhanh sang trang của giải khác mà không quay lại trang Lịch.'],
            display: [
              'Hộp có tiêu đề “Chọn giải đấu”, nút Đóng, ô “Tìm theo tên giải hoặc quốc gia” và danh sách.',
              'Danh sách: nhóm “Đang xem” (giải hiện tại, dấu ✓) rồi “Giải khác”. Mỗi hàng: logo, tên, quốc gia.',
              'Trên 768px: droplist dưới nút. Từ 768px trở xuống: bottom sheet luôn có tiêu đề và nút X, khoá cuộn trang.'
            ],
            rule: [
              'Bấm được ngay khi trang tải; nếu danh sách chưa về thì hiện “Đang tải danh sách giải…”.',
              'Thứ tự: giải tier 1 trước tier 2; trong cùng tier theo Ngoại hạng Anh, C1, Europa League, V-League, La Liga, Serie A, Bundesliga, Ligue 1 rồi theo tên.',
              'Chọn giải khác: tải trang /giai-dau/{slug} mới. Không khớp tìm kiếm: “Không tìm thấy giải phù hợp.”'
            ]
          },
          detail: [
            { title: 'Đóng và bàn phím', items: [
              'Đóng bằng nút X, phím Esc (trả tiêu điểm về nút), bấm ngoài hộp hoặc khi màn hình đổi qua mốc 768px.',
              'Desktop: mở xong đưa con trỏ vào ô tìm. Mobile không tự mở bàn phím.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở trang giải ở 375px', '/giai-dau/ngoai-hang-anh?specs=0'), ', chạm mũi tên cạnh tên giải: sheet có tiêu đề và X; gõ “Ý” để thấy Serie A, Coppa Italia.'],
              'Chọn La Liga: URL thành /giai-dau/la-liga.'
            ] }
          ],
          mobile: 'Bottom sheet luôn có tiêu đề và nút X.',
          code: ['league-detail.js initLeaguePickerShell / renderLeaguePicker / leaguePickerHooks', 'league-detail.html #league-picker-panel']
        },
        {
          key: 'follow', sel: '#lg-favorite-league', name: 'Nút Theo dõi giải', id: 'FAV-01', status: 'ok',
          what: 'Nút Theo dõi ở banner, lưu giải vào giải yêu thích của người đọc.',
          topicSummary: {
            overview: ['Lưu giải để giải này lên đầu cột lọc trái, hàng chip mobile và hộp Bộ lọc ở trang Lịch.'],
            display: [
              'Nút viền trắng trên nền banner, icon sao. Nhãn Theo dõi hoặc Bỏ theo dõi, aria-pressed theo trạng thái.',
              'Nút bị khoá cho tới khi tải xong dữ liệu giải.'
            ],
            rule: [
              'Khách bấm Theo dõi: mở hộp đăng nhập; đăng nhập xong tự theo dõi giải đang xem.',
              'Đã đăng nhập: bật/tắt ngay, thông báo “Đã theo dõi {giải}” hoặc “Đã bỏ theo dõi {giải}”.',
              'Lưu localStorage vne_fav_leagues, cùng khoá với trang Lịch. Không lưu được thì báo “Chưa lưu được thay đổi. Vui lòng thử lại.”'
            ]
          },
          risks: ['R-10'],
          code: ['league-detail.js syncLeaguePageFavorite / toggleLeaguePageFavorite', 'auth.js requireLogin']
        },
        {
          key: 'tabs', sel: '.lg-bar-tabs', name: 'Thanh tab', id: 'LG-05', status: 'ok',
          what: 'Hàng tab Tổng quan · Lịch thi đấu · Kết quả · Bảng xếp hạng trong banner giải.',
          topicSummary: {
            overview: ['Chuyển giữa bốn mục của giải mà không tải lại trang.'],
            display: [
              'Tổng quan là icon nhà (rỗng khi chưa chọn, đặc khi chọn). Ba tab chữ còn lại.',
              'Tab đang chọn có gạch dưới và aria-current="page". Từ 768px trở xuống, “Bảng xếp hạng” rút thành BXH; tab đang chọn tự trượt vào giữa.',
              'FA Cup đổi tab thứ tư thành “Top cầu thủ ghi bàn” (cả bản rút gọn trên mobile) và ẩn bảng xếp hạng.'
            ],
            rule: [
              'Bấm tab: đổi URL bằng pushState, đổi tiêu đề trình duyệt và hiện nội dung tab. Quay lại / Tiến tới đọc lại tab từ URL.',
              'Vào Lịch thi đấu hoặc Kết quả: thanh ngày đánh dấu ngày neo (Hôm nay, hoặc ngày có trận gần nhất).'
            ]
          },
          detail: [
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở trang giải', '/giai-dau/ngoai-hang-anh?specs=0'), ', bấm Kết quả: URL thành /giai-dau/ngoai-hang-anh/ket-qua; bấm Quay lại về Tổng quan.'],
              [a('Mở FA Cup', '/giai-dau/fa-cup?specs=0'), ': tab thứ tư là Top cầu thủ ghi bàn.']
            ] }
          ],
          code: ['league-detail.js switchLeagueTab / updatePageTitle', 'server.js renderFootballPage (scorersOnly)']
        },
        {
          key: 'strip', tab: 'tong-quan', sel: '.vne-top-schedule-widget', name: 'Dải trận', id: 'LG-01', status: 'ok',
          what: 'Dải thẻ trận ngang ở đầu Tổng quan: trận đang đá, trận vừa kết thúc, trận sắp đá và kết quả trước đó.',
          topicSummary: {
            overview: ['Tóm tắt nhanh trận đang diễn ra, sắp diễn ra và vừa có kết quả của giải; bấm thẻ để mở trang trận.'],
            display: [
              'Thứ tự: đang đá → KT hôm nay → tối đa 6 trận sắp đá → tối đa 6 trận KT trước đó. Cuối dải có nút Xem thêm tới tab Lịch thi đấu.',
              'Mỗi thẻ: ngày giờ, hai đội (logo, tên là liên kết đội), tỷ số khi đang đá hoặc KT, chấm đỏ khi đang đá, nhãn KT.',
              'Desktop có mũi tên trái/phải trượt 280px. Mobile ẩn mũi tên, mỗi thẻ rộng khoảng 170px, vuốt ngang.'
            ],
            rule: [
              'Trước 9:00 sáng (GMT+7) tính cả trận KT hôm qua vào nhóm vừa kết thúc.',
              'Trận đang đá và vừa kết thúc xếp theo độ gần với hiện tại; 6 trận sắp đá lấy theo giờ tăng dần rồi xếp theo độ gần.',
              'Không có trận: “Chưa có lịch thi đấu mới cho giải này.” và nút Xem thêm.'
            ]
          },
          detail: [
            { title: 'Quy tắc dữ liệu', items: [
              'Server chọn trận bằng selectLeagueWidgetMatches từ toàn bộ fixture của giải. Sắp đá gồm NS, TBD, PST từ Hôm nay.',
              'Luân lưu hiện số pen trong ngoặc. Khi nguồn thiếu số pen, code đang dùng giá trị mặc định 4 và 2: cần DEV sửa trước khi lên production.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh?specs=0'), ': dải bắt đầu bằng trận sắp đá gần nhất (khi không có trận đang đá), cuối dải là Xem thêm.']
            ] }
          ],
          mobile: 'Mỗi thẻ khoảng 170px, vuốt ngang, không có mũi tên.',
          code: ['server.js selectLeagueWidgetMatches', 'league-detail.js renderTopMatchWidget / slideTopMatches']
        },
        {
          key: 'hero', tab: 'tong-quan', sel: '#league-hero-article-container', name: 'Tin lớn', id: 'LG-05', status: 'ok',
          what: 'Tin đầu tiên của trang tin 1, hiện cỡ lớn ở đầu cột tin Tổng quan.',
          topicSummary: {
            overview: ['Nhấn mạnh tin mới nhất về giải.'],
            display: [
              'Ảnh lớn, tiêu đề, sapo, thời gian. Ảnh lỗi dùng ảnh giữ chỗ VnExpress.',
              'Chỉ có ở trang tin 1; trang 2 trở đi ẩn tin lớn.'
            ],
            rule: [
              'Là phần tử đầu của danh sách tin giải (xem Danh sách tin). Bấm ảnh hoặc tiêu đề mở bài.',
              'Tin từ RSS có thêm số bình luận ngẫu nhiên 10–59 (dữ liệu giả). Tin Bundesliga lấy từ trang chuyên mục không có số này.'
            ]
          },
          code: ['league-detail.js lgNewsHeroEl / renderNewsSection']
        },
        {
          key: 'news', tab: 'tong-quan', sel: '#league-news-list-container', name: 'Danh sách tin', id: 'LG-05', status: 'ok',
          what: 'Danh sách tin có nhắc tên giải, 20 tin mỗi trang, dưới tin lớn.',
          topicSummary: {
            overview: ['Tin liên quan đến giải để người đọc theo dõi tiếp.'],
            display: [
              'Mỗi tin: ảnh nhỏ, tiêu đề, sapo, thời gian. Trang 1 gồm tin lớn và 19 tin; các trang sau 20 tin.',
              'Phân trang: nút trước/sau dạng icon và tối đa 5 số trang quanh trang hiện tại; ẩn khi chỉ có 1 trang.',
              'Từ 768px trở xuống, ở trang 1: BXH rút gọn và Top ghi bàn chèn sau tin thứ 3 (tính cả tin lớn).'
            ],
            rule: [
              'Lấy tin RSS Thể thao (tối đa 40 tin) có tên giải, tên tiếng Việt hoặc tên gọi khác trong tiêu đề, sapo, chuyên mục: Cúp C1, Premier League, LaLiga, V.League, Cúp FA…',
              'Bundesliga lấy riêng trang chuyên mục vnexpress.net/the-thao/bundesliga/tin-tuc (tối đa 49 trang).',
              'Rỗng: “Chưa có tin tức liên quan đến giải đấu.” Đổi trang thì cuộn về đầu khối tin.'
            ]
          },
          code: ['server.js getLeagueNews / selectLeagueNews / refreshBundesligaNews', 'league-detail.js renderNewsSection / lgPositionOverviewWidgets / changeNewsPage']
        },
        block(SH.newsPager('giai'), { key: 'news-pager', tab: 'tong-quan', sel: '#tab-pane-tong-quan #league-news-pagination', id: 'LG-05', status: 'ok' }),
        block(SH.ad(), { key: 'ad-overview', tab: 'tong-quan', sel: '.vne-league-sidebar-column > .vne-news-ad', id: 'LG-05', status: 'ok' }),
        {
          key: 'prediction', tab: 'tong-quan', sel: '.vne-prediction-card', name: 'Dự đoán tỷ số (đang ẩn)', id: 'LG-05', status: 'hidden',
          what: 'Box Dự đoán tỷ số ở cột phải Tổng quan. Có code, đang ẩn bằng thuộc tính hidden.',
          topicSummary: {
            overview: ['Vùng đã tắt có chủ đích; không hiện ở desktop và mobile.'],
            display: ['Markup có sẵn tiêu đề “Dự đoán tỷ số” và danh sách 3 trận (template #tpl-lg-predict).'],
            rule: ['Server vẫn trả predictionMatches: 3 trận từ 12 giờ trước trở đi, thiếu thì lấy 3 trận đầu. Bật lại cần bỏ hidden và duyệt UI.']
          },
          code: ['league-detail.js renderPredictionWidget', 'server.js predictionMatches']
        },
        {
          key: 'standings-mini', tab: 'tong-quan', sel: '.lg-news-standings', name: 'BXH rút gọn', id: 'LG-05', status: 'ok',
          what: 'Bảng 5 đội đầu ở cột phải Tổng quan, liên kết tới BXH đầy đủ.',
          topicSummary: {
            overview: ['Xem nhanh top 5 rồi mở tab Bảng xếp hạng nếu cần.'],
            display: [
              'Cột #, Đội (logo, tên là liên kết đội), Trận, T, H, B, Điểm. Liên kết Xem tất cả ở cuối.',
              'Desktop: cột phải, dưới quảng cáo 300×600, trên Top cầu thủ ghi bàn. Mobile: chèn trong luồng tin (trang 1).'
            ],
            rule: [
              'Lấy 5 đội đầu của standings từ /api/league-detail. Hoà = trận − thắng − thua.',
              'Giải không có BXH thì không hiện box.',
              'Xem tất cả mở /giai-dau/{slug}/bang-xep-hang.'
            ]
          },
          mobile: 'Chèn vào luồng tin sau tin thứ 3, chỉ ở trang tin 1.',
          code: ['league-detail.js lgNewsStandings / lgPositionOverviewWidgets']
        },
        {
          key: 'scorers', tab: 'tong-quan', sel: '#tab-pane-tong-quan .vne-sidebar-scorers-card', name: 'Top cầu thủ ghi bàn', id: 'LG-05', status: 'ok',
          what: 'Top 5 cầu thủ ghi bàn của giải ở Tổng quan; tab Lịch và Kết quả dùng cùng box với tên Vua phá lưới.',
          topicSummary: {
            overview: ['Cho biết ai đang dẫn đầu danh sách ghi bàn.'],
            display: [
              'Cột #, Cầu thủ / CLB (ảnh, tên, CLB là liên kết đội), Bàn. Nút Xem tất cả ở cuối.',
              'Tổng quan: tiêu đề Top cầu thủ ghi bàn, dưới BXH rút gọn. Lịch thi đấu và Kết quả: tiêu đề Vua phá lưới ở cột phải.'
            ],
            rule: [
              'Lấy 5 người đầu từ topscorers của giải. Ảnh lấy theo player_id; không có ID thì ẩn ảnh.',
              'Rỗng: “Đang cập nhật danh sách ghi bàn.” và ẩn Xem tất cả.',
              'Xem tất cả mở /giai-dau/{slug}/bang-xep-hang#lg-full-scorers và cuộn tới bảng đầy đủ.'
            ]
          },
          mobile: 'Ngay sau BXH rút gọn trong luồng tin.',
          code: ['league-detail.js renderMiniTopScorers / renderFixturesSidebarScorers / scrollToLeagueHash']
        },
        {
          key: 'fixtures', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau', name: 'Tab Lịch thi đấu', id: 'LG-02', status: 'ok',
          what: 'Lịch thi đấu của giải từ Hôm nay về sau, nhóm theo ngày, kèm thanh ngày và bộ lọc.',
          topicSummary: {
            overview: ['Xem toàn bộ trận sắp tới của giải, nhảy nhanh tới ngày và lọc theo ngày, tuần, vòng, đội.'],
            display: [
              'Tiêu đề “Lịch thi đấu bóng đá {Giải} {mùa}” dùng Arial 18px. Dưới là thanh “Ngày thi đấu:” với từng ngày có trận, nút ★ và nút Bộ lọc.',
              'Mỗi ngày: tiêu đề “Hôm nay, 18/11/2026” hoặc “Thứ bảy, 21/11/2026”; trong ngày có khối Đội yêu thích, Trận nổi bật rồi các trận còn lại.',
              'Cuối tab là 20 tin mới nhất của giải; cột phải có quảng cáo và Vua phá lưới.'
            ],
            rule: [
              'Hiện mọi ngày có trận từ Hôm nay, ngày tăng dần, không gập. Hôm nay không có trận thì không có nhóm Hôm nay.',
              'Thanh ngày neo Hôm nay hoặc ngày có trận gần nhất; bấm ngày để cuộn, cuộn thì đổi ngày đang chọn.',
              'Chỉ có đúng một trận và không lọc gì: ẩn thanh ngày và bộ lọc.',
              'Rỗng: “Chưa có lịch thi đấu phù hợp.”'
            ]
          },
          detail: [
            { title: 'Thứ tự trong ngày', items: [
              'Trận có đội yêu thích (khoá vne_fav_teams) vào khối Đội yêu thích; trận nổi bật (featured-teams.js) vào khối Trận nổi bật; còn lại theo giờ.',
              'Hàng trận dùng chung kiểu với Chi tiết đội: giờ hoặc tỷ số, hai đội là liên kết đội, cả hàng mở trang trận.'
            ] },
            { title: 'Đã biết', items: [
              'Tiêu đề tab ghi mùa 2025/2026 trong khi tiêu đề trình duyệt và BXH ghi 2026/2027 (R-23).',
              'Hằng LEAGUE_DAY_LIMIT = 7 còn trong code nhưng không gập ngày; mọi ngày đều hiện.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh/lich-thi-dau?specs=0'), ': ngày đầu là ngày có trận gần nhất từ Hôm nay; bấm một ngày trên thanh để cuộn tới.']
            ] }
          ],
          risks: ['R-23'],
          code: ['league-detail.js leagueDayData / renderLeagueDayMenu / renderLeagueDayMatches', 'league-detail.js selectLeagueDay / leagueFocusDay', 'league-detail.js lgMatchRowEl']
        },
        block(SH.dayStrip('giai', false), { key: 'fx-days', tab: 'lich-thi-dau', sel: '#fixtures-controls', id: 'LG-02', status: 'ok' }),
        {
          key: 'fx-star', tab: 'lich-thi-dau', sel: '#fixtures-favorites-star, #results-favorites-star', name: 'Nút ★ đội yêu thích', id: 'LG-06', status: 'ok',
          what: 'Nút sao cạnh Bộ lọc: lọc nhanh các đội yêu thích có trong giải.',
          shared: 'Cùng hành vi ở tab Lịch thi đấu (#fixtures-favorites-star) và Kết quả (#results-favorites-star) trang Giải.',
          topicSummary: {
            overview: ['Một chạm để chỉ xem trận của các đội mình theo dõi trong giải này.'],
            display: [
              'Nút vuông 44px icon sao. Đang lọc đúng nhóm yêu thích thì nút ở trạng thái bật (aria-pressed="true").',
              'Nhãn: “Chỉ hiện trận của đội yêu thích” khi giải có đội yêu thích, nếu không “Chọn đội bóng trong giải”.'
            ],
            rule: [
              'Chưa theo dõi đội nào trong giải: mở Bộ lọc ở tab Đội để chọn và theo dõi; bấm lại khi hộp đang mở thì đóng.',
              'Đã có: bật lọc đúng danh sách đội yêu thích của giải (dải chip đội hiện ra); bấm lại để bỏ lọc. Danh sách ngày tính lại và neo ngày.',
              'Đội yêu thích đọc từ localStorage vne_fav_teams, so theo tên đội trong giải.'
            ]
          },
          code: ['league-detail.js openLeagueFavorites / lgFavoritesActive / lgSyncViewToggle / lgFavoriteTeamNames']
        },
        {
          key: 'view', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .lg-view-wrap', name: 'Bộ lọc của giải', id: 'LG-06', status: 'ok',
          what: 'Nút Bộ lọc ở tab Lịch thi đấu và Kết quả: lọc theo Ngày, Tuần, Vòng hoặc Đội trong giải.',
          topicSummary: {
            overview: [
              'Thu hẹp danh sách trận của giải theo thời gian, vòng đấu hoặc đội.',
              'Nút ★ cạnh Bộ lọc lọc nhanh các đội yêu thích có trong giải.'
            ],
            display: [
              'Hộp “Bộ lọc” có tiêu đề, nút ×, bốn tab Ngày · Tuần · Vòng · Đội (Đội · N khi đã chọn), nội dung và hàng Đặt lại. Tab Đội có thêm nút Áp dụng.',
              'Nút Bộ lọc và nút ★ có trạng thái đang bật khi đang lọc. Đội đang lọc hiện thành dải chip dưới thanh ngày.',
              'Trên 768px: popover dưới nút. Từ 768px trở xuống: sheet dạng modal, khoá cuộn trang.'
            ],
            rule: [
              'Ngày, Tuần, Vòng: chọn là áp ngay và đóng hộp. Đội: chọn nhiều rồi bấm Áp dụng.',
              '★: chưa theo dõi đội nào trong giải thì mở tab Đội; đã có thì bật/tắt lọc đúng nhóm đội yêu thích của giải.',
              'Đặt lại chỉ bật khi đang khác mặc định; bỏ chọn đội và về danh sách mặc định.'
            ]
          },
          detail: [
            { title: 'Từng tab', items: [
              'Ngày: lưới tháng, ngày có trận được đánh dấu; chọn một ngày để chỉ xem ngày đó.',
              'Tuần: Lịch từ Tuần này tới tuần có trận cuối; Kết quả từ tuần gần nhất lùi dần. Nhãn Tuần này, Tuần sau, Tuần kế tiếp, “N tuần nữa”, Tuần trước, “N tuần trước”; kèm số trận hoặc Không có trận.',
              'Vòng: các vòng có trận (Lịch: vòng chưa kết thúc), nhãn Đang diễn ra, Sắp tới, Đã kết thúc. Không có vòng: “Giải này chưa có thông tin vòng đấu.”',
              'Đội: ô Tìm đội bóng, nhóm Đội yêu thích (Chọn tất cả / Bỏ chọn) và Tất cả đội; sao cạnh đội để theo dõi (khách cần đăng nhập). Chưa theo dõi: “Bạn chưa theo dõi đội nào trong giải này. Bấm ngôi sao cạnh đội để lưu.”'
            ] },
            { title: 'Đóng', items: [
              'Đóng bằng ×, Esc, bấm ngoài hộp hoặc khi đổi qua mốc 768px. Chọn đội chưa Áp dụng thì không lưu.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh/lich-thi-dau?specs=0'), ', mở Bộ lọc, tab Đội, chọn Arsenal rồi Áp dụng: chỉ còn trận của Arsenal, dải chip hiện Arsenal.'],
              'Mở lại Bộ lọc, bấm Đặt lại: về danh sách đầy đủ.'
            ] }
          ],
          mobile: 'Sheet “Bộ lọc” toàn chiều rộng, có tiêu đề và nút ×.',
          code: ['league-detail.js openFixturesView / renderFixturesView / lgViewListBody / lgViewGridBody', 'league-detail.js applyFixturesView / applyViewTeams / resetFixturesView / openLeagueFavorites']
        },
        {
          key: 'fx-banner', tab: 'lich-thi-dau', sel: '#fixtures-active-teams-banner, #results-active-teams-banner', name: 'Dải đội đang lọc', id: 'LG-06', status: 'ok',
          what: 'Dải chip dưới thanh ngày, hiện các đội đang lọc kèm nút Xóa lọc.',
          shared: 'Cùng khối ở tab Lịch thi đấu (#fixtures-active-teams-banner) và Kết quả (#results-active-teams-banner) trang Giải.',
          topicSummary: {
            overview: ['Cho biết danh sách đang lọc theo đội nào và gỡ nhanh từng đội.'],
            display: [
              '“Đang xem N đội:”, mỗi đội là chip viền có logo, tên và dấu ×; cuối dải nút Xóa lọc.',
              'Chỉ hiện khi có ít nhất một đội được chọn; mặc định ẩn.'
            ],
            rule: [
              'Bấm chip: bỏ đội đó khỏi lọc. Xóa lọc: bỏ mọi đội. Danh sách và thanh ngày dựng lại, neo ngày lại.',
              'Đội đến từ tab Đội của Bộ lọc (Áp dụng) hoặc nút ★.'
            ]
          },
          code: ['league-detail.js updateActiveTeamsBanner / removeSelectedTeam / clearAllSelectedTeams', 'league-detail.html #tpl-lg-banner / #tpl-lg-team-tag']
        },
        block(SH.dayList('giai', false), { key: 'fx-list', tab: 'lich-thi-dau', sel: '#fixtures-matches-container', id: 'LG-02', status: 'ok' }),
        {
          key: 'fx-highlight', tab: 'lich-thi-dau', sel: '#fixtures-matches-container .lg-fixture-highlight', name: 'Khối Đội yêu thích / Trận nổi bật', id: 'CH-05', status: 'ok',
          what: 'Khối có tiêu đề riêng trong một ngày, gom trận của đội yêu thích hoặc trận nổi bật.',
          shared: 'Cùng luật chọn với khối Đội yêu thích và Trận nổi bật ở trang Lịch (CH-05), nhưng nằm trong từng ngày của tab Lịch thi đấu và Kết quả trang Giải.',
          topicSummary: {
            overview: ['Đưa trận người đọc quan tâm lên đầu mỗi ngày.'],
            display: [
              'Thứ tự trong ngày: Đội yêu thích (icon sao) → Trận nổi bật (icon lấp lánh) → các trận còn lại.',
              'Mỗi khối có thanh tiêu đề và danh sách hàng trận; khối không có trận thì không hiện.'
            ],
            rule: [
              'Đội yêu thích: trận có đội trong vne_fav_teams (ID chuẩn hoá qua teamIdAliases). Ưu tiên cao hơn Trận nổi bật.',
              'Trận nổi bật: featured-teams.js, một đội trong danh sách là đủ, loại Al-Nassr, Inter Miami.',
              'Mỗi trận chỉ nằm ở một khối.'
            ]
          },
          code: ['league-detail.js renderLeagueDayMatches (matchPriority)', 'featured-teams.js isFeaturedMatch']
        },
        block(SH.matchRow('giai'), { key: 'fx-row', tab: 'lich-thi-dau', sel: '#fixtures-matches-container .lg-schedule-match', id: 'CH-02', status: 'ok' }),
        block(SH.tabNews('giai', false), { key: 'fx-news', tab: 'lich-thi-dau', sel: '#fixtures-results-news-section', id: 'LG-02', status: 'ok' }),
        block(SH.scorersBox('Vua phá lưới'), { key: 'fx-scorers', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .vne-sidebar-scorers-card', id: 'LG-05', status: 'ok' }),
        block(SH.ad(), { key: 'fx-ad', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .vne-news-ad', id: 'LG-05', status: 'ok' }),
        {
          key: 'results', tab: 'ket-qua', sel: '#tab-pane-ket-qua', name: 'Tab Kết quả', id: 'LG-02', status: 'ok',
          what: 'Kết quả của giải từ Hôm nay về trước, ngày mới nhất trước, cùng thanh ngày và bộ lọc như tab Lịch.',
          topicSummary: {
            overview: ['Xem lại kết quả các vòng đã đá của giải.'],
            display: [
              'Cấu trúc giống tab Lịch thi đấu: tiêu đề, thanh ngày, nút ★ và Bộ lọc, danh sách theo ngày, tin của giải, cột Vua phá lưới.',
              'Tiêu đề ngày: “Hôm nay” hoặc “Chủ nhật, 8/11/2026”. Ngày mới nhất ở đầu.'
            ],
            rule: [
              'Chỉ có trận đã kết thúc (FT, AET, PEN, AWD, WO) và trận đang đá Hôm nay. Mọi ngày có kết quả đều hiện.',
              'Hôm nay chưa có kết quả: “Hôm nay chưa có kết quả trận đấu.” Không có kết quả nào: “Chưa có kết quả trận đấu.”',
              [a('Thử Kết quả Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh/ket-qua?specs=0'), '.']
            ]
          },
          risks: ['R-23'],
          code: ['league-detail.js leagueDayData(results) / renderPastResults']
        },
        block(SH.dayStrip('giai', true), { key: 'rs-days', tab: 'ket-qua', sel: '#results-controls', id: 'LG-02', status: 'ok' }),
        {
          key: 'rs-filter', tab: 'ket-qua', sel: '#tab-pane-ket-qua .lg-view-wrap', name: 'Bộ lọc (Kết quả)', id: 'LG-06', status: 'ok',
          what: 'Nút Bộ lọc ở tab Kết quả: Ngày, Tuần, Vòng, Đội.',
          shared: 'Dùng chung với Bộ lọc tab Lịch thi đấu (vùng “Bộ lọc của giải”); trạng thái lọc của hai tab độc lập.',
          topicSummary: {
            overview: ['Thu hẹp kết quả theo ngày, tuần, vòng hoặc đội.'],
            display: ['Giống Bộ lọc tab Lịch thi đấu. Tab Tuần liệt kê từ tuần gần nhất lùi về quá khứ; tab Vòng hiện mọi vòng, mới nhất trước, nhãn Đã kết thúc.'],
            rule: ['Lọc ở Kết quả không ảnh hưởng tab Lịch thi đấu và ngược lại. Xem luồng ở vùng Bộ lọc của giải.']
          },
          code: ['league-detail.js toggleResultsView / openFixturesView("results")']
        },
        block(SH.dayList('giai', true), { key: 'rs-list', tab: 'ket-qua', sel: '#hub-matches-container', id: 'LG-02', status: 'ok' }),
        block(SH.matchRow('giai'), { key: 'rs-row', tab: 'ket-qua', sel: '#hub-matches-container .lg-schedule-match', id: 'CH-02', status: 'ok' }),
        block(SH.tabNews('giai', true), { key: 'rs-news', tab: 'ket-qua', sel: '#hub-results-news-section', id: 'LG-02', status: 'ok' }),
        block(SH.scorersBox('Vua phá lưới'), { key: 'rs-scorers', tab: 'ket-qua', sel: '#tab-pane-ket-qua .vne-sidebar-scorers-card', id: 'LG-05', status: 'ok' }),
        block(SH.ad(), { key: 'rs-ad', tab: 'ket-qua', sel: '#tab-pane-ket-qua .vne-news-ad', id: 'LG-05', status: 'ok' }),
        {
          key: 'standings', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'LG-03', status: 'ok',
          what: 'Bảng xếp hạng đầy đủ của giải và bảng cầu thủ ghi bàn hàng đầu.',
          topicSummary: {
            overview: ['Xem thứ hạng, thành tích và phong độ 5 trận của mọi đội, cùng danh sách ghi bàn.'],
            display: [
              'Tiêu đề “Bảng xếp hạng chi tiết - {Giải}”, nhãn “Mùa giải 2026/2027”. Cột #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất.',
              'Dưới bảng: chú giải màu vùng, chú thích T/H/B và viết tắt. Tiếp theo là bảng “Cầu thủ ghi bàn hàng đầu”: #, Cầu thủ, CLB, Quốc tịch, Vị trí, Số trận, Kiến tạo, Bàn thắng.',
              'Mobile cuộn ngang bảng, cột hạng 24px và cột đội cố định khi cuộn.'
            ],
            rule: [
              'Hoà = trận − thắng − thua. HS dương có dấu +. Phong độ lấy 5 ký tự cuối của forme (W/D/L → T/H/B).',
              'Vùng màu chỉ tô khi số đội đúng cấu hình: Ngoại hạng Anh, La Liga, Serie A, Bundesliga, C1, Europa League, Conference League.',
              'Rỗng: “Chưa có dữ liệu bảng xếp hạng.” và “Đang cập nhật danh sách ghi bàn.” Ba người đầu bảng ghi bàn có màu hạng.'
            ]
          },
          detail: [
            { title: 'Vùng màu (LG_STANDINGS_ZONES)', items: [
              'Ngoại hạng Anh 20 đội: 1–4 Dự Champions League, 5 Dự Europa League, 18–20 Xuống hạng.',
              'La Liga, Serie A 20 đội: 1–4 C1, 5–6 Europa League, 18–20 Xuống hạng. Bundesliga 18 đội: 1–4, 5–6, 17–18.',
              'C1, Europa League, Conference League 36 đội: 1–8 Vào thẳng vòng 1/8, 9–24 Vào play-off vòng 1/8, 25–36 Bị loại.'
            ] },
            { title: 'FA Cup', items: [
              'Server ẩn tiêu đề và bảng xếp hạng (#lg-standings-heading, #lg-standings-card), tab đổi tên “Top cầu thủ ghi bàn” trên cả desktop và mobile; chỉ còn bảng cầu thủ ghi bàn.',
              [a('Mở FA Cup', '/giai-dau/fa-cup/bang-xep-hang?specs=0'), ': không có bảng xếp hạng, có bảng ghi bàn.']
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở BXH Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh/bang-xep-hang?specs=0'), ': 20 hàng, chú giải có Dự Champions League, Dự Europa League, Xuống hạng.'],
              [a('Mở neo bảng ghi bàn', '/giai-dau/ngoai-hang-anh/bang-xep-hang?specs=0#lg-full-scorers'), ': trang cuộn tới bảng cầu thủ, đầu bảng nằm dưới banner.']
            ] }
          ],
          code: ['league-detail.js renderFullStandingsPage / LG_STANDINGS_ZONES / lgRenderStandingsLegend', 'league-detail.js renderFullTopScorersPage', 'server.js GET /api/league-detail (calculated)']
        },
        {
          key: 'st-head', tab: 'bang-xep-hang', sel: '#lg-standings-heading', name: 'Tiêu đề BXH', id: 'LG-03', status: 'ok',
          what: 'Thanh tiêu đề trên bảng xếp hạng: tên bảng và mùa giải.',
          topicSummary: {
            overview: ['Cho biết bảng của giải nào, mùa nào.'],
            display: [
              '“Bảng xếp hạng chi tiết - {Giải}” (tên giải màu nhấn) bên trái, “Mùa giải 2026/2027” bên phải.',
              'Mobile: hai phần xuống dòng, cao khoảng 86px.'
            ],
            rule: ['FA Cup: thanh này bị ẩn cùng bảng.']
          },
          code: ['league-detail.html #lg-standings-heading', 'league-detail.js renderLeagueBanner (#standings-league-name)']
        },
        {
          key: 'st-table', tab: 'bang-xep-hang', sel: '#lg-standings-card .vne-table-responsive', name: 'Bảng xếp hạng', id: 'LG-03', status: 'ok',
          what: 'Bảng đầy đủ: #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất.',
          topicSummary: {
            overview: ['Xem thứ hạng và thành tích mọi đội.'],
            display: [
              'Số hạng có vạch màu theo vùng (C1, Europa League, xuống hạng…). Tên CLB có logo và là liên kết trang đội.',
              'HS dương có dấu +, âm và 0 có kiểu riêng. 5 trận gần nhất là chip T/H/B; thiếu dữ liệu hiện chip trống.',
              'Mobile: bảng cuộn ngang, cột hạng 24px và cột CLB cố định khi cuộn.'
            ],
            rule: [
              'Lấy standings từ /api/league-detail; hoà = trận − thắng − thua; phong độ là 5 ký tự cuối của forme (W/D/L → T/H/B).',
              'Rỗng: “Chưa có dữ liệu bảng xếp hạng.”',
              'Vùng màu chỉ tô khi số đội khớp cấu hình LG_STANDINGS_ZONES.'
            ]
          },
          code: ['league-detail.js renderFullStandingsPage / lgStandingsZones', 'league-detail.html #tpl-lg-full-st-row']
        },
        {
          key: 'st-legend', tab: 'bang-xep-hang', sel: '#standings-legend-container, #lg-standings-card .lg-standings-notes', name: 'Chú giải BXH', id: 'LG-03', status: 'ok',
          what: 'Dưới bảng: chú giải màu vùng, ý nghĩa T/H/B và các chữ viết tắt.',
          topicSummary: {
            overview: ['Giải thích màu và viết tắt để đọc bảng đúng.'],
            display: [
              'Dòng màu vùng (chỉ khi giải có cấu hình vùng): mỗi màu một mục; các vùng cùng màu gộp nhãn bằng “ / ”.',
              'Chú thích: chip T Thắng, H Hòa, B Thua; danh sách Tr Trận, T Thắng, H Hòa, B Bại, BT Bàn thắng, BB Bàn bại, HS Hiệu số.'
            ],
            rule: ['Giải không có cấu hình vùng hoặc số đội lệch cấu hình: ẩn dòng màu, vẫn giữ chú thích.']
          },
          code: ['league-detail.js lgRenderStandingsLegend', 'league-detail.html .lg-standings-notes']
        },
        {
          key: 'st-scorers', tab: 'bang-xep-hang', sel: '.vne-full-standings-card.lg-full-scorers', name: 'Bảng cầu thủ ghi bàn', id: 'LG-03', status: 'ok',
          what: 'Bảng “Cầu thủ ghi bàn hàng đầu” đầy đủ dưới BXH.',
          topicSummary: {
            overview: ['Xem toàn bộ danh sách ghi bàn của giải; là đích của nút Xem tất cả ở các box Vua phá lưới.'],
            display: [
              'Cột #, Cầu thủ (ảnh), CLB (logo, liên kết đội), Quốc tịch, Vị trí, Số trận, Kiến tạo, Bàn thắng. Ba hạng đầu có màu hạng.',
              'Neo #lg-full-scorers; mở bằng liên kết sẽ cuộn để đầu khối nằm ngay dưới banner.'
            ],
            rule: [
              'Toàn bộ topscorers của giải (thường 20). Quốc tịch đổi sang tiếng Việt khi nhận ra (Anh, Scotland, Xứ Wales…); vị trí đổi sang Thủ môn, Hậu vệ, Tiền vệ, Tiền đạo.',
              'Rỗng: “Đang cập nhật danh sách ghi bàn.”'
            ]
          },
          code: ['league-detail.js renderFullTopScorersPage / scrollToLeagueHash']
        },
        block(SH.ad(), { key: 'st-ad', tab: 'bang-xep-hang', sel: '.lg-standings-sidebar', id: 'LG-03', status: 'ok' })
      ]
    },
    {
      key: 'doi', name: 'Chi tiết đội', id: 'TM-04',
      match: /^\/doi-bong\//,
      what: 'Trang của một đội: Tổng quan (tin, Lịch thi đấu, BXH rút gọn), Lịch thi đấu, Kết quả, Bảng xếp hạng, Đội hình.',
      rules: ['URL /doi-bong/{slug}-{id}[/tab]; server đọc id ở cuối slug.', 'Bấm tab cuộn về đầu trang và đưa bộ lọc của tab về mặc định.'],
      regions: [
        block(SH.topAd(), { key: 'top-ad', sel: '.ltd-top-ad', id: 'CH-10', status: 'ok' }),
        block(SH.detailHeader(), { key: 'header', sel: '.ltd-site-header', id: 'CH-10', status: 'ok' }),
        block(SH.detailSearch(), { key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', id: 'CH-11', status: 'ok' }),
        {
          key: 'banner', sel: '.vne-league-banner', name: 'Banner đội', id: 'TM-04', status: 'ok',
          what: 'Thanh màu đầu trang đội: logo, tên đội, hàng tab và nút Theo dõi.',
          topicSummary: {
            overview: [
              'Cho biết đang xem đội nào và chuyển giữa các mục của đội.',
              'Là điểm vào của Thanh tab và nút Theo dõi.'
            ],
            display: [
              'Trái: logo và tên đội (liên kết về Tổng quan). Hàng tab ở giữa; nút Theo dõi ở phải trên desktop.',
              'Banner dính ở mép trên khi cuộn trên desktop và mobile.',
              'Từ 768px trở xuống: nút Theo dõi chuyển lên cạnh tên đội, tab xuống hàng dưới.'
            ],
            rule: [
              ['Dữ liệu từ ', a('/api/team-detail?slug=barcelona-529', '/api/team-detail?slug=barcelona-529'), '; server đọc ID ở cuối slug.'],
              'Trong lúc tải hiện skeleton. Lỗi lần đầu hiện thông báo kèm nút Thử lại. Tự tải lại mỗi 2 giờ khi tab trình duyệt đang hiện.',
              'Logo lỗi thay bằng logo mặc định.'
            ]
          },
          detail: [
            { title: 'URL và tiêu đề trình duyệt', items: [
              'URL: /doi-bong/{slug}-{id} (Tổng quan), /lich-thi-dau, /ket-qua, /bang-xep-hang, /doi-hinh. Dự phòng ?slug=, ?team_id=, ?tab=.',
              'Tiêu đề: “{Đội} - Tổng quan & Tin tức - VnExpress Thể Thao”, “Lịch thi đấu {Đội} 2025/2026 - VnExpress”, “Kết quả bóng đá …”, “Bảng xếp hạng …”, “Đội hình & Cầu thủ …”. Mùa 2025/2026 lệch với trang giải (R-23).'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Barcelona', '/doi-bong/barcelona-529?specs=0'), ': banner hiện logo, tên Barcelona, tab Tổng quan đang chọn.']
            ] }
          ],
          mobile: 'Tab Tổng quan là icon nhà; “Bảng xếp hạng” rút thành BXH; nút Theo dõi lên hàng tên đội.',
          risks: ['R-23'],
          code: ['team-detail.html .vne-league-banner', 'team-detail.js parseUrlRoute / loadLeagueDetailData / renderLeagueBanner', 'server.js GET /api/team-detail / resolveTeam']
        },
        {
          key: 'follow', sel: '#tm-favorite-team', name: 'Nút Theo dõi đội', id: 'FAV-01', status: 'ok',
          what: 'Nút Theo dõi ở banner, lưu đội vào đội yêu thích.',
          topicSummary: {
            overview: ['Lưu đội để đội lên khối Đội yêu thích ở trang Lịch, cột lọc trái và hộp Bộ lọc.'],
            display: [
              'Nút viền trắng trên nền banner, icon sao rỗng hoặc đặc. Nhãn Theo dõi hoặc Bỏ theo dõi, aria-pressed theo trạng thái.',
              'Bị khoá cho tới khi có ID đội. Desktop nằm sau hàng tab; từ 768px trở xuống nằm trước hàng tab.'
            ],
            rule: [
              'Khách bấm Theo dõi: mở hộp đăng nhập (giữa màn hình trên desktop, bottom sheet trên mobile); đăng nhập xong tự theo dõi đội đang xem.',
              'Đã đăng nhập: thông báo “Đã thêm {đội} vào đội yêu thích” hoặc “Đã bỏ {đội} khỏi đội yêu thích”.',
              'Lưu localStorage vne_fav_teams, cùng khoá với trang Lịch. Tab khác đổi khoá này thì nút tự cập nhật.'
            ]
          },
          risks: ['R-10'],
          code: ['team-detail.js syncTeamPageFavorite / toggleTeamPageFavorite / positionTeamPageFavorite', 'auth.js requireLogin']
        },
        {
          key: 'tabs', sel: '.tm-bar-tabs', name: 'Thanh tab', id: 'TM-04', status: 'ok',
          what: 'Hàng tab Tổng quan · Lịch thi đấu · Kết quả · Bảng xếp hạng · Đội hình trong banner đội.',
          topicSummary: {
            overview: ['Chuyển giữa năm mục của đội mà không tải lại trang.'],
            display: [
              'Tổng quan là icon nhà (rỗng/đặc theo trạng thái), bốn tab chữ còn lại. Tab đang chọn có gạch dưới và aria-current="page".',
              'Từ 768px trở xuống, “Bảng xếp hạng” rút thành BXH.'
            ],
            rule: [
              'Bấm tab: cuộn về đầu trang, đưa bộ lọc của tab về mặc định, đổi URL bằng pushState và đổi tiêu đề trình duyệt.',
              'Đội hình: về chip Tất cả và chế độ Danh sách. Quay lại / Tiến tới đọc lại tab từ URL, không đặt lại bộ lọc.'
            ]
          },
          code: ['team-detail.js switchLeagueTab / resetTabToDefault / updatePageTitle']
        },
        {
          key: 'strip', sel: '.vne-top-schedule-widget', name: 'Dải trận (đang ẩn)', id: 'TM-04', status: 'hidden',
          what: 'Dải thẻ trận đầu trang đội. Có dữ liệu nhưng bị ẩn.',
          topicSummary: {
            overview: ['Vùng đang ẩn có chủ đích; Tổng quan dùng box Lịch thi đấu / Kết quả ở cột phải thay thế.'],
            display: ['Section có thuộc tính hidden và CSS display: none !important trên body.page--doi-bong.'],
            rule: [
              'Server vẫn trả topMatches: 4 trận KT gần nhất (theo thời gian tăng dần) + 8 trận sắp tới.',
              'Muốn bật lại phải bỏ cả hidden trong team-detail.html và rule ẩn trong team-detail.css. Khi thiếu số pen, code dùng mặc định 4 và 2.'
            ]
          },
          code: ['team-detail.html section.vne-top-schedule-widget[hidden]', 'css/pages/team-detail.css .vne-top-schedule-widget', 'team-detail.js renderTopMatchWidget']
        },
        {
          key: 'hero', tab: 'tong-quan', sel: '#league-hero-article-container', name: 'Tin lớn', id: 'TM-04', status: 'ok',
          what: 'Tin đầu tiên của trang tin 1, hiện cỡ lớn ở đầu cột tin Tổng quan.',
          topicSummary: {
            overview: ['Nhấn mạnh tin mới nhất liên quan tới đội.'],
            display: ['Ảnh lớn, tiêu đề, sapo, thời gian. Chỉ có ở trang tin 1.'],
            rule: ['Là phần tử đầu của danh sách tin đội (xem Danh sách tin), nên có thể là tin không nhắc tên đội khi đội ít tin (R-18).']
          },
          risks: ['R-18'],
          code: ['team-detail.js tmNewsHeroEl / renderNewsSection']
        },
        {
          key: 'news', tab: 'tong-quan', sel: '#league-news-list-container', name: 'Danh sách tin', id: 'TM-04', status: 'bug',
          what: 'Danh sách tin ở Tổng quan đội: tin nhắc tên đội trước, sau đó tin giải chính, rồi mọi tin thể thao còn lại.',
          topicSummary: {
            overview: ['Tin để người đọc theo dõi đội; hiện luôn có đủ tin nhờ lấp bằng tin thể thao chung.'],
            display: [
              '30 tin mỗi trang: trang 1 gồm tin lớn và 29 tin. Phân trang dạng icon trước/sau và số trang.',
              'Từ 768px trở xuống: box Lịch thi đấu/Kết quả và BXH rút gọn chèn sau tin thứ 3 (tính cả tin lớn).'
            ],
            rule: [
              'Nguồn RSS Thể thao (tối đa 40 tin). Thứ tự: tin chứa tên đội (nhãn chuyên mục đổi thành tên đội) → tin chứa tên giải chính → tin còn lại.',
              'Vì nhóm cuối không lọc, danh sách lẫn tin quần vợt, cờ vua… (R-18).'
            ]
          },
          detail: [
            { title: 'Đã kiểm trên localhost 18/11/2026', items: [
              [a('Barcelona', '/doi-bong/barcelona-529?specs=0'), ' trang 1 có 29 tin dưới tin lớn, trong đó có tin cờ vua (Carlsen, Quang Liêm) và quần vợt (Alcaraz).'],
              'Đề xuất: chỉ giữ tin nhắc tên đội hoặc giải, hiện thông báo rỗng khi không có tin.'
            ] }
          ],
          mobile: 'Box Lịch thi đấu và BXH chèn sau tin thứ 3.',
          risks: ['R-18'],
          code: ['server.js /api/team-detail teamNews', 'team-detail.js renderNewsSection / positionOverviewSchedule']
        },
        block(SH.newsPager('doi'), { key: 'news-pager', tab: 'tong-quan', sel: '#tab-pane-tong-quan #league-news-pagination', id: 'TM-04', status: 'ok' }),
        block(SH.ad(), { key: 'ad-overview', tab: 'tong-quan', sel: '.vne-league-sidebar-column > .vne-news-ad', id: 'TM-04', status: 'ok' }),
        {
          key: 'side-schedule', tab: 'tong-quan', sel: '#tm-sidebar-schedule', name: 'Lịch thi đấu (box)', id: 'TM-01', status: 'ok',
          what: 'Box 3 trận ở cột phải Tổng quan: trận sắp tới, hoặc kết quả gần nhất khi đội đã đá hôm nay hay hết lịch.',
          topicSummary: {
            overview: ['Cho biết nhanh trận tới hoặc kết quả mới nhất của đội và dẫn sang tab tương ứng.'],
            display: [
              'Tiêu đề “Lịch thi đấu” hoặc “Kết quả”. Ba hàng trận gọn: hai đội, giờ và ngày d/m (bỏ năm). Nút Xem thêm ở cuối.',
              'Desktop: cột phải ngay dưới quảng cáo 300×600, trên BXH rút gọn. Mobile: chèn sau tin thứ 3.'
            ],
            rule: [
              'Lịch: 3 trận chưa đá (NS, TBD) sớm nhất. Đổi sang Kết quả (3 trận KT mới nhất) khi không còn trận sắp tới hoặc đội đã có trận kết thúc hôm nay.',
              'Xem thêm mở /doi-bong/{slug}/lich-thi-dau hoặc /ket-qua theo tiêu đề. Chỉ tên đội là liên kết đội; phần còn lại mở trang trận.',
              'Không có trận phù hợp: ẩn box.'
            ]
          },
          code: ['team-detail.js renderSidebarSchedule / positionOverviewSchedule / tmScheduleRowEl(linkNameOnly)']
        },
        {
          key: 'side-standings', tab: 'tong-quan', sel: '#tm-sidebar-standings', name: 'BXH rút gọn', id: 'TM-01', status: 'bug',
          what: 'Box 5 hàng BXH của giải chính ở cột phải Tổng quan, đội đang xem tô nổi.',
          topicSummary: {
            overview: ['Cho biết vị trí của đội trong giải chính.'],
            display: [
              'Cột #, Đội (logo, tên là liên kết), Trận, Điểm. Hàng đội đang xem có nền nổi. Nút Xem thêm tới tab Bảng xếp hạng.',
              'Desktop: dưới box Lịch thi đấu. Mobile: ngay sau box Lịch thi đấu trong luồng tin.'
            ],
            rule: [
              'Lấy 5 đội đầu cùng bảng với đội đang xem. Đội hạng 6 trở xuống thay hàng thứ 5 bằng chính đội đó.',
              'Không tìm thấy đội trong bảng: ẩn box.',
              'Lỗi đã biết: nguồn trống thì server dùng BXH mẫu Champions League; đội không có trong bảng bị ghi đè vào hàng hạng 1 (R-19).'
            ]
          },
          risks: ['R-19'],
          code: ['team-detail.js renderSidebarStandings', 'server.js SHOWCASE_UCL_STANDINGS / isCurrentTeam']
        },
        {
          key: 'fixtures', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau', name: 'Tab Lịch thi đấu', id: 'TM-05', status: 'sim',
          what: 'Lịch của đội ở mọi giải từ Hôm nay về sau, nhóm theo ngày, kèm thanh ngày và bộ lọc.',
          topicSummary: {
            overview: ['Xem mọi trận sắp tới của đội, nhảy tới ngày và lọc theo ngày, tuần, vòng.'],
            display: [
              'Tiêu đề “Lịch thi đấu bóng đá {Đội}”. Thanh ngày có trận (dính khi cuộn) và nút Bộ lọc.',
              'Mỗi ngày: tiêu đề “Hôm nay, …” hoặc “Chủ nhật, 22/11/2026”, các hàng trận theo giờ. Cuối tab là tin mới nhất.',
              'Hàng trận dùng chung kiểu với Chi tiết giải.'
            ],
            rule: [
              'Gom trận của đội ở 28 giải theo ID hoặc slug tên đội. Hiện mọi ngày từ Hôm nay, không gập, không có trận giả.',
              'Không có trận sắp tới: ẩn bộ lọc, hiện “Chưa có lịch thi đấu sắp tới của {đội}.” và nút “Xem kết quả đã diễn ra”.',
              'Chỉ có một trận và không lọc: ẩn thanh ngày. Rỗng sau khi lọc: “Chưa có lịch thi đấu phù hợp.”'
            ]
          },
          detail: [
            { title: 'Đã biết', items: [
              'Tiêu đề ngày còn số 0 đầu, ví dụ “Thứ năm, 03/12/2026” (R-21); trang giải đã bỏ số 0.',
              'Dữ liệu mở rộng theo cache fixture của từng giải trên server; giải chưa nạp cache có thể thiếu trận.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Lịch Barcelona', '/doi-bong/barcelona-529/lich-thi-dau?specs=0'), ': ngày đầu là ngày có trận gần nhất từ Hôm nay; có trận ở nhiều giải (La Liga, C1…).']
            ] }
          ],
          risks: ['R-21'],
          code: ['team-detail.js switchFixturesViewMode / tmFixtureGroups / teamFixtureDayData / renderTeamMatchesByDate', 'server.js /api/team-detail (teamFixturesMap)']
        },
        block(SH.dayStrip('doi', false), { key: 'fx-days', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .tm-fixture-controls', id: 'TM-05', status: 'ok' }),
        {
          key: 'filter', tab: 'lich-thi-dau', sel: '#tm-fixture-filter-toggle', name: 'Bộ lọc của đội', id: 'CH-09', status: 'ok',
          what: 'Nút Bộ lọc ở tab Lịch thi đấu và Kết quả của đội: lọc theo Ngày, Tuần hoặc Vòng.',
          topicSummary: {
            overview: ['Thu hẹp danh sách trận của đội theo thời gian hoặc vòng đấu.'],
            display: [
              'Hộp có tiêu đề, nút ×, tab Ngày · Tuần · Vòng, nội dung và nút Đặt lại.',
              'Trên 768px: popover dưới nút. Từ 768px trở xuống: bottom sheet.'
            ],
            rule: [
              'Chọn giá trị là áp ngay và đóng hộp.',
              'Tuần: Tuần này, Tuần sau, Tuần kế tiếp, “N tuần nữa” hoặc tuần trước, kèm số trận; có “Chọn tuần khác trong lịch”. Vòng: nhãn trạng thái; không có vòng thì “Chưa có thông tin vòng đấu.”',
              'Đặt lại chỉ bật khi đang khác mặc định (chế độ ngày, đứng ở ngày đầu dải).'
            ]
          },
          code: ['team-detail.js toggleTeamFixtureFilter / setTeamFixtureFilterMode / applyTeamFixtureFilter / resetTeamFixtureFilter']
        },
        block(SH.dayList('doi', false), { key: 'fx-list', tab: 'lich-thi-dau', sel: '#fixtures-matches-container', id: 'TM-05', status: 'sim', risks: ['R-21'] }),
        block(SH.matchRow('doi'), { key: 'fx-row', tab: 'lich-thi-dau', sel: '#fixtures-matches-container .tm-schedule-match', id: 'CH-02', status: 'ok' }),
        {
          key: 'fx-empty', tab: 'lich-thi-dau', sel: '#fixtures-matches-container .tm-no-fixtures', name: 'Không còn lịch sắp tới', id: 'TM-05', status: 'ok',
          what: 'Trạng thái của tab Lịch thi đấu khi đội không còn trận nào từ Hôm nay.',
          topicSummary: {
            overview: ['Không để tab trống; dẫn người đọc sang kết quả đã đá.'],
            display: [
              'Thông báo “Chưa có lịch thi đấu sắp tới của {đội}.” và nút viền “Xem kết quả đã diễn ra ›”.',
              'Thanh ngày và nút Bộ lọc bị ẩn.'
            ],
            rule: [
              'Hiện khi không có trận nào (không lọc) từ Hôm nay trở đi.',
              'Nút chuyển sang tab Kết quả của đội (/doi-bong/{slug}/ket-qua) tại chỗ.',
              'Chỉ thấy với đội đã hết lịch, ví dụ đội tuyển sau đợt tập trung; Barcelona hiện không có trạng thái này.'
            ]
          },
          code: ['team-detail.js switchFixturesViewMode (hasSchedule)', 'team-detail.html #tpl-tm-no-fixtures']
        },
        block(SH.tabNews('doi', false), { key: 'fx-news', tab: 'lich-thi-dau', sel: '#fixtures-results-news-section', id: 'TM-05', status: 'bug' }),
        block(SH.ad(), { key: 'fx-ad', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .vne-news-ad', id: 'TM-05', status: 'ok' }),
        block(SH.tmStand(), { key: 'fx-standings', tab: 'lich-thi-dau', sel: '#tm-fixtures-standings', id: 'TM-01', status: 'bug' }),
        {
          key: 'results', tab: 'ket-qua', sel: '#tab-pane-ket-qua', name: 'Tab Kết quả', id: 'TM-02', status: 'sim',
          what: 'Kết quả của đội: trận đã kết thúc và trận đang đá Hôm nay, ngày mới nhất trước.',
          topicSummary: {
            overview: ['Xem lại các trận đã đá của đội ở mọi giải.'],
            display: [
              'Tiêu đề “Kết quả bóng đá {Đội}”, thanh ngày, nút Bộ lọc, danh sách theo ngày, tin cuối tab.',
              'Ngày Hôm nay có tiêu đề “Hôm nay”.'
            ],
            rule: [
              'Lấy trận FT, AET, PEN, AWD, WO và trận đang đá Hôm nay. Mọi ngày có kết quả đều hiện.',
              'Rỗng: “Chưa có kết quả trận đấu.”',
              'Nguồn API chỉ trả khoảng gần đây; cần DEV lưu trận đã đá vào kho để có đủ lịch sử (TM-02).'
            ]
          },
          code: ['team-detail.js renderPastResults / switchResultsViewMode / tmFixtureGroups(results)']
        },
        block(SH.dayStrip('doi', true), { key: 'rs-days', tab: 'ket-qua', sel: '#tab-pane-ket-qua .tm-fixture-controls', id: 'TM-02', status: 'ok' }),
        {
          key: 'rs-filter', tab: 'ket-qua', sel: '#tm-results-filter-toggle', name: 'Bộ lọc (Kết quả)', id: 'CH-09', status: 'ok',
          what: 'Nút Bộ lọc ở tab Kết quả của đội: Ngày, Tuần, Vòng.',
          shared: 'Dùng chung với Bộ lọc tab Lịch thi đấu trang Đội (vùng “Bộ lọc của đội”); hai tab giữ trạng thái lọc riêng.',
          topicSummary: {
            overview: ['Thu hẹp kết quả theo ngày, tuần hoặc vòng.'],
            display: ['Hộp “Bộ lọc kết quả”. Lưới ngày chỉ bật ngày có kết quả; Tuần liệt kê từ tuần gần nhất lùi về quá khứ.'],
            rule: ['Xem luồng ở vùng Bộ lọc của đội. Bấm tab khác rồi quay lại: bộ lọc về mặc định.']
          },
          code: ['team-detail.js toggleTeamFixtureFilter / setTeamFixtureFilterMode("results")']
        },
        block(SH.dayList('doi', true), { key: 'rs-list', tab: 'ket-qua', sel: '#hub-matches-container', id: 'TM-02', status: 'sim' }),
        block(SH.matchRow('doi'), { key: 'rs-row', tab: 'ket-qua', sel: '#hub-matches-container .tm-schedule-match', id: 'CH-02', status: 'ok' }),
        block(SH.tabNews('doi', true), { key: 'rs-news', tab: 'ket-qua', sel: '#hub-results-news-section', id: 'TM-02', status: 'bug' }),
        block(SH.ad(), { key: 'rs-ad', tab: 'ket-qua', sel: '#tab-pane-ket-qua .vne-news-ad', id: 'TM-02', status: 'ok' }),
        block(SH.tmSched(), { key: 'rs-schedule', tab: 'ket-qua', sel: '#tm-results-schedule', id: 'TM-01', status: 'ok' }),
        block(SH.tmStand(), { key: 'rs-standings', tab: 'ket-qua', sel: '#tm-results-standings', id: 'TM-01', status: 'bug' }),
        {
          key: 'standings', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'TM-05', status: 'bug',
          what: 'BXH đầy đủ của giải chính, đội đang xem tô nổi; giải chia bảng đưa bảng của đội lên đầu.',
          topicSummary: {
            overview: ['Xem vị trí của đội và toàn bộ bảng của giải chính.'],
            display: [
              'Desktop: #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất. Từ 768px trở xuống cột Điểm đứng sau B; bảng cuộn ngang, cột hạng 24px và CLB cố định.',
              'Giải chia bảng: tiêu đề “Bảng X · {giải}”, bảng của đội lên đầu, các bảng khác dưới “Các bảng khác”, lặp tiêu đề cột ở mỗi bảng; chú thích đặt sau bảng đầu và cuối danh sách.'
            ],
            rule: [
              'Vạch màu: bảng thường hạng 1–4, 5–6 và 3 hạng cuối; giải chia bảng chỉ tô nhất bảng và cuối bảng (bảng từ 3 đội).',
              'Hoà = trận − thắng − thua. Phong độ: 5 ký tự cuối của forme.',
              'Lỗi đã biết: nguồn thiếu forme thì server điền “WWDWW”; nguồn trống dùng BXH mẫu Champions League (R-19).'
            ]
          },
          detail: [
            { title: 'Chú thích', items: [
              'Bảng thường: “Vòng bảng Champions League / Top đầu”, “Dự Europa League / Play-off”, “Nhóm cuối bảng / Xuống hạng”.',
              'Giải chia bảng: “Nhất bảng / Đi tiếp hoặc thăng hạng” và “Cuối bảng / Xuống hạng hoặc play-off”.',
              'Vạch màu trang đội tính theo thứ hạng cố định, không theo cấu hình từng giải như trang giải.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở BXH Barcelona', '/doi-bong/barcelona-529/bang-xep-hang?specs=0'), ': 20 hàng La Liga, hàng Barca tô nổi.']
            ] }
          ],
          mobile: 'Bảng cuộn ngang, cột hạng và CLB đứng yên; cột Điểm sau cột B.',
          risks: ['R-19', 'R-23'],
          code: ['team-detail.js renderFullStandingsPage / tmGroupLabel / tmSyncStandingsLegend']
        },
        {
          key: 'st-head', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang .vne-subpage-header-bar', name: 'Tiêu đề BXH', id: 'TM-05', status: 'ok',
          what: 'Thanh tiêu đề trên bảng: giải chính của đội và mùa giải.',
          topicSummary: {
            overview: ['Cho biết bảng đang xem là của giải nào.'],
            display: [
              '“Bảng xếp hạng chi tiết - {Giải} ({Đội})” (phần tên màu đỏ), bên phải “Mùa giải 2026/2027”.',
              'Mobile: xuống dòng, cao khoảng 86px.'
            ],
            rule: ['Giải chính do server chọn (primaryLeague) khi dựng /api/team-detail.']
          },
          code: ['team-detail.js renderLeagueBanner (#standings-league-name)', 'server.js resolveTeam (primaryLeague)']
        },
        {
          key: 'st-table', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang .vne-table-responsive', name: 'Bảng xếp hạng đội', id: 'TM-05', status: 'bug',
          what: 'Bảng đầy đủ của giải chính, đội đang xem tô nổi.',
          topicSummary: {
            overview: ['Xem toàn bộ bảng và so sánh đội với các đối thủ.'],
            display: [
              'Desktop: #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất. Mobile: cột Điểm chuyển ra sau B.',
              'Mobile: bảng cuộn ngang (hàng rộng khoảng 580px trong khung 329px), cột hạng 24px và CLB cố định.',
              'Vạch màu theo thứ hạng cố định: hạng 1–4, 5–6, 3 hạng cuối.'
            ],
            rule: [
              'Đổi qua lại mốc 768px: bảng dựng lại để đổi vị trí cột Điểm.',
              'Rỗng: “Chưa có dữ liệu bảng xếp hạng.” Nguồn trống dùng bảng mẫu C1; thiếu phong độ điền “WWDWW” (R-19).'
            ]
          },
          risks: ['R-19'],
          code: ['team-detail.js renderFullStandingsPage']
        },
        {
          key: 'st-current', tab: 'bang-xep-hang', sel: '#full-standings-tbody .vne-current-team-row', name: 'Hàng đội đang xem', id: 'TM-05', status: 'ok',
          what: 'Hàng của đội đang xem trong bảng, có nền nổi.',
          shared: 'Cùng cách tô với box Bảng xếp hạng cột phải (vne-current-team-row).',
          topicSummary: {
            overview: ['Giúp tìm ngay vị trí của đội trong bảng dài.'],
            display: ['Nền nổi toàn hàng; các cột giữ nguyên.'],
            rule: ['Nhận diện bằng isCurrentTeam từ server hoặc team_id trùng đội đang xem. Không có đội trong bảng thì server ghi đè vào hàng hạng 1 (R-19).']
          },
          risks: ['R-19'],
          code: ['team-detail.js renderFullStandingsPage (isCur)']
        },
        {
          key: 'st-groups', tab: 'bang-xep-hang', sel: '#full-standings-tbody .tm-st-group-row', name: 'Nhóm bảng (giải chia bảng)', id: 'TM-05', status: 'ok',
          what: 'Hàng tiêu đề bảng khi giải chính chia bảng (vd Nations League).',
          topicSummary: {
            overview: ['Đưa bảng của đội lên đầu và giữ các bảng khác bên dưới.'],
            display: [
              'Tiêu đề “Bảng X · {giải}”; bảng của đội đầu tiên, sau đó hàng “Các bảng khác”.',
              'Mỗi bảng sau lặp lại tiêu đề cột. Chú thích đặt sau bảng đầu và cuối danh sách.'
            ],
            rule: [
              'Chỉ áp khi standings có từ 2 giá trị group trở lên; Barcelona (La Liga) không có vùng này.',
              'Vạch màu: nhất bảng; cuối bảng khi bảng có từ 3 đội. Chú giải đổi sang “Nhất bảng / …” và “Cuối bảng / …”.'
            ]
          },
          code: ['team-detail.js renderFullStandingsPage (isGrouped) / tmGroupLabel / tmSyncStandingsLegend']
        },
        {
          key: 'st-legend', tab: 'bang-xep-hang', sel: '#tm-standings-footer', name: 'Chú giải BXH', id: 'TM-05', status: 'ok',
          what: 'Chú giải màu vùng, T/H/B và viết tắt dưới bảng.',
          shared: 'Cùng nội dung chú thích với trang Giải; khác nhãn vùng màu.',
          topicSummary: {
            overview: ['Giải thích màu và viết tắt.'],
            display: [
              'Ba màu: “Vòng bảng Champions League / Top đầu”, “Dự Europa League / Play-off”, “Nhóm cuối bảng / Xuống hạng”.',
              'Chip T Thắng, H Hòa, B Thua và danh sách viết tắt Tr, T, H, B, BT, BB, HS.'
            ],
            rule: ['Giải chia bảng: ẩn màu giữa, đổi nhãn còn “Nhất bảng” và “Cuối bảng”.']
          },
          code: ['team-detail.html #tm-standings-footer', 'team-detail.js tmSyncStandingsLegend']
        },
        block(SH.ad(), { key: 'st-ad', tab: 'bang-xep-hang', sel: '.tm-standings-sidebar .vne-news-ad', id: 'TM-05', status: 'ok' }),
        block(SH.tmSched(), { key: 'st-schedule', tab: 'bang-xep-hang', sel: '#tm-standings-schedule', id: 'TM-01', status: 'ok' }),
        {
          key: 'squad', tab: 'doi-hinh', sel: '#tab-pane-doi-hinh', name: 'Tab Đội hình', id: 'TM-03', status: 'sim',
          what: 'Đội hình đội một: thẻ tổng quan, tab vị trí, danh sách theo vị trí và sơ đồ chiến thuật.',
          topicSummary: {
            overview: ['Tra cứu cầu thủ theo vị trí và xem đội hình ra sân dự kiến.'],
            display: [
              'Tiêu đề “Đội hình {Đội}” kèm logo và liên kết giải. Bốn thẻ: Đội một, Tuổi trung bình, Ngoại binh, Giá trị ước tính.',
              'Tab vị trí dạng gạch chân: Tất cả (n), Thủ môn, Hậu vệ, Tiền vệ, Tiền đạo. Mỗi nhóm là bảng: Số áo, Cầu thủ, Trận, Bàn, Điểm, Thống kê.',
              'Sơ đồ sân hiện HLV, sơ đồ (vd 4-3-3) và số áo, tên 11 người. Mobile đặt sơ đồ dưới cùng; tên cầu thủ 16px.'
            ],
            rule: [
              'Bấm tab vị trí để lọc nhóm. Nút Thống kê mở dòng chi tiết: quốc tịch, tuổi, chiều cao, chân thuận, bàn, kiến tạo, điểm.',
              'Rê chuột lên cầu thủ trên sơ đồ để tô hàng tương ứng trong danh sách.',
              'Dữ liệu mẫu: bộ đội hình có sẵn trong server; đội ngoài bộ mẫu được sinh tự động (tên SVĐ, giá trị, năm thành lập, quốc tịch…).'
            ]
          },
          detail: [
            { title: 'Nguồn dữ liệu (server.js buildFullTeamSquad)', items: [
              'Ưu tiên FULL_TEAM_ROSTERS; nếu không có thì dựng từ TEAM_SQUADS và bổ sung cầu thủ để đủ 3 thủ môn, 7 hậu vệ, 7 tiền vệ, 5 tiền đạo.',
              'Thiếu sơ đồ thì tự điền 4-3-3 hoặc 4-2-3-1 (R-20). Ảnh cầu thủ chỉ hiện khi là URL https.',
              'Đã kiểm Barcelona: 22 cầu thủ (2 thủ môn, 6 hậu vệ, 10 tiền vệ, 4 tiền đạo), giá trị ước tính €940 triệu.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Mở Đội hình Barcelona', '/doi-bong/barcelona-529/doi-hinh?specs=0'), ', chọn Tiền đạo: chỉ còn nhóm Tiền đạo; bấm Thống kê một cầu thủ để mở dòng chi tiết.']
            ] }
          ],
          mobile: 'Tên cầu thủ 16px, tiêu đề cột Trận 13px. Sơ đồ chiến thuật đặt dưới cùng.',
          risks: ['R-20'],
          code: ['team-detail.js renderSquadPage / renderSquadGroups / renderSquadVisualPitch / toggleSquadPlayerStats', 'server.js buildFullTeamSquad']
        },
        {
          key: 'sq-head', tab: 'doi-hinh', sel: '.tm-squad-header', name: 'Tiêu đề đội hình', id: 'TM-03', status: 'ok',
          what: 'Logo, “Đội hình {Đội}” và liên kết giải chính.',
          topicSummary: {
            overview: ['Cho biết đội hình của đội nào, thuộc giải nào.'],
            display: [
              'Trái: logo đội, “Đội hình” chữ thường + tên đội. Phải: “Thuộc giải” kèm logo và tên giải (liên kết).',
              'Mobile: hai phần xếp dọc.'
            ],
            rule: ['Liên kết giải tới /giai-dau/{slug}; ẩn khi giải không có slug. Logo lỗi thì ẩn.']
          },
          code: ['team-detail.js renderSquadPage (squad-main-title / squad-league)']
        },
        {
          key: 'sq-cards', tab: 'doi-hinh', sel: '#squad-overview-cards', name: 'Thẻ tổng quan đội hình', id: 'TM-03', status: 'sim',
          what: 'Bốn thẻ số liệu: Đội một, Tuổi trung bình, Ngoại binh, Giá trị ước tính.',
          topicSummary: {
            overview: ['Tóm tắt nhanh quy mô và giá trị đội hình.'],
            display: [
              'Desktop 4 thẻ một hàng; mobile lưới 2 × 2.',
              'Ví dụ Barcelona: 22 cầu thủ · 25,5 tuổi · 9 cầu thủ · €940 triệu. Số thập phân dùng dấu phẩy.'
            ],
            rule: ['Số liệu từ squad.overview của server, là dữ liệu mẫu hoặc sinh tự động (giá trị €180–629 triệu theo ID đội nếu không có mẫu).']
          },
          risks: ['R-20'],
          code: ['team-detail.js renderSquadPage', 'server.js buildFullTeamSquad (overview)']
        },
        {
          key: 'sq-pos', tab: 'doi-hinh', sel: '#squad-pos-tabs', name: 'Tab vị trí', id: 'TM-03', status: 'ok',
          what: 'Tab gạch chân lọc danh sách theo vị trí.',
          topicSummary: {
            overview: ['Xem riêng thủ môn, hậu vệ, tiền vệ hoặc tiền đạo.'],
            display: [
              'Tất cả (n) · Thủ môn (n) · Hậu vệ (n) · Tiền vệ (n) · Tiền đạo (n); thành phần vds-tabs, tab chọn gạch chân đỏ.',
              'Mobile cuộn ngang khi chật.'
            ],
            rule: [
              'Chọn tab: chỉ giữ nhóm vị trí tương ứng (sự kiện vds:change); số trong ngoặc đếm theo posCode.',
              'Bấm tab Đội hình ở banner: về Tất cả.'
            ]
          },
          code: ['team-detail.html #squad-pos-tabs', 'team-detail.js renderSquadPage (labels) / squad-pos-tabs vds:change']
        },
        {
          key: 'sq-groups', tab: 'doi-hinh', sel: '#squad-groups-container', name: 'Danh sách cầu thủ', id: 'TM-03', status: 'sim',
          what: 'Bảng cầu thủ theo từng nhóm vị trí, có dòng thống kê mở rộng.',
          topicSummary: {
            overview: ['Tra cứu cầu thủ, số áo, số trận, bàn và điểm; mở thêm thông tin cá nhân.'],
            display: [
              'Mỗi nhóm có tiêu đề (Thủ môn, Hậu vệ, Tiền vệ, Tiền đạo) và bảng: Số áo (vòng màu theo vị trí), Cầu thủ (ảnh, tên, vai trò), Trận, Bàn, Điểm, Thống kê.',
              'Mobile: tên cầu thủ 16px, tiêu đề cột Trận 13px; dòng thống kê mở rộng chiếm 3 cột.',
              'Rê chuột lên cầu thủ ở sơ đồ thì hàng tương ứng được tô.'
            ],
            rule: [
              'Nút Thống kê mở/đóng dòng chi tiết: Quốc tịch, Tuổi, Chiều cao, Chân thuận, Bàn, Kiến tạo, Điểm (aria-expanded).',
              'Điểm dùng dấu phẩy thập phân; thiếu số liệu hiện “–”. Ảnh chỉ hiện khi là URL https.',
              'Nhóm không có cầu thủ thì không hiện.'
            ]
          },
          detail: [
            { title: 'Luồng xem cầu thủ', flow: true, items: [
              'Vào tab Đội hình: danh sách Tất cả, mọi dòng thống kê đóng.',
              'Chọn tab vị trí: danh sách chỉ còn nhóm đó.',
              'Bấm Thống kê ở một hàng: mở dòng chi tiết ngay dưới; bấm lại để đóng.',
              'Rê chuột lên cầu thủ trên sơ đồ (desktop): hàng của cầu thủ đó được tô để đối chiếu.'
            ] }
          ],
          risks: ['R-20'],
          code: ['team-detail.js renderSquadGroups / toggleSquadPlayerStats', 'team-detail.html #tpl-tm-squad-group / #tpl-tm-squad-row / #tpl-tm-squad-details']
        },
        {
          key: 'sq-pitch', tab: 'doi-hinh', sel: '#squad-pitch-panel', name: 'Sơ đồ chiến thuật', id: 'TM-03', status: 'sim',
          what: 'Sân bóng với 11 cầu thủ đá chính, HLV và sơ đồ.',
          topicSummary: {
            overview: ['Hình dung đội hình ra sân dự kiến.'],
            display: [
              'Tiêu đề “Sơ đồ chiến thuật”; 4 hàng từ trên xuống: tiền đạo, tiền vệ, hậu vệ, thủ môn. Mỗi cầu thủ: số áo trong vòng tròn và tên.',
              'Chân sân: tên HLV và sơ đồ (vd 4-2-3-1).',
              'Desktop: đầu cột phải, ngay dưới quảng cáo. Mobile: dưới danh sách cầu thủ. Nút chuyển Danh sách / Sơ đồ có trong markup nhưng ẩn; hai phần luôn cùng hiện.'
            ],
            rule: ['Lấy squad.starters theo line (0–3). Thiếu sơ đồ dùng “4-3-3”, thiếu HLV dùng “HLV CLB” (R-20).']
          },
          risks: ['R-20'],
          code: ['team-detail.js renderSquadVisualPitch', 'css/pages/team-detail.css .tm-squad-view-tabs']
        },
        block(SH.tmSched(), { key: 'sq-schedule', tab: 'doi-hinh', sel: '#tm-squad-schedule', id: 'TM-01', status: 'ok' }),
        block(SH.tmStand(), { key: 'sq-standings', tab: 'doi-hinh', sel: '#tm-squad-standings', id: 'TM-01', status: 'bug' }),
        block(SH.ad(), { key: 'sq-ad', tab: 'doi-hinh', sel: '.tm-squad-sidebar > .vne-news-ad', id: 'TM-03', status: 'ok' })
      ]
    },
    {
      key: 'tran', name: 'Chi tiết trận', id: 'MD-07',
      match: /^\/tran-dau\//,
      what: 'Trang một trận: header theo trạng thái và bộ tab đổi theo giai đoạn (chưa diễn ra, đang đá, đã kết thúc, hoãn/hủy).',
      rules: ['URL /tran-dau/{home}-vs-{away}-{id}[/tab]; sai phần chữ nhưng đúng id vẫn mở đúng trận.', 'Trạng thái lấy từ bản ghi thật; không rõ thì “Chưa xác định”.'],
      regions: [
        block(SH.topAd(), { key: 'top-ad', sel: '.ltd-top-ad', id: 'CH-10', status: 'ok' }),
        block(SH.detailHeader(), { key: 'header', sel: '.ltd-site-header', id: 'CH-10', status: 'ok' }),
        block(SH.detailSearch(), { key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', id: 'CH-11', status: 'ok' }),
        {
          key: 'dock', sel: '.vne-md-dock-wrap.is-stuck .vne-md-dock, .vne-md-dock-wrap.is-stuck', name: 'Thanh gọn khi cuộn', id: 'MD-10', status: 'ok',
          what: 'Thanh dính mép trên trên mobile khi khung header trận đã cuộn khỏi màn hình: hai đội, tỷ số hoặc ngày giờ và thanh tab.',
          topicSummary: {
            overview: ['Giữ thông tin trận và tab trong tầm mắt khi đọc nội dung dài.'],
            display: [
              'Hàng trên: tên + logo đội nhà · khối giữa · logo + tên đội khách. Khối giữa: tỷ số khi đang đá/đã xong; “d/m | giờ” khi chưa đá hoặc hoãn.',
              'Hàng dưới: bản sao thanh tab (cuộn ngang). Mobile cao khoảng 75px; Header trang ẩn khi cuộn nên thanh nằm sát mép trên.',
              'Chỉ hiện khi header trận đã cuộn qua mép dưới Header (lớp is-stuck). Đã kiểm ở 375px; ở desktop 1.908px cuộn 1.200px thanh không hiện, desktop dùng thanh tab gốc.'
            ],
            rule: [
              'Đồng bộ theo sự kiện cuộn (requestAnimationFrame): đọc ngày từ thanh ngày, giờ hoặc tỷ số từ khối giữa.',
              'Bấm tab ở thanh gọn: đổi tab như thanh tab chính và cuộn về đầu nội dung tab, ngay dưới thanh.',
              'Tab bị ẩn (vd Trận liên quan khi không có trận) cũng bị gỡ khỏi thanh gọn.'
            ]
          },
          mobile: 'Header trang ẩn khi cuộn; thanh gọn dính sát mép trên.',
          code: ['match-detail.js (Dock sticky) sync', 'match-detail.html #tpl-md-dock', 'match-detail.js switchMatchTab (cuộn khi is-stuck)']
        },
        {
          key: 'card', sel: '.vne-match-detail-card', name: 'Header trận', id: 'MD-03', status: 'ok',
          what: 'Khung đầu trang trận: hàng giải, thanh ngày, hai đội, trạng thái, tỷ số hoặc giờ đá, kênh, người ghi bàn và thanh tab.',
          topicSummary: {
            overview: [
              'Cho biết trận nào, đang ở giai đoạn nào và kết quả hiện tại; là điểm vào của mọi tab.',
              'Nội dung đổi theo bốn trạng thái: chưa diễn ra, đang diễn ra, đã kết thúc, hoãn/hủy.'
            ],
            display: [
              'Thứ tự: hàng giải (logo, tên, liên kết Chi tiết giải đấu) → thanh ngày → hai đội và khối giữa (nhãn trạng thái, tỷ số hoặc giờ) → kênh → người ghi bàn → thanh tab.',
              'Chưa diễn ra: giờ đá, ngày, đếm ngược và nút Nhắc lịch. Đang đá: tỷ số và “Hiệp một: x - y” sau phút 45 hoặc khi nghỉ giữa hiệp. Kết thúc 0–0: “Không có bàn thắng”.',
              'Từ 768px trở xuống, khi cuộn qua header sẽ hiện thanh gọn “Đội A … Đội B” dính trên cùng kèm thanh tab.'
            ],
            rule: [
              ['Dữ liệu từ ', a('/api/match-detail?fixture_id=1570455', '/api/match-detail?fixture_id=1570455'), '. Trạng thái tra lại theo bản ghi thật trong /api/fixtures (theo ngày, theo giải, rồi toàn bộ).'],
              'Không tra được bản ghi: dùng trạng thái server trả; vẫn không có thì “Chưa xác định”, không đoán đã kết thúc.',
              'Bấm hàng tên giải mở /giai-dau/{slug}. Tên đội là liên kết trang đội.'
            ]
          },
          detail: [
            { title: 'URL và tiêu đề', items: [
              'URL /tran-dau/{nhà}-vs-{khách}-{id}[/{tab}]; sai phần chữ nhưng đúng id vẫn mở đúng trận. Dự phòng ?slug=, ?id=, ?tab=.',
              'Tiêu đề trình duyệt: “{Đội A} {x} - {y} {Đội B} | {Tab} - VnExpress Thể Thao”; chưa đá thì “{Đội A} vs {Đội B} | …”.',
              'Lỗi tải: khối thông báo md-load-error và nút Thử lại; trong lúc tải hiện skeleton tỷ số, tab và nội dung.'
            ] },
            { title: 'Thử ba trạng thái', items: [
              [a('Chưa diễn ra: Barca – Villarreal', '/tran-dau/barca-vs-villarreal-1570455?specs=0'), ' (đếm ngược, Nhắc lịch).'],
              [a('Đã kết thúc: Atletico – Barca', '/tran-dau/atletico-vs-barca-1570443?specs=0'), ' (tỷ số, người ghi bàn, Hiệp một).'],
              'Đang diễn ra: trên localhost dùng nút demo ở mép phải (chọn Đang diễn ra). Production không có nút demo.'
            ] }
          ],
          mobile: 'Khi cuộn: thanh gọn “Đội A x – y Đội B” (chưa đá: ngày giờ) dính trên cùng, kèm thanh tab.',
          code: ['match-detail.js loadMatchDetailData / applyMatchState / mdApplyState / mdApplyFinished', 'match-detail.js fetchRealFixture / renderLeagueHeader / renderMatchHeader', 'server.js GET /api/match-detail']
        },
        {
          key: 'league-bar', sel: '#md-league-bar', name: 'Hàng giải đấu', id: 'MD-03', status: 'ok',
          what: 'Hàng đầu khung trận: logo, tên giải và liên kết “Chi tiết giải đấu ›”.',
          topicSummary: {
            overview: ['Cho biết trận thuộc giải nào và đưa người đọc về trang giải.'],
            display: [
              'Trái: logo giải (lỗi thì dùng logo mặc định) và tên tiếng Việt của giải. Phải: chữ “Chi tiết giải đấu” và mũi tên.',
              'Cả hàng là một liên kết; desktop và mobile đều hiện đủ chữ “Chi tiết giải đấu”.'
            ],
            rule: [
              'Liên kết tới /giai-dau/{slug} của giải trận (vd /giai-dau/la-liga), mở trang Tổng quan của giải trong cùng tab.',
              'Tên lấy vnName, thiếu thì name. Thiếu dữ liệu giải: tạm dùng Champions League (giá trị mặc định trong code).',
              'Tooltip: “Xem chi tiết giải đấu {Giải}”. Breadcrumb giải (nếu có trên trang) dùng cùng liên kết.'
            ]
          },
          code: ['match-detail.js renderLeagueHeader', 'match-detail.html #md-league-title-link']
        },
        {
          key: 'datebar', sel: '#md-header-date-bar', name: 'Thanh ngày', id: 'MD-03', status: 'ok',
          what: 'Dòng ngày thi đấu dưới hàng giải, ví dụ “Chủ nhật, 22/11/2026”; nút Chia sẻ nằm cùng hàng bên phải.',
          topicSummary: {
            overview: ['Cho biết trận diễn ra ngày nào.'],
            display: [
              'Dạng “{Thứ}, d/m/yyyy”, bỏ số 0 đầu; không có giờ và vòng (giờ nằm ở khối giữa khi chưa đá).',
              'Cùng hàng, mép phải là nút Chia sẻ (vùng riêng).'
            ],
            rule: [
              'Server dựng headerDateText theo GMT+7; client bỏ phần giờ và “- Lượt N”.',
              'Hoãn/Hủy: chỉ hiện ngày dự kiến.'
            ]
          },
          code: ['match-detail.js mdHeaderText', 'server.js formatVietnameseMatchHeader']
        },
        {
          key: 'share', sel: '#md-share', name: 'Nút Chia sẻ', id: 'MD-03', status: 'ok',
          what: 'Nút chia sẻ trận ở mép phải thanh ngày: desktop mở danh sách mạng xã hội, mobile mở bảng chia sẻ của thiết bị.',
          topicSummary: {
            overview: ['Chia sẻ liên kết trận lên mạng xã hội hoặc sao chép liên kết.'],
            display: [
              'Nút tròn 32px icon mũi tên chia sẻ, màu xám nhạt; rê chuột hoặc khi mở đổi nền.',
              'Danh sách: Facebook, X, LinkedIn (logo VDS) và “Sao chép liên kết”; đặt ngay dưới nút, căn mép phải.'
            ],
            rule: [
              'Desktop (rê chuột được và trên 768px): rê chuột hoặc Tab tới nút là mở danh sách; bấm nút bật/tắt danh sách.',
              'Mobile (màn cảm ứng hoặc ≤768px): bấm nút gọi bảng chia sẻ của máy (navigator.share) với tiêu đề và URL trận. Trình duyệt không hỗ trợ thì mở danh sách như desktop.',
              'Facebook, X, LinkedIn mở trang chia sẻ của mạng đó ở tab mới. Sao chép liên kết: chép URL (bỏ #), nhãn đổi “Đã sao chép” 1,4 giây rồi đóng.'
            ]
          },
          detail: [
            { title: 'Nội dung chia sẻ', items: [
              'URL: địa chỉ hiện tại của trang trận (gồm tab đang mở), bỏ phần #.',
              'Tiêu đề: tiêu đề trình duyệt bỏ đuôi “- VnExpress…”, vd “Atletico 1 - 2 Barca | Tin tức”.',
              'Đóng danh sách: bấm ngoài, Esc, hoặc sau khi chọn một mạng.'
            ] },
            { title: 'Luồng chia sẻ', flow: true, items: [
              'Người đọc bấm nút Chia sẻ.',
              'Thiết bị cảm ứng có navigator.share → mở bảng chia sẻ hệ điều hành; huỷ thì không làm gì.',
              'Ngược lại → mở danh sách; chọn mạng → mở trang chia sẻ ở tab mới, danh sách đóng.',
              'Chọn Sao chép liên kết → chép vào bộ nhớ tạm (dự phòng execCommand khi trình duyệt chặn) → hiện “Đã sao chép”.'
            ] }
          ],
          mobile: 'Bấm mở bảng chia sẻ của thiết bị; không hỗ trợ thì mở danh sách.',
          code: ['match-detail.js (Chia sẻ trận đấu) IIFE #md-share', 'css/vds-adaptations.css .vne-md-share']
        },
        {
          key: 'status', sel: '#md-status-pill', name: 'Nhãn trạng thái', id: 'CH-02', status: 'ok',
          what: 'Nhãn nhỏ phía trên tỷ số cho biết trạng thái trận.',
          topicSummary: {
            overview: ['Cho biết ngay trận chưa đá, đang đá, đã xong hay bị hoãn.'],
            display: [
              'Chỉ hiện khi đang đá hoặc đã kết thúc: Trực tiếp 68’ · Nghỉ giữa hiệp · Nghỉ trước hiệp phụ · Đá luân lưu · Tạm ngưng · Kết thúc.',
              'Chưa diễn ra và hoãn/hủy: nhãn có nội dung (“Chưa diễn ra”, “Hoãn”…) nhưng khung chứa bị CSS ẩn; trạng thái hiện ở khối giữa (giờ đá hoặc nhãn hoãn/hủy).',
              'Đang đá có kiểu live (màu nhấn); chưa đá và hoãn/hủy dùng kiểu upcoming.'
            ],
            rule: [
              'Live: 1H, 2H, HT, ET, BT, P, LIVE, INT. Kết thúc: FT, AET, PEN, AWD, WO. Hoãn/hủy: PST, CANC, SUSP, ABD. Mã khác hoặc thiếu: Chưa xác định.',
              'Cùng bộ mã với hàng trận trang Lịch (CH-02).'
            ]
          },
          code: ['match-detail.js MD_LIVE / MD_DONE / MD_OFF / mdApplyState']
        },
        {
          key: 'score', sel: '#md-score-pill', name: 'Tỷ số / giờ đá', id: 'MD-03', status: 'ok',
          what: 'Khối giữa header: tỷ số khi đang đá hoặc đã xong; giờ đá, ngày và đếm ngược khi chưa đá.',
          topicSummary: {
            overview: ['Hiện con số quan trọng nhất của trận ở giữa header.'],
            display: [
              'Chưa đá: giờ (20:00, bỏ số 0 đầu), “Thứ, d/m”, đếm ngược và nút Nhắc lịch.',
              'Đang đá / kết thúc: “x – y”. Hoãn/Hủy: nhãn trạng thái thay cho dấu –.'
            ],
            rule: [
              'Đếm ngược cập nhật mỗi 30 giây: “Còn N ngày H giờ”, “Còn H giờ M phút”, “Còn M phút”, dưới 1 phút “Sắp bắt đầu”. Hết giờ thì ẩn cả đếm ngược và Nhắc lịch.',
              'Đang đá lấy tỷ số từ bản ghi thật; thiếu thì 0.'
            ]
          },
          code: ['match-detail.js mdCountdown / mdKickoffText / mdKickoffDate / mdScoreFill']
        },
        {
          key: 'add-calendar', sel: '#md-calendar-action', name: 'Nhắc lịch', id: 'MD-03', status: 'ok',
          what: 'Nút Nhắc lịch dưới đếm ngược, mở hộp “Thêm vào lịch” với Google Calendar và tệp .ics.',
          topicSummary: {
            overview: ['Giúp người đọc lưu giờ đá vào lịch cá nhân.'],
            display: [
              'Chỉ có khi trận chưa đá và còn thời gian đếm ngược.',
              'Hộp “Thêm vào lịch”: tên trận, logo hai đội, “Thứ, d/m, giờ”, nút “Thêm vào Google Calendar” và “Thêm vào ứng dụng lịch trên máy”.',
              'Desktop: hộp giữa màn hình. Mobile: sheet ở đáy, header xám có tiêu đề và nút X.'
            ],
            rule: [
              'Google Calendar mở trang tạo sự kiện điền sẵn tên trận, giờ bắt đầu, thời lượng 2 giờ và liên kết trận.',
              'Tệp .ics tải về tên {slug-trận}.ics, cùng nội dung. Người dùng tự xác nhận trong ứng dụng lịch.',
              [a('Thử trên trận chưa diễn ra', '/tran-dau/barca-vs-villarreal-1570455?specs=0'), '.']
            ]
          },
          mobile: 'Sheet ở đáy màn hình. Header xám có tiêu đề và nút X, thông tin trận ở giữa, các nút kèm icon ở dưới.',
          code: ['match-detail.js mdUpdateCalendar / mdOpenCalendar / mdCalendarIcs', 'match-detail.html #md-calendar']
        },
        {
          key: 'scorers', sel: '#md-scorers-grid', name: 'Người ghi bàn', id: 'MD-03', status: 'sim',
          what: 'Hai cột tên cầu thủ ghi bàn và phút, ngay dưới tỷ số; quá 2 bàn mỗi bên thì gập.',
          topicSummary: {
            overview: ['Cho biết ai ghi bàn và vào phút nào mà không cần mở tab Diễn biến.'],
            display: [
              'Cột trái đội nhà (căn phải về phía tỷ số), cột phải đội khách. Mỗi dòng: tên cầu thủ và phút (18’).',
              'Mới nhất ở trên. Mỗi bên hiện tối đa 2 bàn gần nhất; phần còn lại ẩn.',
              'Nút “Xem thêm” (mũi tên nhún) dưới lưới khi có ít nhất một bên hơn 2 bàn; mở rồi đổi thành “Thu gọn”, mũi tên xoay lên.'
            ],
            rule: [
              'Chỉ hiện khi trận đang đá hoặc đã kết thúc. Chưa đá, hoãn/hủy: ẩn lưới.',
              'Kết thúc 0–0: ẩn danh sách, hiện “Không có bàn thắng”; ẩn dòng “Hiệp một”.',
              'Áp dụng cho cả desktop và mobile, không phụ thuộc breakpoint. Mặc định gập; trạng thái mở giữ nguyên khi danh sách được dựng lại.'
            ]
          },
          detail: [
            { title: 'Luồng gập / mở', flow: true, items: [
              'Danh sách người ghi bàn được dựng (lần đầu hoặc khi đổi trạng thái demo) → MutationObserver chạy lại bước gập.',
              'Mỗi cột đảo thứ tự để bàn mới nhất lên đầu, đánh dấu từ bàn thứ 3 trở đi là ẩn.',
              'Nếu có bên nào hơn 2 bàn → thêm nút “Xem thêm” (aria-expanded="false"); nếu không → bỏ nút.',
              'Bấm nút → hiện mọi bàn của cả hai bên, nhãn “Thu gọn”; bấm lại → gập về 2 bàn mỗi bên.'
            ] },
            { title: 'Dữ liệu', items: [
              'Lấy từ sự kiện bàn thắng của trận (homeScorers / awayScorers, mdEnrichGoals). Sự kiện hiện do server tự sinh nên tên có thể sai đội (R-04), vd “Anthony Gordon” ghi cho Atletico.',
              'Ví dụ kiểm 18/11/2026: Atletico – Barca có 2 bàn đội nhà và 1 bàn đội khách nên không có nút Xem thêm.'
            ] }
          ],
          mobile: 'Cùng luật gập 2 bàn mỗi bên như desktop.',
          risks: ['R-04'],
          code: ['match-detail.js (Người ghi bàn) IIFE LIMIT = 2', 'match-detail.js mdScorerEl / mdEnrichGoals / mdApplyFinished', 'css/vds-adaptations.css .md-sc-hidden / .vne-md-sc-more']
        },
        {
          key: 'channels', sel: '#md-channel-row', name: 'Kênh phát sóng', id: 'CH-07', status: 'ok',
          what: 'Một ô chứa 1–2 logo kênh phát sóng trận, do biên tập viên chọn trong Google Sheet.',
          topicSummary: {
            overview: ['Cho biết xem trận ở kênh nào; biên tập viên đổi kênh mà không cần deploy.'],
            display: [
              'Một ô chung, các logo ngăn bằng vạch dọc xám; tooltip “Xem trực tiếp: …”. Kênh chưa có logo hiện tên dạng chữ.',
              'Có ở trạng thái chưa đá, đang đá, hoãn/hủy; đã kết thúc không hiện. Không có kênh: không hiện ô.',
              'Trang Lịch không hiện kênh trên hàng trận (SHOW_CHANNELS = false); chỉ trang Trận hiện.'
            ],
            rule: [
              'Ưu tiên tab “Trận” (theo fixture_id) rồi tab “Theo giải” (theo league_id); tối đa 2 kênh, bỏ trùng, bỏ ô trống.',
              'Nguồn: Google Sheet nếu server có biến BROADCAST_SHEET_ID (đọc lại sau ≤ 60 giây), nếu không thì file data/kenh-phat-song.xlsx (đọc lại khi file đổi).',
              'Lỗi đọc sheet: giữ dữ liệu tốt gần nhất; chưa có thì trận không có kênh.'
            ]
          },
          detail: [
            { title: 'Cấu trúc Google Sheet “Kênh phát sóng - Lịch thi đấu VnExpress”', items: [
              'Tab “Theo giải”: mỗi giải một dòng (league_id, tên giải, Kênh 1, Kênh 2) — mặc định cho mọi trận của giải.',
              'Tab “Trận”: cửa sổ trượt 14 ngày tới. Cột A–H: fixture_id, Ngày giờ, Giải, Chủ nhà, Khách, Kênh 1, Kênh 2, Web đang hiện. Cột I–AB: tối đa 20 kênh, mỗi kênh một cột ô tích.',
              'Kênh 1, Kênh 2 tự tính bằng công thức từ ô tích (lấy 2 ô tích đầu). Cột “Web đang hiện” cho biết web đang dùng kênh trận hay kênh mặc định của giải.',
              'Tab “Kênh”: danh mục tên kênh (FPT Play, TV360, K+ SPORT 1/2, ON Sports, ON Football, VTVcab, VTV3, VTV5, HTV Thể Thao, SCTV15…). Tab “Lưu trữ”: trận đã bắt đầu quá 24 giờ.'
            ] },
            { title: 'Luồng gắn kênh', flow: true, items: [
              'Apps Script (scripts/apps-script/kenh-phat-song.gs) chạy mỗi giờ: gọi /api/fixtures?view=schedule&match_days=all, thêm trận mới trong 14 ngày tới vào tab Trận, thêm giải mới vào tab Theo giải, chuyển trận quá 24 giờ sang Lưu trữ.',
              'Biên tập viên tích tối đa 2 ô kênh cho trận (hoặc điền kênh mặc định ở tab Theo giải).',
              'Server đọc hai tab qua đường xuất CSV của Google Sheet (lib/broadcast-sheet.js), cache 60 giây.',
              'Khi trả /api/fixtures, server gắn channels (tối đa 2) và broadcast (kênh đầu) vào từng trận (withBroadcast).',
              'Trang Trận tra bản ghi thật, lấy fx.channels và dựng ô kênh; logo lấy từ danh mục js/core/channels.js.'
            ] },
            { title: 'Đã biết', items: [
              'Chưa xác minh trên localhost: các trận mẫu đã kiểm không có kênh. Chưa kiểm production có cấu hình BROADCAST_SHEET_ID hay đang dùng file xlsx.',
              'Sheet thật đã cài Apps Script ngày 17/11/2026, thử tích tối đa 2 kênh đạt.'
            ] }
          ],
          code: ['lib/broadcast-sheet.js getBroadcastData / withBroadcast', 'scripts/apps-script/kenh-phat-song.gs syncMatches / archive_ / onEdit', 'match-detail.js mdChannelPills / mdChannelItemEl', 'js/core/channels.js']
        },
        {
          key: 'tabs', sel: '.vne-md-tabs-bar', name: 'Bộ tab theo giai đoạn', id: 'MD-02', status: 'ok',
          what: 'Thanh tab dưới header; tập tab đổi theo trạng thái trận.',
          topicSummary: {
            overview: ['Dẫn tới nội dung phù hợp với giai đoạn của trận; mỗi tab có URL riêng.'],
            display: [
              'Chưa diễn ra: Tin tức · Phong độ · Đội hình dự kiến · Bảng xếp hạng · Trận liên quan.',
              'Đang diễn ra / Đã kết thúc: Tin tức · Diễn biến · Thống kê · Tường thuật · Tổng thuật · Bảng xếp hạng.',
              'Hoãn/Hủy: Tin tức · Phong độ · Đội hình · Trận liên quan (Bảng xếp hạng chỉ thêm cho La Liga). Thanh tab cuộn ngang; tab đang chọn giữ cách mép 20px.'
            ],
            rule: [
              'Tab mặc định: đang đá → Diễn biến (khi URL không chỉ định tab); các trạng thái khác → Tin tức.',
              'Ẩn tab khi thiếu dữ liệu: Bảng xếp hạng (giải không có BXH), Trận liên quan (cả hai đội không có trận tới), Phong độ, Đội hình.',
              'Mở URL tab bị ẩn: khi đang đá hoặc đã xong, Phong độ / Đội hình / Trận liên quan chuyển sang Thống kê; trường hợp khác về tab mặc định (replaceState).'
            ]
          },
          detail: [
            { title: 'Tab Thông tin', items: [
              'Có #md-tab-btn-thong-tin và #md-pane-thong-tin trong markup, nhưng không trạng thái nào đưa tab này vào danh sách hiện. Luôn ẩn; không tách vùng soi riêng.',
              'URL /thong-tin vẫn được nhận, sau đó chuyển về tab mặc định.'
            ] },
            { title: 'URL', items: [
              'Mỗi tab: /tran-dau/{slug}/{tab}. Alias: /doi-hinh → doi-hinh-ra-san, /phong-do → ket-qua-gan-day. Tab lạ → Diễn biến.',
              'Đổi tab dùng pushState và đổi tiêu đề trình duyệt; Quay lại / Tiến tới đọc lại tab từ URL.'
            ] },
            { title: 'Thử và tiêu chí chấp nhận', items: [
              [a('Trận chưa diễn ra', '/tran-dau/barca-vs-villarreal-1570455?specs=0'), ': 5 tab, Tin tức đang chọn, không có Diễn biến.'],
              [a('Trận đã kết thúc', '/tran-dau/atletico-vs-barca-1570443?specs=0'), ': 6 tab, Tin tức đang chọn.'],
              [a('Mở Phong độ của trận đã kết thúc', '/tran-dau/atletico-vs-barca-1570443/phong-do?specs=0'), ': chuyển sang Thống kê.']
            ] }
          ],
          mobile: 'Hiện skeleton tỷ số, thanh tab và nội dung khi mở trận. Thanh tab cuộn ngang, dính dưới header gọn khi cuộn.',
          code: ['match-detail.js mdSetTabs / switchMatchTab / parseMatchUrlRoute / mdStatsTabFor', 'match-detail.js MD_LIVEDONE_TABS / MD_TAB_LABELS']
        },
        {
          key: 'news', tab: 'tin-tuc', sel: '#md-news-tab-list', name: 'Tab Tin tức', id: 'MD-08', status: 'bug',
          what: 'Danh sách tin liên quan tới hai đội hoặc giải của trận.',
          topicSummary: {
            overview: ['Tin đọc thêm về trận và hai đội.'],
            display: [
              'Dòng phụ “N tin liên quan đến {Đội A} và {Đội B}”. Mỗi tin: ảnh, tiêu đề, sapo.',
              'Khối tóm tắt chèn sau tin thứ 3. Desktop: từ khung thanh tab đến ảnh tin đầu 16px; đệm dưới tin đầu 24px.'
            ],
            rule: [
              'Gọi /api/news?limit=100 (server chỉ có tối đa 40 tin RSS), giữ tin có tên hai đội (tên ngắn, tên đầy đủ) hoặc tên giải, so khớp không dấu.',
              'Không khớp tin nào: hiện mọi tin và dòng “Chưa có tin riêng về trận này — hiển thị tin bóng đá mới nhất”.',
              'Lỗi đã biết: so khớp chuỗi con nên “Anh” khớp “nhanh”, “thành” (R-22).'
            ]
          },
          risks: ['R-22'],
          code: ['match-detail.js renderNewsTab / mdNewsCardEl']
        },
        {
          key: 'summary', tab: 'tin-tuc', sel: '.vne-md-sum-stack', name: 'Khối tóm tắt', id: 'MD-08', status: 'ok',
          what: 'Các box tóm tắt chèn trong tab Tin tức, mỗi box dẫn sang tab chi tiết.',
          topicSummary: {
            overview: ['Cho người đọc thấy nhanh số liệu chính mà không rời tab Tin tức.'],
            display: [
              'Chưa diễn ra: Phong độ (5 trận gần nhất), Đội hình dự kiến, Bảng xếp hạng.',
              'Đang đá / Đã kết thúc: Thống kê trận đấu, Phong độ, Bảng xếp hạng, Trận sắp tới.',
              'Mobile: box có viền; BXH gọn gồm hạng, Đội, Trận, +/-, Điểm.'
            ],
            rule: [
              'Mỗi box có nút Xem thêm sang tab tương ứng. Hàng chỉ số dùng cùng kiểu với tab Thống kê.',
              'Box không có dữ liệu thì không hiện. Box Diễn biến chính đang tắt (MD_SUM_SHOW.events = false).'
            ]
          },
          mobile: 'Box có viền; BXH gọn: hạng, Đội, Trận, +/-, Điểm.',
          code: ['match-detail.js mdRenderNewsSummary / mdMatchStandingsTable / MD_SUM_SHOW']
        },
        {
          key: 'sum-stats', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-stats)', name: 'Tóm tắt · Thống kê trận đấu', id: 'MD-08', status: 'sim',
          what: 'Box đầu tiên của khối tóm tắt khi trận đang đá hoặc đã kết thúc: 4 chỉ số chính của hai đội.',
          shared: 'Hàng chỉ số dùng cùng template với tab Thống kê (mdStatRowEl).',
          topicSummary: {
            overview: ['Cho thấy thế trận bằng 4 con số mà không cần mở tab Thống kê.'],
            display: [
              'Tiêu đề “Thống kê trận đấu”, nút mũi tên ở góc. Hàng đầu: logo lớn + tên đội nhà, tên + logo lớn đội khách.',
              '4 hàng: giá trị đội nhà · tên chỉ số · giá trị đội khách, thanh so sánh hai màu; bên dẫn có kiểu nổi bật, bằng nhau có kiểu tie.',
              'Cuối box: nút “Xem thêm ›”. Mobile: box có viền.'
            ],
            rule: [
              'Chỉ số ưu tiên: Tỉ lệ kiểm soát bóng, Dứt điểm hướng mục tiêu, Số lần dứt điểm, Số đường chuyền. Thiếu một trong bốn thì lấy 4 chỉ số đầu của nguồn.',
              'Thanh so sánh: tỷ lệ = giá trị đội / tổng hai đội (bỏ dấu %). Không có chỉ số nào: không hiện box.',
              'Nút mũi tên và Xem thêm mở tab Thống kê (/thong-ke). Chỉ có ở trạng thái đang đá và đã kết thúc.'
            ]
          },
          detail: [
            { title: 'Đã kiểm 18/11/2026', items: [
              [a('Atletico – Barca', '/tran-dau/atletico-vs-barca-1570443?specs=0'), ': 52% – 48% kiểm soát bóng, 9 – 4 dứt điểm trúng đích, 14 – 13 dứt điểm, 513 – 529 đường chuyền.'],
              'Số liệu thống kê do server tự sinh (R-04).'
            ] }
          ],
          risks: ['R-04'],
          code: ['match-detail.js mdRenderNewsSummary (statBody) / mdStatRowEl', 'match-detail.html #tpl-md-sum-stats / #tpl-md-stat-row']
        },
        {
          key: 'sum-form', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card--form', name: 'Tóm tắt · Phong độ', id: 'MD-08', status: 'ok',
          what: 'Box Phong độ trong khối tóm tắt: chuỗi 5 kết quả gần nhất của hai đội.',
          shared: 'Dữ liệu dùng chung với tab Phong độ (recentForm); có ở mọi trạng thái trận.',
          topicSummary: {
            overview: ['So sánh nhanh phong độ hai đội trước hoặc sau trận.'],
            display: [
              'Tiêu đề “Phong độ” kèm phụ đề “5 trận gần nhất”. Mỗi đội một hàng: logo, tên, “x/5 thắng”, 5 ô T / H / B (xanh / xám / đỏ).',
              'Ô xếp cũ → mới, trận mới nhất nằm bên phải. Rê chuột lên ô thấy “Thắng 2–1”.',
              'Cuối box: nút “Xem thêm ›”. Trận chưa đá: box đứng đầu khối tóm tắt; đang đá / đã xong: đứng thứ hai sau Thống kê.'
            ],
            rule: [
              'Lấy 5 trận đã kết thúc gần nhất mỗi đội ở mọi giải (server buildTeamRecent), không tính trận đang xem.',
              'Kết quả tính theo bàn của chính đội: thắng / hòa / thua; trận thiếu tỷ số bị bỏ khỏi chuỗi và khỏi phép đếm.',
              'Đội không có trận: không có hàng của đội; cả hai không có: không hiện box. Nút mở tab Phong độ (chưa đá) hoặc Thống kê (đang đá / đã xong).'
            ]
          },
          detail: [
            { title: 'Đã kiểm 18/11/2026', items: [
              'Atletico 3/5 thắng: T H T T B. Barca 3/5 thắng: T B B T T.'
            ] }
          ],
          code: ['match-detail.js mdRenderNewsSummary (formTeam) / mdFormResult / mdFormBadgeEl', 'server.js buildTeamRecent']
        },
        {
          key: 'sum-standings', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-table)', name: 'Tóm tắt · Bảng xếp hạng', id: 'MD-08', status: 'ok',
          what: 'Box BXH trong khối tóm tắt: chỉ hai hàng của hai đội trong trận.',
          shared: 'Lấy từ cùng standingsTables với tab Bảng xếp hạng; chỉ giữ hàng hai đội.',
          topicSummary: {
            overview: ['Cho biết vị trí và thành tích của hai đội mà không mở bảng đầy đủ.'],
            display: [
              'Desktop: cột hạng, Đội (logo + tên), Trận, Thắng, Hòa, Bại, BT, BB, +/-, Điểm, Kết quả gần đây (5 ô T/H/B).',
              'Mobile: chỉ hạng, Đội, Trận, +/-, Điểm (các cột phụ ẩn).',
              'Hai hàng xếp theo thứ hạng; cuối box nút “Xem thêm ›”.'
            ],
            rule: [
              'Lọc từ mọi bảng (kể cả giải chia bảng) các hàng là đội nhà / đội khách theo isHome, isAway hoặc team_id; bỏ trùng.',
              'Giải không có BXH (hasStandings = false) hoặc không tìm thấy hàng: không hiện box.',
              'Nút mở tab Bảng xếp hạng (/bang-xep-hang).'
            ]
          },
          detail: [
            { title: 'Đã kiểm 18/11/2026', items: [
              'Atletico – Barca: hàng “1 Barca 12 11 0 1 48 13 35 33” và “3 Atletico 12 9 1 2 23 10 13 28”.'
            ] }
          ],
          code: ['match-detail.js mdMatchStandingsTable', 'match-detail.html #tpl-md-sum-table / #tpl-md-sum-st-row']
        },
        {
          key: 'sum-next', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-rows)', name: 'Tóm tắt · Trận sắp tới', id: 'MD-08', status: 'ok',
          what: 'Box cuối của khối tóm tắt khi trận đang đá hoặc đã kết thúc: trận tiếp theo của mỗi đội.',
          topicSummary: {
            overview: ['Gợi ý trận kế tiếp của hai đội.'],
            display: ['Tối đa 2 hàng trận (một trận mỗi đội, bỏ trùng nếu hai đội gặp nhau), dùng mẫu hàng trận của trang Lịch. Nút “Xem thêm ›”.'],
            rule: [
              'Lấy trận đầu tiên của mỗi đội từ tab Trận liên quan (/api/fixtures?mode=future&team_id=).',
              'Không có trận: không hiện box. Nút mở tab Thống kê (khối Trận tiếp theo của hai đội).'
            ]
          },
          code: ['match-detail.js mdRenderNewsSummary (nextList) / mdUpcomingMatchEl']
        },
        {
          key: 'sum-lineups', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-lineups)', name: 'Tóm tắt · Đội hình dự kiến', id: 'MD-08', status: 'sim',
          what: 'Box Đội hình dự kiến khi trận chưa đá: sơ đồ chiến thuật của hai đội.',
          topicSummary: {
            overview: ['Cho biết hai đội dự kiến đá sơ đồ nào.'],
            display: ['Hai hàng: logo, tên đội và sơ đồ (vd 4-2-3-1); thiếu thì “—”. Nút “Xem thêm ›”.'],
            rule: ['Chỉ ở trận chưa đá / hoãn và khi có đội hình. Nút mở tab Đội hình dự kiến. Dữ liệu đội hình là dữ liệu mẫu (R-20).']
          },
          risks: ['R-20'],
          code: ['match-detail.js mdRenderNewsSummary (luBox)']
        },
        {
          key: 'form', tab: 'ket-qua-gan-day', sel: '#md-pane-ket-qua-gan-day', name: 'Tab Phong độ', id: 'MD-04', status: 'ok',
          what: '5 trận đã kết thúc gần nhất của mỗi đội ở mọi giải.',
          topicSummary: {
            overview: ['So sánh phong độ gần đây của hai đội trước trận.'],
            display: [
              'Mỗi đội: logo, tên, chuỗi T/H/B và “x/5 thắng”, sau đó danh sách trận mới nhất ở đầu.',
              'Ngày trong hàng bỏ số 0 đầu (5/1). Desktop: tên đội dẫn tới trang đội, phần còn lại của hàng mở trang trận.'
            ],
            rule: [
              'Không tính chính trận đang xem; trận thiếu tỷ số bị bỏ. Ít hơn 5 trận thì hiện đúng số có, không sinh trận giả.',
              'Là tab riêng khi chưa đá hoặc hoãn; khi đang đá hoặc đã xong nằm trong tab Thống kê.',
              'Không có dữ liệu phong độ: ẩn tab.'
            ]
          },
          code: ['server.js buildTeamRecent', 'match-detail.js renderRecentFormTab / mdRecentMatchEl / mdFormResult']
        },
        {
          key: 'lineups', tab: 'doi-hinh-ra-san', sel: '#md-pane-doi-hinh-ra-san', name: 'Tab Đội hình', id: 'MD-09', status: 'sim',
          what: 'Danh sách đá chính, dự bị và sơ đồ sân của hai đội.',
          topicSummary: {
            overview: ['Xem đội hình dự kiến (chưa đá) hoặc đội hình ra sân.'],
            display: [
              'Tên tab: Đội hình dự kiến (chưa đá), Đội hình (hoãn), Đội hình ra sân (trong Thống kê khi đang đá / đã xong).',
              'Mỗi đội: 5 cầu thủ đầu (số áo, tên, vị trí), nút Xem thêm mở đủ; sơ đồ sân với sơ đồ chiến thuật.',
              'Mobile: nút chuyển đội nhà / đội khách.'
            ],
            rule: [
              'Dữ liệu đội hình là dữ liệu mẫu; thiếu sơ đồ thì tự điền 4-3-3 hoặc 4-2-3-1 (R-04, R-20).',
              'Không có đội hình: ẩn tab.'
            ]
          },
          mobile: 'Nút chuyển đội nhà / đội khách.',
          risks: ['R-04', 'R-20'],
          code: ['match-detail.js renderLineupsTab / mdRosterMore / switchMobileRoster']
        },
        {
          key: 'standings', tab: 'bang-xep-hang', sel: '#md-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'MD-09', status: 'ok',
          what: 'Bảng xếp hạng đầy đủ của giải trận, hai đội đang đá được tô nổi.',
          topicSummary: {
            overview: ['Cho biết vị trí hai đội trong giải và so sánh với các đội khác.'],
            display: [
              'Tiêu đề bảng: logo giải và tên (La Liga: “Giải Bóng đá Vô địch Quốc gia Tây Ban Nha”). Giải chia bảng: “Bảng X”.',
              'Cột: Thứ hạng (hạng + logo + tên), Trận, Thắng, Hòa, Bại, BT, BB, +/-, Điểm, Kết quả gần đây. Mobile: cột Điểm chuyển ra sau Bại.',
              'Dưới bảng: Nhóm thứ hạng (màu vùng), 5 trận gần nhất (T/H/B) và viết tắt BT, BB, +/-.'
            ],
            rule: [
              'Hai hàng của đội nhà và đội khách luôn tô nổi, tên in đậm. Mở tab: nếu hàng đó ngoài màn hình thì tự cuộn tới giữa.',
              'Vùng màu do server gán, chỉ cho Ngoại hạng Anh và La Liga khi có đúng 20 đội và một bảng.',
              'Giải không có dữ liệu BXH: ẩn tab ở mọi trạng thái.'
            ]
          },
          detail: [
            { title: 'Vùng màu (server.js /api/match-detail)', items: [
              'Ngoại hạng Anh: hạng 1–5 Dự Champions League, 6 Dự Europa League, 18–20 Xuống hạng. Lệch với trang giải (1–4 C1, 5 Europa League).',
              'La Liga: 1–4 Champions League, 5 Europa League, 6 Vòng loại Conference League, 18–20 Xuống hạng.',
              'Giải khác: không tô vùng, ẩn dòng Nhóm thứ hạng. Mục Conference chỉ hiện khi bảng có hạng Conference.'
            ] },
            { title: 'Giải chia bảng', items: [
              'Bảng chứa đội trong trận đứng đầu; các bảng khác xếp theo tên (A, B, C…) dưới tiêu đề “Các bảng khác”.',
              'Chỉ bảng đầu có tiêu đề hiển thị; bảng khác có nhãn đọc màn hình “Bảng xếp hạng {tên}” và không lặp chú thích.'
            ] },
            { title: 'Kết quả gần đây', items: [
              'Lấy 5 ký tự cuối của forme: W/T → Thắng, D/H → Hòa, còn lại → Thua. Không có dữ liệu: “—”.',
              'La Liga dùng ký hiệu ✓ (thắng), − (hòa), × (thua) thay cho chữ T/H/B, cả trong chú thích.'
            ] },
            { title: 'Đã kiểm 18/11/2026', items: [
              [a('Atletico – Barca', '/tran-dau/atletico-vs-barca-1570443/bang-xep-hang?specs=0'), ': 20 hàng La Liga, Barca hạng 1 và Atletico hạng 3 được tô; vùng 1–4, 5, 6, 18–20 đúng cấu hình.'],
              'Ở 375px bảng rộng 538px trong khung 333px, cuộn ngang.'
            ] }
          ],
          mobile: 'Cột Điểm sau Bại; bảng cuộn ngang.',
          code: ['match-detail.js renderStandingsTab / mdStandingRowEl / mdPositionStandingsPoints / mdStandingsFormSymbol', 'server.js /api/match-detail (standingsTables, zone)', 'match-detail.html #tpl-md-standings-table']
        },
        {
          key: 'st-table', tab: 'bang-xep-hang', sel: '#md-standings .md-standings-scroll', name: 'Bảng (cuộn ngang)', id: 'MD-09', status: 'ok',
          what: 'Vùng bảng có thể cuộn ngang, nhận tiêu điểm bằng bàn phím.',
          topicSummary: {
            overview: ['Đọc đủ cột trên màn hình hẹp.'],
            display: [
              'Hàng hai đội tô nổi; số hạng có viền màu vùng và tooltip tên vùng (vd “Hạng 18: Xuống hạng”).',
              'Tên đội là liên kết /doi-bong/{slug}-{id}.'
            ],
            rule: [
              'Vùng cuộn có tabindex="0", role="region" và nhãn “Bảng xếp hạng {tên}”, để người dùng bàn phím cuộn được.',
              'Đổi qua lại mốc 768px: di chuyển cột Điểm mà không dựng lại bảng.'
            ]
          },
          code: ['match-detail.js mdStandingRowEl / mdPositionStandingsPoints']
        },
        {
          key: 'st-notes', tab: 'bang-xep-hang', sel: '#md-standings .md-standings-notes', name: 'Chú thích BXH', id: 'MD-09', status: 'ok',
          what: 'Chú thích dưới bảng: nhóm thứ hạng, 5 trận gần nhất và viết tắt.',
          shared: 'Cùng ý nghĩa với chú giải trang Giải và trang Đội; nhãn vùng riêng của trang Trận.',
          topicSummary: {
            overview: ['Giải thích màu, ký hiệu và chữ viết tắt.'],
            display: [
              '“Nhóm thứ hạng”: Dự Champions League, Dự Europa League, (Vòng loại Conference League), Xuống hạng.',
              '“5 trận gần nhất”: Thắng, Hòa, Thua (La Liga dùng ký hiệu). Viết tắt: BT Bàn thắng, BB Bàn bại, +/- Hiệu số.'
            ],
            rule: ['Bảng không có vùng: ẩn Nhóm thứ hạng. Giải chia bảng: chỉ bảng đầu có chú thích.']
          },
          code: ['match-detail.html .md-standings-notes', 'match-detail.js renderStandingsTab (zones / conference-zone)']
        },
        {
          key: 'related', tab: 'tran-lien-quan', sel: '#md-pane-tran-lien-quan', name: 'Tab Trận liên quan', id: 'MD-09', status: 'ok',
          what: 'Các trận sắp tới gần nhất của mỗi đội, trừ trận đang xem.',
          topicSummary: {
            overview: ['Gợi ý trận tiếp theo của hai đội.'],
            display: [
              'Hai nhóm “3 trận sắp tới của {đội}”. Trong tab Thống kê (đang đá / đã xong) đổi thành “Trận tiếp theo của {đội}” và chỉ hiện 1 trận.',
              'Đội không có trận thì ẩn nhóm của đội đó.'
            ],
            rule: [
              'Gọi /api/fixtures?mode=future&team_id= cho từng đội, bỏ trận đang xem và trận bắt đầu quá 1 giờ trước, xếp theo giờ, lấy 3.',
              'Cả hai đội không có trận: ẩn tab. Lỗi tải: “Không tải được dữ liệu”.'
            ]
          },
          code: ['match-detail.js renderRelatedTab / mdApplyRelVisibility / mdLimitRelatedMatches']
        },
        {
          key: 'timeline', tab: 'dien-bien', sel: '#md-pane-dien-bien', name: 'Tab Diễn biến', id: 'MD-11', status: 'sim',
          what: 'Bàn thắng, thẻ, thay người trên trục phút, có mốc Hết hiệp 1 và Kết thúc.',
          topicSummary: {
            overview: ['Theo dõi các tình huống chính của trận theo thời gian.'],
            display: [
              'Mới → cũ; hiện 3 tình huống đầu, nút Chi tiết mở phần còn lại.',
              'Bàn thắng có icon bóng, thay người ghi “Thay người”. Mốc “Hết hiệp 1” trước tình huống đầu tiên sau phút 45; “Kết thúc” chỉ khi đã xong.'
            ],
            rule: [
              'Chỉ có ở trạng thái đang đá và đã kết thúc. Đang đá: là tab mặc định.',
              'Dữ liệu sự kiện do server tự sinh (R-04).'
            ]
          },
          risks: ['R-04'],
          code: ['match-detail.js renderTimelineTab / mdTimelineTidy / mdOrderAndCollapse']
        },
        {
          key: 'stats', tab: 'thong-ke', sel: '#md-pane-thong-ke', name: 'Tab Thống kê', id: 'MD-09', status: 'sim',
          what: 'Tab gộp khi đang đá hoặc đã kết thúc: Thống kê, Trận tiếp theo của hai đội, Bảng xếp hạng, Đội hình, Phong độ.',
          topicSummary: {
            overview: ['Gom số liệu trận và thông tin hai đội vào một tab.'],
            display: [
              'Thứ tự khối: Thống kê → Trận tiếp theo của hai đội → Bảng xếp hạng → Đội hình → Phong độ.',
              'Khối Bảng xếp hạng đầy đủ chỉ có với La Liga; giải khác dùng tab Bảng xếp hạng riêng.',
              'Hàng chỉ số: giá trị hai đội hai bên, thanh so sánh ở giữa.'
            ],
            rule: [
              'Chỉ có khi đang đá hoặc đã xong. URL Phong độ, Đội hình, Trận liên quan ở hai trạng thái này mở tab Thống kê.',
              'Số liệu thống kê hiện do server tự sinh (R-04).'
            ]
          },
          risks: ['R-04'],
          code: ['match-detail.js mdStatsLayout / renderStatsTab / mdStatRowEl']
        },
        {
          key: 'commentary', tab: 'tuong-thuat', sel: '#md-pane-tuong-thuat', name: 'Tab Tường thuật', id: 'MD-09', status: 'bug',
          what: 'Bài tường thuật trực tiếp kèm chip Mới nhất / Cũ nhất.',
          topicSummary: {
            overview: ['Tường thuật diễn biến bằng chữ trong lúc trận đang đá.'],
            display: [
              'Tiêu đề “{Đội A} x - y {Đội B}: Tường thuật trực tiếp” (đã xong: “Tường thuật trận đấu”), chip Mới nhất / Cũ nhất.',
              'Đang đá có dòng “Đang cập nhật trực tiếp · phút x’”.'
            ],
            rule: [
              'Chip đổi thứ tự khối tường thuật.',
              'Lỗi đã biết: nội dung là bài mẫu cố định (đã thấy bài Việt Nam – Đài Loan ở trận Atletico – Barca); phần Ý kiến là 3 bình luận mẫu (R-17).'
            ]
          },
          risks: ['R-17'],
          code: ['match-detail.js mdRenderCmRecap / mdLiveBlocks / mdLiveSort', 'js/match-live-blog.js']
        },
        {
          key: 'recap', tab: 'tong-thuat', sel: '#md-pane-tong-thuat', name: 'Tab Tổng thuật', id: 'MD-09', status: 'bug',
          what: 'Bài tổng thuật trận: tiêu đề, sapo, ảnh, đoạn văn.',
          topicSummary: {
            overview: ['Bài viết tổng kết trận cho người không xem trực tiếp.'],
            display: [
              'Tiêu đề, sapo, ảnh hoặc khung video có nút phát mẫu dùng ảnh poster, các đoạn văn; nút chia sẻ và lưu.',
              'Ảnh lỗi được gỡ cùng khung để không chừa khoảng trống.'
            ],
            rule: [
              'Lỗi đã biết: dùng một bài mẫu cố định cho mọi trận (R-16). 12 ảnh mẫu ở public/img/recap/.'
            ]
          },
          risks: ['R-16'],
          code: ['js/match-recap-article.js', 'match-detail.js mdRecapShare / mdRecapSave / mdRemoveBrokenRecapMedia']
        },
        {
          key: 'ads', sel: '.vne-sidebar-left, #sis_right', name: 'Cột quảng cáo', id: 'MD-07', status: 'ok',
          what: 'Hai ô quảng cáo hai bên nội dung trận trên desktop.',
          topicSummary: {
            overview: ['Vị trí quảng cáo của trang trận trên desktop.'],
            display: [
              'Cột trái 300px và ô phải 300×600, nhãn giữ chỗ.',
              'Từ 768px trở xuống không có hai ô này; mobile có Ads Masthead đầu trang.'
            ],
            rule: ['Đang là khung giữ chỗ, chưa nạp mã quảng cáo.']
          },
          mobile: 'Không có.',
          code: ['match-detail.html .vne-sidebar-left / #sis_right']
        }
      ]
    }
  ]
};

// ---------- Luồng của tính năng lớn: gắn vào Rule · Xem thêm (hiển thị dạng các bước đánh số) ----------
const LOGIN_FLOW = subject => ({ title: `Luồng theo dõi khi chưa đăng nhập`, flow: true, items: [
  `Khách bấm Theo dõi (hoặc sao): hộp “Theo dõi ${subject} yêu thích” mở, có hai lợi ích và nút “Đăng nhập để theo dõi”. Desktop giữa màn hình, mobile là bottom sheet.`,
  'Bấm nút: chuyển sang “Đăng nhập / Tạo tài khoản” (email hoặc Google, Facebook, Apple). Bản demo điền sẵn email, mật khẩu, mã 123456.',
  'Email → Tiếp tục → Mật khẩu (tối thiểu 6 ký tự) → Mã xác thực 6 ô. Sai định dạng hiện lỗi ngay dưới ô.',
  'Đăng nhập xong: đóng hộp, thông báo “Đăng nhập thành công”, gộp yêu thích của khách vào tài khoản rồi tự chạy thao tác đang chờ (theo dõi mục vừa bấm).',
  'Nút đổi sang Bỏ theo dõi, thông báo “Đã theo dõi …”. Bỏ theo dõi không cần đăng nhập lại.'
] });
const FLOWS = {
  lich: {
    modes: [{ title: 'Luồng đổi chế độ', flow: true, items: [
      'Bấm tab: chặn điều hướng, pushState sang URL chế độ mới, đổi tiêu đề trình duyệt.',
      'Đặt ngày về Hôm nay, bỏ xem theo tuần/vòng, cuộn lên đầu; giữ bộ lọc giải/đội.',
      'Hiện skeleton nếu chưa có nội dung; tải dữ liệu (dùng cache 60 giây nếu vừa tải trước).',
      'Vẽ danh sách, thanh ngày, cuộn tới Hôm nay; kiểm lại số trận Live để ẩn/hiện tab Live.'
    ] }],
    chips: [{ title: 'Luồng lọc đội yêu thích', flow: true, items: [
      'Khách chưa có đội: bấm ★ → mở chọn đội (desktop: “Chọn đội yêu thích”, mobile: sheet Đội bóng); bấm sao một đội → yêu cầu đăng nhập.',
      'Đăng nhập xong: đội vừa chọn được theo dõi; hàng chip hiện ★ kèm số đội (mobile thêm logo tối đa 3 đội).',
      'Bấm ★: lọc cả nhóm, thông báo “Đang lọc theo đội yêu thích”, danh sách giữ ngày đang xem.',
      'Mobile bấm một logo: lọc riêng đội đó (nền đỏ); bấm ★ để quay lại cả nhóm; bấm Tất cả để bỏ lọc.'
    ] }],
    day: [{ title: 'Quy tắc listing: lấy trận nào, xếp ra sao', items: [
      'Bước 1 – Nguồn theo chế độ và bộ lọc: Lịch không lọc dùng view=schedule&match_days=upcoming; lọc giải dùng league_id + match_days=all; lọc đội/nhóm dùng team_ids (≤100); Kết quả dùng view=results&match_days=all; xem tuần ngoài ±7 ngày dùng from/to.',
      'Bước 2 – Server: gom trận 28 giải từ gw.vnexpress.net/football, gắn schedule_kind (upcoming / live / finished / off) và schedule_day (GMT+7; trận đang đá có ngày cũ tính vào Hôm nay), bỏ trận ngày cũ chưa kết thúc, bỏ trùng fixture_id, xếp theo giờ.',
      'Bước 3 – Client lọc: giải, đội (ID chuẩn hoá qua featuredTeams.aliases), nhóm yêu thích, từ khoá. Lịch có lọc chỉ giữ trận đang đá / chưa đá từ Hôm nay.',
      'Bước 4 – Chia theo ngày, mỗi ngày: Đội yêu thích → Trận nổi bật → nhóm giải theo thứ tự cấu hình; trong nhóm: đang đá trước rồi theo giờ. Mỗi trận chỉ xuất hiện một lần.',
      'Bước 5 – Dựng ngày đang xem và hai ngày kề trước, các ngày khác dựng khi cuộn tới gần 320px; cuộn tới Hôm nay (hoặc ngày neo của bộ lọc).',
      'Làm mới: 30 giây kiểm một lần khi tab đang hiện; dữ liệu cũ hơn 60 giây hoặc sang ngày mới thì tải lại, giữ đúng hàng đang đọc.'
    ] }],
    calendar: [{ title: 'Luồng xem theo vòng', flow: true, items: [
      'Bấm nút lịch → tab Vòng. Chưa lọc giải: chọn giải trong danh sách (giải quan trọng trước).',
      'Tải vòng của giải (“Đang tải vòng đấu…”), cuộn tới vòng sắp tới (Kết quả: vòng gần nhất).',
      'Chọn vòng: đóng hộp, lọc giải đó, danh sách chỉ còn trận của vòng, nút lịch có chấm đỏ.',
      'Đặt lại: về Hôm nay và bỏ giải mà tab Vòng đã đặt.'
    ] }]
  },
  giai: {
    banner: [{ title: 'Luồng mở trang giải', flow: true, items: [
      'Server trả HTML có sẵn tiêu đề, tab đúng URL và skeleton (slug sai → 404).',
      'Trình duyệt gọi /api/league-detail?slug=…; trong lúc chờ các vùng data-detail-placeholder hiện skeleton.',
      'Có dữ liệu: dựng banner, dải trận, tin, box cột phải, các tab và kích hoạt tab theo URL. Lỗi lần đầu: thông báo + Thử lại.',
      'Mở với neo #lg-full-scorers ở tab BXH: cuộn tới bảng ghi bàn sau khi dựng xong.',
      'Mỗi 2 giờ (tab đang hiện) tải lại dữ liệu, giữ tab đang xem.'
    ] }],
    picker: [{ title: 'Luồng đổi giải', flow: true, items: [
      'Bấm mũi tên cạnh tên giải: mở danh sách (mobile khoá cuộn trang).',
      'Gõ để lọc theo tên, tên gốc, quốc gia; giải đang xem nằm ở nhóm “Đang xem”.',
      'Chọn giải khác: tải trang /giai-dau/{slug} mới (không giữ tab). Chọn lại giải đang xem: không làm gì.'
    ] }],
    follow: [LOGIN_FLOW('giải đấu')],
    view: [{ title: 'Luồng lọc trận trong giải', flow: true, items: [
      'Bấm Bộ lọc: hộp mở ở tab tương ứng với lọc hiện tại (Tuần/Vòng) hoặc Ngày.',
      'Ngày/Tuần/Vòng: chọn một giá trị → đóng hộp → danh sách và thanh ngày dựng lại → cuộn tới ngày đầu của phạm vi.',
      'Đội: tích nhiều đội (số đội hiện trên tab “Đội · N”), có thể bấm sao để theo dõi → Áp dụng → dải chip đội hiện dưới thanh ngày.',
      'Nút Bộ lọc và ★ chuyển trạng thái bật khi đang lọc. Đặt lại: bỏ đội, về danh sách mặc định.',
      'Đóng không Áp dụng (×, Esc, bấm ngoài): bỏ lựa chọn đội đang nháp.'
    ] }],
    fixtures: [{ title: 'Luồng xem lịch giải', flow: true, items: [
      'Bấm tab Lịch thi đấu: pushState /giai-dau/{slug}/lich-thi-dau, dựng danh sách nếu chưa có.',
      'Thanh ngày neo Hôm nay hoặc ngày có trận gần nhất; danh sách đứng ở ngày đó.',
      'Cuộn: ô ngày đổi theo nhóm đang đọc. Bấm ô: cuộn tới ngày.',
      'Lọc bằng ★ hoặc Bộ lọc; bỏ lọc bằng chip × hoặc Đặt lại.'
    ] }]
  },
  doi: {
    banner: [{ title: 'Luồng mở trang đội', flow: true, items: [
      'Server đọc ID ở cuối slug và trả HTML có skeleton.',
      'Trình duyệt gọi /api/team-detail?slug=…; server gom trận của đội từ 28 giải, BXH giải chính, tin và đội hình.',
      'Dựng banner, Tổng quan (tin, box Lịch/Kết quả, box BXH), các tab, kích hoạt tab theo URL. Lỗi lần đầu: thông báo + Thử lại.',
      'Mỗi 2 giờ (tab đang hiện) tải lại dữ liệu.'
    ] }],
    follow: [LOGIN_FLOW('đội bóng')],
    tabs: [{ title: 'Luồng đổi tab', flow: true, items: [
      'Đóng bộ lọc đang mở của tab cũ.',
      'Cuộn về đầu trang và đặt bộ lọc của tab mới về mặc định (Lịch: theo ngày; Kết quả: theo ngày; Đội hình: Tất cả + Danh sách).',
      'Đổi tab active, pushState URL mới, đổi tiêu đề trình duyệt.',
      'Dựng lại nội dung tab Lịch, Kết quả hoặc Đội hình. Quay lại / Tiến tới chỉ đổi tab, không đặt lại bộ lọc.'
    ] }],
    filter: [{ title: 'Luồng lọc trận của đội', flow: true, items: [
      'Bấm Bộ lọc: mở hộp ở chế độ đang dùng (Ngày, Tuần hoặc Vòng), tiêu điểm vào tab chế độ.',
      'Ngày: lưới tháng, chỉ bật ngày có trận; liên kết “Ngày có trận gần nhất”. Tuần: danh sách tuần kèm số trận hoặc “Chọn tuần khác trong lịch”. Vòng: danh sách vòng.',
      'Chọn giá trị: đóng hộp, dựng lại danh sách chỉ còn ngày/tuần/vòng đó, tiêu điểm về nút Bộ lọc.',
      'Đặt lại: về chế độ Ngày, bỏ giá trị lọc. Đóng bằng ×, Esc hoặc bấm ngoài.'
    ] }],
    'side-schedule': [{ title: 'Luồng chọn nội dung box', flow: true, items: [
      'Lấy 3 trận chưa đá sớm nhất và 3 trận đã kết thúc gần nhất của đội.',
      'Nếu không còn trận sắp tới, hoặc đội đã có trận kết thúc hôm nay → box thành “Kết quả” và Xem thêm trỏ tab Kết quả.',
      'Ngược lại box là “Lịch thi đấu”, Xem thêm trỏ tab Lịch thi đấu.',
      'Danh sách rỗng → ẩn box. Mobile: box chuyển vào sau tin thứ 3 của Tổng quan.'
    ] }]
  },
  tran: {
    card: [{ title: 'Luồng xác định trạng thái trận', flow: true, items: [
      'Gọi /api/match-detail theo slug và fixture_id; dựng header, tab với dữ liệu server.',
      'Tra bản ghi thật: /api/fixtures?mode=all&date={ngày trận}, rồi theo league_id, rồi toàn bộ.',
      'Mã trạng thái → live / finished / off / upcoming; không tra được và server không có → “Chưa xác định”.',
      'Áp trạng thái: nhãn, khối giữa, người ghi bàn, kênh, Nhắc lịch, bộ tab và tab mặc định.',
      'Localhost/preview: nút demo cho phép xem thử ba trạng thái; production không có.'
    ] }],
    'add-calendar': [{ title: 'Luồng nhắc lịch', flow: true, items: [
      'Trận chưa đá và còn thời gian: nút Nhắc lịch hiện dưới đếm ngược.',
      'Bấm: dựng sự kiện (tên trận, giờ bắt đầu, 2 giờ, liên kết trận) và mở hộp “Thêm vào lịch”.',
      'Google Calendar: mở trang tạo sự kiện điền sẵn ở tab mới. Ứng dụng lịch trên máy: tải tệp .ics.',
      'Hết giờ đếm ngược: nút tự ẩn; bấm khi đã quá giờ thì chỉ ẩn nút, không mở hộp.'
    ] }]
  }
};
const SHARED_NOTES = {
  banner: 'Banner giải và banner đội cùng khung: logo, tên, hàng tab, nút Theo dõi, dính khi cuộn. Banner giải có thêm Bộ chọn giải.',
  follow: 'Nút Theo dõi giải và đội cùng luồng đăng nhập (auth.js requireLogin), cùng khoá localStorage với trang Lịch.',
  tabs: 'Thanh tab giải (4 tab) và đội (5 tab) cùng kiểu: icon nhà cho Tổng quan, BXH rút gọn trên mobile, pushState.',
  hero: 'Tin lớn giải và đội cùng template; khác nguồn tin.',
  news: 'Danh sách tin Tổng quan giải (20 tin/trang, tin có tên giải) và đội (30 tin/trang, lấp thêm tin chung) cùng thẻ tin.'
};
const SHARED_BY_KEY = {
  lich: {
    'top-ad': 'Cùng khối Masthead ở trang Giải, Đội, Trận.',
    header: 'Giao diện dùng chung với Header trang Giải, Đội, Trận; riêng trang Lịch đổi chế độ tại chỗ và đánh dấu mục hiện tại.',
    'header-search': 'Cùng nút và phím tắt ở mọi trang; riêng trang Lịch chọn kết quả để lọc tại chỗ, trang khác mở trang đội/giải.',
    row: 'Cùng bộ mã trạng thái với hàng trận trang Giải/Đội và nhãn trạng thái trang Trận; riêng trang Lịch hiện phút (68’), nhãn giải trong khối ưu tiên.',
    featured: 'Cùng luật chọn với khối Trận nổi bật trong từng ngày của trang Giải.',
    'ad-right': 'Cùng ô 300×600 với các trang chi tiết.'
  },
  tran: { status: 'Cùng bộ mã trạng thái (CH-02) với hàng trận trang Lịch, Giải, Đội.', ads: 'Cùng ô 300×600 với trang Lịch, Giải, Đội; riêng trang Trận có thêm cột trái.' },
  giai: { scorers: SH.scorersBox('Top cầu thủ ghi bàn').shared, 'standings-mini': 'Khác box BXH trang Đội: 7 cột, không tô đội, luôn 5 đội đầu.' },
  doi: { 'side-standings': SH.tmStand().shared, 'side-schedule': SH.tmSched().shared, filter: 'Dùng chung cho tab Lịch thi đấu và Kết quả trang Đội (hai nút, hai hộp, cùng hàm). Khác Bộ lọc giải: không có tab Đội và nút ★.' }
};
// ---------- Guide nguồn API 28 giải (gw.vnexpress.net), gắn vào các vùng đọc dữ liệu lịch ----------
const GW = id => `https://gw.vnexpress.net/football/fixture?league_id=${id}`;
const apiGroup = (label, list) => [`${label}: `, ...list.flatMap(([id, name], i) => [i ? ', ' : '', a(`${name} (${id})`, GW(id))])];
const API_GUIDE = [
  { title: 'Guide · Nguồn API 28 giải đang chạy', items: [
    apiGroup('Anh', [[39, 'Ngoại hạng Anh'], [45, 'FA Cup'], [48, 'League Cup - Carabao Cup']]),
    apiGroup('Pháp', [[61, 'Ligue 1'], [66, 'Coupe de France']]),
    apiGroup('Đức', [[78, 'Bundesliga'], [81, 'Cup QG Đức']]),
    apiGroup('Tây Ban Nha', [[140, 'La Liga'], [143, 'Copa del Rey']]),
    apiGroup('Ý', [[135, 'Serie A'], [137, 'Coppa Italia']]),
    apiGroup('Ả Rập Xê Út và Mỹ', [[307, 'Saudi Pro League'], [504, "King's Cup"], [253, 'Major League Soccer']]),
    apiGroup('Việt Nam', [[340, 'V-League'], [637, 'Giải hạng nhất'], [341, 'Cúp QG']]),
    apiGroup('Cúp CLB châu Âu', [[2, 'UEFA Champions League'], [3, 'UEFA Europa League'], [848, 'UEFA Europa Conference League']]),
    apiGroup('Đội tuyển', [[5, 'UEFA Nations League'], [32, 'VL World Cup châu Âu'], [34, 'VL World Cup Nam Mỹ'], [30, 'VL World Cup châu Á'], [35, 'VL Asian Cup'], [24, 'ASEAN Championship']]),
    apiGroup('CLB thế giới, châu Á', [[15, 'FIFA Club World Cup'], [18, 'AFC Champions League Two']]),
    'Danh sách khớp đủ 28 giải trong LEAGUES (server.js) và /api/config. Thứ tự hiển thị trên site theo cấu hình (CH-04), không theo bảng này.'
  ] },
  { title: 'Guide · Cách server đọc và dùng API', items: [
    'Mẫu URL: /football/fixture?league_id={id} (lịch + kết quả cả mùa), /football/standing?league_id={id} (BXH), /football/topscorer?league_id={id} (ghi bàn).',
    'Dữ liệu trận nằm ở data.{id}.data; mỗi trận có fixture_id, event_date, event_timestamp, status_short, elapsed, goals_home_team, goals_away_team, home_team, away_team, round, score, venue.',
    'Hợp lệ khi code = 200 và data.{id} là object. data.{id} rỗng ({}) được coi là giải không có trận. Kiểm 18/11/2026: Giải hạng nhất (637) và AFC Champions League Two (18) đang trả rỗng nên không có trận trên site.',
    'Cache: crawler nạp 28 giải mỗi 2 giờ (theo lô 5 giải, không chạy trên Vercel). API Lịch/Kết quả đọc chế độ chặt: dữ liệu quá 60 giây thì gọi lại (timeout 15 giây).',
    'Một giải lỗi ở chế độ chặt: /api/fixtures?view=schedule|results trả 503 “Chưa tải được đầy đủ lịch thi đấu. Vui lòng thử lại.” và trang hiện nút Thử lại.',
    'Server gắn thêm schedule_kind, schedule_day (GMT+7), league_meta và kênh phát sóng trước khi trả cho trình duyệt; trình duyệt không gọi trực tiếp gw.vnexpress.net.'
  ] }
];
for (const [page, key] of [['lich', 'day'], ['lich', 'rail-leagues'], ['giai', 'banner'], ['giai', 'picker'], ['doi', 'banner'], ['tran', 'card']]) {
  (FLOWS[page][key] ||= []).push(...API_GUIDE);
}
for (const page of window.VNE_SPECS.pages) {
  for (const r of page.regions) {
    if (!r.shared) r.shared = SHARED_BY_KEY[page.key]?.[r.key] || (['giai', 'doi'].includes(page.key) && SHARED_NOTES[r.key]) || undefined;
    const extra = FLOWS[page.key]?.[r.key];
    if (extra) r.detail = [...(r.detail || []), ...extra];
  }
}
})();
