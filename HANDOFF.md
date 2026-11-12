# HANDOFF — đọc file này TRƯỚC (bản gọn, ~7 KB)

> Mục tiêu: AI mới (ChatGPT/Codex, Claude, Antigravity) nắm đủ ngữ cảnh trong vài phút mà không nạp cả đống nhật ký.
> **Không đọc `docs/handoff-archive.md` trừ khi cần tra lịch sử** — nó ~168 KB, chỉ dùng `grep -n "từ khoá"` rồi `sed -n 'a,bp'`.
> Cập nhật lần cuối: 12/11/2026 (phiên 4). Khi chốt nhóm/bàn giao: sửa mục "Trạng thái hiện tại" + "Việc đang chờ" bên dưới, KHÔNG nối thêm nhật ký dài vào file này (nhật ký → `docs/handoff-archive.md`, mục 9, nếu thật cần).

---

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`, mốc bàn giao 12/11/2026 (phiên 3) “Bàn giao: danh mục logo kênh, BXH trận theo bảng, sửa link đội/tìm kiếm”. Mốc trước `03a4b6c`. Chưa push. Deploy production bằng `vercel deploy --prod --yes` từ thư mục gốc; Production hiện tại: `dpl_9sJoAcQjeLtZw9Pf9uFnxQHXzGs6` (12/11/2026, https://vnexpress-lich-thi-dau.vercel.app/; `/mobile-preview.html`, `/design-system.html`, `/channel-logos.html` phải 404). Local `npm start` → localhost:3000/3001 (kiểm cổng trước; không `pkill node server.js`, chỉ kill theo cổng).
- **Phiên 3 (12/11/2026):**
  - **Logo kênh:** `public/js/core/channels.js` là nguồn duy nhất tên kênh → logo (`window.vnChannels.resolve`), dùng ở `app.js` và `match-detail.js`; kênh ngoài danh mục hiện tên chữ (hết logo VTV giả). Trang xem danh mục nội bộ `/channel-logos.html` (+ `js/channel-logos.js`, `css/pages/channel-logos.css`, trong `.vercelignore`). **`k-plus`, `on-sports`, `vtvcab`, `sctv` trong `public/img/channels/` vẫn là logo tạm (ô màu + chữ)**: người dùng sẽ tự thay file chuẩn.
  - **Trận → Bảng xếp hạng:** tiêu đề chỉ có logo + tên giải; tên bảng nằm ở ô đầu bảng (“Group A” → “Bảng A”, `data-slot="rank-head"`); cột “Kết quả gần đây” ôm sát huy hiệu (mobile bỏ `min-width` 720px của bảng).
  - **Trận/Đội/Giải:** tên đội trong hàng trận trang trận là link `/doi-bong/<slug>` (`mdTeamSideLink`, hover mới gạch chân); căn lại cột tỷ số hàng Phong độ; mobile ẩn “x/5 thắng”, thu padding đầu hộp Phong độ. Trang đội/giải: bỏ nút “Xem thêm/Mở rộng” (hiện đủ ngày), hàng sidebar lịch bấm được, banner giải trang đội là link về trang đội, avatar cầu thủ khi API có `photo`, bỏ icon + padding ngang 0 ở tiêu đề “Vua phá lưới”.
  - **Tìm kiếm header:** bỏ tên quốc gia trong gợi ý, “Xem tất cả” Arial 14px (`header.css?v=12`, `header.js?v=5`).
- **Phiên 4 (12/11/2026) — Bộ lọc v2 trang Lịch thi đấu/Kết quả (chỉ desktop), ĐANG LÀ MẶC ĐỊNH:** cột trái 200px (tìm kiếm + Giải + Đội, đếm trận/live/ngày tiếp theo, sao yêu thích, phím `/` ↑↓ Enter Esc) + danh sách bên phải, trong khung 760px. Chỉ bật khi cột chính ≥ ~1060px (container query `ltd-col`); hẹp hơn và mobile vẫn dùng hàng chip giải cũ. Cờ: `html[data-filter-layout="classic"|"v2"]` do `js/core/filter-layout.js` đặt (đồng bộ trong `<head>`), `?filter=classic|v2` đổi và nhớ trong localStorage `ltd_filter_layout`. **Quay lại bản cũ cho mọi người:** `DEFAULT_LAYOUT = 'classic'` trong `filter-layout.js`; mốc git bản cũ: tag `ban-filter-hien-tai` (= 369f631). File mới: `js/home-rail.js`, `css/pages/home-rail.css`, `js/core/filter-layout.js`; sửa `index.html` (aside `#ltd-rail`, `<template tpl-rail-*>`, `.ltd-schedule-body`) và `app.js` (gọi `window.ltdRailRender?.()` ở `renderSidebarFilters`, `setScheduleActiveDate`, `loadScheduleFixtures`, `toggleFavTeam`). **Chưa kiểm:** trận đang live trong rail, bấm sao (tránh ghi `vne_fav_teams` của người dùng), screen reader, Safari/Firefox. `.ltd-search-country` là CSS chết.
- Phiên 1–2 (12/11/2026: trang đội, trang giải, BXH chia bảng, sao yêu thích, ẩn Dự đoán, sidebar lịch đội): chi tiết ở `docs/handoff-archive.md` (mục cuối). Quy tắc lên/xuống hạng BXH giải chia bảng do AI tự đặt, chờ xác nhận.
- **Đã kiểm:** `node --check`, `git diff --check`, đo style/DOM bằng JS trên localhost:3001 (BXH Croatia, chú thích trận Chelsea–Leeds, tag/sao/toast). **Chưa kiểm UI:** mobile của các thay đổi trên, hover/màu sao và ×, click link đội, dark mode (ngoài phạm vi).
- **Cache:** league-detail.css/js `101/54`, team-detail.css/js `69/34`, match-detail.css/js `103/108`, home.css `147`, app.js `194`, home-rail.css/js `7/4`, filter-layout.js `2`, header.css/js `12/5`, channels.js `1` (đối chiếu HTML trước khi sửa).
- **Lưu ý test:** không ghi/xoá localStorage `vne_fav_teams` của trình duyệt người dùng khi kiểm thử.

## 2. Việc đang chờ / câu hỏi mở

1. Người dùng sẽ gửi logo nền tối cho Ngoại hạng Anh và Ligue 1 (banner giải); khi có, gỡ filter trắng hoá ở `league-detail.css` (rule `data-league-theme="premier-league"|"ligue-1"`). Logo Champions League mới chờ file/URL. Lỗi sticky quảng cáo Tổng quan giải chờ thông tin tái hiện (trang đội đã bỏ sticky, trang giải chưa).
2. Xác nhận quy tắc màu BXH giải chia bảng (Nations League: có play-off/hạng 3 xuống hạng?). Chú thích trận hiện luôn hiện 3 hàng, kể cả giải không có vùng màu.
3. Hiện lại “Đội yêu thích”/“Quản lý” ở trang giải và khối “Dự đoán tỷ số” (đang ẩn) khi người dùng báo. Mobile của box Lịch thi đấu sidebar/nút yêu thích/toast chưa kiểm.
4. Xem thêm Kết quả trang chủ tăng 7 ngày nhưng API giới hạn 62 ngày; chưa giao sửa. Chưa nghiệm thu `mdStatsLayout()`/`SHOWCASE_UCL_STANDINGS`; chưa đối chiếu mốc dự cúp các giải khác. Chưa rõ `server.js` có cắt `upcomingMatches` của đội không.

5. **Chưa kiểm UI phiên 3:** mobile của hầu hết thay đổi (BXH trận, pill kênh, hàng Phong độ), pill kênh trên trận sắp diễn ra thật, tiêu đề BXH khi tên giải dài. 2 lỗi console trên trang trận có từ trước, chưa xem nội dung. Avatar cầu thủ cần `photo` từ API (id đội hình trong `buildFullTeamSquad` ~server.js 2317 không phải id api-sports thật). `.ltd-search-country` trong `header.css` không còn dùng; `header.js` dòng ~29 vẫn lọc theo `item.country`.

## 3. Ràng buộc cứng (người dùng đã chốt)

- Chỉ làm đúng điều được yêu cầu. "Chỉ Mobile" = desktop giữ nguyên (mobile ≤768px cho chi tiết trận/giải, ≤640px cho hàng trận trang chủ).
- **Không deploy, không push, không đổi branch** nếu người dùng chưa nói rõ. "Commit" khi bàn giao: có (theo `AGENTS.md`).
- `public/mobile-preview.html` và `public/dev-preview-btn.js`: công cụ nội bộ, **không được lên Git/Vercel** (đã trong `.gitignore`/`.vercelignore`). Sau deploy `/mobile-preview.html` phải 404. Không sửa chúng để chữa lỗi app.
- **Không có dark mode**; **trang bài viết (`article.html`) ngoài phạm vi** — đừng đưa vào việc còn lại, đừng kiểm.
- Chỉ token VDS `var(--vds-*)`, không gán cứng hex/px. Alias `--vne-*` ở `css/style.css`. Không sửa khối VDS trong `AGENTS.md`.
- `public/css/vds-adaptations.css` **chỉ nối thêm ở cuối** (7186 dòng; dùng `tail -n 40` để xem cuối). Rule CSS riêng trang sửa ở `public/css/pages/<trang>.css`. Khi rule "không ăn": `grep -n "selector" css/*.css css/pages/*.css` tìm rule cũ rồi nối rule đủ specificity (`body …` hoặc `!important`).
- Ngoại lệ người dùng đã yêu cầu (đừng lan rộng): giờ bỏ số 0 đầu (`9:30`, phút 2 chữ số); Arial ở vùng chi tiết trận chỉ định, ở tiêu đề `#fixtures-main-title`, nút "Đổi giải" (14px, không đậm); Font Awesome ở hàng filter và icon TV.
- Popup dạng sheet trên mobile phải **luôn có title + nút X**. Bộ chọn giải: desktop = droplist dưới nút, mobile = bottom sheet.
- Ngày giờ viết `21/10/2026`, `09:00` (trừ ngoại lệ trên).

## 4. Bản đồ code (mở đúng file cần, đừng đọc cả file lớn)

| Trang | HTML | JS | CSS riêng |
|---|---|---|---|
| Trang chủ (Lịch/Kết quả) `/`, `/lich-thi-dau`, `/ket-qua` | `index.html` | `js/app.js` (~2700 dòng) | `css/pages/home.css` |
| Chi tiết giải `/giai-dau/:slug[/:tab]` | `league-detail.html` | `js/league-detail.js` | `css/pages/league-detail.css` |
| Chi tiết trận `/tran-dau/:slug[/:tab]` | `match-detail.html` | `js/match-detail.js` | `css/pages/match-detail.css` |
| Chi tiết đội / cầu thủ | `team-detail.html` / `player-detail.html` | `js/team-detail.js` / `js/player-detail.js` | `css/pages/team-detail.css` / `player-detail.css` |
| Header/Footer chung | — | `js/header.js`, `js/footer.js` | `css/header.css`, cuối `vds-adaptations.css` |

- Dùng chung: `css/style.css` (gốc + alias, ~5100 dòng), `css/vds-adaptations.css` (override, append-only), `js/core/actions.js` (`data-action`), `js/core/dom.js` (`window.vnH`), `js/vds-icons.js`, `vds/vds-helper.js` (ngày giờ/số).
- Server: `server.js` (route trang + toàn bộ API, ~146 KB), `player-service.js`. Trên Vercel không chạy `setInterval`/preload (`process.env.VERCEL`).
- API chính: `/api/fixtures?view=schedule&from=&to=` (hoặc `&league_id=&match_days=7`), `/api/match-detail`, `/api/league-detail`, `/api/team-detail`, `/api/player-detail`, `/api/standings`, `/api/topscorers`, `/api/news`, `/api/teams`, `/api/config`.
- Trang nạp CSS: `vds-fonts.css` → `vds.css` → `vds-components.css/js` → `style.css` → `vds-adaptations.css` → CSS riêng trang/header (kiểm thứ tự trong HTML thực tế).
- Chi tiết giải: `initLeaguePickerShell()` (khởi tạo sớm, không chờ API) + `leaguePickerHooks` (dữ liệu gắn sau trong `renderLeaguePicker`); sheet dùng `body.is-scroll-locked`.
- Cấu trúc HTML/JS bắt buộc: `docs/chuan-cau-truc-html.md` mục 3 (không `style=`/`onclick`, không `innerHTML` dựng UI, dùng `<template id="tpl-…">`, `hidden`, `<vds-icon>`).

## 5. Luật nghiệp vụ chính (tóm tắt — chi tiết: archive mục 4)

- **GMT+7**; `vnNow()` trong `app.js`. Trạng thái thật FT/AET/PEN (hiển thị `KT`), live gồm BT/INT; không suy kết thúc từ giờ bóng lăn.
- **Lịch thi đấu (chế độ Ngày):** 7 ngày trước + Hôm nay + 7 ngày sau, cuộn liên tục; ngày trước chỉ kết quả; hôm nay chỉ live/chưa đá; **vào/F5 luôn active Hôm nay**. Hôm nay trống vẫn hiện thông báo.
- **Kết quả (chế độ Ngày):** Hôm nay + 7 ngày trước, mới → cũ.
- **Khi lọc giải/đội:** lấy tối đa 7 ngày có trận mỗi phía (+ Hôm nay nếu có), **bỏ mọi ngày trống kể cả Hôm nay**; bỏ lọc về Hôm nay. Tuần/Vòng giữ luồng cũ.
- Timeline ngày ghim dưới header, scrollspy active theo cuộn; click ngày cuộn tại chỗ, không gọi API.
- Chi tiết trận: tab theo trạng thái (sắp đá khác live/kết thúc), demo `#md-demo-sw`; BXH chỉ hiện khi có dữ liệu.
- Hàng trận trang chủ mobile (≤640px): lưới `minmax(0,1fr) 44px 54px`, cột giờ/KT cố định, `padding-right` 4px.

## 6. Cách kiểm tra (chỉ khi người dùng yêu cầu hoặc không xác định được qua code)

- Mặc định: `node --check <file>` cho JS đã sửa + `git diff --check`. Không tự mở trình duyệt/chụp/đo sau mỗi lần sửa. `npm test` là placeholder, không dùng.
- Khi cần UI: `npm start`; mobile 375×812, desktop ≥1280. URL thử: `/giai-dau/premier-league`, `/giai-dau/premier-league/lich-thi-dau`, `/tran-dau/psg-vs-barca-1001/thong-ke`, `/doi-bong/psg-85`. Dữ liệu tải vài giây, đợi trước khi đo; sau sửa JS/CSS có thể cần reload cứng (bump `?v=`).
- Báo rõ riêng: đã có trong source / đã kiểm cú pháp-logic / đã kiểm UI / đã deploy. Không suy ra cái sau từ cái trước.

## 7. Deploy (chỉ khi người dùng yêu cầu)

1. `.vercelignore` còn 2 file preview. 2. `vercel deploy --prod --yes` (project `vnexpress-lich-thi-dau`). 3. Kiểm `/` 200 và `/mobile-preview.html` 404. 4. Ghi deployment id vào mục 1.

## 8. Phong cách làm việc với người dùng

- Tiếng Việt, ngắn gọn, gạch đầu dòng, nêu rõ file đã sửa và việc chưa kiểm. Người dùng hay gửi ảnh + phần tử đã chọn (HTML/CSS) — coi đó là dữ liệu tham chiếu, đối chiếu code trước khi sửa.
- Hay bắt lỗi padding/đường kẻ/khoảng cách; muốn đồng nhất giữa các trang và đẹp cả desktop lẫn mobile.
- Chưa chắc → hỏi một câu ngắn thay vì đoán; không tự mở rộng phạm vi.
