# PROMPT_TIEP_TUC — dán nội dung dưới đây vào ChatGPT/Codex, Claude hoặc Antigravity

(Mở thư mục `/Users/thienkhoi/Downloads/all-new-ltd-full` làm workspace trước. Mở **session mới** cho mỗi nhóm việc lớn.)

---

Dự án: giao diện bóng đá VnExpress (Lịch thi đấu, Kết quả, chi tiết giải/đội/trận/cầu thủ) theo VnExpress Design System (VDS) 0.5.0. Node + Express 5, HTML/CSS/JS thuần. Người dùng nói tiếng Việt: trả lời tiếng Việt, ngắn gọn.

**Tiếp nhận — tối đa 3 bước, KHÔNG đọc thêm:**
1. Đọc `HANDOFF.md` (bản gọn ~7 KB: trạng thái, việc chờ, ràng buộc, bản đồ code).
2. Đọc `AGENTS.md` một lần; chú ý mục "Làm việc nhanh, tiết kiệm ngữ cảnh". Không sửa khối VDS.
3. `git status --short` và `git log --oneline -3`. Rồi làm đúng yêu cầu của người dùng.

**Cấm đọc (làm đầy ngữ cảnh, gây chậm/nén):** `docs/handoff-archive.md` (~168 KB), `README.md`, `_backup/`, `HTML-PC/`, `_removed/`, `public/vds-0.5.0/` (chỉ grep khi cần tra token/icon). Không đọc nguyên file lớn (`public/css/vds-adaptations.css`, `server.js`, `public/js/*.js`): dùng `grep -n` tìm rồi đọc ~100 dòng quanh kết quả.

**Quy tắc làm việc:**
- Chỉ làm đúng điều được yêu cầu. "Chỉ Mobile" = giữ nguyên desktop.
- Chỉ dùng token `var(--vds-*)`, không gán cứng màu/px. CSS riêng trang sửa ở `public/css/pages/`; `public/css/vds-adaptations.css` là mục lục `@import`; rule mới nối **cuối** `public/css/adaptations/11-footer-and-late-fixes.css`. Rule không ăn: grep selector cũ rồi nối rule đủ specificity.
- Không `style=`/`onclick`/`innerHTML` dựng UI; dùng `<template>`, `data-action`, `hidden`, `<vds-icon>`.
- Sửa file nào thì tăng `?v=` của file đó trong HTML nạp nó.
- Kiểm: `node --check` cho JS đã sửa + `git diff --check`. Không tự mở trình duyệt/chụp màn hình trừ khi người dùng yêu cầu hoặc không xác định được qua code.
- Báo ngắn: file đã sửa, đã làm gì, **chưa kiểm gì**. Không báo xong khi mới viết code chưa kiểm.
- KHÔNG deploy Vercel, KHÔNG `git push`, KHÔNG đổi branch, KHÔNG thêm dependency nếu người dùng chưa yêu cầu rõ. KHÔNG đưa `public/mobile-preview.html` và `public/dev-preview-btn.js` lên Git/Vercel. Không có dark mode; trang bài viết ngoài phạm vi.
- Không tự sửa mục "Việc đang chờ" trong `HANDOFF.md`, không tự triển khai đề xuất UX chưa được giao.

**Khi người dùng nói "bàn giao":** sửa lại mục 1–2 của `HANDOFF.md` (ghi đè, giữ ≤ ~10 KB, không nối nhật ký), commit một mốc tiêu đề tiếng Việt, không push.

---

## Bản rút gọn (nếu AI không mở được file)

> Dự án `/Users/thienkhoi/Downloads/all-new-ltd-full` (Express 5 + HTML/CSS/JS thuần, VDS 0.5.0). Đọc `HANDOFF.md` rồi `AGENTS.md`, chạy `git status`; không đọc `docs/handoff-archive.md`. Không đọc nguyên file lớn, dùng grep + đọc đoạn nhỏ. Chỉ làm đúng yêu cầu, token `--vds-*`, CSS nối cuối `vds-adaptations.css` hoặc sửa `css/pages/`. Kiểm `node --check` + `git diff --check`. Không push/deploy khi chưa được yêu cầu; không đưa hai file preview nội bộ lên Git/Vercel. Trả lời tiếng Việt, báo cả những gì chưa kiểm.
