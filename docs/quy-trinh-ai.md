# Ví dụ và cấu hình làm việc với AI

**Ví dụ đã áp dụng nhanh.** Yêu cầu sắp xếp vòng ở trang Kết quả có selector `cal-round-list`. Một lượt công cụ gộp truy vấn Graphify, tìm bằng `rg -n` và đọc đoạn tạo danh sách trong `public/js/app.js`. Lượt tiếp theo sửa thứ tự theo ngày thi đấu cuối của vòng và cập nhật mục mặc định trỏ đến vòng gần nhất, tăng `?v=` trong `public/index.html`, rồi chạy kiểm cú pháp, diff và cập nhật graph. Với yêu cầu tương tự, dùng hai lượt này khi đủ bằng chứng. Mở rộng kiểm tra nếu phát hiện thêm nơi dùng chung hoặc trường hợp biên.

**Tự nén ngữ cảnh ở 50%:** Trong `~/.codex/config.toml`, đặt `enabled = true` và `model_async_compact_threshold_percent = 50` dưới `[features.async_compaction]`. Sau khi đổi cấu hình, mở phiên Codex mới để dùng ngưỡng này.
