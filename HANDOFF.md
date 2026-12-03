# HANDOFF: HTML tĩnh cho frontend

Cập nhật 03/12/2026. Thư mục này chứa bản HTML và CSS thuần để đội frontend cắt giao diện trang Lịch thi đấu bóng đá. Bản xuất không chứa JS và không gọi API.

## 1. Nội dung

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

- Chưa thêm trạng thái trống (đội không có lịch, ngày không có trận) và trạng thái đang tải (skeleton).
- Chi tiết trận chưa có tab Đội hình ra sân ở trạng thái live/đã kết thúc vì dữ liệu demo không có đội hình.
