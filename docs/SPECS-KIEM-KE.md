# Kiểm kê Specs bóng đá

Bản rà soát 18/11/2026. Phạm vi gồm Lịch thi đấu / Kết quả / Live, Chi tiết giải, Chi tiết đội và Chi tiết trận. Đơn vị đếm là khai báo trong mã nguồn. Các hàng trận, đội và giải lặp theo dữ liệu dùng chung một mẫu.

[Danh sách từng phần tử HTML và template](SPECS-ELEMENTS.tsv) ghi file, dòng, thẻ, ID, class, vai trò, hành động, liên kết và cờ trạng thái. Bảng bên dưới đối chiếu toàn bộ vùng đã khai báo trong Specs với các vùng còn cần đặc tả riêng.

## Số lượng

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

## Vùng con cần đối chiếu khi chuẩn hóa

Các mục sau đang được gộp trong một vùng lớn, chỉ ghi trong tài liệu hoặc có mẫu/điều khiển riêng trong code. Ghi rõ từng trạng thái trong Rule. Tách vùng riêng khi cần soi và thử độc lập.

### Kết quả cần xử lý khi rà Specs

- **LTD-08 · Hàng chip giải và yêu thích.** Selector hiện tại trỏ đến `#mobile-league-chips-container`, phần tử có trong DOM nhưng không hiện ở cả hai chiều rộng đã thử. CSS ẩn dải chip cũ trên mobile và các điều khiển đang dùng nằm trong `#league-tabs`. Đối chiếu phạm vi dải chính trước khi cập nhật target.
- **TM-04 · Dải trận của đội.** Có DOM, không hiện trong mẫu Barcelona. Specs hiện đã đánh dấu đang ẩn.
- **CH-07 · Kênh phát sóng ở chi tiết trận.** Có DOM, chưa ghi nhận hàng kênh hiện. Cần mẫu có dữ liệu kênh.
- **Tab Thông tin của trận.** Có `#md-tab-btn-thong-tin` và `#md-pane-thong-tin` trong markup. Chưa có vùng soi riêng. Kiểm điều kiện kích hoạt trước khi mô tả đây là tab đang dùng.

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
| LTD-08 | Hàng chip giải và yêu thích | `chips` | `#mobile-league-chips-container` | Đã chạy | — / 375, 1440 |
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

Danh sách dưới đây lấy các giá trị tĩnh khai báo dưới dạng chuỗi cho thuộc tính hành động. Hàm tạo nút bằng biến, listener gắn trực tiếp và dữ liệu từ API cần tra thêm trong các file đã liệt kê.

- `public/js/app.js`: `data-action=chooseCalLeague` (2816), `data-action=clearMatchStatus` (757), `data-action=closeCalendar` (2625), `data-action=ensureAllTeams` (1731), `data-action=goNextMatchDay` (4246), `data-action=moreResults` (4001), `data-action=openMobileFavManager` (1518/1529), `data-action=openMobileFavSort` (1513), `data-action=openTeamFilter` (555), `data-action=openTeamFilterScreen` (1494/1508/1530), `data-action=pickCalRound` (2780), `data-action=pickCalWeek` (2704), `data-action=pickMoreLeague` (890), `data-action=resetCalView` (2624), `data-action=retrySchedule` (3846), `data-action=scrollCalRoundTo` (2784), `data-action=selectLeagueTab` (532/533/549/800/2232), `data-action=selectTeamFilterLeague` (1054), `data-action=setCalTab` (2623), `data-action=setMatchStatus` (634), `data-action=showPastDays` (3381), `data-action=stepCalMonth` (2682/2684), `data-action=stepRange` (2226), `data-action=switchMode` (4247), `data-action=toggleCalLeague` (2794/2800), `data-action=toggleFavoriteTeamsMore` (678), `data-action=toggleFavoritesFilter` (674), `data-action=toggleFilterFavLeague` (1504), `data-action=toggleLeagueMore` (553), `data-action=togglePopularTeams` (1528), `data-action=toggleTeamStripMore` (759), `data-input-action=renderCalLeagueList` (2793).
- `public/js/home-rail.js`: `data-action=favManagerClose` (990/1074/1142/1152/1178).
- `public/js/league-detail.js`: `data-action=applyViewTeams` (1886), `data-action=clearAllSelectedTeams` (1069), `data-action=clearViewTeams` (1787), `data-action=closeFixturesView` (1877), `data-action=pickFixturesViewRound` (1537), `data-action=resetFixturesView` (1885), `data-action=setFixturesViewTab` (1881), `data-action=setFixturesViewWeekGrid` (1519), `data-action=stepFixturesViewMonth` (1595/1597), `data-action=toggleViewFavTeam` (1666), `data-action=toggleViewFavTeams` (1764), `data-action=toggleViewTeam` (1658), `data-input-action=searchViewTeams` (1782).
- `public/js/team-detail.js`: `data-action=applyTeamFixtureFilter` (2025/2033/2098), `data-action=setTeamFixtureFilterMode` (2082), `data-action=setTeamFixtureWeekGrid` (2053/2135), `data-action=stepTeamFixtureMonth` (2039).
- `public/js/auth.js`: `data-auth-menu=favs` (307), `data-auth-menu=logout` (308).
- `public/js/core/actions.js`: `data-action=closeModalOnBackdrop` (15), `data-action=goToMatchDetail` (11), `data-action=selectDate` (6), `data-action=stepRange` (7), `data-action=switchMode` (9), `data-action=toggleGroupRows` (8), `data-input-action=renderCalLeagueList` (14), `data-input-action=renderFavResults` (13).
- `public/js/dev-specs.js`: `data-action=switchLeagueTab` (191).

## Phần kiểm riêng khi triển khai

- Mở từng popup, nhập tìm kiếm, mở/thu gọn và kiểm bằng bàn phím. Kiểm khách và đã đăng nhập bằng phiên thử riêng.
- Tái hiện tải chậm, dữ liệu rỗng, lỗi API, thiếu logo, giải nhiều bảng và các trạng thái trận hiếm bằng mẫu dữ liệu phù hợp.
- Đối chiếu các liên kết và tab chuyển hướng. Việc một trang mở được chưa xác nhận thao tác hoặc dữ liệu trong mọi biến thể.
