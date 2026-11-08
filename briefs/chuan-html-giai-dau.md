# Brief: chuan-html-giai-dau

## Mục tiêu
Đưa trang **league-detail.html** (và `public/js/league-detail.js`) về chuẩn cấu trúc HTML của dự án đã được thí điểm ở trang chủ: đúng 1 `<main>` + 1 `<h1>`, mỗi khối là `<section>` có `id` + `aria-labelledby`, heading đúng cấp, không `style=""`/`onclick`/`onerror` nội tuyến, markup lặp lại nằm trong `<template>`, phần tử bấm được là `<a href>`/`<button data-action>`. **Giao diện hiển thị không được thay đổi** (DEV cần HTML sạch để tích hợp; người dùng cuối không thấy khác biệt).

## Đọc trước khi làm (bắt buộc, theo thứ tự)
1. `HANDOFF.md`, `AGENTS.md` (quy tắc VDS: chỉ token `--vds-*`, không gán cứng màu/px/font; chip/tab/nút VDS viết bằng thẻ `<vds-*>` khi dựng mới; icon qua `<vds-icon name="…">`).
2. `docs/chuan-cau-truc-html.md` — mục 3 (chuẩn đích, quy tắc bắt buộc) và mục 5 (kết quả thí điểm trang chủ).
3. Bản thí điểm làm mẫu: `public/index.html` (3 `<template>`, cấu trúc khung), `public/js/app.js` (hàm `matchRowEl`, `leagueGroupEl`, `groupRowsSplit`, `matchDetailHref`), `public/js/core/actions.js` (cách dùng `data-action`, `data-arg`, `data-arg2`, `data-pass-event`, `data-event-first`, `data-stop`, `data-input-action`, `data-input-arg`, `data-fallback`, `data-fallback-fn`), `public/css/pages/home.css`.

## Hiện trạng trang này (số liệu đo 08/11/2026)
- `league-detail.html` (688 dòng): 3 thẻ `<main>` (dòng 140 và 2 thẻ lồng trong tab pane, dòng ~292, ~414) và 3 thẻ `<h1>` (banner dòng 102; tiêu đề tab Lịch thi đấu ~225; tab Kết quả ~347). 80 `style=""`, 23 `onclick`, 14 `<svg>` dán thẳng, 12 `data-lucide`. 2 hộp thoại `div.vne-modal-backdrop` (`modal-predict`, `modal-highlight`). Footer khai báo thủ công cuối file (giữ, `footer.js` sẽ dựng lại).
- `js/league-detail.js` (2217 dòng): 20 `onclick=`, 19 `onerror=`, 70 `style="`. Hàng trận dựng bằng hàm `lgMatchRowHtml` và `lgGroupHtml`; widget đầu trang `renderTopMatchWidget` (item `.vne-widget-match-item` có `onclick="goToMatchDetail(…)"`); mục dự đoán `.vne-prediction-item` + `.vne-btn-predict`. Có hàm `goToMatchDetail`, `toSeoSlug`.
- Trang có 4 tab pane `#tab-pane-tong-quan`, `#tab-pane-lich-thi-dau`, `#tab-pane-ket-qua`, `#tab-pane-bang-xep-hang` (class `vne-tab-pane`, bật tắt bằng class `active` do JS điều khiển).
URL để kiểm tra khi chạy `npm start` (cổng 3000): /giai-dau/ngoai-hang-anh, /giai-dau/ngoai-hang-anh/lich-thi-dau, /giai-dau/ngoai-hang-anh/ket-qua, /giai-dau/ngoai-hang-anh/bang-xep-hang.

## File được phép sửa / tạo
- `public/league-detail.html`
- `public/js/league-detail.js`
- `public/css/pages/league-detail.css` (tạo mới; chứa mọi CSS chuyển từ nội tuyến, theo mục lục như `home.css`)

## File chỉ đọc (để tham chiếu — KHÔNG sửa)
- `public/index.html`, `public/js/app.js`, `public/js/core/actions.js`, `public/css/pages/home.css`, `docs/chuan-cau-truc-html.md`
- `public/css/style.css`, `public/css/vds-adaptations.css` (CSS dùng chung, đang có hơn 1.100 `!important`; tìm quy tắc cũ bằng `grep -n` nhưng không sửa)
- `public/js/footer.js`, `public/js/vds-icons.js`, `public/vds/vds-helper.js`, mọi file HTML/JS của trang khác, `server.js`
- `HANDOFF.md` (Claude cập nhật sau khi nhận kết quả)
- `public/mobile-preview.html`, `public/dev-preview-btn.js` (công cụ nội bộ — không đụng, không đưa vào đâu cả)

Các brief `chuan-html-*` khác chạy song song, mỗi brief một trang: chỉ sửa đúng file được liệt kê ở trên để không xung đột khi merge. Nếu cần thêm tính năng cho `actions.js` hoặc sửa CSS dùng chung, KHÔNG tự làm — ghi vào "Câu hỏi còn mở" kèm đề xuất, và dùng hàm riêng của trang trong `league-detail.js` làm tạm.

## Yêu cầu chi tiết
**A. Khung trang (HTML)**
1. Đúng 1 `<main id="main">`; thêm `<a class="skip-link" href="#main">Bỏ qua tới nội dung chính</a>` ngay sau `<body>` (class `skip-link` đã có trong `css/pages/home.css` — vì file đó không nạp ở trang này, chép 2 quy tắc `.skip-link` / `.skip-link:focus` vào CSS trang của bạn).
2. Đúng 1 `<h1>`; heading liên tục (`h1` → `h2` → `h3`, không nhảy cấp); tiêu đề khối đang là `div`/`span` thì đổi thành heading nhưng GIỮ nguyên class để CSS cũ vẫn áp dụng (nếu thẻ heading làm lệch lề/cỡ chữ thì bù bằng quy tắc `margin: 0` / `font: inherit` trong CSS trang).
3. Mỗi khối nội dung là `<section id="…" aria-labelledby="…">`; quảng cáo là `<aside class="… ad-slot" aria-label="Quảng cáo">`; danh sách có thứ tự là `<ol>`, còn lại `<ul>`; tin là `<article>`; giờ là `<time datetime="…">`; thanh điều hướng là `<nav aria-label="…">`.
4. Hộp thoại: giữ `div.vne-modal-backdrop` (CHƯA đổi sang `<dialog>`), nhưng thêm `role="dialog" aria-modal="true" aria-labelledby` trên khung nội dung và tiêu đề là `<h2>`; nút đóng có `aria-label`.
5. Footer: giữ phần tử `<footer class="vne-footer site-footer"></footer>` (nội dung do `footer.js` dựng); bỏ `style=""` nếu có.
6. Thứ tự nạp trong `<head>`: font → token → component VDS → `style.css` → `vds-adaptations.css` → `/css/pages/league-detail.css?v=1`. Thứ tự `<script>` cuối `<body>`: `/js/core/actions.js?v=1` → `/js/footer.js?v=1` → JS trang. **Tăng số `?v=` của JS trang lên 1 đơn vị** (chống cache).
7. Giữ nguyên MỌI `id` đang có (JS tham chiếu) và mọi class `vne-*` đang có trên phần tử cũ.

**B. Bỏ nội tuyến**
8. HTML: 0 `style="`, 0 `onclick=`, 0 `onerror=`, 0 `oninput=`, 0 `onkeydown=`, 0 `onchange=`, 0 thẻ `<style>`. Mỗi `style=""` chuyển thành class ý nghĩa tên theo quy ước `lg-<tên>` (vd `lg-hero-note`) và rule trong CSS trang với GIÁ TRỊ Y HỆT (chỉ dùng `var(--vds-*)` như đang dùng; giá trị cứng đang có sẵn thì giữ nguyên, không "chuẩn hoá" thêm trong lượt này).
9. Lưu ý specificity: `style=""` luôn thắng class. Khi chuyển, nếu rule cũ trong `vds-adaptations.css` có `!important` hoặc specificity cao hơn → viết selector đủ mạnh (tiền tố `body .lg-…` hoặc kết hợp class cha) trước; chỉ dùng `!important` khi không còn cách nào và LIỆT KÊ từng chỗ trong báo cáo.
10. `onclick="fn(args)"` → `data-action="fn"` + `data-arg`/`data-arg2` (xem `actions.js`; tham số là chuỗi/số/`null`/`true`/`false`; `@this` truyền phần tử, `@value` chỉ dùng với `data-input-arg`). `onclick` có `event.stopPropagation()` → thêm `data-stop`. Cần truyền `event` → `data-pass-event` (`data-event-first` nếu `event` là tham số đầu). `onclick="window.location.href='…'"` → đổi phần tử thành `<a href="…">`. `onerror="this.src='X'"` → `data-fallback="X"`; `onerror="this.hidden=true"` → `data-fallback="hide"`; handler khác → `data-fallback-fn="tênHàmToànCục"` (hàm nhận `img`).
11. Phần tử không phải `button`/`a` mà đóng vai nút → thêm `role="button" tabindex="0"` (`actions.js` đã xử lý Enter/Space) hoặc đổi thành `<button type="button">`.
12. JS của trang: các chuỗi HTML dựng động cũng phải theo A+B (không `onclick`/`onerror` trong chuỗi). `style="` trong chuỗi JS chỉ được còn lại khi giá trị phụ thuộc dữ liệu lúc chạy (vd `width:${pct}%`); mọi `style=""` tĩnh chuyển thành class + CSS trang.
13. Markup lặp lại (hàng trận, nhóm, thẻ…) dựng từ `<template id="tpl-lg-…">` đặt trong file HTML của trang bằng `cloneNode` + điền `textContent`/thuộc tính (như `matchRowEl` trong `app.js`); không nối chuỗi HTML dài trong JS. Nội dung do server/API trả về dạng HTML thô (nếu có) thì giữ `innerHTML` và ghi rõ trong báo cáo.
14. Hàng/thẻ dẫn tới trang chi tiết trận phải là `<a href="/tran-dau/<slug-chủ>-vs-<slug-khách>-<fixture_id>">` — cùng quy tắc với `matchDetailHref` ở `app.js` (slug bằng hàm `toSeoSlug` đã có trong JS của trang). Xoá hàm `goToMatchDetail` của trang nếu không còn nơi gọi.
15. Icon: `<i data-lucide>` và `<svg>` dán thẳng → `<vds-icon name="Tên__Regular__Cỡ" size="Cỡ">` (tên phải tồn tại trong `public/vds-0.5.0/icons`, kiểm bằng `ls`; icon trang trí thêm `aria-hidden="true"`). Chỗ nào không có tên tương ứng thì giữ nguyên và ghi vào "Câu hỏi còn mở".
16. Ảnh `<img>`: có `alt`, `loading="lazy"` (trừ ảnh đầu trang), `decoding="async"`; nếu biết kích thước thì thêm `width`/`height` mà không làm đổi kích thước hiển thị (CSS đang đặt kích thước thì giữ nguyên).

**C. Đặc thù trang này**
- Mỗi tab pane đổi thành `<section role="tabpanel" aria-labelledby="…">` (giữ nguyên `id` và class `vne-tab-pane`; JS bật/tắt bằng class `active` vẫn phải chạy). Thanh `nav.vne-league-subnav` giữ nguyên chức năng; nếu thêm `role="tab"` thì phải khớp `aria-controls` ↔ id pane.
- Chỉ giữ 1 `<h1>`: tên giải ở banner (`#detail-league-name`). Hai `<h1>` trong tab pane (`#fixtures-main-title`, `#hub-main-title`) đổi thành `<h2>` nhưng GIỮ class `vne-results-main-h1` và id để JS/CSS cũ hoạt động; tiêu đề tab Tổng quan và Bảng xếp hạng nếu đang là `div` thì đổi thành `h2` tương tự.
- 2 thẻ `<main class="vne-hub-main-content">` lồng trong tab pane đổi thành `<div class="vne-hub-main-content">`. Kiểm tra CSS (`grep -n "main" css/*.css`) xem có quy tắc theo tên thẻ `main` nào đang áp lên chúng không; nếu có, chuyển thành quy tắc theo class trong file CSS trang để kết quả hiển thị không đổi.
- Hàng trận trong tab Lịch thi đấu / Kết quả (`lgMatchRowHtml`): thành `<li><a class="vne-match-row" href="/tran-dau/<slug>">…` như trang chủ (xem `matchRowEl` trong `public/js/app.js`), nhóm (`lgGroupHtml`) thành `<section>` + `<h2>` + `<ol>`. Dựng từ `<template>` đặt trong `league-detail.html` (đặt tên `tpl-lg-match-row`, `tpl-lg-group`). Widget đầu trang và mục dự đoán: phần tử bấm được là `<a href>`; nút "Dự đoán" là `<button data-action="…">`.
- 14 `<svg>` dán thẳng và 12 `data-lucide`: đổi sang `<vds-icon name="…">` (tên icon phải có trong `public/vds-0.5.0/icons`; dùng bảng map trong `public/js/vds-icons.js` làm tham khảo). Không tìm được tên icon tương ứng → giữ nguyên chỗ đó và ghi vào "Câu hỏi còn mở".

## Việc cũng phải làm (Sol làm đúng chữ, nên liệt kê rõ)
- Xử lý lỗi và edge case: dữ liệu thiếu (không có trận, không có logo, API lỗi) phải hiển thị như cũ; `getElementById(...)` có thể trả `null` sau khi đổi cấu trúc → kiểm tra mọi chỗ JS tham chiếu id/class bạn đã đổi (`grep -n` toàn trang) để không gây lỗi runtime.
- Viết hoặc cập nhật test: dự án chưa có test tự động, không cần viết. Thay vào đó chạy các lệnh kiểm tra bên dưới và dán output thật.
- Cập nhật tài liệu nếu đổi API: nếu thêm `data-action` mới hay hàm toàn cục mới, liệt kê trong báo cáo (tên hàm, nơi định nghĩa, nơi dùng). KHÔNG sửa `HANDOFF.md` và `docs/`.

## Không làm
- Không đổi giao diện, bố cục, màu, cỡ chữ, văn bản hiển thị, hành vi lọc/tab/tìm kiếm/điều hướng.
- Không đổi tên class `vne-*` hiện có, không đổi/xoá `id` hiện có; không xoá quy tắc trong `style.css` / `vds-adaptations.css`.
- Không đổi hộp thoại sang `<dialog>`; không thay `div` tab bằng component `<vds-tabs>` (để lượt sau).
- Không sửa file ngoài danh sách; không cài dependency; không commit, không push, không đổi branch (làm trong worktree được giao).
- Không đưa `public/mobile-preview.html`, `public/dev-preview-btn.js` vào bất kỳ file nào.
- Không thêm tính năng ngoài brief; không "tiện tay" sửa lỗi đã biết (vd `[object Object]` ở cột "Bàn" của Top ghi bàn, title "0 - 0" của trận demo) — chỉ ghi vào "Câu hỏi còn mở" nếu gặp.

## Tiêu chí nghiệm thu
- [ ] `grep -c "<main" public/league-detail.html` = 1 và `grep -c "<h1" public/league-detail.html` = 1 (hoặc đúng số được giải thích trong báo cáo).
- [ ] `grep -cE 'style="|onclick=|onerror=|oninput=|onkeydown=|onchange=|<style' public/league-detail.html` = 0.
- [ ] `grep -cE 'onclick=|onerror=|oninput=|onkeydown=|onchange=' public/js/league-detail.js` = 0; số `style="` còn lại trong `public/js/league-detail.js` chỉ gồm giá trị động và đã được liệt kê trong báo cáo.
- [ ] Không còn `data-lucide` và `<svg` dán trực tiếp trong HTML/JS của trang, trừ chỗ đã ghi ở "Câu hỏi còn mở".
- [ ] Mọi `id` có trong HTML cũ vẫn còn (đối chiếu bằng `git diff` hoặc so danh sách id trước–sau; dán kết quả so sánh).
- [ ] `git diff --stat` chỉ gồm các file trong "File được phép sửa / tạo".
- [ ] Hộp thoại có `role="dialog" aria-modal="true" aria-labelledby`; có skip-link; link thật cho mọi điều hướng trận.
- [ ] Claude sẽ so số đo giao diện trước–sau ở 1440px và 375px; Sol không cần chụp màn hình, nhưng phải giữ đúng quy tắc "không đổi giao diện" ở trên.

## Lệnh kiểm tra
- `node --check public/js/league-detail.js`
- `git diff --check`
- `git diff --stat`
- `grep -c "<main" public/league-detail.html; grep -c "<h1" public/league-detail.html`
- `grep -cE 'style="|onclick=|onerror=|oninput=|onkeydown=|onchange=|<style' public/league-detail.html`
- `grep -cE 'onclick=|onerror=|oninput=|onkeydown=|onchange=' public/js/league-detail.js; grep -c 'style="' public/js/league-detail.js`
- So sánh id trước–sau: `git show HEAD:public/league-detail.html | grep -o ' id="[^"]*"' | sort > /tmp/ids_before.txt; grep -o ' id="[^"]*"' public/league-detail.html | sort > /tmp/ids_after.txt; comm -23 /tmp/ids_before.txt /tmp/ids_after.txt` (kết quả mong đợi: rỗng, hoặc chỉ id đã được thay có giải thích).
- Tuỳ chọn nếu chạy được: `npm start` rồi `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/<đường dẫn trang>` (kỳ vọng 200).

## Báo cáo cuối
File đã đổi; output kiểm tra nguyên văn (không tóm tắt); danh sách class mới thêm và CSS tương ứng; mọi chỗ phải dùng `!important` mới (nếu có); các `style="` động còn lại trong JS; các `data-action` / hàm toàn cục mới; phương án đã chọn ở những chỗ có lựa chọn (vd vị trí `<h1>`); việc chưa làm; câu hỏi còn mở.
