# HANDOFF — đọc file này TRƯỚC

> Cập nhật: 13/11/2026 (cuối phiên), box Đội yêu thích / Trận nổi bật trong Lịch thi đấu & Kết quả, popup quản lý yêu thích dạng switch, đăng nhập (auth).
> Đọc tiếp `AGENTS.md` khi mới tiếp nhận. Không đọc toàn bộ `docs/handoff-archive.md` (~168 KB); chỉ grep lịch sử khi cần. Git giữ lịch sử, file này giữ trạng thái hiện tại.

## 1. Trạng thái hiện tại

- **Git:** nhánh `fix/sol-run-bo-qua-briefs`; mốc cuối phiên 13/11 “Bàn giao: box Đội yêu thích và Trận nổi bật…” gom toàn bộ cây làm việc (gồm auth, featured-teams, sửa nhỏ các trang giải/đội/trận/cầu thủ). Mốc trước `1b3aa0f`. Không push, không đổi branch.
- **Production:** deployment cuối `dpl_5xMi4etykGvf3f9mkDsL7aE4Z8T2` (`vnexpress-lich-thi-q05rbsn22`, https://vnexpress-lich-thi-dau.vercel.app/), đã gồm toàn bộ mục “Phiên 13/11 (cuối)” và các tinh chỉnh sau đó. `/` và `/lich-thi-dau` 200; design-system/mobile-preview/channel-logos 404. Preview localhost:3000/3003; kiểm cổng trước khi chạy server, không `pkill node server.js`.
- **Desktop v2 đang là mặc định:** cột trái 200px, danh sách trận bên phải; chỉ hiện ở desktop khi container `ltd-col` ≥700px (~màn ≥1060px). Mobile/hẹp vẫn dùng bộ lọc cũ. Cờ `html[data-filter-layout]`, `?filter=classic|v2`, localStorage `ltd_filter_layout`; rollback mặc định bằng `DEFAULT_LAYOUT = 'classic'` trong `js/core/filter-layout.js`. Tag bản cũ `ban-filter-hien-tai` (=369f631).
- **Phiên 13/11 (cuối) — đã deploy:**
  - Tinh chỉnh sau mốc trước (home-rail.js 54, home.css 176): popup quản lý chip sticky + không cuộn lên đầu khi bấm chip, bánh răng “Giải đấu” mở tab Giải, hiện đủ giải/đội (không “Xem thêm” ở danh sách thêm), danh sách đang theo dõi >3 mục thì Xem thêm/Thu gọn, ô tìm kiếm/tab gọn lại; hàng đội yêu thích nền xám thay vàng; tên đội trong hàng trận dùng Arial Regular (thử bold 700/800 rồi trả lại). Chưa kiểm trình duyệt/mobile cho nhóm này.
  - Lịch thi đấu/Kết quả, mỗi ngày (xem tổng hợp hoặc chỉ lọc một giải): (1) box “Đội yêu thích” (trận có đội user theo dõi, theo giờ), (2) box “Trận nổi bật” (≥1 đội thuộc 72 đội phổ biến với người Việt, gồm Việt Nam/U23, trừ trận đã ở box 1), (3) các khối giải còn lại. Lọc theo đội/tìm kiếm/chế độ yêu thích giữ hành vi cũ (đội yêu thích ghim đầu trong khối giải). Code: `renderTimelineView` + `leagueGroupEl` (app.js), danh sách 72 id + `isFeaturedMatch` ở `js/featured-teams.js` (`window.VneFeatured`, nạp trước app.js).
  - Giao diện box: “Đội yêu thích” header gradient đỏ đậm (accent-800→1000, chữ/icon trắng, class `ltd-fav-group`); “Trận nổi bật” header gradient xanh blue (blue-700→900) + viền xanh bao quanh (`ltd-featured-group`), icon Sparkle. Cả hai box ghim không còn ghi tên giải ở cột trái (cột trống → ẩn cùng đường kẻ xám); trận live/KT vẫn giữ cột trạng thái.
  - Tab Lịch thi đấu chỉ hiện “Hôm qua” khi hôm qua có trận (`scheduleDayDates`/`scheduleDayAvailable`).
  - Popup quản lý yêu thích: tab Đội | Giải thành nút switch giống Lịch thi đấu | Kết quả (`home-rail.js syncManagerTabs`, `aria-pressed`).
  - Có sẵn trong cây (từ phiên trước, chưa nghiệm thu): đăng nhập `js/auth.js` + `css/auth.css`, sửa nhỏ `server.js` và các trang giải/đội/trận/cầu thủ.
  - Đã kiểm: `node --check`, `git diff --check`; trên preview desktop với `state.favTeams` đặt trong bộ nhớ (lọc La Liga: Đội yêu thích → Trận nổi bật → La Liga; style gradient/viền đo bằng computed style; cột trạng thái trống rộng 0). Cache: home.css `169`, app.js `219`, featured-teams.js `2`, home-rail.js/css `50/88`, auth.css/js `3/4`, vds-adaptations.css `330`.
  - **Chưa kiểm:** mobile (≤640/≤768) của box mới; xem tổng hợp có đội yêu thích (5 ngày đầu không có trận của đội thử); tab Kết quả đầy đủ; Ngoại hạng Anh sẽ có khoảng nửa số trận vào “Trận nổi bật”; bàn phím với switch mới; đăng nhập.
- **Phiên 12–13/11 trước đó (chi tiết đã chuyển `docs/handoff-archive.md`, mục “Bàn giao 13/11/2026”):** Đội yêu thích cột trái (nút +, Sửa, toast hoàn tác), tab Hôm qua, tinh chỉnh rail/font/line, thông báo đội không có lịch tới, logo banner giải nguyên bản trên nền tròn trắng (đã chốt), kính lúp header.
- **Phần có sẵn trước phiên 12/11 (đã gom mốc):** danh sách con Đội yêu thích ở rail; trang trận có tổng thuật/tường thuật/bình luận demo (`js/match-recap-article.js`, `js/match-live-blog.js`, `img/recap/` ~3.3 MB) — dữ liệu tĩnh, không coi đã nối API/CMS hay nghiệm thu.
- **Đã kiểm cú pháp/whitespace:** `node --check` cho app.js, home-rail.js, match-detail.js, match-live-blog.js, match-recap-article.js; `git diff --check` đạt khi bàn giao. `npm test` là placeholder, không dùng làm bằng chứng.
- **Đã kiểm UI từng phần trên preview desktop:** font/kích thước/line/search nói trên; thông báo Việt Nam không có lịch tới; nút chuyển Đội yêu thích (`aria-pressed=true`); logo banner không filter, nền trắng. Không coi đó là kiểm toàn ứng dụng. Người dùng cũng thao tác cùng preview nên URL/bộ lọc có thể đổi giữa các lần đo.
- **Chưa kiểm:** mobile của nhóm thay đổi; hồi quy đủ các trạng thái live/upcoming/finished và bộ lọc; tổng thuật/tường thuật/bình luận có sẵn; hành vi kính lúp trên tất cả trang. Preview có lỗi một số ảnh CDN bị chặn và 404 `AppIcon__Marathon.svg`/`AppIcon__NgoiSao.svg` (không sửa ngoài phạm vi).
- **Cache các file khác (lúc 12/11):** league-detail.css/js `102/54`, match-detail.css/js `117/117`, header.css/js `13/5`, team-detail.css/js `69/34`, filter-layout.js `2`. Luôn đối chiếu HTML trước khi sửa.

## 2. Việc đang chờ / câu hỏi mở

0. Đã publish phiên cuối. Đề xuất chưa được duyệt, không tự làm: bảng nhóm 72 đội ở server (7 nhóm), chip gợi ý theo nhóm trong popup quản lý, dải “Trận nổi bật” ở trang giải; lệch id Inter Miami (9568 trong danh sách vs 16035 trong `HOT_TEAMS`).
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
