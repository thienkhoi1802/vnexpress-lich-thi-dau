# HANDOFF — đọc file này TRƯỚC

> Cập nhật 08/12/2026 (footer mới đã deploy production 08/12). Đọc `AGENTS.md`, [hướng dẫn Specs](docs/SPECS-HUONG-DAN.md) và [báo cáo kiểm kê](docs/SPECS-KIEM-KE.md). Làm tiếp Specs: dán prompt ở `PROMPT_TIEP_TUC.md` mục “Prompt tiếp tục Specs”. Tra lịch sử bằng Git hoặc `grep` trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Preview 26/11/2026:** deployment `dpl_7g6PSNpEzogD6TAyyaSQpf3RnozG` đã Ready và yêu cầu quyền Vercel.
- **Production 08/12/2026:** deployment `dpl_5P5E5ogMX84K3Hkp2ByyT3nAzrKd`, Ready, alias [vnexpress-lich-thi-dau.vercel.app](https://vnexpress-lich-thi-dau.vercel.app). Có footer mới (`footer.js` v7, `vds-adaptations.css` v345). Lịch, Kết quả, Giải, Đội, Trận trả 200; Mobile Preview, Design System, Channel Logos trả 404. Đã xem footer trên production: trang Đội 1440 px, trang Lịch 375 px.
- **Production 26/11/2026 (bản trước):** [vnexpress-lich-thi-dau.vercel.app](https://vnexpress-lich-thi-dau.vercel.app), deployment `dpl_AsGaoBhY9tjok3j6kXJVh7LWWU3w`, Ready. Cả 7 mẫu trang trả 200 và nạp Specs v196. Tệp dữ liệu Specs khớp nguồn phát hành, ảnh Live mobile trả 200. Mobile Preview, Dev Preview, Design System và Channel Logos trả 404.
- **Lịch/Kết quả:** Bật LIVE xóa bộ lọc đội/giải, kể cả nhóm yêu thích. Chọn đội hoặc áp dụng Ngày/Tuần/Vòng sẽ tắt LIVE. Lịch trong popup dùng dữ liệu không giới hạn theo trạng thái LIVE. Đội vừa chọn từ kết quả tìm kiếm lên đầu mục Đội bóng trên desktop và hiện cạnh sao Đội yêu thích trên mobile, giữ trong tab đến khi chọn kết quả đội khác hoặc tải lại. Lịch chưa lọc ẩn Hôm qua từ 12:00 giờ Việt Nam và ẩn nút Xem thêm kết quả. Dải ngày Kết quả có ngày mới ở phải và ghim Hôm nay khi có ô này. Lịch/Kết quả dùng app.js v362 và home.css v368.
- **Tab Live:** Mã local thêm khối “Các trận sắp diễn ra” cho hôm nay khi có dữ liệu phù hợp. Bản bàn giao trước mô tả thêm tối đa ba trận ngày mai và nút Xem thêm. Cần đối chiếu lại production trước khi coi đó là hành vi đã xác minh của bản hiện tại.
- **Chi tiết Giải/Đội:** Nút theo dõi hiển thị “Đang theo dõi” ở trạng thái đã theo dõi. Trang Đội vô hiệu hóa tuần không có trận trong bộ lọc Lịch/Kết quả. Riêng tab Lịch, tiêu đề vòng dùng Arial và bỏ đồng hồ. Nút vòng cao bằng nút Bộ lọc. Link tên đội trong hàng trận mở trang đội, theo quyết định hoàn tác ngày 23/11. Lịch/Kết quả trang Đội có mũi tên và lớp mờ ở mép còn ngày. Thẻ trận trang Giải/Đội dùng tên đội Regular và giờ đá 18 px trong thẻ lịch. Thẻ Timeline giải rộng 180 px trên desktop. Hàng trận Giải/Đội dùng dấu tam giác cho đội dẫn hoặc thắng, kể cả thắng luân lưu. Giải CSS v157/JS v102. Đội CSS v186/JS v102. Khối Kết quả Tổng quan đội có mũi tên chạm vạch xám và cụm KT/giờ đá cùng mép như mẫu mobile. Local bỏ số 0 đầu trong tiêu đề ngày Lịch/Kết quả và giới hạn Tổng quan ở 30 tin, gồm 1 tin lớn và tối đa 29 tin còn lại. Đã phát hành cùng commit a2d7c01, chưa kiểm lại hai hành vi này trên production.
- **Chi tiết Trận:** Desktop có padding 8 px trên vùng chứa nút Nhắc lịch, nút cao 28 px, padding trong trên/dưới 4 px và icon/chữ căn giữa. Các ô thắng/hòa/bại ở khối Phong độ và bảng xếp hạng trong tab Tin tức dùng 20 × 20 px, khoảng cách 2 px. Các ô Kết quả gần đây trong BXH căn phải. Trận CSS v206/JS v160. Khung chờ hiển thị cả desktop và mobile, API trả 404 cho ID không tìm thấy, dữ liệu mẫu chỉ dùng ở chế độ demo. API chi tiết dùng chung nguồn Google Sheet kênh phát sóng với Lịch thi đấu. Đã kiểm production trận 1651122 trả trạng thái chưa diễn ra và hiện logo FPT Play, VTV3. Cache Sheet 60 giây.
- **Yêu thích:** Cột Đội bóng thu gọn hiển thị tối đa năm hàng. Có hiệu ứng sao khi theo dõi và lời nhắc danh sách trống cho tài khoản demo. R-25 về luân lưu dải Giải/Đội, R-27 về trạng thái trống và R-19 về phong độ BXH Đội đã deploy.
- **Trận nổi bật (CH-05):** Trận LIVE lên đầu khối. Trong nhóm LIVE, trận bắt đầu muộn hơn đứng trước. Các trận còn lại xếp theo giờ từ sớm đến muộn. Đã cập nhật cả mã hiển thị, Specs và ca QC trên production.
- **Specs:** 187 vùng theo Quy tắc RULE. Mục nhiều ý dùng gạch đầu dòng với nhãn đậm. API, thuật ngữ, nguồn dữ liệu, ảnh ví dụ và Taskflow mở trong bảng bên cạnh. Specs Mobile tự chuyển sang Hộp Bộ lọc khi mở và quay về vùng trước khi đóng. Taskflow Hàng đội bóng có ba nhánh. Dữ liệu v196, JS v88, CSS v52. Tài liệu HTML đã đồng bộ.
- **HTML tĩnh cho frontend (03/12/2026):** `html-frontend/` chứa 23 trạng thái × Laptop/Mobile, không JS/API; đọc `html-frontend/HANDOFF.md`. Xuất lại bằng `scripts/export-static-html.sh`. Đã commit.
- **Footer (08/12/2026, đã commit trên nhánh `fix/sol-run-bo-qua-briefs`, đã deploy production 08/12):**
  - **Source:** Lịch/Kết quả, Giải, Đội, Trận gắn `data-football-footer`; `js/footer.js` v7, khối cuối `vds-adaptations.css` v345; theo `Footer/Footer Desktop.svg`, `Footer Mobile.svg`; link đối chiếu vnexpress.net ngày 08/12. Icon Marathon/Ngôi sao ở `public/img/footer-app-*.png`, lấy từ SVG.
  - **Đã kiểm:** `node --check`, `git diff --check`. UI local (Chromium): trang Lịch ở 375, 440, 768, 900, 1100, 1440 px; Giải/Đội/Trận ở 1440 px. Icon 3 mục chính sách mobile mới kiểm trên trang Lịch 440 px.
  - **Ngoại lệ so với VDS và SVG:** xem `AGENTS.md` mục “Ràng buộc triển khai đã chốt”.
- **Local:** `http://localhost:3001/`. Khi kiểm kênh phát sóng, khởi động server với `BROADCAST_SHEET_ID` trỏ tới cùng Sheet production.

## 2. Việc đang chờ / câu hỏi mở

- **Footer:** Chưa thử Safari/điện thoại thật, chưa cập nhật Specs. HTML tĩnh `html-frontend/` vẫn là footer cũ. Trang Lịch ở 768 px tràn ngang 12 px (vẫn tràn khi ẩn footer, chưa tìm nguyên nhân). `specs-kit/landing/` chưa gắn footer; người dùng chưa trả lời có cần hay không. Khác vnexpress.net: nút app mở thẳng kho ứng dụng, số điện thoại là link gọi.
- **R-26 chưa sửa:** BXH Ngoại hạng Anh hạng 5 ở trang Giải là Europa League, trang Trận là Champions League. LG-03 hiện ghi hạng 1–4 Champions League và hạng 5 Europa League cho 2026/2027. Lượt sửa bị ngắt sau khi đối chiếu, chưa có patch. Tiếp tục từ `LG_STANDINGS_ZONES` ở `league-detail.js` và `standingsTables` ở `server.js`. Cần thống nhất nguồn theo giải/mùa cho màu và chú giải, giữ nguyên quy tắc giải chia bảng.
- **Lỗi đã ghi nhận:** R-16/R-17 Tường thuật/Tổng thuật có bài mẫu, R-18 tin trang đội lẫn môn khác, R-23 tiêu đề Giải/Đội lệch mùa. Còn việc logo giải trên nền tối, sticky quảng cáo Tổng quan giải, độ phủ dữ liệu và ảnh đội hình.
- **Chênh lệch Specs và code:** Điểm chờ áp dụng ưu tiên LIVE ở nhóm Đội yêu thích và Lịch trang Đội được ghi ở mục Sắp xếp. Quy tắc chọn tin theo từng giải đang cập nhật.
- **Specs và kiểm UI:** Kiểm trực quan production cho các tương tác vừa phát hành, gồm nhãn theo dõi và luồng Ngày/Tuần/Vòng khi LIVE đang bật. Đăng lại artifact Claude khi được giao. Kiểm hiệu ứng sao, vệt sáng, icon lịch, canh quảng cáo và đường kẻ thanh ngày trên bản chạy. Còn chờ dữ liệu thật cho trận hoãn/hủy, Live, luân lưu và giải chia bảng trên Đội/Trận. Chưa thử Safari hay điện thoại thật. Giữ dữ liệu người dùng khi kiểm, đặc biệt `vne_fav_teams`.
- **Dữ liệu và tích hợp:** Giải hạng nhất (637) và AFC Champions League Two (18) trả code 200 nhưng rỗng khi kiểm 18/11/2026. Production đọc Google Sheet cho Lịch thi đấu và Chi tiết trận. Auth MyVnE và đồng bộ yêu thích liên thiết bị chưa có backend. Thứ tự giải do Editor quản lý (RL-01) chưa tích hợp. Đề xuất xáo 14 đội HOT rồi nối tối đa 15 đội nổi bật vẫn cần đối chiếu trước khi triển khai.
- Ngoài commit bàn giao: tệp Graphify, `skills/`, `Footer/` (SVG mẫu, chỉ có trên máy này). Còn dở từ trước phiên 08/12, chưa rà: `specs-kit/`, `scripts/build-specs-kit.mjs`, `.gitignore`.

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
