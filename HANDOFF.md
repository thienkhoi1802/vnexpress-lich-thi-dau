# HANDOFF — đọc file này TRƯỚC

> Cập nhật 23/11/2026 (bàn giao bản local và đối chiếu production). Đọc `AGENTS.md`, [hướng dẫn Specs](docs/SPECS-HUONG-DAN.md) và [báo cáo kiểm kê](docs/SPECS-KIEM-KE.md). Làm tiếp Specs: dán prompt ở `PROMPT_TIEP_TUC.md` mục “Prompt tiếp tục Specs”. Tra lịch sử bằng Git hoặc `grep` trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Production 23/11/2026:** [vnexpress-lich-thi-dau.vercel.app](https://vnexpress-lich-thi-dau.vercel.app), deployment `dpl_5t1PAsuHN6qF4prJ273FKZ2ZuAXw`, Ready. Trang chủ, Lịch thi đấu, Kết quả, Live và các trang mẫu Giải/Đội/Trận trả HTTP 200. Mobile preview, Design System và Channel Logos trả 404. Đã xác minh các trang production nạp đúng phiên bản JS/CSS và CSS bộ lọc chung trả 200.
- **Lịch/Kết quả:** Bật LIVE xóa bộ lọc đội/giải, kể cả nhóm yêu thích. Chọn đội hoặc áp dụng Ngày/Tuần/Vòng sẽ tắt LIVE. Lịch trong popup dùng dữ liệu không giới hạn theo trạng thái LIVE. Đội vừa chọn từ kết quả tìm kiếm lên đầu mục Đội bóng trên desktop và hiện cạnh sao Đội yêu thích trên mobile, giữ trong tab đến khi chọn kết quả đội khác hoặc tải lại. Trang Lịch/Kết quả dùng app.js v357, home-rail.js v154, home.css v364 và schedule-filter.css v4.
- **Tab Live:** Dưới các trận đang đá có lịch hôm nay và tối đa ba trận sớm nhất ngày mai. Nút Xem thêm mở Lịch thi đấu tại ngày mai.
- **Chi tiết Giải/Đội:** Nút theo dõi hiển thị “Đang theo dõi” ở trạng thái đã theo dõi. Trang Đội vô hiệu hóa tuần không có trận trong bộ lọc Lịch/Kết quả. Riêng tab Lịch, tiêu đề vòng dùng Arial và bỏ đồng hồ. Nút vòng cao bằng nút Bộ lọc. Link tên đội trong hàng trận mở trang đội, theo quyết định hoàn tác ngày 23/11. Giải CSS v156/JS v99. Đội CSS v180, JS v98 trên local. Local bỏ số 0 đầu trong tiêu đề ngày Lịch/Kết quả và giới hạn Tổng quan ở 30 tin, gồm 1 tin lớn và tối đa 29 tin còn lại. Hai sửa này chưa deploy.
- **Chi tiết Trận:** Desktop có padding 8 px trên vùng chứa nút Nhắc lịch, nút cao 28 px, padding trong trên/dưới 4 px và icon/chữ căn giữa. Các ô thắng/hòa/bại ở khối Phong độ và bảng xếp hạng trong tab Tin tức dùng 20 × 20 px, khoảng cách 2 px. Trận CSS v205/JS v160. Khung chờ hiển thị cả desktop và mobile, API trả 404 cho ID không tìm thấy, dữ liệu mẫu chỉ dùng ở chế độ demo. API chi tiết dùng chung nguồn Google Sheet kênh phát sóng với Lịch thi đấu. Đã kiểm production trận 1651122 trả trạng thái chưa diễn ra và hiện logo FPT Play, VTV3. Cache Sheet 60 giây.
- **Yêu thích:** Cột Đội bóng thu gọn hiển thị tối đa năm hàng. Có hiệu ứng sao khi theo dõi và lời nhắc danh sách trống cho tài khoản demo. R-25 về luân lưu dải Giải/Đội, R-27 về trạng thái trống và R-19 về phong độ BXH Đội đã deploy.
- **Specs local:** 186 vùng (40 Lịch, 51 Giải, 55 Đội, 40 Trận), dữ liệu v146, JS v57, CSS v35. Có vùng riêng cho tìm đội/giải và nút LIVE. Trang Đội tách Timeline, Danh sách trận và khối cột phải thành mục Đọc trước riêng, bấm nút Bộ lọc khi soi sẽ mở popup và chuyển sang đặc tả của hộp. Trang Giải có link tới từng khối BXH/Top ghi bàn, ghi rõ nguồn và số lượng tin hiện tại. Sơ đồ Nhắc lịch có hai nhánh và kết quả riêng. Sinh tài liệu bằng `node scripts/specs-doc-sync.mjs`. Các cập nhật Specs này chưa deploy.
- **Local:** `http://localhost:3001/`. Khi kiểm kênh phát sóng, khởi động server với `BROADCAST_SHEET_ID` trỏ tới cùng Sheet production.
- **Đã kiểm cú pháp/logic:** `node --check` trên JS đã sửa, `git diff --check` và `git diff --cached --check`. Kiểm logic nhãn theo dõi, bật LIVE khi đang lọc đội/giải và áp dụng Ngày/Tuần/Vòng khi LIVE bật.
- **Đã kiểm UI local:** Tìm đội trên desktop/mobile với khách và tài khoản demo. Chọn Bayern Munich khi LIVE đang bật. Kiểm tuần trống và chiều cao nút vòng trên lịch Tottenham. Đo nút Nhắc lịch và ô phong độ trên Brentford – Everton. Đã mở các vùng Specs mới, popup Bộ lọc đội và sơ đồ Nhắc lịch trên Chromium local. Osasuna có 1 tin lớn và 29 tin bên dưới. Định dạng tiêu đề ngày mới đã kiểm ba ca logic. Kiểm production bằng HTTP, asset và logo kênh trận 1651122 trên trình duyệt.

## 2. Việc đang chờ / câu hỏi mở

- **R-26 chưa sửa:** BXH Ngoại hạng Anh hạng 5 ở trang Giải là Europa League, trang Trận là Champions League. LG-03 hiện ghi hạng 1–4 Champions League và hạng 5 Europa League cho 2026/2027. Lượt sửa bị ngắt sau khi đối chiếu, chưa có patch. Tiếp tục từ `LG_STANDINGS_ZONES` ở `league-detail.js` và `standingsTables` ở `server.js`. Cần thống nhất nguồn theo giải/mùa cho màu và chú giải, giữ nguyên quy tắc giải chia bảng.
- **Lỗi đã ghi nhận:** R-16/R-17 Tường thuật/Tổng thuật có bài mẫu, R-18 tin trang đội lẫn môn khác, R-23 tiêu đề Giải/Đội lệch mùa. Còn việc logo giải trên nền tối, sticky quảng cáo Tổng quan giải, độ phủ dữ liệu và ảnh đội hình.
- **Chênh lệch Specs và code:** Quy tắc ưu tiên trận LIVE lên đầu từng khối, trận bắt đầu gần hiện tại nhất lên trước, đã có trong Specs Lịch/Kết quả và Lịch trang Đội. Logic sắp xếp chưa đồng bộ đầy đủ, tiếp tục khi được giao. Quy tắc chọn tin theo từng giải đang cập nhật.
- **Specs và kiểm UI:** Kiểm trực quan production cho các tương tác vừa phát hành, gồm nhãn theo dõi và luồng Ngày/Tuần/Vòng khi LIVE đang bật. Đăng lại artifact Claude khi được giao. Kiểm hiệu ứng sao, vệt sáng, icon lịch, canh quảng cáo và đường kẻ thanh ngày trên bản chạy. Còn chờ dữ liệu thật cho trận hoãn/hủy, Live, luân lưu và giải chia bảng trên Đội/Trận. Chưa thử Safari hay điện thoại thật. Giữ dữ liệu người dùng khi kiểm, đặc biệt `vne_fav_teams`.
- **Dữ liệu và tích hợp:** Giải hạng nhất (637) và AFC Champions League Two (18) trả code 200 nhưng rỗng khi kiểm 18/11/2026. Production đọc Google Sheet cho Lịch thi đấu và Chi tiết trận. Auth MyVnE và đồng bộ yêu thích liên thiết bị chưa có backend. Thứ tự giải do Editor quản lý (RL-01) chưa tích hợp. Đề xuất xáo 14 đội HOT rồi nối tối đa 15 đội nổi bật vẫn cần đối chiếu trước khi triển khai.
- Các tệp sinh bởi Graphify và thư mục `skills/` ngoài commit bàn giao.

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
| Đội | team-detail.html | js/team-detail.js | css/pages/team-detail.css |
| Header/Footer | các trang | js/header.js, footer.js | css/header.css |

- Backend Express `server.js`; API fixtures, match-detail, league-detail, team-detail, standings, topscorers, news, teams, config. Trên Vercel không chạy preload/setInterval.
- Chung: core/actions.js (data-action), core/dom.js (window.vnH), core/channels.js (logo kênh), vds-icons.js, vds/vds-helper.js. Thứ tự CSS: fonts → tokens → components → style → adaptations → CSS trang/header.
- GMT+7. Kết thúc thật FT/AET/PEN → KT; live có BT/INT, không suy kết thúc từ giờ bắt đầu.
- Lịch ngày mặc định về Hôm nay khi vào/F5; kết quả mới → cũ. Lọc giải/đội bỏ ngày trống; riêng đội không có lịch tới hiện trạng thái rỗng nói trên. Timeline scrollspy, bấm ngày cuộn tại chỗ. Trận sắp đá và live/kết thúc có tập tab khác nhau.
- Tài liệu cấu trúc: `docs/chuan-cau-truc-html.md` mục 3. Khi cần chạy: npm start, kiểm cổng trước. Không dùng npm test placeholder. Báo riêng source / cú pháp-logic / UI / deploy.
- Deploy chỉ khi giao: kiểm .vercelignore, deploy project `vnexpress-lich-thi-dau`, xác nhận `/` 200 và trang nội bộ preview/design-system/channel-logos 404, ghi deployment id.
