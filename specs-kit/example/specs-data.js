/* Specs mẫu cho example/index.html. Lấy từ Specs trang Lịch thi đấu thật, rút gọn. Định dạng: ../SCHEMA.md */
window.SPECS_DATA = {
  project: "Mẫu Specs Kit · Bóng đá",
  updated: "4/12/2026",
  pages: [
    {
      key: "lich", name: "Lịch thi đấu", match: "",
      readingGuide: [
        { key: "datebar", label: "Thanh ngày và bộ lọc", summary: "Lịch thi đấu mở ở Hôm nay. Thanh ngày tự chọn ô tương ứng khi cuộn.", related: ["modes", "calendar"] },
        { key: "calendar", summary: "Ba cách xem Ngày, Tuần, Vòng và cách thoát hộp.", related: ["datebar"] },
        { key: "row", summary: "Cách hiện giờ, tỷ số và trạng thái của một trận.", related: ["day"] }
      ],
      regions: [
        {
          key: "modes", id: "LTD-01", name: "Tab chế độ",
          sel: ".ex-modes", status: "ok",
          summary: "Chuyển giữa lịch sắp tới và kết quả đã có.",
          rule: {
            source: "Hai chế độ khai báo ở trang, dữ liệu theo /api/fixtures.",
            count: "2 tab.",
            order: "Lịch thi đấu, Kết quả.",
            display: "Hai tab rộng bằng nhau. Tab đang chọn có nền nhấn, ghim cùng thanh ngày.",
            states: ["Vào / hoặc /lich-thi-dau chọn Lịch thi đấu.", "Vào /ket-qua chọn Kết quả.", "Khi đổi tab, về cách xem Ngày và giữ bộ lọc đội hoặc giải."],
            navigation: "Mở /lich-thi-dau hoặc /ket-qua. Quay lại và Tiến tới khôi phục tab từ địa chỉ."
          },
          taskflow: [
            "Bấm tab còn lại.",
            "Trang cập nhật địa chỉ và tiêu đề, giữ bộ lọc rồi chọn Hôm nay hoặc ngày phù hợp gần nhất.",
            "Dùng Quay lại hoặc Tiến tới để về tab trước đó."
          ],
          acceptance: [
            { given: "Đang ở Lịch thi đấu, lọc giải Ngoại hạng Anh", when: "Bấm Kết quả", then: "Địa chỉ đổi thành /ket-qua, bộ lọc Ngoại hạng Anh vẫn còn" },
            { given: "Vừa chuyển sang Kết quả", when: "Bấm Quay lại của trình duyệt", then: "Tab Lịch thi đấu được chọn lại" }
          ],
          dev: [
            { label: "Template", text: "Hai thẻ <a href> trong .ex-modes, tab đang chọn có aria-current=\"page\"." },
            { label: "Breakpoint", text: "Không đổi giữa desktop và mobile." }
          ],
          related: ["datebar"]
        },
        {
          key: "datebar", id: "LTD-05", name: "Thanh ngày",
          sel: ".ex-datebar", status: "ok",
          rule: {
            source: "Các ngày có trận trong danh sách hiện hành, theo GMT+7.",
            count: "1 ô mỗi ngày có trận. Khi chưa lọc, có thêm ô Hôm nay nếu ngày đó trống.",
            order: [
              { label: "Lịch thi đấu", text: "Các ngày sắp tới nằm bên phải Hôm nay." },
              { label: "Kết quả", text: "Ngày mới nhất ở mép phải, ngày cũ dần về bên trái." }
            ],
            display: "Mỗi ô có nhãn ngày và ngày/tháng. Ô đang xem có nền nhấn. Nút lịch ở cuối dải.",
            states: [
              { label: "Ô Hôm qua", text: "Chỉ hiện nếu có kết quả và chưa đến 12:00 giờ Việt Nam của ngày hôm sau." },
              { label: "Từ 12:00", text: "Ẩn ô Hôm qua. Nếu đang chọn Hôm qua, chuyển sang Hôm nay." },
              { label: "Cuộn dọc", text: "Đổi ô chọn theo nhóm ngày đang đọc." },
              { label: "Cuộn ngang", text: "Desktop dùng mũi tên, mobile vuốt ngang." }
            ],
            navigation: "Chọn ngày để cuộn tới nhóm tương ứng. Nút lịch mở Tuỳ chọn xem."
          },
          taskflow: ["Bấm hoặc vuốt dải ngày để tìm mốc.", "Chọn một ô.", "Danh sách cuộn tới ngày tương ứng."],
          acceptance: [
            { given: "Lịch thi đấu, 10:00", when: "Mở trang, hôm qua có 3 trận đã đá", then: "Thấy ô Hôm qua bên trái Hôm nay" },
            { given: "Lịch thi đấu, 12:05", when: "Mở trang", then: "Không thấy ô Hôm qua" }
          ],
          dev: "Ô ngày là <button> có aria-pressed. Ngày tính theo GMT+7 ở phía trình duyệt.",
          related: ["calendar", "day"]
        },
        {
          key: "calendar", id: "LTD-12", name: "Tuỳ chọn xem (nút lịch)",
          sel: ".ex-cal-btn", status: "ok",
          rule: {
            source: "Ngày và tuần theo GMT+7. Giải và vòng từ /api/config.",
            count: "3 cách xem. Tuần có 6 mục.",
            order: "Ngày theo lưới thứ Hai đến Chủ nhật. Tuần từ tuần hiện tại đi tới.",
            display: [
              { label: "Thành phần", text: "Tiêu đề, nút X, ba tab Ngày, Tuần, Vòng và Đặt lại." },
              { label: "Desktop", text: "Hộp mở bên dưới nút lịch." },
              { label: "Mobile", text: "Hộp mở từ đáy màn hình, có tiêu đề và nút X." }
            ],
            states: ["Tab Vòng yêu cầu chọn giải trước.", "Nút lịch có dấu chọn khi đang xem khác Hôm nay.", "Đặt lại bị khóa ở mặc định."],
            navigation: "Cập nhật danh sách của tab hiện tại."
          },
          taskflow: {
            title: "Đổi phạm vi xem",
            start: "Bấm nút lịch để mở Tuỳ chọn xem",
            decision: "Chọn cách xem",
            branches: [
              { label: "Ngày", steps: ["Chọn ngày trên lưới tháng."] },
              { label: "Tuần", steps: ["Chọn tuần.", "Danh sách chuyển sang cả tuần."] },
              { label: "Vòng", steps: ["Chọn giải.", "Chọn vòng."], outcome: "Lọc theo giải và vòng" }
            ],
            finish: "Hộp đóng, danh sách trận cập nhật",
            alternatives: [
              { label: "Thoát hộp", text: "Bấm ngoài hộp, nhấn Esc hoặc nút X để đóng và giữ cách xem hiện tại." },
              { label: "Đặt lại", text: "Khi đang xem khác Hôm nay, bấm Đặt lại để về Hôm nay." }
            ]
          },
          acceptance: [
            { given: "Đang xem Hôm nay", when: "Mở nút lịch, chọn Tuần này", then: "Hộp đóng, danh sách hiện các trận cả tuần, nút lịch có dấu chọn" },
            { given: "Chưa chọn giải", when: "Mở tab Vòng", then: "Thấy yêu cầu chọn giải, chưa có danh sách vòng" },
            { given: "Mobile 375 px", when: "Mở nút lịch", then: "Hộp mở từ đáy, có tiêu đề Tuỳ chọn xem và nút X" }
          ],
          open: ["Tuần trong Kết quả có giới hạn bao nhiêu tuần về trước?"],
          related: ["datebar"]
        },
        {
          key: "day", id: "LTD-06", name: "Nhóm ngày",
          sel: ".ex-day", status: "sim",
          rule: {
            source: "Trận từ /api/fixtures, nhóm theo ngày GMT+7.",
            count: "Tất cả trận của ngày, chia theo giải.",
            order: "Giải theo mức ưu tiên cấu hình, trong giải theo giờ đá.",
            display: "Tiêu đề ngày, tên giải, các hàng trận phân tách bằng đường kẻ 1 px.",
            states: [
              { label: "Đang tải", text: "Hiện khung chờ thay hàng trận." },
              { label: "Rỗng", text: "Hiện “Chưa có trận trong ngày.” và nút về Hôm nay." },
              { label: "Lỗi", text: "Hiện “Không tải được lịch.” và nút Thử lại." }
            ],
            navigation: ""
          },
          ruleTable: {
            columns: ["Chế độ", "Ngày đầu", "Thứ tự ngày"],
            rows: [["Lịch thi đấu", "Hôm nay", "Tăng dần"], ["Kết quả", "Ngày mới nhất có kết quả", "Giảm dần"]]
          },
          dev: "Bản mẫu dùng dữ liệu cố định trong HTML.",
          related: ["row"]
        },
        {
          key: "row", id: "LTD-07", name: "Hàng trận",
          sel: ".ex-row", status: "ok",
          rule: {
            source: "Bản ghi trận từ /api/fixtures, giờ GMT+7.",
            count: "1 trận với 2 đội.",
            order: "Đội nhà trước đội khách. Giờ hoặc tỷ số ở giữa.",
            display: [
              { label: "Thành phần", text: "Logo hai đội, tên đội, giờ hoặc tỷ số, cột trạng thái." },
              { label: "Mobile", text: "Tên đội dài rút gọn bằng dấu ba chấm." }
            ],
            states: [
              { label: "Chưa đá", text: "Hiện giờ, ví dụ 21:00." },
              { label: "Đang đá", text: "Hiện phút. Tỷ số dùng màu nhấn." },
              { label: "Đã xong", text: "Hiện tỷ số và nhãn KT." },
              { label: "Hoãn hoặc hủy", text: "Hiện nhãn riêng, giữ giờ dự kiến nếu có." }
            ],
            navigation: "Tên đội mở trang đội. Phần còn lại mở trang trận."
          },
          acceptance: [
            { given: "Trận đã kết thúc 2-1", when: "Xem hàng trận", then: "Thấy 2 - 1 và nhãn KT" },
            { given: "Hàng trận bất kỳ", when: "Bấm tên đội nhà", then: "Mở trang đội, không mở trang trận" }
          ],
          dev: [{ label: "Template", text: "Hàng là <a href> trang trận; tên đội là link riêng." }]
        },
        {
          key: "rail", id: "RL-01", name: "Cột giải đấu",
          sel: ".ex-rail", status: "hidden",
          rule: {
            source: "Danh mục giải từ /api/config.",
            count: "Tối đa 10 giải, nút Xem thêm mở phần còn lại.",
            order: "Theo mức ưu tiên cấu hình.",
            display: "Desktop: cột trái. Mobile: chuyển thành dải chip ngang.",
            states: ["Giải đang lọc có dấu chọn.", "Ẩn ở ≤768 px trong bản mẫu."],
            navigation: "Chọn giải để lọc danh sách tại chỗ. Tất cả trận bỏ lọc."
          }
        }
      ]
    }
  ]
};
