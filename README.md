# VnExpress Football - Lịch Thi Đấu, Kết Quả & Chi Tiết Giải Đấu

Hệ thống giao diện Lịch thi đấu, Kết quả trực tiếp (LIVE) và Chi tiết giải đấu bóng đá chuẩn phong cách VnExpress Thể Thao.

## ✨ Tính năng nổi bật

### 1. Trang chủ: Lịch thi đấu & Kết quả (`/`)
- **Kết quả cuộn liên tục**: Chế độ Ngày hiển thị Hôm nay rồi 7 ngày trước, đầy đủ kết quả theo ngày và trận đang diễn ra hôm nay. Timeline active theo vị trí cuộn; bấm ngày cuộn tại chỗ. Lọc giải/đội/Đội của tôi lấy tối đa 7 ngày có kết quả trước hôm nay + hôm nay nếu có trận, kể cả ngoài ±7 ngày lịch. Ngày trống có khung thông báo; vào trang/F5/bỏ lọc về Hôm nay. API `/api/fixtures?view=results&team_ids=33,42&match_days=7` (hoặc `league_id`) giữ đủ hàng; mặc định dùng `from/to`. Cache riêng 60 giây; Tuần/Vòng giữ luồng dữ liệu hiện có.
- **Menu ngày trực quan**: Trang Lịch thi đấu lấy lịch theo GMT+7 trong cửa sổ 7 ngày trước, hôm nay và 7 ngày tiếp theo. Ở chế độ Ngày, chỉ hiển thị ngày có trận trên timeline/danh sách, riêng Hôm nay luôn giữ lại và hiện thông báo nếu rỗng. Thanh ngày ghim dưới header, tự active theo nhóm ngày đang cuộn tới; bấm ngày để cuộn đến nhóm tương ứng, không tải lại danh sách.
- **Timeline theo bộ lọc giải/đội**: Khi chọn giải hoặc đội ở chế độ Ngày, lấy tối đa **7 ngày cũ có trận + Hôm nay + 7 ngày tiếp theo có trận**, kể cả ngoài khoảng ±7 ngày lịch. Giữ đầy đủ trận trong mỗi ngày; Hôm nay rỗng vẫn có thông báo. Bỏ lọc bằng ✕, Tất cả, đặt lại hoặc bỏ chọn khôi phục cửa sổ mặc định và active/cuộn về **Hôm nay**.
- **Đội của tôi**: Trong Lịch thi đấu, xem lịch các đội đã theo dõi với tối đa **7 ngày có kết quả quá khứ + Hôm nay + 7 ngày có lịch tiếp theo**, không giới hạn ±7 ngày lịch. Hôm nay luôn có mặt dù rỗng. Mỗi ngày giữ đủ trận, không lặp trận khi hai đội cùng được theo dõi; chọn ngày cũ để xem tỷ số. Bỏ lọc hoặc bỏ theo dõi đội cuối cùng trở về Hôm nay và cửa sổ mặc định.
- **Cụm điều khiển theo hướng cuộn**: Vào/F5/reset hiện menu + timeline + bộ lọc trên desktop/mobile; cuộn xuống giữ menu thu gọn và timeline, cuộn lên thêm bộ lọc. Nút mũi tên góc phải đưa về Hôm nay hoặc đầu danh sách đang lọc. Khoảng cuộn tới ngày tính theo chiều cao cụm đang hiện; khối Trận đáng chú ý nằm sau cụm điều khiển.
- **Header/tìm kiếm chung**: Cùng header cho trang lịch, kết quả, giải, đội, trận, cầu thủ và bài viết. Tìm đội/giải từ header hoặc Tuỳ chọn xem, mở nhanh bằng Ctrl/⌘D hoặc Ctrl/⌘K; từ trang chi tiết sẽ chuyển về trang lịch và mở tìm kiếm. Danh mục đội đầy đủ từ `/api/teams`, hỗ trợ tên không dấu/alias, trạng thái tải/lỗi/thử lại; cache60giây.
- **Rule hiển thị thông minh**:
  - Trang *Lịch thi đấu*: Ngày trước hiển thị kết quả; hôm nay chỉ hiển thị trận đang/sắp diễn ra cùng trạng thái hoãn/hủy, bỏ nhóm **Đã kết thúc** và các trận hôm nay đã kết thúc; ngày sau hiển thị lịch theo giờ. Rule này áp dụng cả chế độ Ngày/Tuần/Vòng. Không gập bớt trận theo giải; trận chưa đá dù quá giờ dự kiến vẫn được giữ.
  - Vào trang/F5 hoặc chuyển sang Lịch thi đấu **luôn active Hôm nay** theo GMT+7 trên desktop/mobile và cuộn tới nội dung hôm nay. Hôm nay trống/đã hết trận vẫn giữ active Hôm nay và hiện thông báo; không tự chuyển sang ngày kế tiếp. Chọn ngày hay cuộn tay thì timeline active đúng nhóm ngày tương ứng, nội dung đặt ngay dưới thanh ngày. Bộ lọc giữ ngày đang xem; làm mới dữ liệu giữ vị trí trận, không đặt lại về hôm nay.
  - **Thông báo ngày trống trên desktop/mobile**: Ở Lịch thi đấu chế độ Ngày, chỉ giữ ngày trống là Hôm nay, dùng khung viền xám/icon VDS và chữ16px. Câu mặc định “Hôm nay không có trận đấu. Trận tiếp theo diễn ra vào ngày …” lấy ngày tiếp theo từ dữ liệu; bộ lọc dùng câu “không có trận đấu phù hợp”. Không có nút Xem lịch/Xem kết quả trong khung. Xem trận đã kết thúc hôm nay tại trang **Kết quả**.
  - **Trận đáng chú ý**: Trận đang/sắp diễn ra của đội theo dõi và danh sách đội do biên tập lựa chọn, trong hôm nay đến hết ngày +7. Mặc định 5 dòng desktop / 3 dòng mobile, có **Xem thêm**; ẩn khi lọc đội/giải, xem Tuần/Vòng hoặc không có trận phù hợp. Khối giữ ở đầu trang, không ẩn/hiện theo thao tác cuộn giữa các ngày.
  - Trang *Kết quả* (chế độ Ngày): Hiển thị các trận đã kết thúc và trận live hôm nay theo GMT+7; trận chưa đá xem tại Lịch thi đấu.
- **Dữ liệu lịch đầy đủ**: `/api/fixtures?view=schedule&from=YYYY-MM-DD&to=YYYY-MM-DD` trả đầy đủ trận và số trận theo ngày (tối đa 62 ngày mỗi khoảng), không áp dụng giới hạn 150 trận của API cũ. Lỗi nguồn trả lỗi tải, không giả làm ngày trống. Các tuỳ chọn Tuần/Vòng vẫn dùng được; giới hạn 15 ngày áp dụng dải ngày mặc định.
- **API ngày có trận theo bộ lọc**: `/api/fixtures?view=schedule&league_id=39&match_days=7` hoặc `/api/fixtures?view=schedule&team_ids=33,42&match_days=7` trả tối đa 7 ngày có trận mỗi phía và Hôm nay, không cần `from/to` và không giới hạn theo số ngày lịch. Client cache riêng từng giải hoặc tập đội 60 giây.
- **Header cố định (Sticky/Pinned Header)**: Trang chủ dùng header gọn 48px, bên trái VnExpress | Thể thao | tên trang; bên phải Tìm kiếm, Tài khoản và Thông báo. Mobile dùng biểu tượng VnExpress để đủ chỗ. Tìm kiếm mở bộ lọc, Tài khoản liên kết trang tài khoản VnExpress; khung Thông báo hiện trạng thái trống, chưa kết nối nguồn dữ liệu.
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
