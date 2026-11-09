# VnExpress Football - Lịch Thi Đấu, Kết Quả & Chi Tiết Giải Đấu

Hệ thống giao diện Lịch thi đấu, Kết quả trực tiếp (LIVE) và Chi tiết giải đấu bóng đá chuẩn phong cách VnExpress Thể Thao.

## ✨ Tính năng nổi bật

### 1. Trang chủ: Lịch thi đấu & Kết quả (`/`)
- **Menu ngày trực quan**: Trang Lịch thi đấu hiển thị liên tục đầy đủ trận của 15 ngày theo GMT+7: 7 ngày trước, hôm nay và 7 ngày tiếp theo. Thanh ngày ghim dưới header, tự active theo nhóm ngày đang cuộn tới; bấm ngày để cuộn đến nhóm tương ứng, không tải lại danh sách.
- **Rule hiển thị thông minh**:
  - Trang *Lịch thi đấu*: Ngày trước hiển thị kết quả; hôm nay ưu tiên trận đang/sắp diễn ra, kết quả nằm trong nhóm **Đã kết thúc** luôn hiển thị; ngày sau hiển thị lịch theo giờ. Không gập bớt trận theo giải. Trận chưa đá dù quá giờ dự kiến vẫn được giữ, trận hoãn/hủy có trạng thái riêng.
  - Lần đầu vào trang cuộn đến hôm nay; nếu hôm nay không còn trận đang/sắp diễn ra thì cuộn đến ngày gần nhất có trận trong 7 ngày tới, kèm thông báo ngắn ngay tại nhóm ngày đó và lối xem kết quả hôm nay khi có. Ngày trống có thông báo gọn và lối đến ngày tiếp theo có trận. Bộ lọc áp dụng toàn bộ danh sách; làm mới dữ liệu giữ vị trí trận đang xem.
  - **Thông báo ngày trống trên desktop/mobile**: Mọi ngày không có trận dùng cùng khung viền xám, icon thông tin VDS, nội dung cỡ 16px theo token và lối xem ngày tiếp theo có trận (nếu có), bên dưới tiêu đề ngày. Khi tự chuyển sang ngày tiếp theo, vẫn hiện **Hôm nay, ngày/tháng/năm**, bên dưới là thông báo trong khung, rồi tới tiêu đề/lịch ngày tiếp theo. Không có nút **Xem kết quả hôm nay** trong khung; kết quả hôm nay vẫn hiện trong danh sách và truy cập qua thanh ngày.
  - **Mobile khi F5**: Đặt lại về hôm nay/ngày tiếp theo có trận theo rule trên, không khôi phục vị trí cuộn cũ.
  - **Trận đáng chú ý**: Trận đang/sắp diễn ra của đội theo dõi và danh sách đội do biên tập lựa chọn, trong hôm nay đến hết ngày +7. Mặc định 5 dòng desktop / 3 dòng mobile, có **Xem thêm**; ẩn khi lọc đội/giải, xem Tuần/Vòng hoặc không có trận phù hợp. Khối giữ ở đầu trang, không ẩn/hiện theo thao tác cuộn giữa các ngày.
  - Trang *Kết quả* (tab Hôm nay): Hiển thị kết quả các trận đã đá trong ngày + lịch thi đấu các trận trong 12 tiếng tới.
- **Dữ liệu lịch đầy đủ**: `/api/fixtures?view=schedule&from=YYYY-MM-DD&to=YYYY-MM-DD` trả đầy đủ trận và số trận theo ngày (tối đa 62 ngày mỗi khoảng), không áp dụng giới hạn 150 trận của API cũ. Lỗi nguồn trả lỗi tải, không giả làm ngày trống. Các tuỳ chọn Tuần/Vòng vẫn dùng được; giới hạn 15 ngày áp dụng dải ngày mặc định.
- **Header cố định (Sticky/Pinned Header)**: Ghim cố định ở đầu trang trên cả PC và Mobile khi cuộn trang.
- **Chuẩn hóa thời gian**: Định dạng template `Thứ [x] [dd]/[mm]/[yyyy], [hh]:[mm]`. Trên item trận đấu hiển thị gọn `[dd]/[mm], [hh]:[mm]`.
- **Trạng thái chuẩn**: Đổi trạng thái `FT` thành `KT`, bỏ nhãn `SẮP DIỄN RA`.
- **Chế độ xem**: Chế độ dòng thời gian (Timeline) và Chế độ SCS Combo View (Lịch đấu - Kết quả - Bảng điểm).

### 2. Trang Chi tiết giải đấu (`/giai-dau/:slug`)
- **URL chuẩn SEO**:
  - `/giai-dau/:slug` (Tổng quan & Tin tức)
  - `/giai-dau/:slug/lich-thi-dau` (Lịch thi đấu đầy đủ từ hôm nay đi về tương lai)
  - `/giai-dau/:slug/ket-qua` (Kết quả đầy đủ từ hôm nay trở về quá khứ)
  - `/giai-dau/:slug/bang-xep-hang` (Bảng xếp hạng chi tiết với 11 cột thông số + phong độ 5 trận)
- **4 Sub-pages**:
  - **Tổng quan & Tin tức**: Widget tóm tắt lịch thi đấu dạng slider, bài viết tiêu điểm, danh sách tin tức 20 tin/trang có phân trang, widget dự đoán tỷ số, mini BXH và vua phá lưới.
  - **Lịch thi đấu**: Full fixtures gom nhóm theo vòng, bộ lọc vòng và tìm kiếm CLB realtime.
  - **Kết quả**: Full results gom nhóm theo vòng, tỷ số nổi bật, video highlight popup.
  - **Bảng xếp hạng**: Bảng xếp hạng chi tiết (#, CLB, Tr, T, H, B, BT, BB, HS, Điểm, 5 trận gần nhất 🟢 T / 🟡 H / 🔴 B), màu phân vùng cúp châu Âu / xuống hạng và danh sách Top ghi bàn đầy đủ.
- **Tối ưu Mobile**: Hoàn toàn responsive trên mọi kích thước màn hình thiết bị di động.

## 🚀 Hướng dẫn cài đặt & Chạy ứng dụng

```bash
# Cài đặt dependencies
npm install

# Khởi chạy server
npm start
# hoặc
node server.js
```

Truy cập ứng dụng tại: `http://localhost:3000`
