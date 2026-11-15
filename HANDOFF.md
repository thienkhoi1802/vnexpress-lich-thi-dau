# HANDOFF — đọc file này TRƯỚC

> Cập nhật: 15/11/2026. Đọc tiếp `AGENTS.md`. Tra lịch sử bằng Git hoặc tìm đúng đoạn trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`. Bản ứng dụng và Graphify đã commit ở `cc47837`, chưa push.
- **Production:** `dpl_139E8koTsPrq5LJhQhuqQBdAvdtp` tại https://vnexpress-lich-thi-dau.vercel.app/, trạng thái READY. Deploy từ snapshot Git `cc47837`. Trang chủ, Lịch thi đấu, Kết quả, Live và trang V-League trả HTTP 200. Preview nội bộ, script preview, design-system và channel-logos trả 404. HTML production nạp home.css v213, app.js v245 và home-rail.js v87.
- **Trang chủ:** tab Live chỉ hiện khi ngày đang xem có trận trực tiếp. Trong tab Live, tiêu đề kèm ngày thay thanh chọn ngày. Danh sách Live ưu tiên Đội yêu thích, Trận nổi bật rồi các trận khác. Toast lọc tồn tại 5 giây trên mobile và desktop. Desktop có nền đặc che khe giữa header và thanh lịch khi cuộn.
- **Mobile Lịch thi đấu:** ngôi sao bật bộ lọc đội đã lưu, hiện tối đa 3 logo. Nút … hiện từ 3 đội và mở danh sách còn lại cùng lối vào quản lý. Hàng giải hiện tối đa 5 giải, ưu tiên giải đã lưu, phần còn lại nằm trong popup Giải đấu khác. Sheet Bộ lọc hiện đủ Đội phổ biến. Khách lưu trên thiết bị, đăng nhập demo giữ luồng đang thao tác. Sắp xếp có lên/xuống, đưa lên đầu và hoàn tác khi bỏ theo dõi.
- **Kiểm localhost:** Chrome 375×812 và 430×932 đã thử khách thêm và tải lại, tìm MU/Barcelona/C1/VLeague, một đội/cả nhóm, 10 đội, đưa mục cuối lên đầu, hoàn tác đúng vị trí và đăng nhập/đăng xuất demo. Desktop 1440×900 kiểm mở quản lý và yêu cầu đăng nhập, Mobile Live/Kết quả kiểm mở luồng cũ.
- **Mobile chi tiết giải:** thanh tab Arial, hai vạch phân cách ở đầu trang dùng cùng token, tên giải dài tối đa hai dòng. Có biểu tượng thay thế khi ảnh logo đội tải lỗi.
- **Mobile chi tiết đội:** nút yêu thích cùng hàng tên đội (56 px), thanh tab Arial 14 px. Box Lịch thi đấu ở tab Tin tức nằm dưới tin thứ ba, cách 16 px. Tab Lịch thi đấu dùng padding 8 px dưới tiêu đề ngày và khoảng cách 16 px giữa cụm ngày. Tab Đội hình có bộ lọc vị trí và hàng thống kê cầu thủ mở rộng.
- **Kiểm Mobile chi tiết đội:** agent-browser ở 430×932 đã đo đúng vị trí và khoảng cách box tin trên Man Utd/Napoli, đã thử liên kết Xem thêm của Napoli và kiểm nút yêu thích cùng hàng tên đội Anh trước lượt tăng chiều cao.
- **Chi tiết giải:** cả Lịch thi đấu và Kết quả dùng chung thứ tự mỗi ngày Đội yêu thích → Trận nổi bật → trận còn lại. Nút sao luôn hiện; chưa có đội yêu thích trong giải thì mở tab Đội trong popup lọc, có đội yêu thích thì bật/tắt lọc. Box ghi bàn dùng mẫu chung; ô Bàn thiếu hoặc lỗi hiện “Đang cập nhật”. Tin Bundesliga lấy từ chuyên mục VnExpress, 20 bài mỗi trang.
- **Chi tiết trận và đội:** đồng bộ trạng thái KT ở Phong độ, chỉnh chữ box thống kê và mũi tên nút Xem thêm; chỉnh căn phải phong độ trong BXH, ngày/giờ và typography sidebar trang đội. Tổng thuật, tường thuật và bình luận có dữ liệu demo từ trước.
- **Desktop v2:** mặc định cột trái 200px khi container `ltd-col` ≥700px. Mobile/hẹp dùng bộ lọc cũ. Cờ `html[data-filter-layout]`, `?filter=classic|v2`; tag cũ `ban-filter-hien-tai` (=369f631).
- **Đã kiểm:** cú pháp các JS sửa, `git diff --check`; kiểm logic thứ tự nhóm, bộ lọc sao, ô số bàn lỗi và nút mở/thu gọn. Đã kiểm HTML render của các nhóm ở Champions League và Ngoại hạng Anh trên localhost với đội yêu thích mô phỏng. Graphify đã cập nhật.

## 2. Việc đang chờ / câu hỏi mở

- Đã kiểm trên localhost các luồng chính của bộ lọc đội/giải, ngưỡng logo, toast, khoảng cách nhóm ngày và cách hiện tab Live. Chưa kiểm giao diện production, đăng nhập/tài khoản thật hoặc chạy hồi quy đầy đủ desktop/mobile.
- Bottom sheet cho nút … chọn đội mới ở mức đề xuất UX. Bản hiện tại dùng droplist.
- Kiểm tiếp giao diện localhost ở 430×932: khoảng cách 8/16 px trong lịch Liverpool, thanh đầu trang đội sau lượt tăng chiều cao và tiêu đề dài/hai đường phân cách trên trang Copa del Rey.
- Mobile yêu thích chờ nghiệm thu trên thiết bị thật, gồm bàn phím, thao tác chạm và cuộn sheet.
- Chờ file/URL logo Champions League mới và bước tái hiện sticky quảng cáo ở Tổng quan giải. Logo PL/Ligue 1 dùng logo gốc với vòng trắng.
- Chờ xác nhận màu vùng BXH các giải chia bảng. Chưa nghiệm thu `mdStatsLayout()` / `SHOWCASE_UCL_STANDINGS` và các luồng tổng thuật, tường thuật, bình luận demo.
- Đề xuất chưa duyệt: phân nhóm đội phổ biến ở server, chip gợi ý trong popup và xử lý chênh ID Inter Miami. Preview từng ghi nhận lỗi ảnh CDN và 404 một số icon VDS.

## 3. Ràng buộc và cách làm nhanh

- Chỉ sửa đúng yêu cầu. “pt” trong các yêu cầu UI phiên này đã được hiểu là **px**. Người dùng yêu cầu tăng tốc: dùng selector gửi sẵn, patch nhỏ, gộp thao tác độc lập, không đọc lại cả dự án, báo ngắn. Không mở rộng thành dọn CSS.
- Không push/deploy/đổi branch khi chưa yêu cầu. “Bàn giao” = cập nhật file này + commit mốc tiếng Việt, không tự push.
- Không dark mode; `article.html` ngoài phạm vi. Không sửa khối VDS trong AGENTS.
- Dùng token VDS 0.5.0 tại `public/vds-0.5.0/`, component bằng thẻ VDS, markup lặp bằng template; không innerHTML/inline handler/style. CSS trang sửa ở `css/pages/`; `vds-adaptations.css` chỉ append cuối nếu thật cần.
- “Chỉ mobile” = giữ desktop, breakpoint chi tiết ≤768px, hàng trận trang chủ ≤640px. Popup sheet mobile luôn có title + X.
- `public/mobile-preview.html`, `public/dev-preview-btn.js` là công cụ nội bộ đã ignore; không đưa Git/Vercel. Không ghi/xoá localStorage `vne_fav_teams` khi test.
- File >30 KB: grep trước, chỉ đọc đoạn ~80–150 dòng; không in toàn file. Không đọc README/archive nếu không cần.
- Ngoại lệ đã chốt: giờ bỏ số 0 đầu (9:30); Arial ở vùng được chỉ định; Font Awesome hàng filter/icon TV. Không lan ngoại lệ ngoài yêu cầu.

## 4. Bản đồ code và nghiệp vụ

| Trang | HTML | JS | CSS |
|---|---|---|---|
| Lịch/Kết quả | index.html | js/app.js, js/home-rail.js | css/pages/home.css, home-rail.css |
| Giải | league-detail.html | js/league-detail.js | css/pages/league-detail.css |
| Trận | match-detail.html | js/match-detail.js, match-live-blog.js, match-recap-article.js | css/pages/match-detail.css |
| Đội / Cầu thủ | team-detail.html / player-detail.html | JS cùng tên | CSS pages cùng tên |
| Header/Footer | các trang | js/header.js, footer.js | css/header.css |

- Backend Express `server.js`, `player-service.js`; API fixtures, match-detail, league-detail, team-detail, player-detail, standings, topscorers, news, teams, config. Trên Vercel không chạy preload/setInterval.
- Chung: core/actions.js (data-action), core/dom.js (window.vnH), core/channels.js (logo kênh), vds-icons.js, vds/vds-helper.js. Thứ tự CSS: fonts → tokens → components → style → adaptations → CSS trang/header.
- GMT+7. Kết thúc thật FT/AET/PEN → KT; live có BT/INT, không suy kết thúc từ giờ bắt đầu.
- Lịch ngày mặc định về Hôm nay khi vào/F5; kết quả mới → cũ. Lọc giải/đội bỏ ngày trống; riêng đội không có lịch tới hiện trạng thái rỗng nói trên. Timeline scrollspy, bấm ngày cuộn tại chỗ. Trận sắp đá và live/kết thúc có tập tab khác nhau.
- Tài liệu cấu trúc: `docs/chuan-cau-truc-html.md` mục 3. Khi cần chạy: npm start, kiểm cổng trước. Không dùng npm test placeholder. Báo riêng source / cú pháp-logic / UI / deploy.
- Deploy chỉ khi giao: kiểm .vercelignore, deploy project `vnexpress-lich-thi-dau`, xác nhận `/` 200 và trang nội bộ preview/design-system/channel-logos 404, ghi deployment id.
