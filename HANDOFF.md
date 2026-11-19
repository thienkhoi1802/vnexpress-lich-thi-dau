# HANDOFF — đọc file này TRƯỚC

> Cập nhật 19/11/2026 (bàn giao Specs và các chỉnh sửa giao diện). Đọc `AGENTS.md`, [hướng dẫn Specs](docs/SPECS-HUONG-DAN.md) và [báo cáo kiểm kê](docs/SPECS-KIEM-KE.md). Làm tiếp Specs: dán prompt ở `PROMPT_TIEP_TUC.md` mục “Prompt tiếp tục Specs”. Tra lịch sử bằng Git hoặc `grep` trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Production 11:58, 19/11/2026:** `https://vnexpress-lich-thi-dau.vercel.app` trỏ tới `dpl_ApUg3bouTmY28Fpq41S57XzrYfaf` (Ready), trước đó là `dpl_JCzHYyduuE2233XkTJiRSo1Ef3mH`. Deploy từ source local trên mốc `875682c` và các chỉnh sửa sau commit. Đã kiểm HTTP 200 và phiên bản tài nguyên của Lịch, Kết quả, Giải, Đội, Tổng thuật và Specs Preview. Mobile preview nội bộ, nút dev preview, Design System, logo kênh và tài liệu Specs trả 404.
- **Local** `http://localhost:3001/`. Lịch/Kết quả nạp app.js v328, home-rail.js v152, home-rail.css v139 và home.css v308. Header CSS v20. Chi tiết giải CSS v145/JS v97, đội CSS v170/JS v92, trận CSS v198/JS v155. Auth JS v21/CSS v16 trên cả bốn trang.
- **Lịch/Kết quả:** Lịch chỉ liệt kê vòng có trận tuần hiện tại hoặc sắp tới. Kết quả xếp vòng theo ngày thi đấu cuối từ gần đến xa. Bộ lọc có skeleton lúc tải lần đầu, giữ dữ liệu khi tải lại cùng bộ lọc, lỗi có Thử lại. Khi lọc giải, header giải nằm trên hai nhóm ưu tiên. Desktop canh mép trên quảng cáo với cụm tab dưới header. Icon Tùy chọn xem nảy khi hover, hai thanh Trận nổi bật/Đội yêu thích quét sáng mỗi 3 giây.
- **Yêu thích:** Cột Đội bóng khi thu gọn giữ tối đa 5 hàng, ưu tiên đội đã theo dõi rồi điền bằng đội gợi ý. Có hiệu ứng bung sao khi chọn đội, thêm/bỏ theo dõi tại các nút đã chỉnh ở cột Đội bóng, Giải đấu và hộp quản lý đội. Lời nhắc danh sách trống ở hộp quản lý bung tia sau khi tải danh sách. Hai nút quản lý và sao thêm đội dùng tooltip mặc định trình duyệt. Trang chi tiết Đội và Giải có sao xoay lặp ở trạng thái chưa theo dõi. Cột Đội bóng có vạch phân cách đội đã theo dõi với đội gợi ý. Toast lọc desktop nằm giữa header. Hiệu ứng tôn trọng giảm chuyển động.
- **R-25 đã deploy:** Dải trận Giải/Đội giữ tỷ số trận và chỉ hiện luân lưu khi có đủ cặp số, kể cả 0. Đã kiểm 10 ca dữ liệu mỗi dải. **R-27 đã deploy:** Tài khoản demo đã đăng nhập và có danh sách trống thấy lời nhắc chọn đội hoặc giải. Khách có bước đăng nhập trước khi theo dõi.
- **Chi tiết Giải/Đội/Trận:** Giải ẩn thanh ngày và bộ lọc khi chưa lọc và chỉ có một ngày. Đội hết lịch sắp tới dẫn sang Kết quả, BXH chia bảng lặp tiêu đề cột. R-19 đã deploy, BXH Đội giữ dữ liệu nguồn và hiện “–” khi thiếu phong độ. Trận thêm đường kẻ xám trên thanh ngày chung mọi tab. Nút Nhắc lịch mở Google Calendar hoặc tải .ics. BXH tab Tin tức trang Trận hiện top 5 và thêm hai đội của trận nếu cần.
- **Specs local:** 185 vùng (38 Lịch, 51 Giải, 56 Đội, 40 Trận), dữ liệu v114, JS v51, CSS v31. Có 17 ca QC ở 9 vùng, ghi chú Mobile trong mục Hiển thị, sơ đồ phân nhánh xếp dọc ở khung hẹp. Preview Desktop/Mobile giữ vùng khi đổi chế độ. Cập nhật mục 17 bằng `node scripts/specs-doc-sync.mjs`. Báo cáo tại [SPECS-KIEM-KE.md](docs/SPECS-KIEM-KE.md).
- **Kiểm mốc bàn giao:** JS đã sửa qua `node --check`, `git diff --check` đạt. Sinh lại 185 vùng cho kết quả trùng tài liệu. Lịch, Kết quả, Giải, Đội, Tổng thuật và Specs Preview đều trả HTTP 200 trên local.
- **Kiểm đã thực hiện:** Chromium local đã thử tài khoản demo, trạng thái trống Quản lý yêu thích và hiệu ứng bung tia từ menu tài khoản. Panel Chọn giải kiểm ở 1440×1000 và 375×812. Lượt rà trước kiểm 181 vùng theo danh sách ở 375×812. Các hiệu ứng CSS mới, canh quảng cáo và đường kẻ thanh ngày đã kiểm mã nguồn hoặc asset local. Còn chờ kiểm trực quan theo mục 2.

## 2. Việc đang chờ / câu hỏi mở

- **R-26 chưa sửa:** BXH Ngoại hạng Anh hạng 5 ở trang Giải là Europa League, trang Trận là Champions League. LG-03 hiện ghi hạng 1–4 Champions League và hạng 5 Europa League cho 2026/2027. Lượt sửa bị ngắt sau khi đối chiếu, chưa có patch. Tiếp tục từ `LG_STANDINGS_ZONES` ở `league-detail.js` và `standingsTables` ở `server.js`. Cần thống nhất nguồn theo giải/mùa cho màu và chú giải, giữ nguyên quy tắc giải chia bảng.
- **Lỗi đã ghi nhận:** R-16/R-17 Tường thuật/Tổng thuật có bài mẫu, R-18 tin trang đội lẫn môn khác, R-21 tiêu đề ngày Lịch/Kết quả đội có số 0 đầu, R-23 tiêu đề Giải/Đội lệch mùa. Còn việc logo giải trên nền tối, sticky quảng cáo Tổng quan giải, độ phủ dữ liệu và ảnh đội hình.
- **Specs và kiểm UI:** Đăng lại artifact Claude khi được giao. Kiểm hiệu ứng sao, vệt sáng, icon lịch, canh quảng cáo và đường kẻ thanh ngày trên bản chạy. Còn chờ dữ liệu thật cho kênh phát sóng, trận hoãn/hủy, Live, luân lưu và giải chia bảng trên Đội/Trận. Chưa thử Safari hay điện thoại thật. Giữ dữ liệu người dùng khi kiểm, đặc biệt `vne_fav_teams`.
- **Dữ liệu và tích hợp:** Giải hạng nhất (637) và AFC Champions League Two (18) trả code 200 nhưng rỗng khi kiểm 18/11/2026. Chưa rõ production dùng Google Sheet hay xlsx cho kênh. Auth MyVnE và đồng bộ yêu thích liên thiết bị chưa có backend. Thứ tự giải do Editor quản lý (RL-01) chưa tích hợp. Đề xuất xáo 14 đội HOT rồi nối tối đa 15 đội nổi bật vẫn cần đối chiếu trước khi triển khai.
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
