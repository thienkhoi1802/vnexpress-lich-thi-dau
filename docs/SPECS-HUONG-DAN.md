# Cách đọc và sửa tài liệu đặc tả

Dự án có hai cách xem đặc tả cho các trang Lịch thi đấu, Giải, Đội và Trận. Tài liệu đầy đủ mô tả các yêu cầu của sản phẩm. Công cụ Specs cho xem yêu cầu của từng vùng ngay trên trang. Khi hành vi thay đổi, cập nhật cả hai nơi.

### Đọc thử một vùng trên cả hai thiết bị

Mở [Chọn giải đấu](http://localhost:3001/giai-dau/ngoai-hang-anh?spec=picker). Đọc **Hiển thị** để hình dung hộp nằm ở đâu. Chuyển sang **Mobile** để xem hộp mở từ đáy. Các ghi chú riêng cho điện thoại cũng hiện khi đọc Specs trên desktop.

- **DEV** mở **DEV · Thông tin kỹ thuật**, sao chép selector và tìm hàm trong bản đang chạy. Kích thước đang đo phụ thuộc khung xem và dữ liệu hiện tại. Khi dựng lại giao diện, dùng breakpoint của vùng và token trong CSS được dẫn.
- **QC** đọc **QC · Kiểm nhanh** rồi mở **Ca kiểm khác** khi cần. Mỗi ca cho biết cần chuẩn bị gì, bấm ở đâu và phải thấy gì. Mở bản chạy với `specs=0` khi cần bấm phần tử thật. Có thể chia sẻ liên kết mở thẳng ca kiểm bằng `spec-detail=qc`. [Ca kiểm Chọn giải đấu](http://localhost:3001/giai-dau/ngoai-hang-anh?spec=picker&spec-detail=qc)
- **Người duyệt luồng** mở mục có tên của sơ đồ dưới phần Quy tắc và QC. Ở khung hẹp, các lựa chọn xếp dọc. Chọn một nhánh để đọc từ đầu đến kết quả. [Luồng Nhắc lịch trên mẫu trận chưa đá](http://localhost:3001/tran-dau/barca-vs-villarreal-1570455?demo-state=upcoming&spec=add-calendar&spec-detail=flow)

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
- Khi bật Specs ở Lịch thi đấu, Kết quả, Live, Chi tiết giải, Chi tiết đội hoặc Chi tiết trận, bắt đầu từ **Đọc trước**. Đầu bảng ghi cấp đọc và vị trí của vùng. Dùng **Chuyển vùng Specs** để đến một cụm chính hoặc vùng phụ thuộc cụm đang xem. Các nút ở chân bảng đi theo thứ tự đọc của cấp hiện tại.
- Trong bảng của từng vùng, bấm **Đổi trạng thái** và chọn **Chưa review**, **Đang review** hoặc **Đã duyệt**. Trạng thái hiện trong danh sách vùng và được lưu cho từng vùng trên trình duyệt đang dùng.
- Đọc **Quy tắc** rồi **QC · Kiểm nhanh** nếu vùng có ca kiểm. Mở **Hiển thị và ví dụ**, **Quy tắc chi tiết** hoặc sơ đồ khi cần tra. Liên kết `?spec=…&spec-detail=display|rule|flow|qc` mở sẵn phần tương ứng.
- Chế độ Mobile trên máy tính đặt điện thoại giữa màn hình và bảng Specs bên phải khi đủ rộng. Trên điện thoại, bảng Specs mở từ đáy màn hình để vẫn thấy vùng đang soi phía trên.
- Khi đang soi, bấm nút lịch để mở bộ lọc Ngày, Tuần, Vòng cùng bảng Specs LTD-12. Đóng bộ lọc vẫn giữ bảng Specs.
- **File:**
  - `public/js/dev-specs-data.js`: **dữ liệu** `window.VNE_SPECS` (doc, updated, risks, pages[] → regions[]). Mỗi vùng: `key`, `sel` (CSS selector), `tab` (nếu nằm trong tab khác), `name`, `id` (khớp mã trong tài liệu), `status` (`ok` | `sim` giả lập | `hidden` | `bug`), `what`, `topicSummary { overview, display, rule }` (ý chính), `ruleTable` (bảng quy tắc nếu cần), `acceptance` (điều kiện, thao tác, kết quả), `display` / `detail` (các mục Xem thêm của Hiển thị / Quy tắc, mỗi mục `{ title, items }`), `mobile`, `risks`, `code`. Liên kết viết `a('nhãn', '/đường-dẫn')`.
  - `public/js/dev-specs.js`: logic (soi vùng, ghim số, bảng đặc tả, chuyển tab, dock panel, mobile bottom sheet). Không dùng innerHTML.
  - `public/css/dev-specs.css`: giao diện, dùng token VDS.
  - Nạp bằng đoạn script inline ở cuối `index.html`, `league-detail.html`, `team-detail.html`, `match-detail.html` (trước loader của `dev-preview-btn.js`).
- Khi đổi giao diện, selector hoặc hành vi, cập nhật vùng tương ứng trong `dev-specs-data.js` và yêu cầu trong tài liệu đầy đủ. Selector cũ có thể khiến công cụ báo “Không thấy trên màn hình”. Tăng `?v=` của từng tệp đã sửa trong cả 4 trang HTML.
- Xem số vùng hiện tại trong mục “Đặc tả theo từng vùng” của tài liệu đầy đủ. Vùng con có thể dùng selector `:has()`, ví dụ box tóm tắt trận. Popup chỉ khớp khi ở trạng thái phù hợp, như `dialog[open]`.
- Khối dùng chung viết một lần trong `SH` (vd `SH.dayStrip('giai', true)`, `SH.tmStand()`), vùng dùng `block(SH.x(), { key, sel, tab, id, status })`. Trường `shared` ghi cách dùng chung trong mục **Thông tin kỹ thuật**. Luồng tính năng lớn khai báo trong `FLOWS[trang][key]` (mục `flow: true` hiển thị các bước đánh số); ghi chú dùng chung cho vùng cũ ở `SHARED_BY_KEY` / `SHARED_NOTES`.
- Bảng “Trang này” xếp các vùng theo tab (`TAB_NAMES` trong dev-specs.js). Tra [báo cáo kiểm kê](SPECS-KIEM-KE.md) và [danh sách phần tử](SPECS-ELEMENTS.tsv) để tìm mẫu HTML, vùng con và nút bắt đầu thao tác.
- Hàm `regionTopics()` đặt Quy tắc và QC ở đầu. Hiển thị, ngoại lệ, sơ đồ và điều hướng mở ngay trong bảng. Tóm tắt cụm nằm ở danh sách Đọc trước. Đặc tả của hộp thoại do trình duyệt quản lý nằm bên trong hộp đang mở để người đọc vẫn nhìn thấy và thao tác được.
- Mẫu tương tác **Xem từng bước chọn vòng** nằm trong vùng Tuỳ chọn xem. Bấm nút để thao tác trực tiếp với nút lịch, tab Vòng, bộ chọn giải và danh sách vòng. Hướng dẫn tự chuyển bước theo trạng thái của trang.
- Dùng sơ đồ cấu tạo trong **Hiển thị** khi một vùng có nhiều phần dễ nhầm. Đặt phần minh họa ở giữa hoặc theo từng hàng và nối nhãn ngắn vào đúng bộ phận bằng nét đứt. Dùng tên thật như Logo, Tên giải, Nút theo dõi. Ghi điều kiện và kết quả thao tác ở **Quy tắc**.
- Sơ đồ lấy dữ liệu từ `anatomyByPage` trong `dev-specs-data.js`. Mỗi bộ phận có tên, chú thích và nội dung mẫu. Khi có selector, dùng nội dung từ vùng đang soi. Với hộp thoại xếp dọc hoặc các trạng thái khác nhau, dùng `{ vertical: true, parts: [...] }` và thêm `caption` nếu cần phân biệt trạng thái.
- Minh họa lựa chọn bằng bảng `{ title, columns, items }`, mỗi hàng có cùng số ô với hàng tiêu đề. Dùng `flow: true` cho kịch bản cần làm theo thứ tự, và ghi kết quả mong đợi ngay ở bước kiểm.
- Mỗi tham chiếu `code` bắt đầu bằng tên file có thật. `sourcePath()` suy ra đường dẫn trong repo, rồi mục **Thông tin kỹ thuật** dựng liên kết GitHub và nút chép tham chiếu. Liên kết Git ghim vào commit đã đẩy nên mã local mới hơn có thể khác. Nguồn API nên dùng URL có tham số mẫu để mở được ngay.

## 3. Cách viết nội dung

- Đưa điều kiện và phản hồi chính vào **Quy tắc**. Dùng bảng ngắn khi cần so các tab hoặc trạng thái. Nếu hành vi đã chốt khác bản đang chạy, ghi chênh lệch cạnh quy tắc.
- Đặt ca chính trong **QC · Kiểm nhanh** ngay sau Quy tắc. Giữ ca biên trong **Ca kiểm khác**. Mỗi ca ghi điều kiện, thao tác và kết quả nhìn thấy.
- Dùng câu Tổng quan khi cần giải thích mục đích. Giữ nhãn, trạng thái và bố cục trong **Hiển thị và ví dụ**. Lược các câu đã có trong Quy tắc hoặc có vùng riêng để tra.
- Mỗi gạch đầu dòng nêu một ý. Gộp điều kiện, thao tác và kết quả của cùng một việc. Tách các thao tác độc lập thành gạch riêng.
- Khi nhắc đến vùng Specs khác, mô tả hành vi hoặc trạng thái đang xem trước, rồi gắn liên kết vào tên vùng hoặc phần mở rộng. Dùng URL mở đúng trang, tab và `?spec=<key>`. Nếu một tên có nhiều đích, viết liên kết theo ngữ cảnh cụ thể.
- Vẽ sơ đồ cho thao tác nhiều bước có lựa chọn làm đổi cách thực hiện. Đặt một sơ đồ tại vùng bắt đầu và dẫn từ các vùng liên quan bằng `?spec=<key>&spec-detail=flow`. Ghi điều kiện bắt đầu, kết quả và cách xử lý khi người đọc dừng giữa chừng.
- Với một khối giao diện, phần **Hiển thị** ghi nhãn thật và biểu tượng, rồi mô tả bố cục từ ngoài vào trong theo thứ tự đọc. Dẫn đến vùng hoặc mục Xem thêm mô tả các trạng thái liên quan, nếu đã có.
- Đặt quy tắc ở đúng vùng hoặc chế độ áp dụng. Ví dụ, thứ tự của Live nằm trong đặc tả Live ở **Tab chế độ**, còn Trận nổi bật mô tả cách xếp trong Lịch thi đấu và Kết quả.
- Với thao tác nhiều bước, nêu rõ ai làm, làm khi nào và thấy gì tiếp theo.
- Giữ đúng nhãn giao diện, mã, liên kết, số liệu, điều kiện và ngoại lệ. Giải thích thuật ngữ ở nơi cần dùng. Ghi rõ trường hợp chưa xác minh.
- Trước khi lưu, tự hỏi “Người đọc lần đầu có hiểu câu này không?”. Bỏ nhãn và câu lặp, gộp phần giới thiệu vào Tổng quan, viết rõ người đọc thấy gì và làm được gì. Người đọc cần hiểu vùng nằm ở đâu, dùng để làm gì, khi nào hiện và khi nào đổi. Giải nghĩa chữ viết tắt ngay lần đầu. Đưa tên biến, trường dữ liệu và chi tiết triển khai vào mục **Thông tin kỹ thuật** hoặc **Xem thêm** khi cần tra.

## 4. Việc cần nhớ
- Hai lớp Specs lấy cùng mã (`LTD-03`, `R-22`…). Thêm mã mới ở tài liệu thì thêm vùng/rủi ro tương ứng ở `dev-specs-data.js`.
- Trận "đang đá" và dữ liệu giả lập chỉ ở môi trường không phải production (`matchDemoEnabled`).
- Lỗi đã biết, chưa sửa: R-22 (tin liên quan trang trận lọc theo chuỗi con), R-23 (mùa giải 2025/2026 vs 2026/2027), R-24 (vị trí thông báo lọc, phần popup rỗng đã sửa), R-16/R-17 (bài tường thuật mẫu hiện nhầm trận), R-21 (số 0 đầu ngày ở trang đội).

## 5. Mẫu CH-10 và chỉ dẫn khi thêm trang

**Trạng thái 18/11/2026:** lượt trước đã chi tiết hóa 144 vùng. Sau lượt bổ sung, công cụ có 179 vùng. Dùng chỉ dẫn dưới đây khi thêm trang mới. Để tiếp tục với các vùng hiện có, xem “Prompt tiếp tục Specs” trong `PROMPT_TIEP_TUC.md`.

Mở [LTD-16](http://localhost:3001/lich-thi-dau?spec=match-order) để xem bảng quy tắc và ca QC ở đầu. Mở [CH-10](http://localhost:3001/ket-qua?spec=header&spec-detail=display) để xem mẫu cấu tạo. Các phần mở rộng nằm trong cùng bảng Specs trên desktop và mobile.

Có thể giao nguyên khối sau khi cần thực hiện.

```text
Chuẩn hóa toàn bộ Specs bóng đá theo Header CH-10.

Đọc HANDOFF.md, AGENTS.md, hướng dẫn này và báo cáo SPECS-KIEM-KE.md.
Dùng graphify query trước khi tra mã. Duyệt SPECS-ELEMENTS.tsv theo trang,
template, ID, selector và hành động để rà phần tử con. Mốc kiểm kê là 63
vùng, 187 template và 2.440 phần tử HTML. Đối chiếu chênh lệch với mã hiện tại.

Tái sử dụng renderer bảng chi tiết đang có và tổng quát hóa danh sách
Header. Dùng LTD-16 làm mẫu thứ tự đọc và CH-10 làm mẫu Hiển thị.
Đặt Quy tắc và ca QC chính ở đầu bảng. Dùng bảng cho các tab hoặc trạng thái, thêm
sơ đồ khi lựa chọn làm đổi bước tiếp theo. Giữ mẫu hiển thị và chi tiết kỹ thuật
trong phần mở rộng ngay tại vùng.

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

## 6. Quy trình phối hợp các skill khi chỉnh Specs

Agent đọc [skill specs-handoff](../.codex/skills/specs-handoff/SKILL.md) để chọn cách viết, rà soát hoặc vẽ taskflow. Bảng dưới đây mô tả cách áp dụng trong dự án.

Chọn theo vùng hoặc luồng người dùng. Với một ghi chú nhỏ, đối chiếu đúng phần được đánh dấu, sửa câu hoặc link và kiểm đích. Với một luồng nhiều trạng thái, rà từ điểm bắt đầu đến kết quả, kể cả bước hủy và trường hợp thất bại. VDS 0.5.0 và các quy tắc riêng trong `AGENTS.md` là căn cứ cho các quyết định của dự án.

| Bước | Skill | Việc cần làm và kết quả cần có |
| --- | --- | --- |
| 1. Xác định vùng và nguồn | `graphify`, `ponytail` | Bắt đầu từ URL, `spec`, selector hoặc tên vùng. Xác định trang, tab, trạng thái và các vùng liên quan. Dùng Graphify để tìm template, CSS đang áp dụng và nơi xử lý tương tác. Đối chiếu yêu cầu đã chốt với code và bản chạy nếu cần. |
| 2. Mô tả cấu tạo và trạng thái | `design:design-handoff` | Chọn đúng phần cần bàn giao. Thêm sơ đồ cấu tạo khi khó nhận biết các bộ phận, mẫu theo trạng thái khi bố cục thay đổi, hoặc task flow khi có nhiều bước và lựa chọn. Với dữ liệu kỹ thuật, ghi token VDS, biến thể component, thuộc tính, cách đổi bố cục và số đo đã đối chiếu khi có ý nghĩa triển khai. |
| 3. Rút gọn câu chữ | `ux-writing-vi` | Dùng đúng nhãn trên màn hình. Nêu điều kiện, thao tác và kết quả bằng câu ngắn. Mô tả trạng thái ngay tại vùng, rồi mới dẫn tới Specs chi tiết hoặc bảng tra. Đọc lại như người chưa từng dùng trang. |
| 4. Rà cách sử dụng | `design:accessibility-review` | Dùng cho vùng có tương tác, sơ đồ mới hoặc thay đổi bố cục. Rà tên và vai trò của nút, thứ tự Tab, tiêu điểm khi mở/đóng hộp, khả năng đọc chú thích, độ tương phản và hiển thị trên màn hình hẹp theo VDS. Ghi rõ phần đã thử, ví dụ bàn phím, và phần chưa thử, ví dụ VoiceOver. |
| 5. Đối chiếu bản chạy | `design-qa-inspector` | So sánh Specs với bản đang chạy ở đúng trang, tab và trạng thái. Kiểm URL đích, nhãn thật, thứ tự hiển thị, bố cục và phản hồi sau thao tác. Nếu có chênh lệch, ghi mong đợi, thực tế và cách tái hiện. Đối chiếu quyết định đã chốt trước khi sửa mô tả hay giao diện. |
| 6. Đồng bộ và xác minh | Công cụ của dự án | Sửa đúng dữ liệu vùng, giữ key và ID liên kết. Khi đổi dữ liệu, chạy `node scripts/specs-doc-sync.mjs` để đồng bộ mục 17. Nếu sửa tài nguyên đang nạp trên trang, tăng `?v=` tương ứng. Kiểm cú pháp JS đã sửa và `git diff --check`. Cập nhật Graphify khi sửa code. |

### Design handoff còn dùng được ở đâu?

| Khi người đọc cần biết | Cách thể hiện trong Specs |
| --- | --- |
| Vùng này gồm những gì và mỗi phần nằm ở đâu? | **Hiển thị** dùng sơ đồ cấu tạo với mũi tên nét đứt. Chú thích nêu đúng bộ phận như logo, tên đội, giờ đá hoặc nút. Với vùng chỉ có một phần dễ nhận ra, một câu là đủ. |
| Bố cục đổi thế nào theo thiết bị hoặc dữ liệu? | **Hiển thị** thêm mẫu song song cho máy tính và điện thoại hoặc theo trạng thái. Nêu khác biệt nhìn thấy được trước. Ghi breakpoint thật của vùng và vị trí CSS ở **Thông tin kỹ thuật** khi cần tra. |
| Trang phản hồi thế nào sau khi bấm? | **Quy tắc** ghi điều kiện → thao tác → kết quả. Dùng bảng trạng thái cho tải, rỗng, lỗi, đang chọn hoặc vô hiệu hóa nếu vùng có các trạng thái đó. Nếu người đọc cần tự thử, gắn link mở đúng trạng thái sau câu mô tả. |
| Có nhiều bước, nhiều cách làm hoặc có thể dừng giữa chừng? | Dùng một **Luồng thao tác** tại vùng bắt đầu. Gắn link từ các vùng liên quan. Ghi điểm rẽ, kết quả và điều xảy ra khi quay lại, đóng hộp hoặc thao tác thất bại nếu có. |
| DEV cần dựng hoặc kiểm lại chi tiết nào? | **Thông tin kỹ thuật** ghi tên component hoặc template, selector, token, biến thể, cách quản lý tiêu điểm và nguồn dữ liệu liên quan. Ghi thời gian chuyển động hoặc thời gian tự ẩn khi chúng ảnh hưởng đến thao tác, ví dụ toast có Hoàn tác. |
| Dữ liệu hiếm, chưa kiểm hoặc chỉ có bản mô phỏng? | Gắn nhãn phù hợp và ghi rõ bằng chứng. Ví dụ “Xem mẫu trận hoãn mô phỏng”. Ảnh chỉ chứng minh phần nhìn thấy trong ảnh. Điều kiện ẩn hiện và cách tương tác cần đối chiếu code hoặc thử trên bản chạy. |

### Mẫu áp dụng cho Tab chế độ

- **Design handoff:** Giữ sơ đồ hai tab khi không có trận đang đá. Khi cần mô tả Live, thêm mẫu có ba tab để chỉ rõ Live nằm giữa Lịch thi đấu và Kết quả. Quy tắc ẩn thanh ngày thuộc trạng thái Live.
- **UX Writing:** “Khi có trận đang đá, tab Live xuất hiện giữa Lịch thi đấu và Kết quả.” Sau đó mới gắn link tới mẫu Live nếu có dữ liệu phù hợp.
- **Accessibility Review:** Dùng bàn phím để kiểm thứ tự các mục, dấu hiệu mục đang chọn và việc tiêu điểm còn hợp lý khi Live biến mất.
- **Design QA Inspector:** Đối chiếu hai trường hợp có và không có Live. Khi đổi Lịch thi đấu sang Kết quả, kiểm nhãn đang chọn, URL, ngày đang xem và bộ lọc còn áp dụng. Ghi kết quả kiểm theo từng trường hợp. [Mở Specs Tab chế độ](http://localhost:3001/lich-thi-dau?league_id=39&spec=modes)

### Mẫu bàn giao có nhiều trạng thái

- **Hiển thị:** Đặt cùng một trận ở hai bố cục để dễ so sánh. Đánh dấu vùng bấm ngay trên mẫu. Dùng cùng cấu trúc để minh họa từng trạng thái và dùng dữ liệu dài hoặc thiếu để chỉ rõ cách bố cục phản ứng. [Mở Specs Hàng trận](http://localhost:3001/lich-thi-dau?spec=row)
- **Quy tắc:** Ghi điểm bấm và trang đích hoặc kết quả, rồi mới gắn link tới bản chạy hoặc Specs của vùng liên quan. Đưa mã trạng thái API và trường hợp ít gặp vào phần mở rộng.
- **Thông tin kỹ thuật:** Ghi breakpoint, template, token và dấu hiệu focus đang dùng. Viết tiêu chí thành một tình huống có thể tạo lại và một kết quả có thể quan sát. Với thông báo có Hoàn tác, ghi thời gian, lúc nút hết tác dụng và dữ liệu được khôi phục. [Mở Specs Thông báo nhanh](http://localhost:3001/lich-thi-dau?spec=toast)

### Kết quả cần ghi khi bàn giao một lượt sửa

- Link mở đúng vùng, phần đã sửa và nguồn dùng để đối chiếu.
- Trạng thái và kích thước màn hình đã kiểm nếu có kiểm giao diện. Khi cần thao tác trình duyệt, dùng phiên `agent-browser` riêng và giữ dữ liệu yêu thích của người dùng.
- Trường hợp còn chờ dữ liệu thật, cần quyết định nghiệp vụ hoặc chưa kiểm. Nếu phát hiện chênh lệch ngoài phạm vi, ghi rõ để người tiếp theo có thể tái hiện.
