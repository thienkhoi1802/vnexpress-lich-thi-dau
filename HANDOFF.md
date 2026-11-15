# HANDOFF — đọc file này TRƯỚC

> Cập nhật: 15/11/2026. Đọc tiếp `AGENTS.md`. Tra lịch sử bằng Git hoặc tìm đúng đoạn trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`. Mốc bàn giao này gồm source, AGENTS và Graphify. Chưa push.
- **Production:** `dpl_139E8koTsPrq5LJhQhuqQBdAvdtp` tại https://vnexpress-lich-thi-dau.vercel.app/, trạng thái READY. Deploy từ snapshot Git `cc47837`. Trang chủ, Lịch thi đấu, Kết quả, Live và trang V-League trả HTTP 200. Preview nội bộ, script preview, design-system và channel-logos trả 404. HTML production nạp home.css v213, app.js v245 và home-rail.js v87.
- **Local:** `/lich-thi-dau` nạp home.css v229, home-rail.css v106, app.js v253, home-rail.js v104, auth.js v10. JS chi tiết đội v48, chi tiết giải v68. Khi người dùng yêu cầu session mới, khởi động server cổng 3000 nếu cần và mở `http://localhost:3000/` theo AGENTS.
- **Trang chủ:** tab Live dựa trên số trận trực tiếp toàn trang, độc lập ngày đang xem và bộ lọc. Lọc một đội trong Lịch thi đấu tự chọn ngày có trận sắp tới gần nhất. Timeline kèm giờ trận đầu tiên trong ngày. Cột trạng thái và giờ bóng lăn dùng cỡ 12 px, hai dòng của trận đã kết thúc cùng màu xám. Cột trái có mũi tên ở Đội bóng, đường kẻ trên Xem thêm và padding 4 px.
- **Yêu thích:** khách đăng nhập ngay từ lần đầu thêm đội ở trang chủ, popup quản lý, trang đội và bộ lọc trang giải. Hủy đăng nhập thì chưa lưu, đăng nhập xong tự thêm đội đã chọn. Đội yêu thích không giới hạn số mục. Giải yêu thích vẫn có giới hạn 10, khách có thể thêm trực tiếp và được mời đồng bộ khi thêm vào danh sách từ 3 giải trở lên, tối đa một lần mỗi phiên tab. Auth v10 vẫn là demo, lưu tài khoản và danh sách trên trình duyệt.
- **Popup quản lý:** bỏ dòng Đã đăng nhập, nút Quay lại bộ lọc và nút đăng nhập bên phải tiêu đề tab Đội. Khi danh sách đội trống, giữ ngôi sao và nền nhẹ, chỉ có câu “Đăng nhập để không bỏ lỡ lịch thi đấu và kết quả đội bóng yêu thích.” với liên kết Đăng nhập. Tab Giải giữ nút Đăng nhập. CTA desktop Xem lịch các đội yêu thích hiện đủ nhãn. Mobile dùng Đóng màu xám, căn lại lề hàng giải và logo. Sheet chọn đội nhanh ở trạng thái trống ẩn riêng hàng tiêu đề.
- **Toast:** thêm màu xanh, bỏ theo dõi màu đỏ. Toast yêu thích nằm giữa phía trên màn hình, có X. Hoàn tác 14 px nằm ngay trái X, đường phân cách có khoảng cách 8 px mỗi bên. Toast lọc có X nhỏ, căn giữa theo chiều dọc.
- **Kiểm localhost bản này:** Đã kiểm logic hiện tab Live. Agent Browser desktop đã thử lọc Man City từ Hôm qua chuyển tới 21/11 lúc 19:30, thêm/bỏ và hoàn tác đội/giải, đóng toast, đo bố cục toast và thử yêu cầu đăng nhập khi thêm Liverpool. Đã thử hủy và đăng nhập demo thành công từ popup quản lý. Kiểm cú pháp JS và `git diff --check`, Graphify đã cập nhật. Các thay đổi mobile gần cuối mới kiểm source và cú pháp.
- **Mobile chi tiết giải:** thanh tab Arial, tên giải dài tối đa hai dòng. Có biểu tượng thay thế khi ảnh logo đội tải lỗi. Hai vạch đầu trang Copa del Rey qua đối chiếu vẫn dùng token màu khác nhau.
- **Mobile chi tiết đội:** nút yêu thích cùng hàng tên đội (56 px), thanh tab Arial 14 px. Box Lịch thi đấu ở tab Tin tức nằm dưới tin thứ ba, cách 16 px. Tab Lịch thi đấu dùng padding 8 px dưới tiêu đề ngày và khoảng cách 16 px giữa cụm ngày. Tab Đội hình có bộ lọc vị trí và hàng thống kê cầu thủ mở rộng.
- **Kiểm Mobile chi tiết đội:** agent-browser ở 430×932 đã đo đúng vị trí và khoảng cách box tin trên Man Utd/Napoli, đã thử liên kết Xem thêm của Napoli và kiểm nút yêu thích cùng hàng tên đội Anh trước lượt tăng chiều cao.
- **Chi tiết giải:** cả Lịch thi đấu và Kết quả dùng chung thứ tự mỗi ngày Đội yêu thích → Trận nổi bật → trận còn lại. Nút sao luôn hiện; chưa có đội yêu thích trong giải thì mở tab Đội trong popup lọc, có đội yêu thích thì bật/tắt lọc. Box ghi bàn dùng mẫu chung; ô Bàn thiếu hoặc lỗi hiện “Đang cập nhật”. Tin Bundesliga lấy từ chuyên mục VnExpress, 20 bài mỗi trang.
- **Chi tiết trận và đội:** đồng bộ trạng thái KT ở Phong độ, chỉnh chữ box thống kê và mũi tên nút Xem thêm; chỉnh căn phải phong độ trong BXH, ngày/giờ và typography sidebar trang đội. Tổng thuật, tường thuật và bình luận có dữ liệu demo từ trước.
- **Desktop v2:** mặc định cột trái 200px khi container `ltd-col` ≥700px. Mobile/hẹp dùng bộ lọc cũ. Cờ `html[data-filter-layout]`, `?filter=classic|v2`; tag cũ `ban-filter-hien-tai` (=369f631).

## 2. Việc đang chờ / câu hỏi mở

- Bản bàn giao này chưa deploy. Chưa chạy hồi quy đầy đủ trên mobile, nhất là toast, popup quản lý, đăng nhập khi thêm đội và các trang chi tiết. Chưa thử lọc danh sách trên 100 đội. Chưa có đăng nhập hoặc đồng bộ liên thiết bị thật.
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
- “Chỉ mobile” = giữ desktop, breakpoint chi tiết ≤768px, hàng trận trang chủ ≤640px. Popup sheet mobile có title + X, riêng sheet chọn nhanh đội yêu thích trống ẩn hàng này theo yêu cầu.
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
