# Hướng dẫn Specs (dành cho AI và DEV tiếp nhận)

Dự án có **hai** lớp Specs cùng mô tả trang Lịch thi đấu, Giải, Đội, Trận. Hai lớp phải khớp nhau; khi sửa hành vi sản phẩm thì sửa cả hai.

## 1. Specs bản đầy đủ (tài liệu)

- **File nguồn duy nhất: `docs/specs-lich-thi-dau.html`** (HTML tĩnh, tự đủ, không cần build). Đây là bản gốc; artifact trên claude.ai chỉ là bản đăng từ file này.
- Bản đăng: https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ (có thể nhảy thẳng tới mục, vd `#chi-tiet-doi`).
- Cấu trúc: `<section class="sec" id="...">` là từng phần; `<article class="req" id="XX-nn">` là một yêu cầu (LTD = Lịch, LG = Giải, TM = Đội, MD = Trận, RL = cột trái, FAV = yêu thích, CH = bộ lọc, VDS, DEV…); rủi ro nằm ở bảng `<tr id="R-nn">`. Mỗi yêu cầu có: mô tả, bảng luật, **Tiêu chí chấp nhận**, và khối `<details class="dev">` (tham chiếu file:dòng cho DEV).
- Quy ước khi sửa: giữ nguyên id đã có (nơi khác link tới); rủi ro đã sửa thì đổi trạng thái chứ không xoá; số dòng code trong khối DEV cần cập nhật khi code đổi; ngày dạng `17/11/2026`.
- **Mục 17 “Đặc tả theo vùng soi”** (`#theo-vung`, mỗi vùng có id `vung-{trang}-{key}`) được sinh từ `public/js/dev-specs-data.js`. Không sửa tay phần giữa hai dấu `specs-regions:start/end`; sửa dữ liệu rồi chạy `node scripts/specs-doc-sync.mjs`.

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

- **Bật:** nút Specs hiện mặc định trên localhost và production. Thêm `?specs=0` để ẩn công cụ ở URL đang xem. Phím `Alt+S` bật/tắt, `Esc` đóng, `P` mở danh sách trang, ←/→ chuyển vùng. Liên kết sâu: `?spec=<key|ID>`, vd `?spec=tran` hoặc `?spec=LTD-03`.
- Chế độ soi chỉ bật khi bấm nút Specs, dùng phím tắt hoặc mở liên kết sâu.
- **File:**
  - `public/js/dev-specs-data.js`: **dữ liệu** `window.VNE_SPECS` (doc, updated, risks, pages[] → regions[]). Mỗi vùng: `key`, `sel` (CSS selector), `tab` (nếu nằm trong tab khác), `name`, `id` (khớp mã trong tài liệu), `status` (`ok` | `sim` giả lập | `hidden` | `bug`), `what`, `topicSummary { overview, display, rule }` (bullet ý chính), `display` / `detail` (các mục Xem thêm của Hiển thị / Rule, mỗi mục `{ title, items }`), `mobile`, `risks`, `code`. Liên kết viết `a('nhãn', '/đường-dẫn')`.
  - `public/js/dev-specs.js`: logic (soi vùng, ghim số, bảng đặc tả, chuyển tab, dock panel, mobile bottom sheet). Không dùng innerHTML.
  - `public/css/dev-specs.css`: giao diện, dùng token VDS.
  - Nạp bằng đoạn script inline ở cuối `index.html`, `league-detail.html`, `team-detail.html`, `match-detail.html` (trước loader của `dev-preview-btn.js`).
- **Khi đổi UI/selector/hành vi:** cập nhật vùng tương ứng trong `dev-specs-data.js` (selector đổi thì vùng báo "không thấy"), và cập nhật tài liệu mục 1; tăng `?v=` của ba file trong 4 trang HTML nếu sửa chúng.
- Hiện có 144 vùng: 24 Lịch/Kết quả/Live, 40 Giải, 48 Đội, 32 Trận; tất cả dùng mẫu danh sách CH-10 (18/11/2026, lượt 3). Vùng con của khối động có thể dùng selector `:has()` (vd box tóm tắt trận).
- Khối dùng chung viết một lần trong `SH` (vd `SH.dayStrip('giai', true)`, `SH.tmStand()`), vùng dùng `block(SH.x(), { key, sel, tab, id, status })`. Trường `shared` hiện nhãn **Dùng chung** và dòng “Chung / riêng”. Luồng tính năng lớn khai báo trong `FLOWS[trang][key]` (mục `flow: true` hiển thị các bước đánh số); ghi chú dùng chung cho vùng cũ ở `SHARED_BY_KEY` / `SHARED_NOTES`.
- Bảng “Trang này” nhóm vùng theo tab (`TAB_NAMES` trong dev-specs.js). Xem [báo cáo kiểm kê](SPECS-KIEM-KE.md) và [danh sách phần tử](SPECS-ELEMENTS.tsv) để rà cả mẫu, vùng con và điểm vào thao tác.
- Renderer: `regionTopics()` trong `dev-specs.js` dựng danh sách cho mọi vùng có `topicSummary`; Xem thêm chỉ hiện khi vùng có `display` hoặc `detail`, mở bằng `showDetail()`. Minh hoạ logo/icon chỉ dùng cho Header CH-10.

## 3. Việc cần nhớ
- Hai lớp Specs lấy cùng mã (`LTD-03`, `R-22`…). Thêm mã mới ở tài liệu thì thêm vùng/rủi ro tương ứng ở `dev-specs-data.js`.
- Trận "đang đá" và dữ liệu giả lập chỉ ở môi trường không phải production (`matchDemoEnabled`).
- Lỗi đã biết, chưa sửa: R-22 (tin liên quan trang trận lọc theo chuỗi con), R-23 (mùa giải 2025/2026 vs 2026/2027), R-24 (vị trí thông báo lọc, phần popup rỗng đã sửa), R-16/R-17 (bài tường thuật mẫu hiện nhầm trận), R-21 (số 0 đầu ngày ở trang đội).

## 4. Mẫu CH-10 và prompt cho lượt chuẩn hóa

**Trạng thái 18/11/2026:** đã chuẩn hóa và chi tiết hóa 144 vùng. Prompt dưới đây dùng khi thêm trang mới; để làm tiếp Specs hiện có, dùng “Prompt tiếp tục Specs” trong `PROMPT_TIEP_TUC.md`.

Mở [Header CH-10](http://localhost:3001/ket-qua?spec=header). Nội dung đang dùng ba mục Tổng quan, Hiển thị và Rule trên một danh sách dọc. Mỗi mục có bullet ý chính. Tổng quan đủ ngắn để đọc tại chỗ. Xem thêm của Hiển thị và Rule mở minh họa hoặc logic chi tiết bên phải từ 900 px. Khung hẹp dùng cùng vị trí và có nút đóng. Hiện cách dựng danh sách nằm trong `headerTopics()`, bảng mở rộng dùng chung qua `showDetail()`.

Có thể giao nguyên khối sau khi cần thực hiện.

```text
Chuẩn hóa toàn bộ Specs bóng đá theo Header CH-10.

Đọc HANDOFF.md, AGENTS.md, hướng dẫn này và báo cáo SPECS-KIEM-KE.md.
Dùng graphify query trước khi tra mã. Duyệt SPECS-ELEMENTS.tsv theo trang,
template, ID, selector và hành động để rà phần tử con. Mốc kiểm kê là 63
vùng, 187 template và 2.440 phần tử HTML. Đối chiếu chênh lệch với mã hiện tại.

Tái sử dụng renderer bảng chi tiết đang có và tổng quát hóa danh sách
Header. Giữ Header CH-10 làm mẫu đã duyệt. Mỗi vùng có Tổng quan, Hiển thị
và Rule dạng danh sách, với các ý chính đọc được ngay. Chỉ dùng Xem thêm
khi có minh họa, nhiều nhánh logic, trạng thái hoặc tài liệu chuyên sâu.
Giữ luồng mở chi tiết cạnh danh sách trên desktop và nút đóng trên mobile.

Tra HTML, CSS, JS, server/API để ghi đủ thành phần, vị trí, thứ tự và
breakpoint. Viết Rule theo điều kiện, thao tác, phản hồi, nguồn dữ liệu,
quy tắc chọn/xếp, fallback và trạng thái tải/rỗng/lỗi khi có. Ghi dữ liệu
demo và điều chưa xác minh. Thêm link thử, link nguồn cho DEV và tiêu chí
chấp nhận. Với mã hoặc template chưa có vùng soi riêng, quyết định mô tả
trong vùng cha hay tách vùng theo nhu cầu soi và kiểm độc lập, rồi ghi vào
bảng kiểm kê.

Chạy theo thứ tự Lịch/Kết quả/Live, Giải, Đội, Trận. Ưu tiên xác minh
LTD-08, Tài khoản, Thông báo, popup tìm/lọc, nhắc lịch và tab Thông tin
trận. Giữ key, mã thành phần và liên kết sâu đang dùng. Đồng bộ
public/js/dev-specs-data.js với docs/specs-lich-thi-dau.html. Giới hạn diff
vào lớp Specs, loader và tài liệu. Cập nhật phiên bản đúng tài nguyên sửa.

Trước khi giao, đối chiếu từng vùng và mẫu với kiểm kê. Chạy node --check,
git diff --check và graphify update . Kiểm desktop/mobile, các trạng thái
trận và link thử bằng mẫu phù hợp. Báo số vùng đã cập nhật theo trang,
vùng mới hoặc gộp, và trạng thái còn thiếu dữ liệu để kiểm.
```
