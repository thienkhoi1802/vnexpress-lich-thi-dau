# Prompt khởi động

Dán đoạn dưới vào AI (Claude, ChatGPT, Gemini/Antigravity), đính kèm thư mục `specs-kit/` và mã nguồn/ảnh trang cần viết Specs. Sửa phần trong `< >`.

---

Bạn viết Specs theo vùng cho trang `<tên trang, URL hoặc tệp HTML>` của dự án `<tên dự án>`.

1. Đọc hết `specs-kit/SPECS-KIT.md` và `specs-kit/SCHEMA.md`. Xem `specs-kit/example/specs-data.js` làm mẫu giọng văn và độ chi tiết.
2. Dự án `<có | không>` dùng VnExpress Design System (VDS). Nếu có, theo khối VDS trong `AGENTS.md` cho mọi phần giao diện.
3. Kiểm kê vùng theo mục 2 của SPECS-KIT. Mỗi câu phải dựa trên mã nguồn, API, quyết định đã chốt hoặc bản chạy. Điểm chưa rõ ghi vào `open`, không đoán.
4. Xuất một tệp `specs-data.js` đúng SCHEMA, đặt cạnh trang. Nhúng viewer theo mục 9 của SPECS-KIT.
5. Tự kiểm theo mục 8 của SPECS-KIT, báo lại: số vùng, vùng có `sel` chưa khớp, câu hỏi còn mở.

Không tự đổi giao diện trang khi chỉ được giao viết Specs.

---

## Biến thể

- **Rà soát Specs có sẵn**: thay bước 4 bằng “Báo từng phát hiện: vùng (`key`), mức độ (cao/trung/thấp), bằng chứng, đề xuất sửa. Không sửa tệp.”
- **Dựng trang mới kèm Specs**: thêm “Dựng trang theo mục 7 của SPECS-KIT trước, rồi viết Specs cho chính trang đó.”
