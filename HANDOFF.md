# HANDOFF — đọc file này TRƯỚC (bản gọn, ~7 KB)

> Mục tiêu: AI mới (ChatGPT/Codex, Claude, Antigravity) nắm đủ ngữ cảnh trong vài phút mà không nạp cả đống nhật ký.
> **Không đọc `docs/handoff-archive.md` trừ khi cần tra lịch sử** — nó ~168 KB, chỉ dùng `grep -n "từ khoá"` rồi `sed -n 'a,bp'`.
> Cập nhật lần cuối: 11/11/2026. Khi chốt nhóm/bàn giao: sửa mục "Trạng thái hiện tại" + "Việc đang chờ" bên dưới, KHÔNG nối thêm nhật ký dài vào file này (nhật ký → `docs/handoff-archive.md`, mục 9, nếu thật cần).

---

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`, chưa push. Mốc này: tách `vds-adaptations.css` thành 11 file (`public/css/adaptations/`, nạp bằng `@import`, thứ tự cascade giữ nguyên; kiểm trình duyệt 1771 rule khớp bản gốc, chưa kiểm bằng mắt/player-detail). Mốc trước `e3cbee5`.
- **Cấu hình AI (ngoài repo):** `~/.codex/config.toml`: nén ngữ cảnh `model_async_compact_threshold_percent = 70` (trước 13), `multi_agent = false`; bản sao lưu `config.toml.bak-*`. Cần khởi động lại app Codex.
- **Production:** deployment đã ghi nhận `dpl_EoJoHenNtn7SG4HcfxSgryPYNnow` từ `16e5730` tại https://vnexpress-lich-thi-dau.vercel.app/. Phiên này chưa push/deploy. Local `npm start` → localhost:3000, kiểm cổng trước.
- **Source đã sửa:**
  - **Trang chủ:** thanh lọc mobile padding 4px, logo đội 24px, tỷ số đậm, mũi tên hướng vạch dọc. Link tên đội tách khỏi link trận; chạm giờ vẫn xem kênh. Bộ lọc đồng bộ chip/nút ×, Xoá toàn bộ có Hoàn tác, logo lỗi dùng icon VDS. Lịch chọn ngày vô hiệu ngày trống.
  - **Trang giải:** mobile tab 40px sát mép, Chọn giải 14px với vạch trái; khung lịch Tin tức gọn. Tiêu đề BXH Arial 18px, bỏ padding.
  - **Trang đội:** bỏ hàng giải/HLV/sân, nút yêu thích dùng `vne_fav_teams`. Lịch/Kết quả dùng chung hàng trận, thanh ngày ghim, lọc Ngày/Tuần/Vòng, 7 ngày có trận, GMT+7, chỉ đội đang xem. Top 5 ghi bàn ở Lịch theo Tổng quan; badge phong độ BXH theo trang giải.
  - **Trang trận:** tiêu đề đội hình đồng bộ hai luồng. Mobile bỏ viền nút Xem thêm; Phong độ hiện DD/MM hoặc KT khi thiếu ngày. `event_date` là giờ bóng lăn. Chuông căn giữa, breadcrumb Lịch thi đấu, thống kê Tin tức theo tab Thống kê. BXH La Liga đủ 20 đội có vạch màu hạng 1–4, 5, 6, 18–20 theo mốc tham chiếu, có thể đổi theo mùa. Live/đã xong dùng cùng BXH đầy đủ trong Thống kê. Chú thích hai cột desktop, xếp dọc mobile.
- **Đã kiểm:** cú pháp JS/server, whitespace và logic mô phỏng ngày/tuần GMT+7, live qua nửa đêm, yêu thích, logo dự phòng, mốc La Liga, chuyển bảng và link.
- **Chưa kiểm UI:** end-to-end, lọc Vòng, Safari/điện thoại thật và production mới.
- **Cache:** home.css `144`, app.js `190`, league-detail.css/js `78/44`, match-detail.css/js `85/105`, team-detail.css/js `11/17`; header.css/js `11/4`; vds-adaptations.css `311` (mục lục + 11 file con đều `?v=311`).

## 2. Việc đang chờ / câu hỏi mở

1. Logo Champions League mới chờ file/URL. Lỗi sticky quảng cáo Tổng quan giải chờ thông tin tái hiện.
2. Xem thêm Kết quả trang chủ tăng 7 ngày nhưng API giới hạn 62 ngày; chưa giao sửa.
3. Chưa nghiệm thu `mdStatsLayout()` và fallback `SHOWCASE_UCL_STANDINGS`. Chưa đối chiếu bảng màu Google cho các giải khác; mốc dự cúp cần dữ liệu theo giải/mùa nếu mở rộng.
4. Nếu được giao QA, ưu tiên chuyển tab BXH/Thống kê trận La Liga, bộ lọc Ngày/Tuần/Vòng trang đội và tương tác link đội/trận trên mobile.

## 3. Ràng buộc cứng (người dùng đã chốt)

- Chỉ làm đúng điều được yêu cầu. "Chỉ Mobile" = desktop giữ nguyên (mobile ≤768px cho chi tiết trận/giải, ≤640px cho hàng trận trang chủ).
- **Không deploy, không push, không đổi branch** nếu người dùng chưa nói rõ. "Commit" khi bàn giao: có (theo `AGENTS.md`).
- `public/mobile-preview.html` và `public/dev-preview-btn.js`: công cụ nội bộ, **không được lên Git/Vercel** (đã trong `.gitignore`/`.vercelignore`). Sau deploy `/mobile-preview.html` phải 404. Không sửa chúng để chữa lỗi app.
- **Không có dark mode**; **trang bài viết (`article.html`) ngoài phạm vi** — đừng đưa vào việc còn lại, đừng kiểm.
- Chỉ token VDS `var(--vds-*)`, không gán cứng hex/px. Alias `--vne-*` ở `css/style.css`. Không sửa khối VDS trong `AGENTS.md`.
- `public/css/vds-adaptations.css` là **mục lục `@import`** (không viết rule); rule thật ở `public/css/adaptations/01…11-*.css` (đúng thứ tự cascade cũ, bản đồ trong chú thích đầu mục lục). Rule mới nối **cuối** `11-footer-and-late-fixes.css`; tăng `?v=` ở dòng `@import` tương ứng. Rule CSS riêng trang sửa ở `public/css/pages/<trang>.css`. Khi rule "không ăn": `grep -rn "selector" css/ --include=*.css` tìm rule cũ rồi nối rule đủ specificity (`body …` hoặc `!important`).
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
