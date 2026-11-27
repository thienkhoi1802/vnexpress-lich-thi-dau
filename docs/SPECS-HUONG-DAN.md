# Cách đọc và cập nhật Specs

Specs dùng chung một nguồn dữ liệu cho [tài liệu HTML](specs-lich-thi-dau.html) và bảng mở ngay trên từng trang. Mỗi vùng bắt đầu bằng **Quy tắc RULE**.

- **A. Quy tắc** ghi nguồn dữ liệu, số lượng hiển thị và thứ tự.
- **B. Hiển thị** mô tả mặc định, các thành phần và từng trường hợp như đang tải, rỗng, lỗi hoặc trạng thái trận.
- **C. Điều hướng** ghi đích khi bấm hoặc thay đổi xảy ra ngay tại chỗ.
- **Taskflow** có khi vùng chứa thao tác cần theo dõi từ lúc bắt đầu đến kết quả. Mỗi lựa chọn ghi bước tiếp theo, phản hồi và cách thoát nếu có.

## Mở Specs

Mở tệp `docs/specs-lich-thi-dau.html` trực tiếp để tìm theo tên vùng, mã, nguồn dữ liệu hoặc trạng thái. Mã vùng có dạng `#vung-{trang}-{key}`, ví dụ `#vung-tran-add-calendar`.

Trên bản chạy, bấm **Specs** để mở **Tổng quan** của trang đang xem rồi chọn vùng. Dùng **Chuyển vùng Specs** hoặc các nút dưới bảng để đổi vùng. Trạng thái review lưu theo từng vùng trên trình duyệt.

- `?spec=<key|ID>` mở vùng. `?spec=page` mở danh sách đọc. `?specs=0` ẩn công cụ để thao tác trực tiếp trên trang.
- Bấm **Nguồn dữ liệu**, tên API, thuật ngữ có gạch chân hoặc **Taskflow** để mở nội dung bên cạnh. Các link `spec-detail=source|flow` mở thẳng bảng phụ. Các link `spec-detail=rule|display|navigation` đưa đến mục tương ứng trong bảng chính. Ví dụ [taskflow Nhắc lịch](http://localhost:3001/tran-dau/barca-vs-villarreal-1570455?demo-state=upcoming&spec=add-calendar&spec-detail=flow).
- **Alt+S** bật hoặc tắt Specs. **Esc** đóng. **P** mở danh sách. **←/→** đổi vùng. **Mobile** mở khung trình bày trên điện thoại.

## Cập nhật nội dung

1. Đối chiếu mã HTML, CSS, JS và nguồn API của vùng. Ghi rõ trường hợp dùng dữ liệu mô phỏng, vùng ẩn hoặc hành vi còn chênh giữa các trang.
2. Sửa `public/js/dev-specs-data.js`. Giữ `key`, `id` và selector. Dữ liệu `rule` có `source`, `count`, `order`, `display`, `states` và `navigation`. Dùng chung định nghĩa khi các vùng có cùng hành vi. `taskflow` dùng danh sách bước hoặc sơ đồ có điều kiện, nhánh và kết quả.
   Với mục có nhiều ý độc lập, dùng danh sách các mục `{ label, text }`. Nhãn in đậm nêu nguồn, điều kiện hoặc thao tác chính. Câu ngắn có thể giữ dạng văn bản.
3. Tăng phiên bản các asset Specs đã sửa trong bốn trang. Nếu sửa CSS, tăng cả phiên bản ở `public/specs-preview.html`.
4. Chạy `node scripts/specs-doc-sync.mjs` để sinh lại phần giữa hai mốc `specs-regions:start/end`. Kiểm cú pháp JS, `git diff --check`, rồi kiểm vùng và taskflow liên quan trên desktop và mobile.

Bản [artifact đã xuất bản](https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ) cập nhật riêng khi có yêu cầu đăng.
