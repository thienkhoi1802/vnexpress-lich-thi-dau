/* Dữ liệu cho công cụ Specs (dev-specs.js). Mỗi vùng: sel (CSS selector), id (mã trong specs), status, what, rules, mobile, data, code, risks.
   status: ok = Đã chạy · sim = Mô phỏng · hidden = Đang ẩn · bug = Có lỗi đã biết.
   Nguồn: docs/specs-lich-thi-dau.html. Sửa specs thì sửa cả file này. */
window.VNE_SPECS = {
  doc: 'https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ',
  updated: '17/11/2026',
  risks: {
    'R-04': ['hi', 'Diễn biến, thống kê, đội hình, người ghi bàn ở trang trận là dữ liệu giả do server tự sinh.'],
    'R-10': ['mid', 'Yêu thích mới lưu localStorage; chưa có backend MyVnE để đồng bộ giữa thiết bị.'],
    'R-14': ['lo', 'Trận nổi bật dùng luật “một đội trong danh sách”, chờ Product chốt.'],
    'R-16': ['hi', 'Tổng thuật dùng một bài mẫu cố định cho mọi trận.'],
    'R-17': ['mid', 'Tường thuật tự sinh câu từ sự kiện giả; Ý kiến là 3 bình luận mẫu.'],
    'R-18': ['mid', 'Tin trang đội lấp thêm mọi tin thể thao (quần vợt, cờ vua…) khi tin về đội ít.'],
    'R-19': ['mid', 'BXH trang đội dùng bảng mẫu Champions League khi nguồn trống.'],
    'R-20': ['lo', 'Đội hình tự điền sơ đồ 4-3-3 / 4-2-3-1 khi nguồn thiếu.'],
    'R-21': ['lo', 'Trang đội còn ngày có số 0 đầu (“03/12/2026”); icon chia sẻ dùng <img>.'],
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
        { key: 'top-ad', sel: '.ltd-top-ad', name: 'Quảng cáo Masthead', id: 'CH-10', status: 'ok', what: 'Khối quảng cáo đầu trang, chỉ có trên mobile.', rules: ['Cao khoảng 188px, cuộn đi cùng trang.', 'Desktop không có masthead; quảng cáo nằm ở cột phải 300×600.'] },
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
          sections: [
            { title: 'Gợi ý khi chưa gõ', items: [
              'Đội của tôi hiện các đội đã lưu theo thứ tự danh mục.',
              'Đội bóng phổ biến hiện 6 đội đầu theo thứ tự biên tập sau khi bỏ các đội đã lưu.',
              'Giải đấu hiện 6 giải đầu theo thứ tự cấu hình.'
            ] },
            { title: 'Thử tính năng', items: [
              'Rê chuột lên kính lúp để thấy nhãn CH-11. Bấm để mở popup tìm kiếm.',
              [{ label: 'Mở hộp tìm kiếm để thử', href: '/lich-thi-dau?search=1&specs=0' }, '. Gõ PSG để tìm đội hoặc C1 để tìm Champions League.']
            ] }
          ],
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
        { key: 'modes', sel: '.ltd-controls .vne-schedule-heading', name: 'Tab chế độ', id: 'LTD-01', status: 'ok', what: 'Chuyển Lịch thi đấu · Kết quả · Trực tiếp.', rules: ['URL đổi theo chế độ: /lich-thi-dau, /ket-qua, /live (History API, không tải lại).', 'Tab Trực tiếp chỉ hiện khi đang có trận đá; /live mà không có trận thì về Lịch.'], code: ['app.js switchMode'] },
        {
          key: 'datebar', sel: '.ltd-controls .vne-date-nav-bar', name: 'Thanh ngày', id: 'LTD-05', status: 'ok',
          what: 'Thanh ngày cho biết đang xem trận của ngày nào và cho phép chuyển nhanh đến một nhóm ngày trong Lịch thi đấu hoặc Kết quả.',
          sections: [
            { title: 'Mô tả thanh ngày', items: [
              'Mỗi ô có nhãn ngày và ngày/tháng. Ô đang xem có nền đỏ.',
              'Bấm một ô để cuộn đến nhóm trận của ngày đó. Cuộn danh sách trận để đổi ô đang chọn.',
              ['Mũi tên trượt dải ngày. Nút lịch mở Tuỳ chọn xem để chọn Ngày, Tuần hoặc Vòng. Xem ', { label: 'Specs Tuỳ chọn xem', href: '/lich-thi-dau?spec=calendar' }, '.']
            ] },
            { title: 'Thử tính năng', items: [
              [{ label: 'Thử trên Lịch thi đấu', href: '/lich-thi-dau?specs=0' }, '. Bấm một ngày có trận, rồi cuộn xuống nhóm ngày khác.'],
              [{ label: 'Thử trên Kết quả', href: '/ket-qua?specs=0' }, '. Kiểm tra ngày mới nhất ở bên phải và trượt về các ngày cũ.']
            ] }
          ],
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
        { key: 'calendar', sel: '.ltd-controls .vne-cal-wrap', name: 'Tuỳ chọn xem (nút lịch)', id: 'LTD-12', status: 'ok', what: 'Chọn cách xem: Ngày · Tuần · Vòng, lưới tháng, link Hôm nay.', rules: ['Chọn xong là lọc ngay.', 'Chỉ bật Đặt lại khi đã áp dụng ngày khác Hôm nay, tuần hoặc vòng. Nút lịch có chấm đỏ khi đang lọc theo thời gian.'], mobile: 'Bottom sheet “Tuỳ chọn xem” có tiêu đề và X. Lớp phủ che toàn màn hình. Sheet co theo nội dung; khi thiếu chỗ, chỉ phần giữa hàng tab và nút Đặt lại cuộn.', code: ['app.js toggleCalendar'] },
        { key: 'chips', sel: '#mobile-league-chips-container', name: 'Hàng chip giải và yêu thích', id: 'LTD-08', status: 'ok', what: 'Danh sách (tất cả) · ★ Yêu thích · logo và tên từng giải · nút Bộ lọc.', rules: ['Bấm chip giải: chỉ hiện trận của giải đó; bấm Danh sách để bỏ lọc.', 'Khách bấm ★: mở sheet Đội bóng có lời nhắc đăng nhập.', 'Đã đăng nhập bấm ★: lọc ngay theo đội yêu thích, hàng chip hiện logo ba đội đầu. Khi lọc theo một đội, nút đội đó có nền đỏ accent.'], mobile: 'Nút mũi tên xuống hiển thị số đội còn lại. Bấm nút để mở bottom sheet có đầy đủ đội yêu thích. Chọn một đội để lọc hoặc bấm Thêm đội yêu thích để mở trang chọn đội. Cuộn ngang; nút Bộ lọc (thanh trượt) thay cho cột lọc trái. Trong nhóm Giải đấu của Bộ lọc, các giải yêu thích lên đầu danh sách. Khi lọc một đội ngoài danh sách yêu thích, hàng chip tự cuộn về đầu để hiện đội đang lọc.', risks: ['R-24', 'R-10'], code: ['app.js selectLeague, toggleFavoritesFilter, pickMobileFavoriteTeam'] },
        { key: 'rail', sel: '#ltd-rail', name: 'Cột lọc trái', id: 'RL-01', status: 'ok', what: 'Ô tìm, Tất cả trận, Đội bóng, Giải đấu. Dùng lại state và hàm lọc của trang.', rules: ['Chỉ hiện khi màn hình ≥769px và cột chính đủ rộng.', 'Phím / đưa con trỏ vào ô tìm.', 'Mục đang lọc: nền đỏ nhạt, vạch đỏ trái.', 'Icon cờ và sao chuyển động khi rê chuột; icon Tất cả chuyển động khi rê chuột hoặc khi mục được chọn.'], mobile: 'Không có. Thay bằng sheet Bộ lọc mở từ hàng chip.', code: ['home-rail.js renderQuick, computeStats'] },
        { key: 'rail-teams', sel: '#ltd-rail-fav-list', name: 'Đội bóng (cột trái)', id: 'RL-02', status: 'ok', what: 'Khách: 5 đội gợi ý từ 14 đội HOT. Đã đăng nhập: đội yêu thích theo thứ tự người dùng sắp.', rules: ['Hiện 5 đội; còn nữa thì nút Mở rộng (N) / Thu gọn.', 'Kéo thả hoặc Alt + ↑/↓ để đổi thứ tự.', 'Bấm lọc một đội không đẩy đội đó lên đầu.'], code: ['home-rail.js:16 LIMIT', 'home-rail.js railSuggestedTeams'] },
        { key: 'rail-leagues', sel: '#ltd-rail-leagues', name: 'Giải đấu (cột trái)', id: 'RL-01', status: 'ok', what: 'Giải yêu thích trước, rồi các giải khác; mỗi hàng có số trận trong ngày.', rules: ['Hàng có trận đang đá hiện chấm đỏ.', 'Không có trận hôm nay: hiện ngày có trận tới.'] },
        { key: 'day', sel: '.ltd-schedule-day', name: 'Một ngày', id: 'LTD-04', status: 'ok', what: 'Tiêu đề ngày rồi các nhóm: Trận nổi bật, sau đó từng giải theo thứ tự ưu tiên.', rules: ['Chỉ ngày có trận mới có mặt; riêng Hôm nay luôn có.', 'Tiêu đề: “Hôm nay, 17/11/2026”, “Thứ bảy, 21/11/2026”.', 'Trong lúc tải, dùng skeleton nếu chưa có hàng trận. Chỉ báo ngày trống sau khi tải xong.'], code: ['app.js renderTimelineView', 'app.js scheduleDayContent'] },
        { key: 'featured', sel: '.ltd-featured-group', name: 'Trận nổi bật', id: 'CH-05', status: 'ok', what: 'Khối viền xanh đầu mỗi ngày, gom trận có đội trong danh sách nổi bật.', rules: ['Khi lọc một giải, tiêu đề giải đứng trước nhóm yêu thích, nhóm nổi bật và các trận còn lại. Mỗi trận chỉ hiện một lần.', 'Không có trận nổi bật: không hiện khối.'], risks: ['R-14'], code: ['app.js renderTimelineView', 'featured-teams.js'] },
        { key: 'league-group', sel: '.vne-league-group:not(.ltd-featured-group)', name: 'Nhóm giải', id: 'LTD-06', status: 'ok', what: 'Logo + tên giải (link sang trang giải) và danh sách trận của giải trong ngày.', rules: ['Thứ tự giải theo cấu hình ưu tiên (CH-04).', 'Nhóm dài: hiện 7 trận + mọi trận đang đá, nút Xem thêm cho phần còn lại.'], code: ['app.js:4060 mergeByLeaguePriority', 'app.js groupRowsSplit'] },
        { key: 'row', sel: '.vne-match-row', name: 'Hàng trận', id: 'CH-02', status: 'ok', what: 'Giờ/trạng thái, hai đội, tỷ số, kênh phát sóng. Cả hàng là link sang trang trận.', rules: ['Nhãn trạng thái: giờ đá (9:30), phút (68’), Nghỉ giữa hiệp, Đá luân lưu, KT, Hoãn, Hủy…', 'Tên đội là link sang trang đội.', 'Kênh: 1–2 logo trong một ô, lấy từ sheet biên tập (CH-07).'], mobile: 'Hai đội xếp hai dòng, tỷ số bên phải, cột trạng thái ngoài cùng.', data: 'API gw.vnexpress.net/football, cache 60 giây; kênh từ Google Sheet.', code: ['app.js:4149 matchState', 'lib/broadcast-sheet.js'] },
        { key: 'more-results', sel: '#ltd-more-results', name: 'Nút Xem thêm kết quả', id: 'LTD-03', status: 'ok', what: 'Cuối ngày đầu tiên của Lịch không lọc. Mở Kết quả từ Hôm qua.', rules: ['Người dùng đã xem Hôm nay ở Lịch nên mở ở Hôm qua.', 'Hôm qua không có trận: ngày có kết quả gần nhất trước đó.'], code: ['app.js moreResults'] },
        { key: 'news', sel: '#tin-tuc', name: 'Tin tức bóng đá', id: 'LTD-14', status: 'ok', what: 'Tin mới nhất của chuyên mục Thể thao.', rules: ['20 tin mỗi trang, có phân trang.', 'Lỗi: “Không thể tải tin tức bóng đá lúc này.”'], data: 'RSS vnexpress.net/rss/the-thao.rss, cache 10 phút.', code: ['app.js:4489 loadNews', 'server.js:766 /api/news'] },
        { key: 'ad-right', sel: '.vne-news-ad', name: 'Quảng cáo 300×600', id: 'CH-10', status: 'ok', what: 'Ô quảng cáo cột phải trên desktop.', mobile: 'Không có.' },
        { key: 'back', sel: '#ltd-back-to-start', name: 'Nút về đầu', id: 'LTD-15', status: 'ok', what: 'Nút tròn nổi góc phải dưới, cuộn về đầu danh sách.', code: ['app.js scrollToScheduleStart'] }
      ]
    },
    {
      key: 'giai', name: 'Chi tiết giải', id: 'LG-05',
      match: /^\/giai-dau\//,
      what: 'Trang của một giải: Tổng quan (trận, tin, BXH rút gọn, Top ghi bàn), Lịch thi đấu, Kết quả, Bảng xếp hạng.',
      rules: ['URL /giai-dau/{slug}[/tab]; slug lạ trả 404.', 'Đổi tab dùng History API, Back quay lại tab trước.'],
      regions: [
        { key: 'banner', sel: '.vne-league-banner', name: 'Banner giải', id: 'LG-05', status: 'ok', what: 'Logo, tên giải, nút đổi giải, nút Theo dõi và hàng tab.', rules: ['Theo dõi cần đăng nhập; đã theo dõi: “★ Bỏ theo dõi”.', 'Các vùng chưa có dữ liệu hiện skeleton khi mở trang; lỗi tải có nút Thử lại.'], mobile: 'Dính khi cuộn; tab Tổng quan là icon nhà, “Bảng xếp hạng” rút thành BXH.' },
        { key: 'picker', sel: '#league-picker-toggle', name: 'Bộ chọn giải', id: 'LG-04', status: 'ok', what: 'Mở danh sách mọi giải để chuyển trang.', rules: ['Bấm được ngay khi trang tải, kể cả khi danh sách giải chưa về.'], mobile: 'Bottom sheet luôn có tiêu đề và nút X.', code: ['league-detail.js initLeaguePickerShell, leaguePickerHooks'] },
        { key: 'follow', sel: '#lg-favorite-league', name: 'Nút Theo dõi giải', id: 'FAV-01', status: 'ok', what: 'Thêm giải vào yêu thích.', rules: ['Khách bấm: mở popup Theo dõi giải đấu yêu thích; đăng nhập xong tự theo dõi giải vừa chọn.', 'Toast “Đã thêm…” có Hoàn tác.'], risks: ['R-10'] },
        { key: 'tabs', sel: '.lg-bar-tabs', name: 'Thanh tab', id: 'LG-05', status: 'ok', what: 'Tổng quan · Lịch thi đấu · Kết quả · Bảng xếp hạng.', rules: ['FA Cup: tab BXH đổi tên thành Top cầu thủ ghi bàn.'] },
        { key: 'strip', tab: 'tong-quan', sel: '.vne-top-schedule-widget', name: 'Dải trận', id: 'LG-01', status: 'ok', what: 'Trận đang đá, KT hôm nay, 6 trận sắp đá gần nhất, 6 trận KT trước đó.', rules: ['Trước 9:00 sáng tính cả trận KT hôm qua.', 'Mũi tên trượt ẩn ở đầu/cuối dải.', 'Rỗng: “Chưa có lịch thi đấu mới cho giải này.”'], mobile: 'Hai thẻ một màn hình, vuốt ngang.', code: ['server.js:1151 selectLeagueWidgetMatches'] },
        { key: 'hero', tab: 'tong-quan', sel: '#league-hero-article-container', name: 'Tin lớn', id: 'LG-05', status: 'ok', what: 'Tin đầu tiên của trang tin 1: ảnh lớn, tiêu đề, sapo.' },
        { key: 'news', tab: 'tong-quan', sel: '#league-news-list-container', name: 'Danh sách tin', id: 'LG-05', status: 'ok', what: 'Tin nhắc tên giải hoặc tên gọi khác (Cúp C1, LaLiga…).', rules: ['20 tin mỗi trang, có phân trang.', 'Ít tin thì hiện đúng số có. Rỗng: “Chưa có tin tức liên quan đến giải đấu.”', 'Bundesliga lấy trang chuyên mục riêng.'], mobile: 'BXH và Top ghi bàn chèn sau tin thứ 3, chỉ ở trang 1.', code: ['server.js:652 getLeagueNews', 'league-detail.js lgPositionOverviewWidgets'] },
        { key: 'standings-mini', tab: 'tong-quan', sel: '.lg-news-standings', name: 'BXH rút gọn', id: 'LG-05', status: 'ok', what: '5 đội đầu: #, Đội, Trận, T, H, B, Điểm; link Xem tất cả.', rules: ['Giải không có BXH: ẩn box.'], mobile: 'Chèn vào luồng tin sau tin thứ 3.' },
        { key: 'scorers', tab: 'tong-quan', sel: '.vne-sidebar-scorers-card', name: 'Top cầu thủ ghi bàn', id: 'LG-05', status: 'ok', what: '5 cầu thủ, chỉ người có bàn thắng; nút Xem thêm.', mobile: 'Ngay sau BXH rút gọn trong luồng tin.' },
        { key: 'fixtures', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau', name: 'Tab Lịch thi đấu', id: 'LG-02', status: 'ok', what: 'Từ hôm nay về sau, ngày tăng dần.', rules: ['Mặc định 7 ngày có trận gần nhất; Mở rộng / Thu gọn cho phần còn lại.', 'Tiêu đề trang Arial 18px.', 'Danh sách theo ngày dùng chung kiểu với Chi tiết đội trên desktop và mobile.'], risks: ['R-23'], code: ['league-detail.js:1174 LEAGUE_DAY_LIMIT'] },
        { key: 'view', tab: 'lich-thi-dau', sel: '.lg-view-wrap', name: 'Bộ lọc của giải', id: 'LG-06', status: 'ok', what: 'Popover 4 tab: Ngày · Tuần · Vòng · Đội; nút ★ đội yêu thích.', rules: ['Ngày/Tuần/Vòng: bấm là áp. Đội: chọn nhiều rồi bấm Áp dụng.', 'Đặt lại chỉ bật khi đang khác mặc định.'], mobile: 'Sheet “Bộ lọc”: lưới tháng, ngày có trận chấm đỏ, dòng “Ngày có trận gần nhất”.', code: ['league-detail.js:1845', 'league-detail.js applyViewTeams'] },
        { key: 'results', tab: 'ket-qua', sel: '#tab-pane-ket-qua', name: 'Tab Kết quả', id: 'LG-02', status: 'ok', what: 'Từ hôm nay về trước, mới nhất trước. Bộ lọc như tab Lịch.' },
        { key: 'standings', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'LG-03', status: 'ok', what: 'Cột #, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất; vùng màu theo mùa.', rules: ['Vùng màu chỉ tô khi bảng trả đúng số đội.', 'Số trận hoà = trận − thắng − thua (sửa R-06).'], code: ['league-detail.js LG_STANDINGS_ZONES'] }
      ]
    },
    {
      key: 'doi', name: 'Chi tiết đội', id: 'TM-04',
      match: /^\/doi-bong\//,
      what: 'Trang của một đội: Tổng quan (tin, Lịch thi đấu, BXH rút gọn), Lịch thi đấu, Kết quả, Bảng xếp hạng, Đội hình.',
      rules: ['URL /doi-bong/{slug}-{id}[/tab]; server đọc id ở cuối slug.', 'Bấm tab cuộn về đầu trang và đưa bộ lọc của tab về mặc định.'],
      regions: [
        { key: 'banner', sel: '.vne-league-banner', name: 'Banner đội', id: 'TM-04', status: 'ok', what: 'Logo, tên đội, nút Theo dõi và hàng tab.', rules: ['Các vùng chưa có dữ liệu hiện skeleton khi mở trang; lỗi tải có nút Thử lại.'], mobile: 'Tab Tổng quan là icon nhà; “Bảng xếp hạng” rút thành BXH.' },
        { key: 'follow', sel: '#tm-favorite-team', name: 'Nút Theo dõi đội', id: 'FAV-01', status: 'ok', what: 'Thêm đội vào yêu thích.', rules: ['Popup Theo dõi đội bóng yêu thích xuất hiện giữa màn hình trên desktop, dạng bottom sheet trên mobile.', 'Đăng nhập thành công sẽ theo dõi đội vừa chọn.', 'Đã theo dõi: “★ Bỏ theo dõi”.'], risks: ['R-10'] },
        { key: 'tabs', sel: '.tm-bar-tabs', name: 'Thanh tab', id: 'TM-04', status: 'ok', what: '{Tên đội} (Tổng quan) · Lịch thi đấu · Kết quả · Bảng xếp hạng · Đội hình.' },
        { key: 'strip', sel: '.vne-top-schedule-widget', name: 'Dải trận (đang ẩn)', id: 'TM-04', status: 'hidden', what: '4 trận KT gần nhất + 8 trận sắp tới. Có dữ liệu nhưng không hiện.' },
        { key: 'hero', tab: 'tong-quan', sel: '#league-hero-article-container', name: 'Tin lớn', id: 'TM-04', status: 'ok', what: 'Tin đầu tiên của trang tin 1.' },
        { key: 'news', tab: 'tong-quan', sel: '#league-news-list-container', name: 'Danh sách tin', id: 'TM-04', status: 'bug', what: 'Tin nhắc tên đội → tin nhắc tên giải chính → mọi tin thể thao còn lại.', rules: ['30 tin mỗi trang (trang 1: 1 tin lớn + 29 tin).'], mobile: 'Box Lịch thi đấu và BXH chèn sau tin thứ 3.', risks: ['R-18'], code: ['server.js /api/team-detail teamNews', 'team-detail.js:427 positionOverviewSchedule'] },
        { key: 'side-schedule', tab: 'tong-quan', sel: '#tm-sidebar-schedule', name: 'Lịch thi đấu (box)', id: 'TM-01', status: 'ok', what: 'Tối đa 3 trận tiếp theo; nút Xem thêm sang tab Lịch.', rules: ['Không có trận: ẩn box ở mọi tab.'], code: ['team-detail.js:446 renderSidebarSchedule'] },
        { key: 'side-standings', tab: 'tong-quan', sel: '#tm-sidebar-standings', name: 'BXH rút gọn', id: 'TM-01', status: 'bug', what: '5 hàng: #, Đội, Trận, Điểm; đội đang xem tô nổi.', rules: ['Đội hạng 6 trở xuống: thay hàng cuối bằng chính đội đó.'], risks: ['R-19'], code: ['team-detail.js:474 renderSidebarStandings'] },
        { key: 'fixtures', tab: 'lich-thi-dau', sel: '#tab-pane-lich-thi-dau', name: 'Tab Lịch thi đấu', id: 'TM-05', status: 'sim', what: 'Ô ngày có trận → danh sách theo ngày. Gom trận của đội ở mọi giải.', rules: ['Mọi trận hôm nay + mọi trận sắp tới; không có trận giả.', 'Rỗng: “Chưa có lịch thi đấu phù hợp.”'], risks: ['R-21'], code: ['team-detail.js:1063 renderTeamMatchesByDate'] },
        { key: 'filter', tab: 'lich-thi-dau', sel: '#tm-fixture-filter-toggle, #tm-results-filter-toggle', name: 'Bộ lọc của đội', id: 'CH-09', status: 'ok', what: 'Ngày · Tuần · Vòng, lưới tháng, nút Đặt lại.', rules: ['Bấm giá trị là áp ngay.', 'Đặt lại chỉ bật khi đã lọc.'], code: ['team-detail.js:1983 setTeamFixtureFilterMode'] },
        { key: 'results', tab: 'ket-qua', sel: '#tab-pane-ket-qua', name: 'Tab Kết quả', id: 'TM-02', status: 'sim', what: 'Mọi kết quả hôm nay + mọi trận đã đá, mới nhất trước.', rules: ['Cần DEV lưu trận đã đá vào kho (API chỉ trả khoảng gần đây).'] },
        { key: 'standings', tab: 'bang-xep-hang', sel: '#tab-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'TM-05', status: 'bug', what: 'BXH đầy đủ giải chính, đội đang xem nền xám, vạch màu vùng.', rules: ['Giải chia bảng: bảng có đội lên đầu, các bảng khác dưới “Các bảng khác”.'], mobile: 'Bảng 11 cột cuộn ngang, cột CLB đứng yên.', risks: ['R-19', 'R-23'], code: ['team-detail.js:1538 renderFullStandingsPage'] },
        { key: 'squad', tab: 'doi-hinh', sel: '#tab-pane-doi-hinh', name: 'Tab Đội hình', id: 'TM-03', status: 'sim', what: 'Chip vị trí, danh sách theo vị trí, sơ đồ chiến thuật.', rules: ['Dữ liệu từ bộ mẫu trong server; đội ngoài bộ mẫu dùng đội hình sinh tự động.'], mobile: 'Tên cầu thủ 16 px, tiêu đề cột Trận 13 px. Sơ đồ chiến thuật đặt dưới cùng.', code: ['server.js buildFullTeamSquad'] }
      ]
    },
    {
      key: 'tran', name: 'Chi tiết trận', id: 'MD-07',
      match: /^\/tran-dau\//,
      what: 'Trang một trận: header theo trạng thái và bộ tab đổi theo giai đoạn (chưa diễn ra, đang đá, đã kết thúc, hoãn/hủy).',
      rules: ['URL /tran-dau/{home}-vs-{away}-{id}[/tab]; sai phần chữ nhưng đúng id vẫn mở đúng trận.', 'Trạng thái lấy từ bản ghi thật; không rõ thì “Chưa xác định”.'],
      regions: [
        { key: 'card', sel: '.vne-match-detail-card', name: 'Header trận', id: 'MD-03', status: 'ok', what: 'Logo, tên giải và liên kết Chi tiết giải đấu, thanh ngày, hai đội, tỷ số hoặc giờ đá, kênh, người ghi bàn và thanh tab.', rules: ['Bấm hàng tên giải để tới trang chi tiết giải trên desktop và mobile.', 'Chưa diễn ra: giờ đá + đếm ngược (cập nhật 30 giây).', 'Đang đá: tỷ số; “Hiệp một: x - y” sau phút 45 hoặc HT.', 'Kết thúc 0–0: “Không có bàn thắng”.', 'Hoãn/Hủy: nhãn ở giữa thay dấu –.'], mobile: 'Khi cuộn: header gọn “Đội A x – y Đội B” dính trên cùng.', code: ['match-detail.js:1442 mdApplyState'] },
        { key: 'datebar', sel: '#md-header-date-bar', name: 'Thanh ngày', id: 'MD-03', status: 'ok', what: '“Thứ sáu 16/10/2026, 2:00 - Lượt 3”. Hoãn/Hủy: bỏ giờ.', rules: ['Tính giờ theo GMT+7 kể cả khi máy chủ chạy UTC (R-05 đã sửa).'], code: ['server.js:1663 formatVietnameseMatchHeader'] },
        { key: 'status', sel: '#md-status-pill', name: 'Nhãn trạng thái', id: 'CH-02', status: 'ok', what: 'Chưa diễn ra · Trực tiếp 68’ · Nghỉ giữa hiệp · Đá luân lưu · Kết thúc · Hoãn · Hủy…', rules: ['Cùng bảng nhãn với hàng trận (R-12 đã sửa).', 'Mã lạ: “Chưa xác định”.'], code: ['match-detail.js MD_LIVE / MD_DONE / MD_OFF'] },
        { key: 'score', sel: '#md-score-pill', name: 'Tỷ số / giờ đá', id: 'MD-03', status: 'ok', what: 'Tỷ số khi live/KT; giờ đá + đếm ngược khi chưa đá.' },
        { key: 'add-calendar', sel: '#md-calendar-action', name: 'Nhắc lịch', id: 'MD-03', status: 'ok', what: 'Nút nằm dưới đếm ngược. Hộp thoại căn giữa thông tin trận và cờ hoặc logo hai đội. Nút Google Calendar mở sự kiện điền sẵn; nút “Thêm vào ứng dụng lịch trên máy” tải tệp .ics.', rules: ['Apple ưu tiên tệp .ics; thiết bị khác ưu tiên Google Calendar.', 'Dùng giờ đá thật; thời lượng dự kiến 2 giờ. Người dùng xác nhận trong ứng dụng lịch.'], mobile: 'Sheet ở đáy màn hình. Header xám có tiêu đề và nút X, thông tin trận ở giữa, các nút kèm icon ở dưới.', code: ['match-detail.js mdOpenCalendar'] },
        { key: 'scorers', sel: '#md-scorers-grid', name: 'Người ghi bàn', id: 'MD-03', status: 'sim', what: 'Hai cột: tên + phút, mới nhất ở trên.', mobile: 'Quá 2 dòng thì gập, nút Xem thêm.', risks: ['R-04'] },
        { key: 'channels', sel: '#md-channel-row', name: 'Kênh phát sóng', id: 'CH-07', status: 'ok', what: 'Tối đa 2 kênh, biên tập viên chọn trong Google Sheet.', rules: ['Ưu tiên: kênh của trận > kênh mặc định của giải > không hiện.', 'Web đọc sheet, cache 60 giây.'], code: ['lib/broadcast-sheet.js getBroadcastData'] },
        { key: 'tabs', sel: '.vne-md-tabs-bar', name: 'Bộ tab theo giai đoạn', id: 'MD-02', status: 'ok', what: 'Chưa đá: Tin tức · Phong độ · Đội hình dự kiến · BXH · Trận liên quan. Live/KT: Tin tức · Diễn biến · Thống kê · Tường thuật · Tổng thuật · BXH.', rules: ['Mặc định: Live → Diễn biến; còn lại → Tin tức.', 'Giải không có BXH: ẩn tab BXH. Không có trận liên quan: ẩn tab.', 'Mỗi tab có URL riêng /tran-dau/{slug}/{tab}.'], mobile: 'Hiện skeleton tỷ số, thanh tab và nội dung khi mở trận. Thanh tab cuộn ngang, dính dưới header gọn khi cuộn.', code: ['match-detail.js:1396 mdSetTabs'] },
        { key: 'news', tab: 'tin-tuc', sel: '#md-news-tab-list', name: 'Tab Tin tức', id: 'MD-08', status: 'bug', what: 'Lấy 100 tin mới nhất, giữ tin nhắc tên hai đội hoặc tên giải, hiện mọi tin khớp.', rules: ['Không khớp tin nào: hiện tin bóng đá mới nhất kèm câu ghi chú.', 'Khối tóm tắt chèn sau tin thứ 3.', 'Desktop: từ khung thanh tab đến ảnh tin đầu 16 px; đệm dưới tin đầu 24 px.'], risks: ['R-22'], code: ['match-detail.js:1940 renderNewsTab'] },
        { key: 'summary', tab: 'tin-tuc', sel: '.vne-md-sum-stack', name: 'Khối tóm tắt', id: 'MD-08', status: 'ok', what: 'Chưa đá: Phong độ, Đội hình dự kiến, BXH. Live/KT: Thống kê, Phong độ, BXH, Trận sắp tới.', rules: ['Hàng chỉ số trong Tin tức dùng cùng kiểu với tab Thống kê trên desktop và mobile.', 'Mỗi khối có nút Xem thêm sang tab tương ứng.', 'Khối Diễn biến chính đang tắt (MD_SUM_SHOW).'], mobile: 'Box có viền; BXH gọn: hạng, Đội, Trận, +/-, Điểm.', code: ['match-detail.js:1978 mdRenderNewsSummary'] },
        { key: 'form', tab: 'ket-qua-gan-day', sel: '#md-pane-ket-qua-gan-day', name: 'Tab Phong độ', id: 'MD-04', status: 'ok', what: 'Mỗi đội 5 trận KT gần nhất ở mọi giải, mới nhất đứng đầu; “x/5 thắng”.', rules: ['Không tính chính trận đang xem; thiếu tỷ số thì bỏ.', 'Ít hơn 5 trận: hiện đúng số có, không sinh trận giả.', 'Desktop: tên đội dẫn đến trang đội, phần còn lại của hàng dẫn đến chi tiết trận.'], code: ['server.js:2339 buildTeamRecent'] },
        { key: 'lineups', tab: 'doi-hinh-ra-san', sel: '#md-pane-doi-hinh-ra-san', name: 'Tab Đội hình', id: 'MD-09', status: 'sim', what: 'Sơ đồ sân hai đội + danh sách đá chính, dự bị.', rules: ['Hiện 5 cầu thủ đầu mỗi đội, Xem thêm mở đủ.'], mobile: 'Nút chuyển đội nhà / đội khách.', risks: ['R-04', 'R-20'], code: ['match-detail.js:1070 renderLineupsTab'] },
        { key: 'standings', tab: 'bang-xep-hang', sel: '#md-pane-bang-xep-hang', name: 'Tab Bảng xếp hạng', id: 'MD-09', status: 'ok', what: 'Bảng đầy đủ, tô hai đội trong trận, vùng màu.', rules: ['Giải chia bảng: bảng có đội lên đầu, các bảng khác dưới “Các bảng khác”.'], code: ['match-detail.js:955 renderStandingsTab'] },
        { key: 'related', tab: 'tran-lien-quan', sel: '#md-pane-tran-lien-quan', name: 'Tab Trận liên quan', id: 'MD-09', status: 'ok', what: '3 trận sắp tới gần nhất của mỗi đội, trừ trận đang xem.', rules: ['Cả hai đội không có trận: ẩn tab.', 'Trong Thống kê (live/KT) chỉ hiện 1 trận mỗi đội.'], code: ['match-detail.js:887 renderRelatedTab'] },
        { key: 'timeline', tab: 'dien-bien', sel: '#md-pane-dien-bien', name: 'Tab Diễn biến', id: 'MD-11', status: 'sim', what: 'Bàn thắng, thẻ, thay người trên trục phút; mốc Hết hiệp 1, Kết thúc.', rules: ['Mới → cũ; hiện 3 tình huống, nút Chi tiết mở phần còn lại.'], risks: ['R-04'], code: ['match-detail.js:1535 mdTimelineTidy'] },
        { key: 'stats', tab: 'thong-ke', sel: '#md-pane-thong-ke', name: 'Tab Thống kê', id: 'MD-09', status: 'sim', what: 'Gộp 5 khối: Thống kê · Trận tiếp theo của hai đội · BXH · Đội hình · Phong độ.', rules: ['Mở URL Phong độ, Đội hình, Trận liên quan khi live/KT sẽ vào tab này.'], risks: ['R-04'], code: ['match-detail.js:2179 mdStatsLayout'] },
        { key: 'commentary', tab: 'tuong-thuat', sel: '#md-pane-tuong-thuat', name: 'Tab Tường thuật', id: 'MD-09', status: 'bug', what: 'Bài tường thuật trực tiếp; chip Mới nhất / Cũ nhất; dòng “Đang cập nhật trực tiếp · phút x’”.', risks: ['R-17'], code: ['match-detail.js:2262 mdRenderCmRecap'] },
        { key: 'recap', tab: 'tong-thuat', sel: '#md-pane-tong-thuat', name: 'Tab Tổng thuật', id: 'MD-09', status: 'bug', what: 'Bài tổng thuật trận: tiêu đề, sapo, ảnh, đoạn văn.', risks: ['R-16'], code: ['js/match-recap-article.js'] },
        { key: 'ads', sel: '.vne-sidebar-left, #sis_right', name: 'Cột quảng cáo', id: 'MD-07', status: 'ok', what: 'Hai ô quảng cáo 300×600 hai bên trên desktop.', mobile: 'Không có.' }
      ]
    }
  ]
};
