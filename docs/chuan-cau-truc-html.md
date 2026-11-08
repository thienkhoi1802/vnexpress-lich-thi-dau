# Chuẩn cấu trúc HTML — dự án Lịch thi đấu

> Phân tích ngược cách tổ chức của chuyên trang `https://vnexpress.net/du-lich/travel-awards` (đo trực tiếp ngày 08/11/2026), so với HTML hiện tại của dự án, và chuẩn đích để DEV tích hợp được.
> Phần màu, chữ, khoảng cách vẫn theo VDS 0.5.0 (`AGENTS.md`); tài liệu này chỉ nói về **cấu trúc HTML, cách đặt tên, cách tách CSS/JS**.

---

## 1. Travel Awards tổ chức HTML thế nào

### 1.1 Khung trang
```
body
├─ section#supper_masthead.section-ads-top        ← slot quảng cáo, tách riêng, không lẫn vào nội dung
├─ div.travel-header-slot > div.travel-header
│   ├─ section.section-top-header > div.container  ← thanh VnExpress dùng chung
│   └─ header#top-header.top-header > div.layout-container > nav
├─ div.wrap-homepage
│   ├─ section#main.section-travel.home-hero …     ← mỗi khối nội dung = 1 <section>
│   ├─ section#about.section-travel.home-about.surface.surface--primary.section--primary
│   ├─ section#journey …  section#awards …  section#news …  section#participate …  section#nominate …  section#organizer …
│   └─ section.travel-home-breakpage > div.layout-container > div#sis_breakpage1   ← ads xen giữa, cũng là 1 section
└─ footer.home-footer > div.layout-container
```
Quy tắc rút ra:
1. **Một khối = một `<section>`** có `id` làm neo (`#about`, `#news`…) và `aria-labelledby` trỏ tới heading của khối.
2. **Mỗi section chỉ có một con trực tiếp: `.layout-container`** (rộng tối đa `--container-page`, lề `--spacing-gutter`). Nền trải full màn hình nằm ở section, nội dung căn giữa nằm trong container → đổi bố cục không cần đụng nền.
3. **Thứ bậc heading sạch:** 1 `h1` (hero) → mỗi section 1 `h2` → mỗi mục con `h3`. Không nhảy cấp, không dùng `div` làm tiêu đề.
4. **Quảng cáo là slot riêng** (`section` hoặc `aside` có `id="sis_*"`), không nằm lẫn trong khối nội dung.

### 1.2 Đặt tên class (3 lớp tách bạch)
| Lớp | Ví dụ | Vai trò |
|---|---|---|
| Khối trang | `home-news`, `home-news-layout`, `home-news-item`, `home-news-item--featured` | `<tiền tố trang>-<khối>-<phần tử>`; biến thể dùng `--modifier` |
| Component dùng chung | `button button--primary`, `text-link`, `eyebrow`, `brand-graphic--logo` | Không có tiền tố trang, dùng lại ở mọi trang |
| Utility chữ / bề mặt | `type-display-l`, `type-heading-1`, `type-body-large`; `surface surface--primary section--primary` | Chữ và nền tách khỏi bố cục; `surface--*` đặt lại biến màu cho cả khối (theme theo ngữ cảnh) |

Không có `__` (element BEM), không có class mô tả giao diện kiểu `red-text`, `mt-20` trong khối nội dung.

### 1.3 Ngữ nghĩa & truy cập
- `article` cho từng tin (`.home-news-item`), `aside` cho cột quảng cáo, `nav` cho menu, `ol` cho mọi danh sách có thứ tự (agenda, hạng mục, các bước).
- `<time datetime="2026-11-30T23:59:59+07:00">` cho mốc giờ; `.home-sr-only` cho chữ chỉ dành trình đọc màn hình.
- Tab chuẩn ARIA: `role="tablist"` → `button[role=tab][aria-selected][aria-controls]` → `div[role=tabpanel][hidden]`.
- Đồng hồ: `role="timer" aria-live="off"`. Icon trang trí: `aria-hidden="true"`.
- Ảnh: luôn có `width`/`height`, `loading="lazy"`, `decoding="async"`, `alt` (rỗng nếu trang trí); ảnh lớn dùng `<picture>`.

### 1.4 Dữ liệu & tracking
- Link nội dung mang `data-medium="Item-1"`, `data-thumb`, `data-itm-source` (chuẩn tracking VnExpress), sự kiện dùng `data-event-category/action/label`.
- **Không có `onclick` inline.** Hành vi gắn bằng JS qua thuộc tính (`[role=tab]`, `data-guide-next`…).

### 1.5 CSS & JS
- CSS: `theme.css` (token `:root` → `--color-*`, `--spacing-*`, `--container-page`; `@layer reset`; component; utility `type-*`), `mobile_theme.css`, `custom.css` (ghi đè riêng trang). Đường dẫn có số phiên bản (`/c/v4207/`).
- Breakpoint theo rem: `max-width: 39.99rem`, `47.99rem`, `min-width: 48rem`, `64rem`; có `prefers-reduced-motion`.
- JS: 1 file theo trang (`travel-awards.js`), bọc IIFE `'use strict'`, helper `$`/`$$`, **làm việc trên HTML có sẵn** (progressive enhancement), đọc trạng thái từ URL (`?group=`, `?category=`).
- Nội dung có sẵn trong HTML từ server → JS tắt vẫn đọc được.

---

## 2. HTML hiện tại của dự án (khảo sát 08/11/2026)

| Trang | `style=""` | `onclick` | `<main>` | `<h1>` | `<h2>` | id | ghi chú |
|---|---|---|---|---|---|---|---|
| index.html | 18 | 18 | 1 | 1 | 0 | 40 | modal là `div`, footer cứng |
| league-detail.html | 80 | 23 | **3** | **3** | 0 | 75 | `main` lồng `main`; 3 tab pane đều có h1; 14 SVG dán thẳng |
| team-detail.html | 89 | 29 | **4** | **4** | 0 | 84 | có `<style>` nội tuyến; 14 SVG |
| match-detail.html | 9 | 15 | 1 | **0** | 0 | 117 | không có h1 |
| player-detail.html | 35 | 3 | 1 | 1 | 2 | 65 | có `<style>` nội tuyến |
| article.html | 2 | 6 | 1 | 1 | 0 | 32 | |

JS dựng HTML bằng chuỗi: `innerHTML` 212 lần, `style="` 255 lần, `onclick=` 113 lần (app 58, league 20, team 23…).
CSS: `vds-adaptations.css` ~6.600 dòng, **1.172 `!important`**, nối thêm liên tục để ghi đè `style.css` (108 `!important`).

**Vì sao DEV khó dùng:**
1. **Không có khung chuẩn:** nhiều `main`/`h1`, khối không có `id`/heading, `div` làm tiêu đề → DEV không biết khối nào là gì để map sang template server.
2. **Markup nằm trong chuỗi JS** (template literal rải trong 2.000+ dòng) → DEV phải đọc JS mới biết HTML của một hàng trận.
3. **Hàng trận là `div` + `onclick="window.location…"`** thay vì `<a href>` → không SEO, không mở tab mới, không dùng bàn phím.
4. **Style nội tuyến + `!important` chồng nhiều lớp** → một class không phản ánh giao diện thật; sửa một chỗ phải tìm rule cuối cùng thắng.
5. **Tên class không phân lớp:** `vne-*` dùng cho cả bố cục, component, trạng thái (`vne-md-stat-row`, `vne-round-pill`, `vne-results-hero-section`), lẫn class cũ không còn dùng.
6. **Modal dùng `div` tự dựng**, icon trộn `data-lucide`, SVG dán và `<vds-icon>`.

---

## 3. Chuẩn đích cho dự án

### 3.1 Khung chung mọi trang
```html
<body class="page page--lich-thi-dau">
  <a class="skip-link" href="#main">Bỏ qua tới nội dung</a>
  <header class="site-header">…logo + nav dùng chung…</header>

  <main id="main" class="page-main">                          <!-- đúng 1 main -->
    <section id="lich-thi-dau" class="ltd-section ltd-schedule" aria-labelledby="ltd-schedule-title">
      <div class="layout-container">
        <h1 id="ltd-schedule-title" class="vds-text-heading-lg">Lịch thi đấu bóng đá</h1>
        …
      </div>
    </section>
    <aside class="ad-slot" id="sis_right" aria-label="Quảng cáo"></aside>
  </main>

  <footer class="site-footer">…</footer>
  <dialog id="dlg-filter" class="ltd-dialog" aria-labelledby="dlg-filter-title">…</dialog>

  <template id="tpl-match-row">…</template>                   <!-- markup mẫu cho JS -->
  <script src="/js/pages/lich-thi-dau.js?v=1" defer></script>
</body>
```

### 3.2 Đặt tên class
| Lớp | Quy ước | Ví dụ |
|---|---|---|
| Khung | `site-*`, `page-*`, `layout-container` | `site-header`, `page-main` |
| Khối trang | `<trang>-<khối>[-<phần tử>]`, biến thể `--x` | `ltd-schedule`, `ltd-match`, `ltd-match-score`, `ltd-match--live`; trận: `md-stats`, `md-stats-row`; giải: `lg-standings` |
| Component dùng chung | không tiền tố trang | `match-row`, `league-group`, `date-strip`, `team-logo` |
| Component VDS | chỉ viết thẻ | `<vds-button>`, `<vds-tabs>`, `<vds-icon>` |
| Trạng thái | `is-*` | `is-active`, `is-live`, `is-hidden` |
| Móc JS | `data-js="…"`, `data-action="…"` | không gắn JS vào class giao diện |

Tiền tố trang: `ltd` (lịch/kết quả), `lg` (giải), `tm` (đội), `md` (trận), `pl` (cầu thủ), `ar` (bài viết).

### 3.3 Ví dụ: hàng trận (component dùng nhiều nhất)
```html
<!-- hiện tại -->
<div class="vne-match-row" style="cursor:pointer" data-status="live" onclick="goToMatchDetail(…)">
  <div class="vne-match-time-status">…</div>
  <div class="vne-match-teams-score">…<img … onerror="this.src='…'">…</div>
</div>

<!-- chuẩn đích -->
<article class="match-row match-row--live" data-status="live" data-fixture-id="1001">
  <a class="match-row-link" href="/tran-dau/psg-vs-barca-1001" data-medium="Item-1">
    <p class="match-row-status"><span class="match-row-badge">Trực tiếp</span> <time datetime="2026-10-21T02:00+07:00">02:00</time></p>
    <p class="match-row-team match-row-team--home">
      <img class="team-logo" src="…" width="24" height="24" alt="" loading="lazy" decoding="async">
      <span class="match-row-team-name">PSG</span>
    </p>
    <p class="match-row-score" aria-label="Tỉ số PSG 4, Barca 2"><span>4</span><span>2</span></p>
    <p class="match-row-team match-row-team--away">…</p>
  </a>
</article>
```
Nhóm trận: `<section class="league-group" aria-labelledby="…"><h2 …>Ngoại hạng Anh</h2><ol class="league-group-list"><li>…match-row…</li></ol></section>`.

### 3.4 Quy tắc bắt buộc
1. Đúng **1 `<main>` và 1 `<h1>`** mỗi trang; tab pane là `section[role=tabpanel]` với `h2`.
2. Mỗi khối là `section` có `id` + `aria-labelledby`; container bên trong là `.layout-container`.
3. **Không `style=""`, không `onclick=`, không `onerror=`** trong HTML và trong chuỗi JS. Điều hướng bằng `<a href>`; sự kiện gắn bằng ủy quyền (`data-action`).
4. **Markup mẫu nằm trong `<template>`** trong file HTML; JS chỉ `cloneNode` và điền dữ liệu (`textContent`, thuộc tính) → DEV đọc HTML là thấy cấu trúc, đổi sang template server dễ.
5. Danh sách dùng `ol`/`ul`; tin là `article`; quảng cáo là `aside.ad-slot`; giờ là `<time datetime>`; modal là `<dialog>`.
6. Icon/logo chỉ `<vds-icon>`/`<vds-logo>` (bỏ `data-lucide`, SVG dán).
7. Ảnh có `width`, `height`, `alt`, `loading="lazy"`, `decoding="async"`; ảnh lỗi xử lý bằng 1 hàm JS chung.
8. CSS tách lớp: `tokens (VDS)` → `base.css` (reset, khung) → `components/*.css` (match-row, league-group, date-strip…) → `pages/*.css`. Không thêm `!important` mới; class mới có CSS mới, rule cũ xoá khi không còn dùng.
9. JS: 1 file/trang trong `js/pages/`, IIFE `'use strict'`, helper dùng chung ở `js/core/` (fetch, format ngày giờ, render template).
10. Tracking: link nội dung có `data-medium` (thống nhất với DEV trước khi gắn giá trị).

---

## 4. Kế hoạch chuyển đổi (đề xuất)

Nguyên tắc: **giao diện không đổi** sau mỗi bước (chụp ảnh trước/sau desktop + 375px, light/dark). Làm theo trang, mỗi bước một commit để DEV review.

| Bước | Phạm vi | Kết quả |
|---|---|---|
| 0 | Tài liệu này | DEV duyệt quy ước tên + khung |
| 1 | Khung chung 6 trang: `site-header`, `page-main`, `site-footer`, `skip-link`, `dialog` | 1 `main`, 1 `h1` mỗi trang |
| 2 | **Trang chủ (thí điểm)**: `index.html` + `app.js` — date strip, nhóm giải, hàng trận sang `<template>` + `<a href>`; CSS mới `components/match-row.css`… | Mẫu chuẩn để nhân rộng |
| 3 | Trang giải (`league-detail`) | dùng lại component bước 2 |
| 4 | Trang trận (`match-detail`) | |
| 5 | Trang đội, cầu thủ, bài viết | |
| 6 | Dọn CSS: xoá rule `vds-adaptations.css` không còn class nào dùng | giảm `!important` |

Rủi ro: CSS hiện tại bám vào class cũ (`vne-*`) với specificity cao → bước 2–5 phải viết CSS mới cho class mới, không đổi tên class cũ tại chỗ. Logic JS (lọc ngày, tab, demo trạng thái) giữ nguyên, chỉ thay phần dựng markup.

---

## 5. Thí điểm trang chủ (08/11/2026) — đã làm

**File:** `public/index.html`, `public/js/app.js`, mới `public/js/core/actions.js`, mới `public/css/pages/home.css`.

| Hạng mục | Trước | Sau |
|---|---|---|
| `<main>` / `<h1>` | 1 / 1 (khối lồng sai: `section` bọc cả trang) | 1 `main#main` / 1 `h1#page-title`; `section#lich-thi-dau`, `section#tin-tuc` có `aria-labelledby` |
| Heading | tiêu đề nhóm giải, tin tức, bộ lọc, hộp thoại là `span`/`div` | `h2` |
| `onclick`/`onerror`/`oninput` | 18 trong HTML + 80 trong app.js | 0 — dùng `data-action`, `data-arg`, `data-input-action`, `data-fallback` (xem `js/core/actions.js`) |
| `style=""` trong index.html | 18 | 0 (chuyển sang `css/pages/home.css`) |
| Hàng trận | `div` + `onclick="goToMatchDetail(…)"` dựng bằng chuỗi | `<li><a class="vne-match-row ltd-match" href="/tran-dau/…">` dựng từ `<template id="tpl-match-row">` |
| Nhóm giải | `div` + header `div onclick` | `<section class="ltd-league-group">` + `h2` + `<ol class="ltd-match-list">` từ `<template id="tpl-league-group">` |
| "Xem thêm N trận" | `div[hidden]` bọc hàng + nút `onclick` | `li[data-more][hidden]` + nút từ `<template id="tpl-group-more">` |
| Ảnh logo | `onerror="this.src=…"` | `data-fallback="…"`, `loading="lazy"`, `decoding="async"` |
| Code chết | chế độ xem SCS (`renderSCSComboView`, `switchViewMode`) không còn nơi gọi | đã xoá |

**Giữ nguyên:** tên class `vne-*` cũ trên phần tử mới (để CSS hiện có vẫn áp dụng), logic lọc ngày/giải/lịch/tìm kiếm, footer do `footer.js` dựng.

**Kiểm chứng:** so vị trí/cỡ/màu của mọi đoạn chữ và hộp chính trước–sau ở 4 trường hợp (`/lich-thi-dau`, `/ket-qua` × 1440px, 375px): trùng khớp, chỉ thêm link "Bỏ qua tới nội dung chính" (ẩn ngoài màn hình). Đã thử đổi ngày, lọc giải, Tất cả, mở lịch + đổi tab + chọn ngày, ô tìm kiếm (bấm và Enter), gõ tìm, đóng bằng nút/nền, đổi Lịch ↔ Kết quả, phân trang tin, Đội của tôi, Xem thêm/Thu gọn: không lỗi console.

**Chưa làm ở trang chủ:** hộp thoại vẫn là `div.vne-modal-backdrop` (chưa đổi sang `<dialog>`); các phần dựng bằng chuỗi còn lại trong app.js (thanh ngày, lịch, Đội của tôi, tin tức, bảng xếp hạng) vẫn dùng `innerHTML` + một số `style=""` (42 → còn trong các hàm này); CSS cũ chưa dọn. Chưa kiểm tra riêng dark mode.
