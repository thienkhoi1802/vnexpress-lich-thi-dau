# HANDOFF — đọc file này TRƯỚC (bản gọn, ~7 KB)

> Mục tiêu: AI mới (ChatGPT/Codex, Claude, Antigravity) nắm đủ ngữ cảnh trong vài phút mà không nạp cả đống nhật ký.
> **Không đọc `docs/handoff-archive.md` trừ khi cần tra lịch sử** — nó ~168 KB, chỉ dùng `grep -n "từ khoá"` rồi `sed -n 'a,bp'`.
> Cập nhật lần cuối: 11/11/2026. Khi chốt nhóm/bàn giao: sửa mục "Trạng thái hiện tại" + "Việc đang chờ" bên dưới, KHÔNG nối thêm nhật ký dài vào file này (nhật ký → `docs/handoff-archive.md`, mục 9, nếu thật cần).

---

## 1. Trạng thái hiện tại

- **Dự án:** giao diện bóng đá VnExpress (Lịch thi đấu, Kết quả, chi tiết giải/đội/trận/cầu thủ) theo VDS 0.5.0. Node + Express 5 (`server.js`), HTML/CSS/JS thuần, không build step.
- **Git:** nhánh `fix/sol-run-bo-qua-briefs`, commit `16e5730` chứa đúng bản đang chạy production. Chưa push.
- **Production:** `https://vnexpress-lich-thi-dau.vercel.app/` — deployment `dpl_EoJoHenNtn7SG4HcfxSgryPYNnow` (Ready, 11/11/2026). Đã kiểm HTTP (`/` 200, `/mobile-preview.html` 404).
- **Local:** `npm install && npm start` → http://localhost:3000 (dev data tải chậm vài giây; kiểm cổng trước khi mở thêm tiến trình).
- **Đã làm gần nhất (11/11):** cột giờ/KT cố định trên hàng trận trang chủ mobile; vạch xám sticky cách timeline 4px; chi tiết giải mobile (tab Tin tức/Lịch/Kết quả/BXH, header căn lề, bộ chọn giải bottom sheet có title + X, desktop droplist); tiêu đề `#fixtures-main-title` Arial 18px cả desktop/mobile.
- **Đã kiểm:** `node --check` + `git diff --check`; browser local 375px cho sheet chọn giải. **Chưa kiểm:** điện thoại thật/Safari, sheet khi danh sách giải đã tải đủ, header chung ở các trang ngoài chi tiết giải.
- **Cache-bust hiện tại:** `vds-adaptations.css?v=310` (index, league/match/team/player-detail; `article.html` giữ 289), `home.css?v=128`, `app.js?v=184`, `league-detail.css?v=41`, `league-detail.js?v=36`. Sửa file nào thì tăng `?v=` của đúng file đó trong HTML nạp nó.

## 2. Việc đang chờ / câu hỏi mở

1. **Logo Champions League "nhận diện mới":** chờ người dùng gửi file (SVG/PNG) hoặc URL → đặt vào `public/img`, trỏ giải đó tới file.
2. **Quảng cáo 300×600 "không sticky khi cuộn" (tab Tổng quan chi tiết giải):** chưa tái hiện (local đúng, `top:80px`, `vds-adaptations.css` ~dòng 4254, chỉ ≥1081px). Nghi: cột tin trái ngắn hơn cột phải nên quảng cáo chỉ trượt trong phạm vi cột. Cần chiều rộng cửa sổ/tab lỗi, hoặc yêu cầu "dính toàn trang" (phải đổi bố cục cột phải). **Không tự sửa khi chưa có phản hồi.**
3. "18pt" người dùng nói đang được hiểu là **18px** (như "Arial 14pt" trước đó). Nếu họ muốn pt thật thì đổi.
4. Nhóm Thống kê trận (5 khối, `mdStatsLayout()`) + fallback BXH `SHOWCASE_UCL_STANDINGS` trong `server.js` chưa nghiệm thu; tồn đọng cũ xem archive mục 6. **Chỉ báo, không tự sửa** khi chưa được yêu cầu.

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
