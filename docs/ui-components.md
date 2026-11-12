# Danh mục thành phần dùng chung — khối Lịch thi đấu

Bản kiểm kê lần 1 (11/11/2026). Chỉ ghi lại hiện trạng, chưa sửa code.

- Số đo lấy từ trình duyệt (computed style): desktop 1440px, mobile 375px.
- Trang đo: trang chủ `/lich-thi-dau`, trang giải `/giai-dau/premier-league/lich-thi-dau`, trang đội `/doi-bong/psg-85/lich-thi-dau`.
- Trang đội đo khi cây làm việc còn sửa dở chưa commit ở `css/pages/team-detail.css`.
- Chưa đo: hàng trận đã có tỉ số ở trang giải và trang đội (lúc đo chỉ có trận sắp đá), trang chi tiết trận, trang cầu thủ, popup, bộ lọc, bảng xếp hạng.
- Cách dùng: sửa cột "Muốn" rồi giao cho AI theo tên thành phần. Ô "Muốn" để trống nghĩa là giữ nguyên.

## 1. Hàng trận

Selector chung: `.vne-match-row` (trang chủ thêm `.ltd-match`, trang giải `.lg-schedule-match`, trang đội `.tm-schedule-match`).
Template: `tpl-match-row`, `tpl-lg-match-row`, `tpl-tm-match-row`.

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Desktop: cao | 72px | 72px | 72px | |
| Desktop: padding | 8px 12px | 8px 12px | 8px 12px | |
| Mobile: cao | 79px | 79px | 79px | |
| Mobile: padding | 10px 4px 10px 12px | 10px 12px | 10px 12px | |
| Đường kẻ dưới | 1px, đen 6% | như trang chủ | như trang chủ | |
| Thẻ HTML | `div` chứa các link | cả hàng là `a` | cả hàng là `a` | |

## 2. Tên đội trong hàng trận

Selector chung: `.vne-team-name`.

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Font | Merriweather Sans | Merriweather Sans | Merriweather Sans | |
| Desktop | 16px/24px, đậm 600 | 16px/24px, đậm 600 | 16px/24px, đậm 600 | |
| Mobile | 15px/22.5px, đậm 400 | 15px/22.5px, đậm 400 | 15px/22.5px, đậm 400 | |
| Là link tới trang đội | có | không | không | |

## 3. Logo đội

Selector chung: `.vne-team-logo`.

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Desktop | 36×36 | 36×36 | 36×36 | |
| Mobile | **24×24** | 28×28 | 28×28 | |

## 4. Ô tỉ số / giờ đá

Selector chung: `.vne-score-box` (trận sắp đá thêm `.upcoming`), số: `.vne-score-num`.

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Giờ đá (sắp đá) | Arial 14px, đậm 600, xám | giống | giống | |
| Tỉ số (đã đá) | Arial 15px, đậm 700 | chưa đo | chưa đo | |
| Desktop: kích thước ô | 58×28, bo 4px | 58×28, bo 4px | 58×28, bo 4px | |
| Mobile: rộng ô giờ đá | 56px | 56px | 56px | |
| Mobile: rộng ô tỉ số | 44px | chưa đo | chưa đo | |

## 5. Cột trạng thái (giờ / KT / live)

Selector chung: `.vne-match-time-status`.

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Desktop: rộng | 88px | 88px | 88px | |
| Mobile | 50px, có hiện | ẩn | ẩn | |

## 6. Tiêu đề nhóm ngày

Mỗi trang một selector: `.ltd-schedule-day-header h2`, `.lg-day-header h3`, `.tm-day-header h3`.

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Font chữ | Merriweather Sans 18px/27px, đậm 700 | giống | giống | |
| Desktop: padding khối | 12px 0 | 16px 0 | 16px 0 | |
| Mobile: padding khối | 0 0 12px | 16px 0 | 16px 0 | |
| Đường kẻ dưới | không | 1px, đen 15% | 1px, đen 15% | |
| Cấp heading | `h2` | `h3` | `h3` | |

## 7. Tiêu đề chính của khối lịch

Selector: `#fixtures-main-title` (trang giải, trang đội). Trang chủ không có.

| Thuộc tính | Trang giải | Trang đội | Muốn |
|---|---|---|---|
| Font | Arial 18px, đậm 700 | Arial 18px, đậm 700 | |
| Line-height | 24.3px | 23.4px | |

## 8. Nút chọn ngày

Mỗi trang một selector: `.vne-date-item-btn` (trang chủ), `.lg-day-button` (trang giải, kèm `.vne-date-item-btn`), `.tm-day-button` (trang đội, kèm `.vne-date-item-btn` từ 11/11/2026).

| Thuộc tính | Trang chủ | Trang giải | Trang đội | Muốn |
|---|---|---|---|---|
| Font | Merriweather Sans 14px, đậm 700 | Merriweather Sans 14px, đậm 700 | Merriweather Sans 14px, đậm 700 | |
| Desktop: kích thước | 96×52 | 96×52 | 96×52 | |
| Desktop: padding | 8px 16px | 8px 12px | 8px 12px | |
| Bo góc | 4px | 4px | 4px | |
| Mobile: kích thước | 96×56, padding 2px 8px | 96×52 | 96×52 | |
| Đang chọn | chưa đo | nền đỏ đô, chữ trắng | nền đỏ đô, chữ trắng | |

## 9. Nút chọn vòng

| Thuộc tính | Trang giải | Trang đội | Muốn |
|---|---|---|---|
| Cách dựng | `<vds-button>` + `.lg-round-button` | `<button>` thường + `.vne-round-pill` | |
| Giá trị | chưa đo (không hiện lúc đo) | chưa đo | |

## Chỗ các trang đang lệch nhau

1. ~~Font trang đội~~ đã thống nhất về Merriweather Sans (11/11/2026, bỏ rule Arial toàn trang trong `css/pages/team-detail.css`).
2. **Nút chọn ngày:** trang đội đã khớp trang giải (11/11/2026). Trang chủ còn khác padding (8px 16px) và bản mobile (96×56, padding 2px 8px).
3. **Tiêu đề nhóm ngày:** trang chủ không có đường kẻ, padding khác hai trang còn lại.
4. **Logo mobile:** trang chủ 24px, hai trang kia 28px.
5. **Padding phải của hàng trận mobile:** trang chủ 4px, hai trang kia 12px.
6. **Cột trạng thái mobile:** trang chủ hiện, hai trang kia ẩn.
7. **Nút chọn vòng:** trang giải dùng thẻ VDS, trang đội dùng `<button>` tự dựng.
8. **Tên đội:** chỉ trang chủ là link tới trang đội.
