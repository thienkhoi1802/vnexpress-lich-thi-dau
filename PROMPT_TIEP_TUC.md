# PROMPT_TIEP_TUC — dán nội dung dưới đây vào Codex hoặc Antigravity

(Mở thư mục `/Users/thienkhoi/Downloads/all-new-ltd-full` làm workspace trước, để AI đọc được file.)

---

Bạn đang tiếp tục một dự án đang làm dở: giao diện bóng đá VnExpress (Lịch thi đấu, Kết quả, chi tiết giải/đội/trận/cầu thủ) theo VnExpress Design System (VDS) 0.5.0. Stack: Node + Express 5, HTML/CSS/JS thuần.

**Bước 1 — đọc theo đúng thứ tự, đừng bắt đầu sửa khi chưa đọc xong:**
1. `HANDOFF.md` ở thư mục gốc (đọc mục "Trạng thái hiện tại" và dòng nhật ký mới nhất trước): ngữ cảnh, cấu trúc, quy ước CSS, logic nghiệp vụ đã chốt, lỗi đã biết, ràng buộc.
2. `AGENTS.md`: quy tắc bắt buộc của VDS (chỉ dùng token `--vds-*`, font theo vai trò, thẻ `<vds-*>`, divider thay vì card, light/dark…). Không sửa phần trong khối VDS.
3. `README.md` (tính năng) rồi mới đến file code liên quan tới yêu cầu.

**Bước 2 — quy tắc làm việc:**
- Người dùng nói tiếng Việt; trả lời tiếng Việt, ngắn gọn.
- Chỉ làm đúng điều được yêu cầu; không đổi thêm. "Chỉ bản Mobile" = giữ nguyên desktop.
- `public/css/vds-adaptations.css` là file chỉ nối thêm ở cuối; khi rule không ăn thì grep rule cũ cùng selector và nối rule đủ specificity.
- Không hard-code màu/px; dùng `var(--vds-*)`.
- KHÔNG đưa `public/mobile-preview.html` và `public/dev-preview-btn.js` lên Vercel/GitHub (công cụ nội bộ).
- KHÔNG deploy Vercel, KHÔNG push GitHub nếu người dùng chưa yêu cầu rõ.
- Chạy local bằng `npm start` (http://localhost:3000), tự kiểm tra desktop và mobile 375px, đo bằng computed style.
- Cuối mỗi lô việc: ghi đè "Trạng thái hiện tại" và thêm một dòng vào mục "9. Nhật ký phiên" của `HANDOFF.md` (làm gì, chưa làm gì, chưa kiểm tra gì), cập nhật mục 6 nếu có lỗi mới/đã xong, rồi commit (hook `.githooks/pre-commit` bắt buộc kèm `HANDOFF.md`; cài một lần: `git config core.hooksPath .githooks`). Chi tiết ở `AGENTS.md` mục "Handoff giữa các AI".

**Bước 3 — xác nhận:** sau khi đọc, trả lời ngắn (3–5 dòng) bạn hiểu dự án thế nào, những ràng buộc cứng nào cần nhớ, và hỏi người dùng muốn làm việc gì tiếp theo. Việc đang dở/gợi ý nằm ở mục 6 của `HANDOFF.md`.

---

## Bản rút gọn (nếu AI không mở được file)

> Dự án `/Users/thienkhoi/Downloads/all-new-ltd-full`: web bóng đá VnExpress (Express 5 + HTML/CSS/JS thuần) theo VDS 0.5.0. Đọc `HANDOFF.md` rồi `AGENTS.md` trước khi làm. Chỉ dùng token `--vds-*`, CSS ghi đè nối thêm cuối `public/css/vds-adaptations.css`. Không deploy/push khi chưa được yêu cầu; không bao giờ đưa `public/mobile-preview.html`, `public/dev-preview-btn.js` lên Vercel/GitHub. Người dùng nói tiếng Việt, hay gửi ảnh + element đã chọn; chỉ làm đúng yêu cầu.
