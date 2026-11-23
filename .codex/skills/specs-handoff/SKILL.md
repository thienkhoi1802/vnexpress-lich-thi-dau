---
name: specs-handoff
description: Rà soát, viết và cập nhật Specs bóng đá theo vùng cho Lịch thi đấu, Kết quả, Live, Giải, Đội và Trận. Dùng khi được giao Specs, đặc tả, bàn giao giao diện cho DEV/QC, hoặc taskflow trong website này.
---

# Viết và rà soát Specs bóng đá

## Chọn skill theo phần việc

| Khi cần | Dùng |
| --- | --- |
| Viết hoặc rà đặc tả của vùng đã có thiết kế hoặc hành vi đối chiếu được | `design:design-handoff`. Dùng bố cục Specs của dự án và các token VDS thực tế. |
| Câu chữ khó đọc, nhãn chưa nhất quán hoặc khó hiểu điều kiện áp dụng | `ux-writing-vi`. Giữ nguyên nhãn thật, nghĩa nghiệp vụ và phạm vi. |
| Tính năng mới hoặc quyết định nghiệp vụ còn mở | `product-management:write-spec`. Làm rõ phạm vi, yêu cầu và tiêu chí chấp nhận. Ghi rõ điểm cần chốt trước khi mô tả như hành vi đã triển khai. |
| Vẽ hoặc sửa taskflow | `diagram-design` và `references/type-flowchart.md` của skill nếu có nhánh. Dùng renderer Specs của dự án. |

Tìm skill theo tên trong danh mục đang có, dùng bản tương đương đã cài nếu đường dẫn thay đổi. Xem [hướng dẫn Specs](../../../docs/SPECS-HUONG-DAN.md) mục 2–3 và 6 cho cấu trúc dữ liệu, quy tắc viết và các bước kiểm theo loại thay đổi.

## Đối chiếu rồi viết

1. Xác định trang, tab, `?spec=<key>`, trạng thái, thiết bị và phần tử bắt đầu. Xem `HANDOFF.md` mục 4 để tìm tệp. Dùng Graphify theo quy tắc trong `AGENTS.md` khi luồng qua nhiều tệp. Đối chiếu quyết định đã chốt, Specs hiện có, mã nguồn và bản chạy khi cần. Ghi rõ hành vi đã xác minh, dữ liệu mô phỏng, chênh lệch và điểm chưa kiểm.
2. Đưa **Quy tắc** lên đầu và viết theo điều kiện → thao tác → phản hồi. Dùng `ruleTable` khi cần so tab hoặc trạng thái. Ghi chênh lệch bản chạy ngay cạnh yêu cầu đã chốt. Giữ câu Tổng quan khi cần giải thích mục đích, còn nhãn, bố cục, mẫu và biến thể theo thiết bị để trong **Hiển thị và ví dụ**.
3. Đặt ca chính ngay sau quy tắc trong **QC · Kiểm nhanh**. Dữ liệu `acceptance` dùng bộ ba điều kiện, thao tác, kết quả quan sát được. Ca còn lại xuất hiện trong **Ca kiểm khác**. Trong **DEV · Thông tin kỹ thuật**, dẫn selector, template, hàm, nguồn API hoặc token VDS cần dùng. Phân biệt số đo từng khung xem với quy tắc CSS.
4. Khi người dùng giao **rà soát**, báo từng phát hiện theo `file:dòng`, mức độ, độ tin cậy, bằng chứng và đề xuất. Với toàn website, kiểm kê dữ liệu mọi vùng rồi thử những luồng và trạng thái cần đối chiếu. Ghi rõ độ phủ của kiểm cấu trúc, mã nguồn và bản chạy.
5. Khi được giao **chỉnh Specs**, sửa nguồn `public/js/dev-specs-data.js` và giữ key/ID cũ. Dùng lại định nghĩa chung và renderer hiện có. Tăng `?v=` ở nơi nạp asset đã sửa. Chạy `node scripts/specs-doc-sync.mjs` để sinh lại mục 17. Nếu thay đổi yêu cầu ở phần viết tay của tài liệu đầy đủ, cập nhật đúng mục liên quan. Kiểm cú pháp JS đã sửa, `git diff --check` và cập nhật Graphify theo `AGENTS.md`. Trả URL mở đúng vùng và các bước đã kiểm.

## Khi nào dùng taskflow

Dùng sơ đồ khi người đọc phải theo dõi **thứ tự thao tác và điểm rẽ** làm đổi bước kế tiếp, kết quả hoặc điểm thoát. Điểm rẽ có thể do lựa chọn của người dùng hoặc điều kiện hệ thống tại lúc thao tác.

| Trường hợp | Cách ghi |
| --- | --- |
| Nhắc lịch mở hộp, chọn Google Calendar, tải tệp .ics hoặc đóng | Taskflow với kết quả của từng nhánh. |
| Tuỳ chọn xem có Ngày, Tuần và Vòng, mỗi nhánh có các bước chọn khác nhau | Taskflow ở nút mở hộp, dẫn link từ Specs hộp và các vùng liên quan. |
| Theo dõi qua đăng nhập rồi áp dụng thao tác đang chờ | Một taskflow dùng chung khi hành vi khớp. Ghi rõ hiện trạng demo và ca thoát hoặc lỗi. |
| Bộ tab thay đổi theo trạng thái trận | Bảng trạng thái cho bộ tab và tab mặc định. Vẽ taskflow riêng nếu cần giải thích bước xử lý URL trỏ tới tab bị ẩn. |
| Bấm một nút rồi điều hướng thẳng hoặc làm theo một chuỗi đơn giản | Một quy tắc hoặc danh sách bước. Dùng `flow: true` khi cần đánh số bước. |

Đặt `taskflow` ở vùng bắt đầu và dẫn `?spec=<key>&spec-detail=flow` từ các vùng liên quan. Ghi điểm bắt đầu, phản hồi hệ thống, điều kiện tại điểm rẽ, các bước, kết quả và nhánh hủy hoặc lỗi đã có. Dùng `decision`, `branches`, `finish` hoặc kết quả riêng (`branchOutcomes`) và `alternatives` theo cấu trúc renderer. Kiểm thứ tự đọc, đường nối và tràn ngang trong Specs desktop và khung mobile hẹp. Áp dụng VDS 0.5.0 và quy tắc HTML của dự án.
