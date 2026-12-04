# Định dạng `specs-data.js`

Một tệp JS gán `window.SPECS_DATA`. Viewer đọc tệp này. Viết tay hoặc để AI sinh. Không cần build.

```js
window.SPECS_DATA = {
  project: "Tên dự án",
  updated: "4/12/2026",               // ngày cập nhật Specs
  pages: [
    {
      key: "lich",                     // mã trang, không dấu
      name: "Lịch thi đấu",
      match: "^/($|lich-thi-dau)",     // regex (chuỗi) so với location.pathname; "" khớp mọi trang
      readingGuide: [                  // "Đọc trước": 3–6 vùng chính
        { key: "datebar", summary: "Một câu: đọc vùng này để nắm gì.", related: ["calendar", "filter-panel"] }
      ],
      regions: [ /* Region */ ]
    }
  ]
};
```

## Region

```js
{
  key: "datebar",                      // duy nhất trong trang; dùng cho ?spec=datebar
  id: "LTD-05",                        // mã đối chiếu với thiết kế/ticket
  name: "Thanh ngày",                  // tên hiển thị
  sel: ".ltd-datebar",                 // selector CSS của vùng
  status: "ok",                        // ok | sim | hidden | bug
  summary: "Một câu mục đích.",        // tuỳ chọn
  rule: {
    source: Text, count: Text, order: Text,
    display: Text, states: Text, navigation: Text
  },
  ruleTable: {                         // tuỳ chọn: so sánh theo tab/trạng thái
    columns: ["Trạng thái", "Tab hiện", "Tab mặc định"],
    rows: [["Sắp diễn ra", "Tổng quan, Đội hình", "Tổng quan"]]
  },
  taskflow: Taskflow,                  // tuỳ chọn
  acceptance: [                        // QC; ca đầu là ca chính
    { given: "…", when: "…", then: "…" }
  ],
  dev: Text,                           // DEV: selector, template, hàm, API, token
  open: Text,                          // câu hỏi còn mở
  related: ["calendar"]                // key vùng liên quan
}
```

## Text

Một trong ba dạng:

```js
"Câu ngắn."
["Ý một.", "Ý hai."]
[{ label: "Desktop", text: "Hộp mở dưới nút." }, { label: "Mobile", text: "Hộp mở từ đáy." }]
```

Có thể trộn chuỗi và `{label, text}` trong cùng mảng.

## Taskflow

Chuỗi đơn giản:

```js
taskflow: ["Bấm nút lịch.", "Chọn ngày.", "Danh sách cuộn tới ngày đó."]
```

Có điểm rẽ:

```js
taskflow: {
  title: "Đổi phạm vi xem",
  start: "Bấm nút lịch để mở Tuỳ chọn xem",
  decision: "Chọn cách xem",
  branches: [
    { label: "Ngày", steps: ["Chọn ngày trên lưới tháng."] },
    { label: "Vòng", steps: ["Chọn giải.", "Chọn vòng."], outcome: "Lọc theo giải và vòng" }
  ],
  finish: "Hộp đóng, danh sách cập nhật",
  alternatives: [{ label: "Thoát hộp", text: "Bấm ngoài, Esc hoặc X; giữ cách xem hiện tại." }]
}
```

`outcome` của nhánh thay `finish` cho riêng nhánh đó.

## Tương thích dự án VnExpress bóng đá

Viewer cũng đọc `window.VNE_SPECS` (định dạng cũ), `match` dạng `RegExp`. Các trường riêng của bản cũ (`terms`, `apiNotes`) bị bỏ qua.
