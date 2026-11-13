# HANDOFF — đọc file này TRƯỚC

> Cập nhật: 13/11/2026, commit + deploy nhóm Đội yêu thích (toast hoàn tác, nút +, chế độ Sửa), tab Hôm qua, tinh chỉnh rail.
> Đọc tiếp `AGENTS.md` khi mới tiếp nhận. Không đọc toàn bộ `docs/handoff-archive.md` (~168 KB); chỉ grep lịch sử khi cần. Git giữ lịch sử, file này giữ trạng thái hiện tại.

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`. Bàn giao lần này gom đúng cây làm việc hiện tại (gồm phần có sẵn trước phiên), commit tiêu đề “Bàn giao: tinh chỉnh lịch thi đấu, bộ lọc yêu thích và logo giải”. Mốc trước `c4a9093`. Không push, không đổi branch.
- **Production:** phiên này KHÔNG deploy. Deployment ghi nhận từ bàn giao trước: `dpl_9sJoAcQjeLtZw9Pf9uFnxQHXzGs6`, https://vnexpress-lich-thi-dau.vercel.app/ (chưa xác minh lại). Source local không đồng nghĩa production. Preview đã chạy tại localhost:3003; kiểm cổng trước khi chạy server, không `pkill node server.js`.
- **Desktop v2 đang là mặc định:** cột trái 200px, danh sách trận bên phải; chỉ hiện ở desktop khi container `ltd-col` ≥700px (~màn ≥1060px). Mobile/hẹp vẫn dùng bộ lọc cũ. Cờ `html[data-filter-layout]`, `?filter=classic|v2`, localStorage `ltd_filter_layout`; rollback mặc định bằng `DEFAULT_LAYOUT = 'classic'` trong `js/core/filter-layout.js`. Tag bản cũ `ban-filter-hien-tai` (=369f631).
- **Phiên 13/11/2026 (đã có trong source, đã deploy):** Đội yêu thích cột trái: nút + ở tiêu đề nhóm, chế độ "Sửa danh sách" (≥4 đội; kéo thả/phím mũi tên đổi thứ tự lưu `state.favTeams`, xoá), toast hoàn tác `#ltd-rail-toast` (`home-rail.js`); đội con không sáng khi lọc cả nhóm; mục cha xám khi chọn riêng một đội; cột trái cuộn về đầu khi chọn đội yêu thích; tab Lịch thi đấu có "Hôm qua" (thanh ngày + lịch popup chỉ khoá trước hôm qua); chữ tab 16px, dòng ngày 14px, logo rail đệm 4px, nút Sửa Arial. Chỉ kiểm logic trên preview (favorites dựng trong bộ nhớ); chưa kiểm kéo thả chuột, mobile. Production `dpl_5i72AAKFmEavYZWRa388hBAiVz3z`. Cache: home-rail.css/js `48/22`, app.js `199`, vds-adaptations.css `324`, home.css `151`.
- **Có trong source — chỉnh ở phiên 12/11:**
  - `home-rail.css`: desktop v2 tên đội 14px, logo 24×24px; chữ trong hộp giải/trận không đậm; tên giải 16px. Line trạng thái cao 24px, cách phải chữ giờ 8px; ẩn khi `data-nostatus`/cột trống. Tiêu đề ngày 16px, khoảng giữa các khối ngày 24px; tiêu đề cách thông báo 12px. Line active cột trái sát mép, không bo đầu. Search cột trái nền trắng, Arial, viền xám nhẹ, giữ focus VDS.
  - `home.css`: tiêu đề “Gợi ý đội bóng — chạm để theo dõi” Arial 15px không đậm; line cạnh quảng cáo dùng cùng border/token với line bên trái (tránh nền 1px nhìn đậm hơn).
  - `app.js` + `index.html`: lọc một đội trong Lịch thi đấu/chế độ Ngày, nếu không có live/upcoming từ hôm nay thì không chọn trận quá khứ; hiện “Không có lịch thi đấu tiếp theo của đội [tên].” (`tpl-schedule-team-no-next`). Nút trong khung, căn giữa, `toggleFavoritesFilter` kích hoạt Đội yêu thích, không mở popup. Tab Kết quả giữ nguyên.
  - `header.css`: ẩn ô tìm kiếm dài, dùng nút kính lúp VDS có sẵn trên desktop; giữ handler cũ. Bump CSS ở index/giải/đội/trận/cầu thủ, không đụng article.
  - `league-detail.css`: **người dùng đã chốt logo nguyên bản trên nền tròn trắng** cho banner giải; bỏ filter trắng hoá PL/Ligue 1, đệm 4px, object-fit contain. Không còn chờ logo nền tối để gỡ filter.
- **Phần có sẵn chưa commit khi bắt đầu phiên, được giữ và gom mốc:**
  - `home-rail.js/css`, `app.js`, `index.html`: danh sách con Đội yêu thích, xem thêm/thu gọn, chọn riêng đội, fallback logo bóng đá, nhãn theo dõi và khoảng cách cột.
  - `match-detail.html/js/css`: tổng thuật, tường thuật dạng khối ảnh/video, sắp xếp, chia sẻ/lưu/in, giao diện bình luận demo. File mới `js/match-recap-article.js`, `js/match-live-blog.js`, 12 ảnh `img/recap/` (~3.3 MB). Đây là dữ liệu nội dung tĩnh/demo, không mặc định coi đã nối API/CMS hay nghiệm thu chức năng.
- **Đã kiểm cú pháp/whitespace:** `node --check` cho app.js, home-rail.js, match-detail.js, match-live-blog.js, match-recap-article.js; `git diff --check` đạt khi bàn giao. `npm test` là placeholder, không dùng làm bằng chứng.
- **Đã kiểm UI từng phần trên preview desktop:** font/kích thước/line/search nói trên; thông báo Việt Nam không có lịch tới; nút chuyển Đội yêu thích (`aria-pressed=true`); logo banner không filter, nền trắng. Không coi đó là kiểm toàn ứng dụng. Người dùng cũng thao tác cùng preview nên URL/bộ lọc có thể đổi giữa các lần đo.
- **Chưa kiểm:** mobile của nhóm thay đổi; hồi quy đủ các trạng thái live/upcoming/finished và bộ lọc; tổng thuật/tường thuật/bình luận có sẵn; hành vi kính lúp trên tất cả trang. Preview có lỗi một số ảnh CDN bị chặn và 404 `AppIcon__Marathon.svg`/`AppIcon__NgoiSao.svg` (không sửa ngoài phạm vi).
- **Cache thực tế lúc bàn giao:** home.css `150`, app.js `196`, home-rail.css/js `40/15`, league-detail.css/js `102/54`, match-detail.css/js `117/117`, match-recap-article.js/match-live-blog.js `1/1`, header.css/js `13/5`, team-detail.css/js `69/34`, filter-layout.js `2`, channels.js `1`. Luôn đối chiếu HTML trước khi sửa.

## 2. Việc đang chờ / câu hỏi mở

1. Không tự làm các việc dưới đây khi chưa giao. Logo Champions League mới còn chờ file/URL; PL/Ligue 1 đã giải quyết bằng logo gốc + vòng trắng. Sticky quảng cáo Tổng quan giải chờ thông tin tái hiện.
2. Xác nhận quy tắc màu BXH giải chia bảng (Nations League play-off/hạng 3 xuống hạng?). Chú thích trận vẫn luôn 3 hàng, kể cả giải không có vùng màu. Chưa nghiệm thu `mdStatsLayout()`/`SHOWCASE_UCL_STANDINGS` hoặc mốc dự cúp các giải khác.
3. Hiện lại Đội yêu thích/Quản lý ở trang giải, khối Dự đoán tỷ số chỉ khi người dùng báo. Mobile box lịch sidebar/nút yêu thích/toast còn chưa kiểm.
4. Xem thêm Kết quả trang chủ tăng 7 ngày nhưng API giới hạn 62 ngày; chưa giao sửa. Chưa rõ server có cắt `upcomingMatches` của đội không. Case không có lịch tiếp theo hiện căn cứ dữ liệu API trả về, không khẳng định ngoài khoảng API.
5. Nhóm tổng thuật/tường thuật demo cần kiểm riêng khi được giao (đúng trận, dữ liệu tĩnh, ảnh/video, lưu/chia sẻ, bình luận). Không suy ra nghiệm thu từ commit bàn giao.
6. Logo kênh `k-plus`, `on-sports`, `vtvcab`, `sctv` vẫn tạm, người dùng tự thay. Avatar cầu thủ cần photo API thật; id trong `buildFullTeamSquad` không phải tất cả là api-sports id. `.ltd-search-country` CSS chết; header.js còn lọc country. Hai lỗi console trang trận ghi nhận từ trước chưa chẩn đoán.

## 3. Ràng buộc và cách làm nhanh

- Chỉ sửa đúng yêu cầu. “pt” trong các yêu cầu UI phiên này đã được hiểu là **px**. Người dùng yêu cầu tăng tốc: dùng selector gửi sẵn, patch nhỏ, gộp thao tác độc lập, không đọc lại cả dự án, báo ngắn. Không mở rộng thành dọn CSS.
- Không push/deploy/đổi branch khi chưa yêu cầu. “Bàn giao” = cập nhật file này + commit mốc tiếng Việt, không tự push.
- Không dark mode; `article.html` ngoài phạm vi. Không sửa khối VDS trong AGENTS.
- Dùng token VDS 0.5.0 tại `public/vds-0.5.0/`, component bằng thẻ VDS, markup lặp bằng template; không innerHTML/inline handler/style. CSS trang sửa ở `css/pages/`; `vds-adaptations.css` chỉ append cuối nếu thật cần.
- “Chỉ mobile” = giữ desktop, breakpoint chi tiết ≤768px, hàng trận trang chủ ≤640px. Popup sheet mobile luôn có title + X.
- `public/mobile-preview.html`, `public/dev-preview-btn.js` là công cụ nội bộ đã ignore; không đưa Git/Vercel. Không ghi/xoá localStorage `vne_fav_teams` khi test.
- File >30 KB: grep trước, chỉ đọc đoạn ~80–150 dòng; không in toàn file. Không đọc README/archive nếu không cần.
- Ngoại lệ đã chốt: giờ bỏ số 0 đầu (9:30); Arial ở vùng được chỉ định; Font Awesome hàng filter/icon TV. Không lan ngoại lệ ngoài yêu cầu.

## 4. Bản đồ code và nghiệp vụ

| Trang | HTML | JS | CSS |
|---|---|---|---|
| Lịch/Kết quả | index.html | js/app.js, js/home-rail.js | css/pages/home.css, home-rail.css |
| Giải | league-detail.html | js/league-detail.js | css/pages/league-detail.css |
| Trận | match-detail.html | js/match-detail.js, match-live-blog.js, match-recap-article.js | css/pages/match-detail.css |
| Đội / Cầu thủ | team-detail.html / player-detail.html | JS cùng tên | CSS pages cùng tên |
| Header/Footer | các trang | js/header.js, footer.js | css/header.css |

- Backend Express `server.js`, `player-service.js`; API fixtures, match-detail, league-detail, team-detail, player-detail, standings, topscorers, news, teams, config. Trên Vercel không chạy preload/setInterval.
- Chung: core/actions.js (data-action), core/dom.js (window.vnH), core/channels.js (logo kênh), vds-icons.js, vds/vds-helper.js. Thứ tự CSS: fonts → tokens → components → style → adaptations → CSS trang/header.
- GMT+7. Kết thúc thật FT/AET/PEN → KT; live có BT/INT, không suy kết thúc từ giờ bắt đầu.
- Lịch ngày mặc định về Hôm nay khi vào/F5; kết quả mới → cũ. Lọc giải/đội bỏ ngày trống; riêng đội không có lịch tới hiện trạng thái rỗng nói trên. Timeline scrollspy, bấm ngày cuộn tại chỗ. Trận sắp đá và live/kết thúc có tập tab khác nhau.
- Tài liệu cấu trúc: `docs/chuan-cau-truc-html.md` mục 3. Khi cần chạy: npm start, kiểm cổng trước. Không dùng npm test placeholder. Báo riêng source / cú pháp-logic / UI / deploy.
- Deploy chỉ khi giao: kiểm .vercelignore, deploy project `vnexpress-lich-thi-dau`, xác nhận `/` 200 và trang nội bộ preview/design-system/channel-logos 404, ghi deployment id.
