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
- Chỉ dùng token `var(--vds-*)`, không gán cứng màu/px. CSS riêng trang sửa ở `public/css/pages/`; `public/css/vds-adaptations.css` chỉ nối thêm ở **cuối file**. Rule không ăn: grep selector cũ rồi nối rule đủ specificity.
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

---

## Prompt tiếp tục Specs (dán nguyên khối khi giao việc Specs)

```text
Dự án /Users/thienkhoi/Downloads/all-new-ltd-full (Express 5 + HTML/CSS/JS thuần, VDS 0.5.0).
Việc: tiếp tục Specs bóng đá (công cụ soi vùng trên trang + tài liệu). Trả lời tiếng Việt, ngắn.

TIẾP NHẬN (không đọc thêm):
1. Đọc HANDOFF.md, AGENTS.md (một lần), docs/SPECS-HUONG-DAN.md.
2. Đọc docs/SPECS-KIEM-KE.md các mục "Lượt 3", "Lượt chi tiết hóa (lượt 2)" và bảng "Phần tử chung và riêng".
3. git status --short; git log --oneline -3. Server local: http://localhost:3001 (chưa chạy thì PORT=3001 npm start).

TRA CODE: chạy graphify query "<tên hàm/selector>" trước khi grep. Đồ thị đã có
regionTopics, specs-doc-sync.mjs, nhóm SH. Nội dung từng vùng là object literal nên
graphify không thấy key vùng: tìm bằng grep -n "key: '<key>'" public/js/dev-specs-data.js.
File > 30 KB: grep rồi đọc ~100 dòng quanh kết quả, không đọc nguyên file.

CẤU TRÚC SPECS (đọc kỹ trước khi sửa):
- public/js/dev-specs-data.js: window.VNE_SPECS.pages[] → regions[]. Mỗi vùng: key, sel
  (CSS selector, được dùng :has()), tab (vùng nằm trong tab khác), name, id (mã tài liệu:
  LTD/CH/RL/LG/TM/MD…), status (ok|sim|hidden|bug), what, topicSummary {overview, display,
  rule} (bullet ý chính), display/detail (mục Xem thêm: {title, items, flow?}), shared, mobile,
  risks, code. Liên kết viết a('nhãn', '/đường-dẫn').
- Khối dùng chung: hàm trong SH (vd SH.dayStrip('giai', true), SH.tmStand(), SH.detailHeader());
  vùng dùng lại bằng block(SH.x(), { key, sel, tab, id, status }). Sửa nội dung chung thì sửa SH.
- Luồng/quy tắc nhiều bước: FLOWS[trang][key] (flow: true → danh sách đánh số). Guide API 28
  giải: API_GUIDE. Ghi chú chung/riêng cho vùng cũ: SHARED_BY_KEY, SHARED_NOTES.
- public/js/dev-specs.js: renderer (regionTopics, showDetail, openPage nhóm theo TAB_NAMES).
- docs/specs-lich-thi-dau.html mục 17 sinh tự động: KHÔNG sửa tay giữa
  specs-regions:start/end; sửa dữ liệu rồi chạy node scripts/specs-doc-sync.mjs.

QUY TRÌNH SỬA MỘT VÙNG:
1. Đối chiếu HTML, CSS (breakpoint thực tế), JS, server/API. Viết quy tắc kiểm được (điều kiện,
   thao tác, phản hồi, URL, nguồn dữ liệu, thứ tự, fallback, tải/rỗng/lỗi), ghi rõ dữ liệu mẫu,
   vùng ẩn và điều chưa xác minh. Giữ key và mã cũ (liên kết sâu ?spec=<key> đang dùng).
2. Selector phải trỏ đúng phần tử đang hiển thị; vùng lặp ở nhiều tab thì giới hạn theo
   #tab-pane-<tab> hoặc id riêng.
3. node --check public/js/dev-specs-data.js public/js/dev-specs.js; node scripts/specs-doc-sync.mjs;
   git diff --check; graphify update .
4. Tăng ?v= của file Specs đã sửa trong 4 trang: index.html, league-detail.html, team-detail.html,
   match-detail.html (hiện CSS v15, data v47, JS v18).
5. Kiểm selector trên localhost ở 1440 px và 375 px, mở ?spec=<key> xem panel và Xem thêm.
   Trận mẫu: chưa đá /tran-dau/barca-vs-villarreal-1570455, đã kết thúc
   /tran-dau/atletico-vs-barca-1570443 (live: nút demo góc phải, chỉ localhost).
6. Ghi kết quả vào docs/SPECS-KIEM-KE.md (mục lượt mới), cập nhật số vùng trong
   docs/SPECS-HUONG-DAN.md và HANDOFF.md mục 1–2.

VIỆC ĐANG CHỜ (xem HANDOFF mục 2): minh hoạ trạng thái bằng thành phần VDS trong Xem thêm
(hàng trận 4 trạng thái, người ghi bàn gập/mở, hàng lọc dính/ẩn); kiểm kênh phát sóng thật,
hoãn/hủy, Live thật, luồng có đội yêu thích, giải chia bảng; các lỗi ứng dụng đã ghi trong Specs
(R-16..R-23, pen 4–2, vùng màu NHA trang Trận, câu mời đăng nhập ở Quản lý yêu thích) chỉ sửa khi
người dùng giao.

KHÔNG: deploy, git push, đổi branch, thêm dependency, ghi/xoá localStorage vne_fav_teams khi kiểm,
sửa khối VDS trong AGENTS.md, đụng public/mobile-preview.html, public/dev-preview-btn.js,
trang bài viết, dark mode. Đăng lại artifact claude.ai chỉ khi được giao và có quyền sửa.

BÁO CÁO: file đã sửa, số vùng đổi theo trang, luồng đã thử, điều chưa xác minh.
```
