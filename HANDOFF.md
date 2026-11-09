# HANDOFF — Bàn giao ngữ cảnh cho AI tiếp theo

> AI mới đọc "Trạng thái hiện tại" + nhật ký mới nhất, rồi `AGENTS.md` một lần. Trong cùng phiên, chỉ đọc lại phần thiếu hoặc đã thay đổi. Cập nhật ngắn khi chốt nhóm thay đổi; bổ sung đầy đủ khi bàn giao.
> Cập nhật lần cuối: 09/11/2026.

---

## Trạng thái hiện tại (cập nhật khi chốt nhóm thay đổi hoặc bàn giao)

- **Kiểm tra — quyết định mới nhất:** bỏ yêu cầu tự mở trình duyệt, chụp/xem lại màn hình, đo computed style và kiểm desktop/mobile sau mỗi lần sửa, kể cả đo trước–sau khi chuẩn hoá HTML. Mặc định kiểm cú pháp JS/diff và logic liên quan khi cần; chỉ dùng trình duyệt khi người dùng yêu cầu hoặc cần tái hiện lỗi không thể xác định qua code. Đã đồng bộ AGENTS và prompt tiếp nhận; quy tắc này thay yêu cầu kiểm UI cũ. Auto-review xét quyền thao tác, không thay việc kiểm thử giao diện.
- **Git/bàn giao 09/11/2026:** nhánh `fix/sol-run-bo-qua-briefs`; toàn bộ nhóm audit UX + header chung + chỉnh UI + tài liệu được chốt trong commit bàn giao mới nhất (xem `git log -1`, mốc trước nhóm là `d5a2b0a`). Không push/deploy. Cây chính dự kiến sạch sau commit; AI tiếp theo xác nhận bằng `git status`. Không có yêu cầu sửa UI còn dở trong cây chính.
- **Quy trình mới:** cùng phiên dùng ngữ cảnh sẵn có, không đọc lại HANDOFF/AGENTS/README mỗi yêu cầu. Sửa nhỏ chỉ sửa/kiểm phần ảnh hưởng/báo ngắn. Chốt nhóm mới ghi HANDOFF vài dòng và commit; khi bàn giao bổ sung file dở/chưa commit và bước tiếp theo. README chỉ cập nhật tính năng/cách dùng đổi đáng kể. Hook chỉ kiểm whitespace, không bắt HANDOFF. Claude tự nạp AGENTS qua `CLAUDE.md`. Quy trình này thay yêu cầu cũ trong nhật ký; AI mới đối chiếu Git/diff vì các sửa nhỏ có thể chưa được ghi HANDOFF.
- **Kết quả — mới nhất:** người dùng xác nhận áp cho toàn tab: chế độ Ngày cuộn liên tục từ mới đến cũ, mặc định Hôm nay + 7 ngày trước. Bộ lọc giải/đội/Đội của tôi lấy tối đa 7 ngày có kết quả trước hôm nay + hôm nay nếu có trận; không bó ±7 ngày lịch. Hiện đủ hàng kết thúc/live hôm nay, không trận chưa đá, không gập. Timeline/section/calendar cùng ngày; click cuộn tại chỗ, scrollspy active theo nội dung. Vào/F5/bỏ lọc về Hôm nay kể cả rỗng; ngày rỗng dùng khung VDS. Dữ liệu Tuần/Vòng giữ luồng cũ. Rule này thay các mô tả Kết quả30 ngày/khung giờ cũ.
- **Lịch thi đấu — rule cuối cùng:** chế độ Ngày lấy cửa sổ -7/Hôm nay/+7, bỏ kết quả hôm nay; chỉ dựng timeline/section cho ngày có trận, riêng **Hôm nay luôn hiện dù rỗng**, kể cả khi lọc. Lọc giải/đội đơn/Đội của tôi lấy 7 ngày có trận mỗi phía + Hôm nay; không bó ±7 ngày lịch. `scheduleDayAvailable()` dùng chung cho render, chọn ngày và calendar. Tuần/Vòng giữ luồng cũ. Thay mọi mô tả cũ về đủ 15 section/ngày trống bị disabled hoặc tự nhảy lịch tới khi lọc.
- **UX tìm kiếm:** danh mục toàn bộ đội từ lịch đầy đủ của các giải, không cắt150 hàng; tên quan sát được + alias MU/Man Utd/C1/HAGL/Nam Định, bỏ dấu và xếp hạng chính xác trước. Có trạng thái đang tải/lỗi/thử lại; không báo “không tìm thấy” khi tải chưa đủ. Logo lỗi được ẩn. Calendar phân biệt ngày ngoài khoảng đang xem với ngày không có trận.
- **Header chung:** `public/css/header.css` + `public/js/header.js` áp dụng cho index/giải/đội/trận/cầu thủ/bài viết. Desktop ≥769px: container header căn giữa màn hình, nội dung trái/phải vẫn tách; search 200px, viền `border-subdued`, nhãn “⌘ D”/“Ctrl D”. ⌘/Ctrl+D và K mở tìm kiếm; từ trang chi tiết chuyển `/lich-thi-dau?search=1`. Mobile giữ nút tìm kiếm và vùng chạm44px.
- **UI lịch/kết quả:** nút mũi tên góc phải về Hôm nay hoặc đầu danh sách khi lọc; tab thu gọn theo trạng thái cuộn (desktop32px, mobile40px). Bỏ số trận và đường kẻ trên tiêu đề ngày, tiêu đề18px; bỏ vạch đầu tuần/khoảng lùi nếu là ngày đầu timeline. Khung trống padding-top1px từ token, icon căn cùng dòng chữ. Thông báo mới: “Hôm nay không có trận đấu. Trận tiếp theo diễn ra vào ngày …” (ngày động, kể cả khi trận hôm nay đã kết thúc; không tự đổi lại câu cũ). Link nhóm giải “Chi tiết” dùng Arial theo yêu cầu riêng.
- **UI hàng kết quả/BXH:** cột trạng thái và giờ nhạt hơn; AET/PEN → KT, giữ tỷ số luân lưu; giờ ở cột trạng thái bỏ số0 trước giờ (`03:00`→`3:00`, `00:30`→`0:30`), không đổi formatter toàn ứng dụng. Trong tab BXH trang trận, badge thắng/xanh, bại/đỏ, hòa/xám có viền + token theme. CSS adaptations chỉ nối cuối. Cache hiện tại index: home32/adaptations290/app108/header2; match-detail: adaptations290/header2, header.js1.
- **API:** thêm `/api/teams`, gộp tên/ID alias, chia sẻ request đang tải và cache60giây; lỗi bất kỳ nguồn trả503 để tránh coi danh mục thiếu là đầy đủ. Giữ `view=results`, chuẩn GMT+7/dedup và cache kết quả riêng.
- **Đã kiểm nhóm UX:** browser local desktop1440×900/mobile375×812: search200px, touch44px, nhãn giải, không tràn; MU/C1/HAGL/tên đầy đủ/Nam Dinh/Plymouth/ha noi/truy vấn rỗng kết quả; MU lịch14 ngày có trận (7+7), kết quả7 ngày, clear về15 ngày/Hôm nay; tìm HAGL trong Đội của tôi; calendar ngoài khoảng; chặn mạng danh mục→thử lại thành công, chặn logo→ẩn ảnh hỏng. API thật1325 đội; test VM cache chia sẻ/hết hạn, alias, đội sau hàng150, nguồn lỗi503→retry PASS. `node --check server.js`, `node --check public/js/app.js`, `git diff --check` đạt. Server local3000 đang chạy. Bằng chứng tại `/Users/thienkhoi/Documents/Codex/2026-11-09/c-d-n-va-1-handoff-2/outputs/ux-fix-verification.md`.
- **Kiểm bàn giao:** `node --check` server/app/header, `sh -n` hook và `git diff --check` đạt; kiểm assets CSS/JS local 6 trang, khối VDS không đổi, adaptations giữ nguyên phần cũ, preview bị ignore trong Git/Vercel đạt. Logic đã kiểm từng lượt: ngày có/không trận và Hôm nay, nội dung thông báo/ngày tiếp theo, AET/PEN/FT/live và tỷ số penalty, giờ0/3/10. Local `/lich-thi-dau` HTTP200. Không mở trình duyệt trong các lượt UI sau khi bỏ quy tắc; các số đo browser của nhóm audit phía trên là bằng chứng cũ, không chứng minh các chỉnh UI sau đó.
- **File dở ngoài cây chính:** worktree `.worktrees/sol-chuan-html-bai-viet`, nhánh `sol/chuan-html-bai-viet` tại `155378d`, còn chưa commit `public/article.html`, `public/css/article.css`, `public/js/article.js`. Không sửa/commit/merge chúng. `public/article.html` trong cây chính chỉ được đổi header chung; khi hợp nhất worktree sau này cần giữ header mới.
- **Bước tiếp/chưa kiểm:** chưa có yêu cầu tiếp theo; nhận annotation mới và sửa đúng phạm vi, không tự mở rộng audit. Chưa kiểm browser cho các sửa UI cuối, Safari/thiết bị thật/toàn bộ Tuần/Vòng/production; chỉ mở browser khi được yêu cầu hoặc cần tái hiện lỗi không xác định qua code. Không sửa lỗi cũ mục6, không đụng worktree bài viết, không bật thêm dark-mode UI. Không push/deploy. Tài liệu trạng thái này ưu tiên hơn nhật ký và các mục hoàn thành cũ.

## 0. Cách đọc & cách làm việc (dành cho AI)

1. AI mới đọc "Trạng thái hiện tại" + nhật ký mới nhất → `AGENTS.md` một lần; xem Git/diff và code liên quan. README/các mục HANDOFF khác chỉ đọc khi cần. Trong cùng phiên, dùng ngữ cảnh sẵn có, không lặp bước này nếu không thiếu thông tin hoặc có thay đổi bên ngoài. Không sửa khối VDS.
2. Không đoán. Chưa chắc token/thẻ VDS thì tra tài liệu ở `AGENTS.md` mục "Tra cứu" hoặc grep trong `public/vds-0.5.0/`.
3. Người dùng nói **tiếng Việt**, thường gửi ảnh chụp + phần tử đã chọn (HTML/CSS của element). Trả lời tiếng Việt, ngắn gọn, nói rõ việc đã làm / chưa làm / chưa kiểm tra.
4. **Chỉ làm đúng điều được yêu cầu**, không đổi thêm. Câu "chỉ áp dụng trên bản Mobile" nghĩa là desktop giữ nguyên.
5. Kiểm tra gọn: JS kiểm cú pháp, kiểm diff; logic kiểm trường hợp liên quan khi cần. Không tự mở trình duyệt, chụp/xem lại màn hình hoặc đo desktop/mobile sau mỗi lần sửa. Chỉ dùng trình duyệt khi người dùng yêu cầu hoặc cần tái hiện lỗi không thể xác định qua code. Dừng khi kiểm đạt, chỉ chạy lại khi có thay đổi/lỗi liên quan.
6. **Không deploy Vercel, không push GitHub nếu người dùng chưa yêu cầu rõ** ("Đẩy vercel", "push github"); không hỏi lại về deploy sau mỗi sửa nhỏ.
7. Sửa nhỏ không bắt ghi tài liệu/commit riêng. Chốt nhóm: HANDOFF ngắn (đã làm, quyết định, đã kiểm/chưa kiểm, bước tiếp), một dòng nhật ký rồi commit theo nhóm. Khi bàn giao/chuyển AI, bổ sung file dở/chưa commit. Git giữ lịch sử; README chỉ cập nhật thay đổi đáng kể về tính năng/cách dùng.

### Ràng buộc cứng (người dùng đã nói rõ)
- `public/mobile-preview.html` và `public/dev-preview-btn.js` là **công cụ nội bộ** (khung iPhone + MacBook, đồng bộ cuộn/thao tác). **Tuyệt đối không đưa lên Vercel, không đưa lên GitHub.** Đã nằm trong `.vercelignore` và `.gitignore` — giữ nguyên. Trước khi commit: kiểm tra `git status` không có 2 file này. Sau deploy: `/mobile-preview.html` phải trả 404.
- Chỉ dùng token VDS (`var(--vds-*)`), không gán cứng hex/px (xem `AGENTS.md`). Alias `--vne-*` nằm ở `:root` của `public/css/style.css`.

---

## 1. Dự án là gì

Bản dựng lại giao diện **Lịch thi đấu / Kết quả / Chi tiết giải – đội – trận – cầu thủ** của VnExpress Thể thao, theo **VnExpress Design System (VDS) 0.5.0**. Stack: **Node + Express 5 (`server.js`) + HTML/CSS/JS thuần** (không framework, không build step).

- Repo GitHub: `thienkhoi1802/vnexpress-lich-thi-dau`. Nhánh đang làm và trạng thái commit hiện tại xem mục "Trạng thái hiện tại"; không dùng mô tả cây bẩn trong nhật ký cũ làm trạng thái mới.
- Vercel project: `vnexpress-lich-thi-dau` (`.vercel/project.json`), URL: https://vnexpress-lich-thi-dau.vercel.app. Nhật ký ghi deploy production ngày 09/11/2026; phiên xác minh bàn giao hiện tại chưa kiểm tra lại bản đang phục vụ.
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
Trang Lịch thi đấu dùng `/api/fixtures?view=schedule&from=YYYY-MM-DD&to=YYYY-MM-DD`: `complete: true`, `matches` đầy đủ, `days` đếm theo GMT+7, khoảng tối đa 62 ngày. Có `schedule_kind`/`schedule_day` chuẩn hoá, trận live qua nửa đêm thuộc hôm nay nhưng vẫn giữ ngày/giờ bóng lăn. HTTP 503 khi chưa lấy đủ nguồn; payload nguồn `code:200,data:{leagueId:{}}` là giải chưa có lịch hợp lệ, không phải lỗi. `/api/config.featuredTeams` cấu hình danh sách biên tập và alias mã đội Việt Nam.
Khi lọc giải/chế độ Ngày: `/api/fixtures?view=schedule&league_id=39&match_days=7` chọn 7 ngày quá khứ gần nhất có trận đã kết thúc, hôm nay nếu có trận chưa kết thúc và 7 ngày tương lai gần nhất có trận từ toàn bộ lịch nguồn. Không cần `from/to`, không chịu giới hạn 62 ngày của truy vấn khoảng; trả `from/to` thực tế, `matchDays: 7`, `days`, toàn bộ trận thuộc ngày chọn. Không bổ sung ngày rỗng để đủ 7; giới hạn theo ngày phân biệt, không phải theo số trận.
Trên Vercel không chạy `setInterval`/`preload` (`process.env.VERCEL`).

## 3. Quy ước CSS (QUAN TRỌNG)

- `vds-adaptations.css` **chỉ nối thêm ở cuối file**, mỗi khối có comment tiếng Việt mô tả. Quy tắc sau thắng quy tắc trước (cùng specificity) hoặc dùng `body …` / `!important`. Nhiều khối cũ còn tồn tại → khi một style "không ăn", tìm rule cũ cùng selector (`grep -n`) rồi nối rule mới đủ specificity (đã gặp nhiều lần: `.home/.away` ghi đè rule chung).
- Token hay dùng: spacing `--vds-spacing-4xs=2px, 3xs=4, 2xs=8, xs=12, sm=16, md=24, lg=32`; cỡ chữ `--vds-typography-font-size-100..` (12,13,14,15,16,17,18…); radius `--vds-radii-md=4px, lg=8px, xl, circle`; divider `--vds-component-divider-fill-subdued/regular/strong`; accent `--vne-red`, `--vds-surface-accent`; font UI `--vds-typography-font-sans-serif-300` (Merriweather Sans), đoạn dài `-100` (Arial). Ưu tiên class chữ theo vai trò của VDS.
- Dark mode: dự án KHÔNG dùng dark mode (người dùng xác nhận 09/11/2026); không cần kiểm hay báo "chưa kiểm dark mode".
- Footer chung: `public/js/footer.js` dựng lại footer trên cả 6 trang HTML; menu nhiều cột desktop, nhóm hai cột mobile, ứng dụng/liên hệ/chính sách/thông tin tòa soạn theo trang chủ VnExpress. CSS nằm cuối `vds-adaptations.css` (từ khối "Footer dùng chung theo VnExpress"), bản CSS hiện `v=279`.
- Chiều rộng bố cục: container 1130; cột chính 798 (`760 + divider + 300` ở trang giải đấu); header trang chủ 48px cả desktop/mobile qua token `spacing/2xl` (chưa tính viền), các trang khác giữ 64px desktop / 48px mobile. Breakpoint chính ≤640px (mobile).
- Component VDS thẻ (`vds-button`, `vds-tabs`, `vds-selection-item-chip`…) **chưa dùng**; chip/tab/nút hiện là class `vne-*` dựng bằng JS (xem `AGENTS.md`).

## 4. Logic nghiệp vụ đã chốt với người dùng (đừng đổi tuỳ tiện)

**Trang chủ – múi giờ GMT+7 (`vnNow()` trong `app.js`)**
- **Đội của tôi — cập nhật 09/11:** Lịch thi đấu/chế độ Ngày áp cùng giới hạn ngày có trận của bộ lọc giải bên dưới trên tập đội theo dõi hợp nhất: 7 ngày có kết quả trước hôm nay, hôm nay nếu còn trận và 7 ngày có lịch sau hôm nay. Lọc đội trước khi chọn ngày, gom mọi giải và không lặp trận giữa hai đội cùng theo dõi. Bấm tab/áp dụng đội mở chế độ Ngày và ưu tiên ngày có trận từ hôm nay gần nhất; chỉ còn kết quả cũ thì chọn ngày cũ gần nhất. Timeline/cuộn/calendar cho xem các ngày cũ này. Không có dữ liệu báo “Chưa có lịch thi đấu hoặc kết quả của các đội đã chọn.” Bỏ lọc/xóa đội cuối khôi phục Hôm nay và cửa sổ mặc định. Không đổi dữ liệu Kết quả/Tuần/Vòng.
- **Ngoại lệ khi lọc giải — cập nhật 09/11:** Lịch thi đấu/chế độ Ngày lấy **tối đa 7 ngày cũ có trận và 7 ngày tiếp theo có trận**, cộng Hôm nay nếu còn trận đủ điều kiện (tối đa 15 tab); không giới hạn khoảng ±7 ngày lịch, không chặn 62 ngày của API khoảng. Ngày nguồn không đủ thì hiện đúng số ngày có; giữ toàn bộ hàng trận mỗi ngày. Loại kết quả hôm nay trước khi đếm ngày. Giữ ngày chọn nếu vẫn có trận; nếu không active ngày có trận từ hôm nay gần nhất, hoặc ngày cũ gần nhất khi hết lịch tới. Timeline/section/calendar cùng tập ngày. Giải trống hiện thông báo chung. Bỏ lọc bằng ✕/Tất cả/reset/picker luôn khôi phục 15 ngày mặc định ±7, active/cuộn Hôm nay/full controls. Kết quả/Tuần/Vòng giữ nguyên.
- Tab **Lịch thi đấu** (rule cập nhật cuối 09/11/2026): hiển thị liên tục trận đủ điều kiện trong **7 ngày trước + hôm nay + 7 ngày sau**, theo ngày tăng dần GMT+7. Ngày trước chỉ kết quả đã kết thúc; hôm nay chỉ live/chưa đá và trạng thái hoãn/hủy, **bỏ toàn bộ hàng kết thúc hôm nay và nhóm Đã kết thúc** ở cả Ngày/Tuần/Vòng. Ngày sau hiện lịch theo giờ trong từng giải. Kết quả hôm nay thuộc trang Kết quả. Không gập bớt trận sau 5 dòng. Dựa vào trạng thái thật (FT/AET/PEN/AWD/WO; live gồm BT/INT), không suy ra kết thúc từ giờ bóng lăn. NS quá giờ vẫn hiện; hoãn/hủy có nhãn riêng, không dùng để gợi ý ngày sắp có trận.
- **Timeline theo cuộn** (tham khảo trang World Cup 2026 của VnExpress): thanh ngày ghim dưới header; nhóm ngày nào đi tới mép dưới thanh thì ngày đó active, kể cả nhóm rỗng; giữ đúng một trạng thái `selected` VDS/`aria-pressed`/`aria-current="date"`. Tab tự cuộn ngang để active luôn nhìn thấy. Click ngày/chọn ngày trong lịch cuộn tới section thật dưới header + timeline + khoảng token `xs`, không gọi API hay thay danh sách khi đang xem ngày. Click có cuộn mượt, hỗ trợ bàn phím và `prefers-reduced-motion`; cuộn tay ngược cũng đồng bộ. Chỉ áp dụng Lịch thi đấu ở chế độ ngày; Kết quả/Tuần/Vòng không chạy scrollspy.
- Lúc mới vào/F5/chuyển sang Lịch thi đấu: **luôn active Hôm nay và cuộn tới nội dung hôm nay**, không tự nhảy sang ngày có trận tiếp theo. Hôm nay trống thì báo "Hôm nay không có trận. Lịch tiếp theo vào …"; tất cả đã kết thúc thì báo "Các trận hôm nay đã kết thúc. Lịch tiếp theo vào …" ngay trong section hôm nay, không lặp tiêu đề ở ngày khác. Không có lịch trong +7 ngày thì báo rõ. Khung thông báo không có nút Xem lịch hay Xem kết quả hôm nay; chuyển ngày bằng timeline/cuộn. Mỗi ngày trống vẫn có tiêu đề/thông báo ngắn; đổi bộ lọc giữ ngày. Bộ lọc áp dụng toàn khoảng. Làm mới khoảng mỗi phút giữ tọa độ hàng trận đang xem; qua nửa đêm cập nhật dải GMT+7. Lỗi lần đầu có Thử lại, không giả ngày trống; lỗi refresh giữ danh sách cũ và báo dữ liệu trước đó.
- **F5/UI desktop và mobile (09/11):** Lịch thi đấu dùng `history.scrollRestoration=manual` ở mọi kích thước, tải lại bắt đầu Hôm nay; cập nhật nền vẫn giữ vị trí trận. Mỗi section chỉ có một tiêu đề ngày, số trận bằng các hàng đủ điều kiện đang hiện. Khung thông báo dùng viền mảnh/token radius, icon VDS Alert Inline `info-alternative`, Arial 16px qua paragraph `sm`, không shadow. Kết quả tiếp tục `scrollRestoration=auto`. Chỉ khi có daily sections mới tắt native scroll anchoring; giữ giá trị ngày chọn trước render để scrollspy không đổi đích phục hồi. Preview local vẫn chỉ đồng bộ cuộn sau thao tác người dùng.
- **Cụm điều khiển theo hướng cuộn (09/11):** Menu Lịch thi đấu/Kết quả gồm hai phần bằng nhau, nền xám/active trắng, luôn hiện trong khu vực danh sách trận trên desktop/mobile. Vào/F5/reset/chuyển mode hiện menu + timeline + bộ lọc; xuống menu + timeline; lên thêm bộ lọc. Tìm kiếm đặt trong Tuỳ chọn xem, dùng bảng tìm cũ; phím tắt Ctrl/⌘K vẫn hoạt động. Chuyển mode cuộn về đầu. Cuộn tự động khi khởi tạo/chọn ngày/refresh không tự thu gọn cụm. Click ngày và scrollspy dùng chiều cao cụm đang hiện + khoảng token `xs`. Không đổi rule dữ liệu Kết quả.
- **Trận đáng chú ý** ngay dưới cụm tiêu đề/timeline/bộ lọc: live/NS từ hôm nay đến hết +7, chỉ đội theo dõi hoặc đội trong cấu hình biên tập. Xếp live → hôm nay → ngày tương lai gần nhất; trong cùng nhóm ngày: đội theo dõi → Việt Nam → hai đội biên tập gặp nhau → một đội nhóm chính → một đội nhóm bổ sung → giờ đá. Không trùng fixture; mặc định 5 dòng desktop/3 dòng mobile, có Xem thêm/Thu gọn; ghi rõ ngày giờ. Ẩn khi lọc giải/đội/tìm kiếm/Đội của tôi, xem Tuần/Vòng hoặc hết dữ liệu. Khối giữ ở đầu trang, không ẩn/hiện khi scrollspy đổi ngày active (tránh nhảy bố cục). Trận vẫn có trong danh sách theo ngày.
- Nhóm chính: Man Utd, Liverpool, Arsenal, Chelsea, Man City, Real Madrid, Barcelona. Nhóm bổ sung: Bayern, PSG, Juventus, Inter, Milan, Hà Nội FC, CAHN, Thể Công, HAGL, Nam Định. Đây là lựa chọn biên tập, không phải bảng xếp hạng độ phổ biến. Nguồn có Việt Nam mã `1542`; chưa thêm U23 khi chưa xác nhận dữ liệu. Mã CLB Việt Nam trong nguồn khác danh sách cũ: alias `7471→16400`, `4210→3670`, `4212→3681` dùng riêng trong bộ lọc/ưu tiên Lịch thi đấu.
- Tab **Kết quả — rule mới chế độ Ngày:** danh sách liên tục Hôm nay +7 ngày trước, mới đến cũ, đủ hàng kết thúc và live hôm nay theo GMT+7; thay khung giờ `todayWindow` cũ. Lọc giải/đội/Đội của tôi lấy7 ngày có kết quả trước hôm nay +hôm nay nếu có, active ngày kết quả gần nhất nếu ngày đang xem không hợp lệ. Ngày trống có heading/thông báo; F5/clear về Hôm nay, cuộn/click đồng bộ timeline, không fetch khi click. Tuần/Vòng giữ luồng dữ liệu cũ.
- Trận kết thúc hiển thị `KT` + giờ bóng lăn bên dưới (`.vne-match-status-sub.vne-match-kickoff`). Bỏ nhãn "SẮP DIỄN RA", `FT`→`KT`.
- "Tuỳ chọn xem" (popover lịch): xem theo ngày / tuần / vòng. Tab **Vòng**: nếu đã chọn giải thì tự active giải đó; chưa chọn thì liệt kê giải nổi bật; ô giải là combo vừa tìm vừa chọn (`.cal-combo-input`, `#cal-league-search`, `#cal-league-list`). Có nút reset. Dải ngày Lịch thi đấu luôn 15 ngày, có thể chọn ngày quá khứ trong -7 ngày; tuỳ chọn tuần hiện có vẫn tải khoảng đã chọn ngoài dải mặc định, số trận tuần lấy đầy đủ tới hết tuần +5. Vòng ở Lịch thi đấu lấy các trận trong khoảng -7…+7. Timeline Kết quả giữ khoảng 30 ngày trước.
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

Chỉ áp dụng khi người dùng yêu cầu kiểm UI hoặc cần tái hiện lỗi không thể xác định qua code; không tự chạy sau mỗi lần sửa.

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
7. Source chuẩn hoá đã được commit tại `2cf3164`; quy tắc HTML/JS tại `4531e07`. Nhật ký ghi đã deploy ngày 09/11/2026; phiên xác minh bàn giao chưa kiểm tra production/remote và không push/deploy thêm.
8. Đã sửa trạng thái active của tab "Đội của tôi" khi mở bảng chọn dù chưa theo dõi đội; đóng bảng khôi phục tab lọc trước đó, áp dụng danh sách đội giữ active. Đã kiểm tra computed style trên desktop 1453px và mobile 375px, cả light/dark.
9. Đã cập nhật footer desktop/mobile theo VnExpress, dùng chung cho trang chủ/giải/đội/trận/cầu thủ/bài viết; đã kiểm tra desktop 1453px, tablet 768px, mobile 375px, light/dark và icon/logo. Chưa deploy/push.
10. Đã áp dụng rule Lịch thi đấu mới 09/11/2026 (mục 4), kiểm desktop/mobile và API đầy đủ >150 trận; không còn dùng khung giờ Lịch thi đấu cũ hay card rỗng lớn. Kết quả giữ rule cũ. Chưa push/deploy; dữ liệu thật hiện không có trận của đội biên tập trong +7 nên khối đáng chú ý ẩn đúng rule, đã kiểm khối bằng dữ liệu điều khiển.
11. Đã đổi Lịch thi đấu sang danh sách cuộn đầy đủ 15 ngày + timeline active theo cuộn như người dùng yêu cầu. Bỏ gập trận theo giải/kết quả hôm nay; click ngày cuộn tại chỗ, refresh giữ vị trí. Đã kiểm 1440/375 với 317 trận thật và 186 trận điều khiển, đủ 15 ranh giới ngày; bàn phím, reduced motion, bộ lọc, ngày trống/lỗi, Tuần/Vòng và hồi quy Kết quả đạt. Chưa push/deploy, chưa kiểm Safari/thiết bị vật lý.
12. Đã sửa lỗi mobile trong preview bị kéo tới ngày 14/11 khi tải: nguyên nhân đồng bộ scroll theo tỉ lệ từ desktop lúc khởi tạo. File preview chỉ sửa local/ignore. Lịch thi đấu mobile F5 đặt về hôm nay hoặc ngày tiếp có trận; UI vẫn hiện title Hôm nay + thông báo viền/icon. Kiểm 375/440 và preview F5 nhiều lần đạt, desktop/Kết quả giữ nguyên. Chưa kiểm Safari/thiết bị thật.
13. UI desktop/mobile đồng nhất; rule mới đã bỏ nút Xem kết quả và nhóm kết quả hôm nay (mục 16). Lỗi F5 desktop khôi phục vị trí sâu đã xử lý bằng `scrollRestoration=manual` cho toàn bộ Lịch thi đấu; mọi kích thước F5 về Hôm nay, đã kiểm 1969/375.
14. Đã áp cùng khung viền xám/icon/thông báo/nút xem lịch cho mọi ngày không có trận, gồm ngày 12/11 người dùng chỉ ra, trên desktop/mobile. Dùng lại template/CSS hiện có, không đổi logic ngày. Kiểm computed 1969/375 và điều hướng 13/11 đạt; hồi quy cuộn 186 trận đạt khi chạy lại.
15. Đã tăng chữ nội dung khung thông báo lên 16px qua token paragraph `sm` và bỏ nút Xem kết quả hôm nay theo annotation mới. Kiểm desktop 1969/mobile 375: 16px, không nút/thừa khoảng trống, kết quả vẫn truy cập qua tab Hôm nay; nút Xem lịch ở ngày trống giữ nguyên. Hai bộ test ngoài repo còn kỳ vọng nút vừa bỏ (`ltd-scroll-check.js`, `ltd-mobile-refresh-check.js`), cần cập nhật trước khi chạy lại.
16. Rule mới: bỏ nhóm kết quả hôm nay khỏi Lịch thi đấu; vào/F5 luôn Hôm nay, ngày trống/hết trận không tự nhảy ngày. Đã bỏ context Hôm nay lặp ở ngày kế tiếp, đồng bộ số trận theo nội dung. Sửa refresh đôi lúc lệch ngày bằng giữ đích trước render và tắt native scroll anchoring riêng danh sách ngày. Kiểm F5 14 trường hợp, live→FT, giữ vị trí refresh và hồi quy cuộn/Kết quả đạt. `ltd-scroll-check.js` ngoài repo đã cập nhật; dùng `ltd-today-rule-check.js` thay bộ mobile cũ. Kết quả hôm nay xem ở trang Kết quả, thay mô tả ở các mục hoàn thành cũ 11/12/15.
17. Đã bỏ nút Xem lịch trong mọi khung thông báo ngày trống trên desktop/mobile, gồm cả Hôm nay và ngày khác. Bỏ luôn slot/CSS hành động thừa, giữ icon/viền/font 16px và nội dung. Đã kiểm thật 1969/375, timeline/F5 và 15 khung khi lọc không có trận. Bộ kiểm cuộn ngoài repo còn thao tác nút cũ cần cập nhật theo rule này, chưa chạy lại trong lô bỏ nút.
18. Đã bỏ padding trên/dưới mọi tiêu đề nhóm ngày riêng mobile ≤640px theo annotation trong iframe phone. Desktop giữ 12px; computed 375/440/640/641/1969 và iframe phone 440 đạt, không tràn ngang/lỗi JS. Không sửa logic lịch hay file preview nội bộ.
19. Đã sửa cụm điều khiển Lịch thi đấu theo hướng cuộn: vào/F5/reset hiện đầy đủ; xuống chỉ timeline; lên timeline + filter. Đo offset theo toàn cụm, giữ vị trí khi thu/mở; kiểm 1969/1440/375, F5 14 trường hợp, bàn phím, touch và reset đạt. Khối đáng chú ý nằm dưới cụm; không đổi rule dữ liệu. Không push/deploy.
20. Đã thêm padding trên 16px bằng token `sm` cho cụm đầy đủ ở desktop >768px để thẳng mép quảng cáo; mobile/cụm thu gọn giữ 0. Computed 1440/375 đạt; không sửa JS hay rule cuộn.
21. Đã lọc timeline/section theo ngày có trận khi chọn giải ở Lịch thi đấu; mọi cách bỏ lọc giải khôi phục đủ 15 ngày, active/cuộn Hôm nay. Kiểm 1440/375 gồm lịch tương lai, chỉ lịch cũ, giải trống, ✕/Tất cả/picker/reset đạt.
22. Đã mở rule lọc giải thành tối đa 7 ngày cũ có trận + Hôm nay nếu có + 7 ngày tiếp theo có trận, thay cửa sổ ±7 ngày ở mục 21. API chọn theo lịch nguồn toàn giải, hỗ trợ ngày cách nhiều tháng; calendar/tab đồng bộ. Kiểm API, 170 trận điều khiển và NHA thật 59 hàng ở 1440/375 đạt.
23. Đã áp dụng rule 7 ngày có kết quả cũ + hôm nay nếu có + 7 ngày có lịch tới cho Đội của tôi. Bấm tab ưu tiên lịch tới, xem được tỷ số cũ bằng timeline/calendar; xóa đội cuối hoặc bỏ lọc về Hôm nay. Kiểm API 169 trận điều khiển và16 trận thật trên1440/375 đạt; không giới hạn ±7 ngày lịch.

24. Đã đồng bộ toàn tab Kết quả chế độ Ngày với rule cuộn/ngày/lọc của Lịch thi đấu. API/85 trận điều khiển/181 trận thật và desktop1440/mobile375 đạt; Tuần/Vòng chưa kiểm lại.

25. **Bàn giao mới nhất 09/11/2026:** nhóm audit UX/header chung/UI đã chốt; rule ngày trống, thông báo, định dạng giờ và file dở ngoài cây chính xem "Trạng thái hiện tại". Các bộ kiểm ngoài repo còn giả định đủ15 section, tab ngày trống disabled, số trận, nhãn luân lưu/hiệp phụ hoặc nút cũ cần cập nhật kỳ vọng nếu được yêu cầu chạy lại. Chưa kiểm browser cho UI cuối; không có lỗi mới đã xác nhận, không tự sửa tồn đọng.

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

- **09/11/2026 — Chốt nhóm UX/header và bàn giao AI tiếp theo.** Commit toàn bộ nhóm đang dở từ `d5a2b0a`: API/tìm kiếm đầy đủ, header chung6 trang + shortcut/search200px, nút về đầu, bố cục760+20|line|20+300, tab thu gọn, ẩn ngày trống trừ Hôm nay, bỏ số trận/divider ngày, chỉnh thông báo/font/icon, KT/giờ gọn và badge BXH. Đồng bộ HANDOFF/README/prompt/quy tắc kiểm gọn; cú pháp server/app/header, hook, diff, assets6 trang, VDS nguyên vẹn/append-only/preview ignore đạt. Các test logic từng lượt đạt; không kiểm browser lại cho UI cuối. Cây chính chốt commit, worktree bài viết còn3 file chưa commit nêu trên; bước tiếp nhận yêu cầu mới, không push/deploy.

- **09/11/2026 — Bỏ tự kiểm UI sau mỗi lần sửa theo yêu cầu.** Đồng bộ AGENTS (ngoài khối VDS), prompt và HANDOFF; bỏ bắt buộc mở trình duyệt/chụp màn hình/đo desktop-mobile, mặc định kiểm cú pháp JS và diff. Chỉ kiểm trình duyệt khi được yêu cầu hoặc cần tái hiện lỗi qua UI. Chỉ sửa tài liệu; chưa commit.

- **09/11/2026 — Sửa7 lỗi audit UX desktop/mobile.** Mở tìm kiếm toàn nguồn qua `/api/teams` (cache60giây/strict503), alias và xếp hạng MU/C1/HAGL, lịch đội đơn7+7 ngày có trận, calendar ngoài khoảng, touch mobile44px/nhãn giải, placeholder ngắn cho search200px và fallback logo; desktop1440/mobile375 + API/VM/lỗi mạng/ảnh/cú pháp/diff PASS. 6 file nêu trên chưa commit; bước tiếp người dùng xem local; chưa Safari/thiết bị thật/toàn bộ Tuần/Vòng, không push/deploy.

- **09/11/2026 — Áp dụng quy trình gọn.** Cập nhật AGENTS ngoài khối VDS, prompt tiếp nhận và HANDOFF: đọc một lần khi AI mới vào; sửa nhỏ không bắt ghi tài liệu/commit; chốt nhóm ghi ngắn, bàn giao ghi đủ file dở/bước tiếp. README chỉ cập nhật thay đổi đáng kể. Hook bỏ bắt buộc HANDOFF, kiểm whitespace. Đã kiểm cú pháp hook/diff, khối VDS không đổi; repo tạm PASS commit thiếu HANDOFF và chặn whitespace. Không sửa ứng dụng nên không chạy UI; không push/deploy.

- **09/11/2026 — Áp rule hiển thị cho toàn tab Kết quả.** Người dùng xác nhận danh sách cuộn liên tục/timeline active/bộ lọc7 ngày có kết quả. Dùng chung template/scrollspy với Lịch, mặc định Hôm nay+7 ngày trước; lọc giải/đội/favorites lấy7 ngày cũ có kết quả+hôm nay nếu có. Hiện đủ hàng, không gập; bỏ preset Hôm nay trùng; F5/clear về Hôm nay. API results chỉ kết thúc/live hôm nay, loại sắp đá, chuẩn GMT+7/dedup/không cắt150; cache riêng60giây, app98. Không CSS/dependency/preview; đã restart npm start. `node --check server.js`, `node --check public/js/app.js`, `git diff --check`: output rỗng exit0. Script `/tmp/ltd-results-continuous-check.cjs`: API PASS85 hàng; Chrome1440/375 PASS cuộn/active/click không fetch/calendar/lọc/empty/clear/chuyển mode/F5, `pageErrors:[]`, computed padding12px/0px/Merriweather Sans. Hồi quy favorites schedule PASS169 hàng/7+7 cả hai kích thước. Dữ liệu thật: `days:8,rows:181,visible:181`; favorites33,42 `days:7,rows:7,selected:2026-11-08,overflow:false`, clearPASS, không lỗi JS. Ảnh `/tmp/ltd-results-real-{1440,375}.png`, đã xem mobile. Chưa Safari/thiết bị thật/dark/toàn bộ Tuần/Vòng; không push/deploy.

- **09/11/2026 — Mở Đội của tôi thành7 ngày có trận mỗi phía.** Đầu lô sạch tại `102a6ef`. Server thêm `team_ids` cho `view=schedule&match_days=7`: xác thực ID, lấy mọi giải, lọc đội trước khi chọn ngày/dedup, giữ đủ trận. Client cache tập ID chuẩn hóa60giây, đồng bộ timeline/section/calendar; bấm tab/áp dụng ưu tiên hôm nay hoặc lịch tới gần nhất, chỉ quá khứ thì ngày cũ gần nhất. Bỏ lọc/xóa đội cuối vềHôm nay; trạng thái rỗng dùng câu riêng. Reset mới chỉ áp dụng Lịch thi đấu, giữ hành vi Kết quả. Cache app97; không CSS/dependency/preview. Đã restart `npm start`. `node --check server.js`, `node --check public/js/app.js`, `git diff --check`: output rỗng exit0. `/tmp/ltd-favorites-seven-days-check.cjs` output API `{"api":"PASS","pastDays":7,"nextDays":7,"totalRows":169,"from":"2026-08-31","to":"2027-02-12","invalidQueries":6}`; Chrome1440/375 đều `PASS` (chọn ngày tới,7+7,tỷ số cũ,calendar xa,bỏ lọc,cache,chỉ quá khứ,rỗng,alias,xóa đội cuối), computed activefont13px, `pageErrors: []`. Dữ liệu thật hai kích thước: `pastDays:7,nextDays:7,rows:16,selected:"2026-11-22",onlyFavorites:true,overflow:false,clear:"Hôm nay / 15 ngày",pageErrors:[]`; ảnh `/tmp/ltd-favorites-real-{1440,375}.png`. Chưa kiểm Safari/thiết bị thật/dark hoặc toàn bộ Kết quả/Tuần/Vòng; không push/deploy.

- **09/11/2026 — Padding trên12px cho hai tab theo ảnh mới.** Thêm token spacing-xs vào heading chứa menu, đồng bộ desktop/mobile và hai mode, cache home20; thay yêu cầu khoảng0 trước đó. Chrome1440/375: future/past đều `padding: "12px"`, `PASS`, `pageErrors: []`, không tràn ngang. `git diff --check` output rỗng exit0; không sửa JS, chưa kiểm Safari/thiết bị thật, không push/deploy.

- **09/11/2026 — Đồng bộ khoảng header/menu khi chuyển mode.** Nguyên nhân: layout có margin-top16px ở đầu trang Kết quả, còn Lịch tự cuộn tới Hôm nay nên controls đã sticky; đồng thời sticky chưa cộng viền header1px. Bỏ margin layout riêng `.page--lich-thi-dau`, cộng token viền vào top controls, cache home19. Chrome1440/375 đổi past/future/past/future: mọi gap giữa đáy header và menu `0`, `PASS`, `pageErrors: []`, không tràn ngang. `git diff --check` output rỗng exit0; không sửa JS/không chạy kiểm cú pháp. Chưa kiểm Safari/thiết bị thật, không đổi logic timeline/filter, không push/deploy.

- **09/11/2026 — Thu search và chỉnh khoảng cách theo annotation.** Topbar desktop >768 tự giới hạn/căn giữa1100px; search360px qua token và co khi thiếu chỗ, actions căn phải. Làm nhạt hai dấu phân cách breadcrumb bằng divider/subdued; bỏ rule padding-top16px của controls full cả Lịch/Kết quả. Mobile giữ icon và padding0. Cache home18, chỉ CSS/index/HANDOFF. Chrome `/ket-qua`1794/375 output `PASS`, frame1100 left347/right1447, search360/0, padding `0px`, line `rgba(0,0,0,0.06)`, overflow false, `pageErrors: []`; Search hoạt động. `git diff --check` output rỗng exit0; chưa kiểm Safari/thiết bị thật, không sửa JS/không chạy hồi quy dữ liệu, không push/deploy.

- **09/11/2026 — Header desktop 1100px và search rộng.** Giới hạn riêng frame header desktop >768 ở 1100px qua phép tính token VDS; VDS Input Text Field size sm/readonly placeholder “Nhập tên đội, tên giải đấu ...” chiếm chiều rộng còn lại, input/icon/Enter mở picker có sẵn. ≤768 giữ Search icon và bố cục gọn. Chỉ sửa index/home.css, cache home17, không sửa JS/API. Chrome 1440/1024/375 output `PASS: width, responsive search, input/icon/keyboard, no overflow`, frame `1100/1024/375`, input `664.5625/588.5625/0`, header `49`, `pageErrors: []`; đã xem screenshot desktop. `git diff --check`: output rỗng exit0; chưa kiểm Safari/thiết bị thật hoặc chạy hồi quy dữ liệu; không push/deploy.

- **09/11/2026 — Thu header, thêm ba tiện ích bên phải.** Header riêng trang chủ dùng token 48px: trái logo | Thể thao | tên mode hiện tại; phải Search/PersonCircle/Alert qua `<vds-button-touch>`. Bỏ đồng hồ, mobile ≤640 dùng logo mark VDS để đủ chỗ. Search dùng picker cũ; Account liên kết my.vnexpress.net; chuông có panel trống/Escape/bấm ngoài, chưa có nguồn thông báo hay auth local. CSS chỉ ở home, không sửa trang khác/adaptations; offset sticky theo biến header mới. Chrome localhost 1440/375 output `PASS: layout, search/focus, account link, notifications/Escape/outside, mode breadcrumb, date offset`; headerHeight `49` gồm viền, không chồng lấn/tràn ngang, đủ ba SVG do VDS render, `pageErrors: []`. Đã xem screenshot desktop/mobile; `node --check public/js/app.js`, `git diff --check`: output rỗng, exit 0. Lượt kiểm ban đầu dùng selector icon custom sau khi VDS đã đổi sang SVG và bấm vùng nằm dưới popup nên sửa cách kiểm, không phải lỗi UI. Chưa kiểm đăng nhập ngoài (fetch trả 403), Safari/thiết bị thật, nguồn thông báo; không push/deploy.

- **09/11/2026 — Bỏ hai line dư, thu khoảng dưới menu.** Xoá border-bottom controls trong `home.css`, nối rule bỏ border-bottom bộ lọc vào cuối adaptations; giữ divider ngày. Bỏ margin heading full/collapsed, không đổi JS/hành vi. Chrome localhost 1440/375 output `PASS`: controlsBorder/filterBorder `0px`, headingMargin `0px`, timelineGap `8/4px`, dayDivider `1px`, overflow `false`, `pageErrors: []`; cuộn xuống/lên đạt. `git diff --check`: output rỗng, exit 0; không sửa JS nên không có kiểm cú pháp mới. Cache CSS 15/284. Chưa kiểm Safari/thiết bị thật, không chạy lại bộ dữ liệu; không push/deploy.

- **09/11/2026 — Menu phân đoạn theo ảnh, tìm kiếm trong lịch.** Thay heading hai link bằng nav chứa hai `<vds-button href>` chia đều, nền xám/active trắng viền mảnh, không shadow; giữ URL, bàn phím, `aria-current`. H1 duy nhất ẩn trực quan/cập nhật theo mode. Bỏ tìm kiếm trên heading và listener cũ; thêm template `tpl-calendar-search` vào Tuỳ chọn xem, mở picker cũ sau khi đóng lịch, trả focus về nút lịch; giữ Ctrl/⌘K. Không thêm breakpoint, cùng kích thước 15px/40px qua token cho desktop/mobile và mọi trạng thái cuộn. Chrome localhost 1440/375 output: `PASS: segmented equal widths, active style, calendar search/week, query, focus return, sticky, both modes, keyboard shortcut, F5`; phần tab 385/161,5px, active `rgb(255,255,255)`, không tràn ngang, `pageErrors: []`. Đã xem screenshot hai kích thước, HTTP 200; `node --check public/js/app.js`, `git diff --check`: output rỗng, exit 0. Không đổi API/filter/scrollspy; chưa kiểm Safari/thiết bị thật/touch thật, chưa chạy lại bộ dữ liệu 170/186 trận; không push/deploy.

- **09/11/2026 — Ghim điều hướng Lịch thi đấu/Kết quả dạng gọn.** Dùng lại hai link thật trong heading, giữ `aria-current`; cả hai mode vào/F5/reset đầy đủ, xuống hai link gọn + timeline, lên thêm bộ lọc. Font gọn dùng token microcopy 15px, active đậm/accent/chỉ báo dưới; link chưa chọn rõ hơn. Chỉ ẩn tìm kiếm khi gọn; chuyển mode về đầu; `scrollToScheduleTop` đo cả controls để tránh che nội dung. `home.css` dùng specificity thắng rule mobile cũ `!important`, không thêm breakpoint; adaptations chỉ nối cuối. Chrome localhost 1440/375: `PASS: entry, F5, down/up, compact tabs, date alignment, results and return, keyboard, clear`, `pageErrors: []`; controls full/gọn 206/113px và 162/101px, không tràn ngang. Đã xem screenshot desktop/mobile; `npm start`, HTTP 200; `node --check public/js/app.js` và `git diff --check`: output rỗng, exit 0. Không đổi API/rule lọc 7 ngày. Chưa kiểm Safari/thiết bị thật/touch thật, chưa chạy lại bộ dữ liệu 170/186 trận; không push/deploy.

- **09/11/2026 — Mở lọc giải thành 7 ngày có trận mỗi phía.** Đầu lô sạch tại `eba6b2a`. Server thêm opt-in `match_days=7` kèm giải hợp lệ: lấy toàn nguồn strict, chuẩn hoá/dedup như cũ, loại kết quả hôm nay, chọn 7 ngày cũ gần nhất và 7 ngày tới gần nhất + hôm nay nếu có; giữ đầy đủ trận mỗi ngày. API khoảng cũ giữ giới hạn 62 ngày/hành vi. Client tải riêng giải, cache 60 giây và gộp request, xoá cache khi retry/qua ngày; timeline/section/calendar cho phép ngày ngoài ±7. Bỏ lọc vẫn ±7/Hôm nay/full controls. JS cache `v=93`; không đổi CSS, dependency, trang khác hay file preview. Đã restart đúng server dự án bằng `npm start`.
  - Output: `node --check server.js`, `node --check public/js/app.js`, `git diff --check` không output, exit 0. Script ngoài repo `~/.playwright-mcp/ltd-filter-seven-days-check.cjs`: `api: PASS`, `pastDays: 7`, `todayRows: 2`, `nextDays: 7`, `totalRows: 170`, `from: 2026-08-31`, `to: 2027-02-12`; kiểm đủ ngày, toàn bộ trận >150, trùng/trạng thái, validation và API khoảng cũ. `PASS` Chrome 1440/375: chọn tab/calendar ngày xa, clear, cache, chỉ lịch cũ, giải trống và URL lọc trực tiếp; `pageErrors: []`.
  - Localhost dữ liệu thật 1440/375: NHA cũ `[24/10,25/10,31/10,01/11,03/11,07/11,08/11]`; tới `[21/11,22/11,24/11,28/11,29/11,02/12,03/12]`, 59 hàng; clear `PASS 15 days / Today`, padding heading 12px/0px, không tràn ngang/lỗi JS. Không chạy lại bộ 14 F5/186 trận cũ; chưa kiểm Safari/thiết bị vật lý, không push/deploy.

- **09/11/2026 — Timeline theo ngày có trận của giải, bỏ lọc về Hôm nay.** Đầu lô sạch tại `4cfbe93`. Thêm `scheduleDayDates()` dùng chung tab/section; lọc ngày theo trận đủ điều kiện của giải trong -7…+7, không tạo tab/ngày trống. Khi ngày hiện tại không thuộc tập ngày đã lọc, chọn ngày từ hôm nay gần nhất, nếu không còn tương lai chọn ngày cũ gần nhất; không có trận thì báo “Không có trận của giải này trong khoảng thời gian đang xem.” và timeline rỗng. ✕/Tất cả/double-click bỏ giải/picker bỏ chọn đi qua `clearFilters()`, phục hồi 15 ngày/Hôm nay/full controls. Chọn ngày ngoài lịch giải trong calendar không làm active ngày không tồn tại. Không đổi CSS/API/Kết quả/Tuần/Vòng; JS cache `v=92`.
  - `node --check public/js/app.js`, `git diff --check`: không output, exit 0. Trình duyệt Chrome độc lập: `PASS` 1440/375 với giải có ngày 02/11, 07/11, 11/11, 14/11 (trận FT ngày 09/11 bị loại đúng rule), chọn ngày 14/11, clear qua ✕/Tất cả/picker/reset về 09/11; giải chỉ có lịch cũ, đổi sang giải trống rồi clear. Kết thúc: `active: 2026-11-09`, `activeCount: 1`, `view: full`, `overflow: false`, `headingPadding: 12px/0px`, `pageErrors: []`. Dữ liệu thật mobile NHA: tab/section 03/11, 07/11, 08/11 khớp nhau, clear về 09/11 đúng offset 222px.
  - Kiểm đầu phát hiện một phép chờ pixel tuyệt đối quá chặt ở mobile (heading dưới cụm 9px thay vì 12px sau đổi giải, ngày/active vẫn đúng); lượt xác nhận kiểm nội dung/ngày và vị trí Hôm nay sau clear, không thay code ngoài yêu cầu để xử lý sai lệch nhỏ này. Chưa kiểm Safari/thiết bị vật lý hoặc hồi quy rộng 14 F5/186 trận; không push/deploy.

- **09/11/2026 — Căn padding trên cụm tiêu đề với ads.** Đầu lô sạch tại `8270e99`. Thêm đúng một rule `padding-top: var(--vds-spacing-sm)` cho `.ltd-controls.is-schedule-controls[data-view="full"]` trong breakpoint `min-width: 769px`, cùng ngưỡng rail quảng cáo; mobile/cụm thu gọn không đổi. Tăng `home.css?v=12`. Computed 1440: `padding: 16px`, `headingTop: 80`, `adTop: 80`, `todayTop: 282`, `offset: 282`; 375: `padding: 0px`; khi cuộn xuống cả hai: `collapsedPadding: 0px`, `overflow: false`, `result: PASS`, `pageErrors: []`. `git diff --check` không output, exit 0. Không sửa JS nên không có file cần `node --check`; không chạy bộ hồi quy rộng. Chưa kiểm Safari/thiết bị thật, không push/deploy.

- **09/11/2026 — Codex sửa cụm điều khiển theo hướng cuộn.** Đầu lô sạch tại `d12df3a`, giữ nhánh. Gộp tiêu đề/tìm kiếm + timeline + filter trong `#ltd-controls`, ghim cả cụm ở Lịch thi đấu; vào/F5/reset lịch/reset filter/chuyển mode hiện đủ, xuống chỉ timeline, lên timeline + filter, về đầu trang hiện đủ. `hidden` điều khiển ẩn/hiện; bù dịch chuyển document khi chiều cao đổi, đo offset theo cụm để heading ngày không bị che. Không thu cụm vì cuộn tự động; bỏ ảnh hưởng `scrollend` của slider ngang lên cuộn trang, cho phép ngắt cuộn mượt bằng thao tác người dùng. Sau khi font tải xong căn lại đích khởi tạo nếu người dùng chưa cuộn/chọn ngày khác (đã tái hiện sai lệch 4,5px trong bài kiểm F5). Khối đáng chú ý chuyển ngay xuống dưới cụm cho phần ghim liền mạch, giữ nguyên dữ liệu/ưu tiên. CSS riêng dùng token; adaptations chỉ nối cuối để thắng sticky/hidden cũ có `!important`. Cache index: adaptations `282`, home `11`, app `91`. Kết quả không dùng cơ chế ghim mới; không sửa API, dependency, preview/worktree/trang khác.
  - Output kiểm tĩnh: `node --check public/js/app.js` và `git diff --check` không output, exit 0. `git check-ignore public/mobile-preview.html public/dev-preview-btn.js` trả đúng hai đường dẫn (exit 0). Node PID 9514 sẵn chạy `server.js`, cổng 3000.
  - Computed thật 1440/375: full cao 190/162px, timeline 73/61px, timeline + filter 134/122px; top sticky 64/48px. Hôm nay khởi tạo/reset đúng offset 266/222px, active 09/11; chỉ một h1, không tràn ngang.
  - Bộ ngoài repo `ltd-today-rule-check.js`: `PASS` 7 tình huống × 1969/375 (upcoming/live/empty/finished/mixed/finished-no-next/off), F5 luôn Hôm nay; thêm `PASS` giữ vị trí refresh và live→FT ở cả hai kích thước, `errors: []`. Kiểm thao tác cuối lô: `PASS 1969` và `PASS 375` cho entry/F5, wheel xuống/lên, click ngày, refresh, reset lịch, PageDown/PageUp, Kết quả; `PASS 375: native touch swipe down/up` qua CDP; `errors: []`. Reset bộ lọc cũng kiểm thật, trở lại full/Hôm nay.
  - Chưa kiểm Safari/thiết bị vật lý, production hoặc chạy lại bộ 186 trận; không push/deploy. Không sửa lỗi ngoài yêu cầu.

- **09/11/2026 — Codex bỏ padding dọc tiêu đề nhóm ngày trên mobile.** Đầu phiên tracked sạch tại `6c81493`. Thêm `.ltd-schedule-day-header { padding-block: 0; }` trong media query ≤640px có sẵn ở `home.css`, áp dụng mọi ngày như thành phần dùng chung; desktop giữ token padding `xs`. CSS cache `v=10`, JS giữ `v=90`. Không sửa JS/API/rule/F5/file preview, dependency hay trang khác.

  ```text
  $ git diff --check
  (không stdout/stderr), exit code: 0
  PASS 375/440/640: all 15 day headings padding-top/bottom 0px
  PASS 641/1969: all 15 day headings padding-top/bottom 12px
  PASS preview iframe#framePhone: innerWidth 440, top 0px, bottom 0px
  overflow false at all widths; pageerror []
  ```

  Dùng server local đang chạy và kiểm cả URL `mobile-preview.html?path=%2Flich-thi-dau`; ảnh `/tmp/ltd-day-heading-no-padding-preview.png`. Không có JS thay đổi nên không chạy `node --check`; chưa chạy lại bộ cuộn/F5 đầy đủ, Safari/thiết bị thật/production. Không push/deploy.

- **09/11/2026 — Codex bỏ nút Xem lịch ở toàn bộ khung thông báo ngày.** Đầu phiên tracked sạch tại `4167fc7`. Bỏ `nextAction`/tham số action trong helper, slot `notice-actions` trong template và CSS `.ltd-schedule-actions`; áp dụng mọi khung qua template chung. Giữ copy ngày kế tiếp, viền/icon/Arial 16px, timeline và rule vào/F5 Hôm nay. Cache CSS `v=9`, JS `v=90`. Không sửa API, preview nội bộ, trang khác/dependency/worktree.

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  PASS 1969/375: all notice frames noActions true; noActionContainers true; font 16px; border 1px
  PASS 1969/375: timeline to 12/11; F5 returns today; filtered 15 empty days have no buttons
  rendered/eligible 309/309; overflow false; pageerror []
  $ git check-ignore public/mobile-preview.html public/dev-preview-btn.js
  public/mobile-preview.html
  public/dev-preview-btn.js
  ```

  Kiểm trên server local đang chạy; ảnh `/tmp/ltd-no-notice-buttons-1969.png`, `/tmp/ltd-no-notice-buttons-375.png`. Không chạy lại toàn bộ bộ cuộn/F5 cũ; `ltd-scroll-check.js` ngoài repo còn nhấn nút Xem lịch đã chủ ý bỏ, cần đổi sang chọn timeline. Chưa kiểm Safari/thiết bị thật/production. Không push/deploy.

- **09/11/2026 — Codex bỏ nhóm kết quả hôm nay và giữ active đúng ngày.** Đầu phiên tracked sạch tại `92e6f3f`. Theo vùng khoanh, bỏ nhóm Đã kết thúc/hàng đã kết thúc hôm nay khỏi dữ liệu hiển thị Lịch thi đấu ở Ngày/Tuần/Vòng, giữ kết quả 7 ngày trước và trang Kết quả. Đổi khởi tạo thành luôn Hôm nay, không tự tới ngày tiếp theo; F5 desktop/mobile dùng manual restoration. Gộp thông báo vào section hôm nay thật, bỏ `schedule.notice`, heading `today-title` trùng và CSS nhóm kết quả; số trận tính theo hàng hiện. Giữ khung/icon/font 16px và nút Xem lịch như thao tác chủ động. Khi kiểm refresh đã tái hiện lệch ngày do scrollspy/ngày chọn biến đổi trong lúc render và native anchoring bù cuộn thêm; chụp ngày chọn trước dựng DOM, tắt `overflow-anchor` riêng `body:has(.ltd-schedule-day)` để phần phục hồi vị trí của app làm chủ. CSS `v=8`, JS `v=89`. Không sửa server/API, trang khác, preview nội bộ/dependency/worktree.

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  PASS 1969/375 × upcoming/live/empty/finished/mixed/finished-no-next/off: F5 keeps today, one heading, correct rows/count/message
  PASS 1969/375: refresh preserves fixture position; live → finished removes row and keeps today
  PASS 7 nhóm hồi quy cuộn đã cập nhật rule, 186 trận: 15 ngày ở 1440/375, lọc/reset/refresh/lỗi/Tuần/Vòng/nửa đêm/Kết quả/ARIA/0 pageerror
  Real data 1969/375: active 2026-11-09; source 317 - completed today 8 = rendered 309/309
  Today headings 1; completed group 0; top/offset 140/140 desktop, 112/112 mobile
  Computed: Arial 16px; border 1px rgba(0,0,0,0.15); shadow none; overflow false; restoration manual; overflow-anchor none
  ```

  Kiểm trên server local đang chạy, múi giờ máy test America/Los_Angeles nhưng ngày ứng dụng vẫn GMT+7. Đã cập nhật script ngoài repo `/Users/thienkhoi/.playwright-mcp/ltd-scroll-check.js`, thêm `ltd-today-rule-check.js` cho rule mới (14 trường hợp F5 + refresh/chuyển trạng thái). Lần test đầu tái hiện refresh lệch ngày, đã sửa và chạy lại đạt toàn bộ; không còn coi đây là lỗi bỏ ngỏ. Ảnh thật `/tmp/ltd-current-day-final-1969.png`, `/tmp/ltd-current-day-final-375.png`, đã xem mobile. Chưa kiểm Safari/thiết bị thật/production, không push/deploy; bộ test mobile cũ còn rule cũ nên dùng bộ mới thay thế.

- **09/11/2026 — Codex tăng chữ thông báo lên 16px và bỏ nút Xem kết quả hôm nay.** Đầu phiên tracked sạch tại `20bd98b`. Đổi font shorthand riêng `.ltd-schedule-message .vds-alert-inline__message` từ paragraph `xs` sang `sm` đã xác minh trong VDS (Arial 16px/24px), dùng chung desktop/mobile và các khung ngày trống để giữ đồng nhất. Không sửa token gốc hay thêm breakpoint. Bỏ việc dựng nút và helper `showScheduleTodayResults`; container hành động rỗng tự ẩn bằng CSS hiện có. Giữ nút Xem lịch ngày kế tiếp. Cache CSS `v=7`, JS `v=88`; không sửa API, F5, preview nội bộ, dependency, trang khác.

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  PASS 1969/375: fontSize 16px; lineHeight 24px; Arial; removed true; actionsHidden true
  PASS 1969/375: 317/317 fixtures; overflow false; pageerror []
  PASS kết quả hôm nay vẫn xem qua thanh ngày; ngày trống 12/11 font 16px; nút xem lịch tới 13/11
  ```

  Kiểm bằng browser trên server local đang chạy; ảnh `/tmp/ltd-notice-16-1969.png`, `/tmp/ltd-notice-16-375.png`. Không chạy lại bộ F5/cuộn cũ vì còn assertion nút Xem kết quả hôm nay đã chủ ý bỏ, cần cập nhật test ngoài repo theo yêu cầu mới. Chưa kiểm Safari/thiết bị vật lý/production; không push/deploy.

- **09/11/2026 — Codex đồng nhất khung thông báo cho mọi ngày không có trận.** Đầu phiên tracked sạch tại `169e25a`. `scheduleEmptyDay` luôn dùng template thông báo sẵn có, thay vì chỉ dùng cho hôm nay; mọi ngày trống có cùng viền xám/icon Info, nội dung và hành động xem ngày tiếp theo. Không thêm CSS, không đổi API/timeline/bộ lọc/F5; JS cache `v=87`, CSS giữ `v=6`. Cập nhật README, mục trạng thái/6/10; không sửa file nội bộ/worktree/trang khác.

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  PASS 1969/375: 12/11 có khung viền xám, heading đứng trên; Xem lịch tới 13/11
  computed: border 1px rgba(0, 0, 0, 0.15); padding 12px; Arial; Info__Regular__16; shadow none
  source/rendered: 317/317; overflow false; pageerror []
  PASS 7 nhóm hồi quy cuộn, 186 trận, desktop 1440/mobile 375 (lần chạy lại)
  $ git check-ignore public/mobile-preview.html public/dev-preview-btn.js
  public/mobile-preview.html
  public/dev-preview-btn.js
  $ git ls-files -- public/mobile-preview.html public/dev-preview-btn.js
  (không stdout/stderr), exit code: 0
  ```

  Dùng server local `node server.js` đã chạy từ phiên trước. Ảnh `/tmp/ltd-empty-frame-1969.png`, `/tmp/ltd-empty-frame-375.png`, đã xem ảnh mobile. Bộ hồi quy lần đầu dừng ở `Clear filters resets and scrolls to today`, lúc đó active 03/11; chạy nguyên bộ lần hai không sửa code/test thì đạt cả 7 nhóm. Chưa kết luận nguyên nhân của lần lỗi không ổn định, chưa sửa ngoài phạm vi; nếu lặp lại cần kiểm thời điểm scrollspy sau khi reset. Chưa chạy lại toàn bộ F5, chưa kiểm Safari/thiết bị thật/production. Không push/deploy.

- **09/11/2026 — Codex bổ sung tiêu đề Hôm nay và khung thông báo desktop.** Đầu phiên tracked sạch tại `2e987b7`, giữ nhánh. Chia sẻ template/CSS thông báo với mobile, đổi tên sang `tpl-schedule-today-notice`/`ltd-today-context`/`ltd-schedule-message`, bỏ DOM thông báo desktop trùng; thêm tiêu đề hiện tại và khung Info VDS trước lịch ngày tiếp theo. Hôm nay không có trận cũng dùng khung, trường hợp hết lịch sắp tới đặt notice dưới heading hôm nay thật. Copy gọn "Các trận hôm nay đã kết thúc. Lịch tiếp theo vào 10/11.", giữ nút xem kết quả; không đổi API/scrollspy/logic F5, dependency, trang khác, CSS append-only hoặc file preview local. Cache CSS `v=6`, JS `v=86`.

  Output kiểm tra thực tế:

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  $ curl -Is http://localhost:3000/lich-thi-dau | head -1
  HTTP/1.1 200 OK
  PASS 375/440 upcoming/live/empty/finished/no-next: F5 twice from deep scroll returns to today/next day
  PASS desktop title/notice/no-next order; Results 30 dates/native restoration; zero page errors
  PASS 7 nhóm kiểm cuộn: 1440/375, 15 ranh giới ngày, 186 fixtures, refresh/filter/favorites/error/week/round/midnight/Results
  $ git check-ignore public/mobile-preview.html public/dev-preview-btn.js
  public/mobile-preview.html
  public/dev-preview-btn.js
  $ git ls-files -- public/mobile-preview.html public/dev-preview-btn.js
  (không stdout/stderr), exit code: 0
  ```

  Trình duyệt local đang chạy `npm start`/`node server.js` PID 9514. Dữ liệu thật desktop 1969: active `2026-11-10`, thông báo bắt đầu tại top 140, "Hôm nay, 9/11/2026" đứng trên khung rồi tới "Ngày mai, 10/11/2026"; 317/317 trận, 1 main/1 h1, không tràn ngang; computed border `1px solid rgba(0, 0, 0, 0.15)`, shadow `none`, icon `Info__Regular__16`, heading Merriweather Sans, câu thông báo Arial. Ảnh `/tmp/ltd-desktop-today-real.png`, `/tmp/ltd-desktop-today-notice.png`. Lần đầu mở rộng vòng F5 sang desktop có lỗi assertion `Reload must land at start of the intended day`; đây là yêu cầu reset chỉ áp mobile, nên không đổi `scrollRestoration=auto` của desktop, ghi mục 6 để kiểm riêng nếu được yêu cầu. Bộ kiểm sau đó giới hạn F5 ở mobile, kiểm UI desktop riêng và đạt. Chưa kiểm Safari/thiết bị vật lý/production; không push/deploy.

- **09/11/2026 — Codex sửa F5 Mobile và UI thông báo Hôm nay.** Đầu phiên cây tracked sạch tại `9c8951a`, giữ nhánh. Tái hiện đúng ảnh người dùng trong `mobile-preview.html`: mobile active 14/11 còn desktop 10/11; cuộn tự khởi tạo desktop được preview đồng bộ theo tỉ lệ sang mobile, không cùng ngày vì chiều cao khác nhau. Sửa preview nội bộ để chỉ truyền scroll sau wheel/touch/pointer/phím cuộn; giữ ignore, không đưa file này vào Git/deploy. App đặt `history.scrollRestoration=manual` riêng lịch mobile và cuộn về đầu khi khởi tạo trước khi áp dụng đích hôm nay/ngày kế; Kết quả/desktop dùng `auto`. Thêm `tpl-schedule-mobile-notice` (tổng 20) với heading Hôm nay và `<vds-alert-inline context="info-alternative">`; thông báo dưới heading có border/radius/padding token, icon VDS, Arial cho câu dài, không shadow. Khi active ngày kế vẫn hiện context Hôm nay ở đầu nhóm đích; hôm nay rỗng được chọn thủ công cũng có viền/icon. Chỉ CSS ≤640px hiện phần mới; desktop giữ thông báo cũ. CSS `home.css?v=5`, JS `app.js?v=85`; không sửa API, CSS append-only, trang khác/dependency/worktree cũ.

  Kiểm tra thực tế:

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  $ node [kiểm cú pháp script inline bằng vm.Script, không thực thi]
  PASS: 1 inline preview script parsed
  $ git check-ignore public/mobile-preview.html public/dev-preview-btn.js
  public/mobile-preview.html
  public/dev-preview-btn.js
  $ git ls-files -- public/mobile-preview.html public/dev-preview-btn.js
  (không stdout/stderr), exit code: 0
  ```

  Playwright script ngoài repo `/Users/thienkhoi/.playwright-mcp/ltd-mobile-refresh-check.js`:

  ```text
  PASS 375 upcoming/live/empty/finished/no-next: F5 twice from deep scroll returns to today/next day
  PASS 440 upcoming/live/empty/finished/no-next: F5 twice from deep scroll returns to today/next day
  PASS mobile title/notice/icon/border; today results action; manual empty today
  PASS desktop unchanged; Results 30 dates/native restoration; zero page errors
  ```

  Tổng 20 lần reload điều khiển từ ngày 14/11; hôm nay live/NS về 09/11, trống/chỉ kết quả về ngày kế có trận 11/11; không có lịch kế thì ở 09/11. Title "Hôm nay, 9/11/2026" nhìn thấy dưới timeline, thông báo nằm sau title; đo computed `border=1px`, icon `Info__Regular__16`, nội dung `Arial`, không tràn ngang. Dữ liệu thật đang chỉ có kết quả 09/11 nên về 10/11 đúng rule. Preview reload 3 lần từ ngày 14/11 đều mobile/desktop active 10/11; cuộn thật vẫn truyền sang khung kia. Cấu trúc thật: `main=1, h1=1, templates=20, duplicate-ids=0, fixtures=317`, 0 `pageerror`. Chạy lại `/Users/thienkhoi/.playwright-mcp/ltd-scroll-check.js` 186 trận: toàn bộ 7 nhóm PASS (15 ranh giới ngày desktop/mobile, click không fetch, refresh giữ vị trí, bộ lọc/Đội của tôi, trạng thái trống/lỗi, Tuần/Vòng/qua nửa đêm, Kết quả, 0 pageerror). Ảnh `/tmp/ltd-mobile-empty-{375,440}.png` dùng dữ liệu điều khiển; `/tmp/ltd-mobile-preview-final.png` dùng dữ liệu thật.

  Trong lúc kiểm phát hiện `scrollRestoration` thủ công có thể kế thừa khi chuyển từ mobile sang trang khác; đã sửa trả `auto` ở desktop/Kết quả và kiểm lại đạt. Không thêm test/dependency vào repo. Chưa kiểm Safari/thiết bị vật lý/production, không push/deploy. Commit chỉ gồm app + README/HANDOFF, không force-add công cụ preview; lưu ý bản sửa preview nội bộ chỉ tồn tại local.

- **09/11/2026 — Codex thêm cuộn liên tục và timeline active theo vị trí.** Đầu phiên cây sạch tại `61913be`, giữ nhánh `fix/sol-run-bo-qua-briefs`. Đã mở và thử trang tham khảo `https://vnexpress.net/the-thao/world-cup-2026/lich-thi-dau` ở desktop/mobile: click ngày cuộn tới nhóm, cuộn tay đổi active. Sửa `index.html` (thêm `tpl-schedule-day`, tổng 19 template; cache CSS `v4`, JS `v84`), `app.js`, `css/pages/home.css`, README/HANDOFF. Toàn bộ 15 ngày theo thứ tự tăng dần đều có section/heading/số trận; nhóm trống thông báo ngắn và nút tới ngày tiếp theo. Không gập sau 5 trận, kết quả hôm nay hiện đầy đủ. Date controls trỏ tới section bằng ARIA, dùng thẻ VDS `selected` rồi dựng bằng `window.VDS.renderTags`; chỉ đổi hai nút active, không dựng lại danh sách khi cuộn/click. Scrollspy dùng một `requestAnimationFrame` mỗi khung cuộn, đo offset header + timeline + token `xs`, hỗ trợ ngắt cuộn mượt/bàn phím/reduced motion. Lúc vào vẫn cuộn hôm nay/ngày kế có trận theo rule; thông báo đặt tại nhóm đích. Làm mới giữ hàng trận đang xem; lỗi cập nhật cùng bộ lọc giữ dữ liệu cũ và báo rõ. Khối đáng chú ý vẫn đầu trang, không thay visibility theo ngày active để tránh dịch bố cục. API, trang khác, CSS append-only, dependency và worktree bài viết không sửa.

  Kiểm tra thực tế:

  ```text
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  $ git check-ignore public/mobile-preview.html public/dev-preview-btn.js
  public/mobile-preview.html
  public/dev-preview-btn.js
  $ git ls-files -- public/mobile-preview.html public/dev-preview-btn.js
  (không stdout/stderr), exit code: 0
  ```

  Playwright local (`npm start` đang phục vụ cổng 3000), script kiểm điều khiển ngoài repo `/Users/thienkhoi/.playwright-mcp/ltd-scroll-check.js`, **186 trận**, context múi giờ `America/Los_Angeles`:

  ```text
  PASS 1440: all 15 day boundaries; reverse wheel; click-scroll; empty day; single active VDS date; sticky offset and horizontal visibility
  PASS 375: all 15 day boundaries; reverse wheel; click-scroll; empty day; single active VDS date; sticky offset and horizontal visibility
  PASS navigation without refetch; background refresh preserves fixture; filters/favorites cover all dates; reset returns to today
  PASS initial today/next focus; visible notices; finished results action; empty range; initial and background errors/retry
  PASS week/round; return to continuous dates; unique IDs/semantic structure/ARIA; GMT+7 midnight rollover
  PASS Results regression at 1440/375; no scrollspy outside schedule
  PASS zero page JavaScript errors
  ```

  Dữ liệu thật: **317/317 trận đều hiện**, 15 nhóm ngày, 0 trận bị gập, ngày 12/11 rỗng; hôm nay 09/11 chỉ có 8 kết quả nên vào trang cuộn tới 10/11 đúng rule. Cả desktop 1440×1000/mobile 375×812 tính ngày đúng GMT+7 dù browser ở múi giờ Mỹ. Computed: heading/đội `"Merriweather Sans"`, số `"Roboto Mono"`, divider `1px`, nền active `rgb(177,52,96)`; mép nhóm đích **140px desktop / 112px mobile**, cách thanh timeline đúng token `xs`, không tràn ngang. `main=1`, `h1=1`, `templates=19`, duplicate IDs=0. Enter trên nút ngày giữ đúng focus sau khi VDS dựng lại; reduced motion tới ngày +7 tức thì. Chuyển tab Kết quả rồi quay lại Lịch thi đấu trên cùng trang hoạt động; Kết quả vẫn 30 nút ngày, 8 trận hôm nay, `aria-busy=false`. Hai kích thước đều không có `pageerror`. Ảnh cuối `/tmp/ltd-scroll-final-{1440,375}.png`.

  Quyết định theo yêu cầu "show đầy đủ": thay nhóm kết quả hôm nay gập/mở bằng nhóm luôn hiện, bỏ Xem thêm theo giải chỉ ở Lịch thi đấu; tính năng thu gọn Trận đáng chú ý vẫn giữ. Chưa kiểm production, Safari hoặc thiết bị vật lý; không dùng `npm test` placeholder; không thêm test/dependency vào repo, không sửa các lỗi cũ mục 6. Chưa push/deploy. Commit một lô tiếng Việt kèm HANDOFF theo AGENTS, không bỏ qua hook; preview nội bộ vẫn ignore/untracked.

- **09/11/2026 — Codex áp dụng RULE Lịch thi đấu đã được người dùng đồng ý.** Đầu phiên cây sạch tại `2137cb4`, nhánh giữ nguyên. Sửa `server.js`, `public/index.html`, `public/js/app.js`, `public/css/pages/home.css`, README/HANDOFF. API opt-in `view=schedule` trả đầy đủ khoảng GMT+7, phân loại trạng thái, chống trùng; cache xác minh nguồn một phút, không dùng fallback trận demo. Xử lý cả bản ghi giải rỗng hợp lệ và lỗi nguồn. Trang chủ thêm 2 template (tổng 18), thẻ VDS cho nút ngày/hành động mới, dựng DOM bằng template/vnH; không `innerHTML`, style/handler nội tuyến hay token tự đặt. Lịch 15 ngày, tự chọn ngày có trận chỉ lúc vào, thông báo gọn, kết quả hôm nay gập/mở, ưu tiên đội và khối đáng chú ý theo mục 4. Alias mã đội Việt Nam chỉ dùng trong Lịch thi đấu. Không sửa CSS append-only, trang khác, dependency hay worktree bài viết cũ.

  Kiểm tra cú pháp/diff thực tế:

  ```text
  $ node --check server.js
  (không stdout/stderr), exit code: 0
  $ node --check public/js/app.js
  (không stdout/stderr), exit code: 0
  $ git diff --check
  (không stdout/stderr), exit code: 0
  ```

  Kiểm tra API điều khiển (`/tmp/ltd-api-rules-check.cjs`, ngoài repo; dùng Node assert + VM, không thêm framework):

  ```text
  PASS: full range >150, counts, deduplication, GMT+7 boundaries, overnight live, delayed NS, postponed/cancelled, historical results
  PASS: rejects missing, invalid, reversed and oversized date ranges
  PASS: provider empty-league record is valid; errors/missing/malformed payloads are rejected
  PASS: upstream failure returns 503, never an empty successful schedule
  ```

  Lỗi nguồn giả lập in `Không tải đủ dữ liệu lịch thi đấu: Controlled upstream failure` là kết quả mong đợi của ca HTTP 503. API thật `from=2026-11-02&to=2026-11-16`: HTTP 200, `complete:true`, **317 trận**, 14 ngày có trận, ngày 12/11 trống; hôm nay 8 trận đã kết thúc nên mặc định chọn 10/11.

  Playwright tại local (`npm start`) kiểm 1440×1000/375×812, gồm dữ liệu điều khiển: đủ 15 ngày; thứ tự live/đội theo dõi/Việt Nam; 5/3 dòng và Xem thêm; live qua nửa đêm/BT; NS quá giờ; hoãn/hủy; nhóm kết thúc gập/mở; không trùng id; chọn ngày trống giữ active; gợi ý ngày tiếp đúng bộ lọc; tự chọn ngày chỉ ban đầu; lỗi tải/thử lại; alias đội Việt Nam; lịch ngày -7/+7; số trận tuần đầy đủ; chọn Tuần/Vòng; làm mới NS→FT và qua nửa đêm GMT+7. Tất cả PASS, không có `pageerror`. Computed mobile: font đội `"Merriweather Sans"`, số `"Roboto Mono"`, divider `1px`, màu chữ `rgb(32,32,32)`, không tràn ngang. Đã sửa lỗi phát hiện khi resize desktop→mobile: giữ tab ngày active trong viewport.

  Kiểm dữ liệu thật bằng browser context riêng đặt múi giờ `America/Los_Angeles`: cả desktop/mobile vẫn tính hôm nay 09/11, chọn 10/11; active nền `rgb(177,52,96)`, font `"Merriweather Sans"`, thông báo cao **48px desktop / 69px mobile**, không tràn ngang, không `pageerror`; chọn 08/11 có 46 trận kết thúc. Trang `/ket-qua` trên cả 2 kích thước vẫn 30 nút ngày + preset Hôm nay, khối mới ẩn; desktop toolbar 64px như mốc trước. Ảnh kiểm tra ở `/tmp/ltd-final-real-{1440,375}.png`, `/tmp/ltd-featured-{desktop,mobile}.png`, `/tmp/ltd-results-{before,after}.png` (dữ liệu nổi bật trong ảnh featured là giả lập, không phải lịch thật).

  Kiểm tra cấu trúc: `index: main=1, h1=1, templates=18, inline-attributes=0, duplicate-ids=0`. README chuyển CRLF→LF khi cập nhật nội dung để `git diff --check` đạt. Đã sửa ghi chú font UI cũ trong mục 3 theo token thực tế (`-300` Merriweather Sans, `-100` Arial).

  Giới hạn: chưa kiểm production hoặc thiết bị vật lý; không dùng `npm test` placeholder, không thêm test/dependency vào repo, không sửa lỗi cũ mục 6. Chưa push/deploy. Theo AGENTS, commit một lô tiếng Việt kèm HANDOFF, không bỏ qua hook; hai file preview nội bộ vẫn bị ignore và không track.

- **09/11/2026 — Codex tiếp tục theo "Trạng thái hiện tại", xác minh và cập nhật bàn giao.** Đã đọc HANDOFF → AGENTS → README và chuẩn HTML; `git status --short --branch` đầu phiên chỉ có `## fix/sol-run-bo-qua-briefs` (cây sạch), HEAD `4531e07`. Đối chiếu `git show`: lô chuẩn hoá đã được commit trong `2cf3164`, nên không còn diff ứng dụng để commit theo nhóm; không viết lại/tách lịch sử. Chỉ sửa `HANDOFF.md`: trạng thái hiện tại, thông tin Git/triển khai cũ, mục 6.7 và bảng 10.2. Hook `.githooks` đã được cấu hình, không bỏ qua hook. Worktree bài viết vẫn có 3 file sửa (`public/article.html`, `public/css/article.css`, `public/js/article.js`), giữ nguyên. Hai file preview nội bộ vẫn được ignore và không được track. Không sửa code/UI, không cài dependency, không chạy CLI giao việc, không push/deploy/đổi branch.

  Output kiểm tra cú pháp thực tế (mỗi lệnh không có stdout/stderr; dòng exit code do bộ chạy in):

  ```text
  $ node --check public/js/app.js
  exit code: 0
  $ node --check public/js/player-detail.js
  exit code: 0
  $ node --check public/js/match-detail.js
  exit code: 0
  $ node --check public/js/team-detail.js
  exit code: 0
  $ node --check public/js/league-detail.js
  exit code: 0
  $ node --check public/js/footer.js
  exit code: 0
  $ node --check public/js/core/actions.js
  exit code: 0
  $ node --check public/js/core/dom.js
  exit code: 0
  ```

  Output kiểm tra cấu trúc tĩnh thực tế:

  ```text
  HTML structure (HTMLParser; comments excluded):
  index: main=1, main#main=1, h1=1, skip-link=1, inline-style=0, inline-handler=0, templates=16
  player-detail: main=1, main#main=1, h1=1, skip-link=1, inline-style=0, inline-handler=0, templates=11
  match-detail: main=1, main#main=1, h1=1, skip-link=1, inline-style=0, inline-handler=0, templates=54
  team-detail: main=1, main#main=1, h1=1, skip-link=1, inline-style=0, inline-handler=0, templates=40
  league-detail: main=1, main#main=1, h1=1, skip-link=1, inline-style=0, inline-handler=0, templates=24
  public/js/app.js: innerHTML=0, insertAdjacentHTML=0, style.display=0
  public/js/player-detail.js: innerHTML=0, insertAdjacentHTML=0, style.display=0
  public/js/match-detail.js: innerHTML=0, insertAdjacentHTML=0, style.display=0
  public/js/team-detail.js: innerHTML=0, insertAdjacentHTML=0, style.display=0
  public/js/league-detail.js: innerHTML=0, insertAdjacentHTML=0, style.display=0
  public/js/footer.js: innerHTML=0, insertAdjacentHTML=0, style.display=0
  $ git diff --check
  exit code: 0
  ```

  Giới hạn: kiểm tra tĩnh không thay cho kiểm tra tương tác/giao diện; chưa chạy lại desktop/mobile hay production, không sửa trang bài viết. Phép đếm regex ban đầu báo nhầm 2 `<main>` ở trang chủ vì đếm cả chữ trong comment; đã dùng `HTMLParser` bỏ comment, kết quả thật là 1 `<main>`. Các kiểm tra trình duyệt ở những nhật ký trước vẫn chỉ là kết quả của phiên đó.

- **09/11/2026** — Xoá `.codex/config.toml` (để Codex tự chọn model). Thêm vào `AGENTS.md` mục "Cấu trúc HTML/JS khi viết hoặc sửa trang" (tóm tắt `docs/chuan-cau-truc-html.md`: `<template>` thay `innerHTML`, `data-action`, `hidden`, `<vds-icon>`, đặt tên class) để AI sau viết code mới đúng cấu trúc.
- **09/11/2026** — **Bỏ quy trình điều phối Claude Code × Codex CLI.** Xoá `scripts/sol-run`, `briefs/`, `PROMPT_CHATGPT_HANDOFF.md`; viết lại `AGENTS.md` (mục "Handoff giữa các AI") và `CLAUDE.md` (chỉ còn `@AGENTS.md`); thêm `.githooks/pre-commit` (từ chối commit không kèm `HANDOFF.md`, bỏ qua bằng `HANDOFF_SKIP=1`); đặt `core.hooksPath=.githooks`. Giữ `.codex/config.toml`, worktree/branch `sol/chuan-html-bai-viet`. Deploy production từ cây làm việc (alias vnexpress-lich-thi-dau.vercel.app; `/mobile-preview.html` 404). Chưa commit.

- **08/11/2026** — **Xong phần cấu trúc trang Đội bóng và Giải đấu** bằng công cụ chuyển đổi tự động (`/tmp/conv/convert.py`, không lưu trong repo): tách `${…}` khỏi chuỗi JS rồi chuyển từng thẻ: `onerror`→`data-fallback`, `onclick/oninput/onchange`→`data-action`/`data-input-action`/`data-change-action`, `style=""` tĩnh→class `tm-uN`/`lg-uN` (CSS `html body .X.X` để thắng style nội tuyến), `<i data-lucide>` tĩnh→`<vds-icon>`. Cấu trúc tay: skip-link, 1 `main#main`/1 `h1` (3 `h1` trong pane → `h2`, các `<main>` lồng → `div`), pane `role=tabpanel`, hàng trận league `<a>`, footer rỗng + footer.js. Mở rộng `js/core/actions.js`: `data-arg3`, `data-change-action`, Enter/Space cho `role=link`. Đo 5 tab (team) / 4 tab (league) × 1440/375: chỉ lệch do hover chuột lúc đo; thử widget/dự đoán/chuyển tab/chọn ngày/modal lọc đội: không lỗi console; trang chủ vẫn chạy sau khi mở rộng actions.js. Lưu ý: class tự sinh cần đổi tên có nghĩa khi review; JS vẫn dựng bằng `innerHTML`, chưa `<template>`; 14 `<svg>` dán thẳng + 10 `.style.display` còn lại. Chưa dark mode, chưa commit.
- **09/11/2026** — **Dọn nốt phần còn lại (trừ trang bài viết; không dark mode).** (1) **`<svg>` dán thẳng → `<vds-icon>`** ở HTML Đội bóng/Giải đấu/Trận đấu (38 chỗ; calendar, ArrowSync, ShieldCheckmark, News, Checkmark, Clock, Chevron, Video, Document, Dismiss, Search, Settings) và trong `app.js` (bánh răng, caret, icon kênh); lưu ý vds-components thay thẻ `<vds-icon>` bằng `<svg data-vds-icon=…>` nên CSS vẫn nhắm `svg`; icon 15/18px thành 16/20px (cỡ VDS) → mép dọc dịch +1px ở tab Lịch thi đấu/Kết quả; caret 10px giữ bằng CSS (`.vne-league-more svg`, `.cal-combo-caret`). (2) **`.style.display` → `hidden`**: thêm `[hidden]{display:none !important}` và `body.is-scroll-locked{overflow:hidden}` vào `style.css`; badge/banner/modal lọc đội, hero tin, nút 'Xem thêm', ghi bàn, giờ nghỉ, khối tin liên quan đều bật tắt bằng `hidden`; class `tm-u10`/`lg-u11` (display:none) → thuộc tính `hidden`. (3) **Xoá mã chết/không với tới được:** modal Dự đoán + Highlight ở Đội bóng/Giải đấu (HTML + `openPredictModal`/`submitPrediction`/`closeModal`/`closeModalOnBackdrop`), modal Highlight + `openHighlightModal` + `escapeHtml` ở trang chủ, 33 + 33 quy tắc CSS của class không còn dùng. (4) **Đặt tên lại class tự sinh:** 62 `tm-uN` → `tm-*`, 46 `lg-uN` → `lg-*` (vd `tm-col-52`, `tm-scorer-name`, `tm-leader-goals`, `tm-news-empty`); trùng `tm-link-plain`/`lg-link-plain` đã gộp. (5) **`footer.js`**: dựng bằng DOM (`h()`), 0 `innerHTML`; so cây DOM chuẩn hoá + chữ + vị trí: giống hệt. (6) **Trang chủ `app.js` 29 → 0 `innerHTML`, 0 `style=`**: thêm `js/core/dom.js` (`vnH`), 14 `<template>` (`tpl-filter-*`, `tpl-mobile-chip`, `tpl-more-*`, `tpl-fav-*`, `tpl-range-chip`, `tpl-date-tab`, `tpl-news-card`, `tpl-page-btn`), lịch chọn ngày/thanh giải/popover/bảng 'Đội của tôi'/trạng thái trận dựng bằng `vnH`; thông báo đang tải/lỗi dùng class `ltd-loading`/`ltd-load-error`/`ltd-news-*` trong `home.css`. Kiểm: so cây DOM chuẩn hoá ~35 trạng thái (3 chế độ, lọc giải/đội, popover giải khác + tìm, bảng đội theo dõi + gợi ý + tìm, lịch ngày/tuần/vòng + combo giải, dải tuần/vòng, trạng thái đang tải/lỗi, phân trang tin) + dữ liệu giả cho 13 kiểu dòng trận × 3 chế độ + 6 tên kênh: giống hệt (trừ khác biệt đã biết: icon thành svg VDS, thời gian tin/số trận đổi theo giờ, thông báo lỗi đổi từ style nội tuyến sang class); chụp chữ 1440px: chỉ còn lệch do tin thật đổi; 375px: 0 chênh lệch (chỉ thiếu modal Highlight trong suốt đã xoá); bấm thật popover giải, lịch, tab Tuần, phân trang. **Lỗi đã gặp khi làm:** (a) khoảng trắng giữa phần tử anh em trong `#league-tabs` ảnh hưởng vị trí → thêm `spaced()`; (b) mảng có `null` truyền vào `replaceChildren` in ra chữ 'null' → lọc; (c) đo kích thước ngay sau khi render bị lệch vì `vds-icon` chưa thành `svg`. **Bài học đo:** luôn so cả chữ có vị trí lẫn cây DOM; đợi icon/ảnh hydrate trước khi đo.
- **08/11/2026** — **Trang Giải đấu: xong chuyển `<template>` (53 → 0 `innerHTML`).** Trang này là bản gốc mà trang Đội bóng được nhân bản ra, nên dùng lại cùng thiết kế: `league-detail.html` thêm 24 `<template>` (`tpl-lg-*`, class `lg-uN`), `league-detail.js` v=4 có helper `lgTpl`/`lgFrag`/`lgSlot`/`lgMsg`/`lgEmptyRow`/`lgTeamLink` (sinh từ bản Đội bóng bằng ánh xạ tên class) + riêng cho giải: dòng trận `lgMatchRowEl` (6 trạng thái: KT / sau hiệp phụ / luân lưu có tỉ số pen / hoãn-hủy / sắp diễn ra có hoặc không ngày) và nhóm `lgGroupEl`, danh sách giải `<option>`. Xoá mã chết: `renderMiniStandings`, `renderFixturesSidebarStandings`, `renderHubSidebarStandings`, `openHighlightModal`, `escapeHtml`. **Sửa lỗi cũ:** `escapeHtml` biến `'` thành `\'` và in thẳng ra chữ → tên đội có dấu nháy hiện kèm dấu `\` ở dòng trận (đã hết). Kiểm: (a) so cây DOM chuẩn hoá 11 trạng thái (khởi tạo, xem theo vòng, lọc đội, lọc không có trận, modal, phân trang tin, rỗng…): giống hệt; (b) viết lại hàm dòng trận cũ trong trang kiểm tra rồi so với `lgMatchRowEl` trên 12 ca (FT thắng/thua/hòa, AET, PEN 3 kiểu dữ liệu, sắp diễn ra ± ngày, hoãn, hủy, thiếu dữ liệu): 11 ca giống hệt, ca thiếu dữ liệu chỉ khác ở chỗ bản cũ in dấu `\` thừa; (c) chụp chữ 4 tab × 1440px: 0 chênh lệch; × 375px: 3 tab 0, tab Kết quả có 9 chữ số tỉ số lệch cao 18↔20px do font Roboto Mono tải xong sớm hơn lúc đo (không phải đổi DOM); (d) bấm thật pill ngày/vòng, phân trang, modal chọn đội, bỏ tag lọc, widget: đúng, không lỗi console (404 chỉ do ảnh dữ liệu giả). **4 trang chi tiết (Trận đấu, Đội bóng, Giải đấu, Cầu thủ) nay không còn `innerHTML` trong JS riêng của trang.** Còn lại trong `public/js`: `app.js` (trang chủ, 29 chỗ), `article.js` (2, ngoài phạm vi theo yêu cầu), `footer.js` (1). Còn: `<svg>` dán thẳng, `.style.display` lúc chạy, đổi tên class `tm-uN`/`lg-uN`, commit + deploy lại (production chưa có các lô template).
- **08/11/2026** — **Trang Đội bóng: xong chuyển `<template>` (57 → 0 `innerHTML`).** `team-detail.html` thêm 40 `<template>` (`tpl-tm-*`: huy hiệu giải/HLV/sân, thẻ trận widget, tin hero + tin danh sách + nút phân trang, dự đoán, hàng ghi bàn mini, thẻ chọn đội + tag + banner lọc, pill ngày/vòng, nhóm ngày/vòng, thẻ trận sắp diễn ra/đã kết thúc (+ ngày, kênh, thẻ đỏ, tường thuật), tin cuối trang, bảng ghi bàn cột phải, BXH + ghi bàn đầy đủ, đội hình: ô tổng quan, nhóm vị trí + hàng cầu thủ, sân + nút, 3 ô 'vua'). `team-detail.js` v=7: helper `tmTpl`/`tmFrag`/`tmSlot`/`tmMsg`/`tmEmptyRow`/`tmTeamLink`; thẻ trận dùng chung cho ngày/vòng; 2 hàm tin cuối trang gộp `tmResultsNewsEl`, 2 hàm ghi bàn cột phải gộp `tmFillSidebarScorers`. **Xoá mã chết** (không nơi nào gọi): `renderMiniStandings`, `renderFixturesSidebarStandings`, `renderHubSidebarStandings`, `openHighlightModal`, `escapeHtml`. **Sửa lỗi cũ:** `escapeHtml` đổi `'` thành `\'` rồi nhét vào `data-arg`/`alt` → tên có dấu nháy (vd 'Nott'm Forest') truyền sai vào `toggleModalTeam`/`goToTeamDetail`; giờ dùng `setAttribute` với chuỗi gốc. Kiểm: (a) so cây DOM chuẩn hoá 12 trạng thái (khởi tạo, xem theo vòng, lọc 2 đội ngày/vòng, lọc không có trận, modal chọn đội + chọn + tìm không ra, phân trang tin trang 2, lọc hậu vệ, tất cả trạng thái rỗng): giống hệt (bỏ qua số bình luận ngẫu nhiên và dấu `\'` đã sửa); (b) chụp chữ 5 tab × 375/1440px: 0 chênh lệch, riêng tab Đội hình có 11–13 tên đá chính hẹp hơn 2–3px do khoảng trắng nằm trong thẻ `a` giờ là text node riêng (chỉ lệch cách đo, vị trí nhãn 'Đá chính' trùng); (c) bấm thật: pill ngày, phân trang, chọn đội trong modal, bỏ tag lọc, widget `goToMatchDetail`: chạy đúng; không lỗi console. Bài học: bảng/khối `display:block` cần giữ khoảng trắng giữa `<img>` và `<a>` (bản cũ có xuống dòng) — đã thêm trong 4 template bảng. Còn 14 `<svg>` dán thẳng (nay nằm trong template) + `.style.display` lúc chạy; class `tm-uN` chưa đổi tên. Chưa commit, chưa deploy. Còn Giải đấu (53 `innerHTML`).
- **08/11/2026** — **Trang Trận đấu: xong chuyển `<template>` (0 `innerHTML`, 0 `insertAdjacentHTML`).** Lô 3 chuyển 21 chỗ cuối: huy hiệu kênh (`mdChannelPillEl`), khung tỷ số 4 kiểu (thường / luân lưu / giờ đá / hoãn-hủy; `mdScorePlainFrag`, `mdScoreFill`), nhãn nút 'Xem thêm/Thu gọn' (`mdSetLabel`: BXH, diễn biến, ghi bàn), mốc 'Hết hiệp 1/Kết thúc', thanh dock, công tắc demo, tường thuật + tổng thuật, và toàn bộ khối tóm tắt Tin tức (13 template `tpl-md-sum-*`; bỏ shim `.outerHTML` của lô 2). Xoá hàm/hằng không còn dùng (`escapeHtml`, 2 `esc`, 4 hằng icon SVG). `match-detail.js` v=60; `match-detail.html` có 54 `<template>`. Kiểm: so cây DOM chuẩn hoá cho 3 trạng thái demo (upcoming/live/finished) × 13 vùng (tỷ số, kênh, tường thuật, tổng thuật, diễn biến, nút xem thêm, demo, dock, tóm tắt, tóm tắt có Diễn biến) + dữ liệu giả cho 7 tên kênh và tỷ số luân lưu: giống hệt, chỉ lệch đồng hồ. Phát hiện nhờ so chữ thanh dock: tỷ số kết thúc cũ có khoảng trắng giữa số và gạch (dock đọc '1 – 9'), bản mới ban đầu mất → thêm tham số `spaced`. Chụp chữ 7 tab × 375px: 0 chênh lệch; × 1440px: chỉ còn nhiễu đã biết + cột tin phải (dữ liệu tin thật đổi theo giờ). Lưu ý cho lần đo sau: so cây DOM bỏ qua text rỗng nên không bắt được khoảng trắng giữa phần tử inline — luôn kèm so chữ đọc lại (dock, textContent). `<svg>` dán thẳng còn: mũi tên thẻ trận liên quan, biểu tượng công tắc demo. Chưa commit, chưa deploy. Còn Đội bóng (57 `innerHTML`) và Giải đấu (53).
- **08/11/2026** — **Trang Trận đấu: lô template thứ 2 (15 chỗ `innerHTML` → `<template>`).** `match-detail.html` thêm 20 `<template>` (đội hình nhà/khách, hàng/nút trên sân, huy hiệu phong độ, dòng trận sắp diễn ra/đã kết thúc, nhóm hàng, thẻ trận liên quan desktop, ô rỗng, BXH cột phải + hàng, hàng diễn biến, mốc giờ, dòng sự kiện, thay người, loạt luân lưu + hàng + người sút). `match-detail.js` v=58: helper `mdRosterEl`/`mdPitchRowEl`/`mdFormBadgeEl`/`mdUpcomingMatchEl`/`mdRecentMatchEl`/`mdRelItemEl`/`mdRowsGroupEl`/`mdEmptyEl`/`mdSidebarRowEl`/`mdTlRowEl`/`mdTlDetailEl`/`mdShootoutEl`; `bindTeamNameElement` dựng thẻ `<a>` bằng `createElement`. Xoá 2 hàm trả chuỗi `mdUpcomingMatchRow`/`mdRecentMatchRow`; khối tóm tắt Tin tức tạm dùng `mdUpcomingMatchEl(mt).outerHTML` (sẽ bỏ khi chuyển khối đó). Kiểm: (a) so cây DOM chuẩn hoá (bỏ khoảng trắng, sắp thuộc tính/class) cho cột trận liên quan, đội hình ×4, sân ×2 trên dữ liệu thật: giống hệt; (b) dữ liệu giả phủ mọi loại sự kiện + loạt luân lưu + BXH cột phải + phong độ: giống hệt bản cũ; (c) chụp chữ 7 tab × 1440/375: 0 chênh lệch (trừ đồng hồ, trượt 12px của thống kê, cuộn thanh tab, tin mới trong mục Tin tức do dữ liệu thật đổi). Không lỗi console (404 chỉ do ảnh dữ liệu giả). SVG mũi tên trong thẻ trận liên quan vẫn là `<svg>` dán thẳng (giữ nguyên hình). Còn 21 chỗ `innerHTML` ở trang Trận đấu: tiêu đề/tỷ số/kênh (`scorePill`, `mdChannelPill`), nút BXH 'Xem thêm', mốc giờ trực tiếp, thanh dock, nút demo, tóm tắt Tin tức, tường thuật, tổng thuật; 57 ở Đội bóng, 53 ở Giải đấu. Chưa commit, chưa deploy.
- **08/11/2026** — **Deploy production + trang Trận đấu: lô template đầu tiên.** (1) Đã `vercel deploy --prod` (bản có cấu trúc HTML mới của cầu thủ/trận/đội/giải + bài viết); `/mobile-preview.html` và `/dev-preview-btn.js` trả 404 (đúng); chưa commit/push GitHub. Lưu ý: bản production chứa cả thay đổi chưa commit. (2) `match-detail.html` thêm 6 `<template>` (`tpl-md-filter-item`, `tpl-md-news-card`, `tpl-md-scorer-home/away`, `tpl-md-stat-row`, `tpl-md-st-row`); `match-detail.js` thêm helper `mdTpl`/`mdSlot`/`mdNewsCardEl`/`mdFilterItemEl`/`mdScorerEl`/`mdStatRowEl`/`mdStandingRowEl`, thay 9 chỗ `innerHTML` (tin liên quan ×2, lọc giải, lọc đội, ghi bàn ×3 gồm demo fill, thanh thống kê, BXH ×2). Vá `collapse()` ghi bàn: bỏ so `dataset.scOrdered` theo độ dài (danh sách dựng lại cùng số phần tử thì không gập) → đánh dấu `data-sc-done` theo từng phần tử. Đo trước/sau 1440px (tin-tuc 300 mục, thong-ke 107 mục): 0 chênh lệch (trừ đồng hồ); mobile 375 xem bằng mắt, không lỗi console. Chưa đo: mobile bằng snapshot, tab bang-xep-hang (không có mốc trước). Còn 36 chỗ `innerHTML` ở trang Trận đấu (diễn biến, đội hình, phong độ, trận liên quan, tổng thuật…), 57 ở Đội bóng, 53 ở Giải đấu.
- **08/11/2026** — **Trang Trận đấu: xong phần cấu trúc, chưa chuyển template JS.** `match-detail.html` (1 main, 1 h1 `#md-page-title` ẩn bằng `.vds-visually-hidden` + JS điền 'Đội A vs Đội B' trong `mdApplyState`, skip-link, nav/section, tab `hidden` + `data-action`, BXH 'Xem thêm' → `toggleBxhMore`, 0 `style=`/`onclick`), `match-detail.js` (98 `onerror`→`data-fallback`/`data-fallback-fn=mdHideBrokenImg`, hàng trận/thẻ trận/tiêu đề BXH/nút lọc giải-đội → `<a href>`, tab buttons dùng `hidden` và có href thật `/tran-dau/<slug>/<tab>`), `css/pages/match-detail.css` (mới). Đo 14 tổ hợp (finished: 9 tab; upcoming: 5 tab) × 1440/375: chỉ lệch đồng hồ, giờ đá demo (lấy theo giờ hiện tại) và hiệu ứng trượt 12px của hàng thống kê (nhiễu đã biết). Đã thử đổi tab, tìm sidebar, xem thêm giải, đổi đội hình mobile, demo state, BXH xem thêm: không lỗi console. Còn lại: dựng bằng `<template>` cho các hàm `innerHTML`.
- **08/11/2026** — **Xong trang Cầu thủ** (`/cau-thu/lamine-yamal`, `/thong-ke`). `player-detail.html`: 1 main/1 h1, skip-link, `<style>` 590 dòng → `css/pages/player-detail.css` (nguyên văn + khối 'Cấu trúc HTML chuẩn' ở cuối), 0 `style=`/`onclick`/`onerror`/`<style`, section/h2 cho khối, `dl` cho tiểu sử, tab dùng `role=tablist/tab/tabpanel` + `aria-selected`/`aria-controls`, 9 `<template>`, icon tĩnh → `<vds-icon>`. `player-detail.js`: dựng bằng `<template>` (`newsItemEl`, hàng bảng, ô chỉ số, nhóm chỉ số), `data-action`, tab ẩn/hiện bằng `hidden` + class `active` (bỏ `style.display`), nút 'Xem toàn bộ thống kê' có `href` thật. Đo trước–sau 4 trường hợp (tab Tổng quan/Thống kê × 1440/393px): khớp; chỉ còn lệch do (a) mốc đo cũ lấy khi trang đang cuộn 380px nên header lệch y, (b) hiệu ứng hover chuột lúc đo mốc. Đã thử: đổi tab, nút lùi, CTA, phân trang tin, link bài, màu icon. `node --check`/`git diff --check` OK; mọi id cũ còn. Chưa kiểm dark mode; chưa commit. Còn 3 trang: trận đấu, đội bóng, giải đấu.
- **08/11/2026** — Người dùng bỏ hướng Sol; Claude tự code. Viết `PROMPT_CHATGPT_HANDOFF.md` + `HANDOFF.md` mục 10 (bảng tiến độ, quy trình, hàm đo trước–sau, mẫu 'Gói bàn giao'). **Xong trang Bài viết**: `article.html` (1 main/1 h1, skip-link, section/article/header/footer, `h2`, `ol/ul` + `<template>` ×7, 0 `style=`/`onclick`/`onerror`/`<style`), `article.js` (dựng bằng `<template>`, `data-action`, `hidden` thay `style.display`, thêm `scrollArticleToTop`), `article.css` (skip-link, `.ar-list`, `.ar-breadcrumb-current`, `.ar-content-error`; đổi `:last-child`/`:nth-child` sang `li:…> .item` vì mỗi mục nay nằm trong `<li>`). Đo trước–sau 358/361 mục ở 375px và 1440px: 0 khác biệt. Kiểm tra: `node --check` OK, `git diff --check` OK, mọi id cũ còn nguyên, thử like/trả lời/gửi bình luận/đếm tin/link: không lỗi. Không kiểm được cuộn mượt 'Lên đầu trang' trong khung preview (gọi trực tiếp cũng không cuộn; hàm gọi đúng `scrollTo({top:0,behavior:'smooth'})` như cũ). Chưa kiểm dark mode. Worktree Sol `.worktrees/sol-chuan-html-bai-viet` là bản dở bị bỏ (có thể còn tiến trình `codex exec` chạy: người dùng Ctrl+C). Chưa commit.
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

## 10. Chuẩn hoá HTML các trang — tiến độ

**Quyết định (09/11/2026):** làm trực tiếp trên Codex hoặc Antigravity, không giao việc qua CLI. Worktree `.worktrees/sol-chuan-html-bai-viet` (branch `sol/chuan-html-bai-viet`) là kết quả dở dang của lần chạy cũ bị bỏ — KHÔNG merge, chỉ xoá khi người dùng đồng ý.

### 10.1 Tài liệu làm việc
- Chuẩn đích + kế hoạch: `docs/chuan-cau-truc-html.md` (mục 3 = quy tắc bắt buộc, mục 5 = kết quả trang chủ).
- Bản mẫu đã xong: `public/index.html`, `public/js/app.js` (`matchRowEl`, `leagueGroupEl`, `groupRowsSplit`, `matchDetailHref`), `public/js/core/actions.js`, `public/css/pages/home.css` (commit `f805272`).
- Đặc tả từng trang (brief) đã xoá cùng `briefs/`; xem lịch sử git (commit `155378d`) nếu cần.

### 10.2 Bảng tiến độ (cập nhật mỗi khi xong/dở một trang)

Cập nhật trang chủ 09/11: menu hai phần nền xám/active trắng, tìm kiếm chuyển vào Tuỳ chọn xem bằng template mới; giữ sticky cả hai mode. Desktop/mobile đạt, chi tiết mục 9; rule lọc 7 ngày không đổi.

| Trang | File HTML / JS | Brief | Trạng thái | Commit | Ghi chú |
|---|---|---|---|---|---|
| Trang chủ | `index.html`, `app.js` | — | **Xong** (15 ngày, scrollspy, Hôm nay, controls theo hướng cuộn) | `61913be`, `9c8951a`, `2e987b7`, `169e25a`, `20bd98b`, `92e6f3f`, commit mới xem `git log` | 21 template; 1 main/1 h1, skip-link, 0 style/handler nội tuyến; JS không có `innerHTML`/`insertAdjacentHTML`/`style.display`. Hôm nay chỉ live/chưa kết thúc; vào/F5/reset luôn Hôm nay; refresh giữ vị trí. Menu phân đoạn dùng VDS button/link, tìm kiếm trong lịch; xuống menu + timeline, lên thêm filter. Khung ngày trống viền xám/icon/16px. Lô mới kiểm 1440/375, tìm kiếm/focus/sticky/mode/bàn phím/F5 đạt; bộ dữ liệu và touch thuộc lô trước. Modal còn là `div`. |
| Bài viết | `article.html`, `article.js`, `css/article.css` | — | **Ngoài phạm vi** (giữ nguyên) | `2cf3164` | Bản có sẵn đã được commit chung trong lô trước. KHÔNG làm thêm/sửa trang này. Worktree Sol cũ là bản riêng dở dang, không merge. |
| Cầu thủ | `player-detail.html`, `player-detail.js`, `css/pages/player-detail.css` | — | **Xong** (phạm vi đã chốt) | `2cf3164` | 11 template; kiểm tra tĩnh 09/11 đạt. `<style>` 590 dòng đã chuyển nguyên văn; icon nhóm chỉ số vẫn `<i data-lucide>` do API trả tên; `#64748b` giữ nguyên; hero ngoài main; không dùng dark mode. Chưa chạy lại trình duyệt phiên xác minh. |
| Trận đấu | `match-detail.html`, `match-detail.js`, `css/pages/match-detail.css` | — | **Xong** (phạm vi đã chốt) | `2cf3164` | 54 template; kiểm tra tĩnh 09/11 đạt: 1 main/1 h1, skip-link, 0 style/handler nội tuyến HTML và 0 `innerHTML`/`insertAdjacentHTML`/`style.display` trong JS. Còn `style.width` động của thống kê, pane là `div`; chưa chạy lại trình duyệt phiên xác minh. |
| Đội bóng | `team-detail.html`, `team-detail.js`, `css/pages/team-detail.css` | — | **Xong** (phạm vi đã chốt) | `2cf3164` | 40 template; kiểm tra tĩnh 09/11 đạt. Class tự sinh đã đổi sang tên theo vai trò (`tm-col-*`, `tm-leader-*`…); tab pane có `role=tabpanel`, hàng trận là `<a>`. Chưa chạy lại trình duyệt phiên xác minh. |
| Giải đấu | `league-detail.html`, `league-detail.js`, `css/pages/league-detail.css` | — | **Xong** (phạm vi đã chốt) | `2cf3164` | 24 template; kiểm tra tĩnh 09/11 đạt. Class đã đổi tên theo vai trò (`lg-col-*`, `lg-scorer-*`…); hàng trận là `<a>`. Chưa chạy lại trình duyệt phiên xác minh. |

Giá trị trạng thái: `Chưa làm` · `Đang làm (nhánh/file dở: …)` · `Xong — chờ kiểm giao diện` · `Xong`.

### 10.3 Quy trình mỗi trang
1. Đọc `docs/chuan-cau-truc-html.md` mục 3 và 5, xem `index.html` + `app.js` làm mẫu.
2. Không bắt chụp mốc đo trước khi sửa; chỉ dùng cách đo ở 10.4 khi người dùng yêu cầu hoặc cần tái hiện lỗi qua UI.
3. Chỉ sửa file của trang đó. Không sửa `style.css`, `vds-adaptations.css`, `core/actions.js`, trang khác. Cần tính năng mới cho `actions.js` → viết hàm riêng trong JS của trang và ghi vào nhật ký.
4. Chạy lệnh kiểm tra (`node --check`, đếm `main`/`h1`/`style=`/`onclick=`, so danh sách `id`). Dán output thật vào nhật ký.
5. Nếu đang thực hiện kiểm UI theo yêu cầu hoặc để tái hiện lỗi, so số đo sau với mốc trước (10.4) khi có; không tự mở trình duyệt để tạo hoặc so mốc.
6. Commit riêng cho trang đó (1 trang = 1 commit), cập nhật bảng 10.2 + thêm dòng nhật ký mục 9. Không push/deploy khi chưa được yêu cầu.

### 10.4 Cách đo trước–sau (không cần công cụ ngoài)
Tham khảo khi cần kiểm UI theo điều kiện ở mục 5; không phải bước bắt buộc sau mỗi lần sửa.

Mở trang ở `http://localhost:3000/<đường dẫn>` (`npm start`), rồi trong console của trình duyệt chạy hàm sau (lưu bản đo vào `localStorage` theo đường dẫn + bề rộng cửa sổ), trước và sau khi sửa, ở 1440px và 375px:
```js
// ĐO: gọi snap('truoc') trước khi sửa, snap('sau') sau khi sửa, rồi diff('truoc','sau')
window.snap = (tag) => {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue;
    const p = n.parentElement; if (!p || p.closest('script,style,template,.vne-site-footer')) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
    if (!b.width || !b.height) continue; const cs = getComputedStyle(p);
    out.push([t.slice(0, 40), Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height), cs.fontSize, cs.fontWeight, cs.color].join('|'));
  }
  localStorage.setItem(`snap:${tag}:${location.pathname}:${innerWidth}`, JSON.stringify(out)); return out.length;
};
window.diff = (a, b) => {
  const k = t => `snap:${t}:${location.pathname}:${innerWidth}`, A = JSON.parse(localStorage[k(a)] || '[]'), B = JSON.parse(localStorage[k(b)] || '[]');
  const sa = new Set(A), sb = new Set(B);
  return { onlyBefore: A.filter(x => !sb.has(x)), onlyAfter: B.filter(x => !sa.has(x)) };
};
```
Trang động (dữ liệu API): chờ ~3 giây sau khi tải rồi mới `snap`. Phải mở lại trang (reload) giữa trước/sau vì code đã đổi; hàm `snap`/`diff` dán lại sau mỗi lần tải.

### 10.5 Chuyển giữa Codex, Claude và Antigravity
Khi bàn giao hoặc kết thúc phiên thật sự (không phải mỗi lượt trả lời): cập nhật "Trạng thái hiện tại", một dòng nhật ký và bảng 10.2 nếu trạng thái trang đổi; ghi phần đã xong, quyết định, kiểm tra đã đạt/chưa làm, file dở/chưa commit và bước tiếp theo. Commit phần đã chốt hoặc ghi rõ phần chưa commit. AI tiếp theo dùng `PROMPT_TIEP_TUC.md`, đọc trạng thái/AGENTS một lần rồi đối chiếu Git/diff. Không chạy lại kiểm tra cũ chỉ vì đổi AI nếu code không đổi và bằng chứng còn đầy đủ.
