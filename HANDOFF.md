# HANDOFF: HTML tĩnh cho frontend

Cập nhật 03/12/2026. Thư mục này chứa bản HTML và CSS thuần để đội frontend cắt giao diện trang Lịch thi đấu bóng đá. Bản xuất không chứa JS và không gọi API.

## 0. HTML thuần (`thuan/`, khuyên dùng từ 09/12/2026)

- Mục lục: `thuan/index.html`. 17 trang, mỗi trang 1 file `.html` (43–63 KB), không còn bản chụp trạng thái (`#demo-states`, `demo.js`).
- Chạy bằng chính HTML, CSS, JS của app trong `thuan/assets/` (css, js, img, vds, vds-0.5.0). Popup, tab, bộ lọc, slide, tìm kiếm đều là code thật. Mở trực tiếp bằng `file://` hoặc bất kỳ host tĩnh nào.
- PC và mobile do CSS `@media` sẵn có của app (mốc 768px, hàng trận 640px). Thu nhỏ trình duyệt hoặc F12 dưới 768px để xem mobile.
- `assets/data/<trang>.js`: dữ liệu API chụp lúc xuất (0,4–11 MB/trang, file riêng, không nằm trong HTML). `assets/data/vds-assets.js`: SVG icon VDS đã dùng. `assets/vn-standalone.js`: trả dữ liệu trên thay cho server, giữ ngày giờ lúc chụp, đổi link nội bộ sang file `.html`.
- JS trong `assets/js/` là bản sao `public/js/` đã đổi tự động: `location.pathname/search` → `__vnLoc`, `history.pushState/replaceState` → `__vnHistory`, đường dẫn ảnh tuyệt đối → `__vnRoot +`. FE đọc logic ở `public/js/`, không sửa trực tiếp bản trong `thuan/`.
- Thẻ `<template id="tpl-…">` còn lại là mẫu dựng giao diện của app (chuẩn dự án), không phải bản chụp.
- Giới hạn: thao tác gọi API chưa được chụp sẽ nhận dữ liệu gần nhất cùng API; link sang đội, trận, bài viết ngoài 17 trang thì đứng yên (ghi ở console).
- Xuất lại (cần `PORT=3001 npm start`): `node scripts/export-standalone.mjs [tên-trang…]`. Danh sách trang và thao tác để chụp API lấy từ `PAGES` trong `scripts/export-demo-page.mjs`. Cả 17 trang khoảng 1,5 giờ.

## 1. Nội dung

- `trang/`: **bản chính để cắt: 1 trang = 1 file, bấm được.** 17 trang: Lịch, Kết quả, Live, Giải (Tổng quan, Lịch, Kết quả, BXH, BXH cúp chia bảng), Đội (Tổng quan, Lịch, Kết quả, BXH, Đội hình), Chi tiết trận (Sắp diễn ra, Đang diễn ra, Đã kết thúc, Hoãn). Mỗi trang là một file `trang/<trang>.html` dùng cho cả Laptop và Mobile (dưới 768px tự đổi sang bản mobile), CSS đã lọc ở `trang/css/<trang>.css`. Chi tiết ở mục 1a.
- `index.html`: danh mục mọi trang và trạng thái, có link tới bản Laptop và Mobile.
- `desktop/*.html`: bản chụp ở khung 1440 × 900.
- `mobile/*.html`: bản chụp ở khung 375 × 812.
- `mobile-view/*.html`: trang xem nhúng file mobile vào khung 375 × 812 để CSS mobile bật khi mở trên laptop. Chỉ để xem, không cần cắt.
- `assets/`: CSS của dự án (`css/`) và bộ VDS 0.5.0 (`vds-0.5.0/`: font, token, CSS component, logo). Chỉ chép những file các trang dùng.

Phạm vi: 54 trạng thái, mỗi trạng thái có bản Laptop và Mobile.

- Lịch/Kết quả: Lịch, Kết quả, Live, bật LIVE, lọc theo giải và đội.
- Bộ lọc: Tuỳ chọn xem tab Ngày/Tuần/Vòng, sau khi chọn Tuần và Vòng, popup Bộ lọc kèm kết quả tìm kiếm, quản lý đội yêu thích, Tài khoản, Thông báo; popup Bộ lọc tab Lịch và Kết quả ở trang Giải, trang Đội.
- Trang Giải (Ngoại hạng Anh, thêm BXH Champions League) và trang Đội (AC Milan) với đủ tab.
- Chi tiết trận Newcastle – Man Utd ở 4 trạng thái Sắp diễn ra, Đang diễn ra, Đã kết thúc, Hoãn. Mỗi trạng thái có đủ tab của tập tương ứng, kèm popup Thêm vào lịch. Dữ liệu trạng thái lấy từ chế độ demo (`?demo-state=`), không phải trận đang diễn ra thật.

Không gồm công cụ Specs, Mobile Preview, Dev Preview và nút chuyển demo.

## 1a. Trang bấm được (`trang/`)

Đội cắt cần mở một trang và bấm thử ngay tại chỗ, thay vì tìm file trạng thái riêng. Mỗi file trong `trang/` gồm:

- HTML của trạng thái mặc định, khổ Laptop. Mọi popup, sheet và danh sách của trang đã có sẵn DOM ở đúng chỗ, đang ẩn. **Đây là phần để cắt.**
- `<div id="demo-states" hidden>` cuối trang: mỗi trạng thái là một `<template data-demo-state>`, ghi vị trí trong body cần đổi thuộc tính hoặc thay nội dung. Không cần cắt.
- `<template data-demo-base="mobile">` trong `#demo-states`: những chỗ HTML của bản mobile khác bản Laptop. Mỗi mục ghi vị trí (`data-demo-where`) và nội dung thay thế. Ở khổ ≤768px, `demo.js` tự áp các khác biệt này. Trạng thái riêng của mobile có `data-demo-view="mobile"`.
- `assets/demo.js`: khi bấm nút, dựng lại body từ bản gốc rồi áp trạng thái. Đóng bằng nút X, Esc hoặc bấm ra ngoài. Không gọi API. Không cần cắt.

**Một file cho 2 khổ:** mở file, thu cửa sổ hoặc chọn thiết bị trong F12 dưới 768px thì ra bản mobile; kéo lại trên 768px thì về Laptop. Popup đang mở được giữ nếu khổ mới cũng có, nếu không thì đóng về trang gốc. Mốc của dự án là 768px (layout); hàng trận có thêm mốc 640px. Các trang Giải và Đội gần như không khác nhau giữa hai khổ (chủ yếu là biến chiều cao đo bằng JS, vị trí nút Theo dõi). Lịch, Kết quả và Live khác ở cột trái, thanh tab giải và khung quản lý yêu thích, vì JS của app dựng HTML khác nhau trên mobile.

Thao tác bấm được (danh sách từng trang ở `index.html`):

- Lịch, Kết quả, Live: Tuỳ chọn xem (Ngày, Tuần, Vòng, chọn giải, chọn tuần hoặc vòng), mũi tên và chọn ngày, LIVE, Bộ lọc kèm ô tìm, tìm ở cột trái, chọn giải ở cột trái, Quản lý đội và giải yêu thích (Xem thêm đội).
- Giải: chuyển tab, Chọn giải kèm ô tìm, Theo dõi (mời đăng nhập), trượt trận nổi bật; tab Lịch và Kết quả có Bộ lọc (Ngày, Tuần, Vòng, Đội, chọn một ngày), chọn đội trong giải, chọn ngày ở dải ngày.
- Đội: chuyển tab, Đội yêu thích (mời đăng nhập); Lịch và Kết quả có Bộ lọc (Ngày, Tuần, Vòng, chọn một ngày), cuộn và chọn ngày; Đội hình có lọc vị trí và mở thống kê cầu thủ.
- Chi tiết trận (dữ liệu demo Newcastle – Man Utd, mỗi trạng thái trận là một file `tran-*.html`): chuyển tab; Nhắc lịch (Sắp diễn ra); Chia sẻ (Laptop; trên mobile app gọi chia sẻ của hệ điều hành nên không có popup); Xem thêm/Thu gọn cầu thủ (Đội hình, Thống kê); Tường thuật: Mới nhất/Cũ nhất; Diễn biến: Chi tiết. Đang diễn ra mở sẵn tab Diễn biến, các trạng thái khác mở tab Tin tức. Chưa có: thanh ý kiến khi cuộn và popup bình luận.
- Mọi trang: tìm kiếm trên header, Tài khoản, Thông báo. Đóng popup bằng nút X, nút Đóng, Esc hoặc bấm ra ngoài.

**CSS:** mỗi trang nạp VDS (font, token, component) và đúng một file `trang/css/<trang>.css`. File này gộp CSS riêng của dự án và chỉ giữ rule khớp DOM ở trạng thái gốc hoặc một trạng thái demo, trên cả Laptop và Mobile (583–633 KB còn 145–201 KB). Rule cho trạng thái không chụp được (ví dụ lúc đang tải) có thể đã bị lọc mất; khi thiếu, lấy lại từ `public/css/` của dự án.

Giới hạn: ô tìm kiếm có kết quả đầy đủ với từ đã chụp ("man", riêng Chọn giải là "cup"), từ khác chỉ lọc danh sách mặc định. Chọn ngày, tuần, vòng, giải nào cũng ra đúng một mẫu đã chụp. Màn con trong Bộ lọc (Quay lại) chưa có. Không có trạng thái trống và đang tải.

Xuất lại: `PORT=3001 npm start`, rồi `node scripts/export-demo-page.mjs [trang…]` (bỏ trống = cả 17 trang, khoảng 1 giờ), `node scripts/export-static-html-fix.mjs html-frontend`, `node scripts/export-demo-merge.mjs [trang…]` (gộp `trang/desktop` và `trang/mobile` thành `trang/<trang>.html`, xoá hai bản tạm), `node scripts/export-demo-css.mjs <trang>` cho từng trang, `node scripts/export-static-html-index.mjs html-frontend`. Thêm trang mới: khai báo trong `PAGES` của `scripts/export-demo-page.mjs` (bước chụp `steps`, nút bấm `on`, vùng popup `box`).

## 2. Cách bản xuất được tạo

- Mỗi file là DOM sau khi trang local đã nạp dữ liệu và JS đã dựng xong. Script đã bị gỡ hết.
- Trạng thái popup được mở bằng thao tác click trước khi chụp. Vì vậy popup hiện sẵn trong file (`open` hoặc không có `hidden`).
- `<dialog>` mở dạng modal được gắn `data-static-modal` và nạp `assets/static-modal.css` để vẫn nổi giữa màn hình kèm lớp phủ. File này chỉ phục vụ bản tĩnh, không cần cắt.
- Thẻ VDS (`<vds-button>`, `<vds-icon>`...) đã được dựng ra HTML, icon nằm dạng SVG bên trong. Khi đưa vào production, viết lại bằng thẻ VDS theo `AGENTS.md`, không chép SVG.
- Link giữa các trang trong phạm vi trỏ tới file tương ứng. Link ngoài phạm vi (chi tiết trận, đội hoặc giải khác) đổi thành `#`.
- Logo đội, giải lấy từ `is.vnecdn.net` nên cần mạng để hiện. Ảnh có `src` cục bộ không thuộc phạm vi xuất đã đổi thành `#`.
- Dữ liệu là dữ liệu tại thời điểm chụp (03/12/2026). Thứ tự trận và tỉ số không cập nhật.

## 3. Xuất lại

```bash
PORT=3001 npm start
bash scripts/export-static-html.sh
```

Script nằm ở `scripts/export-static-html.sh` (chụp bằng `agent-browser`), `scripts/export-static-html-fix.mjs` (đổi đường dẫn, chép asset) và `scripts/export-static-html-index.mjs` (dựng `index.html` và `mobile-view/`). Đổi trang mẫu bằng biến `TEAM`, `LEAGUE`, `CUP`, `MATCH`; `ONLY_MORE=1` chỉ chụp bộ lọc mở rộng và chi tiết trận. Xoá `html-frontend/desktop` và `mobile` trước khi chạy lại; giữ `assets/static-modal.css`, `mobile-view/mobile-view.css` và file này.

Xem online: https://thienkhoi1802.github.io/vnexpress-lich-thi-dau/ (branch `gh-pages`). Cập nhật: commit, rồi `git subtree split --prefix html-frontend -b gh-pages` và `git push origin gh-pages`.

## 4. Lưu ý cho người cắt

- Laptop và Mobile dùng cùng file CSS; khác biệt nằm trong media query (chi tiết ≤768px, hàng trận trang chủ ≤640px). Một số khối JS dựng khác theo khung hình, nên cần đối chiếu cả hai bản.
- CSS cũ vẫn còn giá trị gán cứng. Code mới viết theo token `--vds-*`.
- Trạng thái trống, trận huỷ, luân lưu chưa có dữ liệu thật nên chưa có bản chụp riêng. Trận hoãn dùng dữ liệu demo.

## 5. Việc đang chờ

- Bản chụp từng trạng thái cũ (`desktop/`, `mobile/`) giữ để tra cứu; có thể bỏ khi đội cắt chỉ dùng `trang/`.

- Chưa thêm trạng thái trống (đội không có lịch, ngày không có trận) và trạng thái đang tải (skeleton).
- Chi tiết trận chưa có tab Đội hình ra sân ở trạng thái live/đã kết thúc vì dữ liệu demo không có đội hình.
