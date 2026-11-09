# PROMPT_TIEP_TUC — dán nội dung dưới đây vào Codex, Claude hoặc Antigravity

(Mở thư mục `/Users/thienkhoi/Downloads/all-new-ltd-full` làm workspace trước, để AI đọc được file.)

---

Bạn đang tiếp tục một dự án đang làm dở: giao diện bóng đá VnExpress (Lịch thi đấu, Kết quả, chi tiết giải/đội/trận/cầu thủ) theo VnExpress Design System (VDS) 0.5.0. Stack: Node + Express 5, HTML/CSS/JS thuần.

**Bước 1 — khi AI mới tiếp nhận, đọc một lần:**
1. `HANDOFF.md` ở thư mục gốc: mục "Trạng thái hiện tại" và dòng nhật ký mới nhất. Các mục khác chỉ đọc khi cần.
2. `AGENTS.md`: quy tắc bắt buộc của VDS (chỉ dùng token `--vds-*`, font theo vai trò, thẻ `<vds-*>`, divider thay vì card, light/dark…). Không sửa phần trong khối VDS.
3. Chạy `git status`, `git log --oneline -5` và xem diff liên quan nếu còn sửa dở; đọc code cần sửa. Chỉ đọc README khi cần hiểu tính năng/cách chạy. Nếu đang cùng phiên và ngữ cảnh còn đủ, không lặp bước tiếp nhận này.

**Bước 2 — quy tắc làm việc:**
- Người dùng nói tiếng Việt; trả lời tiếng Việt, ngắn gọn.
- Chỉ làm đúng điều được yêu cầu; không đổi thêm. "Chỉ bản Mobile" = giữ nguyên desktop.
- `public/css/vds-adaptations.css` là file chỉ nối thêm ở cuối; khi rule không ăn thì grep rule cũ cùng selector và nối rule đủ specificity.
- Không hard-code màu/px; dùng `var(--vds-*)`.
- KHÔNG đưa `public/mobile-preview.html` và `public/dev-preview-btn.js` lên Vercel/GitHub (công cụ nội bộ).
- KHÔNG deploy Vercel, KHÔNG push GitHub nếu người dùng chưa yêu cầu rõ.
- Sửa nhỏ: sửa → kiểm đúng phần ảnh hưởng → báo ngắn; không bắt đọc lại tài liệu, sửa README/HANDOFF hay commit mỗi lượt.
- Kiểm tra gọn: JS sửa phải qua `node --check`, kiểm `git diff --check`; logic kiểm trường hợp liên quan khi cần. Không tự mở trình duyệt, chụp/xem lại màn hình, đo computed style hoặc kiểm desktop/mobile sau mỗi lần sửa. Chỉ kiểm bằng trình duyệt khi người dùng yêu cầu hoặc cần tái hiện lỗi không thể xác định qua code. Quy tắc này thay các yêu cầu kiểm UI/đo trước–sau cũ trong tài liệu dự án. Không lặp kiểm tra đã đạt nếu không có thay đổi/lỗi mới.
- Khi chốt nhóm thay đổi: cập nhật HANDOFF ngắn (trạng thái, quyết định, đã kiểm/chưa kiểm, bước tiếp), một dòng mục 9 rồi commit theo nhóm. README chỉ cập nhật khi tính năng/cách dùng đổi đáng kể. Hook chỉ kiểm whitespace, không bắt HANDOFF mỗi commit; cài một lần: `git config core.hooksPath .githooks`.
- Khi người dùng nói "bàn giao" hoặc chuyển AI/tài khoản: ghi rõ cả file dở/chưa commit và việc tiếp theo. HANDOFF giữ trạng thái hiện tại; Git giữ lịch sử. Chi tiết ở `AGENTS.md` mục "Handoff giữa các AI".

**Bước 3 — tiếp tục:** nếu người dùng đã giao việc, làm ngay theo phạm vi đó; chỉ hỏi việc tiếp theo khi chưa có yêu cầu cụ thể. Việc đang dở/gợi ý nằm ở "Trạng thái hiện tại" và mục 6 của `HANDOFF.md`.

---

## Bản rút gọn (nếu AI không mở được file)

> Dự án `/Users/thienkhoi/Downloads/all-new-ltd-full`: web bóng đá VnExpress (Express 5 + HTML/CSS/JS thuần), VDS 0.5.0. AI mới đọc trạng thái HANDOFF rồi AGENTS một lần và đối chiếu Git/diff; cùng phiên không đọc lại nếu ngữ cảnh còn đủ. Sửa nhỏ chỉ sửa/kiểm/báo ngắn; kiểm cú pháp JS và diff, không tự mở trình duyệt/xem lại màn hình trừ khi người dùng yêu cầu hoặc cần tái hiện lỗi không thể xác định qua code. Chốt nhóm hoặc bàn giao mới cập nhật HANDOFF, README chỉ khi tính năng/cách dùng đổi đáng kể. Chỉ dùng token `--vds-*`, CSS ghi đè nối thêm cuối `public/css/vds-adaptations.css`. Không push/deploy nếu chưa được yêu cầu; không đưa hai file preview nội bộ lên GitHub/Vercel. Trả lời tiếng Việt, chỉ làm đúng yêu cầu.
