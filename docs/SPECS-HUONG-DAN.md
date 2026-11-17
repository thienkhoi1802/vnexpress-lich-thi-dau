# Hướng dẫn Specs (dành cho AI và DEV tiếp nhận)

Dự án có **hai** lớp Specs cùng mô tả trang Lịch thi đấu, Giải, Đội, Trận. Hai lớp phải khớp nhau; khi sửa hành vi sản phẩm thì sửa cả hai.

## 1. Specs bản đầy đủ (tài liệu)

- **File nguồn duy nhất: `docs/specs-lich-thi-dau.html`** (HTML tĩnh, tự đủ, không cần build). Đây là bản gốc; artifact trên claude.ai chỉ là bản đăng từ file này.
- Bản đăng: https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ (có thể nhảy thẳng tới mục, vd `#chi-tiet-doi`).
- Cấu trúc: `<section class="sec" id="...">` là từng phần; `<article class="req" id="XX-nn">` là một yêu cầu (LTD = Lịch, LG = Giải, TM = Đội, MD = Trận, RL = cột trái, FAV = yêu thích, CH = bộ lọc, VDS, DEV…); rủi ro nằm ở bảng `<tr id="R-nn">`. Mỗi yêu cầu có: mô tả, bảng luật, **Tiêu chí chấp nhận**, và khối `<details class="dev">` (tham chiếu file:dòng cho DEV).
- Quy ước khi sửa: giữ nguyên id đã có (nơi khác link tới); rủi ro đã sửa thì đổi trạng thái chứ không xoá; số dòng code trong khối DEV cần cập nhật khi code đổi; ngày dạng `17/11/2026`.

### Chạy / xem local
```bash
open docs/specs-lich-thi-dau.html        # mở thẳng file, không cần server
```
Không cần `npm start`. (File không được Vercel phục vụ: `/docs/...` trả 404, đúng ý.)

### AI khác có sửa được không?
- **Sửa file local: được, luôn luôn.** Sửa `docs/specs-lich-thi-dau.html` bằng Edit rồi `git diff --check`.
- **Đăng lại lên claude.ai:** chỉ làm được khi AI đó có công cụ Artifact **và** tài khoản có quyền sửa (người sở hữu, hoặc được chia sẻ quyền sửa). Cách làm: đọc artifact (`read`) rồi publish cùng `url` trên với file local làm nguồn; gọi publish **một mình**, không kèm lệnh khác trong cùng lượt (bộ lọc sẽ từ chối). Không có quyền thì để nguyên file local và báo người dùng đăng lại.
- Artifact không tự đồng bộ ngược về file: **luôn sửa file local trước, đăng sau**. Nếu người dùng sửa trực tiếp trên claude.ai, đọc artifact và gộp về file local trước khi làm tiếp.

## 2. Specs trên giao diện (công cụ DEV, hover ra đặc tả)

Mục đích: DEV rê chuột hoặc bấm vào một khối/trang/khu vực để xem đặc tả đúng khối đó, ngay trên trang thật.

- **Bật:** localhost tự bật; nơi khác thêm `?specs=1` vào URL (nhớ trong localStorage `vne_dev_specs`), tắt bằng `?specs=0`. Phím `Alt+S` bật/tắt, `Esc` đóng, `P` mở danh sách trang, ←/→ chuyển vùng. Liên kết sâu: `?spec=<key|ID>`, vd `?spec=tran` hoặc `?spec=LTD-03`.
- Production có công cụ này nhưng **chỉ hiện khi có `?specs=1`**; người đọc thường không tải file nào.
- **File:**
  - `public/js/dev-specs-data.js`: **dữ liệu** `window.VNE_SPECS` (doc, updated, risks, pages[] → regions[]). Mỗi vùng: `key`, `sel` (CSS selector), `tab` (nếu nằm trong tab khác), `name`, `id` (khớp mã trong tài liệu), `status` (`ok` | `sim` giả lập | `hidden` | `bug`), `what`, `rules`, `mobile`, `data`, `risks`, `code`.
  - `public/js/dev-specs.js`: logic (soi vùng, ghim số, bảng đặc tả, chuyển tab, dock panel, mobile bottom sheet). Không dùng innerHTML.
  - `public/css/dev-specs.css`: giao diện, dùng token VDS.
  - Nạp bằng đoạn script inline ở cuối `index.html`, `league-detail.html`, `team-detail.html`, `match-detail.html` (trước loader của `dev-preview-btn.js`).
- **Khi đổi UI/selector/hành vi:** cập nhật vùng tương ứng trong `dev-specs-data.js` (selector đổi thì vùng báo "không thấy"), và cập nhật tài liệu mục 1; tăng `?v=` của ba file trong 4 trang HTML nếu sửa chúng.
- Hiện có 17 vùng Lịch, 13 Giải, 13 Đội, 18 Trận.

## 3. Việc cần nhớ
- Hai lớp Specs lấy cùng mã (`LTD-03`, `R-22`…). Thêm mã mới ở tài liệu thì thêm vùng/rủi ro tương ứng ở `dev-specs-data.js`.
- Trận "đang đá" và dữ liệu giả lập chỉ ở môi trường không phải production (`matchDemoEnabled`).
- Lỗi đã biết, chưa sửa: R-22 (tin liên quan trang trận lọc theo chuỗi con), R-23 (mùa giải 2025/2026 vs 2026/2027), R-24 (chip yêu thích “…” mở popup rỗng), R-16/R-17 (bài tường thuật mẫu hiện nhầm trận), R-21 (số 0 đầu ngày ở trang đội).
