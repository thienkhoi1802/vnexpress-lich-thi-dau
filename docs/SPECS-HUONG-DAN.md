# Cách đọc và sửa tài liệu đặc tả

Dự án có hai cách xem đặc tả cho các trang Lịch thi đấu, Giải, Đội và Trận. Tài liệu đầy đủ mô tả các yêu cầu của sản phẩm. Công cụ Specs cho xem yêu cầu của từng vùng ngay trên trang. Khi hành vi thay đổi, cập nhật cả hai nơi.

## 1. Tài liệu đầy đủ

- **Bản gốc là `docs/specs-lich-thi-dau.html`.** Mở thẳng tệp HTML này để đọc. Bản trên claude.ai được đăng từ tệp này.
- Bản đăng: https://claude.ai/artifact/JTKxZtV88czQjKYTFzsooJ (có thể nhảy thẳng tới mục, vd `#chi-tiet-doi`).
- Cấu trúc: `<section class="sec" id="...">` là từng phần; `<article class="req" id="XX-nn">` là một yêu cầu (LTD = Lịch, LG = Giải, TM = Đội, MD = Trận, RL = cột trái, FAV = yêu thích, CH = bộ lọc, VDS, DEV…); rủi ro nằm ở bảng `<tr id="R-nn">`. Mỗi yêu cầu có: mô tả, bảng luật, **Tiêu chí chấp nhận**, và khối `<details class="dev">` (tham chiếu file:dòng cho DEV).
- Giữ ID để các liên kết cũ vẫn mở đúng mục. Khi xử lý xong một rủi ro, cập nhật trạng thái và giữ mục đó để tra lại. Khi mã nguồn thay đổi, cập nhật số dòng trong mục Cho DEV. Viết ngày theo dạng `17/11/2026`.
- **Mục 17 “Đặc tả theo từng vùng”** (`#theo-vung`) lấy nội dung từ `public/js/dev-specs-data.js`. Mỗi vùng có ID dạng `vung-{trang}-{key}`. Để cập nhật phần giữa hai dấu `specs-regions:start/end`, sửa dữ liệu rồi chạy `node scripts/specs-doc-sync.mjs`.

### Mở tài liệu trên máy
```bash
open docs/specs-lich-thi-dau.html        # mở thẳng file, không cần server
```
Mở tệp trực tiếp, không cần chạy `npm start`. Đường dẫn `/docs/...` trên Vercel trả 404 theo cấu hình.

### Sửa và đăng lại tài liệu

- Sửa `docs/specs-lich-thi-dau.html` trên máy, rồi chạy `git diff --check`.
- Để đăng lại lên claude.ai, AI cần công cụ Artifact và tài khoản cần quyền sửa. Dùng `read` để đọc bản đang đăng, rồi dùng `publish` với cùng `url` và lấy nội dung từ tệp trên máy. Gọi `publish` riêng một lượt để bộ lọc chấp nhận. Nếu thiếu quyền, báo người dùng đăng lại từ tệp đã sửa.
- Bản trên claude.ai không tự cập nhật tệp trên máy. Sửa tệp trên máy trước khi đăng. Nếu bản trên claude.ai đã được sửa, gộp những thay đổi đó vào tệp trước khi tiếp tục.

## 2. Xem từng vùng ngay trên trang

Bấm Specs rồi đưa chuột lên phần muốn xem để nhận diện vùng. Bấm vùng đó để mở đặc tả ngay trên trang.

- Nút Specs hiện mặc định trên máy và trên trang đang phục vụ bạn đọc. Thêm `?specs=0` vào địa chỉ để ẩn nút. Dùng `Alt+S` để bật hoặc tắt, `Esc` để đóng, `P` để mở danh sách trang và ←/→ để chuyển vùng. Để mở thẳng một vùng, dùng `?spec=<key|ID>`, ví dụ `?spec=tran` hoặc `?spec=LTD-03`.
- Chế độ soi chỉ bật khi bấm nút Specs, dùng phím tắt hoặc mở liên kết sâu.
- Khi đang soi, bấm nút lịch để mở bộ lọc Ngày, Tuần, Vòng cùng bảng Specs LTD-12. Đóng bộ lọc vẫn giữ bảng Specs.
- **File:**
  - `public/js/dev-specs-data.js`: **dữ liệu** `window.VNE_SPECS` (doc, updated, risks, pages[] → regions[]). Mỗi vùng: `key`, `sel` (CSS selector), `tab` (nếu nằm trong tab khác), `name`, `id` (khớp mã trong tài liệu), `status` (`ok` | `sim` giả lập | `hidden` | `bug`), `what`, `topicSummary { overview, display, rule }` (bullet ý chính), `display` / `detail` (các mục Xem thêm của Hiển thị / Quy tắc, mỗi mục `{ title, items }`), `mobile`, `risks`, `code`. Liên kết viết `a('nhãn', '/đường-dẫn')`.
  - `public/js/dev-specs.js`: logic (soi vùng, ghim số, bảng đặc tả, chuyển tab, dock panel, mobile bottom sheet). Không dùng innerHTML.
  - `public/css/dev-specs.css`: giao diện, dùng token VDS.
  - Nạp bằng đoạn script inline ở cuối `index.html`, `league-detail.html`, `team-detail.html`, `match-detail.html` (trước loader của `dev-preview-btn.js`).
- Khi đổi giao diện, selector hoặc hành vi, cập nhật vùng tương ứng trong `dev-specs-data.js` và yêu cầu trong tài liệu đầy đủ. Selector cũ có thể khiến công cụ báo “Không thấy trên màn hình”. Tăng `?v=` của từng tệp đã sửa trong cả 4 trang HTML.
- Hiện có 179 vùng: 35 Lịch/Kết quả/Live, 48 Giải, 56 Đội, 40 Trận. Vùng con có thể dùng selector `:has()`, ví dụ box tóm tắt trận. Popup chỉ khớp khi ở trạng thái phù hợp, như `dialog[open]`.
- Khối dùng chung viết một lần trong `SH` (vd `SH.dayStrip('giai', true)`, `SH.tmStand()`), vùng dùng `block(SH.x(), { key, sel, tab, id, status })`. Trường `shared` hiện nhãn **Dùng chung** và dòng “Cách dùng trên các trang”. Luồng tính năng lớn khai báo trong `FLOWS[trang][key]` (mục `flow: true` hiển thị các bước đánh số); ghi chú dùng chung cho vùng cũ ở `SHARED_BY_KEY` / `SHARED_NOTES`.
- Bảng “Trang này” xếp các vùng theo tab (`TAB_NAMES` trong dev-specs.js). Tra [báo cáo kiểm kê](SPECS-KIEM-KE.md) và [danh sách phần tử](SPECS-ELEMENTS.tsv) để tìm mẫu HTML, vùng con và nút bắt đầu thao tác.
- Hàm `regionTopics()` hiển thị ba mục Tổng quan, Hiển thị và Quy tắc. Nếu vùng có phần Xem thêm, dùng `?spec=<key>&spec-detail=rule` cho Quy tắc hoặc `spec-detail=display` cho Hiển thị để mở thẳng. Đặc tả của hộp thoại do trình duyệt quản lý nằm bên trong hộp đang mở để người đọc vẫn nhìn thấy và thao tác được.
- Minh họa lựa chọn bằng bảng `{ title, columns, items }`, mỗi hàng có cùng số ô với hàng tiêu đề. Dùng `flow: true` cho kịch bản cần làm theo thứ tự, và ghi kết quả mong đợi ngay ở bước kiểm.
- Mỗi tham chiếu `code` bắt đầu bằng tên file có thật. `sourcePath()` suy ra đường dẫn trong repo, rồi mục **Cho DEV** dựng liên kết GitHub và nút chép tham chiếu. Liên kết Git ghim vào commit đã đẩy nên mã local mới hơn có thể khác. Nguồn API nên dùng URL có tham số mẫu để mở được ngay.

## 3. Cách viết nội dung

- **Tổng quan** nói vùng này giúp người đọc làm gì. **Hiển thị** mô tả những gì người đọc thấy. **Quy tắc** cho biết trang làm gì khi người đọc thao tác hoặc khi có điều kiện cụ thể.
- Mỗi gạch đầu dòng nêu một ý. Gộp điều kiện, thao tác và kết quả của cùng một việc. Tách các thao tác độc lập thành gạch riêng.
- Với một khối giao diện, phần **Hiển thị** ghi nhãn thật và biểu tượng, rồi mô tả bố cục từ ngoài vào trong theo thứ tự đọc. Dẫn đến vùng hoặc mục Xem thêm mô tả các trạng thái liên quan, nếu đã có.
- Đặt quy tắc ở đúng vùng hoặc chế độ áp dụng. Ví dụ, thứ tự của Live nằm trong đặc tả Live ở **Tab chế độ**, còn Trận nổi bật mô tả cách xếp trong Lịch thi đấu và Kết quả.
- Với thao tác nhiều bước, nêu rõ ai làm, làm khi nào và thấy gì tiếp theo.
- Giữ đúng nhãn giao diện, mã, liên kết, số liệu, điều kiện và ngoại lệ. Giải thích thuật ngữ ở nơi cần dùng. Ghi rõ trường hợp chưa xác minh.
- Đọc lại phần Specs mà chưa mở mục **Cho DEV**. Người đọc cần trả lời được phần tử nằm ở đâu, dùng để làm gì, khi nào hiện và khi nào đổi. Giải nghĩa chữ viết tắt ngay lần đầu hoặc gắn liên kết có nhãn rõ đến mục tài liệu gốc. Đặt tên biến, trường dữ liệu và chi tiết triển khai trong **Cho DEV**.

## 4. Việc cần nhớ
- Hai lớp Specs lấy cùng mã (`LTD-03`, `R-22`…). Thêm mã mới ở tài liệu thì thêm vùng/rủi ro tương ứng ở `dev-specs-data.js`.
- Trận "đang đá" và dữ liệu giả lập chỉ ở môi trường không phải production (`matchDemoEnabled`).
- Lỗi đã biết, chưa sửa: R-22 (tin liên quan trang trận lọc theo chuỗi con), R-23 (mùa giải 2025/2026 vs 2026/2027), R-24 (vị trí thông báo lọc, phần popup rỗng đã sửa), R-16/R-17 (bài tường thuật mẫu hiện nhầm trận), R-21 (số 0 đầu ngày ở trang đội).

## 5. Mẫu CH-10 và chỉ dẫn khi thêm trang

**Trạng thái 18/11/2026:** lượt trước đã chi tiết hóa 144 vùng. Sau lượt bổ sung, công cụ có 179 vùng. Dùng chỉ dẫn dưới đây khi thêm trang mới. Để tiếp tục với các vùng hiện có, xem “Prompt tiếp tục Specs” trong `PROMPT_TIEP_TUC.md`.

Mở [đặc tả phần đầu trang CH-10](http://localhost:3001/ket-qua?spec=header). Ba mục Tổng quan, Hiển thị và Quy tắc nằm theo chiều dọc. Mỗi mục có danh sách ý chính. Từ 900 px, nút Xem thêm của Hiển thị và Quy tắc mở phần minh họa hoặc diễn giải ở bên phải. Màn hình hẹp mở nội dung tại chỗ và có nút đóng. `regionTopics()` hiển thị danh sách và `showDetail()` mở phần Xem thêm.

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
breakpoint. Viết Quy tắc theo điều kiện, thao tác, phản hồi, nguồn dữ liệu,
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
