# HANDOFF — đọc file này TRƯỚC

> Cập nhật 17/11/2026. **Specs: đọc `docs/SPECS-HUONG-DAN.md`.** Đọc tiếp `AGENTS.md`. Tra lịch sử bằng Git hoặc tìm đúng đoạn trong `docs/handoff-archive.md`.

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`, bàn giao bằng commit local, chưa push. Các file Graphify sinh cục bộ và thư mục `skills/` chưa theo dõi nằm ngoài mốc.
- **Production:** `https://vnexpress-lich-thi-dau.vercel.app`, deployment `dpl_2zfDXeMgQyE6THfh2tmrmonMHkew` (Ready, 17/11). `/`, `/lich-thi-dau` 200; mobile-preview, design-system, channel-logos 404. Nạp `app.js` v296. Chưa kiểm tương tác mobile thật trên production.
- **Specs (2 lớp):** (1) tài liệu `docs/specs-lich-thi-dau.html` (nguồn gốc; artifact https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ là bản đăng); (2) công cụ DEV hover trên trang: `public/js/dev-specs.js`, `dev-specs-data.js`, `css/dev-specs.css`, bật bằng `?specs=1`. Hai lớp phải khớp mã. Chi tiết, cách sửa và đăng lại: `docs/SPECS-HUONG-DAN.md`.
- **Vừa sửa (17/11):** mobile, chip giải đang lọc đứng nguyên chỗ (không nhảy lên đầu dãy); bấm ngày timeline khi hàng lọc đã ẩn không còn để hở ~61px dưới thanh dính (`scheduleScrollOffset`). "Xem thêm kết quả" mở Kết quả từ Hôm qua. Trạng thái trận: Nghỉ giữa hiệp/Nghỉ trước hiệp phụ/Đá luân lưu/Tạm ngưng thống nhất ở Lịch, Giải, Đội, Trận.
- **Local:** `http://localhost:3001/lich-thi-dau`. Lịch nạp `app.js` v291, `home-rail.js` v127, `home.css` v269 và `home-rail.css` v115.
- **Lịch:** mỗi nhóm hiện 7 trận đầu và mọi trận đang diễn ra. Xem thêm xuất hiện khi còn trận ẩn. Mobile bấm Tất cả đưa lịch về Hôm nay. Nền đặc cạnh nút Chọn lịch che phần chữ từ dải ngày.
- **Cột trái desktop:** bấm lọc giải hoặc đội không đẩy mục lên đầu. Khách thấy 5 đội ngẫu nhiên trong danh sách nổi bật, giữ ổn định trong lần tải trang. Xem thêm mở hộp thoại Đội bóng để tìm đội. Khi đăng nhập, cột hiện 3 đội đầu theo thứ tự đã lưu. Xem thêm N đội và Thu gọn dùng vùng cuộn của cột. Hai nút quản lý hiện dùng bánh răng 20px, vùng bấm 40px.
- **Hộp thoại:** tiêu đề Đội bóng, chip Đề xuất, lời nhắc đăng nhập 15px với chiều cao dòng 21px. Mobile thêm khoảng đệm giữa chip và nội dung. Khách phải đăng nhập khi thêm đội. Auth hiện là demo và lưu trên trình duyệt.
- **Chi tiết:** FA Cup có tab Top cầu thủ ghi bàn và ẩn khối BXH trống. Trang đội đã loại bỏ luồng hồ sơ cầu thủ. Đường dẫn trận liên quan dùng dữ liệu trận tương ứng. Trang giải có bộ chọn giải riêng cho desktop và mobile.
- **Kiểm tra:** `node --check` trên các JS thay đổi và `git diff --check` đạt. Chưa chạy hồi quy tương tác trên desktop hoặc mobile cho bản mới.

## 2. Việc đang chờ / câu hỏi mở

- UX cột trái: cân nhắc hiện sao viền cạnh đội gợi ý để người dùng biết có thể theo dõi. Đề xuất nút “+ Theo dõi đội” khi danh sách trống, bánh răng dành cho quản lý khi đã có đội. Chưa triển khai.
- Danh sách `HOT_TEAMS` trong `server.js` hiện có 14 đội. Thiếu xác nhận đội thứ 15 trước khi bổ sung.
- Kiểm tương tác danh sách yêu thích với hơn 3 đội, luồng đăng nhập, cuộn timeline sau khi lọc trên mobile và ngưỡng hiện 7 trận. Chưa có auth hoặc đồng bộ liên thiết bị thật.
- Các việc trước đó còn mở: logo Champions League, sticky quảng cáo ở Tổng quan giải, màu BXH giải chia bảng, dữ liệu ảnh cầu thủ và độ phủ dữ liệu đội hình thật.

- Lỗi đã ghi trong Specs, chưa sửa: R-16..R-24 (tin liên quan trang trận, mùa giải lệch, chip yêu thích “…” rỗng, số 0 đầu ngày trang đội…). Công cụ Specs trên giao diện mới thử ở Lịch desktop trên production; chưa thử Giải/Đội/Trận, mobile, Safari/Firefox.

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
