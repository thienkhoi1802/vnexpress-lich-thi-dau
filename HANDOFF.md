# HANDOFF — đọc file này TRƯỚC

> Cập nhật 18/11/2026 (bàn giao lượt Specs). Đọc `AGENTS.md`, [hướng dẫn Specs](docs/SPECS-HUONG-DAN.md) và [báo cáo kiểm kê](docs/SPECS-KIEM-KE.md). Làm tiếp Specs: dán prompt ở `PROMPT_TIEP_TUC.md` mục “Prompt tiếp tục Specs”. Tra lịch sử bằng Git hoặc `grep` trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Production 18/11/2026:** `https://vnexpress-lich-thi-dau.vercel.app` trỏ tới `dpl_CYBUumo66nXd9uA2PmhnPWMQG5QA` (Ready), từ commit local `402e9a0`. Domain trỏ tới `dpl_A8fainFcbiqoezP6J6wg8vhDRuUW` ngay trước lần publish này.
- **Mốc Git trước hotfix:** commit ứng dụng `dbd9a59` và bàn giao `fc3ea49` đã push lên `origin/fix/sol-run-bo-qua-briefs`. Deployment trước hotfix là `dpl_CduEYqM57CWX18AeopjJ2jugkChT`.
- **Local:** `http://localhost:3001/`. Lịch/Kết quả nạp `app.js` v319, `home.css` v289 và `home-rail.css` v131. Chi tiết trận nạp JS v144/CSS v183. Hai nút Google Calendar và lịch trên máy có trên mobile web. API Lịch/Kết quả hỗ trợ gzip, hai tab tải trước dữ liệu và tái sử dụng dải ngày mặc định.
- **Lịch/Kết quả:** skeleton của dải ngày và nhãn tab xuất hiện khi timeline chưa có dữ liệu. Nội dung cũ vẫn hiện khi tải lại cùng bộ lọc. Lỗi dừng skeleton và cho thử lại. Khi lọc một giải, header giải nằm trên các nhóm Đội yêu thích và Trận nổi bật. Kiểu nhóm lồng chỉ dùng ở chế độ lọc chi tiết giải.
- **Yêu thích:** nút mũi tên kèm số đội mở sheet có toàn bộ đội và nút thêm. Bộ lọc ưu tiên mục đã yêu thích. Lọc đội ngoài yêu thích trên mobile cuộn dải chip về đầu. Popup yêu cầu đăng nhập đổi câu chữ theo đội hoặc giải và giữ thao tác đang chờ qua luồng đăng nhập demo.
- **Chi tiết giải/đội:** dùng chung stylesheet lịch và skeleton. Timeline Lịch thi đấu ẩn nếu lịch mặc định chỉ có đúng một trận. Tiêu đề hôm nay hiện đủ ngày tháng năm. Header sticky mobile che mép 1px khi preview thu phóng.
- **Chi tiết đội:** Tổng quan chuyển từ Lịch thi đấu sang ba kết quả gần nhất khi hết lịch sắp tới hoặc đã có trận kết thúc hôm nay. Tên đội trong các box là liên kết. Đội hình có box tổng quan chung, tab vị trí dạng gạch chân và các cột thống kê thẳng hàng. BXH nhiều nhóm lặp tiêu đề cột và đặt chú thích dưới bảng đầu cũng như cuối danh sách.
- **Lịch chi tiết đội:** nếu chưa có lịch sắp tới, ẩn bộ lọc và hiện nút “Xem kết quả đã diễn ra” dẫn đến tab Kết quả của đội. Nạp JS v86 và CSS v159.
- **Chi tiết trận:** vùng bấm tên đội trong Phong độ trên desktop tách khỏi vùng bấm chi tiết trận. Popup Nhắc lịch ưu tiên Google Calendar và có tùy chọn tải lịch .ics. Cột Điểm đứng sau Bại trong BXH mobile.
- **Tường thuật và Tổng thuật:** `.vercelignore` giữ riêng 12 JPG ở `public/img/recap/`. Production trả 200 cho cả 12 ảnh. Khung có nút phát mẫu dùng ảnh poster. Ảnh lỗi được gỡ cùng khung để tránh chừa khoảng trống.
- **BXH mobile:** cột hạng 24px trên chi tiết giải, đội và trận. Các cột cố định đã kiểm khi cuộn ngang.
- **Specs trên site (local, chưa deploy):** 144 vùng (Lịch 24, Giải 40, Đội 48, Trận 32), mỗi vùng là danh sách Tổng quan · Hiển thị · Rule theo mẫu Header CH-10, Xem thêm khi có nội dung bổ sung. Khối dùng chung viết một lần trong `SH` (`public/js/dev-specs-data.js`) và có nhãn Dùng chung; 23 mục luồng/quy tắc nhiều bước trong `FLOWS`; guide nguồn API 28 giải gắn vào 6 vùng. Bảng “Trang này” nhóm vùng theo tab. Bốn trang nạp CSS v15, data JS v47, JS v18. Production và artifact Claude vẫn là bản Specs cũ.
- **Tài liệu Specs:** `docs/specs-lich-thi-dau.html` mục 17 “Đặc tả theo vùng soi” sinh từ dữ liệu bằng `node scripts/specs-doc-sync.mjs` (không sửa tay). `docs/SPECS-KIEM-KE.md` có bảng phần tử chung/riêng và kết quả lượt 1–3; `docs/SPECS-ELEMENTS.tsv` là kiểm kê 2.440 phần tử HTML.
- **Kiểm tra local lượt Specs:** cú pháp JS, `git diff --check` đạt. Đo mọi selector theo tab ở 1.440 px và 375 px trên Lịch, Ngoại hạng Anh, Barcelona, Barca – Villarreal (chưa đá), Atletico – Barca (đã kết thúc, live qua nút demo); vùng không thấy đều đúng mô tả. 36 link thử: 35 trả 200, slug giải sai trả 404 đúng mô tả. Chưa mở Specs mới trên Safari/Firefox.
- **Kiểm production sau publish:** trang chủ, Lịch, Kết quả, giải, đội, trận, API cấu hình và Kết quả trả 200. Tài nguyên Specs khớp byte với commit. Đã mở Rule CH-10 trong Chromium. Trang preview, design-system, channel-logos và tài liệu kiểm kê trả 404.

## 2. Việc đang chờ / câu hỏi mở

- **Specs – còn chờ:** deploy và đăng lại artifact khi được giao; minh hoạ trạng thái bằng thành phần VDS (đề xuất, chưa làm); kiểm kênh phát sóng với dữ liệu thật, trận hoãn/hủy và Live thật, luồng đã có đội yêu thích (không ghi `vne_fav_teams` khi kiểm), giải chia bảng ở trang Đội và trang Trận.
- **Lỗi ứng dụng xác nhận khi rà Specs (chưa sửa code):** R-16/R-17 bài mẫu ở Tường thuật/Tổng thuật; R-18 tin trang đội lẫn môn khác; R-19 BXH đội dùng bảng mẫu C1 và điền forme “WWDWW”; R-21 ngày có số 0 ở tiêu đề ngày tab Lịch/Kết quả đội; R-23 mùa 2025/2026 ở tiêu đề tab Lịch giải và trang đội; số pen mặc định 4–2 ở dải trận giải/đội; vùng màu Ngoại hạng Anh trang Trận (1–5 C1) lệch trang Giải (1–4); hộp Quản lý yêu thích vẫn mời “Đăng nhập” khi đã đăng nhập mà chưa có đội.
- **Nguồn API:** Giải hạng nhất (637) và AFC Champions League Two (18) trả `code 200` nhưng rỗng (kiểm 18/11/2026). Chưa rõ production dùng Google Sheet (`BROADCAST_SHEET_ID`) hay file xlsx cho kênh.
- Auth MyVnE và đồng bộ yêu thích liên thiết bị chưa có backend. Bản hiện tại lưu demo trong trình duyệt.
- Chưa thử lưu lịch trên điện thoại thật hoặc kiểm Safari/Firefox.
- UX cột trái còn đề xuất sao viền cạnh đội gợi ý và nút thêm khi chưa theo dõi đội nào. `HOT_TEAMS` có 14 đội, chờ xác nhận đội thứ 15.
- Các việc mở từ trước: logo giải ở nền tối, sticky quảng cáo Tổng quan giải, độ phủ dữ liệu và ảnh đội hình. Đối chiếu Specs trước khi đổi hành vi.
- Graphify đã cập nhật (AST) và có phần Specs mới. `graphify-out/` và thư mục `skills/` chưa theo dõi nằm ngoài mốc phát hành; chạy `graphify update .` sau khi sửa code.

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
