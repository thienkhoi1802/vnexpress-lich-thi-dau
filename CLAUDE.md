@AGENTS.md

## Claude Code: điều phối
- Việc lớn: vào plan mode (`opusplan`, Shift+Tab hoặc `/plan`), rồi lưu kết quả thành `briefs/<tên>.md` theo `briefs/_template.md`.
- Định tuyến:
  - Claude tự làm: UI, đồ hoạ, interactive, yêu cầu còn mơ hồ, việc nhỏ, việc cần sửa lặp nhanh.
  - Giao Sol: refactor lớn, viết test hàng loạt, việc đã rõ yêu cầu và tách biệt theo file.
- Giao Sol bằng đúng một lệnh: `scripts/sol-run briefs/<tên>.md`. Lệnh tự tạo worktree `.worktrees/sol-<tên>` và branch `sol/<tên>`.
- Nếu `sol-run` thoát mã 75 (LIMIT_REACHED): dừng ngay, không thử lại, không đổi model hay tài khoản. Báo: "Plus 1 hết hạn mức, reset lúc <giờ>" rồi chờ tôi trả lời.
- Nếu `sol-run` thoát mã 3 (DIRTY_TREE): dừng và báo tôi còn thay đổi chưa commit. Không tự commit, không tự đặt `SOL_ALLOW_DIRTY`.
- Sau khi Sol xong: xem diff trong worktree, chạy test, đối chiếu với tiêu chí nghiệm thu trong brief. Không tự merge, tôi quyết định.
- Review chéo, người viết không tự duyệt:
  - Code Sol viết: Claude review.
  - Code Claude viết cho việc lớn hoặc rủi ro: chạy `/codex:adversarial-review --base <nhánh gốc> --background`, hoặc `/codex:review`.
  - Tối đa 2 vòng review. Chỉ xử lý finding có độ tin cậy từ 0.7 trở lên.
- Không bật review gate (`/codex:setup --enable-review-gate`) khi tôi không theo dõi trực tiếp, vì nó có thể tạo vòng lặp tốn hạn mức.
