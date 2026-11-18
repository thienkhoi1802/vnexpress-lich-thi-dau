<!-- VDS:START 0.5.0 -->
<!-- Khối hướng dẫn VnExpress Design System cho AI agent, bản 0.5.0. Không sửa tay trong khối: nâng VDS thì thay cả khối bằng agents/vds-agents.md của bộ phát hành mới (lệnh: node <thư mục VDS>/agents/install.mjs). Thông tin riêng của dự án ghi ngoài khối. -->

## VnExpress Design System (VDS) 0.5.0

Dự án này dùng VnExpress Design System (VDS) bản 0.5.0 cho mọi giao diện web: HTML, CSS, JS, template phía server. Làm đúng khối này; không dựa vào hiểu biết có sẵn về VDS hay về design system khác.

### Cách làm việc

- Việc giao diện nào cũng làm theo khối này, từ đầu tới cuối phiên.
- Không chắc thì đọc đúng trang tài liệu (bản Markdown, link ở mục Tra cứu); không đoán, không tự đặt tên token, thẻ, thuộc tính, tên icon.
- Bộ file VDS của dự án (thư mục bộ phát hành, server dựng thẻ ở đâu): xem mục "VDS trong dự án này" ngoài khối; chưa có thì hỏi người dùng rồi ghi vào mục đó.
- Bộ phát hành dự án đang dùng khác bản 0.5.0 của khối này (vd thư mục `vds-x.y.z` khác số): khối không khớp với bộ file. Chạy `agents/install.mjs` của chính bộ đó để thay khối (không chạy được thì báo người dùng) trước khi làm tiếp.
- Tài liệu luôn là bản mới nhất, có thể mới hơn 0.5.0: thẻ, thuộc tính, giá trị chỉ dùng loại có trong khối này.
- Prototype (trang để xem, demo, review nội bộ) được gọi thẳng file trên tài liệu (https://vnexpress-design-system.vne-designops.workers.dev/generated/…); production (người dùng thật truy cập) chỉ dùng bộ phát hành đặt trên server của dự án.

### Quy tắc bắt buộc

- Chỉ dùng token VDS: biến CSS (CSS variable) `--vds-*`, class chữ `.vds-text-*` (vd `.vds-text-article-title-primary-bold-md`), variable shadow `--vds-shadow-*`. Không gán cứng màu, cỡ chữ (font size), khoảng cách (spacing), bo góc (radius), bóng đổ (shadow).
- Chọn font theo vai trò, qua class chữ:
  - tiêu đề tin bài: Merriweather (`article/title/primary/*`);
  - chữ giao diện ngắn như nhãn, nút (button), menu, tiêu đề khối: Merriweather Sans (`microcopy/*`, `heading/*`);
  - văn bản đọc liền mạch (dài quá 2 dòng hoặc là câu): Arial (`article/paragraph/standard/*`), Android dùng Roboto;
  - số liệu: Roboto Mono (`numeric/*`);
  - Breakers Slab chỉ cho chuyên mục Góc nhìn: tiêu đề bài và heading (`article/title/goc-nhin/*`), không dùng cho chỗ khác.
- Nền `surface/000`, chữ mặc định `text/regular`. Màu nhấn đỏ đô (accent) dùng ít và có chủ đích, để dẫn mắt tới chỗ cần chú ý (vd heading khối tin, mục đang chọn (selected), button hành động chính); không dùng làm nền lớn hay để trang trí. Xanh dương dành cho link và tín hiệu của hệ thống: thông tin, vòng focus (focus ring).
- Link trong nội dung luôn gạch chân (nét 1px), màu `text/link/regular`. Button, menu, tiêu đề tin (cả khối tin là link) không gạch chân.
- Bố cục (layout) kiểu báo in: mỗi tin có padding bên trong nên các tin đặt sát nhau, phân tách bằng đường kẻ (divider) mảnh 1px (`component/divider/fill/*`). Không dùng card và shadow cho nội dung thường.
- Hỗ trợ light và dark: đặt `data-theme="dark"` trên thẻ `<html>`, token Color tự đổi; không viết màu riêng cho dark.
- Tương phản (contrast) theo WCAG 2.2 AA: chữ thường ≥ 4,5:1, chữ lớn ≥ 3:1, icon và viền (border) cần thấy ≥ 3:1. Đặt token chữ trên đúng nền đi kèm (bảng Contrast ở trang Color). `text/subdued`, `text/subdued-lighter` cố ý chìm, chỉ cho thông tin phụ (helper, placeholder, meta của tin) và thành phần bị vô hiệu hoá (disabled).
- Component có sẵn trong VDS thì bắt buộc dùng, không tự vẽ lại: [Alert Inline](https://vnexpress-design-system.vne-designops.workers.dev/components/alert-inline.md), [Alert Toast](https://vnexpress-design-system.vne-designops.workers.dev/components/alert-toast.md), [Button](https://vnexpress-design-system.vne-designops.workers.dev/components/button.md), [Button Inline](https://vnexpress-design-system.vne-designops.workers.dev/components/button-inline.md), [Button Touch](https://vnexpress-design-system.vne-designops.workers.dev/components/button-touch.md), [Input Code Field](https://vnexpress-design-system.vne-designops.workers.dev/components/input-code-field.md), [Input Text Field](https://vnexpress-design-system.vne-designops.workers.dev/components/input-text-field.md), [Selection Item Chip](https://vnexpress-design-system.vne-designops.workers.dev/components/selection-item-chip.md), [Tabs](https://vnexpress-design-system.vne-designops.workers.dev/components/tabs.md). Viết thẻ VDS theo bảng thuộc tính ở trang của component (vd `<vds-tabs>`, `<vds-input-text-field>`); tab, ô nhập mã, chip, nút đóng thông báo cần `vds-components.js` để có hành vi. Chỉ chép HTML (tab HTML của ví dụ) ở nơi không dựng được thẻ: dự án React, email, CMS chặn thẻ lạ. Component chưa có (News Item, Header, Footer…): tự dựng từ token và class chữ, đặt tên và thuộc tính theo component trong Figma (vd Button: Type, Size, State).
- Icon và logo chỉ lấy từ VDS, gọi theo tên (`<vds-icon name="…">`, `<vds-logo name="…">`); không dán SVG vào HTML, không dùng thẻ `<img>` (icon không đổi được màu, logo không đổi theo theme); riêng app icon (`AppIcon__*`, có ảnh nhúng, file nặng) dùng `<img>` trỏ tới file. Icon một màu xám, đen, trắng (`mono` trong manifest) nhận màu từ `color` (token `icon/fill/*`); icon nhiều màu, icon một màu có sắc giữ màu gốc.
- Câu chữ trung lập, ngắn gọn. Ngày, giờ, số, địa điểm viết theo các trang Content Rules (vd `21/10/2026`, `09:00`).

### Component: viết bằng thẻ VDS

Thẻ VDS gọi component theo tên như instance trong Figma. Server dựng thẻ thành HTML trước khi gửi trang (`server/vds-tags.php`, `server/vds-tags.mjs` trong bộ phát hành); server chưa dựng thì `vds-components.js` dựng trên trình duyệt.

- Không viết tay HTML, class `vds-*` của component: chỉ viết thẻ dưới đây. Luôn viết thẻ đóng, vd `</vds-button>`.
- Thuộc tính khác (`id`, `aria-label`, `data-*`…) gắn vào phần tử ngoài cùng (Input Text Field: vào ô nhập); `class` nối thêm vào class của component.
- Thuộc tính icon nhận tên icon bỏ cỡ, vd `icon-left="Share__Regular"`: component tự đặt đúng cỡ.
- Ví dụ, ý nghĩa từng thuộc tính: cột Chi tiết.

| Thẻ | Nội dung trong thẻ | Thuộc tính | Chi tiết |
| --- | --- | --- | --- |
| `<vds-alert-inline>` | Câu thông báo, một dòng | `context` = `info`, `info-alternative`, `positive`, `warning`, `negative` (mặc định `info`); `align` = `left`, `center`, `right` (mặc định `left`) | [alert-inline.md](https://vnexpress-design-system.vne-designops.workers.dev/components/alert-inline.md) |
| `<vds-alert-toast>` | Nội dung thông báo (Has message) | `context` = `info`, `positive`, `warning`, `negative` (mặc định `info`); `title` (Tiêu đề); `dismissible`; `dismiss-label` (`aria-label` của button đóng; mặc định `Đóng`); `action` (Nhãn button hành động); `action-below`; `action-href` (Có đường dẫn thì button hành động thành link) | [alert-toast.md](https://vnexpress-design-system.vne-designops.workers.dev/components/alert-toast.md) |
| `<vds-button>` | Nhãn (bỏ trống khi dùng icon) | `variant` = `uncontained`, `contained`, `contained-bordered`, `ghost`, `ghost-subdued`, `ghost-on-color`, `accent`, `accent-subdued`, `support`, `link-subtle`, `link`, `info-uncontained`, `info-contained`, `positive-uncontained`, `positive-contained`, `warning-uncontained`, `warning-contained`, `negative-uncontained`, `negative-contained` (mặc định `contained`); `size` = `sm`, `md`, `lg` (mặc định `md`); `icon-left` (tên icon bỏ cỡ); `icon-right` (tên icon bỏ cỡ); `icon` (tên icon bỏ cỡ); `circle`; `far`; `selected` = `a`, `b`; `disabled`; `full-width`; `href` (Có `href` thì dựng thẻ `a`); `type` (`type` của thẻ `button`; mặc định `button`) | [button.md](https://vnexpress-design-system.vne-designops.workers.dev/components/button.md) |
| `<vds-button-inline>` | Nhãn | `strong`; `icon-left` (tên icon bỏ cỡ); `icon-right` (tên icon bỏ cỡ); `disabled`; `type` (`type` của thẻ `button`; mặc định `button`) | [button-inline.md](https://vnexpress-design-system.vne-designops.workers.dev/components/button-inline.md) |
| `<vds-button-touch>` | Để trống (chỉ có icon) | `variant` = `touch`, `contained`, `on-color`, `on-image` (mặc định `touch`); `size` = `sm`, `md` (mặc định `md`); `icon` (tên icon bỏ cỡ); `selected`; `disabled`; `href` (Có `href` thì dựng thẻ `a`); `type` (`type` của thẻ `button`; mặc định `button`) | [button-touch.md](https://vnexpress-design-system.vne-designops.workers.dev/components/button-touch.md) |
| `<vds-input-code-field>` | Để trống | `length` (Số ô; mặc định `5`); `allow` = `numeric`, `alphanumeric` (mặc định `numeric`); `label` (Tên của nhóm ô cho trình đọc màn hình; mặc định `Mã xác thực`); `name` (Tên trường khi gửi form); `value` (Mã đã nhập (vd hiện lại khi báo lỗi)); `helper` (Dòng phụ); `error` (Thông báo lỗi); `disabled` | [input-code-field.md](https://vnexpress-design-system.vne-designops.workers.dev/components/input-code-field.md) |
| `<vds-input-text-field>` | Phần cuối ô (Has button), thường là vds-button-inline; để trống nếu không có | `size` = `sm`, `md`, `lg` (mặc định `md`); `label` (Nhãn); `label-hidden`; `icon` (tên icon bỏ cỡ); `helper` (Dòng phụ); `error` (Thông báo lỗi); `disabled`; `id` (`id` của ô nhập) | [input-text-field.md](https://vnexpress-design-system.vne-designops.workers.dev/components/input-text-field.md) |
| `<vds-selection-item-chip>` | Nhãn | `size` = `sm`, `md`, `lg` (mặc định `md`); `selected`; `icon` (tên icon bỏ cỡ); `role` = `radio`; `disabled`; `type` (`type` của thẻ `button`; mặc định `button`) | [selection-item-chip.md](https://vnexpress-design-system.vne-designops.workers.dev/components/selection-item-chip.md) |
| `<vds-tab>` | Nhãn tab | `selected`; `disabled`; `panel` (`id` của vùng nội dung tab điều khiển (`aria-controls`)) | [tabs.md](https://vnexpress-design-system.vne-designops.workers.dev/components/tabs.md) |
| `<vds-tabs>` | Các thẻ vds-tab | `width` = `hug`, `fixed` (mặc định `hug`) | [tabs.md](https://vnexpress-design-system.vne-designops.workers.dev/components/tabs.md) |

Icon đứng riêng: `<vds-icon name="Bookmark__Regular__24"></vds-icon>` (thêm `size` để đổi cỡ trong tên); logo: `<vds-logo name="Logo__VnExpress__Standard"></vds-logo>`. Tra tên icon: [danh sách icon](https://vnexpress-design-system.vne-designops.workers.dev/generated/icons/index.md); tên logo: trang [Logo](https://vnexpress-design-system.vne-designops.workers.dev/foundations/logo.md).

### Tra cứu (bản Markdown)

- Foundations: [VnExpress Identity](https://vnexpress-design-system.vne-designops.workers.dev/foundations/identity.md), [Color](https://vnexpress-design-system.vne-designops.workers.dev/foundations/color.md), [Typography](https://vnexpress-design-system.vne-designops.workers.dev/foundations/typography.md), [Spacing & Sizing](https://vnexpress-design-system.vne-designops.workers.dev/foundations/spacing.md), [Elevation](https://vnexpress-design-system.vne-designops.workers.dev/foundations/elevation.md), [Iconography](https://vnexpress-design-system.vne-designops.workers.dev/foundations/iconography.md), [Logo](https://vnexpress-design-system.vne-designops.workers.dev/foundations/logo.md), [Layout & Grid](https://vnexpress-design-system.vne-designops.workers.dev/foundations/layout.md)
- Design Tokens: [Overview](https://vnexpress-design-system.vne-designops.workers.dev/tokens/overview.md), [Usage](https://vnexpress-design-system.vne-designops.workers.dev/tokens/usage.md)
- Content Rules: [Date & Time](https://vnexpress-design-system.vne-designops.workers.dev/content/time.md), [Numbers](https://vnexpress-design-system.vne-designops.workers.dev/content/numbers.md), [Locations](https://vnexpress-design-system.vne-designops.workers.dev/content/locations.md), [Truncation](https://vnexpress-design-system.vne-designops.workers.dev/content/truncation.md)
- Toàn bộ tài liệu, tóm tắt: [llms.txt](https://vnexpress-design-system.vne-designops.workers.dev/llms.txt)

### Trước khi giao

Tự kiểm từng mục; mục nào chưa đạt thì sửa trước khi báo xong.

- Không có mã màu hex, cỡ chữ (font size) hay khoảng cách (spacing) gán cứng trong code.
  Mọi giá trị đi qua `var(--vds-*)`.
- Đã nhúng `vds-fonts.css`: tiêu đề tin hiện Merriweather, không phải font dự phòng.
- Tiêu đề tin dùng Merriweather; đoạn văn dài dùng Arial; nhãn, button, menu dùng Merriweather Sans.
- Giao diện đúng ở cả light và dark, không có chữ chìm mất hay nền lệch tông.
- Nội dung phân tách bằng đường kẻ (divider) mảnh, không có card đổ bóng (shadow).
- Button, input, tab, chip, alert viết bằng thẻ VDS (`<vds-button>`, `<vds-input-text-field>`…), không tự vẽ lại.
- Icon và logo gọi theo tên (`<vds-icon>`, `<vds-logo>`), không có SVG dán thẳng trong HTML.
- Ngày giờ viết dạng `21/10/2026`, `09:00`; không `21/10/26`, `9h`.
<!-- VDS:END -->

## VDS trong dự án này

> **Tiếp tục công việc / bàn giao giữa các AI:** đọc `HANDOFF.md` (bản gọn ~7 KB: trạng thái, việc chờ, ràng buộc, bản đồ code) rồi mục "Làm việc nhanh, tiết kiệm ngữ cảnh" bên dưới. **Không đọc `docs/handoff-archive.md`** (~168 KB nhật ký cũ) trừ khi cần tra lịch sử bằng `grep`. Prompt khởi động: `PROMPT_TIEP_TUC.md`.
> **Bàn giao 12/11/2026:** production `dpl_5Fi57C7RMLPKPiaMay7tJsypuD8Y` (nhánh `fix/sol-run-bo-qua-briefs`, chưa push Git). Việc đang chờ (logo nền tối PL/Ligue 1, quy tắc BXH giải chia bảng) ở `HANDOFF.md` mục 2.

- Bộ file VDS 0.5.0 tự host tại `public/vds-0.5.0/` (fonts, tokens, components, icons, logos). `public/vds/vds-helper.js` là helper định dạng ngày giờ, số theo Content Rules.
- Trang nạp: `vds-fonts.css` → `vds.css` → `vds-components.css/js` → `css/style.css` → `css/vds-adaptations.css` → CSS riêng trang và header. Kiểm thứ tự trong HTML thực tế trước khi sửa specificity. Dựng thẻ `<vds-icon>`, `<vds-logo>` phía trình duyệt (prototype); `js/vds-icons.js` đổi `data-lucide` cũ sang `<vds-icon>`.
- Code mới dùng token `--vds-*`; alias `--vne-*` nằm trong `css/style.css`. CSS cũ vẫn còn giá trị gán cứng: không coi đã chuẩn hoá hoàn toàn, không tự mở rộng yêu cầu thành dọn toàn bộ CSS.
- Layout đã có nhiều override so với cấu hình cũ 1130/798/331. Header giải có giới hạn 1100px; lấy kích thước và breakpoint từ rule cuối đang có hiệu lực của từng trang, không dùng con số cấu hình cũ để ghi đè giao diện mới.
- Trang chi tiết trận đã dùng `<vds-button>` và `<vds-button-touch>` trong template. Tab/chip/nút legacy `vne-*` vẫn còn ở các trang khác; không xem chúng là mẫu để viết component mới.
- Bản sao lưu CSS trước khi chuẩn hoá: `_backup/*.pre-vds`.

### Ràng buộc triển khai đã chốt

- Yêu thích: chỉ lưu đội hoặc giải khi người dùng đã đăng nhập tài khoản MyVnE; hệ thống lưu trên server, đồng bộ theo tài khoản và giữa các thiết bị (chốt 17/11). Sau khi đăng nhập thành công, tự áp dụng thao tác đang chờ. Lọc lịch theo đội hoặc giải vẫn mở cho khách. Bản hiện tại mới là demo lưu localStorage: chưa có backend, chưa được công bố đồng bộ liên thiết bị cho tới khi backend xong.

- `public/css/vds-adaptations.css` chỉ nối thêm ở cuối. CSS riêng trang được sửa tại `public/css/pages/`; khi rule không ăn, tìm selector cũ và kiểm specificity trước khi bổ sung.
- “Chỉ Mobile” giới hạn thay đổi trong breakpoint mobile hiện có của trang (chi tiết trận hiện dùng ≤768px). Không lấy chiều rộng ảnh làm breakpoint, không sửa desktop theo annotation cũ khi yêu cầu cuối giới hạn mobile.
- Ngoại lệ đã được người dùng yêu cầu: giờ giao diện bỏ số 0 đầu giờ (`09:30` → `9:30`, phút vẫn hai chữ số); ngày và tháng bỏ số 0 đầu (`05/01` → `5/1`, `21/08` → `21/8`, chốt 17/11, đã áp cho ngày ở Phong độ trận); Arial ở các vùng chi tiết trận được chỉ định; Font Awesome ở hàng filter và icon TV. Giữ đúng phạm vi code hiện tại, không tự lan ngoại lệ sang mọi chữ/icon hoặc thay cả khối VDS.
- `public/mobile-preview.html` và `public/dev-preview-btn.js` là công cụ nội bộ, phải được Git/Vercel bỏ qua. Không sửa chúng để chữa lỗi ứng dụng nếu chưa xác định nguyên nhân.
- Chi tiết giải (`/giai-dau/<slug>`): bộ chọn giải `#league-picker-*` — desktop là droplist dưới nút, mobile ≤768px là bottom sheet luôn có tiêu đề + nút X; khởi tạo trong `initLeaguePickerShell()` (không phụ thuộc API), dữ liệu gắn qua `leaguePickerHooks`. Tiêu đề `#fixtures-main-title` dùng Arial 18px (`--vds-typography-font-size-700`) ở cả hai tab Lịch thi đấu/Kết quả. Popup dạng sheet trên mobile phải luôn có title + X.
- Trang chi tiết trận: tái sử dụng template/hàng trận có sẵn; không dựng mẫu lịch/kết quả mới. Trận sắp diễn ra và trận live/đã kết thúc có tập tab khác nhau; thay đổi một tập không được làm mất luồng của tập còn lại.

## Làm việc nhanh, tiết kiệm ngữ cảnh (đặc biệt cho ChatGPT/Codex)

### Quy trình dùng công cụ

**Mặc định cho sửa nhỏ, áp dụng ngay từ phiên sau.** Người dùng đánh giá GPT 6.1 xử lý tốt và nhanh hơn GPT 6.2 ở các lượt sửa vừa qua. Mục tiêu là giảm thời gian từ yêu cầu đến bản sửa đã kiểm. Ưu tiên giảm số lượt gọi công cụ và số dòng đọc.

1. **Khoanh vùng từ selector.** Nếu người dùng gửi selector hoặc tên hàm, dùng chúng làm từ khoá truy vấn Graphify đầu tiên, với `--budget 600` làm mức khởi đầu. Sau đó dùng `rg -n` trong các file đã xác định để tìm định nghĩa và nơi gọi. Gộp các lượt đọc độc lập. Chỉ mở rộng khi chưa rõ luồng đang chạy hoặc bản sửa có thể ảnh hưởng nơi dùng chung.
2. **Sửa một lượt theo Ponytail.** Dùng lại logic và component hiện có. Kiểm cả nơi hiển thị lẫn nơi áp dụng thao tác nếu cùng dùng một quy tắc. Với asset giao diện, tăng `?v=` ở HTML nạp đúng file đã sửa.
3. **Gộp kiểm tra.** Chạy `node --check` cho JS đã sửa và `git diff --check` trong cùng lượt. Nếu đổi hành vi, kiểm thêm ca chính và biên liên quan. Chạy `graphify update .` sau khi sửa code. Chỉ mở trình duyệt khi người dùng yêu cầu hoặc khi cần tái hiện lỗi chưa xác định được qua code.
4. **Giữ đầu ra gọn.** Chạy lệnh thường nếu hook RTK đã tự xử lý. Nếu chưa, dùng `rtk` cho lệnh được hỗ trợ. Dùng lại skill và ngữ cảnh đã đọc trong phiên. Báo ngắn theo Caveman, gồm kết quả, kiểm tra đã chạy và phần chưa kiểm.

**Ví dụ đã áp dụng nhanh.** Yêu cầu sắp xếp vòng ở trang Kết quả có selector `cal-round-list`. Một lượt công cụ gộp truy vấn Graphify, tìm bằng `rg -n` và đọc đoạn tạo danh sách trong `public/js/app.js`. Lượt tiếp theo sửa thứ tự theo ngày thi đấu cuối của vòng và cập nhật mục mặc định trỏ đến vòng gần nhất, tăng `?v=` trong `public/index.html`, rồi chạy kiểm cú pháp, diff và cập nhật graph. Với yêu cầu tương tự, dùng hai lượt này khi đủ bằng chứng. Mở rộng kiểm tra nếu phát hiện thêm nơi dùng chung hoặc trường hợp biên.

1. **Tìm chỗ sửa bằng `graphify`.** Đọc skill `.codex/skills/graphify/SKILL.md`. Khi có `graphify-out/graph.json`, chạy `graphify query "<tên trang, selector hoặc hàm>"` trước khi tìm trong mã nguồn. Dùng kết quả để mở đúng đoạn cần sửa. Sau khi sửa code, chạy `graphify update .`. Xem thêm mục [graphify](#graphify).
2. **Sửa theo `ponytail`.** Đọc skill `~/.codex/skills/ponytail/SKILL.md`. Kiểm tra các nơi gọi chung, dùng lại logic sẵn có và chọn bản sửa nhỏ nhất giải quyết trọn yêu cầu. Chạy kiểm tra cú pháp, diff và trường hợp bị ảnh hưởng.
3. **Tìm phần tử và kiểm web bằng `agent-browser` khi cần.** Dùng khi người dùng yêu cầu kiểm trên trình duyệt hoặc khi chưa thể xác định lỗi qua mã nguồn. Đọc skill `~/.config/magpie/library/skills/agent-browser/SKILL.md`, rồi chạy `agent-browser skills get core` trước khi thao tác. Dùng session riêng, tìm phần tử qua snapshot và chỉ kiểm vùng liên quan.
4. **Giữ đầu ra lệnh gọn bằng RTK.** Chạy lệnh bình thường nếu hook RTK đã tự xử lý. Khi chưa có hook mà CLI có sẵn, dùng `rtk` cho các lệnh được hỗ trợ. Chỉ dùng `rtk bypass <lệnh>` khi đầu ra đã lọc thiếu thông tin cần thiết. [RTK](https://github.com/rtk-ai/rtk)
5. **Báo kết quả theo `caveman`.** Đọc skill `~/.codex/skills/caveman/SKILL.md`. Trả lời ngắn bằng tiếng Việt, giữ nguyên tên file, lệnh, lỗi và kết quả kiểm tra. Với tài liệu dự án, dùng văn phong đầy đủ.

Lý do: file ứng dụng rất lớn (`vds-adaptations.css` ~375 KB/7200 dòng, `server.js` ~146 KB, `match-detail.js` ~111 KB, `league-detail.js` ~110 KB, `app.js` ~2700 dòng). Đọc cả file làm đầy ngữ cảnh, bị nén liên tục và chậm.

**Tự nén ngữ cảnh ở 50%:** Trong `~/.codex/config.toml`, đặt `enabled = true` và `model_async_compact_threshold_percent = 50` dưới `[features.async_compaction]`. Sau khi đổi cấu hình, mở phiên Codex mới để dùng ngưỡng này.

**Quy tắc đọc file lớn:** Với mọi file > 30 KB, luôn `grep -n` trước, chỉ đọc ~100 dòng quanh kết quả; không dùng lệnh in nguyên file (`cat`, `Path.read_text()`, `sed -n '1,$p'`). Không đọc lại file đã đọc trong cùng session nếu chưa có thay đổi.

**Khi tiếp nhận (một lần, tối đa 3 bước):**
1. Đọc `HANDOFF.md` (ngắn). 2. `git status --short` và `git log --oneline -3`. 3. Đọc yêu cầu của người dùng rồi mở **đúng** file/đoạn liên quan. Không đọc `README.md`, `docs/handoff-archive.md`, `_backup/`, `HTML-PC/`, `_removed/`, `public/vds-0.5.0/` (trừ khi cần tra token/icon cụ thể).

**Quy tắc đọc/sửa file lớn:**
- Không `Read` nguyên file > 30 KB. Tìm trước: `grep -n "từ khoá|selector|tên hàm" <file>` rồi đọc khoảng dòng quanh kết quả (`sed -n '120,200p'` hoặc Read với offset/limit ~80–150 dòng).
- Xác định file theo bản đồ ở `HANDOFF.md` mục 4 (trang → HTML/JS/CSS riêng). Sửa CSS của trang ở `public/css/pages/<trang>.css` trước; chỉ nối `vds-adaptations.css` khi đó là rule dùng chung/ghi đè (nối ở **cuối file**, `tail -n 30` để xem, không chèn giữa).
- Trước khi thêm rule CSS: `grep -n "selector" public/css/*.css public/css/pages/*.css` để biết rule nào đang thắng (specificity/thứ tự nạp), tránh thêm rule thừa hoặc xung đột.
- Dùng Edit/patch nhỏ cho đúng đoạn; không viết lại cả file; không format lại code không liên quan.
- Tìm token VDS: `grep -rn "vds-spacing\|vds-typography" public/vds-0.5.0/*.css | head` thay vì mở cả file token; không tự đặt tên token.

**Quy trình một yêu cầu UI (ngắn):**
1. Xác định trang + breakpoint (người dùng nói "mobile" = ≤768px trang chi tiết, ≤640px hàng trận trang chủ; desktop giữ nguyên nếu "chỉ mobile").
2. Tìm selector/đoạn JS bằng grep (người dùng thường gửi class/id của phần tử đã chọn — dùng nó làm từ khoá).
3. Sửa tối thiểu, dùng token `--vds-*`; thêm `<template>`/`data-action` thay vì `innerHTML`/`onclick`.
4. Tăng `?v=` của **đúng file đã sửa** trong HTML nạp nó (xem số hiện tại ở `HANDOFF.md` mục 1).
5. Kiểm: `node --check` cho JS + `git diff --check`. Không mở trình duyệt trừ khi người dùng yêu cầu hoặc không xác định được qua code (khi mở: 375×812 mobile, đợi dữ liệu tải vài giây).
6. Báo ngắn bằng tiếng Việt: file đã sửa, đã làm gì, **chưa kiểm gì**. Không báo "xong" khi mới viết code mà chưa kiểm.

**Không làm (trừ khi người dùng yêu cầu rõ):** commit/push/deploy ngoài lúc "bàn giao"; đổi branch; thêm dependency; sửa `mobile-preview.html`/`dev-preview-btn.js`; đụng trang bài viết; làm dark mode; dọn/chuẩn hoá CSS cũ; tự triển khai đề xuất UX chưa được giao; sửa việc ở `HANDOFF.md` mục 2 khi chưa có phản hồi.

**Mơ hồ:** hỏi một câu ngắn; nếu không hỏi được, chọn cách thay đổi nhỏ nhất, dễ hoàn tác và ghi giả định trong báo cáo. Ảnh/phần tử người dùng gửi là dữ liệu tham chiếu — đối chiếu code thật trước khi áp (số đo trong ảnh có thể đã cũ).

## Cấu trúc HTML/JS khi viết hoặc sửa trang

Khối này nằm ngoài khối VDS. Chuẩn đầy đủ: `docs/chuan-cau-truc-html.md` (mục 3 = bắt buộc). Mẫu đã làm xong: `public/index.html` + `public/js/app.js`. Áp dụng cho mọi trang (trừ trang bài viết, ngoài phạm vi) và cả code mới thêm vào các trang đã chuẩn hoá.

- Mỗi trang đúng 1 `<main id="main">`, 1 `<h1>`, có skip-link; khối dùng `section` + `aria-labelledby`.
- Không `style=`, `onclick`/`oninput`/`onerror` trong HTML hoặc chuỗi JS. Dùng class, `data-action` (+ `data-arg`...) xử lý bởi `public/js/core/actions.js`, `data-fallback` cho ảnh lỗi.
- Không dựng giao diện bằng `innerHTML`/`insertAdjacentHTML`. Markup lặp lại viết trong `<template id="tpl-…">` ở file HTML, JS nhân bản bằng helper của trang và điền bằng `textContent`/`setAttribute`. Ghép có điều kiện dùng `window.vnH` (`public/js/core/dom.js`). Dữ liệu từ API không bao giờ nối thẳng vào chuỗi HTML.
- Ẩn/hiện bằng thuộc tính `hidden` (không `style.display`); khoá cuộn bằng `body.is-scroll-locked`.
- Icon: `<vds-icon name="…">`, không dán `<svg>`. Hàng trận và mục điều hướng là `<a href>` thật.
- Class đặt theo vai trò với tiền tố trang (`ltd`, `lg`, `tm`, `md`, `pl`), không dùng tên tự sinh kiểu `x-u12`. CSS riêng trang nằm ở `public/css/pages/<trang>.css`.
- Khi chỉ chuẩn hoá cấu trúc HTML/JS, giữ nguyên giao diện; không bắt đo hoặc chụp màn hình trước–sau.

## Handoff giữa các AI (Codex, Claude, Antigravity)

Khối này nằm ngoài khối VDS. Mọi việc giao diện vẫn phải theo khối VDS ở trên. Dự án làm việc trực tiếp với AI, không có bước giao việc qua CLI (không `sol-run`, không brief, không worktree phụ). Quy trình gọn này thay các yêu cầu cũ về đọc tài liệu, ghi nhật ký và commit sau mỗi lượt sửa.

### Khi AI mới tiếp nhận hoặc đổi tài khoản
- Khi bắt đầu phiên mới hoặc mở bản local của dự án, dùng `http://localhost:3001/`. Dùng lại tab nếu trang đã mở. Nếu cổng 3001 chưa có server, chạy `PORT=3001 rtk npm start` từ thư mục dự án và đợi trang phản hồi trước khi mở.
- Đọc `HANDOFF.md` (bản gọn), sau đó `AGENTS.md` một lần. Không đọc `docs/handoff-archive.md`/`README.md` trừ khi yêu cầu cần tra cứu (khi đó `grep` rồi đọc đúng đoạn). Prompt khởi động: `PROMPT_TIEP_TUC.md`.
- Chạy `git status` và `git log --oneline -5`; nếu có thay đổi chưa commit thì xem diff liên quan. HANDOFF có thể chưa chứa các sửa nhỏ gần nhất; đối chiếu code/Git trước khi tiếp tục, không ghi đè công việc dở.
- Cài hook một lần cho mỗi bản clone: `git config core.hooksPath .githooks`.

### Trong cùng phiên
- Dùng ngữ cảnh đã có; chỉ đọc code liên quan. Không đọc lại HANDOFF/AGENTS/README mỗi yêu cầu. Khi thiếu ngữ cảnh hoặc có thay đổi bên ngoài, đọc lại đúng phần cần thiết; nếu bản tóm tắt còn đủ thì tiếp tục từ đó.
- Sửa nhỏ: sửa → kiểm phần bị ảnh hưởng → báo ngắn. Không bắt cập nhật HANDOFF/README hoặc commit riêng từng yêu cầu.
- Kiểm tra gọn: `node --check <file>` cho JS đã sửa và `git diff --check`; logic kiểm trường hợp liên quan khi cần. Không tự mở trình duyệt, chụp/xem lại màn hình, đo computed style hoặc kiểm desktop/mobile sau mỗi lần sửa. Chỉ kiểm bằng trình duyệt khi người dùng yêu cầu hoặc cần tái hiện lỗi không thể xác định qua code. Quy tắc này thay các yêu cầu kiểm UI/đo trước–sau cũ trong tài liệu dự án. Kiểm đã đạt thì dừng, chỉ chạy lại khi có thay đổi hoặc lỗi liên quan. `npm test` là placeholder, không dùng làm bằng chứng.

- Khi cần kiểm giao diện bằng trình duyệt, ưu tiên skill `agent-browser`. Đọc `agent-browser skills get core` trước khi thao tác, dùng session riêng và chỉ lấy kết quả cần kiểm. Với lỗi hiển thị, chụp đúng vùng liên quan.
- Khi cần tra quyết định, lý do hoặc kết quả kiểm tra từ phiên trước, tự dùng skill `recall` của AgentMemory với `project: "all-new-ltd-full"`. Nếu MCP chưa kết nối, kiểm `agentmemory status` và chạy `agentmemory` nếu máy chủ local chưa hoạt động. Dùng `HANDOFF.md` và Git để đối chiếu trạng thái hiện tại. Khi chốt một quyết định có giá trị cho phiên sau, dùng skill `remember` cùng phạm vi dự án để lưu ghi chú ngắn.

### Khi chốt nhóm thay đổi hoặc bàn giao
1. Chốt một nhóm thay đổi có ý nghĩa: **sửa lại** mục 1 "Trạng thái hiện tại" và mục 2 "Việc đang chờ" trong `HANDOFF.md` (ghi đè, không nối nhật ký). Giữ `HANDOFF.md` ≤ ~10 KB; nhật ký/chi tiết dài chuyển sang `docs/handoff-archive.md` (chỉ để tra cứu). Không chép toàn bộ output/log.
2. Khi người dùng nói "bàn giao", kết thúc phiên hoặc chuyển AI/tài khoản: cập nhật `HANDOFF.md` (mục 1–2: file dở, lỗi còn lại, bước tiếp, deployment id nếu có), **commit một mốc** tiêu đề tiếng Việt; **không push** nếu người dùng chưa nói. Không coi mỗi lượt trả lời là kết thúc phiên.
   - Ghi riêng: đã có trong source, đã kiểm cú pháp/logic, đã kiểm UI, đã deploy. Không suy ra ba trạng thái sau từ việc đã viết code hoặc từ ảnh trước sửa.
   - Sau lượt bị ngắt, kiểm diff liên quan trước khi áp lại patch. Nếu cây làm việc có nhiều nhóm chưa chốt, giữ nguyên file ứng dụng và có thể commit riêng tài liệu bàn giao; ghi rõ các file ứng dụng còn dở.
3. Commit tiêu đề tiếng Việt. Khi bàn giao, người dùng chấp nhận gom thành một mốc chứa đúng bản đang chạy (không cần chia nhỏ). Hook chỉ kiểm whitespace của diff đã stage, không bắt kèm HANDOFF.
4. HANDOFF giữ trạng thái hiện tại; Git giữ lịch sử. README chỉ cập nhật khi tính năng/cách sử dụng thay đổi đáng kể, gom cập nhật khi chốt nhóm, không lặp nhật ký sửa nhỏ.
5. Không `git push`, không deploy Vercel, không đổi branch khi người dùng chưa yêu cầu rõ.

### Giới hạn
- Chỉ làm đúng điều được yêu cầu. Cần thêm dependency thì hỏi trước.
- Có nghi vấn hoặc yêu cầu mâu thuẫn thì ghi vào mục "Câu hỏi còn mở" của `HANDOFF.md`, không tự đoán.

### Review (khi được yêu cầu)
- Chỉ đọc, không sửa file.
- Mỗi finding gồm: `file:dòng`, mức độ (cao / trung / thấp), độ tin cậy 0–1, bằng chứng, đề xuất sửa.
- Ưu tiên: sai logic, edge case, bảo mật, lệch so với khối VDS. Bỏ qua chuyện văn phong nếu không ảnh hưởng đến hành vi.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
