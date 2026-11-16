# Hiển thị đội đang lọc trong Lịch thi đấu

Giữ tiêu đề trang theo chế độ đang xem, ví dụ **Lịch thi đấu bóng đá**. Đặt một dòng báo phạm vi ngay dưới thanh chọn ngày, trước tiêu đề ngày đầu tiên. Dòng này xác nhận danh sách đang hiển thị trận của đội nào và cho phép bỏ bộ lọc đội tại chỗ.

| Phạm vi | Dòng trên danh sách | Trạng thái cột trái |
| --- | --- | --- |
| Tất cả trận | Bắt đầu từ tiêu đề ngày | **Tất cả trận** đang chọn |
| Riêng Arsenal | **Đội bóng · Arsenal** và nút **Bỏ lọc đội** | Hàng **Arsenal** đang chọn |
| Hai đội đã lưu | **Đội yêu thích · Man Utd, Arsenal** và nút **Bỏ lọc đội** | Hàng **Đội yêu thích (2)** đang chọn |
| Nhiều đội đã lưu | **Đội yêu thích · Man Utd và 4 đội khác** và nút **Bỏ lọc đội** | Hàng **Đội yêu thích (5)** đang chọn |

Desktop đặt nút bỏ lọc ở cuối dòng. Mobile cho tên đội và nút xuống dòng nếu thiếu chỗ. Với danh sách dài, nút **và 4 đội khác** mở danh sách mọi đội đang lọc. Một bộ lọc nhóm có một nút bỏ lọc. Sao trên hàng đội biểu thị trạng thái lưu. Tên hành động có thể là **Tất cả trận** khi đội là bộ lọc duy nhất. Dùng **Bỏ lọc đội** khi các bộ lọc khác vẫn áp dụng. Giữ ngày và tab đang xem trong cả hai trường hợp.

Ví dụ ở trạng thái hai đội, trận có Man Utd hoặc Arsenal đều hiện. Nếu hai đội gặp nhau thì hiện một lần. Khi ngày đã chọn trống, hiện **Không có trận của đội đang lọc trong ngày này** và giữ nút bỏ lọc.

## Căn cứ

- Baymard quan sát người dùng desktop và mobile dễ mất định hướng khi họ chỉ thấy trạng thái ở chỗ chọn bộ lọc. Phần tóm tắt gần kết quả giúp xác nhận lựa chọn và bỏ lọc. Nghiên cứu chưa xác định một vị trí tối ưu duy nhất trên desktop. Đặt cạnh danh sách là đề xuất cho bố cục VnExpress từ kết quả nghiên cứu về danh sách sản phẩm. [Baymard Institute](https://baymard.com/research-articles/how-to-design-applied-filters)
- DWP khuyến nghị phản hồi rõ khi bộ lọc thay đổi, giữ trạng thái của điều khiển, và cho phép bỏ bộ lọc để phục hồi từ danh sách trống. [DWP Design System](https://design-system.dwp.gov.uk/contribute/filters#existing-design-conventions)
- W3C minh họa cách trình đọc màn hình thông báo trạng thái khi kết quả thay đổi mà không cần chuyển tiêu điểm. Khi lọc tại chỗ, có thể thông báo phạm vi mới bằng một thông điệp ngắn. [W3C](https://www.w3.org/WAI/WCAG21/working-examples/aria-role-status-searchresults/)

## Kiểm với người dùng

Giao ba việc liên tiếp: xem lịch mọi đội đã lưu, chuyển sang riêng Arsenal, rồi xem mọi trận của cùng ngày. Che cột trái hoặc dùng mobile và hỏi người dùng đang xem những đội nào. Kiểm thêm nhóm nhiều tên dài ở 375 px và 430 px, ngày trống, trận giữa hai đội đã lưu và trạng thái sau khi đổi tab Kết quả. Ghi thao tác đầu, câu trả lời về phạm vi và việc người dùng có giữ đúng ngày khi bỏ lọc.

Đây là đánh giá ảnh giao diện và nghiên cứu tài liệu. Các đề xuất chưa qua thử nghiệm với người dùng của VnExpress.
