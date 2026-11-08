# HANDOFF — Bàn giao ngữ cảnh cho AI tiếp theo

> Đọc file này **đầu tiên**, sau đó đọc `AGENTS.md` (quy tắc VDS bắt buộc). Cập nhật mục 9 ("Nhật ký") cuối mỗi phiên làm việc.
> Cập nhật lần cuối: 08/11/2026.

---

## 0. Cách đọc & cách làm việc (dành cho AI)

1. Đọc theo thứ tự: `HANDOFF.md` (file này) → `AGENTS.md` (khối VDS 0.5.0, **không sửa phần trong khối**; muốn thêm ghi chú thì thêm ở mục "VDS trong dự án này") → `README.md` (tính năng) → file code liên quan.
2. Không đoán. Chưa chắc token/thẻ VDS thì tra tài liệu ở `AGENTS.md` mục "Tra cứu" hoặc grep trong `public/vds-0.5.0/`.
3. Người dùng nói **tiếng Việt**, thường gửi ảnh chụp + phần tử đã chọn (HTML/CSS của element). Trả lời tiếng Việt, ngắn gọn, nói rõ việc đã làm / chưa làm / chưa kiểm tra.
4. **Chỉ làm đúng điều được yêu cầu**, không đổi thêm. Câu "chỉ áp dụng trên bản Mobile" nghĩa là desktop giữ nguyên.
5. Sau mỗi chỉnh sửa giao diện: tự kiểm bằng trình duyệt (desktop + mobile 375px), đo computed style thay vì chỉ nhìn ảnh.
6. **Không deploy Vercel, không push GitHub nếu người dùng chưa yêu cầu rõ** ("Đẩy vercel", "push github"). Cuối việc, hỏi người dùng có muốn deploy không.

### Ràng buộc cứng (người dùng đã nói rõ)
- `public/mobile-preview.html` và `public/dev-preview-btn.js` là **công cụ nội bộ** (khung iPhone + MacBook, đồng bộ cuộn/thao tác). **Tuyệt đối không đưa lên Vercel, không đưa lên GitHub.** Đã nằm trong `.vercelignore` và `.gitignore` — giữ nguyên. Trước khi commit: kiểm tra `git status` không có 2 file này. Sau deploy: `/mobile-preview.html` phải trả 404.
- Chỉ dùng token VDS (`var(--vds-*)`), không gán cứng hex/px (xem `AGENTS.md`). Alias `--vne-*` nằm ở `:root` của `public/css/style.css`.

---

## 1. Dự án là gì

Bản dựng lại giao diện **Lịch thi đấu / Kết quả / Chi tiết giải – đội – trận – cầu thủ** của VnExpress Thể thao, theo **VnExpress Design System (VDS) 0.5.0**. Stack: **Node + Express 5 (`server.js`) + HTML/CSS/JS thuần** (không framework, không build step).

- Repo GitHub: `thienkhoi1802/vnexpress-lich-thi-dau` (nhánh chính; có 1 commit đầu, **rất nhiều thay đổi chưa commit/push** — hơn 10 file đang thay đổi).
- Vercel project: `vnexpress-lich-thi-dau` (`.vercel/project.json`), URL: https://vnexpress-lich-thi-dau.vercel.app. Lần deploy gần nhất: sau khi phóng to icon lịch; **các thay đổi sau đó (Thống kê, bộ lọc ngày giải đấu…) chưa deploy**.
- Chạy local: `npm install && npm start` → http://localhost:3000.

## 2. Cấu trúc thư mục

```
server.js                 Express: route trang + toàn bộ API (~2800 dòng)
player-service.js         Dịch vụ dữ liệu cầu thủ
public/
  index.html              Trang chủ: Lịch thi đấu / Kết quả (timeline)
  match-detail.html       Chi tiết trận     <- js/match-detail.js
  league-detail.html      Chi tiết giải     <- js/league-detail.js
  team-detail.html        Chi tiết đội      <- js/team-detail.js
  player-detail.html      Chi tiết cầu thủ  <- js/player-detail.js
  article.html            Bài viết          <- js/article.js
  js/app.js               Logic trang chủ (~2700 dòng)
  js/vds-icons.js         Đổi data-lucide cũ -> <vds-icon>
  css/style.css           CSS gốc + alias --vne-* (~5100 dòng)
  css/vds-adaptations.css CSS ghi đè theo VDS — APPEND-ONLY (~6600 dòng)
  css/article.css
  vds-0.5.0/              Bộ phát hành VDS (fonts, tokens, components, icons, logos)
  vds/vds-helper.js       Định dạng ngày giờ, số theo Content Rules
  mobile-preview.html, dev-preview-btn.js   CÔNG CỤ NỘI BỘ — không deploy/push
_backup/                  Bản sao lưu cũ (style.css.pre-vds…) — bỏ qua
HANDOFF.md, AGENTS.md, README.md, PROMPT_TIEP_TUC.md
```
Các file `.xlsx`, `.pptx`, `HTML-PC/`, `lich-thi-dau-html/`, `_removed/` là tài liệu/tham khảo cũ, không thuộc app.

### Route trang (server.js)
`/` , `/ket-qua`, `/lich-thi-dau`, `/live`, `/giai-dau/:slug[/:tab]`, `/doi-bong/:slug[/:tab]`, `/tran-dau/:matchSlug[/:tab]` (tab: tin-tuc, dien-bien, thong-ke, tuong-thuat, tong-thuat, tran-lien-quan, doi-hinh-ra-san, ket-qua-gan-day, bang-xep-hang), `/cau-thu/:slug[/:tab]`, `/<slug>-<id>.html` (bài viết).

### API chính
`/api/config`, `/api/fixtures?mode=live|future|past|all&date=&league_id=&team_id=` (tối đa ~150 trận/lần), `/api/match-detail?slug=`, `/api/league-detail`, `/api/team-detail`, `/api/player-detail`, `/api/standings`, `/api/topscorers`, `/api/news`, `/api/article`, `/api/live-matches`, `/api/sync-realtime`, `/api/simulation/toggle`.
Trên Vercel không chạy `setInterval`/`preload` (`process.env.VERCEL`).

## 3. Quy ước CSS (QUAN TRỌNG)

- `vds-adaptations.css` **chỉ nối thêm ở cuối file**, mỗi khối có comment tiếng Việt mô tả. Quy tắc sau thắng quy tắc trước (cùng specificity) hoặc dùng `body …` / `!important`. Nhiều khối cũ còn tồn tại → khi một style "không ăn", tìm rule cũ cùng selector (`grep -n`) rồi nối rule mới đủ specificity (đã gặp nhiều lần: `.home/.away` ghi đè rule chung).
- Token hay dùng: spacing `--vds-spacing-4xs=2px, 3xs=4, 2xs=8, xs=12, sm=16, md=24, lg=32`; cỡ chữ `--vds-typography-font-size-100..` (12,13,14,15,16,17,18…); radius `--vds-radii-md=4px, lg=8px, xl, circle`; divider `--vds-component-divider-fill-subdued/regular/strong`; accent `--vne-red`, `--vds-surface-accent`; font UI `--vds-typography-font-sans-serif-100` (Merriweather Sans), đoạn dài Arial.
- Dark mode: `data-theme="dark"` trên `<html>`, không viết màu riêng.
- Footer chung: `public/js/footer.js` dựng lại footer trên cả 6 trang HTML; menu nhiều cột desktop, nhóm hai cột mobile, ứng dụng/liên hệ/chính sách/thông tin tòa soạn theo trang chủ VnExpress. CSS nằm cuối `vds-adaptations.css` (từ khối "Footer dùng chung theo VnExpress"), bản CSS hiện `v=279`.
- Chiều rộng bố cục: container 1130; cột chính 798 (`760 + divider + 300` ở trang giải đấu); header 64px desktop / 48px mobile. Breakpoint chính ≤640px (mobile).
- Component VDS thẻ (`vds-button`, `vds-tabs`, `vds-selection-item-chip`…) **chưa dùng**; chip/tab/nút hiện là class `vne-*` dựng bằng JS (xem `AGENTS.md`).

## 4. Logic nghiệp vụ đã chốt với người dùng (đừng đổi tuỳ tiện)

**Trang chủ – múi giờ GMT+7 (`vnNow()` trong `app.js`)**
- Tab **Lịch thi đấu** (`todayWindow('future')`): trước 12:00 → `[hôm nay 0:00, mai 0:00)`; từ 12:00 → `[hôm nay 12:00, mai 06:00)`. Hôm nay luôn giữ **mọi** trận NS (chưa đá) và PST (hoãn) trước, rồi mới lấy thêm trận kế tiếp. Có `showLivePreview` cho trận đang diễn ra.
- Tab **Kết quả** (`todayWindow('past')`): trước 12:00 → `[hôm qua 18:00, hôm nay 12:00)`; 12–18h → `[0:00, 18:00)`; từ 18:00 → `[0:00, mai 0:00)`. Gồm trận kết thúc + đang live.
- Trận kết thúc hiển thị `KT` + giờ bóng lăn bên dưới (`.vne-match-status-sub.vne-match-kickoff`). Bỏ nhãn "SẮP DIỄN RA", `FT`→`KT`.
- "Tuỳ chọn xem" (popover lịch): xem theo ngày / tuần / vòng. Khi lọc theo **tuần** không thay đổi timeline ngày. Tab **Vòng**: nếu đã chọn giải thì tự active giải đó; chưa chọn thì liệt kê giải nổi bật; ô giải là combo vừa tìm vừa chọn (`.cal-combo-input`, `#cal-league-search`, `#cal-league-list`). Có nút reset. Timeline ngày hiển thị ~30 ngày.
- Mốc ngày: "Hôm nay", "Ngày mai" gần nhau; padding trái/phải 12px; bấm "Hôm nay" thì cuộn về.
- Định dạng ngày giờ: `21/10/2026`, `09:00`; không `21/10/26`, `9h` (Content Rules VDS).

**Trang chi tiết trận (`match-detail.js`)**
- Trạng thái demo: `#md-demo-sw` (góc dưới-trái) chuyển live/kết thúc/sắp đá.
- Tab theo trạng thái: `MD_LIVEDONE_TABS`; hàm `mdSetTabs`, `switchMatchTab`.
- Dưới tin thứ 3 có "stack tóm tắt" (`mdRenderNewsSummary`): trận đã/đang đá → Thống kê trận đấu (4 chỉ số), Kết quả gần đây (5 icon/đội), Bảng xếp hạng (rút gọn; đủ cột trên desktop), Trận sắp tới; trận sắp đá → Kết quả gần đây, Bảng xếp hạng (đội hình dự kiến chỉ khi có dữ liệu).
- Tab **Thống kê** (`renderStatsTab`, `#md-pane-thong-ke`) — thiết kế mới nhất: mỗi dòng = số đội nhà | nhãn giữa | số đội khách; thanh bên dưới tô **từ giữa ra hai phía** theo tỉ lệ (`width = share/2 %`); **bên hơn đỏ `--vne-red`, bên kém xám nhạt, hòa cả hai xám nhạt**; tổng = 0 thì không vẽ thanh; animation grow-in khi cuộn tới (`initStatsReveal`, class `anim`/`in-view`), tôn trọng `prefers-reduced-motion`. Tham khảo: Premier League stats + Google.
- Mobile: tab "Trận liên quan" dùng `.vne-md-rel-mob` (dòng trận), desktop dùng `.vne-md-rel-desk`.

**Trang giải đấu (`league-detail.js`)**
- Desktop: `760px | divider | 300px`; tin tức theo mẫu `vnexpress.net/the-thao/cac-mon-khac` (hero 500×300, list ảnh 240×144, có divider giữa tin); mobile: ảnh 5:3, tiêu đề 18px serif.
- Hàng trận: `lgMatchRowHtml`, nhóm: `lgGroupHtml` (cùng style trang chủ). Widget lịch thi đấu đầu trang clone `vnexpress.net/the-thao` (`formatWidgetMatchDate`: "Hôm nay, 18:00", "Ngày mai, 17:00", compact cho đã đá "31/10, 18:00").
- Bộ lọc "Ngày thi đấu" (`.vne-rounds-filter-nav`, `.vne-round-pill`): đồng bộ với thanh ngày trang chủ (không khung bao, nút bo 4px, viền mảnh, chữ đậm 14px).
- `lich-thi-dau` và `ket-qua` cùng bố cục 760 + 300.

## 5. Cách kiểm tra giao diện

- Khởi động: `npm start` (cổng 3000). Tab trình duyệt cần mở `http://localhost:3000/...`.
- Mobile: resize 375×812; desktop: rộng ≥1280. Dùng `getComputedStyle` để xác minh số đo.
- URL thử nhanh: `/` · `/giai-dau/v-league/lich-thi-dau` · `/tran-dau/psg-vs-barca-1001/thong-ke` (trận demo) · `/doi-bong/psg-85`.
- Công cụ so sánh hai khung: `http://localhost:3000/mobile-preview.html` (chỉ local).
- Sau mỗi lần sửa JS/CSS có thể cần reload cứng (cache).

## 6. Lỗi/việc dang dở đã biết (chưa được yêu cầu sửa — đừng tự sửa, chỉ báo)

1. Demo: `<title>` hiện "0 - 0" trong khi header 2 - 1 (lệch tiêu đề).
2. Bảng "Top ghi bàn": cột "Bàn" hiện `[object Object]`.
3. Trang giải đấu mobile: hero ảnh full-bleed chưa làm.
4. Trang giải đấu: khối "Tin tức mới nhất" dưới danh sách trận chưa đồng bộ style.
5. Dòng "Tỉ lệ kiểm soát bóng" trong Thống kê chưa là thanh dài 1 màu có số bên trong như Premier League (đã hỏi, người dùng chưa yêu cầu).
6. Bản mobile (375px) của tab Thống kê và bộ lọc ngày giải đấu **chưa được kiểm tra** sau chỉnh sửa gần nhất.
7. Chưa deploy Vercel / chưa commit sau các thay đổi gần đây.
8. Đã sửa trạng thái active của tab "Đội của tôi" khi mở bảng chọn dù chưa theo dõi đội; đóng bảng khôi phục tab lọc trước đó, áp dụng danh sách đội giữ active. Đã kiểm tra computed style trên desktop 1453px và mobile 375px, cả light/dark.
9. Đã cập nhật footer desktop/mobile theo VnExpress, dùng chung cho trang chủ/giải/đội/trận/cầu thủ/bài viết; đã kiểm tra desktop 1453px, tablet 768px, mobile 375px, light/dark và icon/logo. Chưa deploy/push.

## 7. Quy trình deploy (chỉ khi người dùng yêu cầu)

1. Kiểm tra `.vercelignore` còn `public/mobile-preview.html` và `public/dev-preview-btn.js`.
2. Deploy (Vercel CLI hoặc công cụ Vercel của môi trường); `vercel.json` bao gồm `public/*.html` vào function.
3. Xác nhận: trang chủ 200, `/mobile-preview.html` 404.
4. Chỉ `git push` khi người dùng bảo; trước đó `git status` không được chứa 2 file preview.

## 8. Phong cách giao tiếp / sở thích người dùng

- Tiếng Việt, ngắn gọn; liệt kê gạch đầu dòng; nêu rõ file đã sửa.
- Hay yêu cầu "tham khảo" một trang (vnexpress.net, premierleague.com, Google) → mở trang, đo style thật rồi áp dụng; không bê nguyên.
- Thích kết quả đồng nhất giữa các trang (cùng một mẫu hàng trận, cùng thanh ngày, cùng spacing).
- Ưu tiên desktop **và** mobile đều đẹp; hay bắt lỗi padding/đường kẻ/khoảng cách.

## 9. Nhật ký phiên (thêm mục mới ở đầu danh sách)

- **08/11/2026** — Deploy thử bản preview Vercel (không phải production) sau commit `f805272`; viết 5 brief cho Sol chuẩn hoá HTML các trang còn lại: `briefs/chuan-html-{giai-dau,doi-bong,tran-dau,cau-thu,bai-viet}.md` (mỗi brief một trang, file được phép sửa tách biệt để chạy song song). Chưa chạy `sol-run`; chưa commit các brief.
- **08/11/2026** — Thí điểm chuẩn cấu trúc HTML ở trang chủ (chi tiết: `docs/chuan-cau-truc-html.md` mục 5). Sửa `public/index.html` (1 main/1 h1, section có aria-labelledby, h2, 3 `<template>`: nhóm giải, hàng trận, nút xem thêm), `public/js/app.js` (hàng trận là `<a href>` trong `<li>`, dựng bằng `matchRowEl`/`leagueGroupEl`; thay 80 `onclick/onerror/oninput` bằng `data-action`; xoá chế độ SCS không dùng), thêm `public/js/core/actions.js` (bộ xử lý `data-action` dùng chung) và `public/css/pages/home.css`. Đã so số đo trước/sau 4 trường hợp (2 trang × 1440/375px): trùng khớp; đã thử các thao tác chính, không lỗi console. Chưa kiểm tra dark mode riêng, chưa đổi modal sang `<dialog>`, chưa áp dụng cho trang khác, chưa commit/deploy.
- **08/11/2026** — Phân tích ngược cấu trúc HTML của `vnexpress.net/du-lich/travel-awards` và khảo sát HTML 6 trang hiện tại; viết chuẩn đích + kế hoạch chuyển đổi tại `docs/chuan-cau-truc-html.md`. Chưa sửa HTML/JS/CSS nào; chờ người dùng chọn phạm vi (đề xuất thí điểm trang chủ). Trang Travel Awards dựng nhầm trước đó đã gỡ (file + route).
- **08/11/2026 — Bàn giao cho Claude theo yêu cầu trực tiếp của người dùng.** Phiên này chỉ cập nhật `HANDOFF.md`, đọc trạng thái Git và đối chiếu file; không sửa code/giao diện, không commit/push/deploy, không đổi branch, không chạy `scripts/sol-run`.

  **Trạng thái Git hiện tại (ưu tiên thông tin này so với ghi chú cũ ở mục 1 và 6.7):**
  - Workspace: `/Users/thienkhoi/Downloads/all-new-ltd-full`.
  - Branch: `fix/sol-run-bo-qua-briefs`; HEAD: `e7c548a` — `sol-run: bỏ qua briefs khi kiểm tra cây bẩn`.
  - Các thay đổi giao diện trước đó, gồm active "Đội của tôi" và footer, đã có trong commit `6a4e4f8` — `Cài workflow Claude + Codex.`; không còn là thay đổi chưa commit như nhật ký 06/11 mô tả.
  - Đầu phiên, `git diff`, `git diff --stat` và `git diff --cached` đều không có output (exit code 0). `git status --short --branch` trả nguyên văn:

    ```text
    ## fix/sol-run-bo-qua-briefs
    ?? briefs/thu-nghiem.md
    ```

  - Sau bàn giao, chỉ `HANDOFF.md` có thay đổi tracked từ phiên này; `briefs/thu-nghiem.md` vẫn là file untracked có sẵn. `git diff` không bao gồm file untracked. Không stage file nào.

  **Những phần đã làm từ phiên trước để Claude tiếp tục:**
  - `public/js/app.js`: `syncLeagueTabActiveState()` đồng bộ active và `aria-pressed` của "Đội của tôi" khi mở bảng chọn; đóng bảng khôi phục tab lọc trước đó, áp dụng danh sách đội giữ active.
  - `public/js/footer.js`: footer chung cho 6 trang (`index`, `league-detail`, `team-detail`, `match-detail`, `player-detail`, `article`), nạp bằng `/js/footer.js?v=1`. Desktop có menu nhiều cột; mobile có nhóm hai cột, ứng dụng, liên hệ, chính sách, mạng xã hội và thông tin tòa soạn.
  - CSS footer được nối cuối `public/css/vds-adaptations.css`, bắt đầu ở khối `Footer dùng chung theo VnExpress`; 6 trang đang nạp CSS `v=279`. Tiếp tục tuân thủ append-only và VDS 0.5.0.
  - Kiểm tra trình duyệt ghi trong nhật ký 06/11 là kết quả của phiên đó; phiên 08/11 chưa chạy lại giao diện, không coi các kết quả cũ là xác nhận cho HEAD hiện tại.

  **Điểm Claude cần kiểm tra tiếp (chưa sửa):**
  - Khi đối chiếu commit `6a4e4f8`, thấy các file `AppIcon__Marathon.svg` và `AppIcon__NgoiSao.svg` đã bị xóa khỏi thư mục `logos/{light,dark,themeable}`. `public/js/footer.js` vẫn dùng hai tên này cho ứng dụng mobile; kiểm tra lại ảnh ứng dụng trước khi coi footer hoàn tất. Phiên này chỉ xác nhận file thiếu trên filesystem, chưa kiểm tra bằng trình duyệt.
  - Các việc cũ ở mục 6.1–6.6 vẫn cần được Claude xác minh trước khi sửa; chưa có yêu cầu mới chọn lỗi cụ thể.
  - `briefs/thu-nghiem.md` chỉ yêu cầu kiểm tra cú pháp `server.js` và `player-service.js`, không sửa file. Brief có sẵn này chưa được thực thi trong phiên bàn giao.
  - Đã đọc `AGENTS.md` và `CLAUDE.md` mới: Claude điều phối/UI và cập nhật nhật ký; Sol chỉ làm brief với danh sách file được phép. Không tự chạy brief, tạo worktree, commit, merge hay triển khai.
  - Hai công cụ `public/mobile-preview.html`, `public/dev-preview-btn.js` vẫn được `.gitignore` và `.vercelignore` loại trừ, không được Git track.

  **Kiểm tra và giới hạn phiên bàn giao:** `git diff --check` không có output, exit code 0. Không sửa JS nên không có file JS cần `node --check` trong phiên này; không dùng `npm test` placeholder làm bằng chứng. Cổng 3000 đang có tiến trình Node lắng nghe khi kiểm tra; chưa mở lại desktop/mobile, chưa xác minh trạng thái triển khai hoặc remote GitHub.

- **06/11/2026** — Cập nhật footer theo `vnexpress.net` sau khi đo bản desktop và bản mobile bằng user-agent iPhone: thêm `public/js/footer.js`, nạp trên 6 trang HTML, chỉ nối CSS cuối `vds-adaptations.css`, tăng CSS lên `v=279`, ghi cách dùng tại mục 3 của HANDOFF. Dùng token/thẻ button/icon/logo VDS tự host; menu desktop nhiều cột, mobile hai cột, 4 ứng dụng, liên hệ, chính sách, mạng xã hội và thông tin tòa soạn. Đã kiểm tra 6 loại trang, computed style desktop 1453px/tablet 768px/mobile 375px, light/dark, không tràn ngang/không cắt số liên hệ; kiểm tra cú pháp JS và diff đạt, hai file preview vẫn được ignore. Chưa deploy/push; không sửa các lỗi khác ở mục 6.
- **06/11/2026** — Sửa `public/js/app.js`: đồng bộ class active và `aria-pressed` của "Đội của tôi" với trạng thái bảng chọn/bộ lọc, khôi phục tab trước khi đóng bằng nút hoặc bấm ngoài; không đổi CSS. Đã kiểm tra desktop 1453px/mobile 375px bằng computed style, light/dark, áp dụng đội và bỏ lọc; `node --check` và `git diff --check` đạt. Chưa deploy/push; chưa kiểm tra lại các lỗi khác ở mục 6.
- **06/11/2026** — Mở dự án local tại `http://localhost:3000/` bằng trình duyệt mặc định; server `node server.js` đã chạy, trang chủ trả HTTP 200. Chưa sửa code/giao diện, chưa kiểm tra desktop/mobile, chưa deploy/push.
- **06/11/2026** — Tiếp nhận bàn giao, đã đọc lần lượt `HANDOFF.md` → `AGENTS.md` → `README.md`; chưa sửa code/giao diện, chưa chạy local hay kiểm tra desktop/mobile; chờ yêu cầu tiếp theo, chưa deploy/push.
- **06/11/2026** — Tab Thống kê: thanh so sánh từ giữa, đỏ/xám nhạt, animation; bộ lọc ngày trang giải đấu đồng bộ với trang chủ; tạo `HANDOFF.md` + `PROMPT_TIEP_TUC.md`. Chưa deploy.
- Trước đó (cùng ngày/tuần): tuỳ chọn xem lịch, tab Vòng, quy tắc "Hôm nay", layout 760+300 trang giải đấu, tin tức mobile, stack tóm tắt trang trận, công cụ preview iPhone + MacBook, deploy Vercel (sau icon lịch).
