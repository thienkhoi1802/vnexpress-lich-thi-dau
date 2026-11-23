/* Dữ liệu cho công cụ Specs (dev-specs.js). Mỗi vùng: sel (CSS selector), id (mã trong specs), status, what,
   topicSummary { overview, display, rule } (danh sách mẫu Header CH-10), display / detail (nội dung Xem thêm), mobile, code, risks.
   status: ok = Đã chạy · sim = Mô phỏng · hidden = Đang ẩn · bug = Có lỗi đã biết.
   Tài liệu docs/specs-lich-thi-dau.html mục “Đặc tả theo vùng” được sinh từ file này: node scripts/specs-doc-sync.mjs */
(() => {
const a = (label, href) => ({ label, href });
const leagueEmptySchedule = a('Xem mẫu rỗng · ASEAN Championship', '/lich-thi-dau?league_id=24&spec=schedule-feedback');
const leagueScheduleStates = [
  ['Có trận: hiện lịch của giải theo từng ngày. ', a('Xem mẫu có trận · Ngoại hạng Anh', '/lich-thi-dau?league_id=39&spec=day'), '.'],
  ['Chưa có lịch sắp tới: hiện tên giải trong thông báo và nút “Xem kết quả các trận đã diễn ra”. ', leagueEmptySchedule, '.']
];
const toastSpecLink = a('Xem thêm về thông báo nhanh', '/lich-thi-dau?spec=toast&spec-detail=rule');
const DOC = 'https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ';
// ---------- Khối dùng chung giữa trang Giải và trang Đội (nhiều tab) ----------
// Mỗi hàm trả nội dung Specs của một loại khối; vùng cụ thể chỉ thêm key, sel, tab, name, id, status.
const PAGE = { giai: 'Chi tiết giải', doi: 'Chi tiết đội' };
const block = (base, extra) => Object.assign({}, base, extra);
const favoriteGroupOverview = 'Ngày nào có đội bạn theo dõi thi đấu, trận của đội đó sẽ hiện trong nhóm Đội yêu thích của ngày. Nếu bạn theo dõi cả hai đội, trận vẫn chỉ hiện một lần.';
const favoriteGroupDisplay = [
  'Đầu khối có nền đỏ, biểu tượng sao và chữ trắng “Đội yêu thích”.',
  'Bên dưới là danh sách trận của các đội đang theo dõi. Hàng trận có tên và logo hai đội, giờ đá hoặc tỷ số, trạng thái nếu có và mũi tên chi tiết.'
];
const localHomeGroupOrder = 'Trong Lịch thi đấu và Kết quả, bản local xếp theo giờ từ sớm đến muộn. Trong phần đang đá của tab Live, trận bắt đầu gần đây đứng trước.';
const favoriteGroupRules = [
  'Đội yêu thích đứng đầu ngày, trước Trận nổi bật và các trận còn lại.',
  'Trận đã vào Đội yêu thích chỉ xuất hiện trong nhóm này.',
  'Bấm một hàng để mở chi tiết trận.'
];

const SH = {
  dayStrip: (page, results) => ({
    name: results ? 'Thanh ngày (Kết quả)' : 'Thanh ngày (Lịch thi đấu)',
    what: 'Thanh “Ngày thi đấu” nằm cố định ở đầu danh sách khi cuộn. Thanh chỉ hiện các ngày có trận và có nút lọc ở cuối.',
    shared: 'Cùng hành vi ở tab Lịch thi đấu và Kết quả của trang Giải và trang Đội. Trang Giải có thêm nút ★ đội yêu thích và tab Đội trong Bộ lọc.',
    topicSummary: {
      overview: ['Thanh đánh dấu ngày đang xem. Bấm một ngày để cuộn đến các trận của ngày đó.'],
      display: [
        `Nhãn “Ngày thi đấu:” kèm biểu tượng lịch, dải ô ngày cuộn ngang, cuối thanh là ${page === 'giai' ? 'nút ★ và nút Bộ lọc' : 'nút Bộ lọc'}.`,
        'Mỗi ô có hai dòng. Dòng trên ghi “Hôm nay” hoặc tên thứ. Dòng dưới ghi ngày/tháng theo dạng d/m, bỏ số 0 đầu. Ô cuối tuần có kiểu riêng. Ô của ngày đang xem được đánh dấu.',
        results ? 'Kết quả: ngày mới nhất ở bên trái, lùi dần sang phải.' : 'Lịch thi đấu: ngày gần nhất ở bên trái, tăng dần sang phải.',
        'Thanh ngày nằm cố định dưới banner khi cuộn. Khi thanh đầu trang chính hiện lại, banner và thanh ngày cùng dịch xuống.'
      ],
      rule: [
        'Chỉ có ngày đang hiện trong danh sách theo chế độ và bộ lọc; không có ô cho ngày trống.',
        'Bấm ô ngày để cuộn đến tiêu đề ngày đó, ngay dưới các thanh đang dính. Khi cuộn danh sách, ô được chọn theo nhóm ngày đang đọc và tự trượt vào vùng nhìn thấy.',
        results ? 'Khi mở tab, trang chọn ngày có kết quả mới nhất.' : page === 'giai'
          ? 'Khi mở tab, trang chọn Hôm nay nếu có trận. Nếu hôm nay trống, trang chọn ngày có trận sắp tới gần nhất.'
          : 'Khi mở tab, trang chọn ngày đầu trên thanh. Đó là ngày có trận gần nhất tính từ hôm nay.'
      ]
    },
    detail: [
      { title: 'Khi nào thanh ngày bị ẩn', items: page === 'giai' ? [
        'Ở chế độ mặc định, nếu danh sách chỉ có một ngày thì ẩn thanh ngày và bộ lọc, kể cả khi ngày đó có nhiều trận.',
        'Khi đang lọc, giữ thanh và bộ lọc để người đọc có thể đổi hoặc bỏ lọc.'
      ] : results ? ['Tab Kết quả vẫn hiện thanh ngày. Nếu chưa có kết quả, trang hiện thông báo trong danh sách.'] : [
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
          : `Tiêu đề ngày: ${results ? '“Hôm nay”' : '“Hôm nay, 18/11/2026”'} hoặc “Chủ nhật, 22/11/2026”; ngày và tháng bỏ số 0 đầu, ví dụ “Thứ năm, 3/12/2026”.`,
        page === 'giai'
          ? 'Trong mỗi ngày: khối Đội yêu thích, khối Trận nổi bật, rồi các trận còn lại theo giờ.'
          : 'Mỗi nhóm ngày gồm các trận của đội ở mọi giải đội tham gia.',
        'Hiện tất cả các ngày trong danh sách. Các ngày luôn mở và không có nút Xem thêm.'
      ],
      rule: [
        results
          ? 'Chỉ hiện trận đã có kết quả và trận đang đá hôm nay. Trận đang đá có ngày cũ được tính vào Hôm nay.'
          : page === 'doi'
            ? 'Mặc định, danh sách bắt đầu từ Hôm nay. Hôm nay có thể gồm cả trận đã kết thúc. Các ngày sau hiện lịch sắp tới, kèm trạng thái hoãn hoặc hủy nếu có. Trận bắt đầu trước hôm nay mà vẫn đang đá được đưa vào nhóm Hôm nay.'
            : 'Từ hôm nay trở đi, danh sách hiện trận chưa đá, đang đá, bị hoãn hoặc bị hủy. Danh sách bỏ qua trận ngày cũ chưa kết thúc.',
        ...(page === 'doi' ? ['Bản local xếp các trận trong cùng một ngày theo giờ từ sớm đến muộn.'] : []),
        'Khi lọc theo ngày, tuần, vòng hoặc đội: chỉ giữ ngày có trận khớp. Mỗi trận chỉ xuất hiện một lần.',
        results ? 'Rỗng: “Chưa có kết quả trận đấu.” Ngày Hôm nay chưa có: “Hôm nay chưa có kết quả trận đấu.”'
          : 'Rỗng: “Chưa có lịch thi đấu phù hợp.”'
      ]
    },
    detail: [
      { title: 'Nguồn dữ liệu', items: page === 'giai'
        ? [[a('/api/league-detail', '/api/league-detail?slug=ngoai-hang-anh'), '. Trả upcomingMatches và pastMatches của giải. Máy chủ lấy dữ liệu từ gw.vnexpress.net/football và lưu tạm.']]
        : [[a('/api/team-detail', '/api/team-detail?slug=barcelona-529'), '. Máy chủ tìm các trận của đội trong dữ liệu lưu tạm của 28 giải. Máy chủ đối chiếu theo team_id hoặc theo slug tạo từ tên đội.'],
          'Nếu máy chủ chưa có dữ liệu lưu tạm của một giải, danh sách có thể thiếu trận của giải đó. Khi có yêu cầu API, máy chủ tải trước dữ liệu 10 giải lớn.'] },
      ...(page === 'giai' ? [{ title: 'Khối ưu tiên trong ngày', items: [
        'Đội yêu thích có biểu tượng sao và gồm các trận có ít nhất một đội người đọc đang theo dõi.',
        'Trận nổi bật (biểu tượng lấp lánh): trận theo featured-teams.js (một đội trong danh sách là đủ).',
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
    shared: 'Tab Lịch thi đấu và Kết quả của trang Giải (lgMatchRowEl) và trang Đội (tmScheduleRowEl) dùng cùng cách trình bày hàng trận. Khối Lịch thi đấu ở cột phải trang Đội cũng dùng cách này. Hàng trận trang Lịch (CH-02) có mẫu và nhãn đang đá riêng.',
    topicSummary: {
      overview: ['Cho biết giờ, trạng thái, tỷ số; bấm hàng để mở trang trận, bấm tên đội để mở trang đội.'],
      display: [
        'Trên máy tính, hàng trận nằm trên một dòng: cột trạng thái · tên + logo đội nhà · giờ hoặc tỷ số · logo + tên đội khách.',
        'Đã kết thúc: “KT” và giờ đá ở cột trạng thái; đội thắng chữ đậm, đội thua chữ nhạt. Luân lưu thêm “(5)” sau tỷ số.',
        'Trên điện thoại: hàng cao khoảng 67px, tên đội rút gọn bằng dấu …'
      ],
      rule: [
        'Trận chưa đá hiện giờ GMT+7 và bỏ số 0 đầu giờ (9:30). Nếu có mã TBD, trang hiện “Chưa rõ giờ”.',
        'Trận hoãn, hủy, tạm hoãn hoặc bỏ dở hiện nhãn tương ứng ở cột trạng thái và giữ giờ dự kiến.',
        'Đang đá: “Trực tiếp” (không có phút), Nghỉ giữa hiệp, Nghỉ trước hiệp phụ, Đá luân lưu, Tạm ngưng; tỷ số màu đỏ.',
        page === 'giai'
          ? 'Bấm hàng để mở /tran-dau/{nhà}-vs-{khách}-{id}.'
          : 'Bấm hàng để mở trang trận.',
        page === 'giai'
          ? 'Bấm tên đội để mở trang đội.'
          : 'Bấm tên đội để mở trang của đội. Trong khối cột phải, liên kết này chỉ nằm ở tên đội.'
      ]
    },
    code: page === 'giai' ? ['league-detail.js lgMatchRowEl / lgTeamSideLink', 'league-detail.html #tpl-lg-match-row'] : ['team-detail.js tmScheduleRowEl / tmTeamSideLink', 'team-detail.html #tpl-tm-match-row']
  }),

  tabNews: (page, results) => ({
    name: 'Tin cuối tab',
    what: `Tối đa 30 tin đầu của danh sách tin ${page === 'giai' ? 'giải' : 'đội'}, dạng lưới dưới danh sách trận.`,
    shared: 'Cùng khối ở tab Lịch thi đấu và Kết quả của trang Giải và trang Đội; dùng lại thẻ tin của Tổng quan.',
    topicSummary: {
      overview: ['Gợi ý bài đọc sau khi xem lịch hoặc kết quả.'],
      display: [
        page === 'giai' && results ? 'Đầu khối: “Tin tức {giải} mới nhất” và nhãn “N bài viết mới”.' : 'Không có tiêu đề khối; các thẻ tin nối ngay dưới danh sách trận.',
        'Mỗi thẻ có ảnh, tiêu đề, đoạn mở đầu, thời gian và số bình luận. Trên máy tính, các tin xếp dạng lưới ở cột chính. Trên điện thoại, mỗi tin nằm trên một hàng.'
      ],
      rule: [
        'Lấy tối đa 30 tin đầu từ cùng nguồn với tab Tổng quan.',
        page === 'giai' ? 'Ẩn cả khối khi giải chưa có tin.'
          : 'Nếu chưa có tin, hiện “Chưa có tin tức liên quan đến đội bóng.” Nguồn hiện có thể lẫn tin thể thao khác (R-18).',
        page === 'giai' ? 'Số bình luận là số ngẫu nhiên (dữ liệu mô phỏng) với tin RSS; tin Bundesliga không có số này.' : 'Số bình luận là số ngẫu nhiên 5–74 (dữ liệu mô phỏng).'
      ]
    },
    risks: page === 'doi' ? ['R-18'] : undefined,
    code: page === 'giai' ? ['league-detail.js renderFixturesNews / renderResultsNews / renderNewsCardHtml'] : ['team-detail.js renderFixturesNews / renderResultsNews / renderNewsCardHtml']
  }),

  scorersBox: tabTitle => ({
    name: tabTitle === 'Top cầu thủ ghi bàn' ? 'Top cầu thủ ghi bàn' : 'Vua phá lưới',
    what: 'Khối 5 cầu thủ ghi nhiều bàn nhất của giải.',
    shared: 'Một khối dùng ở ba tab trang Giải: Tổng quan (tiêu đề Top cầu thủ ghi bàn), Lịch thi đấu và Kết quả (tiêu đề Vua phá lưới).',
    topicSummary: {
      overview: ['Cho biết ai đang dẫn đầu danh sách ghi bàn và dẫn tới bảng đầy đủ.'],
      display: [
        'Bảng #, Cầu thủ / CLB (ảnh, tên; tên CLB là liên kết đội), Bàn. Nút Xem tất cả ở cuối.',
        'Trên máy tính: cột phải dưới quảng cáo 300×600 (Tổng quan: dưới BXH rút gọn). Trên điện thoại: Tổng quan chèn trong luồng tin; Lịch và Kết quả nằm cuối tab, sau tin.'
      ],
      rule: [
        '5 người đầu của topscorers. Ảnh lấy theo player_id; thiếu ID thì ẩn ảnh. Bàn không phải số nguyên thì hiện “Đang cập nhật”.',
        'Rỗng: “Đang cập nhật danh sách ghi bàn.” và ẩn Xem tất cả.',
        'Bấm “Xem tất cả” để mở tab Bảng xếp hạng và cuộn đến bảng ghi bàn đầy đủ.'
      ]
    },
    code: ['league-detail.js renderMiniTopScorers / renderFixturesSidebarScorers / renderHubSidebarScorers']
  }),

  tmSched: () => ({
    name: 'Khối Lịch thi đấu',
    what: 'Khối 3 trận sắp tới của đội ở cột phải.',
    shared: 'Cùng khối ở cột phải các tab Kết quả, Bảng xếp hạng, Đội hình trang Đội (tm-sched-extra). Ở Tổng quan khối có thể đổi thành “Kết quả” (xem vùng Lịch thi đấu (khối)).',
    topicSummary: {
      overview: ['Nhắc người đọc trận tiếp theo của đội khi đang ở tab khác.'],
      display: [
        'Tiêu đề Lịch thi đấu, 3 hàng trận gọn (đội, giờ, ngày d/m bỏ năm), nút Xem thêm.',
        'Chỉ trên máy tính (trên 768px). Từ 768px trở xuống ẩn hoàn toàn.'
      ],
      rule: [
        'Lấy 3 trận chưa đá (NS, TBD) sớm nhất có giờ sau hiện tại; không bao giờ đổi sang Kết quả.',
        'Khối chỉ hiện khi đội còn trận sắp tới. Bấm “Xem thêm” để mở lịch của đội.',
        'Chỉ tên đội là liên kết trang đội; phần còn lại của hàng mở trang trận.'
      ]
    },
    mobile: 'Ẩn từ 768px trở xuống.',
    code: ['team-detail.js renderSidebarSchedule (.tm-sched-box)', 'css/pages/team-detail.css .tm-sched-extra']
  }),

  tmStand: () => ({
    name: 'Khối Bảng xếp hạng',
    what: 'Khối 5 hàng BXH giải chính ở cột phải, đội đang xem tô nổi.',
    shared: 'Các tab Tổng quan, Lịch thi đấu, Kết quả và Đội hình dùng chung nguồn bảng xếp hạng.',
    topicSummary: {
      overview: ['Cho biết vị trí của đội trong giải chính khi đang ở tab khác.'],
      display: [
        'Bảng #, Đội (logo, tên là liên kết), Trận, Điểm; hàng đội đang xem có nền nổi. Nút Xem thêm tới tab Bảng xếp hạng.',
        'Ngoài Tổng quan, khối chỉ có trên máy tính; từ 768px trở xuống bị ẩn.'
      ],
      rule: [
        '5 đội đầu cùng bảng với đội đang xem; đội hạng 6 trở xuống thay hàng thứ 5.',
        'Ẩn khối nếu chưa có bảng xếp hạng hoặc bảng không có đội đang xem.'
      ]
    },
    code: ['team-detail.js renderSidebarStandings (.tm-sidebar-standings)']
  }),

  ad: () => ({
    name: 'Quảng cáo 300×600',
    what: 'Ô quảng cáo đầu cột phải.',
    shared: 'Có ở mọi tab trang Giải và trang Đội, cùng kích thước và nhãn giữ chỗ.',
    topicSummary: {
      overview: ['Vị trí quảng cáo cột phải trên máy tính.'],
      display: ['300×600, đầu cột phải. Từ 768px trở xuống không hiện.'],
      rule: ['Đang là khung giữ chỗ “ADS (300×600)”, chưa nạp mã quảng cáo.']
    },
    mobile: 'Không có.',
    code: ['css/vds-adaptations.css .vne-news-ad']
  }),

  newsPager: page => ({
    name: 'Phân trang tin',
    what: 'Các nút dưới danh sách tin dùng để đổi trang trong tab Tổng quan.',
    shared: 'Tổng quan trang Giải dùng tối đa 30 tin mỗi trang. Tổng quan trang Đội hiển thị tối đa 30 tin.',
    topicSummary: {
      overview: ['Đọc tiếp tin cũ hơn.'],
      display: [
        'Nút trang trước/sau dạng biểu tượng, tối đa 5 số trang quanh trang hiện tại, thêm trang 1 và trang cuối khi bị cắt. Trang hiện tại nền đỏ.',
        'Ẩn khi chỉ có 1 trang.'
      ],
      rule: [
        'Mỗi trang có tối đa 30 tin. Trang đầu dành một vị trí cho tin lớn và tối đa 29 tin trong danh sách. Từ trang 2, cả 30 vị trí nằm trong danh sách.',
        'Bấm số trang: cập nhật danh sách và cuộn mượt về đầu khối tin.'
      ]
    },
    code: page === 'giai' ? ['league-detail.js renderNewsSection / lgPageBtn / changeNewsPage'] : ['team-detail.js renderNewsSection / tmPageBtn / changeNewsPage']
  })
};
// Header, Tìm kiếm, Masthead của trang Giải, Đội, Trận (js/header.js): cùng giao diện với trang Lịch, khác hành vi.
SH.topAd = () => ({
  name: 'Quảng cáo Masthead', what: 'Khối quảng cáo đầu trang, chỉ có trên điện thoại.',
  shared: 'Cùng khối với trang Lịch (CH-10): có ở cả 4 trang Lịch, Giải, Đội, Trận.',
  topicSummary: {
    overview: ['Đây là vị trí quảng cáo Masthead ở đầu trang trên điện thoại. Vùng này không có thao tác cho người đọc.'],
    display: ['Từ 768px trở xuống: trên thanh đầu trang, rộng hết màn hình, tỷ lệ 2:1 (khoảng 188px ở khung 375px). Trên 768px: ẩn.'],
    rule: ['Khung giữ chỗ “Ads Masthead”. Có Masthead thì mỗi lần tải lại, điện thoại cuộn về đầu trang để người đọc thấy banner (header.js).']
  },
  mobile: 'Chỉ có trên điện thoại.', code: ['css/header.css .ltd-top-ad', 'header.js (scrollRestoration)']
});
SH.detailHeader = () => ({
  name: 'Header', what: 'Phần đầu trang dùng chung có logo, các mục Thể thao, Lịch thi đấu, Kết quả và ba nút Tìm kiếm, Tài khoản, Thông báo.',
  shared: 'Cùng giao diện với Header trang Lịch (CH-10). Khác: Lịch thi đấu, Kết quả là liên kết tải trang (không đổi tại chỗ) và không mục nào ở trạng thái hiện tại.',
  topicSummary: {
    overview: ['Đưa người đọc về Lịch thi đấu, Kết quả hoặc mở các tiện ích dùng chung từ trang chi tiết.'],
    display: [
      'Giống trang Lịch: điều hướng bên trái, ba nút tiện ích bên phải. Từ 640px dùng logo thu gọn, từ 414px ẩn mục Thể thao.',
      'Không có tab chế độ dưới thanh đầu trang; ngay dưới là banner giải/đội hoặc khung trận.'
    ],
    rule: [
      ['Bấm ', a('Lịch thi đấu', '/lich-thi-dau'), ' hoặc ', a('Kết quả', '/ket-qua'), ' để mở trang tương ứng. Trang mở ở ngày Hôm nay.'],
      'Thông báo: bật/tắt bảng “Chưa có thông báo”, đóng khi bấm ngoài hoặc Esc. Tài khoản dùng chung auth.js.',
      'Trên máy tính và điện thoại, cuộn xuống thì thanh đầu trang chính rời màn hình, cuộn lên thì thanh chính trở lại trên thanh phụ.'
    ]
  },
  display: [{ title: 'Vị trí của hai thanh khi cuộn', columns: ['Thao tác', 'Mép trên', 'Ngay bên dưới'], items: [
    ['Cuộn xuống qua khung đầu trang', 'Banner giải/đội hoặc thanh gọn của trận', 'Nội dung đang đọc'],
    ['Cuộn lên', 'Thanh đầu trang chính', 'Banner giải/đội hoặc thanh gọn của trận']
  ] }],
  code: ['js/header.js', 'css/header.css', 'auth.js syncHeader']
});
SH.detailSearch = () => ({
  name: 'Tìm kiếm đội bóng, giải đấu', what: 'Bấm kính lúp hoặc ô tìm kiếm trên máy tính để mở hộp tìm. Chọn một kết quả để mở trang của đội hoặc giải tương ứng.',
  shared: 'Cùng vị trí và phím tắt với Tìm kiếm trang Lịch (CH-11). Khác: kết quả là liên kết sang /doi-bong/… hoặc /giai-dau/…, không lọc danh sách tại chỗ.',
  topicSummary: {
    overview: ['Chuyển nhanh sang trang của một đội hoặc giải khác.'],
    display: [
      'Hộp có ô nhập, phím tắt ⌘ D (Ctrl D trên Windows) và ba nhóm: ★ ĐỘI CỦA TÔI (n), ĐỘI BÓNG PHỔ BIẾN (6, Xem tất cả), GIẢI ĐẤU.',
      'Khi gõ, nhóm thứ hai đổi thành ĐỘI BÓNG (mọi đội khớp). Khi mở, trang bị khoá cuộn.'
    ],
    rule: [
      'Mở bằng nút, ô tìm kiếm trên máy tính hoặc ⌘/Ctrl + K hay D. Lần đầu tải /api/config và /api/teams (“Đang tải...”).',
      'Tìm theo tên, tên khác, quốc gia, không dấu (khớp chuỗi con). Không khớp: “Không tìm thấy đội bóng hoặc giải đấu.” Lỗi: “Chưa tải được dữ liệu. Vui lòng thử lại.”',
      'Mũi tên lên/xuống đi qua kết quả, Enter mở kết quả đầu; Esc hoặc bấm nền để đóng, tiêu điểm trả về nút mở.'
    ]
  },
  code: ['js/header.js openFilterPicker / renderSearch', 'detail HTML #tpl-header-search']
});
window.VNE_SPECS = {
  doc: DOC,
  updated: '23/11/2026',
  risks: {
    'R-04': ['hi', 'Diễn biến, thống kê, đội hình, người ghi bàn ở trang trận là dữ liệu mô phỏng do máy chủ tự sinh.'],
    'R-10': ['mid', 'Danh sách yêu thích hiện lưu trong trình duyệt bằng localStorage. MyVnE chưa có phần máy chủ để đồng bộ danh sách giữa các thiết bị.'],
    'R-16': ['hi', 'Tổng thuật dùng một bài mẫu cố định cho mọi trận.'],
    'R-17': ['mid', 'Tường thuật tự sinh câu từ sự kiện giả; Ý kiến là 3 bình luận mẫu.'],
    'R-18': ['mid', 'Tin trang đội lấp thêm mọi tin thể thao (quần vợt, cờ vua…) khi tin về đội ít.'],
    'R-20': ['lo', 'Đội hình tự điền sơ đồ 4-3-3 / 4-2-3-1 khi nguồn thiếu.'],
    'R-21': ['lo', 'Biểu tượng chia sẻ còn dùng <img>. Lỗi số 0 đầu ở tiêu đề ngày Lịch/Kết quả trang đội đã sửa.'],
    'R-22': ['mid', 'Trang trận tìm tên đội ở bất kỳ vị trí nào trong một từ. Ví dụ, “Anh” khớp cả “nhanh” và “thành”. Cách tìm này khiến trang hiện cả tin không liên quan.'],
    'R-23': ['lo', 'Mùa giải lệch giữa tiêu đề trang (2025/2026) và nội dung (2026/2027).'],
    'R-26': ['hi', 'Hạng 5 Ngoại hạng Anh được ghi là dự Europa League ở trang Giải và Champions League ở trang Trận.'],
    'R-24': ['lo', 'Nút “…” từng mở một hộp trống. Lỗi này đã được sửa. Thông báo bộ lọc vẫn che thanh ngày.']
  },
  pages: [
    {
      key: 'lich', name: 'Lịch thi đấu · Kết quả · Live', id: 'LTD-01',
      match: /^\/($|lich-thi-dau|ket-qua|live)/,
      readingGuide: [
        { key: 'match-order', summary: 'Tra trận nào xuất hiện và thứ tự hiển thị theo tab hoặc bộ lọc.',
          related: ['day', 'featured', 'favorite-group', 'league-group', 'row', 'live-list', 'schedule-feedback', 'more-results'] },
        { key: 'rail-leagues', summary: 'Nắm phạm vi danh sách khi chọn một giải hoặc quay về Tất cả trận.',
          related: ['rail', 'rail-all', 'rail-league-row'] },
        { key: 'datebar', label: 'Thanh ngày và bộ lọc', summary: 'Mở ở Hôm nay. Cuộn lên xem Hôm qua, cuộn xuống xem các trận sắp tới. Thanh ngày tự chọn ô tương ứng.',
          related: ['modes', 'controls', 'calendar', 'chips', 'filter-panel'] },
        { key: 'rail-teams', label: 'Thêm và quản lý đội yêu thích',
          summary: 'Nắm luồng theo dõi, đăng nhập, sắp xếp đội và dùng danh sách yêu thích để lọc lịch.',
          related: ['rail-fav-head', 'rail-team-row', 'fav-manager', 'fav-manager-login', 'rail-settings', 'rail-more-teams', 'favorite-overflow', 'toast'] }
      ],
      what: 'Danh sách trận theo ngày của mọi giải trong cấu hình. Ba chế độ Lịch, Kết quả, Trực tiếp dùng chung một trang và một bộ lọc.',
      rules: ['Trang luôn mở ở Hôm nay. Ngày và giờ của mọi người đọc đều tính theo giờ Việt Nam (GMT+7).', 'Khi chưa lọc, Lịch thi đấu hiện Hôm qua, Hôm nay và các ngày sắp tới có trận. Kết quả hiện Hôm nay và tất cả các ngày trước đó có kết quả.', 'Máy chủ tạo sẵn danh sách ngày đầu để máy tìm kiếm đọc được.'],
      regions: [
        {
          key: 'top-ad', sel: '.ltd-top-ad', name: 'Quảng cáo Masthead', id: 'CH-10', status: 'ok',
          what: 'Khối quảng cáo đầu trang Lịch và Kết quả, chỉ có trên điện thoại.',
          topicSummary: {
            overview: ['Vị trí quảng cáo Masthead trên điện thoại. Người đọc không thao tác trong vùng này.'],
            display: [
              'Từ 768px trở xuống: nằm trên thanh đầu trang, rộng hết màn hình, tỷ lệ 2:1 (khung 375px cao khoảng 188px), cuộn đi cùng trang.',
              'Trên 768px: ẩn hoàn toàn; quảng cáo máy tính nằm ở ô 300×600 cột phải.'
            ],
            rule: [
              'Đang là khung giữ chỗ có nhãn “Ads Masthead”, chưa nạp mã quảng cáo.',
              'Khi mở trang và cần cuộn tới một ngày, điện thoại có Masthead sẽ ẩn thanh đầu trang trước để tính đúng vị trí dừng dưới cụm điều khiển.'
            ]
          },
          mobile: 'Chỉ có trên điện thoại (≤768px), tỷ lệ 2:1, cuộn cùng trang.',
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
              'Trên điện thoại, Header cuộn cùng trang. Cụm điều khiển lịch bám mép trên khi Header ra khỏi màn hình.'
            ] }
          ],
          topicSummary: {
            overview: [
              ['Dùng chung cho ', { label: 'Lịch thi đấu', href: '/lich-thi-dau?specs=0' }, ' và ', { label: 'Kết quả', href: '/ket-qua?specs=0' }, '. Mục đang xem được in đậm.'],
              'Có ba tiện ích: Tìm kiếm đội hoặc giải, Tài khoản và Thông báo.'
            ],
            display: [
              'Nằm ở đầu trang. Logo và điều hướng ở trái, ba nút tiện ích ở phải.',
              'Từ 640px trở xuống dùng logo thu gọn. Từ 414px trở xuống ẩn mục Thể thao. Trên điện thoại, thanh đầu trang cuộn cùng trang.'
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
              'Khách bấm Tài khoản để mở hộp đăng nhập mô phỏng. Sau khi đăng nhập, nút hiện chữ cái đầu của tên, dùng email khi thiếu tên, và mở menu tài khoản khi bấm.',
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
          mobile: 'Từ 640px trở xuống dùng biểu trưng VnExpress thu gọn. Từ 414px trở xuống ẩn mục Thể thao. Trên điện thoại, Header cuộn đi cùng trang.',
          code: ['index.html .ltd-site-header', 'app.js switchMode / openFilterPicker', 'auth.js syncHeader', 'css/header.css']
        },
        {
          key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', name: 'Tìm kiếm đội bóng, giải đấu', id: 'CH-11', status: 'ok',
          what: 'Nút kính lúp ở Header mở hộp tìm đội bóng hoặc giải đấu để lọc danh sách trận ngay trên trang đang xem.',
          topicSummary: {
            overview: [
              'Tìm một đội hoặc một giải rồi lọc danh sách trận ngay trên chế độ đang xem (Lịch, Kết quả hoặc Live).',
              'Mở bằng kính lúp, ô tìm trên thanh đầu trang máy tính hoặc phím ⌘/Ctrl + K hay D.'
            ],
            display: [
              'Trên máy tính có ô “Tìm đội, giải đấu” kèm phím tắt ⌘ D; ô này ẩn khi cột lọc trái đang hiện. Trên điện thoại chỉ có nút kính lúp.',
              'Hộp tìm có tiêu đề, nút Đóng, ô nhập và gợi ý: Đội của tôi, Đội bóng phổ biến (6 đội), Giải đấu (6 giải). Hai nhóm sau có Xem tất cả / Thu gọn.',
              'Từ 640px trở xuống, hộp tìm mở từ mép dưới màn hình và có tiêu đề cùng nút Đóng.'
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
              'Trong chế độ Specs, đưa chuột lên kính lúp để thấy nhãn CH-11. Bấm hoặc chạm để mở ngay hộp tìm kiếm. Khi đóng hộp, bảng CH-11 vẫn mở.'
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
              'Từ 640px trở xuống, hộp tìm kiếm mở từ mép dưới màn hình và có tiêu đề cùng nút Đóng.',
              [{ label: 'Mở hộp tìm kiếm để thử', href: '/lich-thi-dau?search=1&specs=0' }, '. Gõ PSG, rồi chọn đội để kiểm tra danh sách trận. Mở lại và gõ C1 để thử lọc theo giải.']
            ] },
            { title: 'Tài liệu cho DEV', items: [
              [{ label: 'Hướng dẫn duy trì Specs trong repo', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/docs/SPECS-HUONG-DAN.md' }],
              [{ label: 'Mã mở hộp và xếp kết quả trong app.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/js/app.js#L1653-L1869' }],
              [{ label: 'Mã dựng danh mục đội trong server.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/server.js#L472-L530' }]
            ] }
          ],
          mobile: 'Chạm kính lúp để mở hộp tìm kiếm. Từ 640px trở xuống, hộp mở từ mép dưới màn hình và có tiêu đề cùng nút Đóng.',
          code: ['index.html .ltd-header-search-mobile / #modal-filter-picker', 'app.js ensureAllTeams / searchEntities / renderFilterPickerOptions', 'server.js HOT_TEAMS / LEAGUES / GET /api/teams', 'dev-specs.js swallow']
        },
        {
          key: 'modes', sel: '.ltd-controls .vne-schedule-heading', name: 'Tab chế độ', id: 'LTD-01', status: 'ok',
          what: 'Hai tab Lịch thi đấu và Kết quả ở đầu cụm điều khiển. Nút Live cạnh Tuỳ chọn xem lọc các trận đang diễn ra.',
          topicSummary: {
            overview: [],
            display: [
              ['Thanh trên hiện Lịch thi đấu và Kết quả. Trang Live có địa chỉ riêng. ', a('Xem Live mô phỏng trên localhost', 'http://localhost:3001/live?demo-live=1&spec=live-list'), '.'],
              'Tab đang chọn in đậm. Các tab còn lại dùng màu chữ nhạt hơn.',
              'Cụm tab, thanh ngày và hàng lọc ghim ở mép trên khi cuộn. Điện thoại (≤768px) dùng nút cao thấp hơn nhưng giữ cỡ chữ.'
            ],
            rule: [
              'Đổi giữa Lịch thi đấu và Kết quả: đổi URL và tiêu đề, về Hôm nay, cuộn lên đầu và giữ bộ lọc đội hoặc giải.',
              'Khi không có trận đang đá, Live hiện thông báo và các trận sắp diễn ra nếu có.',
              'Dùng nút Quay lại hoặc Tiến tới của trình duyệt để trở về chế độ đã xem.'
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
              'Live hiện các trận đang đá hôm nay. Trong Đội yêu thích, Trận nổi bật và danh sách còn lại, trận bắt đầu muộn nhất đứng trước. Mỗi trận ngoài hai nhóm ưu tiên có một khối riêng ghi tên giải.',
              'Live ẩn thanh ngày và hiện tiêu đề “Các trận đang diễn ra hôm nay, dd/mm”.',
              'Sau khi Lịch hoặc Kết quả vẽ xong (không lọc, không bật Tiết kiệm dữ liệu), trang tải ngầm dữ liệu của tab còn lại. Dữ liệu dùng lại trong 60 giây.'
            ] },
            { title: 'Tự làm mới', items: [
              'Mỗi 30 giây khi tab trình duyệt đang hiện: Lịch/Kết quả tải lại nếu dữ liệu đã cũ 60 giây hoặc đã sang ngày mới, giữ vị trí đọc. Live tải lại mỗi 30 giây.',
              'Mỗi 2 giờ tải lại toàn bộ danh sách. Số trận Live được kiểm lại sau mỗi lần tải.'
            ] }
          ],
          code: ['index.html .ltd-mode-tabs', 'app.js detectInitialMode / switchMode / updateModeUI', 'app.js checkLiveMatches / renderLiveTab', 'app.js initApp (setInterval 30 giây, 2 giờ)']
        },
        {
          key: 'datebar', sel: '.ltd-controls .vne-date-nav-bar', name: 'Thanh ngày', id: 'LTD-05', status: 'ok',
          what: 'Thanh ngày cho biết đang xem trận của ngày nào và cho phép chuyển nhanh đến một nhóm ngày trong Lịch thi đấu hoặc Kết quả.',
          topicSummary: {
            overview: [
              'Mở trang Lịch thi đấu hoặc tải lại (F5): mặc định chọn ô Hôm nay và bắt đầu ở nhóm trận Hôm nay.',
              'Cuộn lên để xem các trận hôm qua.',
              'Cuộn xuống để xem các trận hôm nay và các ngày tiếp theo.',
              'Khi cuộn sang nhóm ngày khác, thanh ngày tự chuyển trạng thái đang chọn sang ô của ngày đó.'
            ],
            display: [
              'Mỗi ô: nhãn Hôm qua, Hôm nay, Ngày mai hoặc tên thứ, dòng dưới d/m bỏ số 0. Ô đang xem có nền đỏ.',
              'Trong Lịch thi đấu, các ngày sắp tới nằm bên phải Hôm nay. Trong Kết quả, các ngày đã qua nằm bên trái Hôm nay.',
              'Trên máy tính, bấm mũi tên để xem thêm ngày. Trên điện thoại, vuốt ngang ngay trên hàng ô ngày. Biểu tượng lịch nằm ở cuối thanh.'
            ],
            rule: [
              'Thanh ngày chỉ hiện những ngày có trận trong danh sách đang xem. Nếu chưa lọc đội hoặc giải, ô Hôm nay luôn hiện.',
              'Bấm một ô ngày để cuộn tới các trận của ngày đó.',
              'Khi nhóm ngày đang xem thay đổi, ô tương ứng chuyển sang nền đỏ. Ví dụ: Hôm nay → Hôm qua khi cuộn lên, Hôm nay → Ngày mai khi cuộn xuống.',
              ['Bấm biểu tượng lịch để mở ', a('Tuỳ chọn xem', '/lich-thi-dau?spec=calendar'), '.']
            ]
          },
          detail: [
            { title: 'Nguồn và thứ tự ngày', items: [
              'Ngày lấy từ ngày thi đấu theo giờ Việt Nam (GMT+7) trong dữ liệu trận của chế độ và bộ lọc đang dùng. Mỗi ngày chỉ có một ô.',
              'Lịch thi đấu mặc định hiện Hôm qua nếu có trận, luôn có Hôm nay, rồi các ngày tới có trận. Dải ngày tăng dần từ trái sang phải.',
              'Kết quả lấy mọi ngày có kết quả trong dữ liệu. Khi không lọc luôn có thêm Hôm nay. Dải ngày đặt ngày cũ bên trái, ngày mới bên phải và mở ở đầu bên phải.',
              'Khi lọc đội hoặc giải, chỉ hiện ngày có trận khớp bộ lọc. Luồng lọc đội có thể giữ ngày mà bộ lọc đang nhắm tới.',
              'Ngày liền trước và liền sau Hôm nay dùng nhãn Hôm qua và Ngày mai khi có trong dải. Các ngày khác dùng tên thứ. Dòng dưới theo dạng ngày/tháng, bỏ số 0 đầu, ví dụ 5/1.'
            ] },
            { title: 'Chọn ngày và đồng bộ cuộn', items: [
              'Bấm ngày đã có nhóm trong timeline để cuộn tại chỗ. Tiêu đề ngày dừng dưới cụm điều khiển đang ghim, theo chiều cao thực tế của cụm.',
              'Nếu nhóm chưa có sẵn cho trạng thái đang xem, tải dữ liệu cần thiết. Chọn ngày ngoài khoảng hiện có trong nút lịch sẽ chuyển sang xem riêng ngày đó.',
              'Khi người đọc cuộn dọc ở chế độ xem theo ngày, nhóm ngày ngay dưới cụm điều khiển cố định quyết định ô đang chọn. Ô đang xem có aria-current="date" và aria-pressed="true".',
              'Mũi tên trái/phải trượt mỗi lần 140 px. Mũi tên phải ẩn khi đã tới cuối dải. Mũi tên trái chỉ hiện khi dải đã trượt đủ để ô đầu lệch khỏi mép trái hơn 40 px.',
              'Khi timeline chưa có dữ liệu, thanh ngày hiện các ô giữ chỗ và đặt aria-busy="true".',
              ['Nút lịch có đặc tả riêng tại ', { label: 'LTD-12 · Tuỳ chọn xem', href: '/lich-thi-dau?spec=calendar' }, '.']
            ] },
            { title: 'Vị trí thanh ngày khi cuộn', items: [
              'Trên máy tính, thanh ngày có thể để lộ một phần ô ngày trước đó để cho biết còn ngày ở bên trái.',
              'Trên điện thoại, nếu đủ chỗ, thanh ngày hiện trọn ô ngay trước ngày đang xem.',
              'Thanh ngày ghim cùng cụm điều khiển. Hàng bộ lọc có thể thu gọn khi cuộn xuống và hiện lại khi cuộn lên.'
            ] }
          ],
          technical: [
            { title: 'Dữ liệu và mẫu HTML', items: [
              [{ label: 'API dữ liệu Lịch thi đấu', href: '/api/fixtures?view=schedule&match_days=upcoming' }, ' và ', { label: 'API dữ liệu Kết quả', href: '/api/fixtures?view=results&match_days=all' }, '.'],
              [{ label: 'Markup thanh ngày và nút lịch trong index.html', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/index.html#L155-L182' }],
              [{ label: 'Mã dựng dải ngày, chọn ngày và đồng bộ cuộn trong app.js', href: 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/public/js/app.js#L3015-L3471' }]
            ] }
          ],
          mobile: 'Bố cục thanh ngày trên màn hình hẹp áp dụng khi khung trình duyệt rộng tối đa 640 px.',
          code: ['index.html #date-slider-container', 'app.js generateDateTabsCore / scheduleDayDates', 'app.js selectDate / syncScheduleScroll / slideDates', 'css/pages/home.css .vne-date-nav-bar']
        },
        {
          key: 'live-filter', sel: '#ltd-live-filter', name: 'Nút lọc LIVE', id: 'LTD-05', status: 'ok',
          what: 'Bật hoặc tắt bộ lọc trận đang diễn ra ngay trong tab Lịch thi đấu hoặc Kết quả.',
          topicSummary: {
            overview: ['Dùng nút LIVE để chỉ xem các trận đang diễn ra trong tab hiện tại.'],
            display: [
              'Nút nằm cạnh Tùy chọn xem trên thanh ngày. Khi có trận đang diễn ra, nút hiện chấm đỏ. Khi đang lọc, desktop hiện thêm dấu X.',
              'Tên truy cập là “LIVE: chỉ xem trận đang diễn ra” khi tắt và “Bỏ lọc LIVE” khi bật. Trạng thái chọn được phản ánh qua aria-pressed.'
            ],
            rule: [
              'Bấm LIVE để về Hôm nay, bỏ các bộ lọc đội và giải đang chọn, kể cả nhóm yêu thích, rồi chỉ xem trận đang diễn ra. Các ô ngày làm mờ trên thanh ngày không chọn được.',
              'Bấm lại LIVE để bỏ lọc. Thao tác này giữ bộ lọc đội và giải ở trạng thái đã gỡ. Nếu URL vẫn có thông số đội hoặc giải, tải lại trang sẽ áp dụng thông số đó.',
              'Khi LIVE đang bật, chọn đội hoặc áp dụng Ngày, Tuần hay Vòng sẽ tắt LIVE và áp dụng lựa chọn mới. Mở Tùy chọn xem mà chưa chọn thì LIVE vẫn bật.',
              'Nếu không có trận đang diễn ra, danh sách hiện trạng thái rỗng. Khi đang lọc, dữ liệu được làm mới mỗi 45 giây nếu trang đang hiển thị và Tùy chọn xem đang đóng.'
            ]
          },
          taskflow: {
            title: 'Bật hoặc thoát bộ lọc LIVE',
            showSteps: true,
            branchOutcomes: true,
            start: 'Đang xem Lịch thi đấu hoặc Kết quả',
            decision: 'Bạn thao tác thế nào với bộ lọc LIVE?',
            branches: [
              { label: 'Bấm LIVE khi đang tắt', steps: ['Trang về Hôm nay và gỡ bộ lọc đội, giải và nhóm yêu thích.'], outcome: 'Danh sách chỉ hiện trận đang đá.' },
              { label: 'Bấm lại LIVE khi đang bật', steps: ['Trang gỡ bộ lọc LIVE.'], outcome: 'Xem lại danh sách Hôm nay của tab hiện tại.' },
              { label: 'Chọn đội, ngày, tuần hoặc vòng khi LIVE đang bật', steps: ['Trang tắt LIVE và áp dụng lựa chọn.'], outcome: 'Danh sách hiện trận theo bộ lọc mới.' }
            ],
            alternatives: [
              { label: 'Mở rồi đóng Tuỳ chọn xem', text: 'LIVE vẫn bật nếu chưa chọn giá trị.' },
              { label: 'Không có trận đang đá', text: 'Trang hiện trạng thái rỗng của tab đang xem.' }
            ]
          },
          mobile: 'Nút LIVE vẫn nằm trên thanh ngày. Khi đang lọc, nút không hiện dấu X. Chạm lại chữ LIVE để tắt.',
          code: ['index.html #ltd-live-filter', 'app.js setMatchStatus / applyMatchStatus / exitLiveFilter / scheduleLiveRefresh', 'css/pages/home.css #ltd-live-filter']
        },
        {
          key: 'controls', sel: '#ltd-controls', name: 'Cụm điều khiển dính (timeline)', id: 'LTD-05', status: 'ok',
          what: 'Khối gồm tab chế độ, thanh ngày và hàng lọc; dính ở mép trên khi cuộn danh sách trận.',
          topicSummary: {
            overview: ['Giữ thanh ngày và chế độ trong tầm mắt khi cuộn danh sách dài; thanh ngày đổi theo ngày đang đọc.'],
            display: [
              'Trên máy tính: thanh đầu trang cũng dính (cao 49px); cụm nằm cố định dưới thanh đầu trang (top 49px). Cột lọc trái dính cùng mốc.',
              'Điện thoại (≤768px): Masthead và thanh đầu trang cuộn đi; cụm dính sát mép trên (cao khoảng 112px), hàng nút lọc treo bên dưới.',
              'Trên điện thoại, hàng lọc ẩn khi cuộn xuống và hiện lại khi cuộn lên. Trên máy tính, cụm này gồm các tab và thanh ngày.'
            ],
            rule: [
              'Đổi trạng thái chỉ khi đã cuộn cùng chiều ít nhất 28px, tránh nháy khi cuộn nhẹ. Về đầu trang: hiện lại đầy đủ.',
              'Chiều cao cụm luôn cố định (không thu gọn) để danh sách không bị giật; hàng lọc ẩn bằng transform, không đổi bố cục.',
              'Khi cuộn, tên giải nằm ngay bên dưới thanh chọn ngày và bộ lọc.'
            ]
          },
          detail: [
            { title: 'Đồng bộ khi cuộn', flow: true, items: [
              'Khi người đọc cuộn, trang theo dõi hướng cuộn và cộng dồn quãng đường. Ngưỡng để xử lý là 28px.',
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
          mobile: 'Masthead và Header cuộn đi; cụm dính sát mép trên, hàng nút lọc trượt ẩn khi cuộn xuống.',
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
              'Nút biểu tượng lịch nằm cuối thanh ngày. Khi đang xem khác Hôm nay, nút có chấm đỏ và nhãn “Tuỳ chọn xem · Đang lọc theo …”.',
              'Hộp gồm tiêu đề Tuỳ chọn xem, nút ×, ba tab Ngày · Tuần · Vòng, phần nội dung và nút Đặt lại ở đáy.',
              'Trên 768px, hộp mở dưới nút. Từ 768px trở xuống, hộp mở từ mép dưới màn hình và có lớp phủ phía sau. Chiều cao tùy nội dung. Nếu thiếu chỗ, chỉ phần giữa hộp cuộn được.'
            ],
            rule: [
              'Ngày: lưới tháng T2–CN. Chọn ngày có trong dải thì cuộn tới ngày đó; ngày ngoài dải thì xem riêng ngày đó.',
              'Tuần: 6 tuần kèm số trận (Lịch: tuần này và 5 tuần tới; Kết quả: tuần này và 5 tuần trước). Chọn tuần để xem cả tuần.',
              'Vòng: chọn giải rồi chọn vòng. Trang lọc theo giải đó và chỉ hiện trận của vòng đã chọn.',
              'Đặt lại chỉ bật khi đang xem khác Hôm nay. Nếu đang lọc đội hoặc giải, Đặt lại gỡ cả bộ lọc và về Hôm nay.'
            ]
          },
          taskflow: {
            start: 'Bấm nút lịch để mở Tuỳ chọn xem',
            branches: [
              { label: 'Ngày', steps: ['Chọn ngày trên lịch', 'Xem trận của ngày đã chọn'] },
              { label: 'Tuần', steps: ['Chọn tuần hoặc một ngày trong tuần', 'Xem trận của cả tuần'] },
              { label: 'Vòng', steps: ['Chọn giải', 'Chọn vòng đấu'] }
            ],
            finish: 'Hộp đóng, danh sách trận cập nhật',
            alternatives: [
              { label: 'Thoát hộp', text: 'Bấm ngoài hộp, nhấn Esc hoặc dùng nút × trên điện thoại để đóng và giữ cách xem hiện tại.' },
              { label: 'Đặt lại', text: 'Khi đang xem khác Hôm nay, mở lại hộp và bấm Đặt lại để về Hôm nay và gỡ bộ lọc đang dùng.' }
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
            ] }
          ],
          mobile: 'Từ 768px trở xuống, Tuỳ chọn xem là hộp mở từ mép dưới màn hình có tiêu đề, nút × và lớp phủ toàn màn hình.',
          code: ['app.js openCalendar / renderCalendar / calGridBody', 'app.js calWeekListBody / calRoundBody / ensureCalRounds', 'app.js pickCalDay / pickCalWeek / pickCalRound / resetCalView', 'app.js syncCalendarButton']
        },
        {
          key: 'chips', sel: '.ltd-controls .ltd-filter-bar', name: 'Hàng lọc đội và giải', id: 'LTD-08', status: 'ok',
          what: 'Hàng chip dưới thanh ngày để lọc nhanh theo tất cả, đội yêu thích hoặc một giải, kèm nút mở Bộ lọc.',
          topicSummary: {
            overview: [
              'Lọc danh sách trận bằng một chạm: Tất cả, đội yêu thích hoặc một giải nổi bật. Nút Bộ lọc mở hộp tìm đội và giải đầy đủ.',
              'Hiện trên điện thoại và trên máy tính khi cột lọc trái không hiện (màn hẹp hoặc bản classic).'
            ],
            display: [
              'Thứ tự: Tất cả · ★ đội yêu thích · đội đang lọc · các giải · Giải khác (máy tính) hoặc … (điện thoại). Nút Bộ lọc nằm sát mép phải.',
              'Trên máy tính: Ngoại hạng Anh, C1, V-League, La Liga. Trên điện thoại: giải yêu thích trước, rồi Ngoại hạng Anh, C1, V-League, La Liga, Serie A và bổ sung theo cấu hình cho đủ 10 giải.',
              'Hàng treo dưới cụm điều khiển ghim, trượt ẩn khi cuộn xuống và hiện lại khi cuộn lên. Trên điện thoại, vuốt ngang; nút đang chọn tự trượt vào tầm nhìn, cách mép 16px.'
            ],
            rule: [
              'Chọn một giải để lọc lịch và cuộn đến ngày có trận gần nhất. Trang báo đang lọc theo giải nào. Bấm × để bỏ lọc.',
              '★: chưa có đội yêu thích thì mở hộp chọn đội (Trên điện thoại: hộp Đội bóng). Có đội thì bật hoặc tắt lọc cả nhóm đội yêu thích.',
              'Trên điện thoại: tối đa 3 logo đội yêu thích để lọc riêng từng đội (nền đỏ khi chọn). Nút số mở hộp Đội yêu thích từ mép dưới màn hình có đủ danh sách và nút Thêm & quản lý đội yêu thích.',
              ['Nút Bộ lọc mở hộp tìm và chọn đội, giải. Lọc một đội ngoài danh sách yêu thích trên điện thoại sẽ cuộn hàng nút lọc về đầu. ', a('Thử trên Lịch', '/lich-thi-dau?specs=0'), '.']
            ]
          },
          display: [
            { title: 'Thành phần và trạng thái', items: [
              'Tất cả: icon danh sách, active khi không lọc giải, đội hoặc nhóm yêu thích.',
              'Desktop ★: biểu tượng sao, số đội yêu thích; nhãn “Chọn đội yêu thích”, “Lọc N đội yêu thích” hoặc “Bỏ lọc đội yêu thích”.',
              'Mobile ★: nút sao nền đỏ khi lọc cả nhóm, nền đỏ nhạt khi đang lọc một đội yêu thích. Logo đội dùng tối đa 3 đội đầu theo thứ tự người dùng.',
              'Đội đang lọc (khi lọc nhiều đội ngoài nhóm ★): tối đa 3 chip logo có ✕; đội thứ 4 trở đi nằm trong hộp mở từ nút …',
              'Giải: logo và tên; C1, V-League có logo thu gọn riêng; Ngoại hạng Anh hiện NHA ở dạng rút gọn. Giải đang lọc ngoài top 10 (mobile) chen vào đầu.',
              'Giải khác (desktop): droplist có ô Tìm giải đấu, phím mũi tên và Enter. Khi đang lọc một giải ngoài hàng, chip này hiện logo, tên và ✕.'
            ] },
            { title: 'Breakpoint thực tế', items: [
              'Trên điện thoại: ≤768px (filterIsMobile). Hàng treo dưới thanh dính bằng position: absolute.',
              'Desktop 769px trở lên: hàng chỉ hiện khi html[data-filter-layout="classic"] hoặc khi cột chính hẹp hơn 700px. Bản v2 cột rộng thay hàng này bằng cột lọc trái.',
              'Dải chip cũ #mobile-league-chips-container vẫn được dựng nhưng luôn ẩn bằng CSS; không dùng để soi.'
            ] }
          ],
          detail: [
            { title: 'Hộp Bộ lọc (#ltd-team-filter)', items: [
              'Desktop chưa gõ: Đội yêu thích (kéo thả để sắp xếp), Đội phổ biến 10 đội (gập còn 5, nút “Xem thêm N đội”) và Tất cả giải đấu.',
              'Mobile chưa gõ: Đội bóng gồm đội yêu thích và 15 đội gợi ý (gập còn 3 khi có hơn 3 đội yêu thích), Giải đấu 10 giải đầu (giải yêu thích trước) và nút Xem để mở toàn bộ giải.',
              'Đội gợi ý: 15 đội HOT theo thứ tự biên tập, sau đó các đội nổi tiếng có trong danh mục (Napoli, Roma…).',
              'Khi gõ: nhóm Giải đấu · N, Đội bóng · N (40 đội mỗi lần, có nút xem thêm) và “Đội thuộc {giải}” khi chỉ 1–2 giải khớp. Không khớp: “Không tìm thấy đội phù hợp.”',
              'Khi người đọc chọn một đội hoặc giải, trang đóng hộp và lọc ngay. Hộp có tiêu đề và nút Đóng. Trên điện thoại, hộp mở từ mép dưới, rộng bằng màn hình và khóa cuộn trang phía sau.'
            ] },
            { title: 'Đội yêu thích và đăng nhập', items: [
              'Khách bấm sao để theo dõi đội hoặc giải sẽ mở hộp đăng nhập. Đăng nhập xong, thao tác đang chờ được áp dụng.',
              'Bỏ theo dõi hiện thông báo có Hoàn tác. “Xoá tất cả” trong Quản lý đội yêu thích cũng có Hoàn tác.',
              'Dữ liệu yêu thích đang lưu demo ở localStorage (vne_fav_teams, vne_fav_leagues); chưa đồng bộ tài khoản.'
            ] },
            { title: 'Dữ liệu và ngày sau khi lọc', items: [
              [a('Lọc đội ở Lịch', '/api/fixtures?view=schedule&match_days=all&team_ids=529'), ' dùng team_ids (tối đa 100 đội); ', a('lọc giải', '/api/fixtures?view=schedule&match_days=all&league_id=39'), ' dùng league_id. Kết quả dùng view=results.'],
              'Lịch có lọc chỉ giữ trận đang đá hoặc chưa đá từ Hôm nay. Không có trận Hôm nay thì chọn ngày có trận gần nhất phía sau.',
              'Trang lưu tạm kết quả của mỗi tổ hợp bộ lọc trong 60 giây. Nếu yêu cầu tải dữ liệu báo lỗi, trang xóa mục đó khỏi bộ nhớ tạm để lần sau tải lại.',
              'Bấm lại nút chọn giải đang chọn trong 450 ms (nhấp đúp) cũng bỏ lọc.'
            ] }
          ],
          mobile: 'Cuộn ngang. ★ kèm tối đa 3 logo đội yêu thích và nút số đội còn lại. Nút Bộ lọc thay cho cột lọc trái.',
          risks: ['R-24', 'R-10'],
          code: ['index.html .ltd-filter-bar / #league-tabs / #ltd-team-filter', 'app.js renderLeagueTabs / renderMobileFavoriteControls / renderTeamStrip', 'app.js selectLeagueTab / toggleFavoritesFilter / applyTeamIds', 'app.js openTeamFilter / teamFilterGroups / renderTeamFilter', 'css/pages/home.css .ltd-filter-bar']
        },
        {
          key: 'rail', sel: '#ltd-rail', name: 'Cột lọc trái', id: 'RL-01', status: 'ok',
          what: 'Cột trái trên máy tính rộng để tìm và lọc theo đội hoặc giải mà không mở hộp thoại.',
          topicSummary: {
            overview: [
              'Tìm và lọc ngay trong cột: Tất cả trận, nhóm Đội bóng và toàn bộ Giải đấu. Dùng chung trạng thái lọc với hàng nút lọc và hộp Bộ lọc.',
              'Mỗi giải và đội kèm số trận hoặc trận tới để người đọc biết nơi có dữ liệu trước khi bấm.'
            ],
            display: [
              'Cột lọc nằm bên trái danh sách trên màn hình đủ rộng và giữ nguyên vị trí khi cuộn.',
              'Thứ tự: ô tìm (phím /), Tất cả trận (Kết quả: Tất cả kết quả), Đội bóng, danh sách đội, Giải đấu.',
              'Khi cột trái hiện, thanh đầu trang ẩn ô tìm kiếm trên máy tính; hàng nút chọn giải dưới thanh ngày cũng ẩn.'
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
              'Từ 769px nhưng cột chính dưới 700px, cột trái ẩn và hàng nút chọn giải hiện lại.'
            ] }
          ],
          mobile: 'Không có. Mobile dùng hàng nút lọc và hộp Bộ lọc.',
          code: ['home-rail.js render / computeStats / renderResults', 'home-rail.js railPickAll / railPickLeague / railPickTeam', 'css/pages/home-rail.css @container ltd-col (min-width: 700px)', 'js/core/filter-layout.js']
        },
        {
          key: 'rail-search', sel: '#ltd-rail > .ltd-rail-search', name: 'Tìm giải đấu, đội bóng', id: 'RL-01', status: 'ok',
          what: 'Tìm đội bóng hoặc giải đấu để lọc danh sách trận trên Lịch thi đấu và Kết quả.',
          topicSummary: {
            overview: ['Gõ tên đội hoặc giải ngay trong cột lọc trái. Kết quả cập nhật theo từ khóa đang nhập.'],
            display: [
              'Ô tìm nằm đầu cột trái, có icon kính lúp và gợi ý phím /. Khi có nội dung, hiện nút Xoá.',
              'Khi tìm, danh sách thường nhường chỗ cho nhóm Giải đấu và Đội bóng. Nhóm không có kết quả được ẩn.'
            ],
            rule: [
              'Hiện tối đa 5 giải và 8 đội. Nếu chưa có kết quả trong lúc tải danh mục đội, hiện “Đang tải danh sách đội...”. Nếu không khớp, hiện “Không tìm thấy giải hoặc đội phù hợp.”',
              'Bấm hoặc nhấn Enter trên kết quả để lọc. Ô tìm được xoá và cột trở lại danh sách thường.',
              'Đội vừa chọn lên đầu mục Đội bóng cho cả khách và người đã đăng nhập. Vị trí này giữ đến khi chọn đội khác qua tìm kiếm hoặc tải lại trang.'
            ]
          },
          detail: [
            { title: 'Bàn phím', items: [
              'Nhấn / để đưa tiêu điểm vào ô tìm. Nhấn mũi tên xuống để tới kết quả đầu tiên, hoặc Enter ngay trong ô tìm để áp dụng kết quả đầu tiên.',
              'Nhấn Esc hoặc nút Xoá để bỏ từ khoá và hiện lại danh sách thường.'
            ] }
          ],
          mobile: 'Ô này chỉ hiện khi có cột lọc trái. Trên điện thoại, dùng nút tìm đội hoặc giải trong hàng bộ lọc.',
          code: ['index.html #ltd-rail-q / #ltd-rail-results', 'home-rail.js setQuery / renderResults / railPickTeam', 'app.js searchEntities / applyTeamIds']
        },
        {
          key: 'rail-all', sel: '#ltd-rail-quick > .ltd-rail-item:first-child', name: 'Tất cả trận', id: 'RL-01', status: 'ok',
          what: 'Bấm mục đầu cột trái để bỏ tất cả bộ lọc và xem mọi trận của chế độ hiện tại.',
          topicSummary: {
            overview: ['Một chạm để quay về danh sách đầy đủ sau khi đã lọc đội hoặc giải.'],
            display: [
              'Icon danh sách, nhãn “Tất cả trận” (Kết quả: “Tất cả kết quả”), mũi tên phải. Số bên phải: số trận của ngày đang xem.',
              'Dòng phụ “Mọi giải · {Hôm nay | Hôm qua | Ngày mai | d/m}” theo ngày đang đọc; khi có trận đang đá dòng phụ để trống.',
              'Khi xem tất cả trận, mục này có nền đỏ nhạt và vạch đỏ bên trái.'
            ],
            rule: [
              'Khi bấm, trang cuộn ngay về đầu danh sách. Trang bỏ bộ lọc giải, đội, nhóm yêu thích, tìm kiếm, tuần hoặc vòng và xóa nội dung ô tìm ở cột trái. Sau đó trang chọn Hôm nay và tải lại danh sách.',
              'Số trận và ngày đếm trên toàn bộ dữ liệu của chế độ, không theo bộ lọc; đổi khi người đọc cuộn sang ngày khác.',
              ['Khi bỏ lọc, trang đóng thông báo “Đang lọc theo …”. ', toastSpecLink, '.']
            ]
          },
          detail: [
            { title: 'Nguồn số liệu', items: [
              [a('Lịch', '/api/fixtures?view=schedule&match_days=upcoming'), ' hoặc ', a('Kết quả', '/api/fixtures?view=results&match_days=all'), ', dùng chung dữ liệu lưu tạm trong 60 giây với danh sách.'],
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
              'Biểu tượng sao (đặc khi đã có đội yêu thích, rỗng khi chưa), nhãn “Đội bóng”. Chưa có đội: dòng phụ “Bấm ★ để theo dõi đội”, mục bị khoá (disabled).',
              'Có đội: có mũi tên phải. Đang lọc cả nhóm: nền chọn. Đang lọc một đội trong nhóm: mục cha có kiểu “con đang chọn”.',
              'Góc phải: nút icon lọc 40×40 “Quản lý đội yêu thích” (vùng riêng).'
            ],
            rule: [
              'Bấm khi có đội và chưa lọc nhóm: cuộn về đầu, lọc theo toàn bộ đội yêu thích (thông báo “Đang lọc theo đội yêu thích”), giữ ngày đang xem.',
              'Bấm khi đang lọc nhóm: không làm gì (bỏ lọc bằng Tất cả trận).',
              'Chưa đăng nhập: hiện 5 đội gợi ý. Bấm sao để theo dõi sẽ mở hộp đăng nhập. Đăng nhập thành công thì trang tự theo dõi đội vừa chọn.',
              'Đã đăng nhập nhưng chưa theo dõi đội nào: vẫn hiện 5 đội gợi ý. Bấm sao để thêm đội ngay.',
              'Đã đăng nhập và có đội yêu thích: hiện đội đã theo dõi trước theo thứ tự đã sắp xếp. Nếu còn chỗ, thêm đội gợi ý để đủ 5 hàng. Bấm tiêu đề “Đội bóng” để lọc theo toàn bộ đội đã theo dõi.',
              ['Có hơn 5 đội yêu thích: nút “Mở rộng (N)” hiện N đội còn lại. Bấm “Thu gọn” để về 5 đội đầu và giữ nguyên thứ tự. Xem ', a('quy tắc danh sách đội', '/lich-thi-dau?spec=rail-teams&spec-detail=rule'), '.']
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
            display: ['Nút vuông 40px có biểu tượng bộ lọc. Khi rê chuột, nút hiện nhãn “Quản lý đội yêu thích”.'],
            rule: [
              'Bấm nút để mở Quản lý yêu thích ở tab Đội bóng. Hộp tải danh sách đội và tạm khóa cuộn trang phía sau.',
              'Đang lọc một giải: nút chọn giải đó được chọn sẵn để gợi ý đội của giải. Đóng hộp: tiêu điểm trở lại nút này.',
              'Không cần đăng nhập để mở; cần đăng nhập để theo dõi (xem luồng ở vùng Popup “Đội bóng”).'
            ]
          },
          code: ['index.html #tpl-rail-head-settings', 'home-rail.js openFavManager("team")']
        },
        {
          key: 'rail-teams', sel: '#ltd-rail-fav-list', name: 'Đội bóng (cột trái)', id: 'RL-02', status: 'ok',
          what: 'Danh sách đội dưới mục Đội bóng: đội gợi ý cho khách, đội yêu thích cho người đã đăng nhập.',
          topicSummary: {
            overview: [
              'Lọc nhanh theo một đội và quản lý đội yêu thích ngay trên cột trái.'
            ],
            display: [
              ['Mặc định, nếu chưa theo dõi đội nào, trang chọn ngẫu nhiên 5 trong ', a('15 đội gợi ý', '/api/config'), ' mỗi lần tải trang.'],
              'Đã đăng nhập và có đội: đội yêu thích đứng trước theo thứ tự đã sắp xếp. Nếu chưa đủ 5 đội, điền các hàng còn lại bằng đội gợi ý. Chỉ hàng đã theo dõi có tay nắm kéo. Có hơn 5 đội yêu thích thì dùng “Mở rộng (N)” / “Thu gọn”.',
              'Mỗi hàng có logo, tên đội, sao theo dõi và mũi tên mở trang đội. Chỉ hiện dòng phụ khi đội đang đá. Cuối danh sách luôn có nút “Xem thêm đội”.'
            ],
            rule: [
              'Bấm hàng: lọc đội đó (bấm lại để bỏ). Trong danh sách yêu thích, bấm lại đội đang chọn sẽ quay về lọc cả nhóm.',
              ['Bấm sao để thêm hoặc bỏ theo dõi. Khách cần đăng nhập trước. Thông báo có nút Hoàn tác. ', { ...a('Xem luồng theo dõi đội bóng', '/lich-thi-dau?spec=rail-teams&spec-detail=flow'), inlineTopic: 'flow' }, '.'],
              'Đưa đội hay xem lên đầu để dễ lọc. Cột trái hiện 5 đội đầu khi thu gọn. Bản hiện tại lưu thứ tự trên trình duyệt.'
            ]
          },
          detail: [
            { title: 'Khi đã theo dõi: máy tính và điện thoại', items: [
              'Desktop (cột trái, màn ≥ khoảng 1.060px): kéo thả bằng chuột hoặc Alt + ↑/↓ trên hàng; đích thả có viền; chỉ đổi chỗ trong nhóm đội (không kéo sang nhóm giải).',
              'Mở rộng (N): hiện toàn bộ đội trong cột, tiêu điểm vào đội thứ 6; Thu gọn: quay về 5 đội, tiêu điểm về nút.',
              'Mobile không có cột trái. Đội yêu thích hiện ở hàng nút lọc (★ + tối đa 3 logo + nút số đội còn lại) và trong hộp Bộ lọc nhóm Đội bóng (gập còn 3, “Xem thêm N đội”).',
              'Trên điện thoại, bấm “Sắp xếp” trong hộp Quản lý yêu thích. Dùng nút Đưa lên đầu, ↑ hoặc ↓ ở mỗi hàng, rồi bấm “Xong sắp xếp”.'
            ] },
            { title: 'Hoàn tác khi bỏ theo dõi', items: [
              'Hoàn tác trả đội về vị trí cũ. Nếu đang lọc theo Đội yêu thích và vừa bỏ đội cuối, thao tác này cũng khôi phục bộ lọc.'
            ] }
          ],
          taskflow: {
            title: 'Cách thêm đội vào danh sách yêu thích',
            showSteps: true,
            showConnectors: true,
            decision: 'Bạn đã đăng nhập?',
            start: 'Bấm sao hoặc “Theo dõi”',
            branches: [
              { label: 'Đã đăng nhập', steps: ['Trang lưu đội ngay.'] },
              { label: 'Chưa đăng nhập', steps: ['Chọn “Đăng nhập để theo dõi”.', 'Đăng nhập thành công, trang tự lưu đội.'] }
            ],
            finishIcons: ['Star__Regular__16', 'Star__Filled__16'],
            finish: 'Sao rỗng chuyển thành sao đặc. Đội xuất hiện trong danh sách yêu thích.',
            alternatives: [
              { label: 'Đóng hộp đăng nhập', text: 'Quay lại nơi vừa bấm. Đội chưa được theo dõi.' },
              { label: 'Thông tin đăng nhập chưa hợp lệ', text: 'Trang báo lỗi ngay tại bước đang nhập. Kiểm tra và thử lại.' },
              { label: 'Đội đã được theo dõi', text: 'Bấm sao đặc hoặc “Bỏ theo dõi” để gỡ đội khỏi danh sách.' },
              { label: 'Bản đang xem dùng đăng nhập mô phỏng', text: 'Luồng dùng đăng nhập mô phỏng. Danh sách yêu thích được lưu trong trình duyệt.' }
            ]
          },
          mobile: 'Dùng nút sao và các logo đội ở hàng bộ lọc. Trong hộp Đội yêu thích, chọn Thêm & quản lý đội yêu thích.',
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
              'Hộp hiện: Đội đang theo dõi · N (hoặc lời mời đăng nhập khi trống) và danh sách Thêm đội yêu thích với nút chọn giải (Đề xuất + 28 giải).',
              'Khác nút “Mở rộng (N)”: nút đó chỉ mở rộng danh sách đội yêu thích tại chỗ.'
            ]
          },
          code: ['index.html #tpl-rail-fav-sub (.ltd-rail-open)', 'home-rail.js openFavManager("team")']
        },
        {
          key: 'fav-manager', sel: 'dialog[open] #ltd-fav-manager-panel', name: 'Popup "Đội bóng"', id: 'RL-04', status: 'ok',
          what: 'Hộp thoại quản lý đội và giải yêu thích: tìm, thêm, bỏ, sắp xếp, lọc.',
          topicSummary: {
            overview: ['Nơi để thêm, bỏ, sắp xếp đội và giải yêu thích, hoặc lọc ngay theo một đội/giải.'],
            display: [
              'Tiêu đề “Đội bóng”, nút X và ô tìm kiếm. Ở màn Đội bóng có thêm nút chọn giải để giới hạn đội gợi ý.',
              'Trong “Đội đang theo dõi · N”, mỗi hàng có biểu tượng để kéo, logo, tên đội và sao đặc để bỏ theo dõi. Thiếu logo thì hiện chữ cái đầu. Nếu có hơn 3 đội, danh sách thu gọn và có nút “Xem thêm N đội”. Từ 2 đội trở lên, hộp hiện gợi ý “Kéo biểu tượng chấm để đổi thứ tự”.',
              'Danh sách đội bóng: tab Đề xuất đứng đầu, tiếp theo là NHA, C1, V-League, La Liga và các giải còn lại theo thứ tự từ /api/config (mảng LEAGUES trong server.js). Cuộn dải tab sang trái hoặc phải. Chọn một giải để lọc danh sách đội có thể thêm theo giải đó.',
              'Mỗi hàng đội có logo và tên bên trái. Bấm tên hoặc logo để lọc lịch theo đội. Bên phải có “Xem thêm” dẫn tới trang đội và sao rỗng để theo dõi. Chân hộp có Đóng, Lọc theo đội yêu thích hoặc Xong tùy ngữ cảnh.'
            ],
            rule: [
              'Khi danh sách trống, khách thấy lời mời đăng nhập. Nếu đã đăng nhập, phần đội hiện “Chọn đội bóng bạn muốn theo dõi.” và phần giải hiện “Chọn giải đấu bạn muốn theo dõi.”',
              ['Tab Đề xuất lấy nhóm HOT từ hotTeams của /api/config (HOT_TEAMS trong server.js), rồi bổ sung các đội từ danh mục theo thứ tự FAMOUS_TEAM_IDS trong app.js. Danh sách trên desktop giữ thứ tự này và bỏ đội trùng hoặc đã theo dõi. ',
                { ...a('Xem danh sách 15 đội HOT', '/lich-thi-dau?spec=fav-manager&spec-detail=rule'), inlineTopic: 'rule' }, '.'],
              'Gõ tìm: lọc cả đội và giải; tab hiện tại không có kết quả mà tab kia có thì tự chuyển tab. Nút chọn giải giới hạn đội gợi ý theo giải.',
              'Bấm tên đội hoặc giải để đóng hộp và lọc theo mục vừa chọn.',
              'Bấm sao để theo dõi hoặc bỏ theo dõi. Khách cần đăng nhập để theo dõi.',
              'Khi có đội yêu thích, bấm “Lọc theo đội yêu thích” để đóng hộp và lọc cả nhóm.'
            ]
          },
          detail: [
            { title: '15 đội HOT trong nguồn Đề xuất', columns: ['ID đội', 'Tên đội'], items: [
              ['529', 'Barcelona'], ['530', 'Atletico Madrid'], ['33', 'Manchester United'], ['40', 'Liverpool'],
              ['42', 'Arsenal'], ['47', 'Tottenham'], ['49', 'Chelsea'], ['50', 'Manchester City'],
              ['157', 'Bayern München'], ['489', 'AC Milan'], ['496', 'Juventus'], ['505', 'Inter'],
              ['85', 'Paris Saint Germain'], ['541', 'Real Madrid'], ['165', 'Dortmund']
            ] },
            { title: 'Giải đấu yêu thích trên máy tính', columns: ['Thao tác', 'Kết quả'], items: [
              ['Bấm tên giải', 'Đóng hộp và lọc lịch theo giải đó.'],
              ['Bấm Xem thêm ›', 'Mở trang chi tiết giải từ hàng gợi ý.'],
              ['Bấm sao rỗng', 'Thêm giải. Khách đi qua bước đăng nhập.'],
              ['Bấm sao đặc', 'Bỏ theo dõi.'],
              ['Kéo biểu tượng chấm', 'Đổi vị trí trong nhóm Giải đang theo dõi.'],
              ['Bấm Xong hoặc X', 'Đóng hộp và cập nhật danh sách bên ngoài.']
            ] },
            { title: 'máy tính và điện thoại', items: [
              'Trên máy tính: dialog giữa màn hình, kéo thả hàng đang theo dõi để sắp xếp; mở từ nút lọc, Xem thêm đội hoặc nút lọc cạnh Giải đấu.',
              'Trên điện thoại, mở Bộ lọc và bấm Xem ở mục Quản lý yêu thích. Mục này thay nội dung hộp Bộ lọc và có nút Quay lại. Để đổi thứ tự, bấm “Sắp xếp”, dùng Đưa lên đầu, ↑ hoặc ↓, rồi bấm “Xong sắp xếp”.',
              'Mobile tab Giải đấu: nút “Lưu thay đổi” sáng khi danh sách khác lúc mở.'
            ] },
            { title: 'Luồng quản lý đội yêu thích', flow: true, items: [
              'Mở hộp (nút lọc / Xem thêm đội). Hộp chụp lại danh sách hiện tại để biết có thay đổi.',
              'Chọn một giải hoặc gõ tên để tìm đội. Bấm sao để theo dõi. Người đọc chưa đăng nhập cần đăng nhập trước, sau đó trang mở lại đúng hộp đang xem.',
              'Kéo thả (desktop) hoặc Sắp xếp (mobile) để đổi thứ tự; mỗi thay đổi lưu ngay vào vne_fav_teams.',
              'Bỏ theo dõi: thông báo trong hộp có Hoàn tác.',
              'Đóng (X, Đóng, Xong, Esc): cột trái và hàng nút lọc vẽ lại theo danh sách mới; tiêu điểm về nút đã mở hộp.'
            ] }
          ],
          risks: ['R-10'],
          code: ['index.html #ltd-fav-manager', 'home-rail.js openFavManager / renderManager / renderMobileScheduleManager / closeFavManager', 'home-rail.js managerRow / managerAddRow / foldFavList']
        },
        {
          key: 'fav-manager-login', sel: 'dialog.vne-auth[open] .vne-auth__body',
          name: 'Đăng nhập để theo dõi', id: 'RL-04', status: 'ok',
          what: 'Hộp đăng nhập dành cho người chưa đăng nhập khi họ bấm sao theo dõi hoặc chọn Đăng nhập trong Quản lý yêu thích.',
          topicSummary: {
            overview: ['Khách có thể lọc theo đội hoặc giải. Đăng nhập để lưu mục yêu thích.'],
            display: [
              'Bấm sao khi chưa đăng nhập: hiện “Theo dõi đội bóng yêu thích” hoặc “Theo dõi giải đấu yêu thích”, hai lợi ích và nút “Đăng nhập để theo dõi”.',
              'Nếu mở từ hộp Quản lý yêu thích, hộp đăng nhập nằm trên hộp đó.'
            ],
            rule: [
              'Nếu chưa đăng nhập, bấm Đăng nhập hoặc sao theo dõi đều mở hộp đăng nhập.',
              'Đăng nhập thành công thì áp dụng thao tác theo dõi đang chờ, nếu có.',
              'Đóng hộp đăng nhập thì quay lại nơi vừa bấm. Nếu đang quản lý yêu thích, bảng Specs quay lại RL-04.'
            ]
          },
          code: ['home-rail.js openFavManager / railToggleFavLeague', 'auth.js openDialog / completeLogin']
        },
        {
          key: 'rail-leagues', sel: '#ltd-rail-leagues', name: 'Giải đấu (cột trái)', id: 'RL-01', status: 'ok',
          what: 'Nhóm Giải đấu ở cột trái: toàn bộ giải trong cấu hình, giải yêu thích đứng đầu.',
          topicSummary: {
            overview: [
              'Bấm tên giải để chỉ xem các trận của giải đó. Danh sách cuộn tới ngày có trận gần nhất tính từ Hôm nay.',
              'Số bên phải cho biết giải có bao nhiêu trận trong ngày đang xem.'
            ],
            display: [
              'Tiêu đề Giải đấu kèm nút Quản lý giải yêu thích. Liệt kê đủ 28 giải, không gập.',
              'Giải yêu thích đứng đầu theo thứ tự người đọc đã sắp. Dưới đường phân cách là các giải còn lại.',
              'Mỗi hàng: logo, tên, dòng phụ, số trận, sao theo dõi và liên kết sang trang giải.'
            ],
            rule: [
              'Hiện tại, các giải chưa yêu thích xếp theo API cấu hình. Yêu cầu dùng thứ tự từ Editor chưa được tích hợp.',
              'Trong Lịch thi đấu, mở ngày có trận đầu tiên từ Hôm nay trở đi. Trong Kết quả, mở ngày có kết quả mới nhất. Bấm lại giải đang chọn để bỏ lọc.',
              ...leagueScheduleStates,
              'Dòng phụ: quốc gia; khi ngày đang xem không có trận thì “Trận tới: {ngày}” (Lịch) hoặc “Gần nhất: {ngày}” (Kết quả).',
              'Sao: thêm hoặc bỏ giải yêu thích; khách được yêu cầu đăng nhập trước. Đổi thứ tự giải yêu thích bằng kéo thả hoặc Alt + ↑/↓.'
            ]
          },
          detail: [
            { title: 'Quy tắc dữ liệu', items: [
              'Số trận đếm theo ngày đang xem trên toàn bộ trận của chế độ. Ở Kết quả, nhãn đọc màn hình dùng “kết quả” thay cho “trận”.',
              'Giải có trận đang đá không có dấu riêng; dòng phụ giữ quốc gia.',
              'Giải yêu thích lưu ở localStorage vne_fav_leagues (demo). Trên điện thoại, danh sách này đưa giải yêu thích lên đầu hàng nút lọc và hộp Bộ lọc.'
            ] }
          ],
          risks: ['R-10'],
          mobile: 'Chọn giải ở hàng lọc dưới thanh ngày hoặc mở Bộ lọc để tìm giải. Chọn Tất cả để trở về danh sách chung.',
          code: ['home-rail.js leagueRow / leagueSub / railToggleFavLeague / moveFavLeague', 'home-rail.js openFavManager']
        },
        {
          key: 'match-order', sel: '#matches-main-container', name: 'Luồng hiển thị danh sách trận', id: 'LTD-16', status: 'ok',
          what: 'Cách Lịch thi đấu, Kết quả và Live chọn, nhóm và xếp các trận.',
          ruleTable: examples('Trận được lấy theo tab', ['Tab', 'Trận được lấy và thứ tự'], [
            ['Lịch thi đấu', 'Khi xem Tất cả trận: Hôm qua nếu có kết quả, Hôm nay, rồi các ngày tới có trận. Mặc định mở tại Hôm nay.'],
            ['Kết quả', 'Trận đã kết thúc và trận đang đá hôm nay. Ngày mới đứng trước ngày cũ.'],
            ['Live', 'Trận đang đá, trong mỗi nhóm xếp trận bắt đầu muộn trước. Bản local thêm “Các trận sắp diễn ra” khi hôm nay còn lịch phù hợp.']
          ]),
          topicSummary: {
            overview: [],
            display: [
              ['Máy tính và điện thoại dùng cùng thứ tự. Xem cấu tạo và đích liên kết trong ', a('Hàng trận', '/lich-thi-dau?spec=row&spec-detail=display'), '.']
            ],
            rule: [
              'Trong một ngày khi xem Tất cả trận: Đội yêu thích → Trận nổi bật → các nhóm giải còn lại. Ẩn nhóm rỗng. Mỗi trận chỉ xuất hiện một lần.',
              'Quy tắc đã chốt cho Lịch và Kết quả: ưu tiên trận đang đá trong từng khối, trận bắt đầu gần hiện tại nhất đứng trước. Khối Trận nổi bật đã áp dụng. Các khối còn lại trên local chưa đồng nhất.'
            ]
          },
          detail: [
            { title: 'Khi lọc', items: [
              'Lọc một giải: các nhóm Đội yêu thích và Trận nổi bật nằm dưới tiêu đề giải, rồi đến các trận còn lại của giải đó.',
              'Lọc đội: hàng trận vẫn nằm trong giải của trận. Trong mỗi giải, trận có đội đang theo dõi đứng đầu.',
              'Ở Lịch thi đấu theo ngày, bộ lọc đội hoặc giải chỉ lấy trận đang đá hoặc sắp đá từ Hôm nay. Nếu ngày đang xem trống, trang chuyển tới ngày có trận, trừ khi bộ lọc đội đang giữ ngày đã chọn.',
              'Chọn tuần hoặc vòng: lấy các trận đúng khoảng đã chọn. Khi chọn vòng, chỉ lấy vòng thuộc giải đã chọn.'
            ] },
            { title: 'Thứ tự bản local và danh sách dài', items: [
              'Ở danh sách thường của Lịch và Kết quả, bản local đưa trận đang đá lên trước trong từng giải rồi xếp theo giờ từ sớm đến muộn. Đội yêu thích xếp theo giờ từ sớm đến muộn.',
              'Mặc định hiện bảy trận đầu trong mỗi nhóm dài và giữ các trận đang đá. “Xem thêm N trận” đếm các trận đang ẩn. “Thu gọn” về danh sách ban đầu.'
            ] }
          ],
          technical: [
            { title: 'Nguồn thứ tự giải', items: [
              ['Thứ tự nhóm giải lấy từ trường leagues của ', a('/api/config', '/api/config'), '. Ví dụ Ngoại hạng Anh → Champions League → V-League → La Liga → Serie A.']
            ] }
          ],
          code: ['index.html .ltd-schedule-body / #tpl-schedule-day', 'app.js scheduleDayDates / renderScheduleMatches / scheduleLeagueList', 'app.js mergeByLeaguePriority / renderTimelineView / groupRowsSplit', 'server.js sendScheduleFixtures / LEAGUES']
        },
        {
          key: 'day', sel: '.ltd-schedule-day', name: 'Một ngày', id: 'LTD-04', status: 'ok',
          what: 'Mỗi ngày trong dải là một nhóm có tiêu đề ngày và các khối trận theo thứ tự ưu tiên.',
          topicSummary: {
            overview: [],
            display: [
              'Tiêu đề dạng “Hôm nay, 18/11/2026” hoặc “Thứ năm, 3/12/2026”. Ngày và tháng bỏ số 0 đầu.'
            ],
            rule: [
              'Mỗi ngày trong dải có một nhóm. Khi xem theo ngày và chưa lọc, luôn có nhóm Hôm nay.',
              'Khi cuộn tới nhóm ngày khác, thanh ngày đổi ô đang chọn.',
              ...leagueScheduleStates,
              ['Khi nhóm ngày rỗng hoặc tải lỗi, xem phản hồi trong ', a('Trạng thái tải và rỗng', '/lich-thi-dau?spec=schedule-feedback'), '.']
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
              'Trong lần tải đầu hoặc khi đổi bộ lọc, thanh ngày và danh sách hiện khung chờ (#tpl-ltd-fixtures-skeleton). Vùng đang tải có aria-busy="true".',
              'Tải lại cùng bộ lọc giữ nội dung cũ. Lỗi lúc này hiện “Chưa cập nhật được dữ liệu. Đang hiển thị dữ liệu trước đó.” trong ngày đang xem.',
              'Lỗi khi chưa có nội dung: “Chưa tải được dữ liệu trận đấu. Vui lòng thử lại.” và nút Thử lại (xoá dữ liệu lưu tạm của bộ lọc rồi gọi lại).',
              'Chỉ dựng sẵn ngày đang xem và hai ngày kề. Ngày khác dựng khi cuộn tới cách 320px, giữ nguyên vị trí đọc.',
              'Máy chủ tạo sẵn danh sách ngày đầu (data-server-fixtures) để máy tìm kiếm đọc được; JS giữ nội dung đó cho tới khi có dữ liệu mới.'
            ] }
          ],
          code: ['app.js loadScheduleFixtures / renderScheduleMatches', 'app.js scheduleDayDates / scheduleEmptyDay / hydrateScheduleDay', 'server.js sendScheduleFixtures']
        },
        {
          key: 'featured', sel: '.ltd-featured-group', name: 'Trận nổi bật', id: 'CH-05', status: 'ok',
          what: 'Khối viền xanh đầu mỗi ngày gom các trận có đội người đọc Việt Nam quan tâm.',
          topicSummary: {
            overview: ['Đưa các trận đáng chú ý lên trước danh sách giải để người đọc không phải tìm.'],
            display: [
              'Đầu khối có nền xanh, biểu tượng lấp lánh và chữ trắng “Trận nổi bật”. Tiêu đề không có nút “Chi tiết” hay liên kết giải. Khối có viền xanh 2px.',
              'Bên dưới là các hàng trận xếp dọc. Mỗi hàng có hai đội (tên và logo), giờ đá hoặc tỷ số, trạng thái nếu có và mũi tên › mở chi tiết trận.',
              ['Khi xem tổng hợp, hàng chưa kết thúc có thêm tên giải. Xem ', a('các trạng thái của hàng trận', '/lich-thi-dau?spec=row&spec-detail=rule'), '.'],
              'Nếu còn trận ẩn, cuối khối có nút “Xem thêm N trận”. Khi mở hết, nút đổi thành “Thu gọn”.',
              'Khối đứng sau Đội yêu thích nếu có, rồi đến các nhóm giải còn lại.',
              'Khi lọc một giải, tiêu đề giải đứng trên; Đội yêu thích và Trận nổi bật lồng bên trong nhóm giải.'
            ],
            rule: [
              ['Chọn trận có ít nhất một trong 70 đội thuộc ', a('Danh sách Quan tâm', '/lich-thi-dau?spec=featured&spec-detail=rule'), ', trong đó có Việt Nam và U23 Việt Nam.'],
              'Chỉ hiện khối khi xem tổng hợp hoặc lọc một giải và có trận phù hợp.',
              'Trận đã nằm ở Đội yêu thích không lặp lại trong Trận nổi bật.',
              'Trận đang LIVE đứng đầu khối. Nếu có nhiều trận LIVE, trận bắt đầu muộn hơn đứng trước. Các trận còn lại xếp theo giờ từ sớm đến muộn.',
              'Mặc định hiện 7 trận đầu và giữ mọi trận đang đá.'
            ]
          },
          detail: [
            { title: 'Danh sách Quan tâm · 70 đội', columns: ['Nhóm', 'Tên đội (ID)'], items: [
              ['Việt Nam · 2', 'Việt Nam (1542), U23 Việt Nam (10964)'],
              ['CLB Việt Nam · 14', 'Hà Nội FC (3670), CAHN (16400), Thể Công (3681), Nam Định (3674), Hải Phòng (3671), CA TP HCM (3672), HAGL (3673), SLNA (3678), Thanh Hóa (3680), Đà Nẵng (3669), Hà Tĩnh (11134), Bình Định (9160), Becamex TP HCM (3668), Khánh Hòa (3677)'],
              ['ĐT ASEAN · 10', 'Thái Lan (1564), Indonesia (1571), Malaysia (1538), Singapore (1546), Philippines (1555), Campuchia (1543), Lào (1558), Myanmar (1556), Timor-Leste (5537), Brunei (5538)'],
              ['ĐT châu Á · 22', 'Nhật Bản (12), Hàn Quốc (17), Australia (20), Iran (22), Ả Rập Xê Út (23), Trung Quốc (1566), Uzbekistan (1568), Qatar (1569), Iraq (1567), Jordan (1548), UAE (1563), Oman (1552), Bahrain (1547), Palestine (1562), Kyrgyzstan (1554), Ấn Độ (1537), Lebanon (1551), Syria (1565), Tajikistan (1536), Bangladesh (1560), Hong Kong (4460), Pakistan (5535)'],
              ['ĐT châu Âu · 6', 'Anh (10), Pháp (2), Tây Ban Nha (9), Đức (25), Bồ Đào Nha (27), Ba Lan (24)'],
              ['Ngoại hạng Anh · 6', 'Manchester United (33), Arsenal (42), Liverpool (40), Man City (50), Chelsea (49), Tottenham (47)'],
              ['CLB châu Âu khác · 8', 'Real Madrid (541), Barcelona (529), Bayern Munich (157), PSG (85), Atlético Madrid (530), Inter Milan (505), Juventus (496), AC Milan (489)'],
              ['CLB Ả Rập Xê Út · 2', 'Al-Ittihad (2938), Al-Ahli (2929)']
            ] },
            { title: 'ID dùng khi so khớp', items: [
              ['Chuẩn hóa trước khi kiểm tra: 7471 → 16400, 4210 → 3670, 4212 → 3681. Nguồn: ', a('/api/config → featuredTeams.aliases', '/api/config'), '.']
            ] }
          ],
          code: ['featured-teams.js isFeaturedMatch', 'app.js renderTimelineView', 'css/pages/home.css .ltd-featured-group']
        },
        {
          key: 'live-list', sel: 'body.ltd-live-mode #matches-main-container', name: 'Danh sách trận Live', id: 'LTD-01', status: 'ok',
          what: 'Danh sách các trận đang diễn ra, kèm các trận sắp đá hôm nay nếu có.',
          topicSummary: {
            overview: ['Xem tỷ số, phút thi đấu và lịch còn lại trong ngày.'],
            display: [
              'Tab Live ẩn thanh ngày. Mỗi hàng trận đang đá hiện hai đội, tỷ số và phút thi đấu hoặc trạng thái như “Nghỉ giữa hiệp”.',
              'Khối “Các trận sắp diễn ra” nằm dưới danh sách đang đá hoặc dưới thông báo không có trận đang đá.',
              ['Mẫu Arsenal – Chelsea hiển thị 2–1 ở phút 68. ', a('Mở Live mô phỏng trên localhost', 'http://localhost:3001/live?demo-live=1&spec=live-list'), '.']
            ],
            rule: [
              'Đội yêu thích đứng trước Trận nổi bật, rồi đến các trận còn lại. Trong từng nhóm, trận bắt đầu muộn hơn đứng trước.',
              'Chế độ Live lấy lại dữ liệu mỗi 30 giây khi tab trình duyệt đang hiện. Khi không có trận đang diễn ra, vẫn ở tab Live.',
              'Khối lịch bổ sung ở bản local chỉ lấy trận chưa đá hôm nay phù hợp với bộ lọc, bỏ trận đã có trong nhóm đang đá và xếp giờ sớm trước.',
              'Mẫu localhost dùng tỷ số và phút cố định để xem giao diện.'
            ]
          },
          code: ['app.js renderLiveTab / checkLiveMatches / renderMatches / renderTimelineView', 'app.js loadLiveUpcoming / renderLiveUpcoming']
        },
        {
          key: 'favorite-group', sel: '.ltd-fav-group', name: 'Nhóm đội yêu thích', id: 'LTD-06', status: 'ok',
          what: 'Gom các trận có đội đang theo dõi vào một khối trong danh sách trận.',
          topicSummary: {
            overview: [favoriteGroupOverview],
            display: [
              ...favoriteGroupDisplay,
              ['Khi xem tổng hợp, hàng chưa kết thúc ghi thêm tên giải, ví dụ Bundesliga hoặc Ligue 1. Xem ', a('các trạng thái của hàng trận', '/lich-thi-dau?spec=row&spec-detail=rule'), '.']
            ],
            rule: [
              'Hiện nhóm khi xem tổng hợp hoặc chỉ lọc một giải và có trận phù hợp. Khi lọc một giải, nhóm nằm dưới tiêu đề giải.',
              ...favoriteGroupRules, localHomeGroupOrder
            ]
          },
          detail: [
            { title: 'Hiển thị khi nhóm có nhiều trận', items: [
              'Mặc định hiện 7 trận đầu và giữ tất cả trận đang đá. Phần còn lại nằm sau nút “Xem thêm N trận”.',
              'Ví dụ cùng ngày có Bayern lúc 2:30 và PSG lúc 23:15. Nếu cả hai trận đều không LIVE, hàng Bayern đứng trước.'
            ] }
          ],
          code: ['app.js renderTimelineView / leagueGroupEl / groupRowsSplit']
        },
        {
          key: 'league-group', sel: '.vne-league-group:not(.ltd-featured-group, .ltd-fav-group)', name: 'Nhóm giải', id: 'LTD-06', status: 'ok',
          what: 'Một giải trong một ngày: tiêu đề giải (logo, tên, liên kết) và danh sách trận của giải đó.',
          topicSummary: {
            overview: [
              'Gom trận theo giải để người đọc quét nhanh giải mình theo dõi và mở trang giải.'
            ],
            display: [
              'Đầu nhóm có logo, tên giải tiếng Việt và nhãn vòng nếu có ở bên trái, “Chi tiết ›” ở bên phải.',
              ['Bên dưới là danh sách trận của giải. Xem ', a('các trạng thái của hàng trận', '/lich-thi-dau?spec=row&spec-detail=rule'), '.'],
              'Khi cuộn, tên giải đang xem vẫn hiện ngay dưới thanh chọn ngày và bộ lọc.',
              'Nhóm có hơn 7 trận: hiện 7 trận đầu và mọi trận đang đá, nút “Xem thêm N trận” / Thu gọn ở cuối.'
            ],
            rule: [
              ['Bấm logo, tên giải hoặc “Chi tiết ›”: mở trang Tổng quan của giải /giai-dau/{slug} (vd ', a('/giai-dau/ngoai-hang-anh', '/giai-dau/ngoai-hang-anh?specs=0'), ') trong cùng tab. Phần tên giải trong địa chỉ lấy từ danh mục giải. Nếu thiếu, liên kết mở Ngoại hạng Anh.'],
              'Thứ tự nhóm theo thứ tự giải trong cấu hình; trong nhóm: trận đang đá trước, sau đó theo giờ bắt đầu.',
              'Khi lọc đội, lọc cả nhóm yêu thích hoặc tìm kiếm, đưa trận của đội đang theo dõi lên đầu từng nhóm giải, theo giờ bắt đầu từ sớm đến muộn.'
            ]
          },
          detail: [
            { title: 'Chi tiết hiển thị', items: [
              'Nhãn vòng đổi từ trường round (roundLabel): Regular Season - 12 → Vòng 12, League Stage - 5 → Lượt 5, Quarter-finals → Tứ kết, Final → Chung kết.',
              'Logo giải lỗi: dùng logo mặc định. Ở Kết quả chỉ giữ trận đã kết thúc và đang đá; ngày không còn trận hiện “Chưa có trận nào kết thúc trong ngày này.”',
              'Lọc một giải: tiêu đề giải đứng trên; Đội yêu thích và Trận nổi bật lồng bên trong nhóm (ltd-single-league-group).'
            ] }
          ],
          code: ['index.html #tpl-league-group / #tpl-group-more', 'app.js leagueGroupEl / groupRowsSplit / toggleGroupRows / mergeByLeaguePriority', 'css/pages/home.css .ltd-league-group > .vne-league-group-header (sticky)']
        },
        {
          key: 'row', sel: '.vne-match-row', name: 'Hàng trận', id: 'CH-02', status: 'ok',
          what: 'Hàng hiển thị hai đội, giờ đá hoặc tỷ số, trạng thái và các đích điều hướng của trận.',
          matchExamples: {
            comparison: {
              teams: [
                { name: 'Đức', logo: 'https://is.vnecdn.net/objects/teams/25.png?v=1' },
                { name: 'Hà Lan', logo: 'https://is.vnecdn.net/objects/teams/1118.png?v=1' }
              ],
              kind: 'finished', status: 'KT', time: '2:45', score: [5, 0]
            },
            states: [
              { label: 'Chưa đá', kind: 'upcoming', time: '9:30' },
              { label: 'Đang đá', kind: 'live', status: '68’', score: [2, 1] },
              { label: 'Kết thúc', kind: 'finished', status: 'KT', time: '9:30', score: [2, 1] },
              { label: 'Hoãn', kind: 'off', status: 'Hoãn', time: '9:30' },
              { label: 'Hủy', kind: 'off', status: 'Hủy', time: '--:--' }
            ],
            edgeCases: [
              { label: 'Hai tên đội dài', kind: 'upcoming', time: '9:30', mobile: true,
                teams: [{ name: 'Đội tuyển quốc gia Bosnia và Herzegovina' }, { name: 'Đội tuyển quốc gia Cộng hòa Bắc Macedonia' }],
                note: 'Khi thiếu chỗ, tên đội xuống dòng, không dùng dấu “…”. Giờ đá và logo vẫn đọc được.' },
              { label: 'Chưa rõ giờ', kind: 'upcoming', status: 'Chưa rõ giờ', time: '--:--',
                note: 'Máy tính có nhãn “Chưa rõ giờ”. Bản điện thoại hiện chỉ thấy “--:--”.' },
              { label: 'Kết thúc sau luân lưu', kind: 'finished', status: 'KT', time: '9:30', score: [1, 1], penalties: [5, 3], mobile: true,
                note: 'Số trong ngoặc là kết quả luân lưu, đặt ngay cạnh tỷ số chính của từng đội.' }
            ]
          },
          topicSummary: {
            overview: [
              'Xem hai đội, giờ đá hoặc tỷ số của một trận.'
            ],
            display: [
              'Tên giải xuất hiện trên hàng chưa kết thúc thuộc Đội yêu thích hoặc Trận nổi bật khi xem tổng hợp. Máy tính đặt ở cột trạng thái, điện thoại đặt trong ô giờ hoặc tỷ số. Ngoại hạng Anh viết tắt là NHA.',
              'Trận đang đá có chấm đỏ nhấp nháy cạnh phút thi đấu.'
            ],
            rule: [
              'Bấm tên đội để mở trang đội. Bấm logo, tỷ số, giờ đá, mũi tên hoặc vùng trống để mở chi tiết trận.',
              'Giờ đá tính theo giờ Việt Nam. Khi nghỉ hoặc tạm ngưng, nhãn trạng thái cho biết trận đang ở giai đoạn nào.',
              ['Khi lịch đang tải, tải lỗi hoặc chưa có trận, trang hiển thị phản hồi ở khu vực danh sách. Xem ', a('Specs Trạng thái tải và rỗng', '/lich-thi-dau?league_id=24&spec=schedule-feedback'), '.'],
              [{ label: 'Mở trang chi tiết trận', href: '/tran-dau/xu-wales-vs-bo-dao-nha-1528992', selectedTarget: 'a.ltd-match-detail-link' }]
            ]
          },
          detail: [
            { title: 'Demo trạng thái hàng trận', columns: ['Mã API', 'Cột trạng thái', 'Ô giờ / tỷ số'], items: [
              ['NS · Chưa đá', 'Ẩn', '9:30'],
              ['TBD · Chưa có giờ', 'Chưa rõ giờ', '--:--'],
              ['1H, 2H, LIVE · Đang đá', '68’ LIVE. Thiếu phút: Đang đá', '2 – 1'],
              ['HT', 'Nghỉ giữa hiệp', '1 – 0'],
              ['ET', 'Hiệp phụ 105’', '1 – 1'],
              ['BT', 'Nghỉ trước hiệp phụ', '1 – 1'],
              ['P', 'Đá luân lưu', '1 (3) – 1 (2)'],
              ['INT', 'Tạm ngưng', '1 – 0'],
              ['FT, AET, Match Finished', 'KT · 9:30', '2 – 1'],
              ['PEN', 'KT · 9:30', '1 (5) – 1 (3)'],
              ['AWD', 'Xử thắng/thua · 9:30', '3 – 0'],
              ['WO', 'Bỏ cuộc · 9:30', '0 – 3'],
              ['PST', 'Hoãn', '9:30'],
              ['CANC', 'Hủy', '9:30'],
              ['SUSP', 'Tạm hoãn', '9:30'],
              ['ABD', 'Bỏ dở', '9:30']
            ] },
            { title: 'Dữ liệu và liên kết', items: [
              'Hàng trận trên trang Lịch, Giải và Đội dùng cùng bộ mã trạng thái với trang Trận.',
              'Đường dẫn trận có dạng /tran-dau/{đội-nhà}-vs-{đội-khách}-{fixture_id}. Đường dẫn đội có dạng /doi-bong/{slug}-{id}.',
              'Giờ và tỷ số trong bảng là dữ liệu minh họa. Trận ngoài ngày đang xem ở chế độ cũ có thêm ngày d/m dưới giờ.',
              ['Dữ liệu từ ', a('/api/fixtures', '/api/fixtures?view=schedule&match_days=upcoming'), '. Máy chủ lấy lịch theo từng giải và gắn schedule_kind, schedule_day.']
            ] }
          ],
          technical: [
            { title: 'Bố cục và biến thể', items: [
              'Template #tpl-match-row dùng data-status với các giá trị upcoming, live, finished, off. data-nostatus đánh dấu hàng không có nội dung trạng thái.',
              'Trên 640px, trạng thái bên trái và tỷ số ở giữa hai đội. Từ 640px trở xuống, mỗi đội có một hàng, số bàn nằm cạnh đội tương ứng, trạng thái ở mép phải nếu có và mũi tên được ẩn.',
              'Trên máy tính từ 769px, chiều cao tối thiểu là --vds-dimension-700 (56px). Trên điện thoại, logo đội dùng --vds-dimension-300 (24px). Khoảng đệm ngang dùng --vds-spacing-xs (12px).'
            ] },
            { title: 'Token và chuyển động', columns: ['Vị trí', 'Giá trị đang dùng'], items: [
              ['Tên đội', 'Arial. --vds-typography-font-size-400 trên máy tính và --vds-typography-font-size-500 trên điện thoại.'],
              ['Tỷ số', 'Arial qua --vds-typography-font-sans-serif-100. --vds-text-strong cho tỷ số đã kết thúc.'],
              ['Chấm trận đang đá', '--vds-surface-input-negative-selected. Nhịp lặp 1,5 giây.'],
              ['Rê chuột / focus', 'Nền --vds-surface-200. Đổi màu nền trong 120 ms, ease-out nếu thiết bị cho phép chuyển động. Viền focus dùng --vds-border-focus và --vds-border-weight-md.']
            ] },
            { title: 'Bàn phím và tên liên kết', items: [
              'Tab qua tên đội nhà → tên đội khách → chi tiết trận. Shift+Tab đi theo chiều ngược lại. Enter mở liên kết đang có tiêu điểm.',
              'Khi focus vào tên đội, tên đổi sang màu liên kết, có gạch chân và viền xanh. Khi focus vào chi tiết trận, viền xanh bao quanh hàng.',
              'Liên kết đội dùng tên đầy đủ dù chữ xuống dòng. Liên kết trận có nhãn “Chi tiết trận {đội nhà} – {đội khách}”, thêm tên giải đầy đủ khi hàng có nhãn giải. Logo và mũi tên không nhận Tab riêng.'
            ] }
          ],
          code: ['index.html #tpl-match-row', 'app.js matchState / matchRowEl / matchDetailHref', 'css/pages/home.css .ltd-match', 'css/vds-adaptations.css .vne-match-row', 'server.js sendScheduleFixtures / scheduleKind']
        },
        {
          key: 'more-results', sel: '#ltd-more-results', name: 'Nút Xem thêm kết quả', id: 'LTD-03', status: 'ok',
          what: 'Nút cuối ngày đầu tiên của Lịch không lọc, mở trang Kết quả tại Hôm qua.',
          topicSummary: {
            overview: [
              'Đưa người đang xem Lịch sang xem kết quả các trận vừa đá.'
            ],
            display: [
              'Nút đỏ nhấn, rộng hết cột, biểu tượng mũi tên xuống, nhãn “Xem thêm kết quả”.',
              'Nằm cuối nhóm ngày đầu tiên: Hôm qua nếu hôm qua có trận, nếu không thì Hôm nay. Có lọc đội hoặc giải thì không có nút.'
            ],
            rule: [
              'Bấm: chuyển sang Kết quả (/ket-qua), chọn và cuộn tới Hôm qua, tải đủ số ngày để có Hôm qua.',
              'Hôm qua không có kết quả: giữ chọn ngày đó; cần DEV kiểm lại trường hợp này với dữ liệu thật.'
            ]
          },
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
              'Tiêu đề Tin tức bóng đá và dòng “Trang x / y (n tin bài)”. Mỗi tin: ảnh, tiêu đề, đoạn mở đầu, thời gian và nhãn chuyên mục.',
              'Cuối khối: “Hiển thị a - b trên n bài viết” và nút trang “< Trước”, số trang, “Sau >”.'
            ],
            rule: [
              ['Lấy ', a('/api/news?page=1&limit=20', '/api/news?page=1&limit=20'), ': máy chủ đọc RSS vnexpress.net/rss/the-thao.rss, giữ tối đa 40 tin, lưu tạm trong 10 phút. 20 tin mỗi trang.'],
              'Bấm tin mở bài trong ứng dụng (/{slug}-{id}.html) khi đọc được mã bài, nếu không thì mở liên kết gốc.',
              'Đang tải: “Đang tải tin tức thể thao...”. Lỗi: “Không thể tải tin tức bóng đá lúc này.”'
            ]
          },
          detail: [
            { title: 'Quy tắc dữ liệu', items: [
              'Nhãn chuyên mục do server đoán từ tiêu đề và đoạn mở đầu: Ngoại Hạng Anh, V-League, Cúp C1 Châu Âu… mặc định Bóng đá.',
              'Thiếu ảnh dùng ảnh giữ chỗ của VnExpress.',
              'Tin không lọc theo giải hoặc đội đang lọc ở danh sách trận.'
            ] }
          ],
          code: ['app.js loadNews / renderNewsPagination / getArticleUrl', 'server.js getFootballNews / GET /api/news']
        },
        {
          key: 'ad-right', sel: '.vne-news-ad', name: 'Quảng cáo 300×600', id: 'CH-10', status: 'ok',
          what: 'Ô quảng cáo cột phải trên máy tính.',
          topicSummary: {
            overview: ['Vị trí quảng cáo 300×600 của trang Lịch và Kết quả trên máy tính.'],
            display: [
              'Cột phải, kích thước 300×600, nền giấy ấm, nhãn giữ chỗ “ADS (300×600)”.',
              'Từ 768px trở xuống không có ô này; điện thoại dùng Ads Masthead ở đầu trang.'
            ],
            rule: ['Đang là khung giữ chỗ, chưa nạp mã quảng cáo.']
          },
          mobile: 'Không có.',
          code: ['index.html #sis_right', 'css/pages/home.css #sis_right.vne-news-ad']
        },
        {
          key: 'back', sel: '#ltd-back-to-start', name: 'Nút về đầu trang', id: 'LTD-15', status: 'ok',
          what: 'Nút mũi tên ở góc dưới bên phải đưa người đọc về đầu trang.',
          topicSummary: {
            overview: ['Quay về đầu trang từ bất kỳ vị trí cuộn nào.'],
            display: ['Nút tròn, biểu tượng mũi tên lên, cố định ở góc dưới bên phải.'],
            rule: [
              'Bấm nút: cuộn về vị trí 0 và mở lại cụm điều khiển lịch. Bộ lọc hiện tại vẫn được giữ.',
              'Nếu hệ điều hành bật giảm chuyển động, cuộn ngay thay vì cuộn mượt.'
            ]
          },
          code: ['index.html #ltd-back-to-start', 'app.js scrollToScheduleStart', 'header.js scrollFootballPageToTop', 'css/header.css .football-back-to-top']
        }
      ]
    },
    {
      key: 'giai', name: 'Chi tiết giải', id: 'LG-05',
      readingGuide: [
        { key: 'banner', label: 'Nhận diện và chuyển giải', summary: 'Nắm cách xác định giải đang xem, đổi giải, theo dõi và chuyển tab.',
          related: ['picker', 'picker-panel', 'follow', 'tabs'] },
        { key: 'strip', label: 'Dải trận của giải', summary: 'Nắm thứ tự các trận trên dải, cách xem từng trận và cách mở lịch đầy đủ.',
          related: ['strip-track'] },
        { key: 'overview-sidebar', label: 'Bảng xếp hạng và Top ghi bàn', summary: 'Nắm cách tra nhanh thứ hạng và cầu thủ ghi bàn ngay ở Tổng quan.',
          related: ['standings-mini', 'scorers', 'ad-overview', 'prediction'] },
        { key: 'news', label: 'Tin tức của giải', summary: 'Mỗi trang có tối đa 30 tin. Trang đầu tính cả Tin lớn và danh sách bên dưới.',
          related: ['hero', 'news-pager'] },
        { key: 'fixtures', summary: 'Nắm cách chọn ngày, đội hoặc vòng để xem các trận sắp tới.',
          related: ['fx-days', 'fx-star', 'view', 'fx-filter-panel', 'fx-banner', 'fx-list', 'fx-highlight', 'fx-row', 'fx-news', 'fx-scorers'] },
        { key: 'results', summary: 'Nắm cách xem lại trận đã kết thúc theo mốc thời gian và bộ lọc.',
          related: ['rs-days', 'rs-filter', 'rs-filter-panel', 'rs-list', 'rs-favorite-group', 'rs-row', 'rs-news', 'rs-scorers'] },
        { key: 'standings', summary: 'Nắm cách đọc hạng, chỉ số, vùng màu và bảng cầu thủ ghi bàn.',
          related: ['st-head', 'st-table', 'st-legend', 'st-scorers'] }
      ],
      match: /^\/giai-dau\//,
      what: 'Trang của một giải: Tổng quan (trận, tin, BXH rút gọn, Top ghi bàn), Lịch thi đấu, Kết quả, Bảng xếp hạng.',
      rules: ['URL /giai-dau/{slug}[/tab]; slug lạ trả 404.', 'Đổi tab dùng History API, Back quay lại tab trước.'],
      regions: [
        block(SH.topAd(), { key: 'top-ad', sel: '.ltd-top-ad', id: 'CH-10', status: 'ok' }),
        block(SH.detailHeader(), { key: 'header', sel: '.ltd-site-header', id: 'CH-10', status: 'ok' }),
        block(SH.detailSearch(), { key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', id: 'CH-11', status: 'ok' }),
        {
          key: 'banner', sel: '.vne-league-banner-inner', name: 'Banner giải', id: 'LG-05', status: 'ok',
          what: 'Thanh màu đầu trang giải: logo, tên giải, nút đổi giải, hàng tab và nút Theo dõi.',
          topicSummary: {
            overview: [
              'Cho biết đang xem giải nào, chuyển giữa các mục của giải và đổi sang giải khác.',
              'Là điểm vào của Bộ chọn giải, Thanh tab và nút Theo dõi.'
            ],
            display: [
              'Trái: logo và tên giải (liên kết về Tổng quan), nút mũi tên đổi giải. Giữa: hàng tab. Phải: nút Theo dõi.',
              'Màu nền theo giải. Cuộn xuống: banner dính sát mép trên. Cuộn lên: banner nằm dưới thanh đầu trang chính.',
              'Từ 768px trở xuống, banner cao theo nội dung, tab xuống dòng dưới tên giải.'
            ],
            rule: [
              ['Dữ liệu từ ', a('/api/league-detail?slug=ngoai-hang-anh', '/api/league-detail?slug=ngoai-hang-anh'), '. Nếu địa chỉ không khớp giải nào trong danh mục, trang báo không tìm thấy.'],
              'Trong lúc tải, các vùng có data-detail-placeholder hiện khung chờ. Lỗi lần đầu hiện “Chưa tải được dữ liệu giải đấu.” và nút Thử lại.',
              'Trang tự tải lại dữ liệu mỗi 2 giờ khi tab trình duyệt đang hiện.'
            ]
          },
          detail: [
            { title: 'URL và tiêu đề trình duyệt', items: [
              'URL: /giai-dau/{slug} (Tổng quan), /giai-dau/{slug}/lich-thi-dau, /ket-qua, /bang-xep-hang. Đường dẫn dự phòng ?slug=, ?league_id=, ?tab=.',
              'Tiêu đề: “{Giải} - Tổng quan - VnExpress Thể Thao”, “Lịch thi đấu {Giải} 2026/2027 - VnExpress”, “Kết quả …”, “Bảng xếp hạng …” (FA Cup: “Top cầu thủ ghi bàn …”).',
              'Máy chủ dùng dữ liệu lưu tạm trong 60 giây để tạo sẵn tiêu đề, mô tả và danh sách trận cho công cụ tìm kiếm.'
            ] }
          ],
          mobile: 'Dính khi cuộn; tab Tổng quan là biểu tượng nhà, “Bảng xếp hạng” rút thành BXH.',
          code: ['league-detail.html .vne-league-banner', 'league-detail.js parseUrlRoute / loadLeagueDetailData / renderLeagueBanner', 'server.js GET /api/league-detail / renderFootballPage']
        },
        {
          key: 'picker', sel: '#league-picker-toggle', name: 'Bộ chọn giải', id: 'LG-04', status: 'ok',
          what: 'Nút mũi tên cạnh tên giải mở danh sách mọi giải để chuyển sang trang giải khác.',
          topicSummary: {
            overview: ['Chuyển nhanh sang trang của giải khác mà không quay lại trang Lịch.'],
            display: [
              'Hộp có tiêu đề “Chọn giải đấu”, nút Đóng, ô “Tìm theo tên giải hoặc quốc gia” và danh sách.',
              ['Danh sách có nhóm “Đang xem” (giải hiện tại, dấu ✓) và nhóm “Giải khác”. Mỗi hàng có logo, tên giải và quốc gia. ',
                { ...a('Xem thứ tự 28 giải', '/giai-dau/ngoai-hang-anh?spec=picker&spec-detail=display'), inlineTopic: 'display' }, '.'],
              'Trên 768px: danh sách mở xuống dưới nút. Từ 768px trở xuống: hộp mở từ mép dưới màn hình luôn có tiêu đề và nút X, khoá cuộn trang.'
            ],
            rule: [
              'Bấm được ngay khi trang tải; nếu danh sách chưa về thì hiện “Đang tải danh sách giải…”.',
              'Khi chưa tìm kiếm, giải đang xem đứng riêng ở đầu và không lặp lại trong “Giải khác”. Các giải khác xếp theo mức ưu tiên tăng dần. Trong cùng mức, các giải có thứ tự ưu tiên riêng đứng trước, rồi đến các giải xếp theo tên tiếng Việt.',
              'Khi tìm kiếm, hộp hiện một danh sách các giải khớp theo cùng thứ tự sắp xếp, kể cả giải đang xem nếu khớp.',
              'Chọn giải khác để mở trang của giải đó. Nếu gõ tìm mà không có kết quả, hộp hiện “Không tìm thấy giải phù hợp.”'
            ]
          },
          display: [
            { title: 'Thứ tự 28 giải khi đang xem Ngoại hạng Anh', columns: ['Vị trí', 'Giải đấu', 'Phân nhóm'], items: [
              ['1', "Ngoại hạng Anh", 'Đang xem'],
              ['2', "Champions League", 'Giải ưu tiên'],
              ['3', "Europa League", 'Giải ưu tiên'],
              ['4', "V-League", 'Giải ưu tiên'],
              ['5', "La Liga", 'Giải ưu tiên'],
              ['6', "Serie A", 'Giải ưu tiên'],
              ['7', "Bundesliga", 'Giải ưu tiên'],
              ['8', "Ligue 1", 'Giải ưu tiên'],
              ['9', "MLS", 'Giải ưu tiên'],
              ['10', "Saudi Pro League", 'Giải ưu tiên'],
              ['11', "AFC Champions League Two", 'Giải còn lại'],
              ['12', "ASEAN Championship", 'Giải còn lại'],
              ['13', "Asian Cup - Qualification", 'Giải còn lại'],
              ['14', "Carabao Cup", 'Giải còn lại'],
              ['15', "Conference League", 'Giải còn lại'],
              ['16', "Copa del Rey", 'Giải còn lại'],
              ['17', "Coppa Italia", 'Giải còn lại'],
              ['18', "Coupe de France", 'Giải còn lại'],
              ['19', "Cúp Quốc gia", 'Giải còn lại'],
              ['20', "DFB-Pokal", 'Giải còn lại'],
              ['21', "FA Cup", 'Giải còn lại'],
              ['22', "FIFA Club World Cup", 'Giải còn lại'],
              ['23', "Giải hạng nhất", 'Giải còn lại'],
              ['24', "King's Cup", 'Giải còn lại'],
              ['25', "Nations League", 'Giải còn lại'],
              ['26', "Vòng loại WC Châu Á", 'Giải còn lại'],
              ['27', "Vòng loại WC Châu Âu", 'Giải còn lại'],
              ['28', "Vòng loại WC Nam Mỹ", 'Giải còn lại']
            ] }
          ],
          detail: [
            { title: 'Đóng và bàn phím', items: [
              'Đóng bằng nút X, phím Esc (trả tiêu điểm về nút), bấm ngoài hộp hoặc khi màn hình đổi qua mốc 768px.',
              'Trên máy tính: mở xong đưa con trỏ vào ô tìm. Mobile không tự mở bàn phím.'
            ] }
          ],
          taskflow: {
            title: 'Đổi giải đấu',
            decision: 'Đã thấy giải cần chọn?',
            start: 'Bấm mũi tên cạnh tên giải',
            branches: [
              { label: 'Đã thấy', steps: ['Bấm tên giải trong danh sách'] },
              { label: 'Chưa thấy', steps: ['Gõ tên giải hoặc quốc gia', 'Bấm giải trong kết quả tìm'] }
            ],
            finish: 'Trang Tổng quan của giải mới mở ra',
            alternatives: [
              { label: 'Không tìm thấy giải phù hợp', text: 'Sửa hoặc xóa từ khóa để tìm lại.' },
              { label: 'Đóng bộ chọn', text: 'Bạn vẫn ở trang giải đang xem.' }
            ]
          },
          mobile: 'Hộp mở từ mép dưới màn hình luôn có tiêu đề và nút X.',
          code: ['league-detail.js initLeaguePickerShell / renderLeaguePicker / leaguePickerHooks', 'league-detail.html #league-picker-panel']
        },
        {
          key: 'follow', sel: '#lg-favorite-league', name: 'Nút Theo dõi giải', id: 'FAV-01', status: 'ok',
          what: 'Nút Theo dõi ở banner, lưu giải vào giải yêu thích của người đọc.',
          topicSummary: {
            overview: ['Lưu giải để giải này lên đầu cột lọc trái, hàng nút lọc điện thoại và hộp Bộ lọc ở trang Lịch.'],
            display: [
              'Nút viền trắng trên nền banner, biểu tượng sao. Nhãn “Theo dõi” khi chưa theo dõi và “Đang theo dõi” khi đã theo dõi.',
              'Nút bị khoá cho tới khi tải xong dữ liệu giải.'
            ],
            rule: [
              'Khách bấm Theo dõi: mở hộp đăng nhập; đăng nhập xong tự theo dõi giải đang xem.',
              'Đã đăng nhập: bật/tắt ngay, thông báo “Đã theo dõi {giải}” hoặc “Đã bỏ theo dõi {giải}”.',
              'Danh sách giải theo dõi được dùng chung với trang Lịch trong cùng trình duyệt. Nếu lưu thất bại, trang báo “Chưa lưu được thay đổi. Vui lòng thử lại.”'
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
              'Tổng quan là biểu tượng nhà (rỗng khi chưa chọn, đặc khi chọn). Ba tab chữ còn lại.',
              'Tab đang chọn có gạch dưới. Từ 768px trở xuống, “Bảng xếp hạng” rút thành BXH; tab đang chọn tự trượt vào giữa.',
              'FA Cup đổi tab thứ tư thành “Top cầu thủ ghi bàn” (cả bản rút gọn trên điện thoại) và ẩn bảng xếp hạng.'
            ],
            rule: [
              'Bấm tab để đổi nội dung, địa chỉ và tiêu đề trình duyệt. Nút Quay lại và Tiến tới đưa người đọc về tab tương ứng.',
              'Khi mở Lịch thi đấu hoặc Kết quả, thanh ngày đánh dấu Hôm nay hoặc ngày có trận gần nhất.'
            ]
          },
          code: ['league-detail.js switchLeagueTab / updatePageTitle', 'server.js renderFootballPage (scorersOnly)']
        },
        {
          key: 'strip', tab: 'tong-quan', sel: '.vne-top-schedule-widget', name: 'Dải trận', id: 'LG-01', status: 'ok',
          what: 'Đầu tab Tổng quan có dải thẻ cuộn ngang. Dải hiện trận đang đá, trận vừa kết thúc, trận sắp đá và kết quả trước đó.',
          topicSummary: {
            overview: ['Tóm tắt nhanh trận đang diễn ra, sắp diễn ra và vừa có kết quả của giải; bấm thẻ để mở trang trận.'],
            display: [
              'Thứ tự: đang đá → KT hôm nay → tối đa 6 trận sắp đá → tối đa 6 trận KT trước đó. Cuối dải có nút Xem thêm tới tab Lịch thi đấu.',
              'Mỗi thẻ: ngày giờ, hai đội (logo, tên là liên kết đội), tỷ số khi đang đá hoặc KT, chấm đỏ khi đang đá, nhãn KT.',
              'Mỗi thẻ rộng cố định 200px. Tỷ số và số luân lưu nằm cùng dòng. Tên đội dài có thể rút gọn bằng dấu ba chấm.',
              'Trên máy tính dùng mũi tên trái/phải để cuộn dải. Trên điện thoại, vuốt ngang.'
            ],
            rule: [
              'Trước 9:00 sáng (GMT+7), nhóm trận vừa kết thúc cũng gồm các trận đã kết thúc hôm qua.',
              'Trận đang đá và vừa kết thúc xếp theo độ gần với hiện tại; 6 trận sắp đá lấy theo giờ tăng dần rồi xếp theo độ gần.',
              'Không có trận: “Chưa có lịch thi đấu mới cho giải này.” và nút Xem thêm.'
            ]
          },
          detail: [
            { title: 'Quy tắc dữ liệu', items: [
              'Server chọn trận bằng selectLeagueWidgetMatches từ toàn bộ fixture của giải. Sắp đá gồm NS, TBD, PST từ Hôm nay.',
              'Giữ tỷ số trận từ nguồn, hiện “–” nếu thiếu giá trị. Chỉ hiện số luân lưu trong ngoặc khi nguồn có đủ cặp số, kể cả khi một bên có 0.'
            ] }
          ],
          mobile: 'Thẻ rộng 200px. Vuốt ngang để xem thêm trận.',
          code: ['server.js selectLeagueWidgetMatches', 'league-detail.js renderTopMatchWidget / slideTopMatches']
        },
        {
          key: 'strip-track', tab: 'tong-quan', sel: '#top-widget-matches-container', name: 'Danh sách thẻ trận', id: 'LG-01', status: 'ok',
          what: 'Các thẻ trận bên trong dải cuộn ngang.',
          topicSummary: {
            overview: ['Đọc giờ đá hoặc tỷ số của từng cặp đấu.'],
            display: ['Thẻ trận có ngày giờ, logo và tên hai đội. Trận đang đá hoặc đã kết thúc có tỷ số.'],
            rule: ['Bấm vào thẻ để mở trang trận. Bấm tên đội để mở trang đội.']
          },
          code: ['league-detail.js renderTopMatchWidget', 'league-detail.html #top-widget-matches-container']
        },
        {
          key: 'hero', tab: 'tong-quan', sel: '#league-hero-article-container', name: 'Tin lớn', id: 'LG-05', status: 'ok',
          what: 'Tin đầu tiên của trang tin 1, hiện cỡ lớn ở đầu cột tin Tổng quan.',
          topicSummary: {
            overview: ['Nhấn mạnh tin mới nhất về giải.'],
            display: [
              'Ảnh lớn, tiêu đề, đoạn mở đầu, thời gian. Ảnh lỗi dùng ảnh giữ chỗ VnExpress.',
              'Chỉ có ở trang tin 1; trang 2 trở đi ẩn tin lớn.'
            ],
            rule: [
              'Bài nổi bật là bài đầu tiên trong danh sách tin giải.',
              'Bấm ảnh hoặc tiêu đề để mở bài.',
              'Tin từ RSS có thêm số bình luận ngẫu nhiên 10–59 (dữ liệu mô phỏng). Tin Bundesliga lấy từ trang chuyên mục không có số này.'
            ]
          },
          code: ['league-detail.js lgNewsHeroEl / renderNewsSection']
        },
        {
          key: 'news', tab: 'tong-quan', sel: '#tab-pane-tong-quan .vne-league-news-column', name: 'Tin tức của giải', id: 'LG-05', status: 'ok',
          what: 'Tin liên quan đến giải, tối đa 30 tin mỗi trang, tính cả tin lớn ở trang đầu.',
          topicSummary: {
            overview: ['Tin liên quan đến giải để người đọc theo dõi tiếp.'],
            display: [
              'Mỗi tin trong danh sách có ảnh nhỏ, tiêu đề, đoạn mở đầu và thời gian.',
              'Trang đầu có một tin lớn và tối đa 29 tin trong danh sách. Từ trang 2, danh sách hiện tối đa 30 tin.',
              'Phân trang: nút trước/sau dạng biểu tượng và tối đa 5 số trang quanh trang hiện tại; ẩn khi chỉ có 1 trang.',
              'Từ 768px trở xuống, ở trang 1: BXH rút gọn và Top ghi bàn chèn sau tin thứ 3 (tính cả tin lớn).'
            ],
            rule: [
              'Số lượng hiện tại: tối đa 30 tin mỗi trang, tính cả tin lớn ở trang đầu. Hệ thống đọc tối đa 40 tin từ RSS trước khi chọn tin theo giải.',
              ['Nguồn hiện tại: ', a('RSS Thể thao VnExpress', 'https://vnexpress.net/rss/the-thao.rss'), '. Riêng Bundesliga ưu tiên ', a('trang tin Bundesliga', 'https://vnexpress.net/the-thao/bundesliga/tin-tuc'), ', đọc tối đa 49 trang nguồn và dùng RSS khi không lấy được tin từ chuyên mục.'],
              'Quy tắc chọn tin theo từng giải đang được cập nhật.',
              'Chưa có tin: hiện “Chưa có tin tức liên quan đến giải đấu.” Đổi trang thì cuộn về đầu khối tin.'
            ]
          },
          code: ['server.js getLeagueNews / selectLeagueNews / refreshBundesligaNews', 'league-detail.js renderNewsSection / lgPositionOverviewWidgets / changeNewsPage']
        },
        block(SH.newsPager('giai'), { key: 'news-pager', tab: 'tong-quan', sel: '#tab-pane-tong-quan #league-news-pagination', id: 'LG-05', status: 'ok' }),
        {
          key: 'overview-sidebar', tab: 'tong-quan',
          sel: '#tab-pane-tong-quan .vne-league-sidebar-column:has(.lg-topscorers), #league-news-list-container > .lg-news-standings, #league-news-list-container > .lg-topscorers',
          name: 'Cụm tra nhanh của giải', id: 'LG-05', status: 'ok',
          what: 'Bảng xếp hạng rút gọn và Top cầu thủ ghi bàn ở Tổng quan.',
          topicSummary: {
            overview: ['Xem nhanh các đội dẫn đầu và cầu thủ ghi nhiều bàn nhất của giải.'],
            display: ['Trên máy tính, hai khối nằm ở cột phải, dưới quảng cáo.'],
            rule: ['Dùng Xem tất cả trong từng khối để mở danh sách đầy đủ. Giải thiếu dữ liệu bảng xếp hạng sẽ ẩn khối tương ứng.']
          },
          mobile: 'Ở trang tin đầu, hai khối chèn vào luồng tin. Khung soi đánh dấu khối đầu tiên đang hiện.',
          code: ['league-detail.js lgPositionOverviewWidgets / lgNewsStandings / renderMiniTopScorers']
        },
        block(SH.ad(), { key: 'ad-overview', tab: 'tong-quan', sel: '.vne-league-sidebar-column > .vne-news-ad', id: 'LG-05', status: 'ok' }),
        {
          key: 'prediction', tab: 'tong-quan', sel: '.vne-prediction-card', name: 'Dự đoán tỷ số (đang ẩn)', id: 'LG-05', status: 'hidden',
          what: 'Khối Dự đoán tỷ số ở cột phải Tổng quan. Có code, đang ẩn bằng thuộc tính hidden.',
          topicSummary: {
            overview: ['Vùng đã tắt có chủ đích; không hiện ở máy tính và điện thoại.'],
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
              'Trên máy tính: cột phải, dưới quảng cáo 300×600, trên Top cầu thủ ghi bàn. Trên điện thoại: chèn trong luồng tin (trang 1).'
            ],
            rule: [
              'Hiện 5 đội đứng đầu theo /api/league-detail. Hoà = trận − thắng − thua.',
              'Giải không có BXH thì không hiện khối.',
              'Bấm “Xem tất cả” để mở bảng xếp hạng đầy đủ của giải.'
            ]
          },
          mobile: 'Chèn vào luồng tin sau tin thứ 3, chỉ ở trang tin 1.',
          code: ['league-detail.js lgNewsStandings / lgPositionOverviewWidgets']
        },
        {
          key: 'scorers', tab: 'tong-quan', sel: '#tab-pane-tong-quan .vne-sidebar-scorers-card', name: 'Top cầu thủ ghi bàn', id: 'LG-05', status: 'ok',
          what: 'Tab Tổng quan hiện 5 cầu thủ ghi nhiều bàn nhất của giải. Tab Lịch và Kết quả dùng cùng khối, với tên Vua phá lưới.',
          topicSummary: {
            overview: ['Cho biết ai đang dẫn đầu danh sách ghi bàn.'],
            display: [
              'Cột #, Cầu thủ / CLB (ảnh, tên, CLB là liên kết đội), Bàn. Nút Xem tất cả ở cuối.',
              'Tổng quan: tiêu đề Top cầu thủ ghi bàn, dưới BXH rút gọn. Lịch thi đấu và Kết quả: tiêu đề Vua phá lưới ở cột phải.'
            ],
            rule: [
              'Lấy 5 cầu thủ đầu tiên trong danh sách topscorers của giải. Tìm ảnh theo player_id. Nếu thiếu ID, ẩn ảnh.',
              'Rỗng: “Đang cập nhật danh sách ghi bàn.” và ẩn Xem tất cả.',
              'Bấm “Xem tất cả” để mở tab Bảng xếp hạng và cuộn đến bảng ghi bàn đầy đủ.'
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
              'Cuối tab có tối đa 30 tin mới nhất của giải.',
              'Cột phải có quảng cáo và Vua phá lưới.'
            ],
            rule: [
              'Hiện mọi ngày có trận từ Hôm nay, ngày tăng dần, không gập. Hôm nay không có trận thì không có nhóm Hôm nay.',
              'Khi mở tab, thanh ngày chọn Hôm nay hoặc ngày có trận gần nhất.',
              'Bấm một ngày để cuộn tới ngày đó.',
              'Khi người đọc cuộn danh sách, thanh đánh dấu ngày đang xem.',
              'Chưa lọc và chỉ có một ngày thi đấu: ẩn thanh ngày và bộ lọc, dù ngày đó có nhiều trận.',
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
              'Nút vuông 44px biểu tượng sao. Đang lọc đúng nhóm yêu thích thì nút ở trạng thái bật.',
              ['Nhãn: “Chỉ hiện trận của đội yêu thích” nếu bạn đã theo dõi đội trong giải, hoặc “Chọn đội bóng trong giải” nếu chưa. ',
                { ...a('Xem luồng thao tác', '/giai-dau/ngoai-hang-anh/lich-thi-dau?spec=fx-star&spec-detail=flow'), inlineTopic: 'flow' }, '.']
            ],
            rule: [
              'Dùng các đội người đọc đã theo dõi trước đó. Đối chiếu ID đội với danh sách đội của giải hiện tại.',
              'Nếu có đội yêu thích trong giải, bấm sao để lọc theo các đội đó. Bấm lại để bỏ lọc. Danh sách tính lại các ngày có trận.',
              'Nếu chưa theo dõi đội nào thuộc giải, bấm sao để mở Bộ lọc ở tab Đội. Trường hợp chỉ theo dõi đội ở giải khác cũng mở hộp này.',
              'Trong hộp, chọn đội và bấm “Áp dụng” để lọc ngay. Muốn lưu đội yêu thích thì bấm sao cạnh đội. Khách cần đăng nhập để lưu.'
            ]
          },
          taskflow: {
            title: 'Lọc trận bằng nút ★',
            start: 'Bấm ★ cạnh nút Bộ lọc ở tab Lịch thi đấu hoặc Kết quả.',
            decision: 'Bạn đã theo dõi đội nào trong giải này?',
            branches: [
              { label: 'Có', steps: ['Nếu sao chưa bật, lọc theo các đội yêu thích trong giải.', 'Nếu sao đang bật, bỏ lọc theo đội.'] },
              { label: 'Chưa', steps: ['Mở Bộ lọc ở tab Đội.', 'Chọn đội rồi bấm “Áp dụng”.'] }
            ],
            finish: 'Danh sách trận và thanh ngày cập nhật theo lựa chọn.',
            alternatives: [
              { label: 'Chỉ theo dõi đội ở giải khác', text: 'Nút ★ vẫn mở Bộ lọc ở tab Đội.' },
              { label: 'Muốn lưu đội yêu thích', text: 'Bấm sao cạnh tên đội trong Bộ lọc. Khách cần đăng nhập để lưu đội.' },
              { label: 'Đang lọc theo ngày, tuần hoặc vòng', text: 'Bật hoặc bỏ lọc đội vẫn giữ mốc thời gian đã chọn.' }
            ]
          },
          code: ['league-detail.js openLeagueFavorites / lgFavoritesActive / lgSyncViewToggle / lgFavoriteTeamNames']
        },
        {
          key: 'view', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .lg-view-wrap', name: 'Bộ lọc của giải', id: 'LG-06', status: 'ok',
          what: 'Nút Bộ lọc ở tab Lịch thi đấu và Kết quả: lọc theo Ngày, Tuần, Vòng hoặc Đội trong giải.',
          topicSummary: {
            overview: [],
            display: [
              'Hộp “Bộ lọc” có tiêu đề, nút ×, bốn tab Ngày · Tuần · Vòng · Đội (Đội · N khi đã chọn), nội dung và hàng Đặt lại. Tab Đội có thêm nút Áp dụng.',
              'Nút Bộ lọc và nút ★ có trạng thái đang bật khi đang lọc. Đội đang lọc hiện thành hàng nút lọc dưới thanh ngày.',
              'Trên 768px, hộp mở dưới nút. Từ 768px trở xuống, hộp mở từ mép dưới màn hình và trang phía sau không cuộn được.'
            ],
            rule: [
              'Chọn một ngày, tuần hoặc vòng để áp dụng ngay và đóng hộp.',
              'Trong tab Đội, chọn các đội rồi bấm “Áp dụng”. Đóng hộp trước khi áp dụng sẽ giữ bộ lọc đang dùng.',
              '“Đặt lại” chỉ bật khi khác mặc định. Bấm để bỏ chọn đội và về danh sách mặc định.',
              ['Nút ★ có quy tắc riêng trong ', a('Nút đội yêu thích', '/giai-dau/ngoai-hang-anh/lich-thi-dau?spec=fx-star&spec-detail=flow'), '.']
            ]
          },
          detail: [
            { title: 'Từng tab', items: [
              'Ngày: lưới tháng, ngày có trận được đánh dấu; chọn một ngày để chỉ xem ngày đó.',
              'Tuần: Lịch từ Tuần này tới tuần có trận cuối; Kết quả từ tuần gần nhất lùi dần. Nhãn Tuần này, Tuần sau, Tuần kế tiếp, “N tuần nữa”, Tuần trước, “N tuần trước”; kèm số trận hoặc Không có trận.',
              'Vòng: các vòng có trận (Lịch: vòng chưa kết thúc), nhãn Đang diễn ra, Sắp tới, Đã kết thúc. Không có vòng: “Giải này chưa có thông tin vòng đấu.”',
              'Đội: ô Tìm đội bóng, nhóm Đội yêu thích (Chọn tất cả / Bỏ chọn) và Tất cả đội; sao cạnh đội để theo dõi (khách cần đăng nhập). Chưa theo dõi: “Bạn chưa theo dõi đội nào trong giải này. Bấm ngôi sao cạnh đội để lưu.”'
            ] },
            { title: 'Đóng hộp', items: [
              'Dùng ×, Esc, bấm ngoài hộp hoặc đổi qua mốc 768px.',
              [a('Thử trên Lịch Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh/lich-thi-dau?specs=0'), '.']
            ] }
          ],
          mobile: 'Sheet “Bộ lọc” toàn chiều rộng, có tiêu đề và nút ×.',
          code: ['league-detail.js openFixturesView / renderFixturesView / lgViewListBody / lgViewGridBody', 'league-detail.js applyFixturesView / applyViewTeams / resetFixturesView / openLeagueFavorites']
        },
        {
          key: 'fx-banner', tab: 'lich-thi-dau', sel: '#fixtures-active-teams-banner, #results-active-teams-banner', name: 'Dải đội đang lọc', id: 'LG-06', status: 'ok',
          what: 'Hàng nút dưới thanh ngày hiện các đội đang được chọn và có nút Xóa lọc.',
          shared: 'Cùng khối ở tab Lịch thi đấu (#fixtures-active-teams-banner) và Kết quả (#results-active-teams-banner) trang Giải.',
          topicSummary: {
            overview: ['Cho biết danh sách đang lọc theo đội nào và gỡ nhanh từng đội.'],
            display: [
              '“Đang xem N đội:”, mỗi đội là nhãn có viền có logo, tên và dấu ×; cuối dải nút Xóa lọc.',
              'Chỉ hiện khi có ít nhất một đội được chọn; mặc định ẩn.'
            ],
            rule: [
              'Bấm nút của một đội để bỏ riêng đội đó.',
              'Bấm “Xóa lọc” để bỏ tất cả các đội.',
              'Sau khi gỡ lọc, trang cập nhật danh sách trận, thanh ngày và chọn lại ngày đang xem.',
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
              'Thanh tiêu đề ghi “Đội yêu thích” kèm biểu tượng sao hoặc “Trận nổi bật” kèm biểu tượng lấp lánh.',
              ['Bên dưới tiêu đề là các hàng trận xếp dọc. Xem ', a('hàng trận ở Lịch thi đấu', '/giai-dau/ngoai-hang-anh/lich-thi-dau?spec=fx-row'), ' và ', a('hàng trận ở Kết quả', '/giai-dau/ngoai-hang-anh/ket-qua?spec=rs-row'), '.'],
              'Trong mỗi ngày, Đội yêu thích đứng trước Trận nổi bật rồi đến các trận còn lại.'
            ],
            rule: [
              ['Nếu một trong hai đội nằm trong ', a('danh sách đội bạn theo dõi', '/lich-thi-dau?spec=rail-teams'), ', đưa trận vào Đội yêu thích. Nếu chưa theo dõi đội nào hoặc ngày đó không có trận của đội đã theo dõi, ẩn khối Đội yêu thích.'],
              ['Các trận còn lại vào Trận nổi bật nếu ít nhất một đội thuộc ', a('Danh sách Quan tâm (70 đội)', '/lich-thi-dau?spec=featured&spec-detail=rule'), '. Nếu không có trận phù hợp, ẩn khối Trận nổi bật.'],
              'Ví dụ, nếu bạn theo dõi Juventus, trận Juventus – Venezia hiện trong Đội yêu thích và không lặp lại trong Trận nổi bật.'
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
          what: 'Trang hiện kết quả của giải từ hôm nay trở về trước, ngày mới nhất ở đầu. Thanh ngày và bộ lọc dùng cùng cách bố trí với tab Lịch.',
          topicSummary: {
            overview: ['Xem lại kết quả các vòng đã đá của giải.'],
            display: [
              'Cấu trúc giống tab Lịch thi đấu: tiêu đề, thanh ngày, nút ★ và Bộ lọc, danh sách theo ngày, tin của giải, cột Vua phá lưới.',
              'Tiêu đề ngày: “Hôm nay” hoặc “Chủ nhật, 8/11/2026”. Ngày mới nhất ở đầu.'
            ],
            rule: [
              'Chỉ hiện trận đã có kết quả và trận đang đá hôm nay. Mọi ngày có kết quả đều hiện.',
              'Chưa lọc và chỉ có một ngày có kết quả: ẩn thanh ngày và bộ lọc, dù ngày đó có nhiều trận.',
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
            rule: ['Mỗi tab Lịch thi đấu và Kết quả có bộ lọc riêng. Xem cách lọc trong đặc tả vùng Bộ lọc của giải.']
          },
          code: ['league-detail.js toggleResultsView / openFixturesView("results")']
        },
        block(SH.dayList('giai', true), { key: 'rs-list', tab: 'ket-qua', sel: '#hub-matches-container', id: 'LG-02', status: 'ok' }),
        {
          key: 'rs-favorite-group', tab: 'ket-qua', sel: '#hub-matches-container .lg-fixture-highlight[data-kind="favorite"]',
          name: 'Nhóm Đội yêu thích', id: 'LTD-06', status: 'ok',
          what: 'Gom kết quả của các đội đang theo dõi theo từng ngày.',
          topicSummary: {
            overview: [favoriteGroupOverview],
            display: [...favoriteGroupDisplay],
            rule: ['Chỉ hiện nhóm khi ngày đó có trận của đội bạn theo dõi trong danh sách kết quả.', ...favoriteGroupRules, 'Xếp trận trong nhóm theo giờ từ sớm đến muộn.']
          },
          code: ['league-detail.js renderLeagueDayMatches', 'league-detail.html #tpl-lg-fixture-highlight']
        },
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
              'Trên điện thoại, vuốt ngang bảng, cột hạng 24px và cột đội cố định khi cuộn.'
            ],
            rule: [
              'Số trận hòa bằng số trận đã đá trừ số trận thắng và thua.',
              ['Vạch màu cạnh số hạng cho biết đội có thể đi tiếp, dự cúp châu Âu hoặc xuống hạng tùy giải. Trang chỉ hiện vạch màu khi bảng có đủ số đội của giải. Xem ', a('bảng màu và số đội theo giải (LG-03)', `${DOC}#LG-03`), '.'],
              'Khi chưa có dữ liệu, bảng hiện “Chưa có dữ liệu bảng xếp hạng.” hoặc “Đang cập nhật danh sách ghi bàn.”',
              'Ba cầu thủ đứng đầu bảng ghi bàn có màu thứ hạng riêng.'
            ]
          },
          detail: [
            { title: 'Ý nghĩa vạch màu theo từng giải', items: [
              'Ngoại hạng Anh 20 đội: 1–4 Dự Champions League, 5 Dự Europa League, 18–20 Xuống hạng.',
              'La Liga, Serie A 20 đội: 1–4 C1, 5–6 Europa League, 18–20 Xuống hạng. Bundesliga 18 đội: 1–4, 5–6, 17–18.',
              'C1, Europa League, Conference League 36 đội: 1–8 Vào thẳng vòng 1/8, 9–24 Vào play-off vòng 1/8, 25–36 Bị loại.'
            ] },
            { title: 'FA Cup', items: [
              'Server ẩn tiêu đề và bảng xếp hạng (#lg-standings-heading, #lg-standings-card), tab đổi tên “Top cầu thủ ghi bàn” trên cả máy tính và điện thoại; chỉ còn bảng cầu thủ ghi bàn.',
              [a('Mở FA Cup', '/giai-dau/fa-cup/bang-xep-hang?specs=0'), ': không có bảng xếp hạng, có bảng ghi bàn.']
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
              'Trên điện thoại: hai phần xuống dòng, cao khoảng 86px.'
            ],
            rule: ['FA Cup: thanh này bị ẩn cùng bảng.']
          },
          code: ['league-detail.html #lg-standings-heading', 'league-detail.js renderLeagueBanner (#standings-league-name)']
        },
        {
          key: 'st-table', risks: ['R-26'], tab: 'bang-xep-hang', sel: '#lg-standings-card .vne-table-responsive', name: 'Bảng xếp hạng', id: 'LG-03', status: 'ok',
          what: 'Bảng cho biết thứ hạng, điểm số và kết quả gần đây của từng đội trong giải.',
          topicSummary: {
            overview: ['Xem thứ hạng và thành tích mọi đội.'],
            display: [
              'Mỗi hàng bắt đầu bằng số hạng, logo và tên đội. Bấm tên đội để mở trang của đội đó.',
              'Các cột Tr, T, H, B lần lượt là số trận đã đá, thắng, hòa và thua. BT là bàn thắng, BB là bàn bại, HS là hiệu số bàn thắng trừ bàn bại.',
              'Hiệu số dương có dấu +. Giá trị âm và số 0 có kiểu hiển thị riêng.',
              'Cột 5 trận gần nhất dùng ô T, H, B để chỉ thắng, hòa, thua. Nếu chưa có dữ liệu trận nào, cột hiện một ô trống.',
              'Trên điện thoại, vuốt ngang để xem các cột còn lại. Cột hạng rộng 24px và cột tên đội vẫn đứng yên.'
            ],
            rule: [
              ['Hạng 5 Ngoại hạng Anh đang hiển thị khác trang Trận. Xem ', a('R-26', `${DOC}#R-26`), '.'],
              'Số trận hòa bằng số trận đã đá trừ số trận thắng và thua.',
              'Khi chưa có dữ liệu, bảng hiện “Chưa có dữ liệu bảng xếp hạng.”',
              ['Vạch màu bên cạnh số hạng phân biệt các nhóm có kết quả khác nhau. Ví dụ, ở Champions League, hạng 1–8 vào thẳng vòng 1/8, hạng 9–24 đá play-off và hạng 25–36 bị loại. Xem ', a('ý nghĩa từng màu theo giải (LG-03)', `${DOC}#LG-03`), '.'],
              'Trang chỉ hiện vạch màu và phần giải thích màu khi bảng có đúng số đội dự kiến. Ví dụ, bảng Champions League phải có đủ 36 đội. Nếu bảng thiếu đội, thứ hạng và số liệu vẫn hiện như thường.'
            ]
          },
          code: ['league-detail.js renderFullStandingsPage / lgStandingsZones / LG_STANDINGS_ZONES', 'league-detail.html #tpl-lg-full-st-row', 'server.js GET /api/league-detail (standings / calculated.forme)']
        },
        {
          key: 'st-legend', tab: 'bang-xep-hang', sel: '#standings-legend-container, #lg-standings-card .lg-standings-notes', name: 'Chú giải BXH', id: 'LG-03', status: 'ok',
          what: 'Phần dưới bảng giải thích các nhóm thứ hạng theo màu, các ký hiệu T/H/B và những chữ viết tắt khác.',
          topicSummary: {
            overview: ['Giải thích màu và viết tắt để đọc bảng đúng.'],
            display: [
              ['Dưới bảng, mỗi màu có một nhãn giải thích, ví dụ “Vào thẳng vòng 1/8”. Nếu hai nhóm dùng chung màu, nhãn được ghép bằng dấu “ / ”. Xem ', a('ý nghĩa từng màu theo giải (LG-03)', `${DOC}#LG-03`), '.'],
              'Chú thích: ký hiệu T Thắng, H Hòa, B Thua; danh sách Tr Trận, T Thắng, H Hòa, B Bại, BT Bàn thắng, BB Bàn bại, HS Hiệu số.'
            ],
            rule: ['Dòng giải thích màu chỉ hiện khi giải có quy định tô màu và bảng có đúng số đội, ví dụ Champions League có 36 đội. Các chú thích về chữ viết tắt vẫn hiện.']
          },
          code: ['league-detail.js lgRenderStandingsLegend', 'league-detail.html .lg-standings-notes']
        },
        {
          key: 'st-scorers', tab: 'bang-xep-hang', sel: '.vne-full-standings-card.lg-full-scorers', name: 'Bảng cầu thủ ghi bàn', id: 'LG-03', status: 'ok',
          what: 'Bảng “Cầu thủ ghi bàn hàng đầu” đầy đủ dưới BXH.',
          topicSummary: {
            overview: ['Xem toàn bộ danh sách ghi bàn của giải; là đích của nút Xem tất cả ở các khối Vua phá lưới.'],
            display: [
              'Cột #, Cầu thủ (ảnh), CLB (logo, liên kết đội), Quốc tịch, Vị trí, Số trận, Kiến tạo, Bàn thắng. Ba hạng đầu có màu hạng.',
              'Khi mở liên kết có #lg-full-scorers, trang cuộn tới bảng ghi bàn và đặt đầu bảng ngay dưới banner.'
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
      readingGuide: [
        { key: 'banner', label: 'Nhận diện và theo dõi đội', summary: 'Nắm cách nhận diện đội, theo dõi và chuyển giữa các tab.',
          related: ['follow', 'tabs'] },
        { key: 'news', label: 'Tổng quan đội', summary: 'Nắm thứ tự ưu tiên tin và cách đọc nhanh lịch, kết quả gần đây và vị trí của đội.',
          related: ['hero', 'strip', 'side-schedule', 'side-standings'] },
        { key: 'fx-days', label: 'Timeline lịch thi đấu', summary: 'Chọn ngày hoặc vòng trên timeline và mở Bộ lọc Ngày, Tuần, Vòng.',
          related: ['filter', 'fx-filter-panel'] },
        { key: 'fx-list', label: 'Danh sách lịch thi đấu', summary: 'Đọc các nhóm trận bên dưới timeline và chuyển sang Kết quả khi đội hết lịch.',
          related: ['fx-row', 'fx-empty', 'fx-news'] },
        { key: 'fx-standings', label: 'Bảng xếp hạng bên phải', summary: 'Xem nhanh vị trí của đội và mở bảng xếp hạng đầy đủ.', related: [] },
        { key: 'rs-days', label: 'Timeline kết quả', summary: 'Chọn mốc thời gian và dùng Bộ lọc Ngày, Tuần, Vòng để đổi phạm vi kết quả.',
          related: ['rs-filter', 'rs-filter-panel'] },
        { key: 'rs-list', label: 'Danh sách trận đã đấu', summary: 'Xem kết quả theo ngày, đọc tỷ số và mở chi tiết từng trận.',
          related: ['rs-row', 'rs-news'] },
        { key: 'rs-schedule', label: 'Khối Lịch thi đấu', summary: 'Xem nhanh lịch sắp tới của đội ở cột phải và mở lịch đầy đủ.',
          related: ['rs-standings'] },
        { key: 'standings', summary: 'Nắm cách tìm hàng đội đang xem, đọc bảng chia nhóm và chú giải.',
          related: ['st-head', 'st-table', 'st-current', 'st-groups', 'st-legend', 'st-schedule'] },
        { key: 'squad', summary: 'Nắm cách xem tổng quan đội hình, lọc vị trí và đọc sơ đồ chiến thuật.',
          related: ['sq-head', 'sq-cards', 'sq-pos', 'sq-groups', 'sq-player-row', 'sq-pitch', 'sq-schedule', 'sq-standings'] }
      ],
      match: /^\/doi-bong\//,
      what: 'Trang của một đội: Tổng quan (tin, Lịch thi đấu, BXH rút gọn), Lịch thi đấu, Kết quả, Bảng xếp hạng, Đội hình.',
      rules: ['URL /doi-bong/{slug}-{id}[/tab]; máy chủ đọc id ở cuối slug.', 'Bấm tab cuộn về đầu trang và đưa bộ lọc của tab về mặc định.'],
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
              'Trái: logo và tên đội (liên kết về Tổng quan). Hàng tab ở giữa; nút Theo dõi ở phải trên máy tính.',
              'Cuộn xuống: banner dính sát mép trên. Cuộn lên: banner nằm dưới thanh đầu trang chính. Áp dụng trên máy tính và điện thoại.',
              'Từ 768px trở xuống: nút Theo dõi chuyển lên cạnh tên đội, tab xuống hàng dưới.'
            ],
            rule: [
              ['Dữ liệu từ ', a('/api/team-detail?slug=barcelona-529', '/api/team-detail?slug=barcelona-529'), '; máy chủ đọc ID ở cuối slug.'],
              'Trong lúc tải hiện khung chờ. Lỗi lần đầu hiện thông báo kèm nút Thử lại. Tự tải lại mỗi 2 giờ khi tab trình duyệt đang hiện.',
              'Logo lỗi thay bằng logo mặc định.'
            ]
          },
          detail: [
            { title: 'URL và tiêu đề trình duyệt', items: [
              'URL: /doi-bong/{slug}-{id} (Tổng quan), /lich-thi-dau, /ket-qua, /bang-xep-hang, /doi-hinh. Dự phòng ?slug=, ?team_id=, ?tab=.',
              'Tiêu đề: “{Đội} - Tổng quan & Tin tức - VnExpress Thể Thao”, “Lịch thi đấu {Đội} 2025/2026 - VnExpress”, “Kết quả bóng đá …”, “Bảng xếp hạng …”, “Đội hình & Cầu thủ …”. Mùa 2025/2026 lệch với trang giải (R-23).'
            ] }
          ],
          mobile: 'Tab Tổng quan là biểu tượng nhà; “Bảng xếp hạng” rút thành BXH; nút Theo dõi lên hàng tên đội.',
          risks: ['R-23'],
          code: ['team-detail.html .vne-league-banner', 'team-detail.js parseUrlRoute / loadLeagueDetailData / renderLeagueBanner', 'server.js GET /api/team-detail / resolveTeam']
        },
        {
          key: 'follow', sel: '#tm-favorite-team', name: 'Nút Theo dõi đội', id: 'FAV-01', status: 'ok',
          what: 'Nút Theo dõi ở banner, lưu đội vào đội yêu thích.',
          topicSummary: {
            overview: ['Lưu đội để đội lên khối Đội yêu thích ở trang Lịch, cột lọc trái và hộp Bộ lọc.'],
            display: [
              'Nút viền trắng trên nền banner, biểu tượng sao rỗng hoặc đặc. Nhãn “Theo dõi” khi chưa theo dõi và “Đang theo dõi” khi đã theo dõi.',
              'Bị khoá cho tới khi có ID đội. Máy tính nằm sau hàng tab; từ 768px trở xuống nằm trước hàng tab.'
            ],
            rule: [
              'Khách bấm Theo dõi: mở hộp đăng nhập (giữa màn hình trên máy tính, hộp mở từ mép dưới màn hình trên điện thoại); đăng nhập xong tự theo dõi đội đang xem.',
              'Đã đăng nhập: thông báo “Đã thêm {đội} vào đội yêu thích” hoặc “Đã bỏ {đội} khỏi đội yêu thích”.',
              'Danh sách đội theo dõi được dùng chung với trang Lịch trong cùng trình duyệt. Nếu đổi danh sách ở tab khác, nút tự cập nhật.'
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
              'Tổng quan là biểu tượng nhà (rỗng/đặc theo trạng thái), bốn tab chữ còn lại. Tab đang chọn có gạch dưới.',
              'Từ 768px trở xuống, “Bảng xếp hạng” rút thành BXH.'
            ],
            rule: [
              'Bấm tab để đổi nội dung, địa chỉ và tiêu đề trình duyệt. Trang cuộn lên đầu và đưa bộ lọc về mặc định.',
              'Đội hình: về mục Tất cả và chế độ Danh sách. Quay lại / Tiến tới đọc lại tab từ URL, không đặt lại bộ lọc.'
            ]
          },
          code: ['team-detail.js switchLeagueTab / resetTabToDefault / updatePageTitle']
        },
        {
          key: 'strip', sel: '.vne-top-schedule-widget', name: 'Dải trận (đang ẩn)', id: 'TM-04', status: 'hidden',
          what: 'Dải thẻ trận đầu trang đội. Có dữ liệu nhưng bị ẩn.',
          topicSummary: {
            overview: ['Vùng đang ẩn có chủ đích; Tổng quan dùng khối Lịch thi đấu / Kết quả ở cột phải thay thế.'],
            display: ['Section có thuộc tính hidden và CSS display: none !important trên body.page--doi-bong.'],
            rule: [
              'Server vẫn trả topMatches: 4 trận KT gần nhất (theo thời gian tăng dần) + 8 trận sắp tới.',
              'Muốn bật lại phải bỏ cả hidden trong team-detail.html và rule ẩn trong team-detail.css. Dải giữ tỷ số trận từ nguồn và chỉ hiện luân lưu khi có đủ cặp số.'
            ]
          },
          code: ['team-detail.html section.vne-top-schedule-widget[hidden]', 'css/pages/team-detail.css .vne-top-schedule-widget', 'team-detail.js renderTopMatchWidget']
        },
        {
          key: 'hero', tab: 'tong-quan', sel: '#league-hero-article-container', name: 'Tin lớn', id: 'TM-04', status: 'ok',
          what: 'Tin đầu tiên trong danh sách, hiện cỡ lớn ở đầu cột tin Tổng quan.',
          topicSummary: {
            overview: ['Nhấn mạnh tin mới nhất liên quan tới đội.'],
            display: ['Ảnh lớn, tiêu đề, đoạn mở đầu, thời gian.'],
            rule: ['Là phần tử đầu của danh sách tin đội (xem Danh sách tin), nên có thể là tin không nhắc tên đội khi đội ít tin (R-18).']
          },
          risks: ['R-18'],
          code: ['team-detail.js tmNewsHeroEl / renderNewsSection']
        },
        {
          key: 'news', tab: 'tong-quan', sel: '#tab-pane-tong-quan .vne-league-news-column', name: 'Tin lớn và danh sách tin', id: 'TM-04', status: 'ok',
          what: 'Danh sách tin ở tab Tổng quan, ưu tiên tin về đội và giải chính.',
          topicSummary: {
            overview: ['Giúp người đọc xem tin về đội và giải chính ngay trong tab Tổng quan.'],
            display: [
              'Tối đa 30 tin, gồm 1 tin lớn và tối đa 29 tin bên dưới.',
              'Từ 768px trở xuống: khối Lịch thi đấu/Kết quả và BXH rút gọn chèn sau tin thứ 3 (tính cả tin lớn).'
            ],
            rule: [
              'Ưu tiên tin từ RSS Thể thao VnExpress theo thứ tự: tin về đội, tin về giải chính của đội, rồi các tin còn lại trong nguồn.',
              'Lấy tin đầu làm tin lớn. Khi không có tin, hiện “Đang cập nhật tin tức...”.'
            ]
          },
          detail: [
            { title: 'Cách xác định tin về đội và giải', items: [
              'Ghép tiêu đề, mô tả và tên chuyên mục rồi so khớp không phân biệt chữ hoa, chữ thường.',
              'Có tên đội: đưa vào nhóm đầu và dùng tên đội làm nhãn chuyên mục.',
              'Chỉ có tên giải chính: đưa vào nhóm thứ hai. Tin còn lại vào nhóm cuối. Giữ thứ tự nguồn trong mỗi nhóm.'
            ] }
          ],
          mobile: 'Khối Lịch thi đấu và BXH chèn sau tin thứ 3.',
          code: ['server.js /api/team-detail teamNews', 'team-detail.js renderNewsSection / positionOverviewSchedule']
        },
        block(SH.ad(), { key: 'ad-overview', tab: 'tong-quan', sel: '.vne-league-sidebar-column > .vne-news-ad', id: 'TM-04', status: 'ok' }),
        {
          key: 'side-schedule', tab: 'tong-quan', sel: '#tm-sidebar-schedule', name: 'Lịch thi đấu (khối)', id: 'TM-01', status: 'ok',
          what: 'Khối 3 trận ở cột phải Tổng quan: trận sắp tới, hoặc kết quả gần nhất khi đội đã đá hôm nay hay hết lịch.',
          topicSummary: {
            overview: ['Cho biết nhanh trận tới hoặc kết quả mới nhất của đội và dẫn sang tab tương ứng.'],
            display: [
              'Tiêu đề “Lịch thi đấu” hoặc “Kết quả”. Ba hàng trận gọn: hai đội, giờ và ngày d/m (bỏ năm). Nút Xem thêm ở cuối.',
              'Trên máy tính: cột phải ngay dưới quảng cáo 300×600, trên BXH rút gọn. Trên điện thoại: chèn sau tin thứ 3.'
            ],
            rule: [
              'Lịch: 3 trận chưa đá (NS, TBD) sớm nhất. Đổi sang Kết quả (3 trận KT mới nhất) khi không còn trận sắp tới hoặc đội đã có trận kết thúc hôm nay.',
              'Bấm “Xem thêm” để mở Lịch thi đấu hoặc Kết quả theo tiêu đề khối. Bấm tên đội để mở trang đội, hoặc bấm phần còn lại của hàng để mở trang trận.',
              'Không có trận phù hợp: ẩn khối.'
            ]
          },
          code: ['team-detail.js renderSidebarSchedule / positionOverviewSchedule / tmScheduleRowEl(linkNameOnly)']
        },
        {
          key: 'side-standings', tab: 'tong-quan', sel: '#tm-sidebar-standings', name: 'BXH rút gọn', id: 'TM-01', status: 'ok',
          what: 'Khối 5 hàng BXH của giải chính ở cột phải Tổng quan, đội đang xem tô nổi.',
          topicSummary: {
            overview: ['Cho biết vị trí của đội trong giải chính.'],
            display: [
              'Cột #, Đội (logo, tên là liên kết), Trận, Điểm. Hàng đội đang xem có nền nổi. Nút Xem thêm tới tab Bảng xếp hạng.',
              'Trên máy tính: dưới khối Lịch thi đấu. Trên điện thoại: ngay sau khối Lịch thi đấu trong luồng tin.'
            ],
            rule: [
              'Lấy 5 đội đầu cùng bảng với đội đang xem. Đội hạng 6 trở xuống thay hàng thứ 5 bằng chính đội đó.',
              'Ẩn khối nếu chưa có bảng xếp hạng hoặc bảng không có đội đang xem.'
            ]
          },
          code: ['team-detail.js renderSidebarStandings', 'server.js /api/team-detail (isCurrentTeam)']
        },
        {
          key: 'fixtures', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau', name: 'Tab Lịch thi đấu', id: 'TM-05', status: 'ok',
          what: 'Lịch của đội ở mọi giải từ Hôm nay về sau, nhóm theo ngày, kèm thanh ngày và bộ lọc.',
          topicSummary: {
            overview: ['Xem mọi trận sắp tới của đội, nhảy tới ngày và lọc theo ngày, tuần, vòng.'],
            display: [
              'Tiêu đề “Lịch thi đấu bóng đá {Đội}”. Thanh ngày có trận (cố định khi cuộn) và nút Bộ lọc.',
              'Mỗi ngày: tiêu đề “Hôm nay, …” hoặc “Chủ nhật, 22/11/2026”, các hàng trận theo giờ. Cuối tab là tin mới nhất.',
              'Hàng trận dùng chung kiểu với Chi tiết giải.'
            ],
            rule: [
              'Tìm trận của đội trong 28 giải bằng mã đội hoặc tên đội trong địa chỉ trang. Hiện tất cả các ngày có trận từ hôm nay trở đi.',
              'Không có trận sắp tới: ẩn bộ lọc, hiện “Chưa có lịch thi đấu sắp tới của {đội}.” và nút “Xem kết quả đã diễn ra”.',
              'Chỉ có một trận và không lọc: ẩn thanh ngày. Rỗng sau khi lọc: “Chưa có lịch thi đấu phù hợp.”'
            ]
          },
          detail: [
            { title: 'Đã biết', items: [
              'Tiêu đề ngày bỏ số 0 đầu ở ngày và tháng, ví dụ “Thứ năm, 3/12/2026”.',
              'Dữ liệu mở rộng theo dữ liệu trận lưu tạm của từng giải trên server; giải chưa nạp cache có thể thiếu trận.'
            ] }
          ],
          code: ['team-detail.js switchFixturesViewMode / tmFixtureGroups / teamFixtureDayData / renderTeamMatchesByDate', 'server.js /api/team-detail (teamFixturesMap)']
        },
        block(SH.dayStrip('doi', false), { key: 'fx-days', name: 'Timeline lịch thi đấu', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .tm-fixture-controls', id: 'TM-05', status: 'ok' }),
        {
          key: 'filter', tab: 'lich-thi-dau', sel: '#tm-fixture-filter-toggle', name: 'Bộ lọc của đội', id: 'CH-09', status: 'ok',
          what: 'Nút Bộ lọc ở tab Lịch thi đấu và Kết quả của đội: lọc theo Ngày, Tuần hoặc Vòng.',
          topicSummary: {
            overview: [],
            display: [
              'Hộp có tiêu đề, nút ×, tab Ngày · Tuần · Vòng, nội dung và nút Đặt lại.',
              'Trên 768px, hộp mở dưới nút. Từ 768px trở xuống, hộp mở từ mép dưới màn hình.',
              'Tuần hiện khoảng ngày và số trận. Vòng có nhãn trạng thái.'
            ],
            rule: [
              'Chọn một mục đang bật để áp dụng ngay cho tab hiện tại. Hộp đóng và tiêu điểm trở về nút Bộ lọc.',
              'Tab Tuần khóa các mục ghi “Không có trận”. Tab Vòng hiện “Chưa có thông tin vòng đấu.” khi thiếu dữ liệu.',
              '“Đặt lại” về chế độ Ngày ở ngày đầu của dải và chỉ bật khi khác mặc định.'
            ]
          },
          taskflow: {
            title: 'Lọc lịch và kết quả của đội',
            showSteps: true,
            branchOutcomes: true,
            start: 'Bấm Bộ lọc trong Lịch thi đấu hoặc Kết quả',
            decision: 'Bạn muốn xem theo mốc nào?',
            branches: [
              { label: 'Ngày', steps: ['Chọn một ngày đang bật trong lưới tháng.'], outcome: 'Danh sách hiện trận của ngày đã chọn.' },
              { label: 'Tuần', steps: ['Chọn tuần có trận, hoặc bấm “Chọn tuần khác trong lịch” để mở lưới tháng.'], outcome: 'Danh sách hiện trận của tuần đã chọn.' },
              { label: 'Vòng', steps: ['Chọn vòng có dữ liệu.'], outcome: 'Danh sách hiện trận của vòng đã chọn.' }
            ],
            alternatives: [
              { label: 'Đóng hộp trước khi chọn', text: 'Giữ bộ lọc đang áp dụng.' },
              { label: 'Tuần không có trận', text: 'Tuần bị khóa trong danh sách. Bạn vẫn có thể chọn tuần khác.' },
              { label: 'Bấm Đặt lại', text: 'Về chế độ Ngày tại ngày đầu của dải.' }
            ]
          },
          code: ['team-detail.js toggleTeamFixtureFilter / setTeamFixtureFilterMode / applyTeamFixtureFilter / resetTeamFixtureFilter', 'team-detail.js tmFilterGrid / closeTeamFixtureFilter']
        },
        block(SH.dayList('doi', false), { key: 'fx-list', name: 'Danh sách lịch thi đấu', tab: 'lich-thi-dau', sel: '#fixtures-matches-container', id: 'TM-05', status: 'ok' }),
        block(SH.matchRow('doi'), { key: 'fx-row', tab: 'lich-thi-dau', sel: '#fixtures-matches-container .tm-schedule-match', id: 'CH-02', status: 'ok' }),
        {
          key: 'fx-empty', tab: 'lich-thi-dau', sel: '#fixtures-matches-container .tm-no-fixtures', name: 'Không còn lịch sắp tới', id: 'TM-05', status: 'ok',
          what: 'Tab Lịch thi đấu hiện thông báo này khi đội không còn trận nào từ hôm nay trở đi.',
          topicSummary: {
            overview: ['Không để tab trống; dẫn người đọc sang kết quả đã đá.'],
            display: [
              'Thông báo “Chưa có lịch thi đấu sắp tới của {đội}.” và nút viền “Xem kết quả đã diễn ra ›”.',
              'Thanh ngày và nút Bộ lọc bị ẩn.'
            ],
            rule: [
              'Xét danh sách chưa áp dụng bộ lọc. Nếu đội không có trận nào từ hôm nay trở đi, trang hiện thông báo.',
              'Bấm nút để chuyển sang tab Kết quả của đội.',
              'Chỉ thấy với đội đã hết lịch, ví dụ đội tuyển sau đợt tập trung; Barcelona hiện không có trạng thái này.'
            ]
          },
          code: ['team-detail.js switchFixturesViewMode (hasSchedule)', 'team-detail.html #tpl-tm-no-fixtures']
        },
        block(SH.tabNews('doi', false), { key: 'fx-news', tab: 'lich-thi-dau', sel: '#fixtures-results-news-section', id: 'TM-05', status: 'bug' }),
        block(SH.ad(), { key: 'fx-ad', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau .vne-news-ad', id: 'TM-05', status: 'ok' }),
        block(SH.tmStand(), { key: 'fx-standings', name: 'Bảng xếp hạng bên phải', tab: 'lich-thi-dau', sel: '#tm-fixtures-standings', id: 'TM-01', status: 'ok' }),
        {
          key: 'results', tab: 'ket-qua', sel: '#tab-pane-ket-qua', name: 'Tab Kết quả', id: 'TM-02', status: 'ok',
          what: 'Tab Kết quả hiện các trận đã kết thúc và các trận đang đá hôm nay của đội. Ngày mới nhất nằm ở đầu.',
          topicSummary: {
            overview: ['Xem lại các trận đã đá của đội ở mọi giải.'],
            display: [
              'Tiêu đề “Kết quả bóng đá {Đội}”, thanh ngày, nút Bộ lọc, danh sách theo ngày, tin cuối tab.',
              'Ngày Hôm nay có tiêu đề “Hôm nay”.'
            ],
            rule: [
              'Chỉ hiện trận đã có kết quả và trận đang đá hôm nay. Mọi ngày có kết quả đều hiện.',
              'Rỗng: “Chưa có kết quả trận đấu.”',
              'Dùng dữ liệu trận máy chủ đã nạp cho các giải. Danh sách chỉ bao phủ khoảng gần đây mà nguồn cung cấp.'
            ]
          },
          code: ['team-detail.js renderPastResults / switchResultsViewMode / tmFixtureGroups(results)']
        },
        block(SH.dayStrip('doi', true), { key: 'rs-days', tab: 'ket-qua', sel: '#tab-pane-ket-qua .tm-fixture-controls', name: 'Timeline kết quả', id: 'TM-02', status: 'ok' }),
        {
          key: 'rs-filter', tab: 'ket-qua', sel: '#tm-results-filter-toggle', name: 'Bộ lọc (Kết quả)', id: 'CH-09', status: 'ok',
          what: 'Nút Bộ lọc trong tab Kết quả của đội cho phép chọn theo ngày, tuần hoặc vòng.',
          shared: 'Dùng chung với Bộ lọc tab Lịch thi đấu trang Đội (vùng “Bộ lọc của đội”); mỗi tab dùng phạm vi dữ liệu riêng.',
          topicSummary: {
            overview: ['Thu hẹp kết quả theo ngày, tuần hoặc vòng.'],
            display: ['Hộp “Bộ lọc kết quả”. Lưới ngày chỉ bật ngày có kết quả; Tuần liệt kê từ tuần gần nhất lùi về quá khứ.'],
            rule: ['Tuần ghi “Không có trận” bị khóa. Chọn mục đang bật để cập nhật kết quả và đóng hộp. Khi chuyển sang tab khác rồi quay lại, bộ lọc trở về mặc định.']
          },
          code: ['team-detail.js toggleTeamFixtureFilter / setTeamFixtureFilterMode("results")']
        },
        block(SH.dayList('doi', true), { key: 'rs-list', tab: 'ket-qua', sel: '#hub-matches-container', name: 'Danh sách trận đã đấu', id: 'TM-02', status: 'ok' }),
        block(SH.matchRow('doi'), { key: 'rs-row', tab: 'ket-qua', sel: '#hub-matches-container .tm-schedule-match', id: 'CH-02', status: 'ok' }),
        block(SH.tabNews('doi', true), { key: 'rs-news', tab: 'ket-qua', sel: '#hub-results-news-section', id: 'TM-02', status: 'bug' }),
        block(SH.ad(), { key: 'rs-ad', tab: 'ket-qua', sel: '#tab-pane-ket-qua .vne-news-ad', id: 'TM-02', status: 'ok' }),
        block(SH.tmSched(), { key: 'rs-schedule', tab: 'ket-qua', sel: '#tm-results-schedule', name: 'Khối Lịch thi đấu', id: 'TM-01', status: 'ok' }),
        block(SH.tmStand(), { key: 'rs-standings', tab: 'ket-qua', sel: '#tm-results-standings', id: 'TM-01', status: 'ok' }),
        {
          key: 'standings', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'TM-05', status: 'bug',
          what: 'BXH đầy đủ của giải chính, đội đang xem tô nổi; giải chia bảng đưa bảng của đội lên đầu.',
          topicSummary: {
            overview: ['Xem vị trí của đội và toàn bộ bảng của giải chính.'],
            display: [
              'Trên máy tính: #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất. Từ 768px trở xuống cột Điểm đứng sau B; bảng cuộn ngang, cột hạng 24px và CLB cố định.',
              'Giải chia bảng: tiêu đề “Bảng X · {giải}”, bảng của đội lên đầu, các bảng khác dưới “Các bảng khác”, lặp tiêu đề cột ở mỗi bảng; chú thích đặt sau bảng đầu và cuối danh sách.'
            ],
            rule: [
              'Vạch màu: bảng thường hạng 1–4, 5–6 và 3 hạng cuối; giải chia bảng chỉ tô nhất bảng và cuối bảng (bảng từ 3 đội).',
              'Số trận hòa bằng số trận đã đá trừ số trận thắng và thua. Cột phong độ cho biết kết quả của tối đa 5 trận gần nhất.',
              'Khi chưa có bảng xếp hạng, tab hiện “Chưa có dữ liệu bảng xếp hạng.”',
              'Nếu bảng có dữ liệu nhưng thiếu đội đang xem, trang vẫn giữ nguyên các đội và thứ hạng trong bảng.',
              'Nếu thiếu phong độ, cột 5 trận gần nhất hiện dấu “–”.'
            ]
          },
          detail: [
            { title: 'Chú thích', items: [
              'Bảng thường: “Vòng bảng Champions League / Top đầu”, “Dự Europa League / Play-off”, “Nhóm cuối bảng / Xuống hạng”.',
              'Giải chia bảng: “Nhất bảng / Đi tiếp hoặc thăng hạng” và “Cuối bảng / Xuống hạng hoặc play-off”.',
              'Vạch màu trang đội tính theo thứ hạng cố định, không theo cấu hình từng giải như trang giải.'
            ] }
          ],
          mobile: 'Bảng cuộn ngang, cột hạng và CLB đứng yên; cột Điểm sau cột B.',
          risks: ['R-23'],
          code: ['team-detail.js renderFullStandingsPage / tmGroupLabel / tmSyncStandingsLegend']
        },
        {
          key: 'st-head', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang .vne-subpage-header-bar', name: 'Tiêu đề BXH', id: 'TM-05', status: 'ok',
          what: 'Thanh tiêu đề trên bảng: giải chính của đội và mùa giải.',
          topicSummary: {
            overview: ['Cho biết bảng đang xem là của giải nào.'],
            display: [
              '“Bảng xếp hạng chi tiết - {Giải} ({Đội})” (phần tên màu đỏ), bên phải “Mùa giải 2026/2027”.',
              'Trên điện thoại: xuống dòng, cao khoảng 86px.'
            ],
            rule: ['Tiêu đề cho biết bảng xếp hạng thuộc giải chính của đội.']
          },
          code: ['team-detail.js renderLeagueBanner (#standings-league-name)', 'server.js resolveTeam (primaryLeague)']
        },
        {
          key: 'st-table', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang .vne-table-responsive', name: 'Bảng xếp hạng đội', id: 'TM-05', status: 'ok',
          what: 'Bảng đầy đủ của giải chính, đội đang xem tô nổi.',
          topicSummary: {
            overview: ['Xem toàn bộ bảng và so sánh đội với các đối thủ.'],
            display: [
              'Trên máy tính: #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất. Trên điện thoại: cột Điểm chuyển ra sau B.',
              'Trên điện thoại: bảng cuộn ngang (hàng rộng khoảng 580px trong khung 329px), cột hạng 24px và CLB cố định.',
              'Vạch màu theo thứ hạng cố định: hạng 1–4, 5–6, 3 hạng cuối.'
            ],
            rule: [
              'Đổi qua lại mốc 768px: bảng dựng lại để đổi vị trí cột Điểm.',
              'Khi chưa có bảng xếp hạng, hiện “Chưa có dữ liệu bảng xếp hạng.” và ẩn phần chú giải.',
              'Nếu thiếu đội đang xem, giữ nguyên bảng và không tô hàng nào cho đội đó.',
              'Nếu thiếu phong độ, cột 5 trận gần nhất hiện dấu “–”.'
            ]
          },
          code: ['team-detail.js renderFullStandingsPage', 'server.js /api/team-detail (standings)']
        },
        {
          key: 'st-current', tab: 'bang-xep-hang', sel: '#full-standings-tbody .vne-current-team-row', name: 'Hàng đội đang xem', id: 'TM-05', status: 'ok',
          what: 'Hàng của đội đang xem trong bảng, có nền nổi.',
          shared: 'Cùng cách tô với khối Bảng xếp hạng cột phải (vne-current-team-row).',
          topicSummary: {
            overview: ['Giúp tìm ngay vị trí của đội trong bảng dài.'],
            display: ['Nền nổi toàn hàng; các cột giữ nguyên.'],
            rule: ['Trang chỉ tô hàng của đội đang xem nếu đội đó có trong bảng xếp hạng.']
          },
          code: ['team-detail.js renderFullStandingsPage (isCur)']
        },
        {
          key: 'st-groups', tab: 'bang-xep-hang', sel: '#full-standings-tbody .tm-st-group-row', name: 'Nhóm bảng (giải chia bảng)', id: 'TM-05', status: 'ok',
          what: 'Hàng tiêu đề bảng khi giải chính chia bảng (ví dụ Nations League).',
          topicSummary: {
            overview: ['Đưa bảng của đội lên đầu và giữ các bảng khác bên dưới.'],
            display: [
              'Tiêu đề “Bảng X · {giải}”; bảng của đội đầu tiên, sau đó hàng “Các bảng khác”.',
              'Mỗi bảng sau lặp lại tiêu đề cột. Chú thích đặt sau bảng đầu và cuối danh sách.'
            ],
            rule: [
              'Chỉ hiện tiêu đề nhóm khi dữ liệu có ít nhất hai bảng. Ví dụ, trang Barcelona dùng bảng La Liga chung nên không có tiêu đề nhóm.',
              'Vạch màu: nhất bảng; cuối bảng khi bảng có từ 3 đội. Chú giải đổi sang “Nhất bảng / …” và “Cuối bảng / …”.'
            ]
          },
          code: ['team-detail.js renderFullStandingsPage (isGrouped) / tmGroupLabel / tmSyncStandingsLegend']
        },
        {
          key: 'st-legend', tab: 'bang-xep-hang', sel: '#tm-standings-footer', name: 'Chú giải BXH', id: 'TM-05', status: 'ok',
          what: 'Phần dưới bảng giải thích màu của các nhóm thứ hạng, ký hiệu T/H/B và các chữ viết tắt.',
          shared: 'Cùng nội dung chú thích với trang Giải; khác nhãn vùng màu.',
          topicSummary: {
            overview: ['Giải thích màu và viết tắt.'],
            display: [
              'Ba màu: “Vòng bảng Champions League / Top đầu”, “Dự Europa League / Play-off”, “Nhóm cuối bảng / Xuống hạng”.',
              'Ký hiệu T Thắng, H Hòa, B Thua và danh sách viết tắt Tr, T, H, B, BT, BB, HS.'
            ],
            rule: ['Nếu giải chia bảng, ẩn màu của nhóm giữa. Chú thích chỉ còn “Nhất bảng” và “Cuối bảng”.']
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
              'Sơ đồ sân hiện HLV, sơ đồ (ví dụ 4-3-3) và số áo, tên 11 người. Trên điện thoại, đặt sơ đồ dưới cùng; tên cầu thủ 16px.'
            ],
            rule: [
              'Bấm tab vị trí để lọc nhóm. Nút Thống kê mở dòng chi tiết: quốc tịch, tuổi, chiều cao, chân thuận, bàn, kiến tạo, điểm.',
              'Đưa chuột lên cầu thủ trên sơ đồ để tô hàng tương ứng trong danh sách.',
              'Dữ liệu mẫu: bộ đội hình có sẵn trong server; đội ngoài bộ mẫu được sinh tự động (tên SVĐ, giá trị, năm thành lập, quốc tịch…).'
            ]
          },
          detail: [
            { title: 'Nguồn dữ liệu (server.js buildFullTeamSquad)', items: [
              'Ưu tiên FULL_TEAM_ROSTERS; nếu không có thì dựng từ TEAM_SQUADS và bổ sung cầu thủ để đủ 3 thủ môn, 7 hậu vệ, 7 tiền vệ, 5 tiền đạo.',
              'Thiếu sơ đồ thì tự điền 4-3-3 hoặc 4-2-3-1 (R-20). Ảnh cầu thủ chỉ hiện khi là URL https.',
              'Đã kiểm Barcelona: 22 cầu thủ (2 thủ môn, 6 hậu vệ, 10 tiền vệ, 4 tiền đạo), giá trị ước tính €940 triệu.'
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
              'Trên điện thoại: hai phần xếp dọc.'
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
              'Máy tính 4 thẻ một hàng; điện thoại lưới 2 × 2.',
              'Ví dụ Barcelona: 22 cầu thủ · 25,5 tuổi · 9 cầu thủ · €940 triệu. Số thập phân dùng dấu phẩy.'
            ],
            rule: ['Số liệu do máy chủ trả trong squad.overview. Máy chủ dùng dữ liệu mẫu nếu có. Nếu không, máy chủ tự tạo dữ liệu và chọn giá trị €180–629 triệu dựa trên ID đội.']
          },
          risks: ['R-20'],
          code: ['team-detail.js renderSquadPage', 'server.js buildFullTeamSquad (overview)']
        },
        {
          key: 'sq-pos', tab: 'doi-hinh', sel: '#squad-pos-tabs', name: 'Tab vị trí', id: 'TM-03', status: 'ok',
          what: 'Chọn một tab có gạch chân để xem các cầu thủ theo vị trí.',
          topicSummary: {
            overview: ['Xem riêng thủ môn, hậu vệ, tiền vệ hoặc tiền đạo.'],
            display: [
              'Tất cả (n) · Thủ môn (n) · Hậu vệ (n) · Tiền vệ (n) · Tiền đạo (n); thành phần vds-tabs, tab chọn gạch chân đỏ.',
              'Trên điện thoại, vuốt ngang khi chật.'
            ],
            rule: [
              'Khi chọn tab, danh sách chỉ hiện cầu thủ ở vị trí tương ứng (sự kiện vds:change). Số trong ngoặc đếm cầu thủ theo posCode.',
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
              'Trên điện thoại: tên cầu thủ 16px, tiêu đề cột Trận 13px; dòng thống kê mở rộng chiếm 3 cột.',
              'Đưa chuột lên cầu thủ ở sơ đồ thì hàng tương ứng được tô.'
            ],
            rule: [
              'Chọn tab vị trí để đổi nhóm cầu thủ đang xem.',
              'Nút Thống kê mở/đóng dòng chi tiết: Quốc tịch, Tuổi, Chiều cao, Chân thuận, Bàn, Kiến tạo, Điểm.',
              'Điểm dùng dấu phẩy thập phân. Số liệu còn thiếu hiện dấu “–”.',
              'Nhóm không có cầu thủ thì không hiện.'
            ]
          },
          detail: [
            { title: 'Luồng xem cầu thủ', flow: true, items: [
              'Vào tab Đội hình: danh sách Tất cả, mọi dòng thống kê đóng.',
              'Chọn tab vị trí: danh sách chỉ còn nhóm đó.',
              'Bấm Thống kê ở một hàng: mở dòng chi tiết ngay dưới; bấm lại để đóng.',
              'Đưa chuột lên cầu thủ trên sơ đồ (desktop): hàng của cầu thủ đó được tô để đối chiếu.'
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
              'Chân sân: tên HLV và sơ đồ (ví dụ 4-2-3-1).',
              'Trên máy tính: đầu cột phải, ngay dưới quảng cáo. Trên điện thoại: dưới danh sách cầu thủ. Nút chuyển Danh sách / Sơ đồ có trong markup nhưng ẩn; hai phần luôn cùng hiện.'
            ],
            rule: ['Lấy squad.starters theo line (0–3). Thiếu sơ đồ dùng “4-3-3”, thiếu HLV dùng “HLV CLB” (R-20).']
          },
          risks: ['R-20'],
          code: ['team-detail.js renderSquadVisualPitch', 'css/pages/team-detail.css .tm-squad-view-tabs']
        },
        block(SH.tmSched(), { key: 'sq-schedule', tab: 'doi-hinh', sel: '#tm-squad-schedule', id: 'TM-01', status: 'ok' }),
        block(SH.tmStand(), { key: 'sq-standings', tab: 'doi-hinh', sel: '#tm-squad-standings', id: 'TM-01', status: 'ok' }),
        block(SH.ad(), { key: 'sq-ad', tab: 'doi-hinh', sel: '.tm-squad-sidebar > .vne-news-ad', id: 'TM-03', status: 'ok' })
      ]
    },
    {
      key: 'tran', name: 'Chi tiết trận', id: 'MD-07',
      readingGuide: [
        { key: 'card', summary: 'Nắm thứ tự các vùng của Header trận và cách trạng thái quyết định giờ đá, tỷ số và dữ liệu đi kèm.',
          related: ['league-bar', 'datebar', 'status', 'score', 'channels', 'scorers', 'share', 'dock'] },
        { key: 'add-calendar', summary: 'Biết khi nào nút Nhắc lịch xuất hiện và cách thêm trận vào Google Calendar hoặc tải tệp lịch.',
          related: ['calendar-dialog'] },
        { key: 'tabs', summary: 'Nắm tab nào xuất hiện và tab nào mở mặc định theo giai đoạn của trận.',
          related: ['form', 'lineups', 'standings', 'st-table', 'st-notes', 'related'] },
        { key: 'news', label: 'Tin tức và tóm tắt trận', summary: 'Nắm cách chọn và phân trang tin, vị trí khối tóm tắt và đường sang tab chi tiết.',
          related: ['summary', 'sum-stats', 'sum-form', 'sum-standings', 'sum-next', 'sum-lineups'] },
        { key: 'timeline', label: 'Diễn biến và nội dung sau khi trận bắt đầu', summary: 'Nắm cách đọc mốc trận và tìm số liệu, tường thuật hoặc tổng thuật khi tab tương ứng xuất hiện.',
          related: ['timeline-more', 'stats', 'commentary', 'recap', 'comments'] }
      ],
      match: /^\/tran-dau\//,
      what: 'Trang một trận: header theo trạng thái và bộ tab đổi theo giai đoạn (chưa diễn ra, đang đá, đã kết thúc, hoãn/hủy).',
      rules: ['URL /tran-dau/{home}-vs-{away}-{id}[/tab]; sai phần chữ nhưng đúng id vẫn mở đúng trận.', 'Trạng thái lấy từ bản ghi thật; không rõ thì “Chưa xác định”.'],
      regions: [
        block(SH.topAd(), { key: 'top-ad', sel: '.ltd-top-ad', id: 'CH-10', status: 'ok' }),
        block(SH.detailHeader(), { key: 'header', sel: '.ltd-site-header', id: 'CH-10', status: 'ok' }),
        block(SH.detailSearch(), { key: 'header-search', sel: '.ltd-header-search-mobile, .ltd-header-search-desktop', id: 'CH-11', status: 'ok' }),
        {
          key: 'dock', sel: '.vne-md-dock-wrap.is-stuck .vne-md-dock, .vne-md-dock-wrap.is-stuck', name: 'Thanh gọn khi cuộn', id: 'MD-10', status: 'ok',
          what: 'Thanh gọn giữ tên hai đội, tỷ số hoặc ngày giờ và các tab khi cuộn qua khung đầu trận.',
          topicSummary: {
            overview: ['Giữ thông tin trận và tab trong tầm mắt khi đọc nội dung dài.'],
            display: [
              'Hàng trên: tên + logo đội nhà · khối giữa · logo + tên đội khách. Khối giữa: tỷ số khi đang đá/đã xong; “d/m | giờ” khi chưa đá hoặc hoãn.',
              'Hàng dưới lặp lại các tab đang có và cuộn ngang khi thiếu chỗ.',
              'Cuộn qua khung đầu trận: thanh gọn xuất hiện trên máy tính và điện thoại. Cuộn xuống bám mép trên. Cuộn lên bám ngay dưới thanh đầu trang chính.'
            ],
            rule: [
              'Đồng bộ theo sự kiện cuộn (requestAnimationFrame): đọc ngày từ thanh ngày, giờ hoặc tỷ số từ khối giữa.',
              'Bấm tab ở thanh gọn: đổi tab như thanh tab chính và cuộn về đầu nội dung tab, ngay dưới thanh.',
              'Tab bị ẩn (ví dụ Trận liên quan khi không có trận) cũng bị gỡ khỏi thanh gọn.'
            ]
          },
          mobile: 'Thanh gọn giữ tên hai đội và cho cuộn ngang dải tab.',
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
              'Kênh phát sóng và người ghi bàn chỉ xuất hiện khi có dữ liệu phù hợp với trạng thái trận.',
              'Từ 768px trở xuống, khi cuộn qua Header trận, thanh gọn giữ tên hai đội, thông tin trận và dải tab.'
            ],
            rule: [
              ['Dữ liệu từ ', a('/api/match-detail?fixture_id=1570455', '/api/match-detail?fixture_id=1570455'), '. Trạng thái tra lại theo bản ghi thật trong /api/fixtures (theo ngày, theo giải, rồi toàn bộ).'],
              'Không tra được bản ghi: dùng trạng thái máy chủ trả; vẫn không có thì “Chưa xác định”, không đoán đã kết thúc.',
              'Bấm tên giải để mở trang giải, hoặc bấm tên đội để mở trang đội.'
            ]
          },
          display: [
            examples('Bốn trạng thái của Header trận', ['Trạng thái', 'Khối giữa', 'Thông tin bên dưới'], [
              ['Chưa diễn ra', 'Giờ và ngày thi đấu. Hiện đếm ngược và Nhắc lịch khi đủ điều kiện.', 'Kênh nếu có.'],
              ['Đang diễn ra', 'Tỷ số trực tiếp. Hiện tỷ số hiệp một sau phút 45 hoặc khi nghỉ giữa hiệp.', 'Kênh và người ghi bàn nếu có.'],
              ['Đã kết thúc', 'Tỷ số chung cuộc. Thêm tỷ số luân lưu nếu có.', 'Người ghi bàn nếu có. Trận 0–0 ẩn dòng Hiệp một.'],
              ['Hoãn hoặc hủy', 'Nhãn trạng thái thay giờ hoặc tỷ số. Thanh ngày giữ ngày dự kiến.', 'Kênh nếu có.']
            ]),
            examples('Bố cục và token', ['Vùng', 'Thông số'], [
              ['Hàng giải trên điện thoại (≤768px)', 'Padding ngang --vds-spacing-sm. Khoảng cách trong liên kết --vds-spacing-xs.'],
              ['Tên đội', 'Arial. Máy tính dùng --vds-typography-font-size-1200, điện thoại dùng --vds-typography-font-size-700.'],
              ['Kênh phát sóng', 'Khoảng cách --vds-spacing-xs, vạch giữa các kênh dùng --vds-component-divider-fill-regular.']
            ]),
            { title: 'Thao tác và khả năng tiếp cận', items: [
              'Tab tới liên kết giải, nút Chia sẻ, liên kết đội và các thao tác đang hiện. Enter mở liên kết. Enter hoặc Space kích hoạt nút.',
              'Nút có tên “Chia sẻ trận đấu”. Trên desktop, bấm để mở menu với aria-expanded, bấm ngoài hoặc nhấn Escape để đóng. Trên thiết bị hỗ trợ, nút mở bảng chia sẻ hệ thống.',
              'Khi có hơn hai bàn ở một bên, nút Xem thêm đổi thành Thu gọn và cập nhật aria-expanded. Mũi tên xoay trong 180 ms với easing ease khi thiết bị cho phép chuyển động.'
            ] },
            { title: 'Tải và dữ liệu thiếu', items: [
              'Trên điện thoại, dùng khung chờ khi đang tải. Nếu tải lỗi, hiện thông báo và nút Thử lại.',
              'Thiếu logo đội thì hiện icon bóng đá. Không có kênh thì bỏ ô kênh. Kiểm tên giải và tên đội dài trên màn hẹp.'
            ] }
          ],
          detail: [
            { title: 'URL và tiêu đề', items: [
              'URL /tran-dau/{nhà}-vs-{khách}-{id}[/{tab}]; sai phần chữ nhưng đúng id vẫn mở đúng trận. Dự phòng ?slug=, ?id=, ?tab=.',
              'Tiêu đề trình duyệt: “{Đội A} {x} - {y} {Đội B} | {Tab} - VnExpress Thể Thao”; chưa đá thì “{Đội A} vs {Đội B} | …”.',
              'Lỗi tải: khối thông báo md-load-error và nút Thử lại; trong lúc tải hiện khung chờ tỷ số, tab và nội dung.'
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
              'Cả hàng là một liên kết; máy tính và điện thoại đều hiện đủ chữ “Chi tiết giải đấu”.'
            ],
            rule: [
              'Bấm tên giải để mở trang Tổng quan của giải trong cùng tab trình duyệt.',
              'Tên lấy vnName, thiếu thì name. Thiếu dữ liệu giải: tạm dùng Champions League (giá trị mặc định trong code).',
              'Khi đưa chuột lên tên giải, trang hiện gợi ý “Xem chi tiết giải đấu”. Tên giải trên đường dẫn đầu trang cũng mở trang giải.'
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
              ['Bên phải thanh ngày là ', a('nút Chia sẻ', '/tran-dau/xu-wales-vs-bo-dao-nha-1528992?spec=share'), '.']
            ],
            rule: [
              'Máy chủ dựng headerDateText theo GMT+7; client bỏ phần giờ và “- Lượt N”.',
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
              'Nút tròn 32px biểu tượng mũi tên chia sẻ, màu xám nhạt; đưa chuột hoặc khi mở đổi nền.',
              'Danh sách: Facebook, X, LinkedIn (logo VDS) và “Sao chép liên kết”; đặt ngay dưới nút, căn mép phải.'
            ],
            rule: [
              'Máy tính (đưa chuột được và trên 768px): đưa chuột hoặc Tab tới nút là mở danh sách; bấm nút bật/tắt danh sách.',
              'Điện thoại (màn cảm ứng hoặc ≤768px): bấm nút gọi bảng chia sẻ của máy (navigator.share) với tiêu đề và URL trận. Trình duyệt không hỗ trợ thì mở danh sách như máy tính.',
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
              'Trên thiết bị cảm ứng hỗ trợ navigator.share, trang mở bảng chia sẻ của thiết bị. Nếu người đọc hủy, trang không làm gì thêm.',
              'Nếu thiết bị không hỗ trợ cách chia sẻ trên, trang mở danh sách lựa chọn. Khi người đọc chọn một mạng xã hội, trang mở trang chia sẻ ở tab mới và đóng danh sách.',
              'Khi người đọc chọn Sao chép liên kết, trang chép địa chỉ vào bộ nhớ tạm và hiện “Đã sao chép”. Nếu trình duyệt chặn cách chép chính, trang thử dùng execCommand.'
            ] }
          ],
          mobile: 'Bấm mở bảng chia sẻ của thiết bị; không hỗ trợ thì mở danh sách.',
          code: ['match-detail.js (Chia sẻ trận đấu) IIFE #md-share', 'css/vds-adaptations.css .vne-md-share']
        },
        {
          key: 'status', sel: '#md-status-pill', name: 'Nhãn trạng thái', id: 'CH-02', status: 'ok',
          what: 'Nhãn nhỏ trên tỷ số cho biết trận đang ở trạng thái nào.',
          topicSummary: {
            overview: ['Cho biết ngay trận chưa đá, đang đá, đã xong hay bị hoãn.'],
            display: [
              'Chỉ hiện khi đang đá hoặc đã kết thúc: Trực tiếp 68’ · Nghỉ giữa hiệp · Nghỉ trước hiệp phụ · Đá luân lưu · Tạm ngưng · Kết thúc.',
              'Chưa diễn ra và hoãn/hủy: nhãn có nội dung (“Chưa diễn ra”, “Hoãn”…) nhưng khung chứa bị CSS ẩn; trạng thái hiện ở khối giữa (giờ đá hoặc nhãn hoãn/hủy).',
              'Đang đá có kiểu live (màu nhấn); chưa đá và hoãn/hủy dùng kiểu upcoming.'
            ],
            rule: [
              'Trang xếp 1H, 2H, HT, ET, BT, P, LIVE và INT vào nhóm Đang đá. Các mã FT, AET, PEN, AWD và WO thuộc nhóm Kết thúc. Các mã PST, CANC, SUSP và ABD thuộc nhóm Hoãn hoặc hủy. Nếu mã thiếu hoặc nằm ngoài các nhóm này, trang hiện Chưa xác định.',
              'Cùng bộ mã với hàng trận trang Lịch (CH-02).'
            ]
          },
          code: ['match-detail.js MD_LIVE / MD_DONE / MD_OFF / mdApplyState']
        },
        {
          key: 'score', sel: '#md-score-pill', name: 'Tỷ số / giờ đá', id: 'MD-03', status: 'ok',
          what: 'Phần giữa ở đầu trang hiện tỷ số khi trận đang đá hoặc đã kết thúc. Trước trận, phần này hiện giờ đá, ngày và thời gian đếm ngược.',
          topicSummary: {
            overview: ['Xem giờ đá hoặc tỷ số ở giữa phần đầu trang trận.'],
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
            overview: [],
            display: [
              'Hộp “Thêm vào lịch”: tên trận, logo hai đội, “Thứ, d/m, giờ”, nút “Thêm vào Google Calendar” và “Thêm vào lịch”.',
              'Trên máy tính, hộp hiện giữa màn hình. Trên điện thoại, hộp mở từ mép dưới màn hình. Phần đầu hộp màu xám, có tiêu đề và nút X.',
              [a('Thử trên trận chưa diễn ra', '/tran-dau/barca-vs-villarreal-1570455?demo-state=upcoming&specs=0'), '.']
            ],
            rule: [
              'Chỉ hiện “Nhắc lịch” khi trận chưa đá và còn thời gian đếm ngược.',
              'Bấm “Nhắc lịch” để chọn Google Calendar hoặc tải tệp .ics. Cả hai dùng tên trận, giờ bắt đầu, thời lượng hai giờ và liên kết trận.'
            ]
          },
          taskflow: {
            title: 'Thêm trận vào lịch',
            alternativesTitle: 'Khi không thêm lịch',
            showSteps: true,
            branchOutcomes: true,
            start: 'Bấm “Nhắc lịch”',
            decision: 'Hộp “Thêm vào lịch” mở. Chọn thao tác:',
            branches: [
              { label: 'Thêm vào Google Calendar', steps: ['Tab mới mở sự kiện đã điền sẵn.', 'Kiểm tra rồi bấm “Lưu”.'], outcome: 'Sự kiện được lưu trong Google Calendar.' },
              { label: 'Thêm vào lịch', steps: ['Trình duyệt tải tệp .ics.', 'Mở tệp bằng ứng dụng lịch và xác nhận thêm.'], outcome: 'Sự kiện được lưu trong ứng dụng lịch.' },
              { label: 'Đóng hộp (X hoặc Esc)', steps: [], outcome: 'Quay về trang trận.' }
            ],
            alternatives: [
              { label: 'Trận đã đến giờ đá', text: 'Nút Nhắc lịch tự ẩn. Nếu bấm trước khi giao diện kịp cập nhật, nút ẩn và hộp không mở.' },
              { label: 'Thoát trước khi lưu hoặc xác nhận', text: 'Sự kiện chưa được thêm vào lịch.' }
            ]
          },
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
              'Kết thúc 0–0: giữ tỷ số, không có danh sách người ghi bàn và ẩn dòng “Hiệp một”.',
              'Danh sách mặc định thu gọn trên cả máy tính và điện thoại. Khi dữ liệu cập nhật, danh sách giữ cách xem bạn đã chọn.'
            ]
          },
          detail: [
            { title: 'Luồng gập / mở', flow: true, items: [
              'Khi danh sách người ghi bàn xuất hiện lần đầu hoặc sau khi đổi trạng thái mô phỏng, MutationObserver chạy lại bước thu gọn.',
              'Mỗi cột đảo thứ tự để bàn mới nhất lên đầu, đánh dấu từ bàn thứ 3 trở đi là ẩn.',
              'Nếu một trong hai đội ghi hơn 2 bàn, trang hiện nút “Xem thêm” (aria-expanded="false"). Các trường hợp còn lại không có nút này.',
              'Bấm nút để xem mọi bàn thắng của cả hai đội. Nút đổi thành “Thu gọn”. Bấm lần nữa để trở về tối đa 2 bàn mỗi đội.'
            ] },
            { title: 'Dữ liệu', items: [
              'Lấy từ sự kiện bàn thắng của trận (homeScorers / awayScorers, mdEnrichGoals). Sự kiện hiện do máy chủ tự sinh nên tên có thể sai đội (R-04), vd “Anthony Gordon” ghi cho Atletico.',
              'Ví dụ kiểm 18/11/2026: Atletico – Barca có 2 bàn đội nhà và 1 bàn đội khách nên không có nút Xem thêm.'
            ] }
          ],
          mobile: 'Cùng luật gập 2 bàn mỗi bên như desktop.',
          risks: ['R-04'],
          code: ['match-detail.js (Người ghi bàn) IIFE LIMIT = 2', 'match-detail.js mdScorerEl / mdEnrichGoals / mdApplyFinished', 'css/vds-adaptations.css .md-sc-hidden / .vne-md-sc-more']
        },
        {
          key: 'channels', sel: '#md-channel-row', name: 'Kênh phát sóng', id: 'CH-07', status: 'ok',
          screenshot: { src: '/specs-assets/broadcast-demo.png', caption: 'Mẫu mô phỏng: ô kênh nằm dưới giờ đá và nút Nhắc lịch, ngay trên thanh tab.' },
          what: 'Một ô chứa 1–2 logo kênh phát sóng trận, do biên tập viên chọn trong Google Sheet.',
          topicSummary: {
            overview: ['Cho biết xem trận ở kênh nào; biên tập viên đổi kênh mà không cần deploy.'],
            display: [
              'Một ô chung, các logo ngăn bằng vạch dọc xám; tooltip “Xem trực tiếp: …”. Kênh chưa có logo hiện tên dạng chữ.',
              'Có ở trạng thái chưa đá, đang đá, hoãn/hủy; đã kết thúc không hiện. Không có kênh: không hiện ô.',
              'Trang Lịch không hiện kênh trên hàng trận (SHOW_CHANNELS = false); chỉ trang Trận hiện.'
            ],
            rule: [
              'Dùng kênh dành riêng cho trận nếu có. Nếu chưa đặt kênh riêng, dùng kênh của giải. Hiện tối đa 2 kênh khác nhau và bỏ qua ô trống.',
              ['Nguồn dữ liệu: ', a('Mở Google Sheet Kênh phát sóng', 'https://docs.google.com/spreadsheets/d/1UbuZDwBMmFZKPxf1jmgJSJNa0Kp8zx33TWM414jJrk4/edit?gid=2046213508#gid=2046213508'),
                '. Máy chủ đọc lại Sheet sau tối đa 60 giây nếu có BROADCAST_SHEET_ID. Nếu chưa cấu hình, máy chủ đọc file data/kenh-phat-song.xlsx khi file thay đổi.'],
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
              'Máy chủ đọc hai tab qua đường xuất CSV của Google Sheet (lib/broadcast-sheet.js), lưu tạm trong 60 giây.',
              'Khi trả /api/fixtures, server gắn channels (tối đa 2) và broadcast (kênh đầu) vào từng trận (withBroadcast).',
              'Trang Trận tra bản ghi thật, lấy fx.channels và dựng ô kênh; logo lấy từ danh mục js/core/channels.js.'
            ] },
            { title: 'Lần xác minh gần nhất', items: [
              'Bàn giao ngày 23/11/2026 ghi nhận production dùng Google Sheet cho Lịch và Chi tiết trận. Trận 1651122 hiện FPT Play và VTV3.',
              'Dữ liệu localhost phụ thuộc cấu hình máy chủ. Dùng cùng Sheet để đối chiếu với production.'
            ] }
          ],
          code: ['lib/broadcast-sheet.js getBroadcastData / withBroadcast', 'scripts/apps-script/kenh-phat-song.gs syncMatches / archive_ / onEdit', 'match-detail.js mdChannelPills / mdChannelItemEl', 'js/core/channels.js']
        },
        {
          key: 'tabs', sel: '.vne-md-tabs-bar', name: 'Bộ tab theo giai đoạn', id: 'MD-02', status: 'ok',
          what: 'Thanh tab dưới header; tập tab đổi theo trạng thái trận.',
          ruleTable: examples('Bộ tab và tab mặc định', ['Giai đoạn', 'Thứ tự tab khi có đủ dữ liệu', 'Mặc định'], [
              ['Chưa diễn ra', 'Tin tức · Phong độ · Đội hình dự kiến · Bảng xếp hạng · Trận liên quan', 'Tin tức'],
              ['Đang diễn ra', 'Tin tức · Diễn biến · Thống kê · Tường thuật · Tổng thuật · Bảng xếp hạng', 'Diễn biến'],
              ['Đã kết thúc', 'Tin tức · Diễn biến · Thống kê · Tường thuật · Tổng thuật · Bảng xếp hạng', 'Tin tức'],
              ['Hoãn hoặc hủy', 'Tin tức · Phong độ · Đội hình · Trận liên quan. La Liga có thể thêm Bảng xếp hạng ở cuối.', 'Tin tức']
            ]),
          topicSummary: {
            overview: [],
            display: [
              [a('Mẫu chưa diễn ra', '/tran-dau/barca-vs-villarreal-1570455?demo-state=upcoming&specs=0'), ' · ', a('Mẫu đang diễn ra', '/tran-dau/barca-vs-villarreal-1570455?demo-state=live&specs=0'), ' · ', a('Mẫu đã kết thúc', '/tran-dau/estonia-vs-bulgaria-1528988?specs=0'), ' · ', a('Mẫu hoãn', '/tran-dau/barca-vs-villarreal-1570455?demo-state=off&specs=0')]
            ],
            rule: [
              'Tab mặc định áp dụng khi URL chưa chỉ định tab. Ẩn Bảng xếp hạng, Trận liên quan, Phong độ hoặc Đội hình khi thiếu dữ liệu tương ứng.',
              'Với trận đang đá hoặc đã kết thúc, URL của Phong độ, Đội hình hoặc Trận liên quan chuyển sang Thống kê. Các tab ẩn khác về tab mặc định.'
            ]
          },
          detail: [
            { title: 'Điều hướng tab', items: [
              'Mỗi tab có URL riêng. Quay lại và Tiến tới mở lại tab theo URL.',
              'URL /thong-tin về tab mặc định. Một tên tab lạ được xử lý như URL Diễn biến, rồi áp dụng quy tắc tab đang ẩn.'
            ] }
          ],
          technical: [
            { title: 'URL và phần tử ẩn', items: [
              'Dạng /tran-dau/{slug}/{tab}. Alias /doi-hinh → doi-hinh-ra-san và /phong-do → ket-qua-gan-day.',
              'Markup #md-tab-btn-thong-tin và #md-pane-thong-tin luôn ẩn. Khi đổi tab, trang dùng pushState và cập nhật tiêu đề trình duyệt.'
            ] }
          ],
          mobile: 'Hiện khung chờ tỷ số, thanh tab và nội dung khi mở trận. Thanh tab cuộn ngang, nằm cố định dưới thanh đầu trang thu gọn khi cuộn.',
          code: ['match-detail.js mdSetTabs / switchMatchTab / parseMatchUrlRoute / mdStatsTabFor', 'match-detail.js MD_LIVEDONE_TABS / MD_TAB_LABELS']
        },
        {
          key: 'news', tab: 'tin-tuc', sel: '#md-pane-tin-tuc', name: 'Tab Tin tức', id: 'MD-08', status: 'bug',
          what: 'Danh sách tin liên quan tới hai đội hoặc giải của trận.',
          topicSummary: {
            overview: ['Tin đọc thêm về trận và hai đội.'],
            display: [
              'Dòng phụ “N tin liên quan đến {Đội A} và {Đội B}”. Mỗi tin: ảnh, tiêu đề, đoạn mở đầu.',
              'Trang đầu chèn khối tóm tắt sau tin thứ 3, hoặc sau tin cuối nếu có ít hơn 3 tin. Trên máy tính: từ khung thanh tab đến ảnh tin đầu 16px; đệm dưới tin đầu 24px.'
            ],
            rule: [
              'Trong tối đa 40 tin Thể thao gần đây, trang chọn tin có tên một trong hai đội hoặc tên giải. Tên có dấu và không dấu đều khớp.',
              'Chia danh sách sau khi lọc thành từng trang tối đa 30 tin. Khi có hơn 30 tin, hiện số trang và nút Trang trước hoặc Trang sau ở cuối danh sách. Đổi trang đưa tiêu điểm về tin đầu.',
              'Không khớp tin nào: hiện mọi tin và dòng “Chưa có tin riêng về trận này — hiển thị tin bóng đá mới nhất”.',
              'Lỗi đã biết: so khớp chuỗi con nên “Anh” khớp “nhanh”, “thành” (R-22).'
            ]
          },
          risks: ['R-22'],
          code: ['match-detail.js renderNewsTab / mdRenderNewsPage / mdNewsCardEl']
        },
        {
          key: 'summary', tab: 'tin-tuc', sel: '.vne-md-sum-stack', name: 'Khối tóm tắt', id: 'MD-08', status: 'ok',
          what: 'Các khối tóm tắt chèn trong tab Tin tức, mỗi khối dẫn sang tab chi tiết.',
          topicSummary: {
            overview: ['Cho người đọc thấy nhanh số liệu chính mà không rời tab Tin tức.'],
            display: [
              'Chưa diễn ra: Phong độ (5 trận gần nhất), Đội hình dự kiến, Bảng xếp hạng.',
              'Đang đá / Đã kết thúc: Thống kê trận đấu, Phong độ, Bảng xếp hạng, Trận sắp tới.',
              'Trên điện thoại: khối có viền; BXH gọn gồm hạng, Đội, Trận, +/-, Điểm.'
            ],
            rule: [
              'Mỗi khối có nút Xem thêm sang tab tương ứng. Hàng chỉ số dùng cùng kiểu với tab Thống kê.',
              'Khối không có dữ liệu thì không hiện. Khối Diễn biến chính đang tắt (MD_SUM_SHOW.events = false).'
            ]
          },
          mobile: 'Khối có viền; BXH gọn: hạng, Đội, Trận, +/-, Điểm.',
          code: ['match-detail.js mdRenderNewsSummary / mdMatchStandingsTable / MD_SUM_SHOW']
        },
        {
          key: 'sum-stats', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-stats)', name: 'Tóm tắt · Thống kê trận đấu', id: 'MD-08', status: 'sim',
          what: 'Khối đầu tiên của khối tóm tắt khi trận đang đá hoặc đã kết thúc: 4 chỉ số chính của hai đội.',
          shared: 'Hàng chỉ số dùng cùng template với tab Thống kê (mdStatRowEl).',
          topicSummary: {
            overview: ['Cho thấy thế trận bằng 4 con số mà không cần mở tab Thống kê.'],
            display: [
              'Tiêu đề “Thống kê trận đấu”, nút mũi tên ở góc. Hàng đầu: logo lớn + tên đội nhà, tên + logo lớn đội khách.',
              '4 hàng: giá trị đội nhà · tên chỉ số · giá trị đội khách, thanh so sánh hai màu; bên dẫn có kiểu nổi bật, bằng nhau có kiểu tie.',
              'Cuối khối: nút “Xem thêm ›”. Trên điện thoại: khối có viền.'
            ],
            rule: [
              'Chỉ số ưu tiên: Tỉ lệ kiểm soát bóng, Dứt điểm hướng mục tiêu, Số lần dứt điểm, Số đường chuyền. Thiếu một trong bốn thì lấy 4 chỉ số đầu của nguồn.',
              'Thanh so sánh: tỷ lệ = giá trị đội / tổng hai đội (bỏ dấu %). Không có chỉ số nào: không hiện khối.',
              'Nút mũi tên và Xem thêm mở tab Thống kê (/thong-ke). Chỉ có ở trạng thái đang đá và đã kết thúc.'
            ]
          },
          detail: [
            { title: 'Đã kiểm 18/11/2026', items: [
              [a('Atletico – Barca', '/tran-dau/atletico-vs-barca-1570443?specs=0'), ': 52% – 48% kiểm soát bóng, 9 – 4 dứt điểm trúng đích, 14 – 13 dứt điểm, 513 – 529 đường chuyền.'],
              'Số liệu thống kê do máy chủ tự sinh (R-04).'
            ] }
          ],
          risks: ['R-04'],
          code: ['match-detail.js mdRenderNewsSummary (statBody) / mdStatRowEl', 'match-detail.html #tpl-md-sum-stats / #tpl-md-stat-row']
        },
        {
          key: 'sum-form', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card--form', name: 'Tóm tắt · Phong độ', id: 'MD-08', status: 'ok',
          what: 'Khối Phong độ trong khối tóm tắt: chuỗi 5 kết quả gần nhất của hai đội.',
          shared: 'Dữ liệu dùng chung với tab Phong độ (recentForm); có ở mọi trạng thái trận.',
          topicSummary: {
            overview: ['So sánh nhanh phong độ hai đội trước hoặc sau trận.'],
            display: [
              'Tiêu đề “Phong độ” kèm phụ đề “5 trận gần nhất”. Mỗi đội một hàng: logo, tên, “x/5 thắng”, 5 ô T / H / B (xanh / xám / đỏ).',
              'Ô xếp cũ → mới, trận mới nhất nằm bên phải. Đưa chuột lên ô thấy “Thắng 2–1”.',
              'Cuối khối: nút “Xem thêm ›”. Trận chưa đá: khối đứng đầu khối tóm tắt; đang đá / đã xong: đứng thứ hai sau Thống kê.'
            ],
            rule: [
              'Lấy 5 trận đã kết thúc gần nhất mỗi đội ở mọi giải, không tính trận đang xem.',
              'Kết quả tính theo bàn của chính đội: thắng / hòa / thua; trận thiếu tỷ số bị bỏ khỏi chuỗi và khỏi phép đếm.',
              'Bấm tên đội để mở trang chi tiết của đội.',
              'Đội không có trận: không có hàng của đội; cả hai không có: không hiện khối. Nút mở tab Phong độ (chưa đá) hoặc Thống kê (đang đá / đã xong).'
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
          what: 'Bảng xếp hạng tóm tắt cho các bảng có đội góp mặt trong trận.',
          shared: 'Dùng cùng dữ liệu bảng với tab Bảng xếp hạng của trận.',
          topicSummary: {
            overview: ['Cho biết vị trí và thành tích của hai đội mà không mở bảng đầy đủ.'],
            display: [
              'Trên máy tính: cột hạng, Đội (logo + tên), Trận, Thắng, Hòa, Bại, BT, BB, +/-, Điểm, Kết quả gần đây (5 ô T/H/B).',
              'Trên điện thoại: chỉ hạng, Đội, Trận, +/-, Điểm (các cột phụ ẩn).',
              'Mỗi bảng hiện 5 đội dẫn đầu và thêm đội của trận nếu nằm ngoài nhóm này. Hàng của hai đội được tô nền.'
            ],
            rule: [
              'Nếu hai đội cùng bảng, chỉ hiện bảng đó. Nếu hai đội ở hai bảng khác nhau, hiện riêng từng bảng có đội của trận.',
              ['Bấm tên đội trong bảng để mở trang đội tương ứng. Xem ', {
                label: 'trang đội nhà', href: '/doi-bong/barcelona-529?spec=banner', targetSelector: '#md-home-name a'
              }, ' hoặc ', {
                label: 'trang đội khách', href: '/doi-bong/atletico-madrid-530?spec=banner', targetSelector: '#md-away-name a'
              }, '.'],
              'Khối chỉ hiện khi giải có bảng xếp hạng và tìm được ít nhất một đội của trận.',
              ['Bấm mũi tên ở góc phải khối hoặc “Xem thêm” để mở ', {
                label: 'tab Bảng xếp hạng của trận này',
                href: '/tran-dau/israel-vs-ao-1528996/bang-xep-hang?spec=standings',
                targetSelector: '.vne-md-sum-card:has(.vne-md-sum-table) a.md-summary-link'
              }, '.']
            ]
          },
          detail: [
            { title: 'Xem mẫu cùng bảng', items: [
              [a('Israel – Áo', '/tran-dau/israel-vs-ao-1528996/tin-tuc?spec=sum-standings'), '. Cả hai đội xuất hiện trong cùng một bảng.']
            ] }
          ],
          code: ['match-detail.js mdMatchStandingsTables / mdRenderMatchStandingsTable', 'match-detail.html #tpl-md-sum-table / #tpl-md-sum-st-row']
        },
        {
          key: 'sum-next', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-rows)', name: 'Tóm tắt · Trận sắp tới', id: 'MD-08', status: 'ok',
          what: 'Khối cuối của khối tóm tắt khi trận đang đá hoặc đã kết thúc: trận tiếp theo của mỗi đội.',
          topicSummary: {
            overview: ['Gợi ý trận kế tiếp của hai đội.'],
            display: ['Tối đa 2 hàng trận (một trận mỗi đội, bỏ trùng nếu hai đội gặp nhau), dùng mẫu hàng trận của trang Lịch. Nút “Xem thêm ›”.'],
            rule: [
              'Mỗi đội hiện trận sắp tới đầu tiên trong tab Trận liên quan.',
              'Không có trận: không hiện khối. Nút mở tab Thống kê (khối Trận tiếp theo của hai đội).'
            ]
          },
          code: ['match-detail.js mdRenderNewsSummary (nextList) / mdUpcomingMatchEl']
        },
        {
          key: 'sum-lineups', tab: 'tin-tuc', sel: '.vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-lineups)', name: 'Tóm tắt · Đội hình dự kiến', id: 'MD-08', status: 'sim',
          what: 'Khối Đội hình dự kiến khi trận chưa đá: sơ đồ chiến thuật của hai đội.',
          topicSummary: {
            overview: ['Cho biết hai đội dự kiến đá sơ đồ nào.'],
            display: ['Hai hàng: logo, tên đội và sơ đồ (ví dụ 4-2-3-1); thiếu thì “—”. Nút “Xem thêm ›”.'],
            rule: ['Chỉ ở trận chưa đá / hoãn và khi có đội hình. Nút mở tab Đội hình dự kiến. Dữ liệu đội hình là dữ liệu mẫu (R-20).',
              'Bấm tên đội để mở trang chi tiết của đội.']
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
              'Ngày trong hàng bỏ số 0 đầu (5/1). Trên máy tính: tên đội dẫn tới trang đội, phần còn lại của hàng mở trang trận.'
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
              'Mặc định hiện 5 cầu thủ đầu của mỗi đội, gồm số áo, tên và vị trí. Sơ đồ sân cho biết cách bố trí cầu thủ.',
              'Khi hai đội nằm cạnh nhau, nút “Xem thêm” nằm bên dưới cả hai danh sách. Ở bố cục hẹp, mỗi đội có nút riêng.'
            ],
            rule: [
              'Dữ liệu đội hình là dữ liệu mẫu; thiếu sơ đồ thì tự điền 4-3-3 hoặc 4-2-3-1 (R-04, R-20).',
              'Bấm “Xem thêm” để hiện các cầu thủ còn lại và cầu thủ dự bị nếu có. Nút đổi thành “Thu gọn” để về 5 cầu thủ đầu. Trong bố cục hai cột, cả hai đội mở hoặc thu gọn cùng lúc.',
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
              'Cột: Thứ hạng (hạng + logo + tên), Trận, Thắng, Hòa, Bại, BT, BB, +/-, Điểm, Kết quả gần đây. Trên điện thoại: cột Điểm chuyển ra sau Bại.',
              'Dưới bảng: Nhóm thứ hạng (màu vùng), 5 trận gần nhất (T/H/B) và viết tắt BT, BB, +/-.'
            ],
            rule: [
              'Tô nổi hàng của đội nhà và đội khách, in đậm tên hai đội.',
              'Khi mở tab, nếu hàng được tô nổi nằm ngoài màn hình, trang tự cuộn để đưa hàng vào giữa.',
              'Vạch màu chỉ hiện ở Ngoại hạng Anh và La Liga khi giải có đủ 20 đội trong một bảng.',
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
              'Chỉ bảng đầu có tiêu đề hiển thị. Các bảng khác có nhãn đọc màn hình “Bảng xếp hạng {tên}”. Chú thích hiện dưới các bảng có đội trong trận và dưới bảng cuối.'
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
          key: 'st-table', risks: ['R-26'], tab: 'bang-xep-hang', sel: '#md-standings .md-standings-scroll', name: 'Bảng (cuộn ngang)', id: 'MD-09', status: 'ok',
          what: 'Người đọc có thể cuộn bảng theo chiều ngang và dùng bàn phím để chọn vùng bảng.',
          topicSummary: {
            overview: ['Đọc đủ cột trên màn hình hẹp.'],
            display: [
              'Hàng hai đội tô nổi; số hạng có viền màu vùng và tooltip tên vùng (vd “Hạng 18: Xuống hạng”).',
              'Bấm tên đội để mở trang đội.'
            ],
            rule: [
              ['Hạng 5 Ngoại hạng Anh đang hiển thị khác trang Giải. Xem ', a('R-26', `${DOC}#R-26`), '.'],
              'Vùng cuộn có tabindex="0", role="region" và nhãn “Bảng xếp hạng {tên}”, để người dùng bàn phím cuộn được.',
              'Đổi qua lại mốc 768px: di chuyển cột Điểm mà không dựng lại bảng.'
            ]
          },
          code: ['match-detail.js mdStandingRowEl / mdPositionStandingsPoints']
        },
        {
          key: 'st-notes', tab: 'bang-xep-hang', sel: '#md-standings .md-standings-notes', name: 'Chú thích BXH', id: 'MD-09', status: 'ok',
          what: 'Chú thích dưới bảng giải thích nhóm thứ hạng, kết quả 5 trận gần nhất và các chữ viết tắt.',
          shared: 'Cùng ý nghĩa với chú giải trang Giải và trang Đội; nhãn vùng riêng của trang Trận.',
          topicSummary: {
            overview: ['Giải thích màu, ký hiệu và chữ viết tắt.'],
            display: [
              '“Nhóm thứ hạng”: Dự Champions League, Dự Europa League, (Vòng loại Conference League), Xuống hạng.',
              '“5 trận gần nhất”: Thắng, Hòa, Thua (La Liga dùng ký hiệu). Viết tắt: BT Bàn thắng, BB Bàn bại, +/- Hiệu số.'
            ],
            rule: ['Nếu bảng không có nhóm thứ hạng, ẩn mục Nhóm thứ hạng. Nếu giải chia bảng, hiện chú thích dưới các bảng có đội trong trận và dưới bảng cuối.']
          },
          code: ['match-detail.html .md-standings-notes', 'match-detail.js renderStandingsTab (zones / conference-zone)']
        },
        {
          key: 'related', tab: 'tran-lien-quan', sel: '#md-pane-tran-lien-quan', name: 'Tab Trận liên quan', id: 'MD-09', status: 'ok',
          what: 'Khối hiện các trận sắp tới gần nhất của từng đội. Trận đang xem được bỏ qua.',
          topicSummary: {
            overview: ['Gợi ý trận tiếp theo của hai đội.'],
            display: [
              'Hai nhóm “3 trận sắp tới của {đội}”. Trong tab Thống kê (đang đá / đã xong) đổi thành “Trận tiếp theo của {đội}” và chỉ hiện 1 trận.',
              'Đội không có trận thì ẩn nhóm của đội đó.'
            ],
            rule: [
              'Với mỗi đội, bỏ trận đang xem và các trận đã bắt đầu hơn 1 giờ trước. Xếp các trận còn lại theo giờ bắt đầu từ sớm đến muộn và lấy 3 trận đầu.',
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
              'Xếp tình huống từ mới nhất đến cũ nhất. Ban đầu trang hiện 3 tình huống. Bấm Chi tiết để xem phần còn lại.',
              'Bàn thắng có biểu tượng bóng, thay người ghi “Thay người”. Mốc “Hết hiệp 1” trước tình huống đầu tiên sau phút 45; “Kết thúc” chỉ khi đã xong.'
            ],
            rule: [
              'Chỉ có ở trạng thái đang đá và đã kết thúc. Đang đá: là tab mặc định.',
              'Dữ liệu sự kiện do máy chủ tự sinh (R-04).'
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
              'Trang hiện lần lượt Thống kê, Trận tiếp theo của hai đội, Bảng xếp hạng, Đội hình và Phong độ.',
              'Khối Bảng xếp hạng đầy đủ chỉ có với La Liga; giải khác dùng tab Bảng xếp hạng riêng.',
              'Hàng chỉ số: giá trị hai đội hai bên, thanh so sánh ở giữa.'
            ],
            rule: [
              'Tab hiện khi trận đang đá hoặc đã kết thúc. Các liên kết cũ đến Phong độ, Đội hình và Trận liên quan sẽ mở tab Thống kê.',
              'Số liệu thống kê hiện do máy chủ tự sinh (R-04).'
            ]
          },
          risks: ['R-04'],
          code: ['match-detail.js mdStatsLayout / renderStatsTab / mdStatRowEl']
        },
        {
          key: 'commentary', tab: 'tuong-thuat', sel: '#md-pane-tuong-thuat', name: 'Tab Tường thuật', id: 'MD-09', status: 'bug',
          what: 'Bài tường thuật trực tiếp có nút Mới nhất và Cũ nhất.',
          topicSummary: {
            overview: ['Tường thuật diễn biến bằng chữ trong lúc trận đang đá.'],
            display: [
              'Tiêu đề “{Đội A} x - y {Đội B}: Tường thuật trực tiếp” (đã xong: “Tường thuật trận đấu”), nút Mới nhất và Cũ nhất.',
              'Đang đá có dòng “Đang cập nhật trực tiếp · phút x’”.'
            ],
            rule: [
              'Bấm một nút để đổi thứ tự các mục tường thuật.',
              'Lỗi đã biết: nội dung là bài mẫu cố định (đã thấy bài Việt Nam – Đài Loan ở trận Atletico – Barca); phần Ý kiến là 3 bình luận mẫu (R-17).'
            ]
          },
          risks: ['R-17'],
          code: ['match-detail.js mdRenderCmRecap / mdLiveBlocks / mdLiveSort', 'js/match-live-blog.js']
        },
        {
          key: 'recap', tab: 'tong-thuat', sel: '#md-pane-tong-thuat', name: 'Tab Tổng thuật', id: 'MD-09', status: 'bug',
          what: 'Bài tổng thuật trận: tiêu đề, đoạn mở đầu, ảnh, đoạn văn.',
          topicSummary: {
            overview: ['Bài viết tổng kết trận cho người không xem trực tiếp.'],
            display: [
              'Tiêu đề, đoạn mở đầu, ảnh hoặc khung video có nút phát mẫu dùng ảnh poster, các đoạn văn; nút chia sẻ và lưu.',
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
          what: 'Hai ô quảng cáo hai bên nội dung trận trên máy tính.',
          topicSummary: {
            overview: ['Vị trí quảng cáo của trang trận trên máy tính.'],
            display: [
              'Cột trái 300px và ô phải 300×600, nhãn giữ chỗ.',
              'Từ 768px trở xuống không có hai ô này; điện thoại có Ads Masthead đầu trang.'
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
  `Khách bấm Theo dõi (hoặc sao): hộp “Theo dõi ${subject} yêu thích” mở, có hai lợi ích và nút “Đăng nhập để theo dõi”. Desktop giữa màn hình, mobile là hộp mở từ mép dưới màn hình.`,
  'Bấm nút: chuyển sang “Đăng nhập / Tạo tài khoản” (email hoặc Google, Facebook, Apple). Bản demo điền sẵn email và mật khẩu.',
  'Nhập email rồi bấm Tiếp tục. Sau đó nhập mật khẩu có ít nhất 6 ký tự rồi bấm Tiếp tục để hoàn tất đăng nhập demo. Nếu sai định dạng, lỗi hiện ngay dưới ô nhập.',
  'Đăng nhập xong: đóng hộp, thông báo “Đăng nhập thành công”, gộp yêu thích của khách vào tài khoản rồi tự chạy thao tác đang chờ (theo dõi mục vừa bấm).',
  'Nút đổi sang “Đang theo dõi” và hiện thông báo “Đã theo dõi …”. Bấm lại nút để bỏ theo dõi.'
] });
const FLOWS = {
  lich: {
    modes: [{ title: 'Luồng đổi chế độ', flow: true, items: [
      'Khi người đọc bấm tab, trang không tải lại. Trang dùng pushState để đổi URL sang chế độ mới và cập nhật tiêu đề trình duyệt.',
      'Đặt ngày về Hôm nay, bỏ xem theo tuần/vòng, cuộn lên đầu; giữ bộ lọc giải/đội.',
      'Nếu chưa có nội dung, trang hiện khung chờ rồi tải dữ liệu. Nếu vừa tải trước, trang dùng lại dữ liệu đã lưu trong 60 giây.',
      'Vẽ danh sách, thanh ngày, cuộn tới Hôm nay; kiểm lại số trận Live để cập nhật số trận.'
    ] }],
    chips: [{ title: 'Luồng lọc đội yêu thích', flow: true, items: [
      'Người chưa đăng nhập và chưa có đội bấm ★ để mở hộp chọn đội. Trên máy tính, hộp có tên “Chọn đội yêu thích”. Trên điện thoại, hộp Đội bóng mở từ mép dưới màn hình. Khi bấm sao cạnh một đội, trang yêu cầu đăng nhập.',
      'Đăng nhập xong: đội vừa chọn được theo dõi; hàng nút lọc hiện ★ kèm số đội (mobile thêm logo tối đa 3 đội).',
      'Bấm ★: lọc cả nhóm, thông báo “Đang lọc theo đội yêu thích”, danh sách giữ ngày đang xem.',
      'Mobile bấm một logo: lọc riêng đội đó (nền đỏ); bấm ★ để quay lại cả nhóm; bấm Tất cả để bỏ lọc.'
    ] }],
    day: [{ title: 'Cách chọn trận và xếp thứ tự', items: [
      'Bước 1 – Chọn tham số theo chế độ và bộ lọc. Lịch chưa lọc dùng view=schedule&match_days=upcoming. Lọc giải dùng league_id và match_days=all. Lọc đội hoặc nhóm dùng team_ids (≤100). Kết quả dùng view=results&match_days=all. Nếu xem tuần ngoài khoảng ±7 ngày, dùng from/to.',
      'Bước 2 – Máy chủ lấy trận của 28 giải từ gw.vnexpress.net/football. Mỗi trận được gắn schedule_kind (upcoming / live / finished / off) và schedule_day theo GMT+7. Trận đang đá có ngày cũ được tính vào Hôm nay. Máy chủ bỏ trận ngày cũ chưa kết thúc, bỏ các trận trùng fixture_id rồi xếp theo giờ.',
      'Bước 3 – Client lọc: giải, đội (ID chuẩn hoá qua featuredTeams.aliases), nhóm yêu thích, từ khoá. Lịch có lọc chỉ giữ trận đang đá / chưa đá từ Hôm nay.',
      'Bước 4 – Chia trận theo ngày. Mỗi ngày hiện Đội yêu thích trước, rồi đến Trận nổi bật và các nhóm giải theo thứ tự cấu hình. Trong một nhóm, ưu tiên trận đang đá rồi xếp theo giờ. Mỗi trận chỉ xuất hiện một lần.',
      'Bước 5 – Trang dựng danh sách của ngày đang xem và hai ngày ngay trước đó. Các ngày khác chỉ được dựng khi người đọc cuộn đến cách khoảng 320px. Trang cuộn tới Hôm nay hoặc ngày bộ lọc chọn.',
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
      'Máy chủ trả HTML có sẵn tiêu đề, tab theo URL và khung chờ. Nếu slug sai, máy chủ trả 404.',
      'Trình duyệt gọi /api/league-detail?slug=…; trong lúc chờ các vùng data-detail-placeholder hiện khung chờ.',
      'Có dữ liệu: dựng banner, dải trận, tin, khối cột phải, các tab và kích hoạt tab theo URL. Lỗi lần đầu: thông báo + Thử lại.',
      'Nếu mở tab BXH bằng liên kết có #lg-full-scorers, trang đợi bảng ghi bàn dựng xong rồi cuộn đến bảng.',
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
      'Khi người đọc chọn một ngày, tuần hoặc vòng, trang đóng hộp lọc rồi cập nhật danh sách trận và thanh ngày. Trang cuộn tới ngày đầu của phạm vi đã chọn.',
      'Trong tab “Đội · N”, có thể chọn nhiều đội và bấm sao để theo dõi. Tab hiện số đội đang chọn. Sau khi bấm Áp dụng, các nút của đội đã chọn xuất hiện dưới thanh ngày.',
      'Nút Bộ lọc và ★ chuyển trạng thái bật khi đang lọc. Đặt lại: bỏ đội, về danh sách mặc định.',
      'Đóng không Áp dụng (×, Esc, bấm ngoài): bỏ lựa chọn đội đang nháp.'
    ] }],
    fixtures: [{ title: 'Luồng xem lịch giải', flow: true, items: [
      'Bấm tab Lịch thi đấu: pushState /giai-dau/{slug}/lich-thi-dau, dựng danh sách nếu chưa có.',
      'Thanh ngày chọn Hôm nay hoặc ngày có trận gần nhất. Danh sách mở đúng ngày được chọn.',
      'Cuộn: ô ngày đổi theo nhóm đang đọc. Bấm ô: cuộn tới ngày.',
      'Lọc bằng ★ hoặc Bộ lọc; bỏ lọc bằng chip × hoặc Đặt lại.'
    ] }]
  },
  doi: {
    banner: [{ title: 'Luồng mở trang đội', flow: true, items: [
      'Máy chủ đọc ID ở cuối slug và trả HTML có khung chờ.',
      'Trình duyệt gọi /api/team-detail?slug=…; máy chủ gom trận của đội từ 28 giải, BXH giải chính, tin và đội hình.',
      'Dựng banner, Tổng quan (tin, khối Lịch/Kết quả, khối BXH), các tab, kích hoạt tab theo URL. Lỗi lần đầu: thông báo + Thử lại.',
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
      'Chọn giá trị: đóng hộp, cập nhật danh sách chỉ còn ngày/tuần/vòng đó, tiêu điểm về nút Bộ lọc.',
      'Đặt lại: về chế độ Ngày, bỏ giá trị lọc. Đóng bằng ×, Esc hoặc bấm ngoài.'
    ] }],
    'side-schedule': [{ title: 'Luồng chọn nội dung khối', flow: true, items: [
      'Lấy 3 trận chưa đá sớm nhất và 3 trận đã kết thúc gần nhất của đội.',
      'Nếu đội hết trận sắp tới hoặc đã có trận kết thúc hôm nay, khối đổi tên thành “Kết quả”. Nút Xem thêm mở tab Kết quả.',
      'Ngược lại khối là “Lịch thi đấu”, Xem thêm trỏ tab Lịch thi đấu.',
      'Nếu danh sách không có trận, ẩn khối. Trên điện thoại, khối nằm sau tin thứ 3 trong Tổng quan.'
    ] }]
  },
  tran: {
    card: [{ title: 'Luồng xác định trạng thái trận', flow: true, items: [
      'Gọi /api/match-detail theo slug và fixture_id; dựng header, tab với dữ liệu server.',
      'Tra bản ghi thật: /api/fixtures?mode=all&date={ngày trận}, rồi theo league_id, rồi toàn bộ.',
      'Trang dùng mã trạng thái để xếp trận vào live, finished, off hoặc upcoming. Nếu không tra được mã và máy chủ cũng không có dữ liệu, trang hiện “Chưa xác định”.',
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
  banner: 'Banner giải và banner đội cùng khung: logo, tên, hàng tab, nút Theo dõi, cố định khi cuộn. Banner giải có thêm Bộ chọn giải.',
  follow: 'Nút Theo dõi giải và đội cùng luồng đăng nhập (auth.js requireLogin), cùng khoá localStorage với trang Lịch.',
  tabs: 'Thanh tab giải (4 tab) và đội (5 tab) cùng kiểu: biểu tượng nhà cho Tổng quan, BXH rút gọn trên điện thoại, pushState.',
  hero: 'Tin lớn giải và đội cùng template; khác nguồn tin.',
  news: 'Tổng quan trang Giải và trang Đội dùng cùng mẫu thẻ tin. Trang Giải giới hạn 30 tin mỗi trang, trang Đội giới hạn 30 tin tổng cộng.'
};
const SHARED_BY_KEY = {
  lich: {
    'top-ad': 'Cùng khối Masthead ở trang Giải, Đội, Trận.',
    header: 'Giao diện dùng chung với Header trang Giải, Đội, Trận; riêng trang Lịch đổi chế độ tại chỗ và đánh dấu mục hiện tại.',
    'header-search': 'Cùng nút và phím tắt ở mọi trang; riêng trang Lịch chọn kết quả để lọc tại chỗ, trang khác mở trang đội/giải.',
    featured: 'Cùng luật chọn với khối Trận nổi bật trong từng ngày của trang Giải.',
    'ad-right': 'Cùng ô 300×600 với các trang chi tiết.'
  },
  tran: { status: 'Cùng bộ mã trạng thái (CH-02) với hàng trận trang Lịch, Giải, Đội.', ads: 'Cùng ô 300×600 với trang Lịch, Giải, Đội; riêng trang Trận có thêm cột trái.' },
  giai: { scorers: SH.scorersBox('Top cầu thủ ghi bàn').shared, 'standings-mini': 'Khác khối BXH trang Đội: 7 cột, không tô đội, luôn 5 đội đầu.' },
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
  { title: 'Guide · Cách máy chủ đọc và dùng API', items: [
    'Mẫu URL: /football/fixture?league_id={id} (lịch + kết quả cả mùa), /football/standing?league_id={id} (BXH), /football/topscorer?league_id={id} (ghi bàn).',
    'Dữ liệu trận nằm ở data.{id}.data; mỗi trận có fixture_id, event_date, event_timestamp, status_short, elapsed, goals_home_team, goals_away_team, home_team, away_team, round, score, venue.',
    'Hợp lệ khi code = 200 và data.{id} là object. data.{id} rỗng ({}) được coi là giải không có trận. Kiểm 18/11/2026: Giải hạng nhất (637) và AFC Champions League Two (18) đang trả dữ liệu trống nên không có trận trên site.',
    'Cache: crawler nạp 28 giải mỗi 2 giờ (theo lô 5 giải, không chạy trên Vercel). API Lịch/Kết quả đọc chế độ chặt: dữ liệu quá 60 giây thì gọi lại (timeout 15 giây).',
    'Một giải lỗi ở chế độ chặt: /api/fixtures?view=schedule|results trả 503 “Chưa tải được đầy đủ lịch thi đấu. Vui lòng thử lại.” và trang hiện nút Thử lại.',
    'Server gắn thêm schedule_kind, schedule_day (GMT+7), league_meta và kênh phát sóng trước khi trả cho trình duyệt; trình duyệt không gọi trực tiếp gw.vnexpress.net.'
  ] }
];
for (const [page, key] of [['lich', 'day'], ['lich', 'rail-leagues'], ['giai', 'banner'], ['giai', 'picker'], ['doi', 'banner'], ['tran', 'card']]) {
  (FLOWS[page][key] ||= []).push(...API_GUIDE);
}

// Các điểm tương tác có khung hoặc trạng thái độc lập, dùng lại mô tả ở các trang có chung hành vi.
const region = (key, sel, name, id, overview, display, rule, code, extra = {}) => ({
  key, sel, name, id, status: 'ok', what: overview[0], topicSummary: { overview, display, rule }, code, ...extra
});
const walkthrough = (title, items) => ({ title, items, flow: true });
function examples(title, columns, items) {
  return { title, columns, items };
}
const sharedRegions = page => {
  const { key } = page;
  const headerSource = key === 'lich' ? 'app.js toggleHeaderNotifications' : 'header.js toggleHeaderNotifications';
  return [
    region('account', '[data-auth-account]', 'Nút Tài khoản', 'CH-10',
      ['Nút Tài khoản mở hộp đăng nhập hoặc menu tài khoản, tùy người đọc đã đăng nhập hay chưa.'],
      ['Khách thấy biểu tượng tài khoản. Sau đăng nhập, nút hiện chữ cái đầu của tên.'],
      ['Nếu chưa đăng nhập, bấm để mở hộp đăng nhập. Nếu đã đăng nhập, bấm để xem tên, email và nút Đăng xuất.',
       key === 'lich' ? 'Menu trên trang Lịch có thêm mục “Đội và giải yêu thích”.' : 'Từ trang chi tiết, người đọc có thể mở trang Lịch để quản lý đội và giải yêu thích.'],
      ['auth.js syncHeader / openMenu / logout', 'css/auth.css .vne-account-menu'], {
        shared: 'Dùng cùng nút tài khoản trên cả bốn trang.',
        detail: [examples('Trạng thái của nút Tài khoản', ['Phiên', 'Bấm nút'], [['Khách', 'Mở hộp Đăng nhập / Tạo tài khoản'], ['Đã đăng nhập', 'Mở menu tài khoản'], ['Menu đang mở', 'Bấm lại, bấm ra ngoài hoặc Esc để đóng']])]
      }),
    region('auth-dialog', 'dialog.vne-auth[open] .vne-auth__body:not(:has(.vne-auth__intro))', 'Hộp đăng nhập', 'AUTH-01',
      ['Đăng nhập để thực hiện thao tác yêu thích đang chờ hoặc mở phiên mô phỏng.'],
      ['Luồng email demo có hai màn: Email và Mật khẩu. Mỗi màn có thông báo riêng khi giá trị không hợp lệ.',
       'Đây là mô phỏng phía trình duyệt. Các giá trị demo được điền sẵn. Dữ liệu đăng nhập demo chỉ được xử lý trong trình duyệt.'],
      ['Bấm Tài khoản khi chưa đăng nhập để mở. Nếu đi từ lời mời theo dõi, bấm “Đăng nhập để theo dõi” để sang bước email.',
       'Đóng hộp trước khi hoàn tất sẽ hủy thao tác đang chờ. Khi hoàn tất, avatar cập nhật và thao tác đang chờ được thực hiện nếu có.'],
      ['auth.js renderEmail / renderPassword / renderCode / completeLogin', 'css/auth.css .vne-auth'], {
        status: 'sim', shared: 'Dùng chung trên cả bốn trang.',
        detail: [walkthrough('Tự thử luồng email mô phỏng', [
          'Mở Tài khoản trong phiên chưa đăng nhập. Giữ email mẫu và bấm Tiếp tục.',
          'Giữ mật khẩu mẫu và bấm Tiếp tục. Mật khẩu ngắn hơn 6 ký tự sẽ báo lỗi.',
          'Ở bước mã 6 chữ số, bấm Xác nhận. Nếu nhập lại mã sai, kiểm tra thông báo và mục Gửi lại mã.',
          'Kiểm tra avatar và trạng thái sao nếu trước đó đã chọn theo dõi.'
        ])]
      }),
    region('notifications', '.ltd-header-notifications', 'Thông báo', 'CH-10',
      ['Bấm chuông ở đầu trang để xem thông báo.'],
      ['Bảng hiện ngay dưới nút chuông. Trạng thái hiện tại là “Chưa có thông báo.”'],
      ['Bấm chuông để mở hoặc đóng bảng thông báo. Khi bảng đang mở, bấm bên ngoài hoặc nhấn Esc để đóng.',
       'Trình đọc màn hình báo bảng đang mở hay đóng khi người đọc chọn nút chuông.'],
      [headerSource, 'css/header.css .ltd-notifications']),
    region('footer', 'footer.site-footer', 'Chân trang', 'CH-10',
      ['Ở cuối trang có liên kết đến các chuyên mục, trang tải ứng dụng và thông tin liên hệ của VnExpress.'],
      ['Chân trang ở cuối nội dung, dùng cùng mẫu trên bốn trang. Nhóm liên kết sắp lại theo chiều rộng khung.'],
      [[a('Mở trang chủ VnExpress', 'https://vnexpress.net/'), ' hoặc bấm liên kết chuyên mục, tải ứng dụng, liên hệ tương ứng.']],
      ['footer.js', 'css/style.css .vne-footer']),
    ...(key === 'lich' ? [] : [region('back', '.football-back-to-top', 'Nút về đầu trang', 'LTD-15',
      ['Quay về đầu trang từ nội dung đang đọc.'],
      ['Nút mũi tên cố định ở góc dưới bên phải trên máy tính và điện thoại.'],
      ['Bấm để cuộn về vị trí 0. Nếu bật giảm chuyển động, cuộn ngay.'],
      ['header.js scrollFootballPageToTop', 'css/header.css .football-back-to-top'])])
  ];
};
const filterPanel = (page, results) => {
  const league = page === 'giai';
  const action = results ? 'Kết quả' : 'Lịch thi đấu';
  const selector = league ? (results ? '#results-view-popover' : '#fixtures-view-popover')
    : (results ? '#tm-results-filter-panel' : '#tm-fixture-filter-panel');
  return region(results ? 'rs-filter-panel' : 'fx-filter-panel', selector, `Hộp bộ lọc (${action})`, league ? 'LG-06' : 'CH-09',
    [`Bộ lọc giới hạn những trận được hiển thị trong tab ${action}.`],
    [league ? 'Có thể lọc theo Đội, Ngày, Tuần hoặc Vòng. Trên máy tính, hộp mở dưới nút Bộ lọc. Trên điện thoại, hộp mở từ mép dưới màn hình.' : 'Có các chế độ Ngày, Tuần và Vòng. Hộp trên điện thoại có tiêu đề và nút đóng.'],
    [`Trong tab ${action}, bấm nút Bộ lọc bên cạnh thanh ngày.`,
     'Chọn một ngày, tuần hoặc vòng để cập nhật danh sách trận của tab đang mở.',
     ...(league ? ['Ở chế độ Đội, chọn các đội rồi bấm Áp dụng để cập nhật danh sách.']
       : ['Tuần ghi “Không có trận” bị khóa trong danh sách. Sau khi áp dụng, tiêu điểm trở về nút Bộ lọc.'])],
    league ? ['league-detail.html ' + selector, 'league-detail.js lgViewListBody / lgViewGridBody / lgViewTeamBody']
      : ['team-detail.html ' + selector, 'team-detail.js toggleTeamFixtureFilter / setTeamFixtureFilterMode'], {
      tab: results ? 'ket-qua' : 'lich-thi-dau',
      detail: [examples('Phạm vi dùng khi thử', ['Chế độ', 'Chọn'], [
        ...(league ? [['Đội', 'Chọn đội thuộc giải']] : []),
        ['Ngày', 'Một ngày'], ['Tuần', 'Một tuần trong dải'], ['Vòng', 'Một vòng có dữ liệu']
      ])]
    });
};
const audits = {
  lich: [
    ['rail-teams', region('rail-team-row', '#ltd-rail-fav-list .ltd-rail-item', 'Hàng đội bóng', 'RL-02',
      ['Mỗi hàng hiện một đội được gợi ý hoặc đội người đọc đang theo dõi.'],
      [
        'Logo và tên đội nằm bên trái. Khi đội đang đá, bên dưới tên có dòng màu đỏ ghi “Đang đá” và tên đối thủ.',
        'Cuối hàng có mũi tên › rồi đến sao theo dõi. Sao đặc luôn hiện khi đang theo dõi. Rê chuột hoặc đưa tiêu điểm vào hàng để thấy sao rỗng và mũi tên.',
        'Hàng trong danh sách đã theo dõi có biểu tượng tay nắm để kéo đổi thứ tự.'
      ],
      [
        'Bấm tên hoặc logo để lọc các trận của đội.',
        'Bấm sao để theo dõi hoặc bỏ theo dõi đội.',
        'Bấm mũi tên › để mở trang của đội.',
        'Kéo đội hay xem lên trên để dễ tìm. Khi thu gọn, cột trái hiện 5 đội đầu. Lịch và kết quả vẫn xếp theo quy tắc của từng nhóm.'
      ],
      ['home-rail.js teamRow / teamSub / railToggleFav', 'index.html #tpl-rail-item / #tpl-rail-star'])],
    ['rail-leagues', region('rail-league-row', '#ltd-rail-leagues > .ltd-rail-list > .ltd-rail-item', 'Hàng giải đấu', 'RL-01',
      ['Mỗi hàng ở cột trái hiện một giải, ví dụ V-League hoặc La Liga.'],
      ['Bên trái có logo, tên giải và dòng thông tin trận nếu có.',
       'Cuối hàng có mũi tên › và sao. Sao đặc khi đã theo dõi, sao rỗng khi chưa theo dõi.'],
      ['Bấm tên hoặc logo giải để lọc các trận của giải. Bấm lại mục đang chọn để bỏ lọc.',
       ...leagueScheduleStates,
       'Bấm mũi tên › để mở trang giải.',
       'Bấm sao để theo dõi hoặc bỏ theo dõi giải.'],
      ['home-rail.js leagueRow / leagueSub / railToggleFavLeague', 'index.html #ltd-rail-leagues'], {
        detail: [examples('Ba vùng bấm trên một hàng', ['Vùng', 'Kết quả'], [
          ['Tên hoặc logo', 'Lọc danh sách trận theo giải'], ['Mũi tên ›', 'Mở trang Chi tiết giải'],
          ['Ngôi sao', 'Thêm hoặc bỏ giải yêu thích. Khách đi qua bước đăng nhập.']
        ])]
      })],
    ['chips', region('filter-panel', '#ltd-team-filter[open]:not(.ltd-managing-favorites)', 'Hộp Bộ lọc', 'LTD-08',
      ['Chọn đội hoặc giải để lọc danh sách trận.'],
      ['Ô tìm nằm trên danh sách đội và giải. Kết quả thay đổi theo nội dung tìm.',
       'Vùng danh sách hiện thông báo khi đang tải, tải lỗi hoặc không có kết quả phù hợp.',
       'Trên điện thoại, hộp mở từ mép dưới màn hình.'],
      ['Chọn tên đội hoặc giải để lọc.',
       'Dùng liên kết “Trang đội” hoặc “Trang giải” để chuyển trang.'],
      ['index.html #ltd-team-filter', 'app.js openTeamFilter / renderTeamFilter / searchTeamFilter'], {
        detail: [walkthrough('Thử lọc trên điện thoại', ['Mở Bộ lọc cạnh hàng nút lọc.', 'Nhập tên một đội có lịch, ví dụ Barcelona.', 'Bấm tên đội và kiểm tra nút chọn lọc cùng danh sách trận.'])]
      })],
    ['chips', region('favorite-overflow', '#ltd-favorite-overflow[open]', 'Hộp Đội yêu thích mở rộng', 'RL-04',
      ['Xem các đội đang theo dõi khi hàng nút lọc không đủ chỗ.'],
      ['Đầu hộp có tiêu đề “Đội yêu thích” và nút X.',
       'Bên dưới là danh sách đội, cuối hộp có nút “Thêm & quản lý đội yêu thích”.'],
      ['Bấm nút đếm cạnh logo để mở hộp.',
       'Chọn một đội để lọc.',
       'Bấm “Thêm & quản lý đội yêu thích” để mở phần quản lý.'],
      ['index.html #ltd-favorite-overflow', 'app.js toggleFavoriteTeamsMore / openMobileFavoriteFilter'])],
    ['fav-manager-login', region('toast',
      '#ltd-filter-toast:not([hidden]), #ltd-rail-toast:not([hidden]), #ltd-team-filter-toast:not([hidden]), #ltd-fav-manager-toast:not([hidden]), .vne-auth-toast:not([hidden])',
      'Thông báo nhanh (toast)', 'FAV-03',
      ['Thông báo ngắn sau khi lọc lịch, đổi mục yêu thích hoặc thao tác với tài khoản.'],
      ['Toast tự ẩn sau 3 giây và có nút Đóng. Một số thao tác yêu thích có nút Hoàn tác như trong mẫu.'],
      ['Bấm Hoàn tác khi nút còn hoạt động để khôi phục thay đổi vừa thực hiện. Toast đóng sau khi bấm.',
       'Khi bỏ bộ lọc, thông báo “Đang lọc theo …” đóng.'],
      ['public/js/core/toast.js show / close', 'app.js showFilterToast / showUndoToast', 'home-rail.js showToast / railUndoFav',
       'auth.js toast', 'league-detail.js lgShowFavToast', 'team-detail.js tmShowFavToast'], {
        toastExample: { context: 'negative', message: 'Đã bỏ theo dõi Arsenal', action: 'Hoàn tác' },
        technical: [
          { title: 'Component và chuyển động', items: [
            '<vds-alert-toast> với dismissible và action="Hoàn tác" khi có dữ liệu để khôi phục. Thêm dùng context="positive", bỏ dùng context="negative".',
            'Mặc định tự ẩn sau 3.000 ms, gồm 180 ms thoát. Hiệu ứng vào 220 ms ease-out, ra 180 ms ease-in. Khi bắt đầu thoát, các nút ngừng nhận thao tác.',
            'Khi bật giảm chuyển động, bỏ hiệu ứng trượt và mờ. Toast vẫn tự ẩn sau 3.000 ms.'
          ] }
        ],
        detail: [
          { title: 'Kết quả của Hoàn tác', columns: ['Thao tác trước đó', 'Kết quả khi bấm Hoàn tác'], items: [
            ['Bỏ theo dõi một đội hoặc giải', 'Đưa mục trở lại danh sách. Khôi phục vị trí cũ khi thao tác có lưu vị trí.'],
            ['Bỏ đội cuối cùng khi đang lọc Đội yêu thích từ cột trái', 'Đưa đội trở lại và khôi phục bộ lọc Đội yêu thích, giữ ngày đang xem.'],
            ['Bỏ theo dõi tất cả đội trong Bộ lọc', 'Khôi phục toàn bộ đội vừa bỏ theo thứ tự ban đầu.'],
            ['Thêm đội hoặc giải từ cột trái hay Quản lý yêu thích', 'Gỡ mục vừa thêm khỏi danh sách.'],
            ['Đóng, hết thời gian hoặc toast mới thay thế', 'Thay đổi đã thực hiện vẫn có hiệu lực. Nút Hoàn tác cũ hết tác dụng.']
          ] },
          examples('Lọc lịch và đội yêu thích', ['Khi nào', 'Nội dung hiện', 'Vị trí', 'Nút thêm ngoài Đóng'], [
            ['Lọc theo đội, giải hoặc nhóm yêu thích', 'Đang lọc theo {tên hoặc nhóm}', 'Dưới tiêu đề trên máy tính, trên hàng lọc trên điện thoại', '—'],
            ['Theo dõi ở cột trái hoặc Quản lý yêu thích', 'Đã thêm {đội} vào đội yêu thích / Đã thêm {giải} vào giải yêu thích', 'Góc trên phải trên máy tính, giữa phía trên trên điện thoại. Trong hộp nếu đang mở Quản lý yêu thích.', 'Hoàn tác'],
            ['Theo dõi đội từ hàng lọc trên điện thoại hoặc trong Bộ lọc', 'Đã theo dõi {đội}', 'Giữa phía trên trên điện thoại. Trong hộp nếu đang mở Bộ lọc.', 'Hoàn tác ở hàng lọc. Trong Bộ lọc, chỉ thao tác bỏ theo dõi có Hoàn tác.'],
            ['Bỏ theo dõi ở trang Lịch hoặc trong Bộ lọc', 'Đã bỏ theo dõi {đội hoặc giải}', 'Góc trên phải trên máy tính, giữa phía trên trên điện thoại. Trong hộp nếu đang mở Bộ lọc hoặc Quản lý yêu thích.', 'Hoàn tác'],
            ['Xóa tất cả đội yêu thích trong Bộ lọc', 'Đã bỏ theo dõi {số đội} đội', 'Trong hộp Bộ lọc', 'Hoàn tác']
          ]),
          examples('Trang chi tiết Giải và Đội', ['Khi nào', 'Nội dung hiện', 'Vị trí', 'Nút thêm ngoài Đóng'], [
            ['Theo dõi hoặc bỏ theo dõi ở trang Giải', 'Đã theo dõi {đội hoặc giải} / Đã bỏ theo dõi {đội hoặc giải}', 'Giữa phía trên màn hình', '—'],
            ['Lưu giải yêu thích thất bại', 'Chưa lưu được thay đổi. Vui lòng thử lại.', 'Giữa phía trên màn hình', '—'],
            ['Theo dõi hoặc bỏ theo dõi ở trang Đội', 'Đã thêm {đội} vào đội yêu thích / Đã bỏ {đội} khỏi đội yêu thích', 'Giữa phía trên, dưới thanh đầu trang', '—']
          ]),
          examples('Tài khoản', ['Khi nào', 'Nội dung hiện', 'Vị trí', 'Nút thêm ngoài Đóng'], [
            ['Đăng nhập thành công', 'Đăng nhập thành công · Xin chào {tên}.', 'Góc trên phải trên máy tính, giữa phía trên trên điện thoại', '—'],
            ['Đăng xuất', 'Đã đăng xuất', 'Cùng vị trí với thông báo đăng nhập', '—']
          ]),
          { title: 'Hoàn tác', items: [
            'Hoàn tác đưa đội vừa bỏ theo dõi về vị trí cũ khi có thông tin vị trí. Nếu bỏ đội cuối khi đang lọc Đội yêu thích, Hoàn tác cũng khôi phục bộ lọc.',
            'Khi hoàn tác thao tác thêm ở cột trái hoặc Quản lý yêu thích, đội hoặc giải vừa thêm được gỡ khỏi danh sách.'
          ] }
        ]
      })],
    ['day', region('schedule-feedback', '#matches-main-container .ltd-fixture-skeleton, #matches-main-container .ltd-schedule-empty, #matches-main-container .ltd-schedule-no-upcoming, #matches-main-container [data-action="retrySchedule"]', 'Trạng thái tải và rỗng', 'LTD-04',
      ['Phản hồi khi lịch chưa có dữ liệu, tải lỗi hoặc ngày đang lọc không có trận.'],
      ['Khung chờ hiện ở dải ngày và danh sách khi cần tải. Lỗi hiện thông báo kèm Thử lại.',
       'Khi không còn lịch sắp tới, biểu tượng và thông báo nằm giữa, trên nút “Xem kết quả các trận đã diễn ra”. Biểu tượng nhún nhẹ một lần, bỏ chuyển động nếu thiết bị bật giảm chuyển động.'],
      ['Tải lỗi: bấm Thử lại. Khi ngày đang lọc không có trận hoặc kết quả, dòng trống mô tả phạm vi hiện tại.',
       ['Khi cả giải chưa có lịch sắp tới, trang hiện thông báo thay cho danh sách trận. ', leagueEmptySchedule, '.']],
      ['app.js showFixtureSkeleton / scheduleEmptyDay / retrySchedule', 'index.html #tpl-ltd-fixtures-skeleton'], {
        detail: [examples('Phân biệt các trạng thái', ['Tình huống', 'Phản hồi'], [
          ['Chưa tải xong', 'Hiện khung chờ nếu chưa có nội dung của bộ lọc hiện tại'],
          ['API lỗi', 'Hiện thông báo và nút Thử lại'],
          ['API thành công, ngày không có trận', 'Hiện thông báo rỗng cho ngày hoặc bộ lọc']
        ])]
      })]
  ],
  giai: [
    ['picker', region('picker-panel', '#league-picker-panel', 'Danh sách chọn giải', 'LG-04',
      ['Hộp này giúp người đọc chuyển sang trang của giải khác.'],
      ['Giải đang xem đứng riêng, có dấu chọn. Các giải còn lại có logo, tên và quốc gia.',
       ['Xem ', a('trạng thái tải và tìm kiếm', '/giai-dau/ngoai-hang-anh?spec=picker'), '.']],
      ['Bấm mũi tên cạnh tên giải để mở hộp chọn.',
       'Tìm giải theo tên hoặc quốc gia.',
       'Chọn một giải để mở trang của giải đó.'],
      ['league-detail.html #league-picker-panel', 'league-detail.js initLeaguePickerShell'], {
        detail: [examples('Trạng thái của bộ chọn giải', ['Tình huống', 'Phản hồi'], [
          ['Chưa có dữ liệu', 'Đang tải danh sách giải…'], ['Có kết quả', 'Hiện các giải khớp tên hoặc quốc gia'],
          ['Không có kết quả', 'Không tìm thấy giải phù hợp.']
        ])]
      })],
    ['view', filterPanel('giai', false)], ['rs-filter', filterPanel('giai', true)]
  ],
  doi: [
    ['filter', filterPanel('doi', false)], ['rs-filter', filterPanel('doi', true)],
    ['sq-groups', region('sq-player-row', '#squad-groups-container [data-action="toggleSquadPlayerStats"]', 'Hàng cầu thủ', 'TM-05',
      ['Xem chi tiết số liệu của một cầu thủ trong danh sách.'],
      ['Bảng xếp theo nhóm vị trí. Trên điện thoại một số cột phụ chuyển vào vùng mở rộng.'],
      ['Bấm nút ở hàng của cầu thủ để mở hoặc thu gọn phần số liệu.'],
      ['team-detail.html toggleSquadPlayerStats', 'team-detail.js toggleSquadPlayerStats', 'css/pages/team-detail.css .tm-squad-table'],
      { tab: 'doi-hinh', status: 'sim' })]
  ],
  tran: [
    ['add-calendar', region('calendar-dialog', '#md-calendar[open]', 'Hộp Thêm vào lịch', 'MD-03',
      ['Chọn cách thêm giờ đá vào ứng dụng lịch cá nhân.'],
      ['Thông tin trận gồm tên trận, logo hai đội, thứ, ngày và giờ.',
       'Hai lựa chọn lưu gồm nút Google Calendar và nút tải tệp .ics.'],
      ['Bấm “Nhắc lịch” để mở hộp khi trận chưa đến giờ đá.',
       'Cả hai lựa chọn tạo sự kiện dự kiến dài 2 giờ và kèm liên kết trận. Người đọc tự lưu sự kiện trong ứng dụng lịch.'],
      ['match-detail.html #md-calendar', 'match-detail.js mdUpdateCalendar / mdOpenCalendar / mdCalendarIcs'], {
        detail: [examples('Chọn cách lưu', ['Nút', 'Kết quả'], [['Thêm vào Google Calendar', 'Mở màn hình tạo sự kiện với thông tin đã điền sẵn'], ['Thêm vào lịch', 'Tải tệp .ics để mở trong ứng dụng lịch']])]
      })],
    ['timeline', region('timeline-more', '#md-tl-more', 'Mở rộng Diễn biến', 'MD-11',
      ['Nút này mở các diễn biến đang ẩn trong danh sách thu gọn.'],
      ['Nút Chi tiết xuất hiện khi có thêm mục. Mở rộng xong, nút đổi thành Thu gọn.'],
      ['Bấm Chi tiết để xem các diễn biến còn lại. Khi bấm Thu gọn, trang cuộn khối Diễn biến trở lại vùng nhìn thấy nếu cần.'],
      ['match-detail.js md-tl-more'], { tab: 'dien-bien', status: 'sim' })],
    ['recap', region('comments', '#md-comments:not([hidden])', 'Hộp Ý kiến', 'MD-07',
      ['Xem ý kiến mẫu của phần Tường thuật hoặc Tổng thuật.'],
      ['Hộp có ô “Chia sẻ ý kiến” và nút X.',
       'Danh sách bình luận có hai lựa chọn sắp xếp “Quan tâm nhất” và “Mới nhất”.'],
      ['Bấm “Ý kiến” để mở hộp.',
       'Đổi tab để thay cách sắp xếp bình luận.',
       'Bấm X, bấm bên ngoài hộp hoặc nhấn Esc để đóng.',
       'Danh sách đang dùng bình luận mẫu. Ô nhập chưa có luồng gửi bình luận thật.'],
      ['match-detail.html #md-comments', 'match-detail.js mdOpenComments / mdCommentSort / mdCloseComments'],
      { status: 'sim' })]
  ]
};
const REPO = 'https://github.com/thienkhoi1802/vnexpress-lich-thi-dau/blob/fc3ea4956c2980a0ccf61c1e6f6eee0f54d1fadd/';
const HTML = { lich: 'index.html', giai: 'league-detail.html', doi: 'team-detail.html', tran: 'match-detail.html' };
function sourcePath(ref, page) {
  if (ref.startsWith('detail HTML ')) return `public/${HTML[page]}`;
  const path = ref.match(/^([\w./-]+\.(?:js|html|css|gs))\b/)?.[1];
  if (!path) throw new Error(`Thiếu đường dẫn nguồn: ${ref}`);
  if (path === 'server.js' || /^(lib|scripts|public)\//.test(path)) return path;
  return `public/${path.endsWith('.js') && !path.includes('/') ? 'js/' : ''}${path}`;
}
const apiExamples = {
  '/api/config': '/api/config', '/api/teams': '/api/teams',
  '/api/fixtures': '/api/fixtures?view=schedule&match_days=upcoming',
  '/api/news': '/api/news?page=1&limit=20',
  '/api/league-detail': '/api/league-detail?slug=ngoai-hang-anh',
  '/api/team-detail': '/api/team-detail?slug=barcelona-529',
  '/api/match-detail': '/api/match-detail?fixture_id=1570455'
};
function linkApi(item) {
  const parts = (Array.isArray(item) ? item : [item]).flatMap(part =>
    typeof part !== 'string' ? [part] : part.split(/(\/api\/[a-z-]+)(?![a-z-]|\?)/g)
      .map(token => Object.hasOwn(apiExamples, token) ? a(token, apiExamples[token]) : token));
  return parts.length === 1 ? parts[0] : parts;
}
const followTeamRegions = {
  lich: ['account', 'auth-dialog', 'chips', 'filter-panel', 'favorite-overflow', 'rail-fav-head',
    'rail-team-row', 'rail-more-teams', 'fav-manager', 'fav-manager-login', 'favorite-group', 'header-search'],
  giai: ['fx-star', 'fx-highlight'],
  doi: ['follow', 'auth-dialog']
};
const followTeamLink = a('Xem luồng theo dõi đội bóng', '/lich-thi-dau?spec=rail-teams&spec-detail=flow');
const leagueFilterToastRule = [
  'Khi chọn một giải, trang hiện thông báo “Đang lọc theo {tên giải}” trong 3 giây. Bấm lại giải đang chọn để bỏ lọc và đóng thông báo. ',
  toastSpecLink, '.'
];
const toastRules = {
  lich: {
    chips: 'Khi lọc theo giải hoặc đội yêu thích, trang hiện “Đang lọc theo {tên giải}” hoặc “Đang lọc theo đội yêu thích”.',
    'filter-panel': 'Khi bỏ theo dõi đội trong Bộ lọc, trang hiện “Đã bỏ theo dõi {tên đội}” kèm nút Hoàn tác.',
    'rail-fav-head': 'Khi bật bộ lọc Đội yêu thích, trang hiện “Đang lọc theo đội yêu thích”.',
    'rail-teams': 'Khi bấm sao để theo dõi, trang hiện “Đã thêm {tên đội} vào đội yêu thích” kèm nút Hoàn tác.',
    'rail-team-row': 'Khi chọn tên hoặc logo đội để lọc, trang hiện “Đang lọc theo {tên đội}”.',
    'fav-manager': 'Khi bỏ theo dõi trong Quản lý yêu thích, trang hiện “Đã bỏ theo dõi {tên đội hoặc giải}” kèm nút Hoàn tác.',
    'fav-manager-login': 'Khi đăng nhập xong, trang hiện “Đăng nhập thành công” kèm lời chào và thực hiện thao tác theo dõi đang chờ.'
  },
  giai: {
    follow: 'Khi bấm Theo dõi, trang hiện “Đã theo dõi {tên giải}”. Khi bỏ theo dõi, trang hiện “Đã bỏ theo dõi {tên giải}”.',
    'fx-filter-panel': 'Khi bấm sao để theo dõi đội trong bộ lọc, trang hiện “Đã theo dõi {tên đội}”.',
    'rs-filter-panel': 'Khi bấm sao để theo dõi đội trong bộ lọc, trang hiện “Đã theo dõi {tên đội}”.'
  },
  doi: {
    follow: 'Khi bấm Theo dõi, trang hiện “Đã thêm {tên đội} vào đội yêu thích”. Khi bỏ theo dõi, trang hiện “Đã bỏ {tên đội} khỏi đội yêu thích”.'
  }
};
const accountToastRules = {
  account: 'Sau khi đăng xuất, trang hiện thông báo “Đã đăng xuất”.',
  'auth-dialog': 'Khi đăng nhập thành công, trang hiện lời chào. Khi bấm gửi lại mã, trang hiện “Đã gửi lại mã”.'
};
const newTaskflowLinks = {
  lich: {
    ...Object.fromEntries(
      ['modes', 'datebar', 'calendar', 'day', 'favorite-group', 'featured', 'league-group', 'row', 'more-results', 'schedule-feedback', 'live-list']
        .map(key => [key, a('Quy tắc xếp danh sách trận', '/lich-thi-dau?spec=match-order')])
    ),
    controls: a('Xem luồng bật và thoát bộ lọc LIVE', '/lich-thi-dau?spec=live-filter&spec-detail=flow')
  },
  giai: {
    banner: a('Xem luồng đổi giải đấu', '/giai-dau/serie-a?spec=picker&spec-detail=flow'),
    'picker-panel': a('Xem luồng đổi giải đấu', '/giai-dau/serie-a?spec=picker&spec-detail=flow')
  },
  doi: Object.fromEntries(
    ['fx-filter-panel', 'rs-filter', 'rs-filter-panel'].map(key =>
      [key, a('Xem luồng lọc lịch và kết quả của đội', '/doi-bong/tottenham-47/lich-thi-dau?spec=filter&spec-detail=flow')])
  ),
  tran: {
    score: a('Xem luồng thêm trận vào lịch', '/tran-dau/barca-vs-villarreal-1570455?demo-state=upcoming&spec=add-calendar&spec-detail=flow'),
    'calendar-dialog': a('Xem luồng thêm trận vào lịch', '/tran-dau/barca-vs-villarreal-1570455?demo-state=upcoming&spec=add-calendar&spec-detail=flow')
  }
};
// Mỗi phần gồm tên, chú thích, nội dung minh họa và selector lấy dữ liệu đang xem (nếu có).
const matchRowAnatomy = { caption: 'Cấu tạo hàng trận trên máy tính', parts: [
  ['Trạng thái', 'Nhãn trận', { text: 'KT', selector: '.vne-match-time-status' }],
  ['Đội nhà', 'Tên và logo', { text: 'Xứ Wales', selector: '.vne-team-side.home .vne-team-name', image: '.vne-team-side.home img' }],
  ['Giờ hoặc tỷ số', 'Theo giai đoạn', { text: '2 – 3', selector: '.vne-score-box' }],
  ['Đội khách', 'Tên và logo', { text: 'Bồ Đào Nha', selector: '.vne-team-side.away .vne-team-name', image: '.vne-team-side.away img' }],
  ['Chi tiết', 'Nút mũi tên', { icon: 'Chevron__Right__Regular__16' }]
] };
const dayParts = [
  ['Ngày thường', 'Tên thứ và ngày', 'Thứ bảy · 21/11'],
  ['Ngày đang xem', 'Nền nhấn', { text: 'Chủ nhật · 22/11', selected: true }],
  ['Bộ lọc', 'Nút mở hộp', { icon: 'Filter__Regular__16' }]
];
const standingsParts = [
  ['Hạng', 'Thứ tự trong bảng', '1'],
  ['Đội', 'Logo và tên', 'Tên đội'],
  ['Thành tích', 'Các cột số liệu', 'Trận · Thắng · Hòa · Bại'],
  ['Điểm', 'Cột điểm', 'Điểm']
];
const headerParts = [
  ['Logo', 'Biểu trưng báo', { logo: 'Logo__VnExpress__Standard' }],
  ['Điều hướng', 'Trang bóng đá', 'Lịch thi đấu · Kết quả'],
  ['Tiện ích', 'Tìm kiếm, tài khoản, thông báo', { icon: 'Search__Regular__16' }]
];
const newsParts = [
  ['Ảnh', 'Ảnh đại diện bài', { icon: 'News__Regular__16' }],
  ['Tiêu đề tin', 'Tên bài viết', 'Tiêu đề bài viết'],
  ['Thông tin phụ', 'Thời gian đăng', '2 giờ trước']
];
const authParts = [
  ['Tiêu đề', 'Bước đang thực hiện', 'Nhập email'],
  ['Ô nhập', 'Địa chỉ tài khoản', 'Email'],
  ['Nút tiếp tục', 'Cuối biểu mẫu', 'Tiếp tục']
];
const layoutExample = (caption, parts) => ({ vertical: true, caption, parts });
const overviewNewsLayout = (support, paged = true) => layoutExample('Mẫu bố cục Tổng quan', [
  ['Tin lớn', 'Tin đầu tiên trong danh sách.', 'Ảnh lớn · Tiêu đề · Đoạn mở đầu'],
  ['Danh sách tin', 'Mỗi hàng dẫn tới một bài.', 'Ảnh nhỏ · Tiêu đề · Thời gian'],
  ['Khối tra nhanh', 'Ở cột phụ trên máy tính. Trên điện thoại, khối được đưa vào luồng tin.', support],
  ...(paged ? [['Phân trang', 'Trang 2 trở đi tiếp tục bằng hàng tin.', '1 · 2 · Trang sau']] : [])
]);
const fixtureTabLayout = layoutExample('Từ bộ lọc đến hàng trận', [
  ['Chọn mốc', 'Thanh ngày và bộ lọc đổi phạm vi.', 'Ngày thi đấu · Bộ lọc'],
  ['Danh sách', 'Nhóm theo mốc đang xem.', 'Ngày · Đội nhà · Giờ đá · Đội khách'],
  ['Không có trận', 'Thay danh sách bằng thông báo theo phạm vi đang xem.', 'Trạng thái rỗng']
]);
const resultsTabLayout = layoutExample('Từ mốc thời gian đến kết quả', [
  ['Chọn mốc', 'Thanh ngày và bộ lọc xác định phạm vi kết quả.', 'Ngày thi đấu · Bộ lọc'],
  ['Kết quả', 'Đọc trạng thái và tỷ số ở giữa hàng.', 'Đội nhà · 2 – 1 · Đội khách'],
  ['Chi tiết trận', 'Mở hàng trận để xem diễn biến và số liệu nếu có.', 'Xem trận']
]);
const standingsTabLayout = layoutExample('Cách đọc bảng từ trên xuống', [
  ['Tiêu đề', 'Xác định giải hoặc bảng đang xem.', 'Bảng xếp hạng'],
  ['Hàng đội', 'Đọc hạng, tên đội, số trận và điểm. Cuộn ngang khi bảng rộng.', 'Hạng · Đội · Trận · Điểm'],
  ['Chú giải', 'Giải thích vùng màu hoặc vị trí khi có.', 'Chú giải bảng']
]);

const anatomyByPage = {
  lich: {
    'rail-leagues': layoutExample('Chọn giải để đổi phạm vi danh sách trận', [
      ['Danh sách giải', 'Mỗi hàng có logo và tên.', 'Ngoại hạng Anh · La Liga'],
      ['Giải đang lọc', 'Chọn một hàng để cập nhật danh sách trận.', { text: 'Ngoại hạng Anh', selected: true }],
      ['Quay về toàn bộ', 'Bấm Tất cả trận ở đầu cột trái để bỏ phạm vi giải.', 'Tất cả trận']
    ]),
    'fav-manager': layoutExample('Các vùng trong hộp Quản lý yêu thích', [
      ['Danh sách đội', 'Xem các đội đã theo dõi và chọn đội cần quản lý.', 'Đội yêu thích'],
      ['Thêm hoặc bỏ đội', 'Tìm tên rồi đổi trạng thái theo dõi. Khách cần đăng nhập.', 'Tìm đội bóng · Theo dõi'],
      ['Thứ tự đội', 'Đưa đội hay xem lên đầu. Dùng nút sắp xếp trên điện thoại.', 'Sắp xếp']
    ]),
    modes: [
      ['Lịch thi đấu', 'Tab đang chọn trong mẫu', { text: 'Lịch thi đấu', selected: true }],
      ['Kết quả', 'Tab còn lại', 'Kết quả']
    ],
    datebar: [
      ['Ô ngày', 'Nhãn và ngày/tháng', 'Ngày mai · 19/11'],
      ['Ô đang xem', 'Nền nhấn', { text: 'Hôm nay · 18/11', selected: true }],
      ['Mũi tên', 'Ở mép dải ngày', { icon: 'Chevron__Right__Regular__16' }],
      ['Nút lịch', 'Cuối thanh', { icon: 'Calendar__Regular__16' }]
    ],
    calendar: { vertical: true, parts: [
      ['Tiêu đề', 'Đầu hộp và nút đóng', 'Tuỳ chọn xem  ×'],
      ['Các tab', 'Ba cách chọn', 'Ngày · Tuần · Vòng'],
      ['Nội dung', 'Đổi theo tab đang chọn', 'Danh sách ngày, tuần hoặc vòng'],
      ['Chân hộp', 'Nút đặt lại', 'Đặt lại']
    ] },
    'rail-league-row': [
      ['Logo', 'Biểu trưng giải', { image: '.ltd-rail-logo img' }],
      ['Tên giải', 'Tên hiển thị', { text: 'Ngoại hạng Anh', selector: '.ltd-rail-name' }],
      ['Nút mở giải', 'Mũi tên ›', { icon: 'Chevron__Right__Regular__16' }],
      ['Nút theo dõi', 'Sao rỗng hoặc đặc', { icon: 'Star__Regular__16', pressedBy: '.ltd-rail-star' }]
    ],
    'rail-team-row': [
      ['Logo đội', 'Ảnh đại diện', { image: '.ltd-rail-logo img' }],
      ['Tên đội', 'Nhãn hàng', { text: 'Arsenal', selector: '.ltd-rail-name' }],
      ['Nút mở đội', 'Mũi tên', { icon: 'Chevron__Right__Regular__16' }],
      ['Nút theo dõi', 'Sao rỗng hoặc đặc', { icon: 'Star__Regular__16' }]
    ],
    row: matchRowAnatomy,
    'schedule-feedback': { vertical: true, parts: [
      ['Biểu tượng', 'Báo trạng thái', { icon: 'Info__Regular__16' }],
      ['Thông báo', 'Nêu giải đang lọc', 'Chưa có lịch thi đấu sắp tới của ASEAN Championship.'],
      ['Nút xem kết quả', 'Nằm dưới thông báo', 'Xem kết quả các trận đã diễn ra']
    ] },
    toast: [
      ['Biểu tượng', 'Theo loại thông báo', { icon: 'Info__Regular__16' }],
      ['Nội dung', 'Một câu ngắn', 'Đang lọc theo Ngoại hạng Anh'],
      ['Nút đóng', 'Ở mép phải', { icon: 'Dismiss__Regular__16' }]
    ]
  },
  giai: {
    news: overviewNewsLayout('BXH · Top cầu thủ ghi bàn'),
    fixtures: fixtureTabLayout, results: resultsTabLayout, standings: standingsTabLayout,
    banner: [
      ['Tên giải', 'Logo và tên', { text: 'Serie A', selector: '#detail-league-name', image: '#detail-league-logo' }],
      ['Bộ chọn giải', 'Nút cạnh tên giải', { icon: 'Chevron__Down__Regular__16' }],
      ['Thanh tab', 'Các trang của giải', 'Tổng quan · Lịch thi đấu · Kết quả · Bảng xếp hạng'],
      ['Theo dõi', 'Nút sao', { icon: 'Star__Regular__16' }]
    ],
    'picker-panel': { vertical: true, parts: [
      ['Tiêu đề', 'Đầu hộp có nút đóng', 'Chọn giải đấu  ×'],
      ['Ô tìm', 'Theo tên hoặc quốc gia', 'Tìm theo tên giải hoặc quốc gia'],
      ['Giải đang xem', 'Hàng có dấu chọn', 'Đang xem · Serie A  ✓'],
      ['Giải khác', 'Xếp theo thứ tự ưu tiên', 'Giải khác · Ngoại hạng Anh']
    ] },
    'fx-days': dayParts, 'rs-days': dayParts, 'fx-row': matchRowAnatomy, 'rs-row': matchRowAnatomy,
    'st-table': standingsParts, hero: newsParts
  },
  doi: {
    news: overviewNewsLayout('Lịch thi đấu / Kết quả · BXH', false),
    fixtures: fixtureTabLayout, results: resultsTabLayout, standings: standingsTabLayout,
    squad: layoutExample('Từ tổng quan đội hình đến từng cầu thủ', [
      ['Tổng quan', 'Đọc quy mô đội hình và các chỉ số có dữ liệu.', 'Cầu thủ · Tuổi trung bình · Ngoại binh'],
      ['Danh sách', 'Chọn vị trí để thu hẹp phạm vi.', 'Thủ môn · Hậu vệ · Tiền vệ · Tiền đạo'],
      ['Sơ đồ chiến thuật', 'Đọc vị trí cầu thủ khi có sơ đồ.', 'Đội hình trên sân']
    ]),
    'st-groups': layoutExample('Thứ tự khi giải chia bảng', [
      ['Bảng của đội', 'Đặt lên đầu và tô hàng đội đang xem nếu có.', 'Bảng của đội'],
      ['Các bảng khác', 'Mỗi bảng lặp lại đầu cột để dễ đọc khi cuộn.', 'Hạng · Đội · Trận · Điểm']
    ]),
    banner: [
      ['Logo và tên', 'Nhận diện đội', 'Barcelona'],
      ['Thanh tab', 'Điều hướng chi tiết', 'Tổng quan · Lịch thi đấu · Kết quả · Bảng xếp hạng · Đội hình'],
      ['Theo dõi', 'Nút sao', { icon: 'Star__Regular__16' }]
    ],
    'fx-days': dayParts, 'rs-days': dayParts, 'fx-row': matchRowAnatomy, 'rs-row': matchRowAnatomy,
    'st-table': standingsParts, hero: newsParts,
    'sq-player-row': [
      ['Số áo', 'Cột đầu', '10'],
      ['Cầu thủ', 'Ảnh và tên', 'Tên cầu thủ'],
      ['Số liệu', 'Theo cột', 'Trận · Bàn · Điểm'],
      ['Thống kê', 'Nút mở chi tiết', 'Thống kê']
    ],
    'sq-cards': [
      ['Đội một', 'Số cầu thủ', '—'],
      ['Tuổi trung bình', 'Tuổi của đội', '—'],
      ['Ngoại binh', 'Số cầu thủ', '—'],
      ['Giá trị ước tính', 'Tổng giá trị đội', '—']
    ]
  },
  tran: {
    tabs: layoutExample('Đọc bộ tab theo giai đoạn trận', [
      ['Chưa diễn ra', 'Mở Tin tức mặc định. Có thể xem phong độ và đội hình dự kiến.', 'Tin tức · Phong độ · Đội hình dự kiến'],
      ['Đang diễn ra', 'Vào trận bằng URL gốc thì mở Diễn biến.', 'Diễn biến · Thống kê'],
      ['Đã kết thúc', 'Mở Tin tức mặc định. Tổng thuật chỉ hiện khi có.', 'Tin tức · Diễn biến · Thống kê'],
      ['Hoãn hoặc hủy', 'Giữ các mục còn dữ liệu, mở Tin tức mặc định.', 'Tin tức · Phong độ · Trận liên quan']
    ]),
    news: layoutExample('Mẫu thứ tự nội dung tab Tin tức', [
      ['Các tin đầu', 'Xem tin liên quan. Dùng nguồn tin chung khi chưa tìm được tin riêng.', 'Tin 1 · Tin 2 · Tin 3'],
      ['Khối tóm tắt', 'Chèn sau tin 3 trên trang đầu, hoặc sau tin cuối khi có ít hơn.', 'Tóm tắt trận · Xem thêm'],
      ['Tin còn lại và phân trang', 'Tối đa 30 tin mỗi trang. Có hơn 30 tin mới hiện điều hướng.', 'Tin 4–30 · Trang sau']
    ]),
    timeline: layoutExample('Mẫu cách đọc một mốc diễn biến', [
      ['Phút', 'Gồm phút thi đấu hoặc phút bù giờ.', '45+2’'],
      ['Sự kiện', 'Biểu tượng và nội dung cho biết điều vừa xảy ra.', 'Bàn thắng · Tên cầu thủ'],
      ['Các mốc khác', 'Mở rộng để đọc những sự kiện đang thu gọn.', 'Xem thêm diễn biến']
    ]),
    card: { vertical: true, caption: 'Thứ tự từ trên xuống. Kênh và người ghi bàn là các vùng có điều kiện.', parts: [
      ['Hàng giải đấu', 'Logo và tên giải bên trái. Liên kết Chi tiết giải đấu bên phải.', { text: 'Tên giải đấu', selector: '#md-league-title-name', image: '#md-league-title-logo' }],
      ['Thanh ngày', 'Ngày thi đấu bên trái. Nút Chia sẻ bên phải.', { text: 'Ngày thi đấu', selector: '#md-header-date-bar', icon: 'ShareArrow__Filled__20' }],
      ['Hai đội và khối giữa', 'Đội nhà bên trái, đội khách bên phải. Trạng thái nằm trên tỷ số hoặc giờ đá.', 'Đội nhà  ·  2 – 1  ·  Đội khách'],
      ['Kênh phát sóng', 'Dưới tỷ số hoặc giờ đá. Tối đa hai kênh nếu có dữ liệu.', 'Kênh phát sóng'],
      ['Người ghi bàn', 'Hai cột theo đội. Mặc định tối đa hai bàn mỗi bên.', 'Cầu thủ 38’  ·  Cầu thủ 89’'],
      ['Thanh tab', 'Các tab đổi theo trạng thái trận. Trên mobile, dải tab cuộn ngang.', 'Tin tức  ·  Diễn biến  ·  Thống kê']
    ] },
    'league-bar': [
      ['Logo giải', 'Đầu hàng', { image: 'img' }],
      ['Tên giải', 'Tên hiển thị', { text: 'Nations League', selector: '#md-league-title-name' }],
      ['Liên kết giải', 'Chữ và mũi tên', 'Chi tiết giải đấu ›']
    ],
    datebar: [
      ['Ngày thi đấu', 'Thứ và ngày', { text: 'Thứ tư, 18/11/2026', selector: '#md-header-date-bar' }],
      ['Chia sẻ', 'Nút ở mép phải', { icon: 'ShareArrow__Filled__20' }]
    ],
    score: { vertical: true, caption: 'Mẫu theo trạng thái trận', parts: [
      ['Trận đang đá hoặc đã xong', 'Hiện tỷ số', '2 – 3'],
      ['Trận chưa đá', 'Giờ, ngày và đếm ngược', '20:00 · Còn 2 giờ'],
      ['Trận bị hoãn', 'Hiện nhãn trạng thái', 'Hoãn']
    ] },
    'calendar-dialog': { vertical: true, parts: [
      ['Tiêu đề', 'Đầu hộp có nút đóng', 'Thêm vào lịch  ×'],
      ['Thông tin trận', 'Hai đội, ngày và giờ', 'Barcelona – Villarreal · 20:00'],
      ['Nút Google Calendar', 'Lựa chọn thứ nhất', 'Thêm vào Google Calendar'],
      ['Nút tải tệp lịch', 'Lựa chọn thứ hai', 'Thêm vào lịch']
    ] },
    'sum-standings': standingsParts, 'st-table': standingsParts,
    'sum-form': [
      ['Tên đội', 'Logo và tên', 'Xứ Wales'],
      ['Số trận thắng', 'Trong 5 trận gần đây', '2/5 thắng'],
      ['Chuỗi phong độ', 'Trận mới nhất bên phải', 'T · H · B · H · T']
    ],
    'sum-stats': [
      ['Đội nhà', 'Giá trị bên trái', '51%'],
      ['Chỉ số', 'Tên chỉ số ở giữa', 'Tỉ lệ kiểm soát bóng'],
      ['Đội khách', 'Giá trị bên phải', '49%']
    ]
  }
};
for (const page of window.VNE_SPECS.pages) {
  page.regions.splice(page.regions.findIndex(r => r.key === 'header-search') + 1, 0, ...sharedRegions(page));
  for (const [after, added] of audits[page.key]) {
    page.regions.splice(page.regions.findIndex(r => r.key === after) + 1, 0, added);
  }
  for (const r of page.regions) {
    r.anatomy = anatomyByPage[page.key]?.[r.key] || (r.key === 'header' ? headerParts : r.key === 'auth-dialog' ? { vertical: true, parts: authParts } : undefined);
    if (!r.shared) r.shared = SHARED_BY_KEY[page.key]?.[r.key] || (['giai', 'doi'].includes(page.key) && SHARED_NOTES[r.key]) || undefined;
    const extra = FLOWS[page.key]?.[r.key];
    if (extra) r.detail = [...(r.detail || []), ...extra];
    r.sources = r.code.map(label => {
      const path = sourcePath(label, page.key);
      return { label, path, href: REPO + path };
    });
    const toastRule = accountToastRules[r.key] || toastRules[page.key]?.[r.key];
    if (toastRule) r.topicSummary.rule.push([toastRule, ' ', toastSpecLink, '.']);
    if (page.key === 'lich' && ['rail-league-row', 'rail-leagues'].includes(r.key)) {
      r.topicSummary.rule.splice(1, 0, leagueFilterToastRule);
    }
    for (const topic of ['overview', 'display', 'rule']) r.topicSummary[topic] = r.topicSummary[topic].map(linkApi);
    for (const section of [...(r.display || []), ...(r.detail || [])]) {
      if (!section.columns) section.items = section.items.map(linkApi);
    }
  }
}

// Những tên gọi có đích rõ ràng trong ngữ cảnh từng trang.
const sharedSpecNames = {
  'hộp đăng nhập': 'auth-dialog',
  'nút Tài khoản': 'account',
  'hộp tìm kiếm': 'header-search',
  'nút về đầu trang': 'back'
};
const specNames = {
  lich: {
    'Tuỳ chọn xem': 'calendar', 'Tùy chọn xem': 'calendar',
    'Thanh ngày': 'datebar', 'cụm điều khiển cố định': 'controls',
    'Tab chế độ': 'modes', 'cột lọc trái': 'rail', 'cột trái': 'rail',
    'Hộp Bộ lọc': 'filter-panel', 'hàng nút lọc': 'chips',
    'Quản lý yêu thích': 'fav-manager', 'Đăng nhập để theo dõi': 'fav-manager-login',
    'hàng đội': 'rail-team-row', 'hàng giải': 'rail-league-row',
    'nút Xem thêm đội': 'rail-more-teams', 'tất cả trận': 'rail-all',
    'Trận nổi bật': 'featured', 'nhóm Đội yêu thích': 'favorite-group',
    'hàng trận': 'row', 'nút Xem thêm kết quả': 'more-results',
    'khung chờ': 'schedule-feedback', 'trạng thái rỗng': 'schedule-feedback'
  },
  giai: {
    'Bộ chọn giải': 'picker', 'danh sách chọn giải': 'picker-panel',
    'banner giải': 'banner', 'nút Theo dõi giải': 'follow', 'dải trận': 'strip',
    'BXH rút gọn': 'standings-mini', 'Top cầu thủ ghi bàn': 'scorers',
    'tab Lịch thi đấu': 'fixtures', 'tab Kết quả': 'results',
    'tab Bảng xếp hạng': 'standings', 'bộ lọc của giải': 'view',
    'khối Trận nổi bật': 'fx-highlight', 'chú giải BXH': 'st-legend',
    'bảng cầu thủ ghi bàn': 'st-scorers',
    'phân trang tin': 'news-pager', 'danh sách tin': 'news'
  },
  doi: {
    'banner đội': 'banner', 'nút Theo dõi đội': 'follow',
    'tab Lịch thi đấu': 'fixtures', 'tab Kết quả': 'results',
    'tab Bảng xếp hạng': 'standings', 'tab Đội hình': 'squad',
    'BXH rút gọn': 'side-standings', 'bộ lọc của đội': 'filter',
    'không còn lịch sắp tới': 'fx-empty', 'sơ đồ chiến thuật': 'sq-pitch',
    'danh sách cầu thủ': 'sq-groups', 'hàng cầu thủ': 'sq-player-row',
    'chú giải BXH': 'st-legend', 'phân trang tin': 'news-pager', 'danh sách tin': 'news'
  },
  tran: {
    'thanh đầu trang thu gọn': 'dock', 'thanh gọn': 'dock',
    'hàng giải đấu': 'league-bar', 'thanh ngày': 'datebar',
    'nút Chia sẻ': 'share', 'nhãn trạng thái': 'status', 'tỷ số / giờ đá': 'score',
    'nút Nhắc lịch': 'add-calendar', 'hộp Thêm vào lịch': 'calendar-dialog',
    'người ghi bàn': 'scorers', 'kênh phát sóng': 'channels',
    'bộ tab theo giai đoạn': 'tabs', 'khối tóm tắt': 'summary',
    'tab Tin tức': 'news', 'tab Phong độ': 'form', 'tab Đội hình': 'lineups',
    'tab Bảng xếp hạng': 'standings', 'tab Trận liên quan': 'related',
    'tab Diễn biến': 'timeline', 'tab Thống kê': 'stats',
    'tab Tường thuật': 'commentary', 'tab Tổng thuật': 'recap',
    'hộp Ý kiến': 'comments'
  }
};
// Ca nghiệm thu theo vùng. Mỗi ca gồm điều kiện, thao tác và kết quả quan sát được.
const teamFilterCases = [
  ['Danh sách tuần có một tuần trống và một tuần có trận', 'Mở Tuần. Thử chọn tuần ghi “Không có trận”, sau đó chọn tuần có trận.', 'Tuần trống bị khóa. Chọn tuần có trận sẽ đóng hộp, cập nhật danh sách và trả tiêu điểm về Bộ lọc.']
];
const acceptanceCases = {
  shared: {
    'auth-dialog': [
      ['Khách mở đăng nhập khi vừa bấm Theo dõi', 'Đóng hộp trước khi hoàn tất.', 'Hộp đóng và mục vừa chọn vẫn chưa được theo dõi.']
    ]
  },
  lich: {
    chips: [
      ['Mobile 375 px, chưa lọc giải', [a('Mở Lịch thi đấu', '/lich-thi-dau?specs=0'), ', chạm Ngoại hạng Anh rồi chạm dấu X trên chip.'], 'Khi chọn, chỉ hiện trận Ngoại hạng Anh và có thông báo lọc. Bấm X đưa danh sách về Tất cả và Hôm nay.'],
      ['Mobile, chưa có đội yêu thích', 'Chạm ★ trên hàng lọc.', 'Hộp Đội bóng mở từ đáy và hiện lời nhắc đăng nhập. Danh sách chưa đổi bộ lọc.']
    ],
    'rail-search': [
      ['Desktop có cột lọc trái', 'Gõ “Real Madrid” rồi chọn đội.', 'Lịch lọc theo đội. Real Madrid xuất hiện một lần ở đầu mục Đội bóng và được đánh dấu.'],
      ['Đang tìm trong cột trái', 'Nhập từ khóa không khớp rồi nhấn Esc.', 'Có thông báo rỗng khi nhập. Esc đưa cột về danh sách thường.']
    ],
    'rail-leagues': [
      ['Desktop có cột giải, Champions League có lịch', 'Bấm tên giải rồi bấm mũi tên cạnh tên.', 'Bấm tên lọc trận của giải và cuộn tới ngày có trận gần nhất từ Hôm nay. Mũi tên mở trang giải.'],
      ['Sau khi tính năng Editor được tích hợp', 'Đổi vị trí hai giải trong Editor, lưu và tải lại trang Lịch thi đấu hoặc Kết quả.', 'Hai giải hiện theo thứ tự mới. Nhóm giải yêu thích giữ thứ tự của người đọc.']
    ],
    featured: [
      ['Có hai trận LIVE và các trận khác trong Trận nổi bật', 'Đọc thứ tự các hàng trong khối.', 'Hai trận LIVE đứng đầu, trận bắt đầu muộn hơn đứng trước. Các trận còn lại xếp từ giờ sớm đến giờ muộn.'],
      ['Có trận của đội trong Danh sách Quan tâm và trận chưa thuộc nhóm Đội yêu thích', [a('Mở Lịch thi đấu', '/lich-thi-dau?specs=0'), ' và xem nhóm ngày có trận.'], 'Trận hiện một lần trong Trận nổi bật, phía trên các nhóm giải.'],
      ['Đang lọc một giải và có trận nổi bật', 'Đọc thứ tự các khối.', 'Trận nổi bật nằm dưới tiêu đề của giải đang lọc.']
    ],
    'league-group': [
      ['Ngày có nhiều nhóm giải', 'Cuộn dọc qua các giải.', 'Tiêu đề giải đang đọc ghim dưới thanh ngày.'],
      ['Nhóm có trận đang ẩn', 'Bấm “Xem thêm N trận” rồi bấm “Thu gọn”.', 'Lần đầu hiện đủ trận của nhóm. Lần sau quay về số hàng mặc định và vẫn giữ các trận đang đá.']
    ],
    'more-results': [
      ['Lịch thi đấu đang xem tất cả và có nút “Xem thêm kết quả”', 'Bấm nút.', 'Mở /ket-qua. Thanh ngày chọn Hôm qua và danh sách cuộn tới nhóm Hôm qua.'],
      ['Lịch thi đấu đang xem tất cả', 'Chọn một giải để lọc.', 'Nút “Xem thêm kết quả” của danh sách tổng hợp ẩn.']
    ],
    'live-filter': [
      ['Lịch thi đấu hoặc Kết quả đang lọc theo đội hay giải', 'Bấm LIVE rồi bấm lại.', 'Lần đầu về Hôm nay, xóa bộ lọc cũ và bật trạng thái chọn. Lần sau tắt LIVE và giữ danh sách Hôm nay với bộ lọc cũ đã được gỡ.'],
      ['LIVE đang bật', 'Mở Tuỳ chọn xem, đóng bằng Esc, rồi mở lại và chọn một ngày khả dụng.', 'Đóng hộp giữ LIVE. Chọn ngày sẽ tắt LIVE và cập nhật danh sách theo ngày đó.']
    ],
    calendar: [
      ['Trên tab Vòng, giải đã chọn có vòng đấu', 'Chọn một vòng trong danh sách.', 'Hộp đóng, danh sách lấy đúng vòng và hàng lọc đánh dấu giải đã chọn.'],
      ['Tuần sau có trận trong Lịch thi đấu', 'Chọn Tuần sau, mở lại hộp rồi bấm “Đặt lại”.', 'Danh sách lọc theo tuần và nút lịch có chấm đỏ. Đặt lại đưa về Hôm nay, bỏ chấm đỏ và khóa “Đặt lại”.'],
      ['Máy tính, hộp Tuỳ chọn xem đang mở', 'Nhấn Esc khi chưa chọn giá trị.', 'Hộp đóng, giữ cách xem hiện tại và tiêu điểm về nút mở.']
    ],
    day: [
      ['Lịch không lọc, đang xem một ngày sau Hôm nay', 'Tải lại trang.', 'Vị trí xem trở về Hôm nay.'],
      ['Kết quả có dữ liệu ở nhiều ngày', 'Mở tab Kết quả.', 'Nhóm Hôm nay nằm trên, sau đó đến các ngày cũ hơn.']
    ],
    'schedule-feedback': [
      ['Lần tải đầu thất bại và chưa có danh sách cũ', 'Bấm “Thử lại” sau khi API hoạt động.', 'Khung lỗi được thay bằng danh sách hoặc thông báo rỗng đúng phạm vi.'],
      ['Một danh sách đã hiển thị và lần tải lại cùng bộ lọc thất bại', 'Quan sát ngày đang xem.', 'Danh sách cũ vẫn còn và trang báo “Chưa cập nhật được dữ liệu. Đang hiển thị dữ liệu trước đó.”']
    ],
    'live-list': [
      ['Bản local có cả trận đang đá và trận chưa đá hôm nay', 'Mở /live và đọc các khối theo thứ tự.', 'Nhóm đang đá đứng trước “Các trận sắp diễn ra”. Một trận chỉ xuất hiện ở một khối.']
    ],
    'match-order': [
      ['Một trận có đội đang theo dõi và cũng đủ điều kiện nổi bật', 'Mở ngày có trận khi xem Tất cả trận.', 'Trận chỉ xuất hiện trong Đội yêu thích.'],
      ['Một nhóm có chín trận, trận ở vị trí thứ chín đang đá', 'Xem nhóm ở trạng thái thu gọn.', 'Trận đang đá vẫn hiện. “Xem thêm” chỉ đếm các trận bị ẩn.']
    ],
    datebar: [
      ['Lịch thi đấu có nhiều ngày', 'Bấm một ô ngày rồi cuộn dọc sang nhóm kế tiếp.', 'Tiêu đề ngày dừng dưới thanh ghim. Ô đang chọn đổi theo nhóm khi cuộn.']
    ],
    'rail-teams': [
      ['Khách chưa theo dõi đội', 'Bấm sao rỗng, rồi hoàn tất đăng nhập demo.', 'Sao chuyển thành sao đặc. Đội xuất hiện trong Đội yêu thích.'],
      ['Hộp đăng nhập đang mở sau khi bấm sao', 'Đóng hộp trước khi hoàn tất.', 'Sao vẫn rỗng và đội chưa được theo dõi.']
    ],
    toast: [
      ['Tài khoản demo đang lọc Đội yêu thích từ cột trái và chỉ còn một đội', 'Bỏ theo dõi đội cuối, rồi bấm “Hoàn tác” khi thông báo còn hiện.', 'Đội trở lại danh sách và bộ lọc Đội yêu thích được khôi phục.']
    ],
    modes: [
      ['Đang xem Lịch thi đấu và đã lọc một giải', 'Bấm Kết quả.', 'Tab Kết quả được chọn, địa chỉ đổi sang /ket-qua và bộ lọc vẫn giữ giải đã chọn.'],
      ['Không có trận đang đá', 'Mở /live.', 'Trang giữ tab Live, hiện thông báo và có thể kèm lịch sắp diễn ra hôm nay.'],
      ['Vừa đổi từ Lịch thi đấu sang Kết quả', 'Bấm Quay lại của trình duyệt.', 'Về Lịch thi đấu và khôi phục tab đã chọn.']
    ],
    row: [
      ['Desktop · một hàng có tên đội', 'Dùng Tab và Enter vào tên đội, quay lại rồi bấm giờ đá hoặc tỷ số.', 'Tên mở đúng trang đội. Ô giữa mở đúng trận. Tiêu điểm nhìn thấy khi dùng bàn phím.'],
      ['Cùng một trận trên hai thiết bị', 'So hàng trận ở desktop và mobile.', 'Giờ, trạng thái và tỷ số khớp. Trên mobile, số bàn nằm cạnh tên đội tương ứng.'],
      ['Tên hai đội dài trên màn hình hẹp', 'Xem hàng trận.', 'Tên có thể xuống dòng và giữ đủ chữ. Logo, giờ hoặc tỷ số và nhãn trạng thái vẫn đọc được.'],
      ['Mobile ≤640 px, trận sắp đá thuộc Trận nổi bật khi xem tổng hợp', 'Đọc ô giờ đá.', 'Ô có tên giải. Ngoại hạng Anh ghi NHA.'],
      ['Trận chưa rõ giờ hoặc trận kết thúc sau luân lưu', 'So hàng trận tương ứng với dữ liệu.', 'Trận chưa rõ giờ hiện “--:--”, desktop có thêm nhãn. Trận luân lưu có tỷ số chính và số luân lưu của mỗi đội trong ngoặc.']
    ],
    'filter-panel': [
      ['Khách đang mở Bộ lọc', 'Tìm rồi chọn tên đội để lọc.', 'Danh sách trận theo đội đã chọn. Khách có thể lọc ngay.'],
      ['Khách chưa theo dõi đội', 'Bấm sao của đội rồi hoàn tất đăng nhập demo.', 'Trang thực hiện thao tác theo dõi đang chờ. Ca này kiểm bản demo trong trình duyệt.']
    ]
  },
  giai: {
    banner: [
      ['Trang giải có dữ liệu', [a('Mở Ngoại hạng Anh', '/giai-dau/ngoai-hang-anh?specs=0'), '.'], 'Banner có logo và tên giải. Tab Tổng quan được chọn.'],
      ['Slug giải không hợp lệ', [a('Mở URL giải không tồn tại', '/giai-dau/khong-co-giai'), '.'], 'Máy chủ trả HTTP 404.']
    ],
    tabs: [
      ['Đang ở Tổng quan của giải', 'Bấm Kết quả rồi bấm Quay lại.', 'URL mở tab Kết quả của giải. Quay lại đưa về Tổng quan.'],
      ['Trang FA Cup', [a('Mở trang giải', '/giai-dau/fa-cup?specs=0'), ' và đọc hàng tab.'], 'Tab thứ tư có nhãn “Top cầu thủ ghi bàn”.']
    ],
    strip: [
      ['Giải có trận sắp đá và không có trận đang đá', 'Xem dải trận trên trang giải.', 'Dải bắt đầu bằng trận sắp đá gần nhất. Cuối dải có “Xem thêm”.']
    ],
    fixtures: [
      ['Giải có lịch ở nhiều ngày', 'Mở Lịch thi đấu rồi bấm một ô trên thanh ngày.', 'Ngày đầu là ngày có trận gần nhất từ Hôm nay. Danh sách cuộn đến nhóm ngày được chọn.']
    ],
    standings: [
      ['Ngoại hạng Anh có đủ 20 đội', [a('Mở Bảng xếp hạng', '/giai-dau/ngoai-hang-anh/bang-xep-hang?specs=0'), '.'], 'Có 20 hàng và chú giải Champions League, Europa League, Xuống hạng.'],
      ['Đang xem Bảng xếp hạng', [a('Mở liên kết tới bảng ghi bàn', '/giai-dau/ngoai-hang-anh/bang-xep-hang?specs=0#lg-full-scorers'), '.'], 'Trang cuộn tới bảng cầu thủ. Đầu bảng hiện dưới banner.']
    ],
    follow: [
      ['Khách mở trang giải đã tải xong', 'Bấm Theo dõi và hoàn tất đăng nhập demo.', 'Nút đổi sang “Đang theo dõi”. Giải xuất hiện trong danh sách yêu thích của trình duyệt.']
    ],
    view: [
      ['Đang xem Lịch thi đấu Ngoại hạng Anh', 'Mở Bộ lọc, chọn Arsenal trong tab Đội rồi bấm “Áp dụng”.', 'Danh sách chỉ còn các trận Arsenal. Dải đội đang lọc hiện Arsenal.'],
      ['Đã áp dụng bộ lọc đội', 'Mở lại Bộ lọc rồi bấm “Đặt lại”.', 'Dải đội đang lọc biến mất và danh sách về mặc định.']
    ],
    'fx-filter-panel': [
      ['Đang ở chế độ Đội trong hộp Bộ lọc của giải', 'Chọn đội, quan sát danh sách trận rồi bấm “Áp dụng”.', 'Danh sách chỉ đổi theo lựa chọn mới sau khi bấm “Áp dụng”.']
    ],
    'fx-star': [
      ['Có đội yêu thích ở giải khác và chưa theo dõi đội nào trong giải đang xem', 'Bấm ★ cạnh Bộ lọc.', 'Hộp Bộ lọc mở ở tab Đội.']
    ],
    'st-table': [
      ['Trang Giải có bảng Ngoại hạng Anh đủ 20 đội', 'Xem vạch màu và chú giải của hạng 5.', 'Bản hiện tại dùng “Dự Europa League” ở trang Giải. Ghi chênh lệch nếu đối chiếu trang Trận theo R-26.']
    ],
    picker: [
      ['Desktop >768px', 'Mở Chọn giải đấu rồi tìm một tên không khớp.', 'Danh sách mở ngay dưới nút và hiện “Không tìm thấy giải phù hợp.”'],
      ['Mobile ≤768 px', 'Mở “Chọn giải đấu”, gõ “Ý” rồi bấm X.', 'Hộp mở từ đáy, có tiêu đề và X. Tìm thấy Serie A và Coppa Italia. Đóng hộp giữ giải ban đầu.'],
      ['Đang mở “Chọn giải đấu” ở Ngoại hạng Anh', 'Chọn La Liga.', 'Mở /giai-dau/la-liga.']
    ],
    'fx-days': [
      ['Lịch chưa lọc, chỉ có một ngày có trận', 'Mở tab Lịch thi đấu.', 'Danh sách hiện trận của ngày đó. Thanh ngày và Bộ lọc đều ẩn.']
    ]
  },
  doi: {
    banner: [
      ['Trang đội có dữ liệu', [a('Mở Barcelona', '/doi-bong/barcelona-529?specs=0'), '.'], 'Banner hiện logo và tên Barcelona. Tab Tổng quan được chọn.']
    ],
    fixtures: [
      ['Đội có lịch sắp tới ở nhiều giải', [a('Mở Lịch thi đấu của đội', '/doi-bong/barcelona-529/lich-thi-dau?specs=0'), '.'], 'Ngày đầu là ngày có trận gần nhất từ Hôm nay. Có trận của nhiều giải trong danh sách.']
    ],
    standings: [
      ['Nguồn có đủ bảng La Liga và có hàng của Barcelona', [a('Mở Bảng xếp hạng Barcelona', '/doi-bong/barcelona-529/bang-xep-hang?specs=0'), '.'], 'Bảng có 20 hàng. Hàng Barcelona được tô nổi.']
    ],
    squad: [
      ['Trang Đội hình có cầu thủ ở nhiều vị trí', [a('Mở Đội hình Barcelona', '/doi-bong/barcelona-529/doi-hinh?specs=0'), ', chọn “Tiền đạo” rồi bấm “Thống kê” của một cầu thủ.'], 'Danh sách chỉ còn nhóm Tiền đạo. Thống kê mở dòng chi tiết của cầu thủ được chọn.']
    ],
    filter: teamFilterCases,
    'rs-filter': teamFilterCases,
    follow: [
      ['Khách mở trang đội đã có dữ liệu', 'Bấm Theo dõi và hoàn tất đăng nhập demo.', 'Nút đổi sang “Đang theo dõi”. Danh sách yêu thích trong cùng trình duyệt có đội vừa chọn.']
    ],
    news: [
      ['Tổng quan đội có nguồn từ 30 tin trở lên', 'Đếm tin lớn và các tin bên dưới.', 'Hiện một tin lớn và tối đa 29 tin bên dưới.']
    ],
    'fx-empty': [
      ['Đội đã hết lịch sắp tới trước khi lọc', 'Mở Lịch thi đấu.', 'Hiện tên đội trong thông báo hết lịch. Thanh ngày và Bộ lọc ẩn.'],
      ['Đang thấy thông báo hết lịch', 'Bấm “Xem kết quả đã diễn ra”.', 'Mở tab Kết quả của chính đội đang xem.']
    ],
    'st-table': [
      ['Mobile ≤768px · có bảng xếp hạng', 'Cuộn bảng theo chiều ngang.', 'Cột hạng và CLB vẫn nhìn thấy. Điểm đứng ngay sau B.'],
      ['Nguồn thiếu phong độ của một đội', 'Xem cột 5 trận gần nhất của đội đó.', 'Ô phong độ hiện “–”.']
    ]
  },
  tran: {
    channels: [
      ['Trận chưa kết thúc có hai kênh hợp lệ trong nguồn', 'Mở trang Trận và xem vùng dưới giờ đá hoặc tỷ số.', 'Hai kênh nằm chung một ô. Kênh thiếu logo hiển thị tên dạng chữ.'],
      ['Trận đã kết thúc', 'Mở trang Trận.', 'Vùng kênh không hiện.']
    ],
    scorers: [
      ['Trận đang đá hoặc đã kết thúc có ít nhất một đội ghi hơn hai bàn', 'Xem danh sách rồi bấm “Xem thêm”, sau đó bấm “Thu gọn”.', 'Mặc định mỗi đội hiện tối đa hai bàn gần nhất. Mở hiện đầy đủ, thu gọn trở về hai bàn mỗi đội.']
    ],
    'st-table': [
      ['Trận thuộc giải có bảng xếp hạng và viewport rộng 375px', 'Dùng Tab đến vùng bảng và cuộn ngang.', 'Vùng bảng nhận tiêu điểm và có nhãn. Cột Điểm đứng ngay sau Bại.']
    ],
    tabs: [
      ['Mẫu trận đang đá', 'Mở đường dẫn trận không kèm tên tab.', 'Tab Diễn biến được chọn.'],
      ['Mẫu trận chưa đá', 'Mở đường dẫn trận không kèm tên tab.', 'Tab Tin tức được chọn. Diễn biến và Thống kê chưa xuất hiện.'],
      ['Trận đã kết thúc', [a('Mở URL tab Phong độ', '/tran-dau/atletico-vs-barca-1570443/phong-do?specs=0'), '.'], 'Địa chỉ đổi sang tab Thống kê và tab này được chọn.']
    ],
    'add-calendar': [
      ['Mobile · trận chưa đá, còn đếm ngược', 'Bấm Nhắc lịch rồi chọn “Thêm vào lịch”.', 'Hộp mở từ đáy, có tên trận và nút X. Nút đã chọn tải tệp .ics.'],
      ['Trận chưa đá, đang mở hộp Thêm vào lịch', 'Chọn “Thêm vào Google Calendar”.', 'Mở trang tạo sự kiện có tên trận, giờ bắt đầu, thời lượng hai giờ và liên kết trận.'],
      ['Trận chưa đá, đang mở hộp Thêm vào lịch', 'Nhấn Esc trước khi chọn cách thêm.', 'Hộp đóng và người đọc trở về trang trận.']
    ]
  }
};
const specSamples = {
  lich: '/lich-thi-dau', giai: '/giai-dau/serie-a', doi: '/doi-bong/barcelona-529',
  tran: '/tran-dau/barca-vs-villarreal-1570455'
};
const nav = (action, label, href) => [action, ' → ', a(label, href)];
const league = '/giai-dau/ngoai-hang-anh';
const team = specSamples.doi;
const match = specSamples.tran;
const finished = '/tran-dau/atletico-vs-barca-1570443';
const teamPage = nav('Bấm tên đội', 'Trang đội tương ứng (ví dụ Barcelona)', team);
const matchPage = nav('Bấm hàng hoặc thẻ trận', 'Chi tiết trận (ví dụ Barcelona – Villarreal)', match);
const articleSample = '/viet-nam-trong-nhom-thap-nhat-u17-world-cup-2026-5146544.html';
const newsPage = nav('Bấm ảnh hoặc tiêu đề tin', 'Bài viết tương ứng (mở bài mẫu)', articleSample);
const shareUrl = encodeURIComponent('https://vnexpress-lich-thi-dau.vercel.app' + match);
const shareLinks = [
  ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u='],
  ['X', 'https://twitter.com/intent/tweet?url='],
  ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=']
].map(([label, url]) => nav(`Chọn ${label} trong menu Chia sẻ`, `Trang chia sẻ ${label}`, url + shareUrl));
const standingsPage = nav('Bấm “Xem tất cả” ở bảng xếp hạng', 'Bảng xếp hạng giải', league + '/bang-xep-hang');
const scorersPage = nav('Bấm “Xem tất cả” ở bảng ghi bàn', 'Bảng ghi bàn đầy đủ', league + '/bang-xep-hang#lg-full-scorers');
const hubTabs = (base, extra = []) => [
  nav('Bấm biểu tượng Trang chủ', 'Tổng quan', base),
  nav('Bấm “Lịch thi đấu”', 'Lịch thi đấu', base + '/lich-thi-dau'),
  nav('Bấm “Kết quả”', 'Kết quả', base + '/ket-qua'),
  nav('Bấm “Bảng xếp hạng”', 'Bảng xếp hạng', base + '/bang-xep-hang'),
  ...extra
];
const search = [
  nav('Chọn đội trong kết quả tìm kiếm', 'Trang đội (ví dụ Barcelona)', team),
  nav('Chọn giải trong kết quả tìm kiếm', 'Trang giải (ví dụ Ngoại hạng Anh)', league)
];
const homeTabs = [
  nav('Bấm “Lịch thi đấu”', 'Lịch thi đấu bóng đá', '/lich-thi-dau'),
  nav('Bấm “Kết quả”', 'Kết quả bóng đá', '/ket-qua')
];
const navRows = [teamPage, matchPage];
const detailTabs = [
  ['Tin tức', 'tin-tuc', match], ['Phong độ', 'ket-qua-gan-day', match],
  ['Đội hình dự kiến', 'doi-hinh-ra-san', match], ['Bảng xếp hạng', 'bang-xep-hang', match],
  ['Trận liên quan', 'tran-lien-quan', match], ['Diễn biến', 'dien-bien', finished],
  ['Thống kê', 'thong-ke', finished], ['Tường thuật', 'tuong-thuat', finished],
  ['Tổng thuật', 'tong-thuat', finished]
].map(([label, tab, base]) => nav(`Bấm “${label}” khi tab này có mặt`, label + ' của trận', base + '/' + tab));
const navigation = {
  shared: [
    ['header', [
      nav('Bấm logo VnExpress', 'Trang chủ VnExpress', 'https://vnexpress.net/'),
      nav('Bấm “Thể thao”', 'Chuyên mục Thể thao', 'https://vnexpress.net/the-thao'),
      ...homeTabs
    ]],
    ['header-search', search],
    ['footer', [nav('Bấm logo ở chân trang', 'Trang chủ VnExpress', 'https://vnexpress.net/'),
      nav('Bấm tên chuyên mục ở chân trang', 'Chuyên mục tương ứng (ví dụ Thể thao)', 'https://vnexpress.net/the-thao')]]
  ],
  lich: [
    ['modes controls', homeTabs],
    ['rail rail-teams rail-team-row', [nav('Bấm mũi tên cạnh đội', 'Trang đội (ví dụ Barcelona)', team)]],
    ['rail rail-leagues rail-league-row', [nav('Bấm mũi tên cạnh giải', 'Trang giải (ví dụ Ngoại hạng Anh)', league)]],
    ['filter-panel', [
      nav('Bấm “Trang đội”', 'Trang đội đã chọn', team),
      nav('Bấm “Trang giải”', 'Trang giải đã chọn', league)
    ]],
    ['fav-manager', [nav('Bấm “Xem thêm” cạnh đội', 'Trang đội (ví dụ Barcelona)', team)]],
    ['match-order day featured live-list favorite-group league-group row', navRows],
    ['match-order day league-group', [nav('Bấm “Chi tiết” ở đầu nhóm giải', 'Trang giải tương ứng', league)]],
    ['more-results', [nav('Bấm “Xem thêm kết quả”', 'Kết quả', '/ket-qua'), 'Luồng này chọn và cuộn đến Hôm qua.']],
    ['news', [newsPage]]
  ],
  giai: [
    ['account', [nav('Bấm mục quản lý yêu thích trong menu tài khoản', 'Lịch thi đấu', '/lich-thi-dau')]],
    ['tabs', hubTabs(league)],
    ['picker picker-panel', [nav('Chọn một giải trong danh sách', 'Tổng quan giải đã chọn (ví dụ La Liga)', '/giai-dau/la-liga')]],
    ['strip strip-track fixtures fx-list fx-highlight fx-row results rs-list rs-favorite-group rs-row', navRows],
    ['hero news fx-news rs-news', [newsPage]],
    ['overview-sidebar', [
      nav('Xem cách đọc thứ hạng, điểm và nút Xem tất cả', 'Khối Bảng xếp hạng rút gọn', league + '?spec=standings-mini'),
      nav('Xem cách đọc số bàn và mở danh sách đầy đủ', 'Khối Top cầu thủ ghi bàn', league + '?spec=scorers')
    ]],
    ['standings-mini standings st-table', [teamPage]],
    ['standings-mini', [standingsPage]],
    ['scorers fx-scorers rs-scorers st-scorers', [nav('Bấm tên CLB của cầu thủ', 'Trang đội (ví dụ Man City)', '/doi-bong/man-city-50')]],
    ['scorers fx-scorers rs-scorers', [scorersPage]]
  ],
  doi: [
    ['account', [nav('Bấm mục quản lý yêu thích trong menu tài khoản', 'Lịch thi đấu', '/lich-thi-dau')]],
    ['tabs', hubTabs(team, [nav('Bấm “Đội hình”', 'Đội hình Barcelona', team + '/doi-hinh')])],
    ['strip fixtures fx-list fx-row results rs-list rs-row side-schedule rs-schedule st-schedule sq-schedule', navRows],
    ['side-schedule rs-schedule st-schedule sq-schedule', [
      nav('Bấm “Xem thêm” trong khối Lịch thi đấu', 'Lịch thi đấu của đội', team + '/lich-thi-dau'),
      nav('Bấm “Xem thêm” trong khối Kết quả', 'Kết quả của đội', team + '/ket-qua')
    ]],
    ['hero news fx-news rs-news', [newsPage]],
    ['side-standings fx-standings rs-standings standings st-table sq-standings', [teamPage]],
    ['side-standings fx-standings rs-standings sq-standings', [nav('Bấm “Xem thêm” ở bảng xếp hạng', 'Bảng xếp hạng của đội', team + '/bang-xep-hang')]],
    ['st-current', [teamPage]]
  ],
  tran: [
    ['account', [nav('Bấm mục quản lý yêu thích trong menu tài khoản', 'Lịch thi đấu', '/lich-thi-dau')]],
    ['tabs', detailTabs],
    ['card league-bar', [nav('Bấm “Chi tiết giải đấu”', 'Trang La Liga', '/giai-dau/la-liga')]],
    ['card score sum-form sum-standings sum-lineups form lineups standings st-table', [teamPage]],
    ['form sum-next related', [matchPage]],
    ['summary', [
      nav('Bấm “Xem thêm” ở Phong độ trước trận', 'Phong độ', match + '/ket-qua-gan-day'),
      nav('Bấm “Xem thêm” ở Đội hình dự kiến', 'Đội hình dự kiến', match + '/doi-hinh-ra-san'),
      nav('Bấm “Xem thêm” ở Bảng xếp hạng', 'Bảng xếp hạng', match + '/bang-xep-hang'),
      nav('Bấm “Xem thêm” ở Thống kê, Phong độ hoặc Trận sắp tới khi trận đang đá hoặc đã kết thúc', 'Thống kê', finished + '/thong-ke')
    ]],
    ['sum-form', [nav('Bấm “Xem thêm” ở khối Phong độ', 'Phong độ hai đội trước trận', match + '/ket-qua-gan-day')]],
    ['sum-stats', [nav('Bấm “Xem thêm” ở khối Thống kê', 'Thống kê trận', finished + '/thong-ke')]],
    ['sum-lineups', [nav('Bấm “Xem thêm” ở khối Đội hình', 'Đội hình dự kiến', match + '/doi-hinh-ra-san')]],
    ['sum-standings', [nav('Bấm “Xem thêm” ở bảng xếp hạng', 'Bảng xếp hạng trong trang trận', match + '/bang-xep-hang')]],
    ['sum-next', [nav('Bấm “Xem thêm” ở Trận sắp tới', 'Thống kê trận đang xem', finished + '/thong-ke')]],
    ['share', shareLinks],
    ['news', [newsPage]],
    ['add-calendar calendar-dialog', [
      nav('Bấm “Thêm vào Google Calendar”', 'Trang tạo sự kiện trên Google Calendar', 'https://calendar.google.com/calendar/r/eventedit'),
      'Nút trong ứng dụng điền sẵn thông tin trận. “Thêm vào lịch” tải tệp .ics.'
    ]]
  ]
};
for (const page of window.VNE_SPECS.pages) {
  const names = new Map(Object.entries({ ...sharedSpecNames, ...specNames[page.key] })
    .map(([name, key]) => [name.toLowerCase(), key]));
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}#/-])(${[...names.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const byKey = new Map(page.regions.map(region => [region.key, region]));
  for (const region of page.regions) {
    region.navigation = [...navigation.shared, ...navigation[page.key]]
      .filter(([keys]) => keys.split(' ').includes(region.key))
      .flatMap(([, items]) => items);
    if (followTeamRegions[page.key]?.includes(region.key)) region.navigation.push([followTeamLink]);
    const flowLink = newTaskflowLinks[page.key]?.[region.key];
    if (flowLink) region.navigation.push([flowLink]);
    region.acceptance = acceptanceCases[page.key][region.key] || acceptanceCases.shared[region.key];
    const summaries = Object.values(region.topicSummary);
    const sections = [...(region.display || []), ...(region.detail || [])].filter(section => !section.columns);
    const items = [...summaries.flat(), ...sections.flatMap(section => section.items)];
    const linked = new Set([region.key]);
    for (const part of items.flat()) {
      if (typeof part === 'string' || !part.href?.startsWith('/')) continue;
      const [path, query] = part.href.split('?');
      if (page.match.test(path)) linked.add(new URLSearchParams(query).get('spec'));
    }
    const linkNames = item => {
      const parts = (Array.isArray(item) ? item : [item]).flatMap(part => {
        if (typeof part !== 'string') return [part];
        return part.split(pattern).map((text, index) => {
          if (index % 2 === 0) return text;
          const key = names.get(text.toLowerCase());
          const target = byKey.get(key);
          if (!target || linked.has(key)) return text;
          linked.add(key);
          const tab = target.tab && target.tab !== 'tong-quan' ? `/${target.tab}` : '';
          const preview = page.key === 'tran' && ['form', 'lineups', 'related', 'add-calendar', 'calendar-dialog'].includes(key)
            ? '&demo-state=upcoming' : '';
          return a(text, `${specSamples[page.key]}${tab}?spec=${key}${preview}`);
        });
      });
      return parts.length === 1 ? parts[0] : parts;
    };
    for (const topic of Object.keys(region.topicSummary)) region.topicSummary[topic] = region.topicSummary[topic].map(linkNames);
    for (const section of sections) section.items = section.items.map(linkNames);
  }
}
})();
