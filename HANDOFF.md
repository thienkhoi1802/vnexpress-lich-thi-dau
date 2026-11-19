# HANDOFF — đọc file này TRƯỚC

> Cập nhật 19/11/2026 (bàn giao Specs và các chỉnh sửa giao diện). Đọc `AGENTS.md`, [hướng dẫn Specs](docs/SPECS-HUONG-DAN.md) và [báo cáo kiểm kê](docs/SPECS-KIEM-KE.md). Làm tiếp Specs: dán prompt ở `PROMPT_TIEP_TUC.md` mục “Prompt tiếp tục Specs”. Tra lịch sử bằng Git hoặc `grep` trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Production 19/11/2026:** `https://vnexpress-lich-thi-dau.vercel.app` trỏ tới `dpl_AJuBiMKqUhRcehcH2niFbB9z1rU9` (Ready), từ commit `cea523f`. Deployment trước là `dpl_8xb6ZRvPLNkvf9Z2aSfRpR1LEwx6`.
- **Mốc Git trước hotfix:** Các mốc production trước nằm trong Git và nhật ký bàn giao.
- **Local:** `http://localhost:3001/`. Lịch/Kết quả nạp app.js v326, home-rail.js v137 và home.css v294. Header bóng đá dùng CSS v19. Chi tiết giải dùng CSS v142/JS v95, đội dùng CSS v163/JS v91, trận dùng CSS v193/JS v154. API Lịch/Kết quả hỗ trợ gzip và tải trước dữ liệu tab còn lại.
- **Tuỳ chọn xem:** Lịch chỉ liệt kê vòng có trận tuần hiện tại (thứ Hai đến Chủ nhật) hoặc trận sắp tới. Kết quả sắp vòng theo ngày thi đấu cuối từ gần đến xa. Desktop đổi nhãn và ô tìm giải sang Arial, tab hiện tại có nền và viền nhấn. Mobile ô chọn giải cao 44px, tên giải và ô tìm 16px. Quản lý yêu thích quay lại Bộ lọc gốc nếu chưa có đội yêu thích.
- **Giao diện chung:** header bóng đá bỏ vạch giữa icon, avatar 20px và chữ 12px. Hộp tìm kiếm mobile dùng đầu sheet sáng và khoảng cách gọn. Lịch ở chi tiết giải có fade bên cạnh nút sao.
- **BXH và hàng trận:** BXH tóm tắt trang đội có T/H/B sau Trận. BXH chi tiết trận dùng Tr/T/H/B và ô chữ phong độ như trang giải/đội. Box BXH tab Tin tức trang trận hiện top 5 và thêm hai đội của trận nếu chưa có, tô nền cả hai. Giờ/ngày ở Trận liên quan và Trận sắp tới căn phải trên mobile. Hàng Phong độ mobile đồng bộ kiểu KT. Trận 0–0 bỏ dòng “Không có bàn thắng”. Nút Nhắc lịch dùng nhãn “Thêm vào Google Calendar” và “Thêm vào lịch”; nút thứ hai tải .ics.
- **Lịch/Kết quả:** Skeleton dải ngày khi tải lần đầu; giữ dữ liệu khi tải lại cùng bộ lọc; lỗi cho thử lại. Khi lọc giải, header giải nằm trên hai nhóm ưu tiên.
- **Yêu thích:** Bộ lọc ưu tiên đội đã theo dõi. Đăng nhập demo giữ thao tác đang chờ.
- **Chi tiết giải/đội:** Dùng chung stylesheet lịch và skeleton. Ở trang Giải, thanh ngày và bộ lọc ẩn ở cả Lịch và Kết quả nếu chưa lọc và chỉ có một ngày.
- **Chi tiết đội:** Tổng quan hiện ba kết quả gần nhất khi hết lịch tới hoặc hôm nay đã có trận kết thúc. BXH chia bảng lặp tiêu đề cột.
- **Lịch chi tiết đội:** nếu chưa có lịch sắp tới, ẩn bộ lọc và hiện nút “Xem kết quả đã diễn ra” dẫn đến tab Kết quả của đội.
- **Chi tiết trận:** Vùng bấm tên đội và chi tiết trận tách riêng trong Phong độ desktop. Điểm đứng sau Bại ở BXH mobile.
- **Tường thuật và Tổng thuật:** Production trả 200 cho 12 ảnh poster recap; ảnh lỗi được gỡ cùng khung.
- **BXH mobile:** cột hạng 24px trên chi tiết giải, đội và trận. Các cột cố định đã kiểm khi cuộn ngang.
- **Specs:** 185 vùng (38 Lịch, 51 Giải, 56 Đội, 40 Trận), dữ liệu v108, JS v49, CSS v30. Nhóm Đọc trước có thứ tự, điều hướng và chi tiết mở tại chỗ. Có mẫu Live trên localhost, ảnh và link nguồn phát sóng, luồng Nhắc lịch và các mẫu đọc nhanh theo trang. Tài liệu đã đồng bộ. Bản Claude chưa đăng lại.
- **Tài liệu Specs:** Sau khi sửa dữ liệu, chạy `node scripts/specs-doc-sync.mjs` để cập nhật mục 17 của `docs/specs-lich-thi-dau.html`. Kết quả kiểm kê trong `docs/SPECS-KIEM-KE.md`.
- **Kiểm Specs 19/11:** Chromium 375×812 mở được 181 vùng theo danh sách, hiện đúng vùng và khung không tràn ngang. Kiểm riêng liên kết mở chi tiết, luồng đổi cụm và khung Mobile ở 1440×1000. Chưa thử Safari hay điện thoại thật.
- **Kiểm production 19/11:** Lịch, Kết quả, Giải, Đội, Trận, API cấu hình, ảnh demo và JS Specs v108 trả 200. API Live mô phỏng trả 0 trận. Preview, trang Design System, trang logo kênh và tài liệu Specs nội bộ trả 404.

- **Kiểm mốc bàn giao:** cú pháp JS và diff đạt. Localhost trả 200 cho Lịch thi đấu, Kết quả và các trang chi tiết giải, đội, trận. Một số luồng lọc vòng, Quay lại khi chưa có yêu thích và chọn top 5 đã kiểm logic với dữ liệu mẫu. Các lần rà giao diện ghi ở dòng Kiểm Specs và lịch sử phiên.

- **R-19 đã sửa và đã deploy:** BXH Đội giữ dữ liệu nguồn, hiện “–” khi thiếu phong độ; đã kiểm nguồn rỗng, thiếu đội và giải chia nhóm.

## 2. Việc đang chờ / câu hỏi mở

- **Specs – còn chờ:** đăng lại artifact Claude khi được giao; kiểm kênh phát sóng với dữ liệu thật, trận hoãn/hủy, Live và luân lưu thật, luồng đã có đội yêu thích (không ghi `vne_fav_teams` khi kiểm), giải chia bảng ở trang Đội và trang Trận.
- **Lỗi ứng dụng xác nhận khi rà Specs (chưa sửa code):** R-16/R-17 bài mẫu ở Tường thuật/Tổng thuật; R-18 tin trang đội lẫn môn khác; R-21 ngày có số 0 ở tiêu đề ngày tab Lịch/Kết quả đội; R-23 mùa 2025/2026 ở tiêu đề tab Lịch giải và trang đội; số pen mặc định 4–2 ở dải trận giải/đội; vùng màu Ngoại hạng Anh trang Trận (1–5 C1) lệch trang Giải (1–4); hộp Quản lý yêu thích vẫn mời “Đăng nhập” khi đã đăng nhập mà chưa có đội.
- **Nguồn API:** Giải hạng nhất (637) và AFC Champions League Two (18) trả `code 200` nhưng rỗng (kiểm 18/11/2026). Chưa rõ production dùng Google Sheet (`BROADCAST_SHEET_ID`) hay file xlsx cho kênh.
- Auth MyVnE và đồng bộ yêu thích liên thiết bị chưa có backend. Bản hiện tại lưu demo trong trình duyệt.
- **Kiểm tiếp nếu cần:** giao diện vừa chỉnh trên trình duyệt, nhất là zoom khi mở ô tìm giải trên iPhone, độ rộng cột T/H/B ở BXH tóm tắt và hai đường thêm lịch. Chưa thử lưu lịch trên điện thoại thật hoặc kiểm Safari/Firefox.
- Đề xuất trong hộp Quản lý yêu thích xáo 14 đội HOT rồi nối tối đa 15 đội nổi bật. Thứ tự giải do Editor quản lý đã có yêu cầu trong RL-01, chưa có tích hợp.
- Các việc mở từ trước: logo giải ở nền tối, sticky quảng cáo Tổng quan giải, độ phủ dữ liệu và ảnh đội hình. Đối chiếu Specs trước khi đổi hành vi.
- Graphify đã cập nhật (AST) và có phần Specs mới. Các thay đổi sinh ra trong `graphify-out/` và thư mục `skills/` chưa theo dõi nằm ngoài commit bàn giao; chạy `graphify update .` sau khi sửa code.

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
