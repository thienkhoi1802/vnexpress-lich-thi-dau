# TASKS
| Mã | Cỡ | Việc | Trạng thái |
| FAV-01 | M | Luồng yêu thích + đăng nhập (6 ý đã duyệt 15/11) | Source đã sửa; chờ QA 375/430px |
Ý 1 (đã thay 17/11): chỉ lưu khi đăng nhập MyVnE, lưu trên server và đồng bộ liên thiết bị.
Ý 2 chỉ sửa câu chữ cho đúng (lưu trên thiết bị này), chưa làm đồng bộ tài khoản.
Ý 3 đăng nhập xong mở lại đúng sheet, giữ bộ lọc.
Ý 4 giữ banner đầu panel, bỏ lời mời ở chân; đã đăng nhập thì ẩn cả hai.
Ý 5 thêm dấu hiệu "Đã đăng nhập" ở đầu sheet.
Ý 6 QA kiểm ?auth=1 ở 375 và 430px sau khi Builder xong.

Builder 15/11: đã sửa app.js, home-rail.js, auth.js, index.html; tăng phiên bản JS. Khách lưu cục bộ mọi chế độ; banner/nhãn tài khoản; đăng nhập giữ panel, cuộn và bộ lọc; đóng popup giữ khóa cuộn khi còn dialog. node --check, git diff --check và kiểm logic bằng assert đạt. Chưa kiểm UI, bàn phím, đăng nhập thật; ?auth=1 chỉ xem trạng thái giao diện. Không commit/push/deploy.
