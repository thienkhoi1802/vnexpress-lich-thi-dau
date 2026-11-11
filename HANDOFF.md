# HANDOFF — đọc file này TRƯỚC (bản gọn, ~7 KB)

> Mục tiêu: AI mới (ChatGPT/Codex, Claude, Antigravity) nắm đủ ngữ cảnh trong vài phút mà không nạp cả đống nhật ký.
> **Không đọc `docs/handoff-archive.md` trừ khi cần tra lịch sử** — nó ~168 KB, chỉ dùng `grep -n "từ khoá"` rồi `sed -n 'a,bp'`.
> Cập nhật lần cuối: 11/11/2026. Khi chốt nhóm/bàn giao: sửa mục "Trạng thái hiện tại" + "Việc đang chờ" bên dưới, KHÔNG nối thêm nhật ký dài vào file này (nhật ký → `docs/handoff-archive.md`, mục 9, nếu thật cần).

---

## 1. Trạng thái hiện tại

- **Dự án:** giao diện bóng đá VnExpress theo VDS 0.5.0, Node + Express 5, HTML/CSS/JS thuần, không build step.
- **Git:** nhánh `fix/sol-run-bo-qua-briefs`; `git log -1` là mốc bàn giao source + tài liệu này, không push. Mốc trước: `00fada0` (docs), `16e5730` (app).
- **Production ghi nhận cũ:** https://vnexpress-lich-thi-dau.vercel.app/ — `dpl_EoJoHenNtn7SG4HcfxSgryPYNnow`, app `16e5730`. **Lượt này không deploy; các sửa local dưới đây chưa xác nhận có trên production.**
- **Local:** `npm start` → http://localhost:3000; kiểm cổng trước.
- **Đã có trong source, gom trong mốc bàn giao:**
  - Chi tiết giải: banner gradient đỏ, bộ chọn giải, listing lịch/kết quả, BXH/bảng ghi bàn; mobile ẩn lead/thời gian tin, sửa padding/viền BXH. Box dự đoán/top ghi bàn có header xám, top tối đa 5 cầu thủ kèm ảnh.
  - Lịch giải: Đội yêu thích bật/tắt lọc trực tiếp; Quản lý mở bộ lọc chọn đội.
  - Header chung: phím tắt mở popup tìm đội/giải tại chỗ, không chuyển trang; template ở index/league/match/team/player.
  - Phong độ trận dùng listing kết thúc có KT + ngày giờ; thiếu ngày chỉ KT. Chỉnh viền BXH/chú thích, desktop chú thích một hàng. Ô T/H/B chú thích **20×20px cả desktop/mobile**, không đổi badge trong bảng.
  - Trang chủ: filter, quảng cáo, giờ/tỷ số. Xem thêm kết quả có viền xám, chevron chuyển động khi hover/focus; hỗ trợ giảm chuyển động.
- **Đã kiểm tại bàn giao:** cú pháp bốn JS thay đổi (`app.js`, `header.js`, `league-detail.js`, `match-detail.js`), `git diff --check`. **Chưa kiểm UI lại, điện thoại thật/Safari; chưa deploy.**
- **Cache-bust:** `home.css?v=133`, `app.js?v=185`, `header.css?v=10`, `header.js?v=4`, `league-detail.css?v=68`, `league-detail.js?v=44`, `match-detail.css?v=69`, `match-detail.js?v=95`. `vds-adaptations.css` giữ nguyên. Sửa file nào tăng `?v=` đúng file đó.

## 2. Việc đang chờ / câu hỏi mở

1. **Logo Champions League mới:** chờ file/URL; không tự thay.
2. **Quảng cáo 300×600 sticky (Tổng quan giải):** báo lỗi cũ chưa tái hiện; nghi cột tin trái ngắn giới hạn cuộn. Chờ thông tin cửa sổ/tab lỗi hoặc yêu cầu dính toàn trang; không tự sửa.
3. **Xem thêm kết quả:** `moreResults()` tăng `pastDays` thêm 7; ban đầu hôm nay + 7 ngày trước. Lọc đội/giải lấy 7 ngày có trận, ẩn nút. API `sendScheduleFixtures()` giới hạn 62 ngày nhưng nút chưa chặn → bấm nhiều lần có thể lỗi; **đã báo, chưa được giao sửa**. API gồm trận kết thúc + live hôm nay.
4. **Chưa nghiệm thu UI local:** popup/phím tắt, lọc yêu thích, Phong độ, BXH/chú thích và Xem thêm kết quả. Kiểm đúng source/cache-bust khi được yêu cầu.
5. “18pt” trong các yêu cầu cũ được hiểu là 18px; annotation ghi px rõ thì theo px. Nhóm Thống kê trận (`mdStatsLayout()`) + fallback `SHOWCASE_UCL_STANDINGS` còn tồn đọng chưa nghiệm thu; chỉ xử lý khi được giao.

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
