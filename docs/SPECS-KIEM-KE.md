# Danh sách vùng đặc tả bóng đá

Bản rà soát ngày 18/11/2026 bao gồm Lịch thi đấu, Kết quả, Live, Chi tiết giải, Chi tiết đội và Chi tiết trận. Số liệu tính theo khai báo trong mã nguồn. Ví dụ, nhiều hàng trận trên trang có thể cùng dùng một mẫu HTML.

[Bảng kiểm kê gốc](SPECS-ELEMENTS.tsv) ghi từng phần tử và mẫu HTML, kèm tệp, dòng, thẻ, ID, class, vai trò, hành động, liên kết và cờ trạng thái. [Đặc tả theo từng vùng](specs-lich-thi-dau.html#theo-vung) lấy nội dung từ dữ liệu hiện tại của công cụ Specs.

## Quy tắc và QC ở đầu Specs

Cả 186 vùng dùng thứ tự đọc mới. Có 49 vùng với 82 ca QC, ca đầu hiển thị ngay sau Quy tắc. Giữ bảy sơ đồ thao tác. LTD-16 dùng bảng theo tab và dẫn tới ngoại lệ bộ lọc khi cần tra. MD-02 dùng bảng tab theo giai đoạn. Đã chuyển những ca nằm trong mô tả và bảng kỹ thuật sang QC.

Đã đối chiếu key, ID tài liệu, cấu trúc hiển thị và 224 liên kết Specs trong dữ liệu. Kiểm mẫu trên Chromium desktop và mobile 375 px ở các trang Lịch, Giải, Đội và Trận. Dữ liệu và sơ đồ đã đồng bộ với mục 17 của tài liệu đầy đủ.

## Rà soát và chuẩn hóa Specs ngày 23/11/2026

Đã kiểm 186 vùng ở Lịch thi đấu, Kết quả, Live, Giải, Đội và Trận. Cả 186 selector hợp lệ trong Chromium. Dữ liệu đã qua kiểm key, đích Đọc trước, mã và anchor tài liệu, 231 liên kết Specs và 372 đường dẫn nguồn DEV. Sau cập nhật có 31 vùng với mục QC riêng, gồm 45 ca kiểm, và tám taskflow.

| Mức độ · Độ tin cậy | Phát hiện | Cập nhật |
| --- | --- | --- |
| Cao · 0,99 | Với đủ 20 đội Ngoại hạng Anh, trang Giải gán hạng 5 Europa League, trang Trận gán Champions League. [Trang Giải](../public/js/league-detail.js#L2604), [dữ liệu trang Trận](../server.js#L2277). | Thêm ca QC đối chiếu hiện trạng. R-26 chờ chốt nguồn phân hạng theo mùa. |
| Trung · 0,99 | Sơ đồ xếp danh sách chỉ ghi các trận đang đá. Mã local còn dựng khối “Các trận sắp diễn ra” cho hôm nay. [Danh sách Live](../public/js/app.js#L4360), [khối lịch](../public/js/app.js#L4431). | Sửa nhánh Live và ghi điều kiện hiện khối. Ghi riêng thứ tự đã chốt của Lịch/Kết quả và thứ tự bản local đang dùng. Chi tiết ngày mai còn chờ xác minh trên production. |
| Trung · 0,99 | Danh sách Tuần của trang Đội khóa hàng không có trận. [Mã dựng hàng](../public/js/team-detail.js#L2071). | Sửa quy tắc trong Lịch/Kết quả và hai hộp Bộ lọc. Thêm taskflow Ngày/Tuần/Vòng, ca QC tuần trống và cách trả tiêu điểm. |
| Trung · 0,99 | Tài liệu đầy đủ liệt kê “Cuối tuần” và “Ngày cụ thể” như lựa chọn riêng. Giao diện hiện có Ngày, Tuần và Vòng. [Tab trong hộp](../public/js/app.js#L2665). | Đồng bộ tài liệu, thêm taskflow LIVE và ghi ảnh hưởng khi áp dụng bộ lọc khác. |
| Trung · 0,99 | Lịch/Kết quả trang Đội có nhãn “Mô phỏng” dù máy chủ lấy trận từ dữ liệu đã nạp của các giải. [Nguồn trận](../server.js#L2831), [nhóm ngày](../public/js/team-detail.js#L972). | Đổi trạng thái bốn vùng tab và danh sách sang “Đã chạy”. Ghi giới hạn độ phủ theo dữ liệu nguồn và giữ việc lưu lịch sử trong TM-02. |
| Thấp · 0,98 | Ghi chú kênh phát sóng chưa phản ánh lần kiểm production đã có. Tài liệu đầy đủ vẫn mô tả chọn kênh riêng cho trận bằng dropdown. [Handoff](../HANDOFF.md#1-trạng-thái-hiện-tại), [Apps Script](../scripts/apps-script/kenh-phat-song.gs#L56). | Mô tả ô tích của tab Trận, ghi lại kết quả đã xác minh trên trận 1651122 và điều kiện đối chiếu local. |
| Thấp · 1,00 | Liên kết DEV của Toast trỏ đến `public/core/toast.js`. | Sửa sang [`public/js/core/toast.js`](../public/js/core/toast.js). |

**Đã kiểm trên Chromium local.** Hai luồng mới có ba nhánh và vừa khung ở desktop 1440 px, mobile 375 px. Bật LIVE khi đang lọc giải, đóng Tuỳ chọn xem bằng Esc rồi mở lại và chọn ngày. Tuần ở lịch Tottenham có ba mục trống bị khóa, chọn tuần có trận đóng hộp và trả tiêu điểm về Bộ lọc. Mục QC của Một ngày và BXH Ngoại hạng Anh mở đúng vùng. Sơ đồ Nhắc lịch vẫn hiện đủ ba nhánh. Trận đang đá mô phỏng mở Diễn biến, URL Phong độ của trận đã kết thúc chuyển sang Thống kê.

**Giới hạn lượt kiểm.** Kiểm cấu trúc đủ 186 vùng và kiểm hành vi theo mẫu. Bản Live mô phỏng tại lúc kiểm có trận đang đá, không có khối lịch hôm nay để kiểm trực quan. Các ca lỗi nguồn, lưu lịch qua ứng dụng bên ngoài và production chưa thử lại.

## Đối chiếu UX ngày 19/11/2026

Các tình huống dưới đây được đối chiếu trong mã nguồn. Cột cuối là đề xuất để duyệt. Các ca QC mới trong bản xem trước mô tả kết quả mong đợi.

| Ưu tiên · độ tin cậy | Tình huống để QC tái hiện | Hiện trạng và bằng chứng | Đề xuất |
| --- | --- | --- | --- |
| R-25 · Đã sửa local | Cho dải trận Giải hoặc Đội một trận PEN có tỷ số trận 1–1 và thiếu tỷ số luân lưu. | Dải hiện 1–1. Trước đây có thể tự điền 4–2. | Với dữ liệu luân lưu 0–3, kiểm tra cả hai số đều hiện trong ngoặc. |
| Cao · 0,99 | Mở BXH cùng mùa Ngoại hạng Anh ở trang Giải rồi sang trang Trận. So sánh chú giải hạng 5. | Trang Giải gán hạng 5 cho Europa League, nguồn của trang Trận gán Champions League. Xem `public/js/league-detail.js:2601` và `server.js:2323`. | Chốt nguồn phân hạng theo giải và mùa với biên tập. Dùng cùng nguồn cho màu, chú giải và tên đọc bằng trình đọc màn hình. |
| R-27 · Đã sửa local | Mở Quản lý yêu thích khi tài khoản đã đăng nhập và danh sách trống. | Trước đây hộp vẫn mời đăng nhập. | Hộp hiện lời nhắc chọn đội hoặc giải để theo dõi. Khách vẫn thấy lời mời đăng nhập. |

## Rà soát toàn bộ Specs ngày 18/11/2026

| Trang | Trước | Hiện tại | Vùng soi bổ sung |
| --- | ---: | ---: | --- |
| Lịch/Kết quả/Live | 26 | 35 | Tài khoản, hộp đăng nhập, thông báo, chân trang, hai loại hàng cột trái, hộp Bộ lọc, Đội yêu thích mở rộng và phản hồi tải/lỗi/rỗng |
| Chi tiết giải | 40 | 48 | Tài khoản, hộp đăng nhập, thông báo, chân trang, về đầu trang, danh sách chọn giải và hai hộp lọc Lịch/Kết quả |
| Chi tiết đội | 48 | 56 | Tài khoản, hộp đăng nhập, thông báo, chân trang, về đầu trang, hai hộp lọc Lịch/Kết quả và hàng cầu thủ |
| Chi tiết trận | 32 | 40 | Tài khoản, hộp đăng nhập, thông báo, chân trang, về đầu trang, hộp Thêm vào lịch, mở rộng Diễn biến và hộp Ý kiến |

Đã cập nhật mô tả của thanh đầu trang phụ khi cuộn, thanh ngày, nút về đầu trang và hộp Giải đấu yêu thích. Các bảng ví dụ cho biết trang phản hồi ra sao khi thao tác với hàng giải, tài khoản, bộ lọc và nút lưu lịch. Bảng cũng mô tả lúc đang tải, tải lỗi hoặc không có dữ liệu. Các danh sách trận dùng chung một mẫu hàng trận. Ô nhỏ không có thao tác riêng được mô tả cùng vùng chứa nó.

Lượt kiểm tự động đã đối chiếu cấu trúc 179 vùng, 345 tham chiếu đến 28 tệp trong bản Git đã đẩy và 37 liên kết trên máy cùng các mục mà liên kết trỏ tới. Trong 21 URL mẫu, mọi selector hợp lệ và 162 vùng đã có phần tử trong DOM trước khi thao tác. Các vùng còn lại phụ thuộc vào việc mở hộp thoại, đăng nhập, có đội yêu thích, có dữ liệu đội hoặc trạng thái của trận. Cần thử từng thao tác để kiểm tra các trạng thái này.

## Số lượng ở lượt kiểm kê gốc

| Trang | Vùng Specs | Mẫu HTML | Phần tử trong mã HTML | Liên kết và điều khiển | Lượt mở localhost |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lịch thi đấu · Kết quả · Live | 18 | 40 | 464 | 89 | 6 |
| Chi tiết giải | 13 | 33 | 522 | 65 | 8 |
| Chi tiết đội | 13 | 41 | 621 | 83 | 10 |
| Chi tiết trận | 19 | 73 | 833 | 72 | 22 |

Có **36 mã duy nhất** trong 63 vùng Specs. Tài liệu đầy đủ có **62 mã yêu cầu**. Một mã có thể được dùng cho nhiều vùng.

Tổng cộng **187 template, 2.440 phần tử khai báo trong HTML, 309 liên kết và điều khiển, 46 lượt mở localhost**. Tìm thấy phần tử trong DOM cho cả 63 selector. Có 60 vùng hiện ít nhất một lần qua các mẫu đã mở.

- Mã vùng chưa tìm thấy anchor trong tài liệu: 0.

<details>
<summary>Mã tài liệu chưa gắn trực tiếp với vùng soi riêng</summary>

- [AUTH-01](specs-lich-thi-dau.html#AUTH-01) · Luồng đăng nhập demo
- [CH-01](specs-lich-thi-dau.html#CH-01) · Một múi giờ GMT+7 cho mọi người đọc
- [CH-03](specs-lich-thi-dau.html#CH-03) · Định dạng ngày giờ
- [CH-04](specs-lich-thi-dau.html#CH-04) · Thứ tự giải
- [CH-06](specs-lich-thi-dau.html#CH-06) · Liên kết trong hàng trận và header
- [CH-08](specs-lich-thi-dau.html#CH-08) · Sheet thông minh cho biên tập viên (giai đoạn 1)
- [DEV-01](specs-lich-thi-dau.html#DEV-01) · Công cụ Specs ngay trên trang
- [FAV-02](specs-lich-thi-dau.html#FAV-02) · Lưu theo tài khoản, gộp và đăng xuất
- [FAV-03](specs-lich-thi-dau.html#FAV-03) · Toast và Hoàn tác
- [FAV-04](specs-lich-thi-dau.html#FAV-04) · Trạng thái đã đăng nhập trên mobile
- [LG-07](specs-lich-thi-dau.html#LG-07) · Trang giải trên mobile
- [LTD-02](specs-lich-thi-dau.html#LTD-02) · Luôn mở ở Hôm nay
- [LTD-07](specs-lich-thi-dau.html#LTD-07) · Gập nhóm dài: 7 trận + mọi trận đang đá
- [LTD-09](specs-lich-thi-dau.html#LTD-09) · Lọc theo đội và nhóm đội yêu thích
- [LTD-10](specs-lich-thi-dau.html#LTD-10) · Trống và lỗi
- [LTD-11](specs-lich-thi-dau.html#LTD-11) · Tự làm mới
- [LTD-13](specs-lich-thi-dau.html#LTD-13) · Tính năng có code nhưng đang tắt
- [MD-01](specs-lich-thi-dau.html#MD-01) · Xác định trạng thái trận
- [MD-05](specs-lich-thi-dau.html#MD-05) · Tab Tin tức: khối tóm tắt
- [MD-06](specs-lich-thi-dau.html#MD-06) · Dữ liệu chi tiết trận: lấy API thật và lưu server VnE
- [MD-10](specs-lich-thi-dau.html#MD-10) · Trang trận trên mobile
- [RL-03](specs-lich-thi-dau.html#RL-03) · Trạng thái đang chọn
- [RL-04](specs-lich-thi-dau.html#RL-04) · Popup quản lý đội và giải yêu thích
- [TM-06](specs-lich-thi-dau.html#TM-06) · Trang đội trên mobile
- [URL-01](specs-lich-thi-dau.html#URL-01) · Slug thống nhất cho đội và trận
- [VDS-01](specs-lich-thi-dau.html#VDS-01) · VDS lấy từ đâu và dùng thế nào

Danh sách gồm cả quy tắc chung và yêu cầu kỹ thuật. Đối chiếu nội dung trước khi tách vùng.

</details>

## Lượt 3 – 18/11/2026: trang Trận và trang Lịch chi tiết hơn

- **Guide nguồn API (bổ sung):** hai mục “Guide · Nguồn API 28 giải đang chạy” (link fixture từng giải, nhóm theo khu vực) và “Guide · Cách server đọc và dùng API” gắn vào Quy tắc · Xem thêm của 6 vùng: Một ngày, Giải đấu (cột trái), Banner giải, Bộ chọn giải, Banner đội, Header trận. Danh sách khớp 28 giải trong `LEAGUES`. Kiểm 18/11/2026: 26 giải trả danh sách trận; Giải hạng nhất (637) và AFC Champions League Two (18) trả `code 200` nhưng `data.{id}` rỗng.

Tổng **144 vùng** (Lịch 24, Giải 40, Đội 48, Trận 32).

- **Trận:** tách khối tóm tắt Tin tức thành 5 vùng (Thống kê trận đấu, Phong độ, Bảng xếp hạng, Trận sắp tới, Đội hình dự kiến); tab BXH thêm vùng bảng cuộn ngang và chú thích, mô tả vùng màu, chia bảng, ký hiệu La Liga; thêm Hàng giải đấu (liên kết /giai-dau/{slug}), Nút Chia sẻ (desktop/mobile), viết lại Người ghi bàn (gập 2 bàn mỗi bên) và Kênh phát sóng (cấu trúc sheet, Apps Script, luồng gắn kênh).
- **Lịch:** tách Tất cả trận, Mục Đội bóng, Nút lọc ở Đội bóng, Nút Xem thêm đội, Hộp Quản lý yêu thích; viết lại Đội bóng (cột trái) với khác biệt desktop/mobile khi đã theo dõi; thêm Cụm điều khiển dính; Nhóm giải mô tả liên kết và tiêu đề dính; vùng Một ngày thêm “Quy tắc listing” 5 bước.
- **Phát hiện khi đo:** vùng màu Ngoại hạng Anh ở trang Trận (1–5 C1, 6 Europa League) lệch trang Giải (1–4, 5); Hộp Quản lý yêu thích vẫn mời “Đăng nhập” khi người dùng đã đăng nhập nhưng chưa có đội; khối tóm tắt chèn sau tin cuối khi có ít hơn 3 tin; Người ghi bàn gập trên cả desktop (không chỉ mobile).
- **Đã kiểm:** Atletico – Barca ở 1.440 px và 375 px (khối tóm tắt, BXH, người ghi bàn, chia sẻ), trang Lịch 1.440 px (cột trái, cụm dính khi cuộn 2.600 px, Hộp Quản lý mở từ Xem thêm đội), liên kết sâu `?spec=sum-stats` và `?spec=rail-settings` hiện đúng chuỗi cha › con.
- **Chưa xác minh:** luồng có đội yêu thích (không ghi localStorage khi kiểm), kênh phát sóng thật, bảng chia nhóm ở trang Trận.

## Lượt chi tiết hóa 18/11/2026 (lượt 2)

Specs tăng từ 63 lên **129 vùng**. Mỗi block, tab và box cột phải của trang Giải, Đội có vùng riêng; trang Giải, Đội, Trận có thêm Header, Tìm kiếm, Masthead; trang Trận có thanh gọn mobile. Vùng dùng lại nội dung chung có nhãn **Dùng chung** và dòng “Cách dùng trên các trang” nêu điểm khác. 16 tính năng lớn có mục **Luồng** (các bước đánh số) trong Quy tắc · Xem thêm.

| Trang | Vùng | Có Xem thêm | Có luồng | Dùng chung | `bug` / `sim` / `hidden` |
| --- | ---: | ---: | ---: | ---: | --- |
| Lịch thi đấu · Kết quả · Live | 18 | 15 | 3 | 6 | 0 / 0 / 0 |
| Chi tiết giải | 40 | 12 | 5 | 29 | 0 / 0 / 1 |
| Chi tiết đội | 48 | 14 | 6 | 34 | 9 / 8 / 1 |
| Chi tiết trận | 23 | 3 | 2 | 5 | 3 / 4 / 0 |

### Phần tử chung và riêng

Nội dung chung viết một lần trong `SH` (`public/js/dev-specs-data.js`), vùng cụ thể chỉ thêm key, selector, tab, mã, trạng thái.

| Phần tử | Dùng ở | Vùng (key) | Điểm riêng |
| --- | --- | --- | --- |
| Header | Lịch, Giải, Đội, Trận | `header` | Lịch đổi chế độ tại chỗ, đánh dấu mục hiện tại; trang khác là liên kết tải trang. Trận mobile ẩn Header khi cuộn. |
| Tìm kiếm đội, giải | Lịch, Giải, Đội, Trận | `header-search` | Lịch: chọn để lọc tại chỗ (app.js). Trang khác: kết quả là liên kết sang trang đội/giải (header.js). |
| Quảng cáo Masthead | Lịch, Giải, Đội, Trận | `top-ad` | Không khác. |
| Quảng cáo 300×600 | Mọi tab Giải, Đội; Lịch; Trận | `ad-*`, `fx-ad`, `rs-ad`, `st-ad`, `sq-ad`, `ad-right`, `ads` | Trận có thêm cột trái. Ẩn từ 768px. |
| Thanh ngày giải/đội | Giải, Đội × Lịch thi đấu, Kết quả | `fx-days`, `rs-days` | Giải có nút ★ và tab Đội trong Bộ lọc; ngày neo khác. |
| Danh sách theo ngày | Giải, Đội × Lịch thi đấu, Kết quả | `fx-list`, `rs-list` | Giải có khối Đội yêu thích / Trận nổi bật, ngày bỏ số 0; Đội gom nhiều giải, ngày còn số 0 (R-21). |
| Hàng trận giải/đội | Giải, Đội × Lịch thi đấu, Kết quả; box Lịch đội | `fx-row`, `rs-row` | Giải: cả hàng là thẻ a; Đội: lớp liên kết phủ hàng. Khác hàng trận trang Lịch (`row`, có phút). |
| Tin cuối tab | Giải, Đội × Lịch thi đấu, Kết quả | `fx-news`, `rs-news` | Giải ẩn khi rỗng, Kết quả có tiêu đề + nhãn số bài; Đội hiện câu rỗng, lẫn tin khác (R-18). |
| Tin lớn, danh sách tin, phân trang | Tổng quan Giải, Đội | `hero`, `news`, `news-pager` | Giải 20 tin/trang, chỉ tin có tên giải; Đội 30 tin/trang, lấp tin chung. |
| Box Vua phá lưới | Giải × Tổng quan, Lịch thi đấu, Kết quả | `scorers`, `fx-scorers`, `rs-scorers` | Tên “Top cầu thủ ghi bàn” ở Tổng quan. Mobile: Tổng quan chèn trong luồng tin, tab khác nằm cuối. |
| Box Lịch thi đấu đội | Đội × Tổng quan, Kết quả, BXH, Đội hình | `side-schedule`, `rs-schedule`, `st-schedule`, `sq-schedule` | Tổng quan có thể đổi thành “Kết quả” và hiện trên mobile; tab khác chỉ desktop. |
| Box BXH đội | Đội × Tổng quan, Lịch thi đấu, Kết quả, Đội hình | `side-standings`, `fx-standings`, `rs-standings`, `sq-standings` | Chỉ Tổng quan hiện trên mobile. Khác BXH rút gọn trang Giải (7 cột, không tô đội). |
| Bộ lọc Ngày/Tuần/Vòng | Lịch (Tuỳ chọn xem), Giải, Đội | `calendar`, `view`, `rs-filter`, `filter` | Giải thêm tab Đội + Áp dụng; Lịch thêm chọn giải ở tab Vòng; Đội chỉ ba tab. |
| BXH đầy đủ + chú giải | Giải, Đội, Trận | `st-table`, `st-legend`, `standings` | Giải tô vùng theo cấu hình từng giải; Đội tô theo hạng cố định, hỗ trợ chia bảng; Trận tô hai đội. |
| Khối Đội yêu thích / Trận nổi bật | Lịch, Giải | `featured`, `fx-highlight` | Lịch: khối đầu ngày; Giải: khối trong từng ngày của tab Lịch/Kết quả. |
| Nút Theo dõi + luồng đăng nhập | Giải, Đội (cột trái, hàng chip Lịch) | `follow` | Cùng luồng auth.js; khoá vne_fav_leagues / vne_fav_teams. |

Phần tử riêng (không dùng lại): Bộ chọn giải, Dải trận giải, Dự đoán tỷ số (ẩn), Bảng cầu thủ ghi bàn đầy đủ (Giải); Không còn lịch sắp tới, Hàng đội đang xem, Nhóm bảng, toàn bộ tab Đội hình (Đội); thanh gọn, Nhắc lịch, các tab theo trạng thái trận (Trận); cột lọc trái, hàng chip, thanh ngày, nút về đầu (Lịch).

### Kiểm lượt 2

- Đo từng selector theo tab ở 1.440 px và 375 px trên Ngoại hạng Anh, Barcelona, Barca – Villarreal. Vùng không thấy đều khớp mô tả: Masthead (desktop), quảng cáo và box cột phải trang Đội ngoài Tổng quan (mobile), phân trang khi chỉ một trang, Dự đoán tỷ số, dải đội đang lọc khi chưa lọc, `fx-empty` và `st-groups` (Barcelona không có), các tab live/kết thúc ở trận chưa đá.
- Sửa sau khi đo: nhãn trạng thái trận bị CSS ẩn ở trận chưa đá, hoãn/hủy; thanh gọn trang Trận chỉ thấy ở mobile; selector Top ghi bàn cũ bắt nhầm BXH rút gọn.
- 35 link thử: 34 trả 200, link slug sai trả 404 đúng mô tả.

## Kết quả chuẩn hóa 18/11/2026

Cả **63/63 vùng** dùng mẫu danh sách Header CH-10 (Tổng quan, Hiển thị, Rule, Xem thêm khi có nội dung bổ sung). Nội dung được đối chiếu với HTML, CSS, JS, server/API và mở thử trên localhost.

| Trang | Vùng cập nhật | Có Xem thêm | Trạng thái `bug` / `sim` / `hidden` |
| --- | ---: | ---: | --- |
| Lịch thi đấu · Kết quả · Live | 18 | 15 | 0 / 0 / 0 |
| Chi tiết giải | 13 | 7 | 0 / 0 / 0 |
| Chi tiết đội | 13 | 5 | 3 / 3 / 1 |
| Chi tiết trận | 19 | 2 | 3 / 4 / 0 |

- **Quyết định tách / gộp:** không thêm vùng mới. Hộp Bộ lọc (`#ltd-team-filter`), Đội yêu thích (`#ltd-favorite-overflow`) mô tả trong LTD-08; Quản lý yêu thích (`#ltd-fav-manager`) trong RL-02; Tài khoản, Thông báo trong Header CH-10; Tìm kiếm trong CH-11; Nhắc lịch là vùng `add-calendar` (chỉ có ở trận chưa đá); tab Thông tin trong `tabs` (MD-02). Lý do: các hộp chỉ hiện sau thao tác, chế độ soi chặn thao tác nên vùng riêng không soi được.
- **Sai lệch đã sửa trong Specs:** hàng trận trang Lịch không hiện kênh (`SHOW_CHANNELS = false`); Lịch Hôm nay không lọc vẫn gồm trận đã kết thúc; cột trái không đánh dấu giải đang đá và hiện đủ 28 giải; trang giải và trang đội không gập ngày (không có Mở rộng); thanh ngày trận chỉ còn “Thứ, d/m/yyyy”; tab Tin tức trận nhận tối đa 40 tin; FA Cup ẩn bảng xếp hạng.
- **Lỗi xác nhận lại trên localhost:** R-16, R-17 (Tường thuật, Tổng thuật trận Atletico – Barca hiện bài Việt Nam – Đài Loan); R-18 (tin trang Barcelona có cờ vua, quần vợt); R-21 (tiêu đề ngày tab Lịch đội “Thứ năm, 03/12/2026”); R-23 (tiêu đề tab Lịch giải 2025/2026, tiêu đề trình duyệt trang đội 2025/2026); số pen mặc định 4–2 ở dải trận giải/đội khi nguồn thiếu.
- **Luồng đã thử:** đủ 63 selector có trong DOM ở 1.440 px (Nhắc lịch chỉ có ở trận chưa đá); LTD-08 và Xem thêm Rule ở 375 px; liên kết sâu `?spec=standings` tự mở tab BXH giải; Header CH-10 giữ minh hoạ; trận chưa diễn ra (Barca – Villarreal), đã kết thúc (Atletico – Barca), đang diễn ra (nút demo localhost); 34 link thử trong Specs (33 trả 200, slug giải sai trả 404 đúng mô tả).
- **Chưa xác minh:** kênh phát sóng ở trang trận (chưa gặp trận có kênh), trạng thái hoãn/hủy với dữ liệu thật, Live có trận thật, luồng đã đăng nhập với hơn 5 đội yêu thích, giải chia bảng ở trang đội và trang trận, lỗi API thật.

## Vùng con cần đối chiếu khi chuẩn hóa

Các mục dưới đây có thể nằm trong một vùng lớn, chỉ có trong tài liệu hoặc có mẫu HTML hay nút điều khiển riêng trong mã nguồn. Ghi từng trạng thái trong mục Quy tắc. Tạo vùng riêng khi cần mở đặc tả hoặc kiểm tra độc lập.

### Kết quả cần xử lý khi rà Specs

- **LTD-08 · Hàng lọc đội và giải (đã xử lý 18/11/2026).** Selector đổi từ `#mobile-league-chips-container` (luôn ẩn bằng CSS) sang `.ltd-controls .ltd-filter-bar`, chứa `#league-tabs` và nút Bộ lọc. Đã kiểm hiện 335×52 px ở 375 px; ở 1.440 px vùng ẩn vì cột lọc trái thay thế, đúng thiết kế.
- **TM-04 · Dải trận của đội.** Có DOM, không hiện trong mẫu Barcelona. Specs hiện đã đánh dấu đang ẩn.
- **CH-07 · Kênh phát sóng ở chi tiết trận.** Có DOM, chưa ghi nhận hàng kênh hiện. Cần mẫu có dữ liệu kênh.
- **Tab Thông tin của trận (đã quyết định 18/11/2026).** Có `#md-tab-btn-thong-tin` và `#md-pane-thong-tin` trong markup nhưng không trạng thái nào đưa tab vào danh sách hiện; URL `/thong-tin` chuyển về tab mặc định. Mô tả trong vùng cha `tabs` (MD-02), không tách vùng.

### Dùng chung

- **Tài khoản**. Hộp đăng nhập, các bước email/mã, menu tài khoản, đăng xuất và quản lý yêu thích. Tham chiếu `public/js/auth.js; CH-10 và FAV chỉ mô tả theo luồng`.
- **Thông báo**. Nút chuông, popover, thông báo rỗng và cách đóng. Tham chiếu `#ltd-notifications-toggle, #ltd-notifications; mô tả trong CH-10`.
- **Header/Footer ngoài trang Lịch**. Điều hướng, điểm vào tìm kiếm và các link chân trang. Tham chiếu `public/js/header.js, public/js/footer.js và markup từng trang`.

### Lịch/Kết quả/Live

- **Các hộp tìm/lọc và yêu thích**. Popup tìm đội/giải, danh sách đội yêu thích, quản lý yêu thích, chọn đội/giải, trạng thái tải/lỗi/rỗng. Tham chiếu `#modal-filter-picker, #ltd-favorite-overflow, #ltd-team-filter, #ltd-fav-manager`.
- **Hiển thị trận**. Biến thể trước/live/kết thúc/hoãn, icon kênh, link đội/giải, tiêu đề và nhóm ngày, CTA đặt lại bộ lọc. Tham chiếu `Các mẫu tpl-ltd-* trong index.html và app.js`.
- **Thông báo và dữ liệu**. Skeleton, thử lại, thông báo sau khi lọc, trường hợp không có trận. Tham chiếu `index.html và app.js`.
- **Tin và BXH phụ**. Phân trang tin và hộp BXH chi tiết. Tham chiếu `news-pagination-controls và modal-standings-title`.

### Chi tiết giải

- **Chọn giải và tuỳ chọn xem**. Danh sách trong bộ chọn giải và hai hộp lọc riêng của Lịch/Kết quả, nút đóng, trạng thái rỗng. Tham chiếu `#league-picker-toggle, #fixtures-view-popover, #results-view-popover`.
- **Bảng và dải trận**. Hàng trận/biến thể tỷ số, bảng theo bảng đấu, lặp tiêu đề cột, chú giải, bảng ghi bàn xuất hiện theo tab. Tham chiếu `Các mẫu tpl-lg-* trong league-detail.html`.
- **Trạng thái tải và điều hướng phụ**. Skeleton/thử lại, phân trang tin, chip lịch, quay về danh sách. Tham chiếu `league-detail.html và league-detail.js`.

### Chi tiết đội

- **Lịch và bộ lọc**. Hai popup lọc Lịch/Kết quả, không có trận sắp tới và CTA sang Kết quả, box lịch đổi sang kết quả gần nhất. Tham chiếu `#tm-fixture-filter-panel, #tm-results-filter-panel, tpl-tm-no-fixtures`.
- **Đội hình**. Tổng quan, Danh sách/Sơ đồ, các tab vị trí, hàng cầu thủ, trạng thái thiếu dữ liệu. Tham chiếu `#squad-overview-cards, #squad-list-panel, #squad-pitch-panel, #squad-groups-container`.
- **Nội dung phụ**. Hàng trận, phân trang tin, bảng theo nhóm và chú giải. Tham chiếu `Các mẫu tpl-tm-* trong team-detail.html`.

### Chi tiết trận

- **Nhắc lịch**. Hộp nhắc lịch, Google Calendar, tải .ics, nút đóng và thông tin hai đội. Tham chiếu `match-detail.html và match-detail.js; vùng Nhắc lịch hiện bám vào nút mở`.
- **Biến thể theo trạng thái**. Đếm ngược, tỷ số, nhãn hoãn/hủy, Header gọn, người ghi bàn, kênh và tập tab. Tham chiếu `match-detail.html và match-detail.js`.
- **Vùng con nội dung**. Tóm tắt, đội hình/sơ đồ, bảng nhiều nhóm, hàng Phong độ và Trận liên quan, biểu đồ/thống kê, tường thuật và tổng thuật. Tham chiếu `Các mẫu tpl-md-*, match-live-blog.js và match-recap-article.js`.

## Toàn bộ vùng Specs và mẫu

Cột localhost ghi **hiện / có DOM** trên các lượt mở trực tiếp ở 1440 và 375 px. Dấu gạch cho biết chưa ghi nhận trong lượt mở mẫu. Popup, trạng thái đăng nhập, tải/lỗi và dữ liệu điều kiện cần thao tác hoặc dữ liệu riêng.

### Lịch thi đấu · Kết quả · Live

HTML `public/index.html` · JS `public/js/app.js`, `public/js/home-rail.js`.

| Mã | Vùng | Key / tab | Selector | Trạng thái khai báo | Localhost |
| --- | --- | --- | --- | --- | --- |
| CH-10 | Quảng cáo Masthead | `top-ad` | `.ltd-top-ad` | Đã chạy | 375 / 375, 1440 |
| CH-10 | Header | `header` | `.ltd-site-header` | Đã chạy | 375, 1440 / 375, 1440 |
| CH-11 | Tìm kiếm đội bóng, giải đấu | `header-search` | `.ltd-header-search-mobile, .ltd-header-search-desktop` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-01 | Tab chế độ | `modes` | `.ltd-controls .vne-schedule-heading` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-05 | Thanh ngày | `datebar` | `.ltd-controls .vne-date-nav-bar` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-12 | Tuỳ chọn xem (nút lịch) | `calendar` | `.ltd-controls .vne-cal-wrap` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-08 | Hàng lọc đội và giải | `chips` | `.ltd-controls .ltd-filter-bar` | Đã chạy | 375 / 375, 1440 |
| RL-01 | Cột lọc trái | `rail` | `#ltd-rail` | Đã chạy | 1440 / 375, 1440 |
| RL-02 | Đội bóng (cột trái) | `rail-teams` | `#ltd-rail-fav-list` | Đã chạy | 1440 / 1440 |
| RL-01 | Giải đấu (cột trái) | `rail-leagues` | `#ltd-rail-leagues` | Đã chạy | 1440 / 375, 1440 |
| LTD-04 | Một ngày | `day` | `.ltd-schedule-day` | Đã chạy | 375, 1440 / 375, 1440 |
| CH-05 | Trận nổi bật | `featured` | `.ltd-featured-group` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-06 | Nhóm giải | `league-group` | `.vne-league-group:not(.ltd-featured-group)` | Đã chạy | 375, 1440 / 375, 1440 |
| CH-02 | Hàng trận | `row` | `.vne-match-row` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-03 | Nút Xem thêm kết quả | `more-results` | `#ltd-more-results` | Đã chạy | 375, 1440 / 375, 1440 |
| LTD-14 | Tin tức bóng đá | `news` | `#tin-tuc` | Đã chạy | 375, 1440 / 375, 1440 |
| CH-10 | Quảng cáo 300×600 | `ad-right` | `.vne-news-ad` | Đã chạy | 1440 / 375, 1440 |
| LTD-15 | Nút về đầu | `back` | `#ltd-back-to-start` | Đã chạy | 375, 1440 / 375, 1440 |

Lượt mở mẫu ghi nhận 18/18 selector có phần tử và 17/18 vùng hiện ít nhất một lần.

<details>
<summary>Toàn bộ template trong HTML</summary>

- `tpl-ltd-fixtures-skeleton` · dòng 385
- `tpl-league-group` · dòng 401
- `tpl-match-row` · dòng 419
- `tpl-group-more` · dòng 445
- `tpl-filter-league` · dòng 453
- `tpl-filter-team` · dòng 456
- `tpl-mobile-chip` · dòng 459
- `tpl-more-pop-body` · dòng 462
- `tpl-more-item` · dòng 465
- `tpl-team-quick` · dòng 468
- `tpl-favorite-filter-option` · dòng 474
- `tpl-favorite-team-logo` · dòng 482
- `tpl-team-strip-chip` · dòng 485
- `tpl-team-filter-section` · dòng 491
- `tpl-team-filter-logo-placeholder` · dòng 500
- `tpl-team-filter-row` · dòng 503
- `tpl-team-manage-row` · dòng 515
- `tpl-team-pick-item` · dòng 526
- `tpl-team-filter-league-row` · dòng 535
- `tpl-team-filter-more` · dòng 546
- `tpl-range-chip` · dòng 549
- `tpl-date-tab` · dòng 552
- `tpl-schedule-date-tab` · dòng 555
- `tpl-schedule-day` · dòng 560
- `tpl-schedule-today-notice` · dòng 569
- `tpl-schedule-no-upcoming` · dòng 576
- `tpl-news-card` · dòng 584
- `tpl-rail-item` · dòng 588
- `tpl-rail-fav-sub` · dòng 600
- `tpl-rail-head-settings` · dòng 607
- `tpl-rail-head-add` · dòng 610
- `tpl-fav-manage-row` · dòng 613
- `tpl-fav-manage-section` · dòng 623
- `tpl-fav-manage-sync-hint` · dòng 632
- `tpl-rail-grip` · dòng 638
- `tpl-rail-star` · dòng 641
- `tpl-rail-link` · dòng 644
- `tpl-rail-results-group` · dòng 647
- `tpl-rail-empty` · dòng 653
- `tpl-page-btn` · dòng 656

</details>

<details>
<summary>Tuyến localhost đã mở</summary>

- 1440 px · `/lich-thi-dau` · mở được.
- 1440 px · `/ket-qua` · mở được.
- 1440 px · `/live` · mở được, kết thúc ở `/lich-thi-dau`.
- 375 px · `/lich-thi-dau` · mở được.
- 375 px · `/ket-qua` · mở được.
- 375 px · `/live` · mở được.

</details>

### Chi tiết giải

HTML `public/league-detail.html` · JS `public/js/league-detail.js`.

| Mã | Vùng | Key / tab | Selector | Trạng thái khai báo | Localhost |
| --- | --- | --- | --- | --- | --- |
| LG-05 | Banner giải | `banner` | `.vne-league-banner` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-04 | Bộ chọn giải | `picker` | `#league-picker-toggle` | Đã chạy | 375, 1440 / 375, 1440 |
| FAV-01 | Nút Theo dõi giải | `follow` | `#lg-favorite-league` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-05 | Thanh tab | `tabs` | `.lg-bar-tabs` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-01 | Dải trận | `strip` / `tong-quan` | `.vne-top-schedule-widget` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-05 | Tin lớn | `hero` / `tong-quan` | `#league-hero-article-container` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-05 | Danh sách tin | `news` / `tong-quan` | `#league-news-list-container` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-05 | BXH rút gọn | `standings-mini` / `tong-quan` | `.lg-news-standings` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-05 | Top cầu thủ ghi bàn | `scorers` / `tong-quan` | `.vne-sidebar-scorers-card` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-02 | Tab Lịch thi đấu | `fixtures` / `lich-thi-dau` | `#tab-pane-lich-thi-dau` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-06 | Bộ lọc của giải | `view` / `lich-thi-dau` | `.lg-view-wrap` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-02 | Tab Kết quả | `results` / `ket-qua` | `#tab-pane-ket-qua` | Đã chạy | 375, 1440 / 375, 1440 |
| LG-03 | Tab Bảng xếp hạng | `standings` / `bang-xep-hang` | `#tab-pane-bang-xep-hang` | Đã chạy | 375, 1440 / 375, 1440 |

Lượt mở mẫu ghi nhận 13/13 selector có phần tử và 13/13 vùng hiện ít nhất một lần.

<details>
<summary>Toàn bộ template trong HTML</summary>

- `tpl-lg-widget-match` · dòng 479
- `tpl-lg-widget-score` · dòng 482
- `tpl-lg-widget-more` · dòng 485
- `tpl-lg-news-hero` · dòng 488
- `tpl-lg-news-item` · dòng 491
- `tpl-lg-news-standings` · dòng 494
- `tpl-lg-news-standings-row` · dòng 504
- `tpl-lg-page-btn` · dòng 515
- `tpl-lg-predict` · dòng 518
- `tpl-lg-empty-row` · dòng 521
- `tpl-lg-mini-scorer-row` · dòng 524
- `tpl-lg-modal-team` · dòng 527
- `tpl-lg-check` · dòng 530
- `tpl-lg-banner` · dòng 533
- `tpl-lg-team-tag` · dòng 536
- `tpl-lg-pill` · dòng 539
- `tpl-lg-day-button` · dòng 542
- `tpl-lg-day-more` · dòng 545
- `tpl-lg-day-section` · dòng 548
- `tpl-lg-fixture-highlight` · dòng 551
- `tpl-lg-day-empty` · dòng 560
- `tpl-lg-group` · dòng 563
- `tpl-lg-match-row` · dòng 566
- `tpl-lg-score-finished` · dòng 569
- `tpl-lg-score-upcoming` · dòng 572
- `tpl-lg-full-st-row` · dòng 575
- `tpl-lg-forme-badge` · dòng 578
- `tpl-lg-legend-item` · dòng 581
- `tpl-lg-forme-empty` · dòng 585
- `tpl-lg-full-sc-row` · dòng 588
- `tpl-header-search` · dòng 593
- `tpl-header-search-group` · dòng 601
- `tpl-header-search-result` · dòng 602

</details>

<details>
<summary>Tuyến localhost đã mở</summary>

- 1440 px · `/giai-dau/ngoai-hang-anh` · mở được.
- 1440 px · `/giai-dau/ngoai-hang-anh/lich-thi-dau` · mở được.
- 1440 px · `/giai-dau/ngoai-hang-anh/ket-qua` · mở được.
- 1440 px · `/giai-dau/ngoai-hang-anh/bang-xep-hang` · mở được.
- 375 px · `/giai-dau/ngoai-hang-anh` · mở được.
- 375 px · `/giai-dau/ngoai-hang-anh/lich-thi-dau` · mở được.
- 375 px · `/giai-dau/ngoai-hang-anh/ket-qua` · mở được.
- 375 px · `/giai-dau/ngoai-hang-anh/bang-xep-hang` · mở được.

</details>

### Chi tiết đội

HTML `public/team-detail.html` · JS `public/js/team-detail.js`.

| Mã | Vùng | Key / tab | Selector | Trạng thái khai báo | Localhost |
| --- | --- | --- | --- | --- | --- |
| TM-04 | Banner đội | `banner` | `.vne-league-banner` | Đã chạy | 375, 1440 / 375, 1440 |
| FAV-01 | Nút Theo dõi đội | `follow` | `#tm-favorite-team` | Đã chạy | 375, 1440 / 375, 1440 |
| TM-04 | Thanh tab | `tabs` | `.tm-bar-tabs` | Đã chạy | 375, 1440 / 375, 1440 |
| TM-04 | Dải trận (đang ẩn) | `strip` | `.vne-top-schedule-widget` | Đang ẩn | — / 375, 1440 |
| TM-04 | Tin lớn | `hero` / `tong-quan` | `#league-hero-article-container` | Đã chạy | 375, 1440 / 375, 1440 |
| TM-04 | Danh sách tin | `news` / `tong-quan` | `#league-news-list-container` | Có lỗi | 375, 1440 / 375, 1440 |
| TM-01 | Lịch thi đấu (box) | `side-schedule` / `tong-quan` | `#tm-sidebar-schedule` | Đã chạy | 375, 1440 / 375, 1440 |
| TM-01 | BXH rút gọn | `side-standings` / `tong-quan` | `#tm-sidebar-standings` | Có lỗi | 375, 1440 / 375, 1440 |
| TM-05 | Tab Lịch thi đấu | `fixtures` / `lich-thi-dau` | `#tab-pane-lich-thi-dau` | Demo | 375, 1440 / 375, 1440 |
| CH-09 | Bộ lọc của đội | `filter` / `lich-thi-dau` | `#tm-fixture-filter-toggle, #tm-results-filter-toggle` | Đã chạy | 375, 1440 / 375, 1440 |
| TM-02 | Tab Kết quả | `results` / `ket-qua` | `#tab-pane-ket-qua` | Demo | 375, 1440 / 375, 1440 |
| TM-05 | Tab Bảng xếp hạng | `standings` / `bang-xep-hang` | `#tab-pane-bang-xep-hang` | Có lỗi | 375, 1440 / 375, 1440 |
| TM-03 | Tab Đội hình | `squad` / `doi-hinh` | `#tab-pane-doi-hinh` | Demo | 375, 1440 / 375, 1440 |

Lượt mở mẫu ghi nhận 13/13 selector có phần tử và 12/13 vùng hiện ít nhất một lần.

<details>
<summary>Toàn bộ template trong HTML</summary>

- `tpl-tm-match-row` · dòng 506
- `tpl-tm-score-finished` · dòng 509
- `tpl-tm-score-upcoming` · dòng 512
- `tpl-tm-fixture-option` · dòng 515
- `tpl-tm-fixture-empty` · dòng 518
- `tpl-tm-no-fixtures` · dòng 521
- `tpl-tm-day-button` · dòng 527
- `tpl-tm-day-section` · dòng 530
- `tpl-tm-day-more` · dòng 533
- `tpl-tm-widget-match` · dòng 536
- `tpl-tm-widget-score` · dòng 539
- `tpl-tm-news-hero` · dòng 542
- `tpl-tm-news-item` · dòng 545
- `tpl-tm-page-btn` · dòng 548
- `tpl-tm-predict` · dòng 551
- `tpl-tm-empty-row` · dòng 554
- `tpl-tm-modal-team` · dòng 557
- `tpl-tm-check` · dòng 560
- `tpl-tm-banner` · dòng 563
- `tpl-tm-team-tag` · dòng 566
- `tpl-tm-pill` · dòng 569
- `tpl-tm-round-group` · dòng 572
- `tpl-tm-round-list` · dòng 575
- `tpl-tm-rnews` · dòng 578
- `tpl-tm-sb-st-row` · dòng 581
- `tpl-tm-st-group-row` · dòng 584
- `tpl-tm-st-other-groups` · dòng 587
- `tpl-tm-st-notes-row` · dòng 590
- `tpl-tm-full-st-row` · dòng 593
- `tpl-tm-forme-badge` · dòng 596
- `tpl-tm-forme-empty` · dòng 599
- `tpl-tm-squad-stat` · dòng 602
- `tpl-tm-squad-group` · dòng 605
- `tpl-tm-squad-row` · dòng 608
- `tpl-tm-squad-details` · dòng 611
- `tpl-tm-pitch` · dòng 614
- `tpl-tm-pitch-row` · dòng 617
- `tpl-tm-pitch-node` · dòng 620
- `tpl-header-search` · dòng 625
- `tpl-header-search-group` · dòng 633
- `tpl-header-search-result` · dòng 634

</details>

<details>
<summary>Tuyến localhost đã mở</summary>

- 1440 px · `/doi-bong/barcelona` · mở được.
- 1440 px · `/doi-bong/barcelona/lich-thi-dau` · mở được.
- 1440 px · `/doi-bong/barcelona/ket-qua` · mở được.
- 1440 px · `/doi-bong/barcelona/bang-xep-hang` · mở được.
- 1440 px · `/doi-bong/barcelona/doi-hinh` · mở được.
- 375 px · `/doi-bong/barcelona` · mở được.
- 375 px · `/doi-bong/barcelona/lich-thi-dau` · mở được.
- 375 px · `/doi-bong/barcelona/ket-qua` · mở được.
- 375 px · `/doi-bong/barcelona/bang-xep-hang` · mở được.
- 375 px · `/doi-bong/barcelona/doi-hinh` · mở được.

</details>

### Chi tiết trận

HTML `public/match-detail.html` · JS `public/js/match-detail.js`, `public/js/match-live-blog.js`, `public/js/match-recap-article.js`.

| Mã | Vùng | Key / tab | Selector | Trạng thái khai báo | Localhost |
| --- | --- | --- | --- | --- | --- |
| MD-03 | Header trận | `card` | `.vne-match-detail-card` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-03 | Thanh ngày | `datebar` | `#md-header-date-bar` | Đã chạy | 375, 1440 / 375, 1440 |
| CH-02 | Nhãn trạng thái | `status` | `#md-status-pill` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-03 | Tỷ số / giờ đá | `score` | `#md-score-pill` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-03 | Nhắc lịch | `add-calendar` | `#md-calendar-action` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-03 | Người ghi bàn | `scorers` | `#md-scorers-grid` | Demo | 375, 1440 / 375, 1440 |
| CH-07 | Kênh phát sóng | `channels` | `#md-channel-row` | Đã chạy | — / 375, 1440 |
| MD-02 | Bộ tab theo giai đoạn | `tabs` | `.vne-md-tabs-bar` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-08 | Tab Tin tức | `news` / `tin-tuc` | `#md-news-tab-list` | Có lỗi | 375, 1440 / 375, 1440 |
| MD-08 | Khối tóm tắt | `summary` / `tin-tuc` | `.vne-md-sum-stack` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-04 | Tab Phong độ | `form` / `ket-qua-gan-day` | `#md-pane-ket-qua-gan-day` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-09 | Tab Đội hình | `lineups` / `doi-hinh-ra-san` | `#md-pane-doi-hinh-ra-san` | Demo | 375, 1440 / 375, 1440 |
| MD-09 | Tab Bảng xếp hạng | `standings` / `bang-xep-hang` | `#md-pane-bang-xep-hang` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-09 | Tab Trận liên quan | `related` / `tran-lien-quan` | `#md-pane-tran-lien-quan` | Đã chạy | 375, 1440 / 375, 1440 |
| MD-11 | Tab Diễn biến | `timeline` / `dien-bien` | `#md-pane-dien-bien` | Demo | 375, 1440 / 375, 1440 |
| MD-09 | Tab Thống kê | `stats` / `thong-ke` | `#md-pane-thong-ke` | Demo | 375, 1440 / 375, 1440 |
| MD-09 | Tab Tường thuật | `commentary` / `tuong-thuat` | `#md-pane-tuong-thuat` | Có lỗi | 375, 1440 / 375, 1440 |
| MD-09 | Tab Tổng thuật | `recap` / `tong-thuat` | `#md-pane-tong-thuat` | Có lỗi | 375, 1440 / 375, 1440 |
| MD-07 | Cột quảng cáo | `ads` | `.vne-sidebar-left, #sis_right` | Đã chạy | 1440 / 375, 1440 |

Lượt mở mẫu ghi nhận 19/19 selector có phần tử và 18/19 vùng hiện ít nhất một lần.

<details>
<summary>Toàn bộ template trong HTML</summary>

- `tpl-md-filter-item` · dòng 480
- `tpl-md-news-card` · dòng 483
- `tpl-md-scorer-home` · dòng 486
- `tpl-md-scorer-away` · dòng 489
- `tpl-md-st-row` · dòng 492
- `tpl-md-standings-other-title` · dòng 495
- `tpl-md-standings-table` · dòng 498
- `tpl-md-standings-form-symbol` · dòng 528
- `tpl-md-standings-empty` · dòng 531
- `tpl-md-stat-row` · dòng 534
- `tpl-md-roster-home` · dòng 538
- `tpl-md-roster-away` · dòng 541
- `tpl-md-pitch-row` · dòng 544
- `tpl-md-pitch-node` · dòng 547
- `tpl-md-form-badge` · dòng 551
- `tpl-md-match-upcoming` · dòng 555
- `tpl-md-match-finished` · dòng 558
- `tpl-md-rows-group` · dòng 573
- `tpl-md-rel-list` · dòng 576
- `tpl-md-rel-item` · dòng 579
- `tpl-md-rel-empty` · dòng 582
- `tpl-md-sb-standings` · dòng 586
- `tpl-md-sb-row` · dòng 589
- `tpl-md-tl-row` · dòng 593
- `tpl-md-tl-milestone` · dòng 596
- `tpl-md-tl-line` · dòng 599
- `tpl-md-tl-sub` · dòng 602
- `tpl-md-shootout` · dòng 605
- `tpl-md-shootout-row` · dòng 608
- `tpl-md-shootout-player` · dòng 611
- `tpl-md-channel-pill` · dòng 616
- `tpl-md-channel-item` · dòng 619
- `tpl-md-score-plain` · dòng 622
- `tpl-md-score-pen` · dòng 625
- `tpl-md-score-kickoff` · dòng 650
- `tpl-md-score-off` · dòng 656
- `tpl-md-dock` · dòng 660
- `tpl-md-tl-mark` · dòng 663
- `tpl-md-cm-row` · dòng 666
- `tpl-md-cm-title` · dòng 669
- `tpl-md-cmt-item` · dòng 695
- `tpl-md-live-sort` · dòng 698
- `tpl-md-live-block` · dòng 701
- `tpl-md-live-video` · dòng 704
- `tpl-md-cm-live` · dòng 707
- `tpl-md-recap-figure` · dòng 710
- `tpl-md-recap-byline` · dòng 719
- `tpl-md-recap-ad` · dòng 728
- `tpl-md-recap-title` · dòng 731
- `tpl-md-roster-more` · dòng 734
- `tpl-md-demo` · dòng 738
- `tpl-md-demo-opt` · dòng 741
- `tpl-md-stats-section` · dòng 745
- `tpl-md-stats-standings-action` · dòng 751
- `tpl-md-stats-heading-action` · dòng 754
- `tpl-md-sum-stack` · dòng 757
- `tpl-md-sum-card` · dòng 760
- `tpl-md-sum-form-more` · dòng 763
- `tpl-md-sum-sub` · dòng 766
- `tpl-md-sum-logo` · dòng 769
- `tpl-md-sum-events` · dòng 772
- `tpl-md-sum-ev` · dòng 775
- `tpl-md-sum-stats` · dòng 778
- `tpl-md-sum-form-grid` · dòng 781
- `tpl-md-sum-form-team` · dòng 784
- `tpl-md-sum-table` · dòng 787
- `tpl-md-sum-st-row` · dòng 790
- `tpl-md-sum-rows` · dòng 793
- `tpl-md-sum-lineups` · dòng 796
- `tpl-md-sum-lu` · dòng 799
- `tpl-header-search` · dòng 804
- `tpl-header-search-group` · dòng 812
- `tpl-header-search-result` · dòng 813

</details>

<details>
<summary>Tuyến localhost đã mở</summary>

- 1440 px · `/tran-dau/man-city-vs-fulham-1557474/tin-tuc` · mở được.
- 1440 px · `/tran-dau/man-city-vs-fulham-1557474/ket-qua-gan-day` · mở được.
- 1440 px · `/tran-dau/man-city-vs-fulham-1557474/doi-hinh-ra-san` · mở được.
- 1440 px · `/tran-dau/man-city-vs-fulham-1557474/bang-xep-hang` · mở được.
- 1440 px · `/tran-dau/man-city-vs-fulham-1557474/tran-lien-quan` · mở được.
- 1440 px · `/tran-dau/arsenal-vs-chelsea-999001/dien-bien` · mở được.
- 1440 px · `/tran-dau/arsenal-vs-chelsea-999001/thong-ke` · mở được.
- 1440 px · `/tran-dau/psg-vs-barca-1001/tuong-thuat` · mở được, kết thúc ở `/tran-dau/psg-vs-barca-1001/tin-tuc`.
- 1440 px · `/tran-dau/psg-vs-barca-1001/tong-thuat` · mở được, kết thúc ở `/tran-dau/psg-vs-barca-1001/tin-tuc`.
- 375 px · `/tran-dau/man-city-vs-fulham-1557474/tin-tuc` · mở được.
- 375 px · `/tran-dau/man-city-vs-fulham-1557474/ket-qua-gan-day` · mở được.
- 375 px · `/tran-dau/man-city-vs-fulham-1557474/doi-hinh-ra-san` · mở được.
- 375 px · `/tran-dau/man-city-vs-fulham-1557474/bang-xep-hang` · mở được.
- 375 px · `/tran-dau/man-city-vs-fulham-1557474/tran-lien-quan` · mở được.
- 375 px · `/tran-dau/arsenal-vs-chelsea-999001/dien-bien` · mở được.
- 375 px · `/tran-dau/arsenal-vs-chelsea-999001/thong-ke` · mở được.
- 375 px · `/tran-dau/psg-vs-barca-1001/tuong-thuat` · mở được, kết thúc ở `/tran-dau/psg-vs-barca-1001/tin-tuc`.
- 375 px · `/tran-dau/psg-vs-barca-1001/tong-thuat` · mở được, kết thúc ở `/tran-dau/psg-vs-barca-1001/tin-tuc`.
- 1440 px · `/tran-dau/man-utd-vs-aston-villa-1557464/tuong-thuat` · mở được.
- 1440 px · `/tran-dau/man-utd-vs-aston-villa-1557464/tong-thuat` · mở được.
- 375 px · `/tran-dau/man-utd-vs-aston-villa-1557464/tuong-thuat` · mở được.
- 375 px · `/tran-dau/man-utd-vs-aston-villa-1557464/tong-thuat` · mở được.

</details>

## Tương tác được tạo từ JavaScript

Danh sách ghi các giá trị cố định của thuộc tính hành động. Với nút tạo từ biến, sự kiện gắn trực tiếp hoặc dữ liệu từ API, tra thêm trong các tệp được liệt kê.

- `public/js/app.js`: `data-action=chooseCalLeague` (2816), `data-action=clearMatchStatus` (757), `data-action=closeCalendar` (2625), `data-action=ensureAllTeams` (1731), `data-action=goNextMatchDay` (4246), `data-action=moreResults` (4001), `data-action=openMobileFavManager` (1518/1529), `data-action=openMobileFavSort` (1513), `data-action=openTeamFilter` (555), `data-action=openTeamFilterScreen` (1494/1508/1530), `data-action=pickCalRound` (2780), `data-action=pickCalWeek` (2704), `data-action=pickMoreLeague` (890), `data-action=resetCalView` (2624), `data-action=retrySchedule` (3846), `data-action=scrollCalRoundTo` (2784), `data-action=selectLeagueTab` (532/533/549/800/2232), `data-action=selectTeamFilterLeague` (1054), `data-action=setCalTab` (2623), `data-action=setMatchStatus` (634), `data-action=showPastDays` (3381), `data-action=stepCalMonth` (2682/2684), `data-action=stepRange` (2226), `data-action=switchMode` (4247), `data-action=toggleCalLeague` (2794/2800), `data-action=toggleFavoriteTeamsMore` (678), `data-action=toggleFavoritesFilter` (674), `data-action=toggleFilterFavLeague` (1504), `data-action=toggleLeagueMore` (553), `data-action=togglePopularTeams` (1528), `data-action=toggleTeamStripMore` (759), `data-input-action=renderCalLeagueList` (2793).
- `public/js/home-rail.js`: `data-action=favManagerClose` (990/1074/1142/1152/1178).
- `public/js/league-detail.js`: `data-action=applyViewTeams` (1886), `data-action=clearAllSelectedTeams` (1069), `data-action=clearViewTeams` (1787), `data-action=closeFixturesView` (1877), `data-action=pickFixturesViewRound` (1537), `data-action=resetFixturesView` (1885), `data-action=setFixturesViewTab` (1881), `data-action=setFixturesViewWeekGrid` (1519), `data-action=stepFixturesViewMonth` (1595/1597), `data-action=toggleViewFavTeam` (1666), `data-action=toggleViewFavTeams` (1764), `data-action=toggleViewTeam` (1658), `data-input-action=searchViewTeams` (1782).
- `public/js/team-detail.js`: `data-action=applyTeamFixtureFilter` (2025/2033/2098), `data-action=setTeamFixtureFilterMode` (2082), `data-action=setTeamFixtureWeekGrid` (2053/2135), `data-action=stepTeamFixtureMonth` (2039).
- `public/js/auth.js`: `data-auth-menu=favs` (307), `data-auth-menu=logout` (308).
- `public/js/core/actions.js`: `data-action=closeModalOnBackdrop` (15), `data-action=goToMatchDetail` (11), `data-action=selectDate` (6), `data-action=stepRange` (7), `data-action=switchMode` (9), `data-action=toggleGroupRows` (8), `data-input-action=renderCalLeagueList` (14), `data-input-action=renderFavResults` (13).
- `public/js/dev-specs.js`: `data-action=switchLeagueTab` (191).

## Phần kiểm riêng khi triển khai

- Mở từng hộp thoại, nhập từ khóa tìm kiếm, thử mở rộng và thu gọn bằng bàn phím. Dùng phiên thử riêng cho người chưa đăng nhập và người đã đăng nhập.
- Dùng mẫu phù hợp để thử khi tải chậm, không có dữ liệu, API báo lỗi, thiếu logo, giải chia nhiều bảng hoặc trận có trạng thái hiếm.
- Kiểm tra từng liên kết và tab có chuyển đúng trang hoặc đúng mục. Thử thao tác và đối chiếu dữ liệu trong từng trường hợp.
