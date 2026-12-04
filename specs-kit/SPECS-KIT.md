# Specs Kit — hướng dẫn viết và hiển thị Specs theo vùng

Tệp này dành cho mọi AI (Claude, ChatGPT, Gemini/Antigravity…) và người viết Specs. Đọc hết tệp này trước khi viết. Mẫu gốc: trang Lịch thi đấu của dự án bóng đá VnExpress.

Gói gồm:

| Tệp | Vai trò |
| --- | --- |
| `SPECS-KIT.md` | Quy tắc viết, bố cục, cách kiểm (tệp này). |
| `SCHEMA.md` | Định dạng dữ liệu `specs-data.js`. AI phải điền đúng định dạng này. |
| `PROMPT.md` | Prompt dán vào AI để bắt đầu. |
| `viewer/specs-viewer.js`, `viewer/specs-viewer.css` | Bảng Specs mở ngay trên trang. Không cần build, không phụ thuộc thư viện. |
| `example/` | Trang mẫu Lịch thi đấu và `specs-data.js` mẫu. Mở `example/index.html` để xem cách hiển thị. |

## 1. Specs là gì ở đây

Specs mô tả **từng vùng** trên trang (một khối, một nút, một hộp thoại), không mô tả cả trang thành một văn bản dài. Mỗi vùng gắn với một selector CSS. Trên trang chạy thật, người đọc bấm **Specs**, rê chuột vào vùng, bấm để đọc đặc tả của đúng vùng đó.

Người đọc chính:

- **QC**: cần biết điều kiện, thao tác, kết quả để kiểm.
- **DEV**: cần nguồn dữ liệu, selector, quy tắc hiển thị, ngoại lệ.
- **PM/Design**: cần đối chiếu hành vi đã chốt với bản chạy.

## 2. Quy trình viết (bắt buộc theo thứ tự)

1. **Kiểm kê vùng.** Mở trang (hoặc mã HTML). Liệt kê vùng theo thứ tự đọc từ trên xuống, trái sang phải: header, thanh điều khiển, danh sách chính, cột phụ, hộp thoại, chân trang. Mỗi vùng có thể bấm hoặc có quy tắc riêng là một mục.
2. **Gắn selector.** Chọn selector ổn định nhất: `id` > class vai trò (`.ltd-datebar`) > `data-*`. Không dùng class tự sinh. Vùng chỉ hiện khi mở (hộp thoại) dùng `:not([hidden])` hoặc `[open]`.
3. **Đối chiếu nguồn.** Mỗi câu phải lấy từ một trong: quyết định đã chốt, mã nguồn, API, bản chạy. Không đoán. Phần chưa rõ ghi vào `open` (câu hỏi còn mở) thay vì viết như đã chốt.
4. **Viết Quy tắc** theo mục 3. Viết **Hiển thị**, **Điều hướng**, rồi **Taskflow** nếu cần (mục 5), **QC** và **DEV** (mục 6).
5. **Đặt trạng thái** cho vùng: `ok` đã chạy đúng, `sim` dữ liệu mô phỏng, `hidden` đang ẩn, `bug` có lỗi đã biết.
6. **Viết Đọc trước** (`readingGuide`): 3–6 vùng quan trọng nhất của trang, mỗi vùng một câu nói người đọc sẽ nắm được gì, kèm các vùng liên quan.
7. **Kiểm** theo mục 8.

## 3. Quy tắc RULE — khung 6 trường cho mọi vùng

| Trường | Trả lời câu hỏi | Ví dụ (Thanh ngày) |
| --- | --- | --- |
| `source` | Dữ liệu lấy từ đâu, theo múi giờ/đơn vị nào? | Các ngày có trận trong danh sách hiện hành, theo GMT+7. |
| `count` | Bao nhiêu mục, giới hạn tối đa/tối thiểu? | 1 ô mỗi ngày có trận, thêm ô Hôm nay nếu ngày đó trống. |
| `order` | Sắp xếp theo gì? | Các ngày sắp tới nằm bên phải Hôm nay. |
| `display` | Gồm thành phần nào, khác nhau giữa desktop/mobile ra sao? | Mỗi ô có nhãn ngày và ngày/tháng. Ô đang xem có nền nhấn. |
| `states` | Đang tải, rỗng, lỗi, đã chọn, bị khoá, các mốc thời gian… | Từ 12:00, ẩn ô Hôm qua. Khi bật LIVE, khoá các ngày khác. |
| `navigation` | Bấm vào đâu thì đi đâu, hoặc thay đổi gì tại chỗ? | Chọn ngày để cuộn tới nhóm tương ứng. |

Trường không áp dụng để chuỗi rỗng `""`, không bỏ trường.

### Cách viết câu

- **Điều kiện → thao tác → phản hồi.** “Khi bật LIVE, khoá các ngày khác.” — không “Các ngày khác có thể bị khoá.”
- Một câu một ý. Câu ngắn, chủ động, thì hiện tại.
- Nhiều ý độc lập: dùng danh sách `{ label, text }`. `label` in đậm, nêu điều kiện/nguồn/thiết bị (“Desktop”, “Mobile”, “Đang tải”, “Rỗng”).
- Dùng **nhãn thật trên giao diện** trong câu (Đặt lại, Áp dụng, Hôm nay). Không đặt tên mới.
- Số liệu cụ thể: “Tối đa 5 đội”, “300 × 600”, “≤768 px”, “12:00”. Không “một vài”, “khoảng”.
- Ghi múi giờ khi có thời gian. Ngày giờ theo quy tắc nội dung của dự án (VnExpress: `21/10/2026`, `09:00`).
- Chênh lệch giữa yêu cầu đã chốt và bản chạy: ghi ngay cạnh yêu cầu, gắn nhãn “Bản chạy hiện tại”.
- Không mô tả màu hex, cỡ px tuỳ tiện trong Quy tắc. Chi tiết token/CSS để ở DEV.

### Trạng thái nên rà cho mọi vùng

Đang tải · Rỗng · Lỗi/không tìm thấy · Mặc định · Đã chọn · Bị khoá (disabled) · Desktop vs Mobile · Dữ liệu dài (rút gọn “…”) · Khách vs đã đăng nhập · Các mốc thời gian (trước/sau giờ X).

## 4. Bố cục bảng Specs (viewer hiển thị theo thứ tự này)

1. **Đầu bảng**: đường dẫn (Trang › Vùng), tên vùng, mã (`id`), chip trạng thái, nút ‹ › đổi vùng, nút đóng.
2. **Tóm tắt** (`summary`, nếu có): 1 câu vùng này để làm gì.
3. **A. Quy tắc RULE**: Nguồn dữ liệu, Số lượng, Thứ tự.
4. **B. Hiển thị**: Thành phần, Trạng thái.
5. **C. Điều hướng**.
6. **Taskflow** (nếu có).
7. **QC · Kiểm nhanh**: ca chính trước, “Ca kiểm khác” sau.
8. **DEV · Thông tin kỹ thuật**: selector, template, hàm, API, token.
9. **Câu hỏi còn mở** (nếu có).
10. **Vùng liên quan**: link sang vùng khác.

Bảng **Tổng quan** của trang: số vùng, ngày cập nhật, mục “Đọc trước”, danh sách mọi vùng có ô tìm.

Hành vi viewer (giữ nguyên khi triển khai ở dự án khác):

| Thao tác | Kết quả |
| --- | --- |
| Bấm nút **Specs** hoặc `Alt+S` | Bật chế độ soi, mở Tổng quan. |
| Rê chuột/chạm vào vùng | Viền xanh + nhãn `mã · tên vùng`. |
| Bấm vùng | Mở bảng Specs của vùng, chặn thao tác gốc của trang. |
| `←` / `→` | Vùng trước/sau. |
| `P` | Tổng quan (danh sách vùng). |
| `Esc` | Đóng bảng; bấm lần nữa thoát chế độ soi. |
| `?spec=<key>` | Mở thẳng vùng. `?spec=page` mở Tổng quan. `?specs=0` tắt hẳn viewer. |
| Màn hình ≤768 px | Bảng mở từ đáy (bottom sheet), luôn có tiêu đề và nút đóng. |

## 5. Khi nào dùng Taskflow

Dùng khi người đọc phải theo **thứ tự thao tác** và có **điểm rẽ** làm đổi bước kế tiếp hoặc kết quả.

| Trường hợp | Cách ghi |
| --- | --- |
| Chuỗi đơn giản 2–4 bước, không rẽ | Mảng câu: `taskflow: ["Bấm…", "Chọn…", "Danh sách cập nhật."]` |
| Có lựa chọn của người dùng hoặc điều kiện hệ thống (đã đăng nhập?, có dữ liệu?) | Đối tượng có `start`, `decision`, `branches`, `finish`, `alternatives`. |
| Bấm một nút rồi điều hướng thẳng | Không cần taskflow, viết ở `navigation`. |
| Nhiều trạng thái cần so sánh (bộ tab theo trạng thái trận) | Dùng `ruleTable` (bảng), không vẽ taskflow. |

Mỗi nhánh có `label` (điều kiện/lựa chọn), `steps`, và `outcome` nếu kết quả khác `finish`. Luôn có nhánh thoát/huỷ/lỗi trong `alternatives` nếu bản chạy có.

Đặt taskflow ở **vùng bắt đầu thao tác** (nút mở hộp), các vùng liên quan dẫn link `?spec=<key>`.

## 6. QC và DEV

**QC · Kiểm nhanh** (`acceptance`): mỗi ca là bộ ba quan sát được.

```js
{ given: "Đang ở Lịch thi đấu, trước 12:00", when: "Mở trang", then: "Thấy ô Hôm qua nếu hôm qua có kết quả" }
```

Ca đầu tiên là ca chính (luồng phổ biến nhất). Các ca biên đi sau.

**DEV** (`dev`): danh sách `{ label, text }` — Selector, Template, Hàm/JS, API, Token/CSS, Breakpoint. Phân biệt số đo đo được trên một khung xem với quy tắc CSS thật.

## 7. Bố cục và tương tác giao diện (quy tắc chung khi dựng trang kiểu Lịch thi đấu)

Phần này để AI dựng/đặc tả trang có hành vi tương đương mẫu.

- **Khung trang**: header → thanh điều khiển dính (tab chế độ, thanh ngày, nút lịch, LIVE) → hàng lọc (chip) → nội dung chính chia nhóm theo ngày → cột phụ (desktop) → chân trang. Mỗi trang 1 `<main>`, 1 `<h1>`, có skip-link; khối dùng `<section aria-labelledby>`.
- **Danh sách kiểu báo in**: các mục đặt sát nhau, phân tách bằng đường kẻ 1 px; không card, không bóng đổ cho nội dung thường.
- **Hàng dữ liệu là `<a href>` thật**; phần tử con có đích riêng (tên đội) là link riêng.
- **Bộ lọc/tuỳ chọn**: desktop mở hộp ngay dưới nút; mobile ≤768 px mở từ đáy, luôn có tiêu đề + nút X; đóng bằng X, bấm ngoài, `Esc`. Lựa chọn đơn áp dụng ngay; chọn nhiều cần nút **Áp dụng**; **Đặt lại** bị khoá khi ở mặc định.
- **Thanh dính khi cuộn**: mục đang chọn đổi theo nhóm đang đọc.
- **Ẩn/hiện bằng `hidden`**, khoá cuộn nền khi mở sheet.
- **Trạng thái bắt buộc có**: đang tải, rỗng (câu “Đang cập nhật…” + cách thoát), lỗi.
- **Desktop/Mobile**: chỉ dùng breakpoint đang có của dự án; ghi rõ breakpoint trong Specs.
- **Dự án dùng VDS (VnExpress)**: theo khối VDS trong `AGENTS.md` — token `--vds-*`, thẻ `<vds-button>`, `<vds-icon>`, font theo vai trò.
- **Dự án khác**: dùng design system/token của dự án đó; viewer tự dùng giá trị dự phòng trung tính.

## 8. Kiểm trước khi giao

- [ ] Mỗi vùng có đủ 6 trường RULE (trường không áp dụng là `""`).
- [ ] Mọi `sel` khớp ít nhất một phần tử trên trang (viewer báo “Không thấy vùng trên trang” nếu không khớp).
- [ ] Không câu nào đoán; điểm chưa rõ nằm trong `open`.
- [ ] Nhãn trong câu trùng nhãn thật trên giao diện.
- [ ] Trạng thái đang tải/rỗng/lỗi/desktop/mobile đã rà.
- [ ] Taskflow chỉ ở vùng bắt đầu; có nhánh thoát.
- [ ] QC có ca chính đầu tiên, dạng given/when/then.
- [ ] Mở trang với `?spec=page`, thử `←/→`, `Esc`, khung 375 px.
- [ ] `node --check specs-data.js` không lỗi.

## 9. Nhúng viewer vào trang

```html
<link rel="stylesheet" href="specs-kit/viewer/specs-viewer.css">
<script src="specs-data.js" defer></script>
<script src="specs-kit/viewer/specs-viewer.js" defer></script>
```

- Dự án có VDS: nạp sau `vds.css` và `vds-components.js`; viewer tự dùng token và `<vds-icon>`.
- Dự án không có VDS: không cần gì thêm; viewer dùng màu/khoảng cách dự phòng.
- Không đưa viewer lên production cho người dùng thật: nạp có điều kiện (môi trường dev/staging) hoặc tắt bằng `?specs=0`.
