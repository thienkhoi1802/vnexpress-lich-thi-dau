/* Nguồn Specs theo vùng cho bảng trên trang và tài liệu HTML. */
(() => {
'use strict';

const resultsDateOrder = "Trong Kết quả, ngày mới nhất ở mép phải, ngày cũ dần về bên trái. Khi có ô Hôm nay, ô này ghim ở mép phải lúc cuộn ngang.";

const adRight = {
  source: "Khung giữ chỗ trong template, chưa nạp quảng cáo.",
  count: "1 ô 300 × 600.",
  order: "Đầu cột phải.",
  display: "Hiện “ADS (300×600)” trên desktop.",
  states: ["Ẩn ở ≤768 px."],
  navigation: ""
};

const leaguePicker = {
  source: "Giải đang xem và danh mục allLeagues từ /api/league-detail.",
  count: "1 giải đang xem và các giải còn lại trong danh mục 28 giải. Khi tìm, hiện các mục khớp.",
  order: "Giải đang xem đứng riêng. Các giải khác theo mức ưu tiên, thứ tự riêng trong cấu hình rồi đến tên tiếng Việt.",
  display: "Nút mũi tên cạnh tên giải mở danh sách có ô tìm, logo, tên và quốc gia. Giải đang xem có dấu chọn.",
  states: [
    { label: "Đang tải hoặc không tìm thấy", text: "Hiện phản hồi tương ứng trong danh sách." },
    { label: "Desktop", text: "Danh sách mở dưới nút." },
    { label: "Mobile", text: "Danh sách mở từ đáy, có tiêu đề và nút X." }
  ],
  navigation: "Chọn giải khác để mở Tổng quan của giải đó. Mục đang xem có dấu chọn và giữ nguyên trang."
};

const leagueScorers = {
  source: "topscorers từ /api/league-detail.",
  count: "Tối đa 5 cầu thủ.",
  order: "Theo thứ tự ghi bàn do nguồn trả.",
  display: [
    { label: "Thành phần", text: "Hạng, ảnh và tên cầu thủ, CLB, số bàn và nút Xem tất cả." },
    { label: "Tổng quan", text: "Khối nằm sau Bảng xếp hạng rút gọn." },
    { label: "Lịch và Kết quả", text: "Khối nằm sau quảng cáo trên desktop hoặc sau tin trên mobile." }
  ],
  states: ["Thiếu ID thì ẩn ảnh.", "Số bàn không hợp lệ hiện “Đang cập nhật”.", "Danh sách rỗng hiện “Đang cập nhật danh sách ghi bàn.” và ẩn Xem tất cả."],
  navigation: "Tên CLB mở trang đội. Xem tất cả mở bảng ghi bàn trong tab Bảng xếp hạng."
};

const leagueFilter = {
  source: "Ngày, tuần, vòng và các đội từ dữ liệu giải đang xem. Lịch và Kết quả giữ lựa chọn riêng.",
  count: "4 cách lọc. Tab Đội chọn được nhiều đội.",
  order: "Ngày, Tuần, Vòng, Đội. Lịch hướng tới các mốc sắp tới, Kết quả ưu tiên mốc mới nhất.",
  display: [
    { label: "Thành phần", text: "Tiêu đề, nút X, các tab và Đặt lại. Tab Đội có thêm Áp dụng." },
    { label: "Desktop", text: "Hộp mở dưới nút." },
    { label: "Mobile", text: "Hộp mở từ đáy màn hình." }
  ],
  states: [
    { label: "Ngày, Tuần hoặc Vòng", text: "Chọn xong áp dụng ngay." },
    { label: "Đội", text: "Chọn xong bấm Áp dụng. Khi có lựa chọn, hiện số đội và dải đội đang lọc." },
    { label: "Đặt lại", text: "Bị khóa khi bộ lọc ở mặc định." }
  ],
  navigation: "Cập nhật danh sách của tab đang mở."
};

const leagueRow = {
  source: "Bản ghi trận từ /api/league-detail, giờ GMT+7.",
  count: "1 trận với 2 đội.",
  order: "Đội nhà trước đội khách. Giờ hoặc tỷ số ở giữa trên desktop.",
  display: [
    { label: "Thành phần", text: "Logo hai đội, tên đội, giờ hoặc tỷ số và cột trạng thái." },
    { label: "Tên đội", text: "Dùng độ đậm 400 ở mọi trạng thái. Mobile có thể rút tên dài bằng dấu ba chấm." }
  ],
  states: [
    { label: "Chưa đá", text: "Hiện giờ cỡ 18 px. Nếu chưa rõ giờ, hiện nhãn tương ứng." },
    { label: "Đang đá", text: "Hiện phút hoặc nhãn giai đoạn. Tỷ số dùng màu nhấn." },
    { label: "Đã xong", text: "Hiện tỷ số và nhãn KT, với giờ đá cỡ 14 px bên dưới nhãn." },
    { label: "Đội dẫn hoặc thắng", text: "Tam giác cạnh tỷ số chỉ đội đó. Trận hòa không có tam giác. Nếu phân thắng bại bằng luân lưu, hiện tỷ số luân lưu và đánh dấu đội thắng." },
    { label: "Hoãn, hủy, tạm hoãn hoặc bỏ dở", text: "Hiện nhãn riêng và giữ giờ dự kiến nếu có." }
  ],
  navigation: "Tên đội mở trang đội. Phần còn lại mở trang trận."
};

const teamMiniStandings = {
  source: "Bảng của giải chính từ /api/team-detail.",
  count: "Tối đa 5 đội. Nếu đội đang xem dưới hạng 5, đưa đội đó vào hàng 5.",
  order: "Theo hạng, với ngoại lệ hàng cuối cho đội đang xem.",
  display: [
    { label: "Cột dữ liệu", text: "Hạng, logo và tên đội, số trận, điểm." },
    { label: "Đội đang xem", text: "Tô hàng tương ứng." },
    { label: "Xem thêm", text: "Nút nằm dưới bảng." }
  ],
  states: [
    { label: "Thiếu dữ liệu", text: "Ẩn khối nếu thiếu bảng hoặc bảng không có đội." },
    { label: "Tổng quan Mobile", text: "Đưa khối vào luồng tin." },
    { label: "Các tab khác", text: "Chỉ hiện khối trên desktop." }
  ],
  navigation: "Tên đội mở trang tương ứng. Xem thêm mở BXH của đội đang xem."
};

const teamFilter = {
  source: "Các ngày, tuần và vòng của đội từ dữ liệu trận. Lịch và Kết quả có phạm vi riêng.",
  count: "3 chế độ. Chọn một giá trị mỗi lần.",
  order: "Ngày, Tuần, Vòng. Lịch ưu tiên mốc sắp tới, Kết quả ưu tiên mốc mới nhất.",
  display: [
    { label: "Thành phần", text: "Tiêu đề, nút X, ba tab và Đặt lại." },
    { label: "Tab Tuần", text: "Mỗi tuần có khoảng ngày và số trận." },
    { label: "Desktop", text: "Hộp mở dưới nút." },
    { label: "Mobile", text: "Hộp mở từ đáy màn hình." }
  ],
  states: [
    { label: "Ngày", text: "Chọn được ngày khả dụng." },
    { label: "Tuần", text: "Tuần không có trận bị khóa." },
    { label: "Vòng", text: "Hiện thông báo khi không có dữ liệu." },
    { label: "Đặt lại", text: "Chỉ bật khi lựa chọn khác mặc định." }
  ],
  navigation: "Chọn xong cập nhật danh sách và đưa tiêu điểm về Bộ lọc."
};

const teamRow = {
  source: "Bản ghi trận từ /api/team-detail, giờ GMT+7.",
  count: "1 trận với 2 đội.",
  order: "Đội nhà trước đội khách. Giờ hoặc tỷ số ở giữa trên desktop.",
  display: leagueRow.display,
  states: leagueRow.states,
  navigation: "Tên đội mở trang đội. Phần còn lại mở trang trận."
};

const teamTabNews = {
  source: "Cùng nguồn tin ở Tổng quan của đội.",
  count: "Tối đa 30 tin.",
  order: "Tin đội, rồi tin giải chính, rồi tin còn lại.",
  display: "Ảnh, tiêu đề, đoạn mở đầu, thời gian và số bình luận mô phỏng. Desktop xếp lưới, mobile xếp từng hàng.",
  states: ["Rỗng báo chưa có tin liên quan.", "Tin dự phòng có thể thuộc môn thể thao khác."],
  navigation: "Bấm ảnh hoặc tiêu đề mở bài."
};

const teamUpcoming = {
  source: "Lịch còn lại từ /api/team-detail, lọc trận NS hoặc TBD có thời điểm sau hiện tại.",
  count: "Tối đa 3 trận.",
  order: "Giờ sớm trước.",
  display: "Tiêu đề Lịch thi đấu, ngày/tháng, tên hai đội ở độ đậm 400, giờ đá cỡ 18 px và Xem thêm.",
  states: ["Chỉ hiện desktop khi còn trận sắp tới."],
  navigation: "Tên đội mở trang đội. Hàng mở trận. Xem thêm mở Lịch thi đấu của đội đang xem."
};

const matchReminder = {
  source: "Tên hai đội, thời điểm bắt đầu và URL trận từ trang đang mở.",
  count: "1 nút, 2 cách tạo sự kiện dự kiến dài 2 giờ.",
  order: "Nút dưới đếm ngược. Trong hộp, Google Calendar trước, tải tệp sau.",
  display: [
    { label: "Thành phần hộp Nhắc lịch", text: "Tiêu đề, nút X, tên trận và ngày giờ." },
    { label: "Desktop", text: "Hộp mở giữa màn hình." },
    { label: "Mobile", text: "Hộp mở từ đáy màn hình." }
  ],
  states: ["Chỉ có khi trận chưa diễn ra và còn đếm ngược.", "Đến giờ thì nút tự ẩn."],
  navigation: "Mở trang tạo sự kiện Google Calendar ở tab mới hoặc tải tệp .ics. Người đọc xác nhận lưu trong ứng dụng lịch."
};

const headerSearchFlow = [
  "Mở tìm kiếm bằng kính lúp hoặc Ctrl/⌘ + K hay D.",
  "Chọn gợi ý hoặc nhập tên, viết tắt hay quốc gia. Nếu không khớp, sửa từ khóa.",
  "Chọn đội hoặc giải. Hộp đóng và trang áp dụng lựa chọn. Đóng bằng X hoặc Esc để giữ nội dung đang xem."
];

const accountFlow = [
  "Bấm Tài khoản.",
  "Nếu là khách, đăng nhập để hiện avatar. Nếu đã đăng nhập, mở menu và chọn quản lý yêu thích, Đăng xuất hoặc đóng menu.",
  "Đăng xuất kết thúc phiên demo và nút trở về biểu tượng tài khoản."
];

const authDialogFlow = [
  "Mở hộp từ Tài khoản hoặc bấm Đăng nhập để theo dõi.",
  "Với email, nhập địa chỉ hợp lệ, bấm Tiếp tục, nhập mật khẩu từ 6 ký tự và bấm Tiếp tục. Có thể chọn nhà cung cấp liên kết để vào phiên demo.",
  "Hộp đóng, avatar cập nhật và thao tác đang chờ được thực hiện. Nếu đóng trước khi hoàn tất, thao tác đó bị hủy."
];

const notificationsFlow = [
  "Bấm chuông để mở bảng.",
  "Đọc trạng thái rồi bấm lại chuông, bấm ngoài hoặc nhấn Esc để đóng."
];

const homeLiveFlow = {
  title: "Bật hoặc thoát bộ lọc LIVE",
  showSteps: true,
  branchOutcomes: true,
  start: "Đang xem Lịch thi đấu hoặc Kết quả",
  decision: "Bạn thao tác thế nào với bộ lọc LIVE?",
  branches: [
    { label: "Bấm LIVE khi đang tắt", steps: ["Trang về Hôm nay và gỡ bộ lọc đội, giải và nhóm yêu thích."], outcome: "Danh sách chỉ hiện trận đang đá." },
    { label: "Bấm lại LIVE khi đang bật", steps: ["Trang gỡ bộ lọc LIVE."], outcome: "Xem lại danh sách Hôm nay của tab hiện tại." },
    { label: "Chọn đội, ngày, tuần hoặc vòng khi LIVE đang bật", steps: ["Trang tắt LIVE và áp dụng lựa chọn."], outcome: "Danh sách hiện trận theo bộ lọc mới." }
  ],
  alternatives: [
    { label: "Mở rồi đóng Tuỳ chọn xem", text: "LIVE vẫn bật nếu chưa chọn giá trị." },
    { label: "Không có trận đang đá", text: "Trang hiện trạng thái rỗng của tab đang xem." }
  ]
};

const homeCalendarFlow = {
  start: "Bấm nút lịch để mở Tuỳ chọn xem",
  branches: [
    { label: "Ngày", steps: ["Chọn ngày trên lưới tháng.", "Cuộn tới ngày đó nếu đã có trong dải, hoặc mở riêng ngày đã chọn."] },
    { label: "Tuần", steps: ["Chọn tuần hoặc một ngày thuộc tuần.", "Danh sách chuyển sang phạm vi cả tuần."] },
    { label: "Vòng", steps: ["Chọn giải.", "Chọn một vòng để lọc theo giải và vòng."] }
  ],
  finish: "Hộp đóng, danh sách trận cập nhật",
  alternatives: [
    { label: "Thoát hộp", text: "Bấm ngoài hộp, nhấn Esc hoặc dùng nút × trên điện thoại để đóng và giữ cách xem hiện tại." },
    { label: "Đặt lại", text: "Khi đang xem khác Hôm nay, mở lại hộp và bấm Đặt lại để về Hôm nay và gỡ bộ lọc đang dùng." }
  ],
  title: "Đổi phạm vi xem",
  decision: "Chọn cách xem"
};

const railSettingsFlow = [
  "Bấm nút Quản lý đội yêu thích hoặc Xem thêm đội.",
  "Hộp Đội bóng mở. Tìm đội, lọc theo giải hoặc đổi danh sách yêu thích.",
  "Bấm X để về danh sách trận hoặc chọn đội để đóng hộp và lọc."
];

const followImpact = [
  { label: "Lưu yêu thích", text: "Đội và giải vào hai danh sách riêng. Bản demo dùng chung danh sách giữa các trang trong cùng trình duyệt." },
  { label: "Theo dõi đội", text: "Đội xuất hiện trong Đội yêu thích và được dùng khi bấm sao để lọc. Trên Lịch thi đấu và Kết quả, khi xem tất cả hoặc lọc một giải, nhóm Đội yêu thích hiện các trận phù hợp ở đầu ngày." },
  { label: "Theo dõi giải", text: "Giải được ưu tiên trong cột Giải đấu trên desktop và dải chip giải trên mobile." },
  { label: "Chủ động lọc", text: "Trên Lịch thi đấu và Kết quả, nếu chọn đội rồi chọn giải, bộ lọc chuyển sang giải vừa chọn. Chọn đội sau khi lọc giải sẽ chuyển sang đội vừa chọn." }
];

const teamFollowFlow = {
  title: "Cách thêm đội vào danh sách yêu thích",
  showSteps: true,
  showConnectors: true,
  decision: "Bạn đã đăng nhập?",
  start: "Bấm sao hoặc “Theo dõi”",
  branches: [
    { label: "Đã đăng nhập", steps: ["Trang lưu đội ngay."] },
    { label: "Chưa đăng nhập", steps: ["Chọn “Đăng nhập để theo dõi”.", "Đăng nhập thành công, trang tự lưu đội."] }
  ],
  finishIcons: [
    "Star__Regular__16",
    "Star__Filled__16"
  ],
  finish: "Sao rỗng chuyển thành sao đặc. Đội xuất hiện trong danh sách yêu thích.",
  alternatives: [
    { label: "Đóng hộp đăng nhập", text: "Quay lại nơi vừa bấm. Đội chưa được theo dõi." },
    { label: "Thông tin đăng nhập chưa hợp lệ", text: "Trang báo lỗi ngay tại bước đang nhập. Kiểm tra và thử lại." },
    { label: "Đội đã được theo dõi", text: "Bấm sao đặc hoặc “Bỏ theo dõi” để gỡ đội khỏi danh sách." }
  ]
};

const railLeaguesFlow = [
  "Bấm tên hoặc logo giải để xem trận của giải. Bấm lại để trở về danh sách trước khi lọc.",
  "Dùng mũi tên để mở Tổng quan giải, hoặc bấm sao để đổi theo dõi. Khách đăng nhập trước khi lưu.",
  "Giải đã theo dõi có thể sắp lại bằng kéo hoặc Alt + mũi tên lên/xuống."
];

const backFlow = [
  "Bấm mũi tên lên.",
  "Trang cuộn về đầu. Lịch/Kết quả hiện lại cụm điều khiển và giữ bộ lọc."
];

const leaguePickerFlow = {
  title: "Đổi giải đấu",
  decision: "Đã thấy giải cần chọn?",
  start: "Bấm mũi tên cạnh tên giải",
  branches: [
    { label: "Đã thấy", steps: ["Bấm tên giải trong danh sách"] },
    { label: "Chưa thấy", steps: ["Gõ tên giải hoặc quốc gia", "Bấm giải trong kết quả tìm"] }
  ],
  finish: "Trang Tổng quan của giải mới mở ra",
  alternatives: [
    { label: "Không tìm thấy giải phù hợp", text: "Sửa hoặc xóa từ khóa để tìm lại." },
    { label: "Bấm giải đang xem", text: "Danh sách vẫn mở và trang giữ nguyên giải." },
    { label: "Đóng bộ chọn", text: "Bạn vẫn ở trang giải đang xem." }
  ]
};

const stripFlow = [
  "Dùng mũi tên trên desktop hoặc vuốt ngang trên mobile để tìm thẻ.",
  "Bấm thẻ để mở trận, tên đội để mở đội, hoặc Xem thêm ở cuối dải để mở Lịch thi đấu."
];

const newsFlow = [
  "Khi có nhiều trang, bấm số trang hoặc nút trước/sau.",
  "Danh sách đổi và cuộn về đầu khối tin.",
  "Chọn tiêu đề hoặc ảnh để đọc bài tương ứng."
];

const fixturesFlow = [
  "Bấm một ngày có trận hoặc mở Bộ lọc.",
  "Chọn ngày để cuộn, hoặc áp dụng bộ lọc để cập nhật danh sách.",
  "Bấm tên đội hoặc hàng trận để mở trang chi tiết tương ứng."
];

const leagueFavoritesFlow = {
  title: "Lọc trận bằng nút ★",
  start: "Bấm ★ cạnh nút Bộ lọc ở tab Lịch thi đấu hoặc Kết quả.",
  decision: "Bạn đã theo dõi đội nào trong giải này?",
  branches: [
    { label: "Có", steps: ["Nếu sao chưa bật, lọc theo các đội yêu thích trong giải.", "Nếu sao đang bật, bỏ lọc theo đội."] },
    { label: "Chưa", steps: ["Mở Bộ lọc ở tab Đội.", "Chọn đội rồi bấm “Áp dụng”."] }
  ],
  finish: "Danh sách trận và thanh ngày cập nhật theo lựa chọn.",
  alternatives: [
    { label: "Chỉ theo dõi đội ở giải khác", text: "Nút ★ vẫn mở Bộ lọc ở tab Đội." },
    { label: "Muốn lưu đội yêu thích", text: "Bấm sao cạnh tên đội trong Bộ lọc. Khách cần đăng nhập để lưu đội." },
    { label: "Đang lọc theo ngày, tuần hoặc vòng", text: "Bật hoặc bỏ lọc đội vẫn giữ mốc thời gian đã chọn." }
  ]
};

const viewFlow = [
  "Bấm Bộ lọc trong Lịch thi đấu hoặc Kết quả.",
  "Chọn Ngày, Tuần hoặc Vòng để áp dụng ngay. Với Đội, chọn các đội rồi bấm Áp dụng.",
  "Hộp đóng và danh sách cập nhật. Đóng trước khi áp dụng giữ lựa chọn cũ. Đặt lại khôi phục mặc định."
];

const resultsFlow = [
  "Chọn ngày có kết quả hoặc mở Bộ lọc.",
  "Trang cuộn đến ngày đó hoặc cập nhật danh sách theo lựa chọn.",
  "Bấm tên đội hoặc hàng trận để mở chi tiết tương ứng."
];

const doiFixturesFlow = [
  "Bấm một ngày hoặc mở Bộ lọc.",
  "Trang cuộn đến ngày hoặc cập nhật danh sách. Chọn tên đội hoặc hàng trận để xem chi tiết.",
  "Nếu hết lịch, dùng nút Xem kết quả đã diễn ra để mở Kết quả."
];

const teamFilterFlow = {
  title: "Lọc lịch và kết quả của đội",
  showSteps: true,
  branchOutcomes: true,
  start: "Bấm Bộ lọc trong Lịch thi đấu hoặc Kết quả",
  decision: "Bạn muốn xem theo mốc nào?",
  branches: [
    { label: "Ngày", steps: ["Chọn một ngày đang bật trong lưới tháng."], outcome: "Danh sách hiện trận của ngày đã chọn." },
    { label: "Tuần", steps: ["Chọn tuần có trận, hoặc bấm “Chọn tuần khác trong lịch” để mở lưới tháng."], outcome: "Danh sách hiện trận của tuần đã chọn." },
    { label: "Vòng", steps: ["Chọn vòng có dữ liệu."], outcome: "Danh sách hiện trận của vòng đã chọn." }
  ],
  alternatives: [
    { label: "Đóng hộp trước khi chọn", text: "Giữ bộ lọc đang áp dụng." },
    { label: "Tuần không có trận", text: "Tuần bị khóa trong danh sách. Bạn vẫn có thể chọn tuần khác." },
    { label: "Bấm Đặt lại", text: "Về chế độ Ngày tại ngày đầu của dải." }
  ]
};

const doiResultsFlow = [
  "Bấm một ngày hoặc mở Bộ lọc.",
  "Trang cuộn tới ngày có kết quả hoặc cập nhật danh sách theo lựa chọn.",
  "Chọn tên đội hoặc hàng trận để xem chi tiết."
];

const squadFlow = [
  "Mở Đội hình, mặc định ở Tất cả.",
  "Chọn vị trí để lọc danh sách, rồi bấm Thống kê ở một hàng để mở chi tiết.",
  "Bấm lại để thu gọn hoặc chọn Tất cả để trở về đầy đủ."
];

const dockFlow = [
  "Chọn một tab đang có trong thanh chính hoặc thanh gọn.",
  "Địa chỉ và nội dung được cập nhật. Từ thanh gọn, trang cuộn đến đầu tab.",
  "Nếu mở URL tab cũ đang bị ẩn, trang chuyển đến tab thay thế theo trạng thái trận."
];

const datebarFlow = [
  "Mở Chia sẻ ở thanh ngày.",
  "Trên mobile có hỗ trợ, chọn đích trong bảng hệ điều hành. Với menu web, chọn mạng xã hội hoặc Sao chép liên kết.",
  "Mạng xã hội mở trang chia sẻ. Sao chép xác nhận khi thành công. Đóng bảng hoặc menu để về trang trận."
];

const matchReminderFlow = {
  title: "Thêm trận vào lịch",
  alternativesTitle: "Khi không thêm lịch",
  showSteps: true,
  branchOutcomes: true,
  start: "Bấm “Nhắc lịch”",
  decision: "Hộp “Thêm vào lịch” mở. Chọn thao tác:",
  branches: [
    { label: "Thêm vào Google Calendar", steps: ["Tab mới mở sự kiện đã điền sẵn.", "Kiểm tra rồi bấm “Lưu”."], outcome: "Sự kiện được lưu trong Google Calendar." },
    { label: "Thêm vào lịch", steps: ["Trình duyệt tải tệp .ics.", "Mở tệp bằng ứng dụng lịch và xác nhận thêm."], outcome: "Sự kiện được lưu trong ứng dụng lịch." },
    { label: "Đóng hộp (X hoặc Esc)", steps: [], outcome: "Quay về trang trận." }
  ],
  alternatives: [
    { label: "Trận đã đến giờ đá", text: "Nút Nhắc lịch tự ẩn. Nếu bấm trước khi giao diện kịp cập nhật, nút ẩn và hộp không mở." },
    { label: "Thoát trước khi lưu hoặc xác nhận", text: "Sự kiện chưa được thêm vào lịch." }
  ]
};

const timelineFlow = [
  "Khi có nhiều hơn 3 tình huống, bấm Chi tiết.",
  "Đọc thêm diễn biến. Bấm Thu gọn để trở về 3 mục đầu và đưa khối vào tầm nhìn."
];

function matchRowExample(key, title, text) {
  const path = `/specs-assets/match-row/${key}`;
  return { label: title, text, example: { title, desktop: `${path}-desktop.png`, mobile: `${path}-mobile.png` } };
}

const specTerms = {
  sao: {
    region: "chips",
    title: "Nút sao · Đội yêu thích trên Mobile",
    sections: [
      { title: "Quy tắc", items: [
        "Nếu đã theo dõi đội, bấm sao để lọc các trận của tất cả đội yêu thích. Khi đang lọc cả nhóm, bấm lần nữa để bỏ lọc đội.",
        "Khi đang lọc riêng một đội qua logo đội yêu thích, bấm sao để chuyển sang lọc cả nhóm.",
        "Nếu chưa theo dõi đội nào, bấm sao để mở phần quản lý Đội yêu thích."
      ] },
      { title: "Hiển thị", items: [
        "Nút sao nằm ngay sau Tất cả trên hàng lọc Mobile.",
        "Sao viền khi bộ lọc Đội yêu thích chưa hoạt động. Sao đặc trên nền nhấn khi lọc cả nhóm, sao đặc trên nền nhấn nhạt khi lọc riêng một đội qua logo đội yêu thích."
      ] }
    ]
  },
  API: "Địa chỉ mà trang gọi để lấy dữ liệu. API trong Specs trả dữ liệu dạng JSON để giao diện xử lý.",
  JSON: "Định dạng dữ liệu gồm các trường có tên, ví dụ recentForm chứa kết quả gần đây của hai đội.",
  BXH: "Bảng xếp hạng của một giải hoặc bảng đấu.",
  "T/H/B": "Thắng, hòa, bại. Mỗi ô ghi kết quả của một trận đối với đội đang xem.",
  LIVE: "Trận đang diễn ra. Các trạng thái như nghỉ giữa hiệp, hiệp phụ và đang đá luân lưu vẫn thuộc giai đoạn này.",
  TBD: "Chưa xác định giờ thi đấu. Hàng trận hiện --:-- thay cho giờ.",
  FT: "Trận kết thúc sau thời gian thi đấu chính thức.",
  AET: "Trận kết thúc sau hiệp phụ.",
  PEN: "Trận kết thúc sau loạt luân lưu.",
  "GMT+7": "Múi giờ Việt Nam. Ngày và giờ thi đấu trên trang được tính theo múi giờ này.",
  RSS: "Nguồn cấp tin có cấu trúc. Trang lấy các bài từ nguồn Thể thao VnExpress rồi lọc theo vùng đang xem.",
  HOT: "Danh sách đội gợi ý có sẵn trong trường hotTeams của API cấu hình.",
  Editor: "Công cụ biên tập. Với danh sách giải, BTV chỉ được chỉnh vị trí theo yêu cầu tích hợp.",
  MyVnE: "Tài khoản VnExpress. Việc đồng bộ đội và giải yêu thích theo tài khoản là yêu cầu tích hợp.",
  localStorage: "Bộ nhớ của trình duyệt trên thiết bị hiện tại, dùng để giữ lựa chọn của bản demo.",
  slug: "Phần tên trong đường dẫn giúp nhận diện trận, đội hoặc giải.",
  fallback: "Dữ liệu hoặc cách hiển thị dự phòng khi nguồn chính thiếu dữ liệu.",
  "Google Sheet": "Bảng dữ liệu do BTV cập nhật. Dự án dùng bảng này làm nguồn cho thông tin kênh phát sóng."
};
const specApiNotes = {
  "/api/config": "Trả cấu hình chung, gồm danh sách giải (leagues), danh sách đội gợi ý (hotTeams) và thông tin thời gian.",
  "/api/teams": "Trả danh mục đội bóng dùng cho tìm kiếm và chọn đội.",
  "/api/fixtures": "Trả lịch và kết quả trận. Tham số truy vấn xác định loại dữ liệu, ngày, giải hoặc đội cần lấy.",
  "/api/league-detail": "Trả thông tin giải, lịch và kết quả, bảng xếp hạng và dữ liệu liên quan của giải.",
  "/api/team-detail": "Trả thông tin đội, lịch và kết quả, bảng xếp hạng và dữ liệu liên quan của đội.",
  "/api/match-detail": "Trả dữ liệu trận theo ID, gồm hai đội, trạng thái và các phần như phong độ (recentForm), đội hình, thống kê và bảng xếp hạng.",
  "/api/news": "Trả danh sách tin và thông tin phân trang. Từng trang có thể lọc thêm tin theo trận, đội hoặc giải."
};
const specReferencePattern = new RegExp(
  `(/api/[a-z-]+(?:\\?[\\w=&{}%-]+)?|(?<![\\p{L}\\p{N}_])(?:${Object.keys(specTerms)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}_]))`,
  'gu'
);

function specApiHref(reference, pathname, fallbackId) {
  const [endpoint, query] = reference.split('?');
  const [, route, slug] = pathname.split('/');
  if (endpoint === '/api/match-detail') {
    const id = route === 'tran-dau' && slug?.match(/-(\d+)$/)?.[1] || fallbackId;
    if (id) return `${endpoint}?fixture_id=${id}`;
  }
  if ((endpoint === '/api/league-detail' && route === 'giai-dau' ||
       endpoint === '/api/team-detail' && route === 'doi-bong') && slug) {
    return `${endpoint}?slug=${encodeURIComponent(slug)}`;
  }
  return query && !query.includes('{') ? reference : endpoint;
}

window.VNE_SPECS = {
  updated: "26/11/2026",
  terms: specTerms,
  apiNotes: specApiNotes,
  referencePattern: specReferencePattern,
  apiHref: specApiHref,
  pages: [
    {
      key: "lich", name: "Lịch thi đấu · Kết quả · Live", match: /^\/($|lich-thi-dau|ket-qua|live)/,
      readingGuide: [
        { key: "match-order", summary: "Xem lịch theo ngày, thứ tự các khối và cách lọc lịch theo giải.", related: ["day", "featured", "favorite-group", "league-group", "row", "live-list", "schedule-feedback"] },
        { key: "results-order", summary: "Xem trận nào xuất hiện trong Kết quả và thứ tự hiển thị từ ngày mới đến ngày cũ.", related: [] },
        { key: "rail-leagues", summary: "Nắm phạm vi danh sách khi chọn một giải hoặc quay về Tất cả trận.", related: ["rail", "rail-all", "rail-league-row"] },
        { key: "datebar", label: "Thanh ngày và bộ lọc", summary: "Lịch thi đấu mở ở Hôm nay. Ô Hôm qua chỉ có trước 12:00 giờ Việt Nam nếu ngày đó có kết quả. Thanh ngày tự chọn ô tương ứng khi cuộn.", related: ["modes", "controls", "calendar", "chips", "filter-panel"] },
        { key: "rail-teams", summary: "Nắm luồng theo dõi, đăng nhập, sắp xếp đội và dùng danh sách yêu thích để lọc lịch.", related: ["rail-fav-head", "rail-team-row", "fav-manager", "fav-manager-login", "rail-settings", "rail-more-teams", "favorite-overflow", "toast"] }
      ],
      regions: [
        {
          key: "top-ad", id: "CH-10", name: "Quảng cáo Masthead",
          sel: ".ltd-top-ad", status: "ok",
          rule: {
            source: "Khung quảng cáo đặt sẵn trong template trang.",
            count: "1 khung.",
            order: "Trên thanh đầu trang.",
            display: "Trên mobile ≤768 px, hiện khung giữ chỗ Ads Masthead rộng hết màn hình, tỷ lệ 2:1.",
            states: ["Trên desktop, vùng ẩn.", "Trên mobile, khung cuộn cùng nội dung."],
            navigation: ""
          }
        },
        {
          key: "header", id: "CH-10", name: "Header",
          sel: ".ltd-site-header", status: "ok",
          rule: {
            source: "Template thanh đầu trang và phiên tài khoản demo.",
            count: "1 thanh, 3 tiện ích gồm Tìm kiếm, Tài khoản và Thông báo.",
            order: "Logo và điều hướng trước, tiện ích sau.",
            display: "Đầu trang có logo VnExpress, mục Thể thao và các tiện ích.",
            states: ["Logo thu gọn ở ≤640 px.", "Mục Thể thao ẩn ở ≤414 px.", "Khi cột lọc trái hiện trên trang Lịch/Kết quả, ô tìm desktop nhường chỗ cho cột lọc."],
            navigation: [
              { label: "Logo", text: "Mở trang chủ VnExpress." },
              { label: "Thể thao", text: "Mở /the-thao trên VnExpress." },
              { label: "Liên kết bóng đá", text: "Mở trang tương ứng." },
              { label: "Tìm kiếm, Tài khoản và Thông báo", text: "Mở hộp tương ứng." }
            ]
          }
        },
        {
          key: "header-search", id: "CH-11", name: "Tìm kiếm đội bóng, giải đấu",
          sel: ".ltd-header-search-mobile, .ltd-header-search-desktop", status: "ok",
          rule: {
            source: "Danh mục giải và đội từ /api/config, /api/teams và danh sách đội yêu thích.",
            count: "6 đội phổ biến và 6 giải ở trạng thái gợi ý thu gọn. Nhóm Đội của tôi theo dữ liệu đã lưu.",
            order: "Gợi ý theo nhóm Đội của tôi, Đội bóng phổ biến, Giải đấu. Kết quả tìm xếp theo mức khớp trong mỗi nhóm.",
            display: "Ô tìm hoặc nút kính lúp mở hộp có ô nhập, nhóm gợi ý, nút đóng và tùy chọn Xem tất cả / Thu gọn.",
            states: ["Tìm theo tên, tên khác, viết tắt hoặc quốc gia, bỏ qua dấu.", "Desktop ẩn ô này khi có cột lọc trái. ≤640 px mở từ đáy."],
            navigation: "Chọn đội hoặc giải để lọc ngay trong trang."
          },
          taskflow: headerSearchFlow
        },
        {
          key: "account", id: "CH-10", name: "Nút Tài khoản",
          sel: "[data-auth-account]", status: "ok",
          rule: {
            source: "Phiên đăng nhập demo của trình duyệt.",
            count: "1 nút, 1 bảng tài khoản khi mở.",
            order: "Trong cụm tiện ích đầu trang.",
            display: "Khách thấy biểu tượng tài khoản. Sau đăng nhập, nút hiện avatar hoặc chữ cái đầu của tên.",
            states: ["Khách mở hộp Đăng nhập / Tạo tài khoản.", "Phiên đã đăng nhập mở menu có tên, email, mục yêu thích và Đăng xuất."],
            navigation: "Đăng xuất giữ người đọc ở trang hiện tại. Mục Đội và giải yêu thích mở phần quản lý trên trang Lịch."
          },
          taskflow: accountFlow
        },
        {
          key: "auth-dialog", id: "AUTH-01", name: "Hộp đăng nhập",
          sel: "dialog.vne-auth[open] .vne-auth__body:not(:has(.vne-auth__intro))", status: "sim",
          rule: {
            source: "Thông tin nhập và hồ sơ mẫu, phiên lưu trong trình duyệt.",
            count: "2 màn cho đăng nhập email, mỗi màn 1 ô nhập. Có thêm lựa chọn đăng nhập liên kết mô phỏng.",
            order: "Email trước, mật khẩu sau. Lời mời theo dõi đứng trước màn email nếu mở từ sao theo dõi.",
            display: "Hộp có tiêu đề, nút đóng, ô nhập, nút Tiếp tục. Email và mật khẩu demo được điền sẵn.",
            states: ["Email sai định dạng làm nút Tiếp tục bị khóa.", "Mật khẩu dưới 6 ký tự báo lỗi.", "Đăng nhập liên kết hiển thị bước chờ rồi hoàn tất demo."],
            navigation: "Hoàn tất hoặc đóng sẽ quay về vùng mở hộp. Đăng nhập thành công áp dụng thao tác theo dõi đang chờ nếu có."
          },
          taskflow: authDialogFlow
        },
        {
          key: "notifications", id: "CH-10", name: "Thông báo",
          sel: ".ltd-header-notifications", status: "ok",
          rule: {
            source: "Nội dung trống khai báo trong template, chưa có nguồn thông báo.",
            count: "0 thông báo.",
            order: "—",
            display: "Bảng nằm dưới nút chuông và hiện “Chưa có thông báo.”",
            states: ["Mặc định đóng.", "Khi mở, nút chuông thể hiện trạng thái mở."],
            navigation: "Mở và đóng tại chỗ."
          },
          taskflow: notificationsFlow
        },
        {
          key: "footer", id: "CH-10", name: "Chân trang",
          sel: "footer.site-footer", status: "ok",
          rule: {
            source: "Danh mục liên kết và nội dung liên hệ trong template chân trang.",
            count: "1 chân trang. Số liên kết theo danh mục.",
            order: "Mục chuyên mục, ứng dụng và thông tin liên hệ theo thứ tự trong template.",
            display: "Hiện ở cuối trang.",
            states: ["Các nhóm liên kết sắp lại theo chiều rộng màn hình."],
            navigation: "Mở chuyên mục, trang tải ứng dụng hoặc liên kết liên hệ tương ứng."
          }
        },
        {
          key: "modes", id: "LTD-01", name: "Tab chế độ",
          sel: "#ltd-controls .ltd-mode-tabs", status: "ok",
          rule: {
            source: "Hai chế độ được khai báo ở trang, dữ liệu theo /api/fixtures.",
            count: "2 tab.",
            order: "Lịch thi đấu, Kết quả.",
            display: "Hai tab rộng bằng nhau. Tab đang chọn có nền đỏ đô và chữ trắng, ghim cùng thanh ngày.",
            states: ["Vào / hoặc /lich-thi-dau chọn Lịch thi đấu.", "Vào /ket-qua chọn Kết quả.", "Khi đổi tab, về cách xem Ngày và giữ bộ lọc đội hoặc giải.", "Nếu Hôm nay trống khi đang lọc, chọn ngày gần nhất theo chế độ."],
            navigation: "Mở /lich-thi-dau hoặc /ket-qua. Quay lại và Tiến tới khôi phục tab từ địa chỉ."
          },
          taskflow: [
            "Bấm tab còn lại.",
            "Trang cập nhật địa chỉ và tiêu đề, giữ bộ lọc đội hoặc giải rồi chọn Hôm nay hoặc ngày phù hợp gần nhất.",
            "Dùng Quay lại hoặc Tiến tới để về tab trước đó."
          ]
        },
        {
          key: "datebar", id: "LTD-05", name: "Thanh ngày",
          sel: ".ltd-controls .vne-date-nav-bar", status: "ok",
          rule: {
            source: "Các ngày có trận trong danh sách hiện hành, theo GMT+7.",
            count: "1 ô mỗi ngày có trận. Khi chưa lọc đội hoặc giải, có thêm ô Hôm nay nếu ngày đó trống.",
            order: [
              { label: "Lịch thi đấu", text: "Các ngày sắp tới nằm bên phải Hôm nay." },
              { label: "Kết quả", text: "Ngày mới nhất ở mép phải, ngày cũ dần về bên trái. Nếu có ô Hôm nay, ô này ghim ở mép phải khi cuộn ngang." }
            ],
            display: "Mỗi ô có nhãn ngày và ngày/tháng. Ô đang xem có nền nhấn. Nút lịch và LIVE ở cuối dải.",
            states: [
              { label: "Ô Hôm qua", text: "Trong cách xem ngày mặc định của Lịch thi đấu, chỉ hiện nếu có kết quả và chưa đến 12:00 giờ Việt Nam của ngày hôm sau." },
              { label: "Từ 12:00", text: "Ẩn ô Hôm qua và nhóm trận của ngày đó. Nếu đang chọn Hôm qua, chuyển sang Hôm nay." },
              { label: "Cuộn dọc", text: "Đổi ô chọn theo nhóm đang đọc." },
              { label: "Cuộn ngang", text: "Desktop dùng mũi tên, mobile vuốt ngang." },
              { label: "Khi bật LIVE", text: "Khóa các ngày khác." }
            ],
            navigation: "Chọn ngày để cuộn tới nhóm tương ứng. Nút lịch mở Tuỳ chọn xem."
          },
          taskflow: [
            "Bấm hoặc vuốt dải ngày để tìm mốc.",
            "Chọn một ô khả dụng.",
            "Danh sách cuộn tới ngày tương ứng. Khi cuộn tiếp, ô đang chọn đổi theo nhóm đang đọc."
          ]
        },
        {
          key: "live-filter", id: "LTD-05", name: "Nút lọc LIVE",
          sel: "#ltd-live-filter", status: "ok",
          rule: {
            source: "Trạng thái trận từ /api/fixtures và số trận đang đá hôm nay.",
            count: "1 nút lọc. Khi bật, chỉ còn trận đang diễn ra.",
            order: "Các trận vẫn xếp theo quy tắc của danh sách đang mở.",
            display: "Nút LIVE cạnh Tuỳ chọn xem. Có trận đang đá thì hiện chấm đỏ.",
            states: ["Khi bật, về Hôm nay, gỡ bộ lọc đội, giải và nhóm yêu thích, khóa các ô ngày khác.", "Desktop hiện dấu X.", "Danh sách rỗng nếu không có trận.", "Dữ liệu làm mới mỗi 45 giây khi trang đang hiện và hộp Tuỳ chọn xem đóng."],
            navigation: "Thao tác ở tab đang mở."
          },
          taskflow: homeLiveFlow
        },
        {
          key: "controls", id: "LTD-05", name: "Cụm điều khiển dính (timeline)",
          sel: "#ltd-controls", status: "ok",
          rule: {
            source: "Tab chế độ, thanh ngày, nút LIVE và bộ lọc của trang.",
            count: "1 cụm ghim.",
            order: "Tab và thanh ngày ở trên. Hàng lọc phía dưới khi có.",
            display: "Desktop ghim dưới header. Mobile ghim sát mép trên khi header cuộn đi.",
            states: ["Mobile cuộn xuống đủ 28 px thì ẩn hàng lọc.", "Cuộn lên đủ ngưỡng hoặc về đầu trang thì hiện lại."],
            navigation: "Bấm tab để mở chế độ tương ứng. Ngày và bộ lọc cập nhật danh sách tại chỗ."
          },
          taskflow: [
            "Chọn tab, bấm ô ngày hoặc mở bộ lọc trong cụm ghim.",
            "Sau khi đổi phạm vi, đọc nhóm trận tương ứng dưới thanh ghim. Cuộn xuống và lên để ẩn hoặc hiện lại hàng lọc trên mobile."
          ]
        },
        {
          key: "calendar", id: "LTD-12", name: "Tuỳ chọn xem (nút lịch)",
          sel: ".ltd-controls .vne-cal-wrap", status: "ok",
          rule: {
            source: "Ngày và tuần tính theo GMT+7. Số trận, giải và vòng lấy từ /api/fixtures và /api/config.",
            count: "3 cách xem. Tuần có 6 mục. Vòng có các vòng của giải đã chọn.",
            order: "Ngày theo lưới thứ Hai đến Chủ nhật. Tuần từ tuần hiện tại đi tới trong Lịch và lùi về trước trong Kết quả.",
            display: [
              { label: "Thành phần", text: "Tiêu đề, nút X, ba tab Ngày, Tuần, Vòng và Đặt lại." },
              { label: "Desktop", text: "Hộp mở bên dưới nút lịch." },
              { label: "Mobile", text: "Hộp mở từ đáy màn hình." }
            ],
            states: ["Tab Ngày hiển thị lưới tháng.", "Tab Tuần kèm số trận.", "Tab Vòng yêu cầu chọn giải trước.", "Nút lịch có dấu chọn khi đang xem khác Hôm nay.", "Đặt lại bị khóa ở mặc định."],
            navigation: "Cập nhật danh sách của tab hiện tại."
          },
          taskflow: homeCalendarFlow
        },
        {
          key: "chips", id: "LTD-08", name: "Hàng lọc đội và giải",
          sel: ".ltd-controls .ltd-filter-bar", status: "ok",
          rule: {
            source: "Danh mục /api/config và đội, giải đã theo dõi trong trình duyệt.",
            count: "Desktop ưu tiên 4 giải. Mobile hiện tối đa 10 giải và tối đa 3 logo đội yêu thích.",
            order: [
              { label: "Thứ tự chip", text: "Tất cả → sao → đội đang lọc → các giải → Giải khác hoặc dấu ba chấm." },
              { label: "Ưu tiên trên Mobile", text: "Giải yêu thích đứng trước, sau đó đến NHA, C1, V-League, La Liga và Serie A." }
            ],
            display: "Hàng chip dưới thanh ngày. Nút Bộ lọc ở mép phải, chip đang chọn có nền nhấn và dấu X.",
            states: ["Ẩn ở bố cục có cột lọc trái.", "Mobile vuốt ngang.", "Hàng lọc ẩn khi cuộn xuống, hiện khi cuộn lên.", "Nếu còn đội ngoài số logo hiển thị, có nút đếm."],
            navigation: [
              { label: "Chip đội hoặc giải", text: "Đổi hoặc bỏ bộ lọc tại chỗ." },
              { label: "Nút đếm", text: "Mở danh sách Đội yêu thích." },
              { label: "Nút Bộ lọc", text: "Mở hộp tìm và chọn." }
            ]
          },
          taskflow: [
            "Chọn Tất cả, chip đội hoặc chip giải. Muốn lọc các đội đã theo dõi, bấm sao. Sao mở hộp chọn nếu chưa có đội yêu thích.",
            "Danh sách cuộn tới ngày phù hợp và báo bộ lọc đang dùng.",
            "Bấm X trên chip hoặc Tất cả để bỏ lọc. Nút đếm mở danh sách đội còn lại, nút Bộ lọc mở hộp tìm."
          ]
        },
        {
          key: "favorite-overflow", id: "RL-04", name: "Hộp Đội yêu thích mở rộng",
          sel: "#ltd-favorite-overflow[open]", status: "ok",
          rule: {
            source: "Danh sách đội đã theo dõi trong trình duyệt.",
            count: "Toàn bộ đội yêu thích hiện có.",
            order: "Theo thứ tự đã lưu.",
            display: "Hộp từ đáy có tiêu đề “Đội yêu thích”, X, danh sách đội và nút Thêm & quản lý đội yêu thích.",
            states: ["Chỉ mở từ nút đếm khi hàng logo có đội chưa hiện."],
            navigation: "Chọn đội để đóng hộp và lọc lịch. Nút quản lý mở phần quản lý yêu thích."
          },
          taskflow: [
            "Bấm nút đếm cạnh logo đội.",
            "Chọn đội để lọc và đóng hộp. Chọn Thêm & quản lý đội yêu thích để mở phần quản lý, hoặc bấm X để thoát."
          ]
        },
        {
          key: "filter-panel", id: "LTD-08", name: "Hộp Bộ lọc",
          sel: "#ltd-team-filter[open]:not(.ltd-managing-favorites)", status: "ok",
          rule: {
            source: "Đội từ /api/teams, giải từ /api/config, sao từ danh sách theo dõi demo.",
            count: "Một danh sách đội và giải, thay đổi theo truy vấn và tab.",
            order: [
              { label: "Trước khi tìm", text: "Chia danh sách thành các nhóm gợi ý." },
              { label: "Khi nhập từ khóa", text: "Xếp kết quả theo mức khớp." }
            ],
            display: [
              { label: "Thành phần", text: "Ô tìm, danh sách, nút sao và liên kết Trang đội hoặc Trang giải." },
              { label: "Mobile", text: "Hộp Bộ lọc mở từ đáy màn hình." }
            ],
            states: ["Có thông báo đang tải, tải lỗi và không có kết quả.", "Theo dõi yêu cầu đăng nhập demo.", "Một số thao tác bỏ theo dõi hiện Hoàn tác."],
            navigation: "Bấm tên để lọc tại chỗ, bấm Trang đội hoặc Trang giải để mở chi tiết tương ứng."
          },
          taskflow: [
            "Mở Bộ lọc và tìm đội hoặc giải.",
            "Chọn tên để áp dụng bộ lọc, hoặc bấm Trang đội/Trang giải để chuyển trang. Bấm sao để đổi theo dõi, đăng nhập khi hệ thống yêu cầu.",
            "Đóng hộp để quay về danh sách trận. Khi có Hoàn tác, bấm trước khi thông báo tắt để khôi phục thay đổi."
          ]
        },
        {
          key: "rail", id: "RL-01", name: "Cột lọc trái",
          sel: "#ltd-rail", status: "ok",
          rule: {
            source: "Cấu hình giải, danh mục đội, dữ liệu trận của chế độ và mục đã theo dõi.",
            count: "1 cột. Tìm kiếm hiện tối đa 5 giải và 8 đội.",
            order: "Ô tìm, Tất cả trận hoặc Tất cả kết quả, Đội bóng, Giải đấu.",
            display: "Desktop đủ rộng có cột bên trái và ghim cùng thanh ngày. Ô tìm desktop trên header và hàng lọc dưới thanh ngày ẩn.",
            states: ["Khi tìm, cột đổi sang danh sách kết quả.", "Khi bỏ tìm, hiện lại danh sách thường."],
            navigation: "Bấm tên để lọc tại chỗ, mũi tên trong hàng để mở trang đội hoặc giải."
          },
          taskflow: [
            "Tìm hoặc chọn một đội hay giải trong cột trái. Danh sách đổi theo mục vừa chọn.",
            "Bấm Tất cả trận hoặc Tất cả kết quả để gỡ bộ lọc, hoặc bấm mũi tên ở hàng để mở trang chi tiết."
          ]
        },
        {
          key: "rail-search", id: "RL-01", name: "Tìm giải đấu, đội bóng",
          sel: "#ltd-rail > .ltd-rail-search", status: "ok",
          rule: {
            source: "Danh mục đội và giải từ các API sau.",
            sourceApis: ["/api/teams", "/api/config"],
            count: "Tối đa 5 giải và 8 đội.",
            order: "Nhóm Giải đấu trước Đội bóng. Trong mỗi nhóm, ưu tiên mức khớp.",
            display: "Ô tìm đầu cột có kính lúp và gợi ý phím /. Khi nhập, có nút xóa và danh sách kết quả.",
            states: [
              { label: "Nhóm không có kết quả", text: "Ẩn nhóm đó." },
              { label: "Đang tải", text: "Khi cả hai nhóm chưa có kết quả khớp và danh mục đội đang tải, hiện “Đang tải danh sách đội...”." },
              { label: "Không có kết quả", text: "Khi đã dừng tải và cả hai nhóm đều không khớp, hiện “Không tìm thấy giải hoặc đội phù hợp.” Sửa từ khóa để tìm lại hoặc bấm nút xóa để về danh sách ban đầu." },
              { label: "Đội vừa chọn", text: "Đứng đầu mục Đội bóng cho đến khi chọn đội khác hoặc tải lại." }
            ],
            navigation: "Chọn kết quả để lọc danh sách trận tại chỗ."
          },
          taskflow: [
            "Nhập tên đội hoặc giải vào ô tìm ở cột trái.",
            "Chọn kết quả bằng chuột hoặc Enter. Nếu không khớp, sửa từ khóa hoặc nhấn Esc để thoát.",
            "Cột trái trở về danh sách thường. Danh sách trận đổi theo mục đã chọn."
          ]
        },
        {
          key: "rail-all", id: "RL-01", name: "Tất cả trận",
          sel: "#ltd-rail-quick > .ltd-rail-item:first-child", status: "ok",
          rule: {
            source: "Tổng số trận theo ngày đang đọc, trên toàn bộ dữ liệu của chế độ.",
            count: "1 mục.",
            order: "Ngay dưới ô tìm của cột trái.",
            display: "Icon, nhãn Tất cả trận hoặc Tất cả kết quả, mũi tên, số trận và dòng phụ theo ngày.",
            states: ["Nền nhấn khi xem tất cả.", "Dòng phụ ẩn khi có trận đang đá."],
            navigation: "Bỏ mọi bộ lọc, đóng thông báo lọc và cuộn về Hôm nay tại tab hiện tại."
          },
          taskflow: [
            "Bấm Tất cả trận hoặc Tất cả kết quả.",
            "Trang gỡ bộ lọc, đóng thông báo lọc và cuộn về Hôm nay."
          ]
        },
        {
          key: "rail-fav-head", id: "RL-02", name: "Mục Đội bóng",
          sel: "#ltd-rail-quick > .ltd-rail-item.has-head-add", status: "ok",
          rule: {
            source: "Danh sách đội yêu thích đã lưu trong trình duyệt.",
            count: "1 tiêu đề nhóm và 1 nút quản lý.",
            order: "Trên danh sách Đội bóng.",
            display: "Icon sao, nhãn Đội bóng, nút Quản lý đội yêu thích.",
            states: ["Danh sách trống thì hiện “Bấm ★ để theo dõi đội” và khóa mục lọc.", "Có đội thì hiện mũi tên.", "Đang lọc nhóm hoặc đội trong nhóm có dấu chọn riêng."],
            navigation: "Bấm tiêu đề để lọc cả nhóm tại chỗ và giữ ngày. Nút lọc mở hộp quản lý."
          },
          taskflow: [
            "Khi đã theo dõi ít nhất một đội, bấm Đội bóng.",
            "Danh sách lọc cả nhóm và giữ ngày đang xem. Bấm Tất cả trận hoặc Tất cả kết quả để thoát."
          ]
        },
        {
          key: "rail-settings", id: "RL-04", name: "Nút lọc ở Đội bóng",
          sel: "#ltd-rail-quick .ltd-rail-head-settings", status: "ok",
          rule: {
            source: "Nút cố định của mục Đội bóng. Hộp nhận bộ lọc giải hiện tại nếu có.",
            count: "1 nút.",
            order: "Bên phải tiêu đề Đội bóng.",
            display: "Icon bộ lọc và nhãn khi rê chuột.",
            states: ["Khách vẫn mở được.", "Nếu đang lọc giải, hộp chọn sẵn giải đó để gợi ý đội."],
            navigation: "Mở Quản lý yêu thích tại tab Đội bóng."
          },
          taskflow: railSettingsFlow
        },
        {
          key: "rail-teams", id: "RL-02", name: "Đội bóng",
          sel: "#ltd-rail-fav-list", status: "ok",
          rule: {
            source: [
              { label: "Danh sách hiện tại", text: "Gồm đội đã theo dõi, đội vừa chọn qua tìm kiếm cột trái và đội gợi ý từ trường hotTeams." },
              { label: "Bản demo", text: "Lưu danh sách trong trình duyệt." },
              { label: "Yêu cầu tích hợp", text: "Lưu theo tài khoản MyVnE và đồng bộ qua máy chủ." }
            ],
            hotTeamsUrl: "/api/config#hotTeams",
            count: "Tối đa 5 hàng khi thu gọn. Mở rộng hiện đủ đội đã theo dõi.",
            order: [
              { label: "Đội vừa tìm", text: "Đưa lên đầu nếu cần chèn." },
              { label: "Đội đã theo dõi", text: "Giữ thứ tự người đọc đã sắp." },
              { label: "Đội gợi ý", text: "Lấy ngẫu nhiên từ HOT và bỏ mục trùng." }
            ],
            display: "Mỗi hàng có tên, logo, sao và mũi tên. Hàng đã theo dõi có tay nắm kéo.",
            states: [
              { label: "Chưa theo dõi đội nào", text: "Hiện đội gợi ý." },
              { label: "Hơn 5 đội yêu thích", text: "Có nút mở rộng hoặc thu gọn." },
              { label: "Đang đá", text: "Đội có dòng phụ." }
            ],
            navigation: "Bấm tên hoặc logo để lọc. Mũi tên mở trang đội. Xem thêm đội mở hộp quản lý."
          },
          taskflow: teamFollowFlow
        },
        {
          key: "rail-team-row", id: "RL-02", name: "Hàng đội bóng",
          sel: "#ltd-rail-fav-list .ltd-rail-item", status: "ok",
          rule: {
            source: "Danh mục đội, trạng thái theo dõi và trận đang đá của đội.",
            count: "1 đội mỗi hàng.",
            order: "Theo vị trí trong mục Đội bóng.",
            display: "Tên, logo, mũi tên và sao theo dõi.",
            states: ["Đang đá có dòng “Đang đá” và tên đối thủ.", "Sao đặc và tay nắm xuất hiện khi đã theo dõi.", "Sao rỗng và mũi tên hiện khi rê chuột hoặc đưa tiêu điểm vào hàng."],
            navigation: "Tên hoặc logo lọc trận của đội. Mũi tên mở trang đội tương ứng."
          },
          taskflow: {
            title: "Thao tác trên hàng đội bóng",
            showSteps: true,
            branchOutcomes: true,
            start: "Rê chuột hoặc đưa tiêu điểm vào hàng đội bóng ở cột trái.",
            decision: "Chọn thành phần nào trên hàng?",
            branches: [
              {
                label: "Tên hoặc logo đội",
                steps: ["Bấm để áp dụng bộ lọc đội."],
                outcome: "Danh sách trận cập nhật theo đội vừa chọn."
              },
              {
                label: "Mũi tên",
                steps: ["Bấm liên kết mở trang đội."],
                outcome: "Mở trang Tổng quan của đội."
              },
              {
                label: "Nút sao",
                steps: ["Sao rỗng: theo dõi đội. Nếu là khách, mở hộp đăng nhập rồi tự lưu sau khi đăng nhập thành công.", "Sao đặc: bỏ theo dõi đội."],
                outcome: "Trang cập nhật sao, danh sách Đội yêu thích và thông báo kết quả."
              }
            ],
            alternatives: [
              { label: "Đổi thứ tự đội đã theo dõi", text: "Kéo tay nắm sang vị trí mới hoặc dùng Alt + mũi tên lên/xuống trên hàng. Danh sách lưu và hiển thị theo thứ tự mới." },
              { label: "Bấm lại hàng đang lọc", text: "Hàng đội yêu thích quay về lọc cả nhóm. Hàng đội gợi ý bỏ lọc đội." },
              { label: "Đóng hộp đăng nhập", text: "Thao tác theo dõi đang chờ bị hủy." },
              { label: "Hoàn tác", text: "Bấm Hoàn tác trong thông báo để khôi phục trạng thái theo dõi trước đó." }
            ]
          }
        },
        {
          key: "rail-more-teams", id: "RL-04", name: "Nút Xem thêm đội",
          sel: "#ltd-rail-favs .ltd-rail-open", status: "ok",
          rule: {
            source: "Nút cố định dưới mục Đội bóng.",
            count: "1 nút.",
            order: "Sau danh sách đội.",
            display: "Nhãn “Xem thêm đội”.",
            states: ["Có cả khi chưa đăng nhập."],
            navigation: "Mở hộp Quản lý yêu thích ở tab Đội bóng."
          },
          taskflow: railSettingsFlow
        },
        {
          key: "fav-manager", id: "RL-04", name: "Popup \"Đội bóng\"",
          sel: "dialog[open] #ltd-fav-manager-panel", status: "ok",
          rule: {
            source: [
              { label: "Danh mục", text: "Lấy nhóm HOT từ /api/config và danh mục đội từ /api/teams." },
              { label: "Bản demo", text: "Lưu đội và giải đã theo dõi trong trình duyệt." },
              { label: "Yêu cầu tích hợp", text: "Đồng bộ qua tài khoản MyVnE." }
            ],
            count: "Danh sách đang theo dõi thu gọn còn 3 đội. Bộ chọn giải có Đề xuất và 28 giải.",
            order: "Đội đã theo dõi theo thứ tự người đọc sắp. Gợi ý lấy HOT trước, bổ sung theo danh mục đội ưu tiên và bỏ trùng.",
            display: "Tiêu đề, X, ô tìm, danh sách đã theo dõi và danh sách thêm mục. Hàng có logo, tên, sao và liên kết trang đội.",
            states: ["Khách có lời mời đăng nhập.", "Tài khoản trống có lời nhắc chọn đội hoặc giải.", "Từ 2 đội có gợi ý sắp xếp.", "Hơn 3 đội có Xem thêm.", "Tìm có thể chuyển nhóm nếu nhóm hiện tại không có kết quả."],
            navigation: [
              { label: "Tên đội hoặc giải", text: "Đóng hộp và lọc tại chỗ." },
              { label: "Xem thêm cạnh hàng", text: "Mở trang đội." },
              { label: "Chân hộp", text: "Có thể lọc cả nhóm hoặc đóng." }
            ]
          },
          taskflow: [
            "Mở Quản lý yêu thích. Chọn nhóm hoặc nhập từ khóa.",
            "Bấm sao để thêm hoặc bỏ mục. Khách đăng nhập trước. Mục đã theo dõi có thể kéo để sắp lại.",
            "Chọn một mục hoặc lọc đội yêu thích để cập nhật danh sách trận. Đóng hoặc Xong để về trang."
          ]
        },
        {
          key: "fav-manager-login", id: "RL-04", name: "Đăng nhập để theo dõi",
          sel: "dialog.vne-auth[open] .vne-auth__body", status: "ok",
          rule: {
            source: "Phiên demo và đội hoặc giải được chọn để theo dõi.",
            count: "1 lời mời cho thao tác đang chờ.",
            order: "Trước hộp nhập email.",
            display: "Tiêu đề theo ngữ cảnh đội hoặc giải, hai lợi ích, nút Đăng nhập để theo dõi và nút đóng.",
            states: ["Chỉ hiện khi khách bấm theo dõi.", "Nếu đang mở Quản lý yêu thích, hộp xuất hiện phía trên."],
            navigation: "Tiếp tục sang hộp đăng nhập. Đóng quay về vùng vừa bấm và hủy thao tác chờ."
          },
          taskflow: [
            "Bấm sao khi chưa đăng nhập.",
            "Bấm Đăng nhập để theo dõi và hoàn tất đăng nhập demo.",
            "Trang tự theo dõi mục đang chờ. Đóng trước khi hoàn tất sẽ hủy thao tác."
          ]
        },
        {
          key: "toast", id: "FAV-03", name: "Thông báo nhanh (toast)",
          sel: "#ltd-filter-toast:not([hidden]), #ltd-rail-toast:not([hidden]), #ltd-team-filter-toast:not([hidden]), #ltd-fav-manager-toast:not([hidden]), .vne-auth-toast:not([hidden])", status: "ok",
          rule: {
            source: "Kết quả thao tác lọc, theo dõi hoặc tài khoản từ trang hiện tại.",
            count: "1 thông báo tại vị trí của thao tác. Tự ẩn sau 3 giây.",
            order: "Thông báo mới thay thông báo trước tại cùng vị trí.",
            display: "Một câu ngắn và nút Đóng. Lọc lịch báo “Đang lọc theo …”.",
            states: ["Thêm, bỏ theo dõi hoặc bỏ tất cả đội có Hoàn tác ở những vùng hỗ trợ.", "Lỗi lưu và đăng nhập hoặc đăng xuất có nội dung tương ứng.", "Bỏ lọc đóng thông báo lọc."],
            navigation: "Đóng hoặc Hoàn tác tại chỗ."
          },
          taskflow: [
            "Sau thao tác có Hoàn tác, bấm nút trước khi thông báo tắt.",
            "Trang khôi phục mục và vị trí đã lưu. Nếu vừa bỏ đội cuối trong bộ lọc Đội yêu thích, khôi phục cả bộ lọc.",
            "Thông báo đóng. Nếu đóng, hết giờ hoặc bị thay, kết quả thao tác đã thực hiện được giữ."
          ]
        },
        {
          key: "rail-leagues", id: "RL-01", name: "Giải đấu (cột trái)",
          sel: "#ltd-rail-leagues", status: "ok",
          rule: {
            source: "Danh sách lấy từ trường leagues của API cấu hình.",
            leagueListUrl: "/api/config",
            count: "Hiển thị đầy đủ các giải API trả về. Cấu hình hiện có 28 giải.",
            order: [
              { label: "Giải yêu thích", text: "Đứng trước theo thứ tự người đọc đã sắp." },
              { label: "Các giải còn lại", text: "Đứng sau đường phân cách theo thứ tự cấu hình." },
              { label: "Quyền BTV", text: "Chỉ chỉnh vị trí từng giải trong Editor. Thứ tự này áp dụng cho nhóm sau đường phân cách. Tích hợp Editor đang chờ triển khai." }
            ],
            display: "Tiêu đề Giải đấu, nút quản lý và hàng có logo, tên, trạng thái, số trận, mũi tên và sao.",
            states: ["Ngày không có trận có thể hiện “Trận tới” hoặc “Gần nhất”.", "Giải đang lọc được đánh dấu.", "Không còn lịch sắp tới thì danh sách bên phải có thông báo và nút xem kết quả."],
            navigation: "Tên hoặc logo lọc tại chỗ, bấm lại bỏ lọc. Mũi tên mở trang giải."
          },
          taskflow: railLeaguesFlow
        },
        {
          key: "rail-league-row", id: "RL-01", name: "Hàng giải đấu",
          sel: "#ltd-rail-leagues > .ltd-rail-list > .ltd-rail-item", status: "ok",
          rule: {
            source: "Số trận theo ngày lấy từ dữ liệu lịch. Trạng thái sao lấy từ danh sách yêu thích. Tên và logo lấy từ",
            sourceApis: ["/api/config"],
            count: "1 giải mỗi hàng.",
            order: "Theo mục Giải đấu, giải yêu thích đứng trước.",
            display: "Logo, tên, dòng phụ, số trận, mũi tên, sao.",
            states: ["Ngày trống hiển thị mốc trận tới hoặc gần nhất khi có dữ liệu.", "Sao đặc khi đã theo dõi.", "Hàng đang lọc có nền nhấn."],
            navigation: "Tên hoặc logo lọc giải. Mũi tên mở Tổng quan của giải."
          },
          taskflow: railLeaguesFlow
        },
        {
          key: "match-order", id: "LTD-16", name: "Tab Lịch thi đấu",
          sel: "body:has(.ltd-mode-tab[data-title-mode=\"future\"][aria-current=\"page\"]) #matches-main-container", status: "ok", specPath: "/lich-thi-dau",
          rule: {
            source: "Lịch từ /api/fixtures?view=schedule&match_days=upcoming (nguồn lịch theo giải của VnExpress), cùng cấu hình giải và danh sách đội yêu thích.",
            count: [
              { label: "Số ngày", text: "Hiện tất cả ngày có lịch trong phạm vi dữ liệu." },
              { label: "Nhóm giải", text: "Khi thu gọn, hiện tối đa 5 trận." },
              { label: "Đội yêu thích và Trận nổi bật", text: "Hiện 7 trận đầu và giữ mọi trận đang đá." }
            ],
            order: [
              { label: "Theo ngày", text: "Xếp từ gần đến xa." },
              { label: "Trong mỗi ngày", text: "Hiện Đội yêu thích → Trận nổi bật → các nhóm giải. Mỗi trận chỉ xuất hiện một lần." },
              { label: "Thứ tự nhóm giải mặc định", text: "Theo cùng quy tắc với cột Giải đấu, lấy từ danh sách Editor." },
              { label: "Khi đã sắp xếp giải yêu thích", text: "Đưa các giải yêu thích lên đầu theo thứ tự đã lưu. Các giải còn lại theo thứ tự mặc định." },
              { label: "Trong lúc chờ Editor", text: "Lấy thứ tự mặc định từ cấu hình." }
            ],
            display: "Mặc định ở Hôm nay, các ngày sắp tới nằm phía dưới. Nhóm giải có logo, tên và Chi tiết.",
            states: [
              { label: "Hôm qua trước 12:00", text: "Khi xem Tất cả trận theo ngày, nhóm Hôm qua nằm phía trên nếu có kết quả và chưa đến 12:00 giờ Việt Nam của ngày hôm sau." },
              { label: "Từ 12:00", text: "Ẩn nhóm và ô Hôm qua trên Lịch thi đấu. Nếu đang xem nhóm này, chuyển về Hôm nay. Các trận vẫn xem được trong Kết quả." },
              { label: "Khi lọc một giải", text: "Tiêu đề giải đứng trước các nhóm phù hợp." },
              { label: "Ngày trống hoặc hết lịch", text: "Hiện thông báo." },
              { label: "Trạng thái hàng trận", text: "Đổi giữa giờ đá, tỷ số và nhãn hoãn hoặc hủy." }
            ],
            navigation: [
              { label: "Tên đội", text: "Mở trang đội." },
              { label: "Hàng trận", text: "Mở chi tiết trận." },
              { label: "Chi tiết", text: "Mở Tổng quan giải." },
              { label: "Xem thêm ở nhóm giải", text: "Mở Lịch thi đấu của giải tại trận thứ 6." }
            ]
          }
        },
        {
          key: "results-order", id: "LTD-16", name: "Tab Kết quả",
          sel: "body:has(.ltd-mode-tab[data-title-mode=\"past\"][aria-current=\"page\"]) #matches-main-container", status: "ok", specPath: "/ket-qua",
          rule: {
            source: "Kết quả từ /api/fixtures?view=results&match_days=all (nguồn lịch theo giải của VnExpress), cùng cấu hình giải và danh sách đội yêu thích.",
            count: [
              { label: "Số ngày", text: "Hiện tất cả ngày có kết quả trong dữ liệu." },
              { label: "Nhóm giải", text: "Khi thu gọn, hiện tối đa 5 trận." },
              { label: "Đội yêu thích và Trận nổi bật", text: "Hiện 7 trận đầu và giữ mọi trận đang đá." }
            ],
            order: [
              { label: "Theo ngày", text: "Xếp ngày mới đến cũ." },
              { label: "Trong mỗi ngày", text: "Hiện Đội yêu thích → Trận nổi bật → nhóm giải theo cấu hình. Mỗi trận chỉ xuất hiện một lần." }
            ],
            display: "Mặc định ở Hôm nay, hiện trận đã kết thúc và trận đang đá thuộc Hôm nay.",
            states: ["Chưa có trận hôm nay thì hiện “Hôm nay chưa có kết quả trận đấu.” Khi lọc giải, tiêu đề giải đứng trên các nhóm phù hợp."],
            navigation: [
              { label: "Tên đội", text: "Mở trang đội." },
              { label: "Hàng trận", text: "Mở chi tiết trận." },
              { label: "Chi tiết", text: "Mở trang giải." },
              { label: "Xem thêm ở nhóm giải", text: "Mở Kết quả của giải tại trận thứ 6." }
            ]
          }
        },
        {
          key: "day", id: "LTD-04", name: "Một ngày",
          sel: ".ltd-schedule-day", status: "ok",
          rule: {
            source: "Danh sách trận sau lọc, chia theo ngày thi đấu GMT+7.",
            count: "1 nhóm mỗi ngày đang hiển thị.",
            order: "Lịch từ sớm đến muộn. Kết quả từ mới đến cũ. Trong ngày dùng quy tắc của tab đang mở.",
            display: "Tiêu đề dạng “Hôm nay, 18/11/2026” hoặc “Thứ năm, 3/12/2026”, sau đó đến các nhóm trận.",
            states: ["Ở cách xem Ngày chưa lọc luôn có Hôm nay.", "Khi ngày hoặc phạm vi rỗng, hiện thông báo tương ứng."],
            navigation: "Bấm hàng để mở trận. Bấm tên đội hoặc Chi tiết giải để mở trang tương ứng."
          }
        },
        {
          key: "schedule-feedback", id: "LTD-04", name: "Trạng thái tải và rỗng",
          sel: "#matches-main-container .ltd-fixture-skeleton, #matches-main-container .ltd-schedule-empty, #matches-main-container .ltd-schedule-no-upcoming, #matches-main-container [data-action=\"retrySchedule\"]", status: "ok",
          rule: {
            source: "Trạng thái tải /api/fixtures, dữ liệu gần nhất và phạm vi lọc hiện hành.",
            count: "1 phản hồi cho trạng thái hiện tại.",
            order: "Thay danh sách trong lần tải đầu. Nếu còn dữ liệu cũ, thông báo nằm cạnh danh sách được giữ.",
            display: "Khung chờ ở dải ngày và danh sách.",
            states: ["Lỗi lần đầu có Thử lại.", "Lỗi làm mới cùng bộ lọc giữ dữ liệu cũ và báo chưa cập nhật được.", "Trống theo ngày báo phạm vi đang xem.", "Hết lịch của giải có tên giải và nút xem kết quả."],
            navigation: "Thử lại tải lại danh sách tại chỗ. Xem kết quả các trận đã diễn ra mở tab Kết quả và giữ giải đang lọc."
          },
          taskflow: [
            "Khi lỗi tải hiện Thử lại, bấm để tải lại cùng phạm vi.",
            "Nếu tải thành công, hiện danh sách hoặc thông báo rỗng tương ứng. Nếu giải hết lịch, bấm Xem kết quả các trận đã diễn ra để mở Kết quả của giải."
          ]
        },
        {
          key: "featured", id: "CH-05", name: "Trận nổi bật",
          sel: ".ltd-featured-group", status: "ok",
          rule: {
            source: "Trận có ít nhất một trong 70 đội thuộc Danh sách Quan tâm và chưa xuất hiện trong Đội yêu thích.",
            featuredTeamsList: true,
            count: "Mặc định 7 trận đầu, cộng mọi trận đang đá nếu bị cắt. Mở rộng hiện toàn bộ khối.",
            order: [
              { label: "Vị trí trong ngày", text: "Đứng sau Đội yêu thích và trước các nhóm giải." },
              { label: "Trận đang đá", text: "Xếp đầu. Trận bắt đầu muộn hơn đứng trước." },
              { label: "Các trận còn lại", text: "Xếp theo giờ tăng dần." }
            ],
            display: "Tiêu đề Trận nổi bật, biểu tượng lấp lánh, các hàng trận. Khi xem tổng hợp, hàng chưa kết thúc có tên giải.",
            states: ["Ẩn nếu không có trận phù hợp.", "Khi lọc một giải, nằm dưới tiêu đề giải.", "Có hàng bị ẩn mới hiện Xem thêm N trận và Thu gọn."],
            navigation: "Tên đội mở trang đội. Hàng mở chi tiết trận. Xem thêm mở danh sách tại chỗ."
          },
          taskflow: [
            "Khi có trận bị ẩn, bấm Xem thêm N trận.",
            "Khối mở hết và nút đổi thành Thu gọn.",
            "Bấm Thu gọn để trở về số hàng mặc định; trận đang đá vẫn hiện."
          ]
        },
        {
          key: "live-list", id: "LTD-01", name: "Danh sách trận Live",
          sel: "body.ltd-live-mode #matches-main-container", status: "ok", specPath: "/live",
          rule: {
            source: "/api/fixtures với chế độ Live và lịch sắp đá hôm nay. Dữ liệu mô phỏng chỉ có trên localhost.",
            count: "Các trận đang đá hôm nay và các trận chưa đá hôm nay khớp bộ lọc. Mỗi trận xuất hiện một lần.",
            order: [
              { label: "Trong mỗi phần", text: "Đội yêu thích → Trận nổi bật → các trận còn lại. Mỗi trận còn lại có một nhóm kèm tên giải." },
              { label: "Phần đang đá", text: "Trận bắt đầu muộn hơn đứng trước." },
              { label: "Phần sắp diễn ra", text: "Trận bắt đầu sớm hơn đứng trước." }
            ],
            display: "Ẩn thanh ngày. Hàng trực tiếp hiện hai đội, tỷ số, phút hoặc trạng thái. Khối “Các trận sắp diễn ra” đứng sau.",
            states: ["Không có trận live thì hiện thông báo tương ứng.", "Nếu có lịch hôm nay vẫn hiện khối sắp diễn ra.", "Không có lịch hôm nay thì ẩn khối này.", "Làm mới mỗi 30 giây khi trang đang hiện."],
            navigation: "Tên đội mở trang đội, hàng mở trang trận."
          },
          taskflow: [
            "Mở trang Live để đọc danh sách đang đá hoặc thông báo rỗng.",
            "Nếu có trận sắp diễn ra hôm nay, đọc tiếp khối bên dưới.",
            "Chọn một hàng để mở chi tiết trận."
          ]
        },
        {
          key: "favorite-group", id: "LTD-06", name: "Nhóm đội yêu thích",
          sel: ".ltd-fav-group", status: "ok",
          rule: {
            source: "Trận có ít nhất một đội đã theo dõi trong trình duyệt.",
            count: "Mặc định 7 trận đầu và mọi trận đang đá. Xem thêm mở toàn bộ. Mỗi trận chỉ hiện một lần.",
            order: [
              { label: "Vị trí", text: "Đầu ngày." },
              { label: "Bản đang chạy", text: "Lịch và Kết quả xếp trận theo giờ tăng dần." },
              { label: "Yêu cầu còn chờ", text: "Đưa trận LIVE lên đầu và xếp trận bắt đầu muộn hơn trước như ở Trận nổi bật." }
            ],
            display: "Tiêu đề Đội yêu thích có sao và danh sách trận. Hàng chưa kết thúc khi xem tổng hợp ghi tên giải.",
            states: ["Chỉ hiện khi xem tổng hợp hoặc lọc một giải và có trận phù hợp.", "Khi lọc giải, nằm dưới tiêu đề giải."],
            navigation: "Tên đội mở trang đội. Hàng mở chi tiết trận."
          },
          taskflow: [
            "Khi khối có trận bị ẩn, bấm Xem thêm để mở toàn bộ.",
            "Bấm Thu gọn để trở về số hàng mặc định. Trận đang đá vẫn hiện."
          ]
        },
        {
          key: "league-group", id: "LTD-06", name: "Nhóm giải",
          sel: ".vne-league-group:not(.ltd-featured-group, .ltd-fav-group)", status: "ok",
          rule: {
            source: "Trận của giải và tên, logo, thứ tự giải từ /api/config.",
            count: "Tối đa 5 trận mỗi nhóm giải trong Lịch và Kết quả. Có trận thứ 6 mới hiện Xem thêm.",
            order: "Nhóm giải theo cấu hình. Trong mỗi nhóm, trận đang đá trước, rồi theo giờ tăng dần. Khi lọc đội, trận của đội đã theo dõi được ưu tiên.",
            display: "Đầu nhóm có logo, tên giải, vòng nếu có và Chi tiết. Tiêu đề giải ghim dưới thanh điều khiển khi cuộn.",
            states: ["Các hàng đổi theo trạng thái trận.", "Nhóm trống ẩn."],
            navigation: [
              { label: "Logo, tên giải hoặc Chi tiết", text: "Mở Tổng quan giải." },
              { label: "Xem thêm", text: "Mở Lịch thi đấu hoặc Kết quả của giải tùy tab đang xem và tới trận thứ 6." },
              { label: "Thiếu trận thứ 6", text: "Trang cuộn tới ngày tương ứng." }
            ]
          }
        },
        {
          key: "row", id: "CH-02", name: "Hàng trận",
          sel: ".vne-match-row", status: "ok",
          rule: {
            source: "Bản ghi trận từ /api/fixtures, giờ GMT+7.",
            count: "1 trận với 2 đội.",
            order: "Đội nhà trước đội khách. Giờ hoặc tỷ số ở giữa trên desktop, tỷ số cạnh từng đội trên mobile.",
            display: [
              { label: "Thành phần", text: "Logo, tên đội, giờ hoặc tỷ số, nhãn trạng thái và mũi tên." },
              { label: "Tên giải", text: "Khi xem tổng hợp, hàng chưa kết thúc trong Đội yêu thích hoặc Trận nổi bật có thêm tên giải." }
            ],
            states: [
              matchRowExample("upcoming", "Trận chưa đá", "Hiện giờ đá. TBD hiện “--:--”."),
              matchRowExample("live", "Trận đang đá", "Hiện phút thi đấu hoặc nhãn Đang đá, Nghỉ giữa hiệp, Hiệp phụ, Nghỉ trước hiệp phụ, Đá luân lưu, Tạm ngưng."),
              matchRowExample("finished", "Trận kết thúc", "Hiện KT và tỷ số. Nếu có luân lưu, hiện điểm từng đội."),
              matchRowExample("awarded", "Xử thắng/thua và Bỏ cuộc", "Mỗi trạng thái có nhãn riêng."),
              matchRowExample("off", "Hoãn, Hủy, Tạm hoãn và Bỏ dở", "Giữ giờ dự kiến nếu có.")
            ],
            navigation: [
              { label: "Tên đội", text: "Mở trang đội." },
              { label: "Logo, giờ, tỷ số, mũi tên hoặc phần còn lại của hàng", text: "Mở chi tiết trận." }
            ]
          }
        },
        {
          key: "more-results", id: "LTD-03", name: "Nút Xem thêm kết quả (đang ẩn)",
          sel: "#ltd-more-results", status: "hidden",
          rule: {
            source: "",
            count: "0 nút trong Lịch thi đấu.",
            order: "—",
            display: "Nút Xem thêm kết quả đang ẩn.",
            states: [],
            navigation: ""
          }
        },
        {
          key: "news", id: "LTD-14", name: "Tin tức bóng đá",
          sel: "#tin-tuc", status: "ok",
          rule: {
            source: "/api/news từ RSS Thể thao VnExpress.",
            count: "Tối đa 40 tin từ nguồn, 20 tin mỗi trang.",
            order: "Theo thứ tự tin trả về từ RSS.",
            display: "Tiêu đề Tin tức bóng đá. Mỗi hàng có ảnh, tiêu đề, đoạn mở đầu, thời gian và chuyên mục. Có đếm tin và phân trang.",
            states: ["Đang tải và lỗi có thông báo tương ứng."],
            navigation: "Ảnh hoặc tiêu đề mở bài trong ứng dụng nếu có mã bài, nếu thiếu thì mở URL gốc. Đổi trang cập nhật danh sách tại chỗ."
          },
          taskflow: [
            "Bấm số trang, Trước hoặc Sau.",
            "Danh sách, số trang và khoảng tin cập nhật. Bấm ảnh hoặc tiêu đề để đọc một bài."
          ]
        },
        {
          key: "ad-right", id: "CH-10", name: "Quảng cáo 300×600",
          sel: ".vne-news-ad", status: "ok",
          rule: adRight
        },
        {
          key: "back", id: "LTD-15", name: "Nút về đầu trang",
          sel: "#ltd-back-to-start", status: "ok",
          rule: {
            source: "Vị trí cuộn của trang hiện tại.",
            count: "1 nút.",
            order: "Cố định ở góc dưới bên phải.",
            display: "Nút hình mũi tên lên.",
            states: ["Cuộn mượt khi hệ thống cho phép chuyển động.", "Chế độ giảm chuyển động cuộn ngay."],
            navigation: "Về đầu trang hiện tại. Trên Lịch/Kết quả, bộ lọc được giữ."
          },
          taskflow: backFlow
        }
      ]
    },
    {
      key: "giai", name: "Chi tiết giải", match: /^\/giai-dau\//,
      readingGuide: [
        { key: "banner", summary: "Vùng nhận diện và chuyển giải, vùng menu tab, vùng Follow.", related: ["picker", "tabs", "follow"] },
        { key: "strip", summary: "Nắm thứ tự các trận trên dải, cách xem từng trận và cách mở lịch đầy đủ.", related: ["strip-track"] },
        { key: "overview-sidebar", label: "Bảng xếp hạng và Top ghi bàn", summary: "Nắm cách tra nhanh thứ hạng và cầu thủ ghi bàn ngay ở Tổng quan.", related: ["standings-mini", "scorers", "ad-overview", "prediction"] },
        { key: "news", label: "Tin tức của giải", summary: "Mỗi trang có tối đa 30 tin. Trang đầu tính cả Tin lớn và danh sách bên dưới.", related: ["hero", "news-pager"] },
        { key: "fixtures", summary: "Nắm cách chọn ngày, đội hoặc vòng để xem các trận sắp tới.", related: ["fx-days", "fx-star", "view", "fx-filter-panel", "fx-banner", "fx-list", "fx-highlight", "fx-row", "fx-news", "fx-scorers"] },
        { key: "results", summary: "Nắm cách xem lại trận đã kết thúc theo mốc thời gian và bộ lọc.", related: ["rs-days", "rs-filter", "rs-filter-panel", "rs-list", "rs-favorite-group", "rs-row", "rs-news", "rs-scorers"] },
        { key: "standings", summary: "Nắm cách đọc hạng, chỉ số, vùng màu và bảng cầu thủ ghi bàn.", related: ["st-head", "st-table", "st-legend", "st-scorers"] }
      ],
      regions: [
        {
          key: "banner", id: "LG-05", name: "Cụm Header",
          sel: ".vne-league-banner-inner", status: "ok",
          rule: {
            source: [
              { label: "Nhận diện giải", text: "Tên và logo lấy từ trường league của /api/league-detail." },
              { label: "Danh sách chuyển giải", text: "Lấy từ allLeagues. Khi chọn giải khác, mở /giai-dau/{slug} rồi gọi /api/league-detail?slug={slug}." },
              { label: "Menu tab", text: "Lấy từ cấu hình trang." },
              { label: "Trạng thái theo dõi", text: "Lấy từ danh sách đã lưu trong trình duyệt." }
            ],
            count: [
              { label: "Nhận diện", text: "Một logo, một tên giải và một nút chuyển giải. Danh sách có 28 giải khi tải đủ." },
              { label: "Menu", text: "Bốn tab." },
              { label: "Theo dõi", text: "Một nút." }
            ],
            order: [
              { label: "Desktop", text: "Nhận diện và chuyển giải → Menu tab → Theo dõi, từ trái qua phải." },
              { label: "Mobile", text: "Nhận diện và chuyển giải bên trái, Theo dõi bên phải cùng hàng. Menu tab ở hàng dưới." }
            ],
            display: "Đây là cụm đọc đầu tiên trong Specs Chi tiết giải. Header có nền theo giải và ghim ở đầu khi cuộn.",
            states: [
              "Nút chuyển giải mở được trong lúc tải. Nút Theo dõi chờ dữ liệu giải."
            ],
            navigation: [
              { label: "Nhận diện và chuyển giải", text: "Mở Tổng quan của giải hiện tại hoặc giải được chọn." },
              { label: "Menu tab", text: "Mở tab tương ứng." },
              { label: "Theo dõi", text: "Cập nhật tại chỗ hoặc mở hộp đăng nhập." }
            ]
          }
        },
        {
          key: "picker", id: "LG-04", name: "Vùng nhận diện và chuyển giải",
          sel: ".vne-league-banner-left", status: "ok",
          rule: {
            ...leaguePicker,
            count: "1 logo, 1 tên giải và 1 nút chuyển giải. Danh sách có 28 giải khi tải đủ.",
            order: "Logo, tên giải, rồi nút chuyển giải. " + leaguePicker.order,
            display: "Logo và tên nhận diện giải đang xem. Mũi tên mở danh sách có ô tìm, logo, tên và quốc gia.",
            states: [
              ...leaguePicker.states,
              "Trên mobile, tên giải dài hiển thị tối đa hai dòng."
            ],
            navigation: "Bấm logo hoặc tên giải để mở Tổng quan của giải đang xem. " + leaguePicker.navigation
          },
          taskflow: leaguePickerFlow
        },
        {
          key: "tabs", id: "LG-05", name: "Vùng menu tab",
          sel: ".lg-bar-tabs", status: "ok",
          rule: {
            source: "Cấu hình tab của Chi tiết giải và slug đang xem.",
            count: "4 tab.",
            order: "Tổng quan, Lịch thi đấu, Kết quả, Bảng xếp hạng.",
            display: "URL gốc chọn Tổng quan. Tab Tổng quan có biểu tượng nhà. Tab đang chọn có nền nhấn.",
            states: [
              "Mobile rút “Bảng xếp hạng” thành BXH. Dải tab cuộn ngang khi thiếu chỗ.",
              "FA Cup đổi tab thứ tư thành “Top cầu thủ ghi bàn”."
            ],
            navigation: "Tổng quan mở /giai-dau/{slug}. Các tab còn lại mở đường dẫn tương ứng của giải với hậu tố /lich-thi-dau, /ket-qua hoặc /bang-xep-hang."
          },
          taskflow: [
            "Bấm một tab của giải.",
            "Nội dung, địa chỉ và tiêu đề đổi. Lịch chọn ngày sắp tới gần nhất có trận. Kết quả chọn ngày mới nhất có dữ liệu.",
            "Dùng Quay lại hoặc Tiến tới để khôi phục tab từ URL."
          ]
        },
        {
          key: "follow", id: "FAV-01", name: "Vùng Follow",
          sel: ".vne-league-banner-right", status: "ok",
          rule: {
            source: "ID giải và danh sách giải đã theo dõi theo phiên demo trong trình duyệt.",
            effects: followImpact,
            count: "1 nút.",
            order: "Bên phải menu tab trên desktop và bên phải tên giải trên mobile.",
            display: "Nút có biểu tượng sao và nhãn “Theo dõi”.",
            states: [
              "Đã lưu hiển thị “Đang theo dõi” với kiểu đang chọn.",
              "Khi chưa có ID giải, nút bị khóa.",
              "Trang hiển thị thông báo thành công hoặc thất bại khi lưu."
            ],
            navigation: "Khách bấm Theo dõi để mở hộp đăng nhập. Theo dõi và bỏ theo dõi cập nhật ngay tại trang giải."
          },
          taskflow: [
            "Bấm Theo dõi. Nếu là khách, hoàn tất đăng nhập demo để thực hiện thao tác đang chờ. Đóng hộp trước khi hoàn tất sẽ hủy thao tác.",
            "Khi lưu thành công, nút đổi thành Đang theo dõi. Bấm lại để bỏ theo dõi.",
            "Trang thông báo kết quả. Nếu lưu lỗi, nút giữ trạng thái trước đó."
          ]
        },
        {
          key: "picker-panel", id: "LG-04", name: "Danh sách chọn giải",
          sel: "#league-picker-panel", status: "ok",
          rule: leaguePicker,
          taskflow: leaguePickerFlow
        },
        {
          key: "top-ad", id: "CH-10", name: "Quảng cáo Masthead",
          sel: ".ltd-top-ad", status: "ok",
          rule: {
            source: "Khung quảng cáo đặt sẵn trong template trang.",
            count: "1 khung.",
            order: "Trên thanh đầu trang.",
            display: "Trên mobile ≤768 px, hiện khung giữ chỗ Ads Masthead rộng hết màn hình, tỷ lệ 2:1.",
            states: ["Trên desktop, vùng ẩn.", "Trên mobile, khung cuộn cùng nội dung."],
            navigation: ""
          }
        },
        {
          key: "header", id: "CH-10", name: "Header",
          sel: ".ltd-site-header", status: "ok",
          rule: {
            source: "Template thanh đầu trang và phiên tài khoản demo.",
            count: "1 thanh, 3 tiện ích gồm Tìm kiếm, Tài khoản và Thông báo.",
            order: "Logo và điều hướng trước, tiện ích sau.",
            display: "Đầu trang có logo VnExpress, mục Thể thao và các tiện ích.",
            states: ["Logo thu gọn ở ≤640 px.", "Mục Thể thao ẩn ở ≤414 px.", "Khi cột lọc trái hiện trên trang Lịch/Kết quả, ô tìm desktop nhường chỗ cho cột lọc."],
            navigation: "Logo mở trang chủ VnExpress. Thể thao mở /the-thao trên VnExpress. Các liên kết bóng đá mở trang tương ứng. Tìm kiếm, Tài khoản và Thông báo mở hộp."
          }
        },
        {
          key: "header-search", id: "CH-11", name: "Tìm kiếm đội bóng, giải đấu",
          sel: ".ltd-header-search-mobile, .ltd-header-search-desktop", status: "ok",
          rule: {
            source: "Danh mục /api/config và /api/teams, cùng các đội đã theo dõi trong trình duyệt.",
            count: "6 đội phổ biến ở trạng thái thu gọn. Khi tìm, hiện toàn bộ mục khớp theo nhóm. Giải hiển thị theo danh mục.",
            order: "Đội của tôi, Đội bóng phổ biến hoặc Đội bóng, rồi Giải đấu. Giữ thứ tự nguồn trong từng nhóm.",
            display: "Hộp có ô tìm, các nhóm gợi ý, nút X và “Xem tất cả” dưới nhóm đội phổ biến nếu có thêm đội.",
            states: ["Khi gõ, nhóm phổ biến đổi thành Đội bóng.", "Nhóm rỗng được ẩn.", "Khi tải, tải lỗi hoặc không khớp, dòng trạng thái báo tương ứng."],
            navigation: "Bấm kết quả đội hoặc giải để mở Tổng quan tương ứng."
          },
          taskflow: headerSearchFlow
        },
        {
          key: "account", id: "CH-10", name: "Nút Tài khoản",
          sel: "[data-auth-account]", status: "ok",
          rule: {
            source: "Phiên đăng nhập demo của trình duyệt.",
            count: "1 nút, 1 bảng tài khoản khi mở.",
            order: "Trong cụm tiện ích đầu trang.",
            display: "Khách thấy biểu tượng tài khoản. Sau đăng nhập, nút hiện avatar hoặc chữ cái đầu của tên.",
            states: ["Khách mở hộp Đăng nhập / Tạo tài khoản.", "Phiên đã đăng nhập mở menu có tên, email, mục yêu thích và Đăng xuất."],
            navigation: "Đăng xuất giữ người đọc ở trang hiện tại. Mục Đội và giải yêu thích mở phần quản lý trên trang Lịch."
          },
          taskflow: accountFlow
        },
        {
          key: "auth-dialog", id: "AUTH-01", name: "Hộp đăng nhập",
          sel: "dialog.vne-auth[open] .vne-auth__body:not(:has(.vne-auth__intro))", status: "sim",
          rule: {
            source: "Thông tin nhập và hồ sơ mẫu, phiên lưu trong trình duyệt.",
            count: "2 màn cho đăng nhập email, mỗi màn 1 ô nhập. Có thêm lựa chọn đăng nhập liên kết mô phỏng.",
            order: "Email trước, mật khẩu sau. Lời mời theo dõi đứng trước màn email nếu mở từ sao theo dõi.",
            display: "Hộp có tiêu đề, nút đóng, ô nhập, nút Tiếp tục. Email và mật khẩu demo được điền sẵn.",
            states: ["Email sai định dạng làm nút Tiếp tục bị khóa.", "Mật khẩu dưới 6 ký tự báo lỗi.", "Đăng nhập liên kết hiển thị bước chờ rồi hoàn tất demo."],
            navigation: "Hoàn tất hoặc đóng sẽ quay về vùng mở hộp. Đăng nhập thành công áp dụng thao tác theo dõi đang chờ nếu có."
          },
          taskflow: authDialogFlow
        },
        {
          key: "notifications", id: "CH-10", name: "Thông báo",
          sel: ".ltd-header-notifications", status: "ok",
          rule: {
            source: "Nội dung trống khai báo trong template, chưa có nguồn thông báo.",
            count: "0 thông báo.",
            order: "—",
            display: "Bảng nằm dưới nút chuông và hiện “Chưa có thông báo.”",
            states: ["Mặc định đóng.", "Khi mở, nút chuông thể hiện trạng thái mở."],
            navigation: "Mở và đóng tại chỗ."
          },
          taskflow: notificationsFlow
        },
        {
          key: "footer", id: "CH-10", name: "Chân trang",
          sel: "footer.site-footer", status: "ok",
          rule: {
            source: "Danh mục liên kết và nội dung liên hệ trong template chân trang.",
            count: "1 chân trang. Số liên kết theo danh mục.",
            order: "Mục chuyên mục, ứng dụng và thông tin liên hệ theo thứ tự trong template.",
            display: "Hiện ở cuối trang.",
            states: ["Các nhóm liên kết sắp lại theo chiều rộng màn hình."],
            navigation: "Mở chuyên mục, trang tải ứng dụng hoặc liên kết liên hệ tương ứng."
          }
        },
        {
          key: "back", id: "LTD-15", name: "Nút về đầu trang",
          sel: ".football-back-to-top", status: "ok",
          rule: {
            source: "Vị trí cuộn của trang hiện tại.",
            count: "1 nút.",
            order: "Cố định ở góc dưới bên phải.",
            display: "Nút hình mũi tên lên.",
            states: ["Cuộn mượt khi hệ thống cho phép chuyển động.", "Chế độ giảm chuyển động cuộn ngay."],
            navigation: "Về đầu trang hiện tại. Trên Lịch/Kết quả, bộ lọc được giữ."
          },
          taskflow: backFlow
        },
        {
          key: "strip", id: "LG-01", name: "Dải Timeline các trận đấu",
          sel: ".vne-top-schedule-widget", status: "ok", tab: "tong-quan",
          rule: {
            source: "topMatches của /api/league-detail, từ lịch và kết quả của giải.",
            count: "Mọi trận đang đá và vừa kết thúc đủ điều kiện. Tối đa 6 trận sắp đá và 6 kết quả trước đó.",
            order: "Đang đá và vừa kết thúc theo độ gần hiện tại, rồi trận sắp đá gần nhất và các kết quả trước đó theo giờ từ mới đến cũ.",
            display: "Dải cuộn ngang có ngày giờ, hai đội, tỷ số hoặc giờ đá và Xem thêm ở cuối.",
            states: ["Trước 9:00 GMT+7, nhóm vừa kết thúc còn có trận hôm qua.", "Rỗng hiện “Chưa có lịch thi đấu mới cho giải này.” và Xem thêm.", "Desktop dùng mũi tên, mobile vuốt ngang."],
            navigation: "Tên đội mở trang đội. Thẻ mở trận. Xem thêm mở Lịch thi đấu của giải."
          },
          taskflow: stripFlow
        },
        {
          key: "strip-track", id: "LG-01", name: "Danh sách thẻ trận",
          sel: "#top-widget-matches-container", status: "ok", tab: "tong-quan",
          rule: {
            source: "topMatches của /api/league-detail, từ lịch và kết quả của giải.",
            count: "Mọi trận đang đá và vừa kết thúc đủ điều kiện. Tối đa 6 trận sắp đá và 6 kết quả trước đó.",
            order: "Đang đá và vừa kết thúc theo độ gần hiện tại, rồi trận sắp đá gần nhất và các kết quả trước đó theo giờ từ mới đến cũ.",
            display: "Desktop từ 769 px hiển thị mỗi thẻ trận rộng 180 px. Dòng ngày giờ cỡ 15 px. Tên hai đội dùng độ đậm 400 và đi kèm logo. Trận đang đá hoặc đã kết thúc có tỷ số.",
            states: ["Trước 9:00 GMT+7, nhóm vừa kết thúc còn có trận hôm qua.", "Rỗng hiện “Chưa có lịch thi đấu mới cho giải này.” và Xem thêm.", "Desktop dùng mũi tên, mobile vuốt ngang."],
            navigation: "Tên đội mở trang đội. Thẻ mở trận. Xem thêm mở Lịch thi đấu của giải."
          },
          taskflow: stripFlow
        },
        {
          key: "hero", id: "LG-05", name: "Tin lớn",
          sel: "#league-hero-article-container", status: "ok", tab: "tong-quan",
          rule: {
            source: "Tin đầu trong danh sách tin của giải từ /api/league-detail.",
            count: "1 tin ở trang 1.",
            order: "Đứng trước danh sách tin.",
            display: "Ảnh lớn, tiêu đề, đoạn mở đầu và thời gian.",
            states: ["Trang 2 trở đi ẩn tin lớn.", "Ảnh lỗi dùng ảnh thay thế.", "Tin RSS có số bình luận mô phỏng, tin Bundesliga từ chuyên mục không có số đó."],
            navigation: "Bấm ảnh hoặc tiêu đề để mở bài."
          }
        },
        {
          key: "news", id: "LG-05", name: "Tin tức của giải",
          sel: "#tab-pane-tong-quan .vne-league-news-column", status: "ok", tab: "tong-quan",
          rule: {
            source: [
              { label: "Nguồn mặc định", text: "RSS Thể thao VnExpress, tối đa 40 tin trước khi chọn." },
              { label: "Bundesliga", text: "Ưu tiên trang chuyên mục, dùng RSS khi nguồn đó rỗng." },
              { label: "Cách chọn theo giải", text: "Đang cập nhật." }
            ],
            count: "Tối đa 30 tin mỗi trang. Trang 1 có 1 tin lớn và tối đa 29 tin nhỏ.",
            order: "Theo thứ tự nguồn tin của giải. Tin đầu làm tin lớn.",
            display: "Ảnh, tiêu đề, đoạn mở đầu và thời gian. Phân trang nằm cuối.",
            states: [
              { label: "Các trang sau", text: "Chỉ hiện danh sách tin." },
              { label: "Mobile trang đầu", text: "Chèn Bảng xếp hạng và Top ghi bàn sau tin thứ ba." },
              { label: "Danh sách rỗng", text: "Hiện thông báo đang cập nhật." }
            ],
            navigation: "Ảnh hoặc tiêu đề mở bài. Chọn trang tin tại chỗ."
          },
          taskflow: newsFlow
        },
        {
          key: "news-pager", id: "LG-05", name: "Phân trang tin",
          sel: "#tab-pane-tong-quan #league-news-pagination", status: "ok", tab: "tong-quan",
          rule: {
            source: "Số tin và số trang tính từ danh sách tin của giải.",
            count: "30 tin mỗi trang. Tối đa 5 số trang liền nhau, có thể thêm trang đầu và trang cuối.",
            order: "Số trang tăng dần, giữa các nút trang trước và sau.",
            display: "Trang hiện tại có nền nhấn.",
            states: ["Ẩn khi chỉ có một trang.", "Nút trước hoặc sau bị khóa ở đầu hoặc cuối."],
            navigation: "Bấm số hoặc mũi tên để đổi trang tin và cuộn về đầu khối."
          },
          taskflow: newsFlow
        },
        {
          key: "overview-sidebar", id: "LG-05", name: "Cụm tra nhanh của giải",
          sel: "#tab-pane-tong-quan .vne-league-sidebar-column:has(.lg-topscorers), #league-news-list-container > .lg-news-standings, #league-news-list-container > .lg-topscorers", status: "ok", tab: "tong-quan",
          rule: {
            source: "standings và topscorers từ /api/league-detail.",
            count: "Tối đa 2 khối, mỗi khối tối đa 5 hàng.",
            order: "BXH trước, Top cầu thủ ghi bàn sau.",
            display: [
              { label: "Desktop", text: "Khối nằm ở cột phải dưới quảng cáo." },
              { label: "Mobile", text: "Khối chèn vào luồng tin trang 1." }
            ],
            states: ["Ẩn BXH nếu giải chưa có dữ liệu.", "Bảng ghi bàn rỗng hiện thông báo."],
            navigation: "Xem tất cả mở BXH hoặc cuộn đến bảng ghi bàn đầy đủ."
          }
        },
        {
          key: "ad-overview", id: "LG-05", name: "Quảng cáo 300×600",
          sel: ".vne-league-sidebar-column > .vne-news-ad", status: "ok", tab: "tong-quan",
          rule: adRight
        },
        {
          key: "prediction", id: "LG-05", name: "Dự đoán tỷ số (đang ẩn)",
          sel: ".vne-prediction-card", status: "hidden", tab: "tong-quan",
          rule: {
            source: "predictionMatches từ /api/league-detail.",
            count: "0 trận trên giao diện đang chạy.",
            order: "—",
            display: "Khối Dự đoán tỷ số đang ẩn.",
            states: [],
            navigation: ""
          }
        },
        {
          key: "standings-mini", id: "LG-05", name: "BXH rút gọn",
          sel: ".lg-news-standings", status: "ok", tab: "tong-quan",
          rule: {
            source: "standings từ /api/league-detail.",
            count: "Tối đa 5 đội.",
            order: "Theo hạng tăng dần.",
            display: "Các cột hạng, đội, trận, thắng, hòa, bại, điểm và Xem tất cả.",
            states: ["Ẩn nếu thiếu bảng xếp hạng.", "Mobile chèn trong luồng tin trang đầu."],
            navigation: "Bấm đội mở trang đội. Xem tất cả mở tab BXH của giải."
          }
        },
        {
          key: "scorers", id: "LG-05", name: "Top cầu thủ ghi bàn",
          sel: "#tab-pane-tong-quan .vne-sidebar-scorers-card", status: "ok", tab: "tong-quan",
          rule: leagueScorers
        },
        {
          key: "fixtures", id: "LG-02", name: "Tab Lịch thi đấu",
          sel: "#tab-pane-lich-thi-dau", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "pastMatches và upcomingMatches của /api/league-detail, với cấu hình và lựa chọn yêu thích.",
            count: "Tất cả ngày có trận từ Hôm nay trong dữ liệu mặc định. Mọi hàng trong mỗi ngày đều hiện.",
            order: [
              { label: "Theo ngày", text: "Xếp từ gần đến xa." },
              { label: "Trong mỗi ngày", text: "Đội yêu thích → Trận nổi bật → các trận còn lại." },
              { label: "Trong từng nhóm", text: "Xếp theo giờ tăng dần." }
            ],
            display: "Tiêu đề Lịch thi đấu bóng đá {giải} {mùa}, thanh ngày, sao, Bộ lọc, danh sách, tin cuối tab và Vua phá lưới.",
            states: [
              { label: "Hôm nay trống", text: "Mặc định chọn ngày sắp tới gần nhất." },
              { label: "Chưa lọc và chỉ có một ngày", text: "Ẩn thanh ngày và Bộ lọc." },
              { label: "Lọc rỗng", text: "Hiện thông báo." },
              { label: "Trận đã kết thúc hôm nay", text: "Vẫn có thể xuất hiện." },
              { label: "Trận bắt đầu từ ngày trước còn đang đá", text: "Tính vào Hôm nay." }
            ],
            navigation: "Bấm tên đội mở trang đội, phần còn lại của hàng mở trận."
          },
          taskflow: fixturesFlow
        },
        {
          key: "fx-days", id: "LG-02", name: "Thanh ngày (Lịch thi đấu)",
          sel: "#fixtures-controls", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Ngày có trận sau bộ lọc của Chi tiết giải, theo GMT+7.",
            count: "1 ô mỗi ngày khả dụng.",
            order: "Ngày gần đến xa.",
            display: "Dải ngày có thứ hoặc Hôm nay và ngày/tháng. Nút sao và Bộ lọc ở cuối.",
            states: ["Mặc định chọn Hôm nay nếu có trận, nếu không chọn ngày sắp tới gần nhất.", "Cuộn danh sách đổi ô đang chọn.", "Chỉ có một ngày và chưa lọc thì ẩn thanh."],
            navigation: "Bấm ngày để cuộn tới nhóm đó. Nút sao hoặc Bộ lọc đổi phạm vi tại chỗ."
          },
          taskflow: fixturesFlow
        },
        {
          key: "fx-star", id: "LG-06", name: "Nút ★ đội yêu thích",
          sel: "#fixtures-favorites-star, #results-favorites-star", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Giao giữa danh sách đội đã theo dõi và danh sách đội của giải.",
            count: "1 nút. Khi bật, lọc tất cả đội yêu thích thuộc giải.",
            order: "Cạnh Bộ lọc.",
            display: "Nút sao. Nhãn thay đổi theo việc có đội đã theo dõi trong giải.",
            states: ["Có đội thì bật hoặc tắt lọc nhóm.", "Nếu chỉ theo dõi đội giải khác hoặc chưa theo dõi, nút mở tab Đội trong Bộ lọc.", "Giữ mốc thời gian hiện tại."],
            navigation: "Lọc hoặc mở hộp tại chỗ."
          },
          taskflow: leagueFavoritesFlow
        },
        {
          key: "view", id: "LG-06", name: "Bộ lọc của giải",
          sel: "#tab-pane-lich-thi-dau .lg-view-wrap", status: "ok", tab: "lich-thi-dau",
          rule: leagueFilter,
          taskflow: viewFlow
        },
        {
          key: "fx-filter-panel", id: "LG-06", name: "Hộp bộ lọc (Lịch thi đấu)",
          sel: "#fixtures-view-popover", status: "ok", tab: "lich-thi-dau",
          rule: leagueFilter,
          taskflow: viewFlow
        },
        {
          key: "fx-banner", id: "LG-06", name: "Dải đội đang lọc",
          sel: "#fixtures-active-teams-banner, #results-active-teams-banner", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Đội đang được lọc từ tab Đội hoặc nút sao.",
            count: "1 chip cho mỗi đội được chọn, 1 nút Xóa lọc.",
            order: "Theo thứ tự các đội đang lọc.",
            display: "Dải “Đang xem N đội”, logo, tên và X trên mỗi chip.",
            states: ["Ẩn ở mặc định.", "Khi bỏ đội cuối cùng, dải biến mất."],
            navigation: "X bỏ một đội. Xóa lọc bỏ toàn bộ đội tại chỗ."
          },
          taskflow: [
            "Bấm X trên chip để gỡ một đội, hoặc bấm Xóa lọc để gỡ tất cả.",
            "Trang cập nhật danh sách và thanh ngày. Dải biến mất khi hết đội được chọn."
          ]
        },
        {
          key: "fx-list", id: "LG-02", name: "Danh sách lịch thi đấu",
          sel: "#fixtures-matches-container", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "pastMatches và upcomingMatches của /api/league-detail, với cấu hình và lựa chọn yêu thích.",
            count: "Tất cả ngày có trận từ Hôm nay trong dữ liệu mặc định. Mọi hàng trong mỗi ngày đều hiện.",
            order: [
              { label: "Theo ngày", text: "Xếp từ gần đến xa." },
              { label: "Trong mỗi ngày", text: "Đội yêu thích → Trận nổi bật → các trận còn lại." },
              { label: "Trong từng nhóm", text: "Xếp theo giờ tăng dần." }
            ],
            display: "Tiêu đề ngày và hàng trận. Trận được chia thành Đội yêu thích, Trận nổi bật và danh sách còn lại.",
            states: ["Hôm nay trống thì mặc định chọn ngày sắp tới gần nhất.", "Chưa lọc và chỉ có một ngày thì ẩn thanh ngày và Bộ lọc.", "Lọc rỗng có thông báo.", "Các trận đã kết thúc hôm nay vẫn có thể xuất hiện.", "Trận đá từ ngày trước còn đang diễn ra được tính vào Hôm nay."],
            navigation: "Bấm tên đội mở trang đội, phần còn lại của hàng mở trận."
          },
          taskflow: fixturesFlow
        },
        {
          key: "fx-highlight", id: "CH-05", name: "Khối Đội yêu thích / Trận nổi bật",
          sel: "#fixtures-matches-container .lg-fixture-highlight", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Đội yêu thích từ trình duyệt và 70 đội thuộc Danh sách Quan tâm.",
            featuredTeamsList: true,
            count: "Tất cả trận phù hợp trong ngày. Mỗi trận chỉ vào một khối.",
            order: "Đội yêu thích trước, Trận nổi bật sau. Trong từng khối theo giờ tăng dần.",
            display: "Tiêu đề Đội yêu thích có sao hoặc Trận nổi bật có biểu tượng lấp lánh, rồi đến hàng trận.",
            states: ["Ẩn khối không có trận.", "Trận đã thuộc Đội yêu thích không lặp ở Trận nổi bật."],
            navigation: "Tên đội mở trang đội, hàng mở trận."
          }
        },
        {
          key: "fx-row", id: "CH-02", name: "Hàng trận",
          sel: "#fixtures-matches-container .lg-schedule-match", status: "ok", tab: "lich-thi-dau",
          rule: leagueRow
        },
        {
          key: "fx-news", id: "LG-02", name: "Tin cuối tab",
          sel: "#fixtures-results-news-section", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Cùng nguồn tin của giải ở Tổng quan.",
            count: "Tối đa 30 tin.",
            order: "Theo thứ tự danh sách tin của giải.",
            display: "Tin nối sau danh sách trận, có ảnh, tiêu đề, đoạn mở đầu và thời gian. Desktop dạng lưới, mobile xếp từng hàng.",
            states: ["Ẩn nếu thiếu tin.", "Số bình luận của tin RSS là dữ liệu mô phỏng."],
            navigation: "Ảnh và tiêu đề mở bài."
          }
        },
        {
          key: "fx-scorers", id: "LG-05", name: "Vua phá lưới",
          sel: "#tab-pane-lich-thi-dau .vne-sidebar-scorers-card", status: "ok", tab: "lich-thi-dau",
          rule: leagueScorers
        },
        {
          key: "fx-ad", id: "LG-05", name: "Quảng cáo 300×600",
          sel: "#tab-pane-lich-thi-dau .vne-news-ad", status: "ok", tab: "lich-thi-dau",
          rule: adRight
        },
        {
          key: "results", id: "LG-02", name: "Tab Kết quả",
          sel: "#tab-pane-ket-qua", status: "ok", tab: "ket-qua",
          rule: {
            source: [
              { label: "Nguồn trận", text: "Lấy pastMatches và upcomingMatches từ /api/league-detail." },
              { label: "Trận đang đá từ trước Hôm nay", text: "Gộp vào nhóm Hôm nay." }
            ],
            count: "Mọi ngày có kết quả trong dữ liệu và trận đang đá thuộc Hôm nay.",
            order: [
              { label: "Theo ngày", text: "Xếp từ mới đến cũ." },
              { label: "Trong mỗi ngày", text: "Đội yêu thích → Trận nổi bật → các hàng còn lại." },
              { label: "Trong từng nhóm", text: "Xếp theo giờ tăng dần." }
            ],
            display: "Tiêu đề Kết quả bóng đá {giải} {mùa}, thanh ngày, Bộ lọc, danh sách, tin cuối tab và Vua phá lưới.",
            states: [
              { label: "Mặc định", text: "Chọn ngày mới nhất có trận." },
              { label: "Chưa lọc và chỉ có một ngày", text: "Ẩn thanh ngày và Bộ lọc." },
              { label: "Kết quả rỗng", text: "Lọc Hôm nay trống hoặc không có kết quả nào thì hiện thông báo tương ứng." }
            ],
            navigation: "Bấm tên đội mở trang đội, phần còn lại của hàng mở trận."
          },
          taskflow: resultsFlow
        },
        {
          key: "rs-days", id: "LG-02", name: "Thanh ngày (Kết quả)",
          sel: "#results-controls", status: "ok", tab: "ket-qua",
          rule: {
            source: "Ngày có kết quả hoặc trận đang đá sau bộ lọc của Chi tiết giải.",
            count: "1 ô mỗi ngày khả dụng.",
            order: resultsDateOrder,
            display: "Dải ngày có thứ hoặc Hôm nay, ngày/tháng và nút Bộ lọc.",
            states: ["Mặc định chọn ngày mới nhất có trận.", "Khi cuộn, thanh tự đánh dấu ngày đang đọc.", "Chỉ có một ngày và chưa lọc thì ẩn thanh."],
            navigation: "Bấm ô ngày để cuộn tới nhóm. Bộ lọc mở hộp ngay tại tab Kết quả."
          },
          taskflow: resultsFlow
        },
        {
          key: "rs-filter", id: "LG-06", name: "Bộ lọc (Kết quả)",
          sel: "#tab-pane-ket-qua .lg-view-wrap", status: "ok", tab: "ket-qua",
          rule: leagueFilter,
          taskflow: viewFlow
        },
        {
          key: "rs-filter-panel", id: "LG-06", name: "Hộp bộ lọc (Kết quả)",
          sel: "#results-view-popover", status: "ok", tab: "ket-qua",
          rule: leagueFilter,
          taskflow: viewFlow
        },
        {
          key: "rs-list", id: "LG-02", name: "Danh sách kết quả",
          sel: "#hub-matches-container", status: "ok", tab: "ket-qua",
          rule: {
            source: [
              { label: "Nguồn trận", text: "Lấy pastMatches và upcomingMatches từ /api/league-detail." },
              { label: "Trận đang đá từ trước Hôm nay", text: "Gộp vào nhóm Hôm nay." }
            ],
            count: "Mọi ngày có kết quả trong dữ liệu và trận đang đá thuộc Hôm nay.",
            order: [
              { label: "Theo ngày", text: "Xếp từ mới đến cũ." },
              { label: "Trong mỗi ngày", text: "Đội yêu thích → Trận nổi bật → các hàng còn lại." },
              { label: "Trong từng nhóm", text: "Xếp theo giờ tăng dần." }
            ],
            display: "Tiêu đề ngày và hàng trận. Trận được chia thành Đội yêu thích, Trận nổi bật và danh sách còn lại.",
            states: ["Chọn ngày mới nhất có trận.", "Chưa lọc và chỉ có một ngày thì ẩn thanh ngày và Bộ lọc.", "Lọc ngày Hôm nay trống hoặc không có kết quả nào hiện thông báo tương ứng."],
            navigation: "Bấm tên đội mở trang đội, phần còn lại của hàng mở trận."
          },
          taskflow: resultsFlow
        },
        {
          key: "rs-favorite-group", id: "LTD-06", name: "Nhóm Đội yêu thích",
          sel: "#hub-matches-container .lg-fixture-highlight[data-kind=\"favorite\"]", status: "ok", tab: "ket-qua",
          rule: {
            source: "Trận trong Kết quả có ít nhất một đội đã theo dõi.",
            count: "Tất cả trận phù hợp trong ngày.",
            order: "Đầu ngày, trước Trận nổi bật. Hàng trong khối theo giờ tăng dần.",
            display: "Tiêu đề Đội yêu thích có sao và các hàng trận.",
            states: ["Ngày không có trận phù hợp thì ẩn khối.", "Trận đã vào khối không lặp ở danh sách còn lại."],
            navigation: "Tên đội mở trang đội. Hàng mở trận."
          }
        },
        {
          key: "rs-row", id: "CH-02", name: "Hàng trận",
          sel: "#hub-matches-container .lg-schedule-match", status: "ok", tab: "ket-qua",
          rule: leagueRow
        },
        {
          key: "rs-news", id: "LG-02", name: "Tin cuối tab",
          sel: "#hub-results-news-section", status: "ok", tab: "ket-qua",
          rule: {
            source: "Cùng nguồn tin của giải ở Tổng quan.",
            count: "Tối đa 30 tin.",
            order: "Theo thứ tự danh sách tin của giải.",
            display: "Tiêu đề “Tin tức {giải} mới nhất”, số tin và danh sách có ảnh, tiêu đề, đoạn mở đầu, thời gian.",
            states: ["Ẩn nếu thiếu tin.", "Desktop dạng lưới, mobile một tin mỗi hàng.", "Số bình luận của tin RSS là dữ liệu mô phỏng."],
            navigation: "Ảnh và tiêu đề mở bài."
          }
        },
        {
          key: "rs-scorers", id: "LG-05", name: "Vua phá lưới",
          sel: "#tab-pane-ket-qua .vne-sidebar-scorers-card", status: "ok", tab: "ket-qua",
          rule: leagueScorers
        },
        {
          key: "rs-ad", id: "LG-05", name: "Quảng cáo 300×600",
          sel: "#tab-pane-ket-qua .vne-news-ad", status: "ok", tab: "ket-qua",
          rule: adRight
        },
        {
          key: "standings", id: "LG-03", name: "Tab Bảng xếp hạng",
          sel: "#tab-pane-bang-xep-hang", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "standings và topscorers từ /api/league-detail.",
            count: "Bảng xếp hạng theo số đội trả về. Bảng ghi bàn hiện toàn bộ nguồn.",
            order: "Bảng đội trước, bảng cầu thủ sau. Hàng đội theo thứ hạng.",
            display: "Tiêu đề giải và mùa, bảng số liệu, chú giải và bảng ghi bàn đầy đủ.",
            states: [
              { label: "FA Cup", text: "Chỉ có bảng ghi bàn." },
              { label: "Thiếu dữ liệu", text: "Hiện thông báo." },
              { label: "Mobile", text: "Bảng cuộn ngang và giữ cột hạng, đội." }
            ],
            navigation: "Tên đội hoặc CLB mở trang đội. Liên kết tới bảng ghi bàn cuộn tới khối cầu thủ."
          }
        },
        {
          key: "st-head", id: "LG-03", name: "Tiêu đề BXH",
          sel: "#lg-standings-heading", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Tên giải và nhãn mùa đang dùng trong template.",
            count: "1 tiêu đề và 1 nhãn mùa.",
            order: "Tên giải bên trái, mùa bên phải.",
            display: "“Bảng xếp hạng chi tiết - {giải}” và nhãn mùa.",
            states: ["Mobile xuống dòng.", "FA Cup ẩn cùng bảng xếp hạng.", "Nhãn mùa trong bản hiện tại có thể lệch dữ liệu."],
            navigation: ""
          }
        },
        {
          key: "st-table", id: "LG-03", name: "Bảng xếp hạng",
          sel: "#lg-standings-card .vne-table-responsive", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "standings từ /api/league-detail. Số hòa lấy số trận trừ thắng và thua.",
            count: "1 hàng cho mỗi đội trong nguồn.",
            order: "Theo hạng từ cao xuống thấp.",
            display: [
              { label: "Cột dữ liệu", text: "Hạng, logo, tên đội, số trận, T/H/B, BT/BB, hiệu số, điểm." },
              { label: "Phong độ", text: "Hiện tối đa 5 ô, căn phải trong cột." }
            ],
            states: ["Rỗng có thông báo.", "Thiếu phong độ có ô trống.", "Vạch màu chỉ hiện khi giải có cấu hình và bảng đủ số đội.", "Trang Giải xếp hạng 5 NHA vào Europa League, trang Trận hiện khác.", "Mobile giữ cột hạng và tên đội khi cuộn."],
            navigation: "Tên đội mở trang đội."
          }
        },
        {
          key: "st-legend", id: "LG-03", name: "Chú giải BXH",
          sel: "#standings-legend-container, #lg-standings-card .lg-standings-notes", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Cấu hình vùng hạng của giải và nhãn viết tắt trong template.",
            count: "Số dòng màu theo cấu hình. Có chú thích T/H/B và cột số liệu.",
            order: "Nhóm thứ hạng trước, phong độ và từ viết tắt sau.",
            display: "Mỗi màu đi kèm nhãn. Nhóm dùng chung màu dùng chung một dòng nhãn.",
            states: ["Thiếu nhóm màu hoặc bảng thiếu đội thì ẩn chú giải màu.", "Các chú thích viết tắt vẫn hiện."],
            navigation: ""
          }
        },
        {
          key: "st-scorers", id: "LG-03", name: "Bảng cầu thủ ghi bàn",
          sel: ".vne-full-standings-card.lg-full-scorers", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Toàn bộ topscorers của giải.",
            count: "1 hàng mỗi cầu thủ trong nguồn, thường 20.",
            order: "Theo thứ tự ghi bàn do nguồn trả.",
            display: "Hạng, cầu thủ, CLB, quốc tịch, vị trí, số trận, kiến tạo và bàn. Ba hạng đầu có màu riêng.",
            states: ["Rỗng hiện “Đang cập nhật danh sách ghi bàn.” Quốc tịch và vị trí được Việt hóa khi có đối chiếu."],
            navigation: "Tên CLB mở trang đội."
          }
        },
        {
          key: "st-ad", id: "LG-03", name: "Quảng cáo 300×600",
          sel: ".lg-standings-sidebar", status: "ok", tab: "bang-xep-hang",
          rule: adRight
        }
      ]
    },
    {
      key: "doi", name: "Chi tiết đội", match: /^\/doi-bong\//,
      readingGuide: [
        { key: "banner", summary: "Nắm cách nhận diện đội, theo dõi và chuyển giữa các tab.", related: ["follow", "tabs"] },
        { key: "news", summary: "Nắm thứ tự ưu tiên tin và cách đọc nhanh lịch, kết quả gần đây và vị trí của đội.", related: ["hero", "strip", "side-schedule", "side-standings"] },
        { key: "fx-days", label: "Timeline lịch thi đấu", summary: "Chọn ngày hoặc vòng trên timeline và mở Bộ lọc Ngày, Tuần, Vòng.", related: ["filter", "fx-filter-panel"] },
        { key: "fx-list", label: "Danh sách lịch thi đấu", summary: "Đọc các nhóm trận bên dưới timeline và chuyển sang Kết quả khi đội hết lịch.", related: ["fx-row", "fx-empty", "fx-news"] },
        { key: "fx-standings", label: "Bảng xếp hạng bên phải", summary: "Xem nhanh vị trí của đội và mở bảng xếp hạng đầy đủ.", related: [] },
        { key: "rs-days", label: "Timeline kết quả", summary: "Chọn mốc thời gian và dùng Bộ lọc Ngày, Tuần, Vòng để đổi phạm vi kết quả.", related: ["rs-filter", "rs-filter-panel"] },
        { key: "rs-list", label: "Danh sách trận đã đấu", summary: "Xem kết quả theo ngày, đọc tỷ số và mở chi tiết từng trận.", related: ["rs-row", "rs-news"] },
        { key: "rs-schedule", label: "Khối Lịch thi đấu", summary: "Xem nhanh lịch sắp tới của đội ở cột phải và mở lịch đầy đủ.", related: ["rs-standings"] },
        { key: "standings", summary: "Nắm cách tìm hàng đội đang xem, đọc bảng chia nhóm và chú giải.", related: ["st-head", "st-table", "st-current", "st-groups", "st-legend", "st-schedule"] },
        { key: "squad", summary: "Nắm cách xem tổng quan đội hình, lọc vị trí và đọc sơ đồ chiến thuật.", related: ["sq-head", "sq-cards", "sq-pos", "sq-groups", "sq-player-row", "sq-pitch", "sq-schedule", "sq-standings"] }
      ],
      regions: [
        {
          key: "top-ad", id: "CH-10", name: "Quảng cáo Masthead",
          sel: ".ltd-top-ad", status: "ok",
          rule: {
            source: "Khung quảng cáo đặt sẵn trong template trang.",
            count: "1 khung.",
            order: "Trên thanh đầu trang.",
            display: "Trên mobile ≤768 px, hiện khung giữ chỗ Ads Masthead rộng hết màn hình, tỷ lệ 2:1.",
            states: ["Trên desktop, vùng ẩn.", "Trên mobile, khung cuộn cùng nội dung."],
            navigation: ""
          }
        },
        {
          key: "header", id: "CH-10", name: "Header",
          sel: ".ltd-site-header", status: "ok",
          rule: {
            source: "Template thanh đầu trang và phiên tài khoản demo.",
            count: "1 thanh, 3 tiện ích gồm Tìm kiếm, Tài khoản và Thông báo.",
            order: "Logo và điều hướng trước, tiện ích sau.",
            display: "Đầu trang có logo VnExpress, mục Thể thao và các tiện ích.",
            states: ["Logo thu gọn ở ≤640 px.", "Mục Thể thao ẩn ở ≤414 px.", "Khi cột lọc trái hiện trên trang Lịch/Kết quả, ô tìm desktop nhường chỗ cho cột lọc."],
            navigation: "Logo mở trang chủ VnExpress. Thể thao mở /the-thao trên VnExpress. Các liên kết bóng đá mở trang tương ứng. Tìm kiếm, Tài khoản và Thông báo mở hộp."
          }
        },
        {
          key: "header-search", id: "CH-11", name: "Tìm kiếm đội bóng, giải đấu",
          sel: ".ltd-header-search-mobile, .ltd-header-search-desktop", status: "ok",
          rule: {
            source: "Danh mục /api/config và /api/teams, cùng các đội đã theo dõi trong trình duyệt.",
            count: "6 đội phổ biến ở trạng thái thu gọn. Khi tìm, hiện toàn bộ mục khớp theo nhóm. Giải hiển thị theo danh mục.",
            order: "Đội của tôi, Đội bóng phổ biến hoặc Đội bóng, rồi Giải đấu. Giữ thứ tự nguồn trong từng nhóm.",
            display: "Hộp có ô tìm, các nhóm gợi ý, nút X và “Xem tất cả” dưới nhóm đội phổ biến nếu có thêm đội.",
            states: ["Khi gõ, nhóm phổ biến đổi thành Đội bóng.", "Nhóm rỗng được ẩn.", "Khi tải, tải lỗi hoặc không khớp, dòng trạng thái báo tương ứng."],
            navigation: "Bấm kết quả đội hoặc giải để mở Tổng quan tương ứng."
          },
          taskflow: headerSearchFlow
        },
        {
          key: "account", id: "CH-10", name: "Nút Tài khoản",
          sel: "[data-auth-account]", status: "ok",
          rule: {
            source: "Phiên đăng nhập demo của trình duyệt.",
            count: "1 nút, 1 bảng tài khoản khi mở.",
            order: "Trong cụm tiện ích đầu trang.",
            display: "Khách thấy biểu tượng tài khoản. Sau đăng nhập, nút hiện avatar hoặc chữ cái đầu của tên.",
            states: ["Khách mở hộp Đăng nhập / Tạo tài khoản.", "Phiên đã đăng nhập mở menu có tên, email, mục yêu thích và Đăng xuất."],
            navigation: "Đăng xuất giữ người đọc ở trang hiện tại. Mục Đội và giải yêu thích mở phần quản lý trên trang Lịch."
          },
          taskflow: accountFlow
        },
        {
          key: "auth-dialog", id: "AUTH-01", name: "Hộp đăng nhập",
          sel: "dialog.vne-auth[open] .vne-auth__body:not(:has(.vne-auth__intro))", status: "sim",
          rule: {
            source: "Thông tin nhập và hồ sơ mẫu, phiên lưu trong trình duyệt.",
            count: "2 màn cho đăng nhập email, mỗi màn 1 ô nhập. Có thêm lựa chọn đăng nhập liên kết mô phỏng.",
            order: "Email trước, mật khẩu sau. Lời mời theo dõi đứng trước màn email nếu mở từ sao theo dõi.",
            display: "Hộp có tiêu đề, nút đóng, ô nhập, nút Tiếp tục. Email và mật khẩu demo được điền sẵn.",
            states: ["Email sai định dạng làm nút Tiếp tục bị khóa.", "Mật khẩu dưới 6 ký tự báo lỗi.", "Đăng nhập liên kết hiển thị bước chờ rồi hoàn tất demo."],
            navigation: "Hoàn tất hoặc đóng sẽ quay về vùng mở hộp. Đăng nhập thành công áp dụng thao tác theo dõi đang chờ nếu có."
          },
          taskflow: authDialogFlow
        },
        {
          key: "notifications", id: "CH-10", name: "Thông báo",
          sel: ".ltd-header-notifications", status: "ok",
          rule: {
            source: "Nội dung trống khai báo trong template, chưa có nguồn thông báo.",
            count: "0 thông báo.",
            order: "—",
            display: "Bảng nằm dưới nút chuông và hiện “Chưa có thông báo.”",
            states: ["Mặc định đóng.", "Khi mở, nút chuông thể hiện trạng thái mở."],
            navigation: "Mở và đóng tại chỗ."
          },
          taskflow: notificationsFlow
        },
        {
          key: "footer", id: "CH-10", name: "Chân trang",
          sel: "footer.site-footer", status: "ok",
          rule: {
            source: "Danh mục liên kết và nội dung liên hệ trong template chân trang.",
            count: "1 chân trang. Số liên kết theo danh mục.",
            order: "Mục chuyên mục, ứng dụng và thông tin liên hệ theo thứ tự trong template.",
            display: "Hiện ở cuối trang.",
            states: ["Các nhóm liên kết sắp lại theo chiều rộng màn hình."],
            navigation: "Mở chuyên mục, trang tải ứng dụng hoặc liên kết liên hệ tương ứng."
          }
        },
        {
          key: "back", id: "LTD-15", name: "Nút về đầu trang",
          sel: ".football-back-to-top", status: "ok",
          rule: {
            source: "Vị trí cuộn của trang hiện tại.",
            count: "1 nút.",
            order: "Cố định ở góc dưới bên phải.",
            display: "Nút hình mũi tên lên.",
            states: ["Cuộn mượt khi hệ thống cho phép chuyển động.", "Chế độ giảm chuyển động cuộn ngay."],
            navigation: "Về đầu trang hiện tại. Trên Lịch/Kết quả, bộ lọc được giữ."
          },
          taskflow: backFlow
        },
        {
          key: "banner", id: "TM-04", name: "Menu bar",
          sel: ".vne-league-banner", status: "ok",
          rule: {
            source: "/api/team-detail, đọc mã đội từ cuối slug.",
            count: "1 banner với 1 đội.",
            order: "Logo và tên đội, tab và nút Theo dõi.",
            display: [
              { label: "Khi cuộn", text: "Banner ghim trên trang." },
              { label: "Khi URL chưa có tab", text: "Chọn Tổng quan." }
            ],
            states: ["Mobile chuyển nút theo dõi lên cạnh tên, tab xuống hàng.", "Đang tải hiện khung chờ.", "Lỗi có Thử lại.", "Logo lỗi dùng ảnh thay thế."],
            navigation: "Tên và logo mở Tổng quan của đội. Các tab mở nội dung tương ứng."
          }
        },
        {
          key: "follow", id: "FAV-01", name: "Nút Theo dõi đội",
          sel: "#tm-favorite-team", status: "ok",
          rule: {
            source: "ID đội và danh sách đội đã theo dõi theo phiên demo trong trình duyệt.",
            effects: followImpact,
            count: "1 nút.",
            order: "Sau hàng tab trên desktop, cạnh tên đội trên mobile.",
            display: "Sao rỗng và nhãn “Theo dõi”.",
            states: ["Khi đã lưu hiện sao đặc và “Đang theo dõi”.", "Nút bị khóa khi chưa có ID đội.", "Thêm hoặc bỏ có thông báo."],
            navigation: "Khách mở hộp đăng nhập. Thêm hoặc bỏ theo dõi diễn ra tại chỗ."
          },
          taskflow: [
            "Bấm Theo dõi trên banner.",
            "Nếu là khách, đăng nhập để trang lưu đội đang chờ. Nếu đã đăng nhập, nút đổi trực tiếp sang Đang theo dõi.",
            "Bấm lại để bỏ theo dõi. Trang cập nhật nhãn và hiện thông báo."
          ]
        },
        {
          key: "tabs", id: "TM-04", name: "Thanh tab",
          sel: ".tm-bar-tabs", status: "ok",
          rule: {
            source: "Cấu hình tab của Chi tiết đội và slug đang xem.",
            count: "5 tab.",
            order: "Tổng quan, Lịch thi đấu, Kết quả, Bảng xếp hạng, Đội hình.",
            display: "Tổng quan có icon nhà. Tab đang chọn có gạch chân.",
            states: ["Mobile rút Bảng xếp hạng thành BXH.", "Mở tab trực tiếp bằng nút đưa nội dung về đầu và bộ lọc về mặc định.", "Đội hình trở về Tất cả."],
            navigation: "Mở tab tương ứng của đội. Quay lại hoặc Tiến tới đọc tab từ URL."
          },
          taskflow: [
            "Bấm một tab trong banner.",
            "Trang đổi nội dung và địa chỉ, cuộn lên đầu. Bộ lọc trở về mặc định. Đội hình về Tất cả.",
            "Dùng Quay lại hoặc Tiến tới để đọc tab theo URL."
          ]
        },
        {
          key: "strip", id: "TM-04", name: "Dải trận (đang ẩn)",
          sel: ".vne-top-schedule-widget", status: "hidden",
          rule: {
            source: "topMatches từ /api/team-detail.",
            count: "0 trận trên giao diện hiện tại.",
            order: "—",
            display: "Dải trận đang ẩn.",
            states: [],
            navigation: ""
          }
        },
        {
          key: "hero", id: "TM-04", name: "Tin lớn",
          sel: "#league-hero-article-container", status: "ok", tab: "tong-quan",
          rule: {
            source: "Tin đầu của danh sách tin đội từ /api/team-detail.",
            count: "1 tin.",
            order: "Trước danh sách tin.",
            display: "Ảnh lớn, tiêu đề, đoạn mở đầu và thời gian.",
            states: ["Tin đầu có thể đến từ nguồn tin thể thao chung nếu thiếu tin đội."],
            navigation: "Ảnh hoặc tiêu đề mở bài viết tương ứng."
          }
        },
        {
          key: "news", id: "TM-04", name: "Listing stream",
          sel: "#tab-pane-tong-quan .vne-league-news-column", status: "ok", tab: "tong-quan",
          rule: {
            source: "RSS Thể thao VnExpress qua /api/team-detail.",
            count: "Tối đa 30 tin, gồm 1 tin lớn và tối đa 29 tin dưới.",
            order: "Tin nhắc đến đội, sau đó tin về giải chính, cuối cùng là tin còn lại từ nguồn.",
            display: [
              { label: "Tin lớn", text: "Ảnh, tiêu đề và đoạn mở đầu." },
              { label: "Danh sách tin", text: "Nằm bên dưới tin lớn." }
            ],
            states: [
              { label: "Rỗng", text: "Hiện “Đang cập nhật tin tức...”." },
              { label: "Mobile", text: "Chèn lịch hoặc kết quả và Bảng xếp hạng sau tin thứ ba khi có dữ liệu." },
              { label: "Tin dự phòng", text: "Có thể thuộc môn khác." }
            ],
            navigation: "Ảnh hoặc tiêu đề mở bài."
          }
        },
        {
          key: "ad-overview", id: "TM-04", name: "Quảng cáo 300×600",
          sel: ".vne-league-sidebar-column > .vne-news-ad", status: "ok", tab: "tong-quan",
          rule: adRight
        },
        {
          key: "side-schedule", id: "TM-01", name: "Lịch thi đấu (khối)",
          sel: "#tm-sidebar-schedule", status: "ok", tab: "tong-quan",
          rule: {
            source: "Lịch và kết quả từ /api/team-detail.",
            count: "Tối đa 3 trận.",
            order: "Lịch theo giờ từ sớm đến muộn. Kết quả theo giờ từ mới đến cũ.",
            display: [
              { label: "Thành phần", text: "Tiêu đề Lịch thi đấu hoặc Kết quả, tên hai đội độ đậm 400 và nút Xem thêm." },
              { label: "Lịch thi đấu", text: "Hiện ngày/tháng và giờ đá. Giờ dùng cỡ 18 px." },
              { label: "Kết quả", text: "Hiện tỷ số, nhãn KT và giờ bắt đầu trận. Giờ dùng cỡ 12 px." }
            ],
            states: [
              { label: "Khi có trận đã xong hôm nay hoặc hết lịch sắp tới", text: "Đổi sang Kết quả." },
              { label: "Dấu tam giác", text: "Chỉ đội thắng, kể cả thắng luân lưu. Trận hòa không có tam giác." },
              { label: "Mobile", text: "Chèn khối sau tin thứ ba." }
            ],
            navigation: [
              { label: "Tên đội", text: "Mở trang đội." },
              { label: "Hàng trận", text: "Mở chi tiết trận." },
              { label: "Xem thêm", text: "Mở Lịch thi đấu hoặc Kết quả của đội theo tiêu đề khối." }
            ]
          }
        },
        {
          key: "side-standings", id: "TM-01", name: "BXH rút gọn",
          sel: "#tm-sidebar-standings", status: "ok", tab: "tong-quan",
          rule: teamMiniStandings
        },
        {
          key: "fixtures", id: "TM-05", name: "Tab Lịch thi đấu",
          sel: "#tab-pane-lich-thi-dau", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Trận của đội từ /api/team-detail, đối chiếu ID đội trên 28 giải.",
            count: "Tất cả ngày có trận từ Hôm nay trong dữ liệu. Mỗi trận xuất hiện một lần.",
            order: [
              { label: "Theo ngày", text: "Xếp từ gần đến xa." },
              { label: "Trong mỗi ngày ở bản chạy", text: "Xếp theo giờ tăng dần." },
              { label: "Yêu cầu còn chờ", text: "Đưa trận LIVE lên đầu. Trận LIVE bắt đầu muộn hơn đứng trước." }
            ],
            display: "Tiêu đề, thanh ngày, Bộ lọc, danh sách theo ngày và tin cuối tab.",
            states: ["Có thể có trận đã kết thúc trong Hôm nay.", "Trận ngày trước còn đá đưa về Hôm nay.", "Các ngày tới có thể chứa trận hoãn hoặc hủy.", "Hết lịch thì ẩn thanh ngày và có nút xem kết quả."],
            navigation: "Tên đội mở trang đội, phần còn lại mở trận. Nút trong trạng thái hết lịch mở Kết quả của chính đội đó."
          },
          taskflow: doiFixturesFlow
        },
        {
          key: "fx-days", id: "TM-05", name: "Timeline lịch thi đấu",
          sel: "#tab-pane-lich-thi-dau .tm-fixture-controls", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Ngày có trận trong Lịch thi đấu của đội sau bộ lọc.",
            count: "1 ô mỗi ngày có trận.",
            order: "Từ gần đến xa.",
            display: "Dải ngày và nút Bộ lọc. Mỗi ô hiện thứ hoặc Hôm nay cùng ngày/tháng.",
            states: [
              { label: "Mặc định", text: "Chọn ngày có trận gần nhất. Ô ngày tự đổi theo nhóm trận đang đọc." },
              { label: "Còn ngày để cuộn", text: "Mũi tên và lớp mờ chỉ hiện ở phía còn ngày. Ở đầu dải chỉ hiện bên phải, ở cuối dải chỉ hiện bên trái nếu còn ngày." },
              { label: "Dải vừa khung hoặc đang xem theo vòng", text: "Ẩn mũi tên và lớp mờ." },
              { label: "Một ngày và chưa lọc", text: "Có thể ẩn thanh ngày." },
              { label: "Hết lịch", text: "Ẩn thanh ngày và Bộ lọc." }
            ],
            navigation: [
              { label: "Mũi tên hoặc vuốt ngang", text: "Xem thêm ngày." },
              { label: "Ô ngày", text: "Cuộn tới nhóm trận tương ứng." },
              { label: "Nút Bộ lọc", text: "Mở hộp bộ lọc của tab đang xem." }
            ]
          },
          taskflow: doiFixturesFlow
        },
        {
          key: "filter", id: "CH-09", name: "Bộ lọc của đội",
          sel: "#tm-fixture-filter-toggle", status: "ok", tab: "lich-thi-dau",
          rule: teamFilter,
          taskflow: teamFilterFlow
        },
        {
          key: "fx-filter-panel", id: "CH-09", name: "Hộp bộ lọc (Lịch thi đấu)",
          sel: "#tm-fixture-filter-panel", status: "ok", tab: "lich-thi-dau",
          rule: teamFilter,
          taskflow: teamFilterFlow
        },
        {
          key: "fx-list", id: "TM-05", name: "Danh sách lịch thi đấu",
          sel: "#fixtures-matches-container", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Trận của đội từ /api/team-detail, gộp các giải đội tham gia.",
            count: "Tất cả trận trong các ngày khớp phạm vi. Ngày luôn mở.",
            order: [
              { label: "Theo ngày", text: "Xếp từ gần đến xa." },
              { label: "Trong mỗi ngày ở bản chạy", text: "Xếp theo giờ tăng dần." },
              { label: "Yêu cầu còn chờ", text: "Đưa trận LIVE lên đầu. Trận LIVE bắt đầu muộn hơn đứng trước." }
            ],
            display: "Tiêu đề ngày bỏ số 0 đầu, sau đó đến các hàng trận.",
            states: ["Hôm nay có thể gồm trận đã kết thúc và trận còn đang đá từ ngày trước.", "Các ngày tới có lịch và có thể có trận hoãn hoặc hủy.", "Lọc không khớp hiện thông báo."],
            navigation: "Tên đội mở trang đội, phần còn lại mở trận."
          },
          taskflow: doiFixturesFlow
        },
        {
          key: "fx-row", id: "CH-02", name: "Hàng trận",
          sel: "#fixtures-matches-container .tm-schedule-match", status: "ok", tab: "lich-thi-dau",
          rule: teamRow
        },
        {
          key: "fx-empty", id: "TM-05", name: "Không còn lịch sắp tới",
          sel: "#fixtures-matches-container .tm-no-fixtures", status: "ok", tab: "lich-thi-dau",
          rule: {
            source: "Lịch của đội trước khi áp dụng bộ lọc.",
            count: "0 trận từ Hôm nay trở đi.",
            order: "—",
            display: "“Chưa có lịch thi đấu sắp tới của {đội}.” và nút “Xem kết quả đã diễn ra”.",
            states: ["Ẩn thanh ngày và nút Bộ lọc.", "Lọc rỗng dùng thông báo theo bộ lọc, không dùng trạng thái hết lịch này."],
            navigation: "Mở Kết quả của chính đội đang xem."
          }
        },
        {
          key: "fx-news", id: "TM-05", name: "Tin cuối tab",
          sel: "#fixtures-results-news-section", status: "bug", tab: "lich-thi-dau",
          rule: teamTabNews
        },
        {
          key: "fx-ad", id: "TM-05", name: "Quảng cáo 300×600",
          sel: "#tab-pane-lich-thi-dau .vne-news-ad", status: "ok", tab: "lich-thi-dau",
          rule: adRight
        },
        {
          key: "fx-standings", id: "TM-01", name: "Bảng xếp hạng bên phải",
          sel: "#tm-fixtures-standings", status: "ok", tab: "lich-thi-dau",
          rule: teamMiniStandings
        },
        {
          key: "results", id: "TM-02", name: "Tab Kết quả",
          sel: "#tab-pane-ket-qua", status: "ok", tab: "ket-qua",
          rule: {
            source: "Trận của đội từ /api/team-detail.",
            count: "Mọi kết quả trong phạm vi nguồn và trận đang đá thuộc Hôm nay.",
            order: "Ngày mới đến cũ. Trận cùng ngày theo giờ tăng dần ở bản hiện tại.",
            display: "Tiêu đề Kết quả bóng đá {đội}, thanh ngày, Bộ lọc, danh sách và tin cuối tab.",
            states: ["Trận còn đang đá từ ngày trước đưa về Hôm nay.", "Ngày trống hoặc không có kết quả hiện thông báo tương ứng."],
            navigation: "Tên đội mở trang đội. Hàng mở trang trận."
          },
          taskflow: doiResultsFlow
        },
        {
          key: "rs-days", id: "TM-02", name: "Timeline kết quả",
          sel: "#tab-pane-ket-qua .tm-fixture-controls", status: "ok", tab: "ket-qua",
          rule: {
            source: "Các ngày có kết quả hoặc có trận đang đá trong danh sách của đội sau bộ lọc.",
            count: "1 ô mỗi ngày có trận.",
            order: resultsDateOrder,
            display: "Dải ngày có thứ hoặc Hôm nay và ngày/tháng, nút Bộ lọc.",
            states: ["Mặc định chọn ngày mới nhất có dữ liệu.", "Mũi tên và lớp mờ xuất hiện ở mép còn ngày để cuộn.", "Cuộn danh sách trận cập nhật ô ngày đang đọc."],
            navigation: [
              { label: "Mũi tên hoặc vuốt ngang", text: "Xem thêm ngày." },
              { label: "Ô ngày", text: "Cuộn tới nhóm trận tương ứng." },
              { label: "Nút Bộ lọc", text: "Mở hộp bộ lọc của tab đang xem." }
            ]
          },
          taskflow: doiResultsFlow
        },
        {
          key: "rs-filter", id: "CH-09", name: "Bộ lọc (Kết quả)",
          sel: "#tm-results-filter-toggle", status: "ok", tab: "ket-qua",
          rule: teamFilter,
          taskflow: teamFilterFlow
        },
        {
          key: "rs-filter-panel", id: "CH-09", name: "Hộp bộ lọc (Kết quả)",
          sel: "#tm-results-filter-panel", status: "ok", tab: "ket-qua",
          rule: teamFilter,
          taskflow: teamFilterFlow
        },
        {
          key: "rs-list", id: "TM-02", name: "Danh sách trận đã đấu",
          sel: "#hub-matches-container", status: "ok", tab: "ket-qua",
          rule: {
            source: "Trận đã kết thúc và trận đang đá của đội, từ /api/team-detail.",
            count: "Tất cả kết quả trong các ngày khớp phạm vi. Mỗi trận xuất hiện một lần.",
            order: "Ngày mới đến cũ. Trong ngày theo giờ tăng dần ở bản hiện tại.",
            display: "Tiêu đề Hôm nay hoặc thứ, ngày/tháng/năm, rồi đến hàng trận.",
            states: ["Trận còn đang đá từ ngày trước đưa về Hôm nay.", "Không có kết quả phù hợp thì hiện thông báo."],
            navigation: "Tên đội mở trang đội. Hàng mở trận."
          },
          taskflow: doiResultsFlow
        },
        {
          key: "rs-row", id: "CH-02", name: "Hàng trận",
          sel: "#hub-matches-container .tm-schedule-match", status: "ok", tab: "ket-qua",
          rule: teamRow
        },
        {
          key: "rs-news", id: "TM-02", name: "Tin cuối tab",
          sel: "#hub-results-news-section", status: "bug", tab: "ket-qua",
          rule: teamTabNews
        },
        {
          key: "rs-ad", id: "TM-02", name: "Quảng cáo 300×600",
          sel: "#tab-pane-ket-qua .vne-news-ad", status: "ok", tab: "ket-qua",
          rule: adRight
        },
        {
          key: "rs-schedule", id: "TM-01", name: "Khối Lịch thi đấu",
          sel: "#tm-results-schedule", status: "ok", tab: "ket-qua",
          rule: teamUpcoming
        },
        {
          key: "rs-standings", id: "TM-01", name: "Khối Bảng xếp hạng",
          sel: "#tm-results-standings", status: "ok", tab: "ket-qua",
          rule: teamMiniStandings
        },
        {
          key: "standings", id: "TM-05", name: "Tab Bảng xếp hạng",
          sel: "#tab-pane-bang-xep-hang", status: "bug", tab: "bang-xep-hang",
          rule: {
            source: "Bảng giải chính từ /api/team-detail, gồm bảng chia nhóm nếu có.",
            count: "Toàn bộ các đội trong nguồn.",
            order: [
              { label: "Thứ tự bảng", text: "Bảng có đội đang xem đứng trước các bảng khác." },
              { label: "Trong từng bảng", text: "Xếp hàng theo thứ hạng." }
            ],
            display: "Tiêu đề, nhãn mùa, bảng số liệu, phong độ và chú giải. Hàng đội đang xem có nền nhấn.",
            states: [
              { label: "Rỗng", text: "Hiện thông báo." },
              { label: "Mobile", text: "Bảng cuộn ngang, giữ hạng và CLB. Cột điểm chuyển ngay sau cột Bại." },
              { label: "Giải chia nhóm", text: "Hiện tiêu đề từng bảng." }
            ],
            navigation: "Tên đội mở trang đội tương ứng."
          }
        },
        {
          key: "st-head", id: "TM-05", name: "Tiêu đề BXH",
          sel: "#tab-pane-bang-xep-hang .vne-subpage-header-bar", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Tên giải chính, tên đội và nhãn mùa ở template.",
            count: "1 tiêu đề và 1 nhãn mùa.",
            order: "Tên giải và đội trước, mùa sau.",
            display: "“Bảng xếp hạng chi tiết - {giải} ({đội})” cạnh nhãn mùa.",
            states: ["Mobile xuống dòng.", "Nhãn mùa trong bản hiện tại có thể lệch dữ liệu."],
            navigation: ""
          }
        },
        {
          key: "st-table", id: "TM-05", name: "Bảng xếp hạng đội",
          sel: "#tab-pane-bang-xep-hang .vne-table-responsive", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Bảng giải chính từ /api/team-detail. Số trận hòa là số trận trừ thắng và thua.",
            count: "1 hàng mỗi đội. Tối đa 5 ô phong độ mỗi hàng.",
            order: "Theo thứ hạng trong mỗi bảng.",
            display: [
              { label: "Cột dữ liệu", text: "Hạng, CLB, số trận, T/H/B, BT/BB, hiệu số, điểm và phong độ." },
              { label: "Phong độ", text: "Các ô căn phải trong cột." },
              { label: "Đội đang xem", text: "Tô hàng nếu có đội trong bảng." }
            ],
            states: ["Thiếu phong độ hiện dấu gạch.", "Rỗng có thông báo và ẩn chú giải.", "Bảng thường tô hạng 1–4, 5–6 và ba hạng cuối.", "Bảng chia nhóm tô nhất và cuối bảng khi đủ điều kiện.", "Mobile giữ hạng, CLB và đổi vị trí cột điểm."],
            navigation: "Tên đội mở trang đội."
          }
        },
        {
          key: "st-current", id: "TM-05", name: "Hàng đội đang xem",
          sel: "#full-standings-tbody .vne-current-team-row", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "ID đội đang xem đối chiếu với các hàng BXH.",
            count: "Tối đa 1 hàng được tô.",
            order: "Giữ đúng thứ hạng của đội.",
            display: "Hàng đội đang xem có nền nhấn, giữ nguyên số liệu.",
            states: ["Nếu bảng không có đội, không có hàng tô."],
            navigation: "Tên đội mở Tổng quan của đội đó."
          }
        },
        {
          key: "st-groups", id: "TM-05", name: "Nhóm bảng (giải chia bảng)",
          sel: "#full-standings-tbody .tm-st-group-row", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Tên nhóm và thứ hạng trong dữ liệu BXH của đội.",
            count: "Tất cả các nhóm từ nguồn, chỉ phân nhóm khi có từ 2 bảng.",
            order: "Bảng của đội đứng trước, các bảng còn lại bên dưới.",
            display: "“Bảng {tên} · {giải}”, nhãn “Các bảng khác”, tiêu đề cột lặp lại. Có chú giải sau bảng đầu và cuối danh sách.",
            states: ["Giải chỉ có một bảng thì không hiện nhóm.", "Tô nhất bảng và tô cuối bảng nếu có ít nhất 3 đội."],
            navigation: "Tên đội mở trang đội tương ứng."
          }
        },
        {
          key: "st-legend", id: "TM-05", name: "Chú giải BXH",
          sel: "#tm-standings-footer", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Cấu hình vạch màu và viết tắt từ template BXH đội.",
            count: "3 nhóm màu ở bảng thường. Tối đa 2 nhóm ở giải chia bảng.",
            order: "Nhóm hạng, phong độ, chữ viết tắt.",
            display: "Nhãn vùng hạng và ký hiệu T, H, B, Tr, BT, BB, HS.",
            states: ["Khi chia bảng chỉ hiện Nhất bảng và Cuối bảng theo dữ liệu.", "Thiếu bảng xếp hạng thì ẩn."],
            navigation: ""
          }
        },
        {
          key: "st-ad", id: "TM-05", name: "Quảng cáo 300×600",
          sel: ".tm-standings-sidebar .vne-news-ad", status: "ok", tab: "bang-xep-hang",
          rule: adRight
        },
        {
          key: "st-schedule", id: "TM-01", name: "Khối Lịch thi đấu",
          sel: "#tm-standings-schedule", status: "ok", tab: "bang-xep-hang",
          rule: teamUpcoming
        },
        {
          key: "squad", id: "TM-03", name: "Tab Đội hình",
          sel: "#tab-pane-doi-hinh", status: "sim", tab: "doi-hinh",
          rule: {
            source: "squad từ /api/team-detail, gồm dữ liệu mẫu hoặc dữ liệu sinh tự động.",
            count: "4 chỉ số, 5 lựa chọn vị trí và toàn bộ cầu thủ trong nhóm đang chọn.",
            order: "Tổng quan, tab vị trí và danh sách. Sơ đồ ở cột phụ trên desktop.",
            display: "Tiêu đề, thống kê đội, Danh sách/Sơ đồ, nhóm cầu thủ và nút Thống kê từng người.",
            states: ["Tất cả được chọn mặc định.", "Nhóm rỗng không hiện.", "Thiếu số liệu hiện dấu gạch.", "Chọn vị trí giới hạn danh sách."],
            navigation: "Tên giải mở Tổng quan giải. Lọc vị trí và mở thống kê cầu thủ tại chỗ."
          },
          taskflow: squadFlow
        },
        {
          key: "sq-head", id: "TM-03", name: "Tiêu đề đội hình",
          sel: ".tm-squad-header", status: "ok", tab: "doi-hinh",
          rule: {
            source: "Tên, logo đội và metadata giải chính.",
            count: "1 tiêu đề, tối đa 1 liên kết giải.",
            order: "Tên đội trước, giải sau.",
            display: "“Đội hình {đội}” và “Thuộc giải” kèm logo.",
            states: ["Mobile xếp dọc.", "Thiếu slug thì ẩn liên kết.", "Ảnh lỗi được ẩn."],
            navigation: "Bấm tên giải mở Tổng quan của giải."
          }
        },
        {
          key: "sq-cards", id: "TM-03", name: "Thẻ tổng quan đội hình",
          sel: "#squad-overview-cards", status: "sim", tab: "doi-hinh",
          rule: {
            source: "squad.overview từ /api/team-detail, số liệu mẫu hoặc do máy chủ sinh.",
            count: "4 thẻ.",
            order: "Đội một, Tuổi trung bình, Ngoại binh, Giá trị ước tính.",
            display: [
              { label: "Desktop", text: "Xếp một hàng." },
              { label: "Mobile", text: "Xếp lưới 2 × 2." },
              { label: "Số thập phân", text: "Dùng dấu phẩy." }
            ],
            states: ["Giá trị thiếu dùng dấu gạch."],
            navigation: ""
          }
        },
        {
          key: "sq-pos", id: "TM-03", name: "Tab vị trí",
          sel: "#squad-pos-tabs", status: "ok", tab: "doi-hinh",
          rule: {
            source: "Cầu thủ trong squad, đếm theo posCode.",
            count: "5 tab.",
            order: "Tất cả, Thủ môn, Hậu vệ, Tiền vệ, Tiền đạo.",
            display: "Tất cả được chọn mặc định. Mỗi nhãn kèm số cầu thủ. Tab đang chọn có gạch chân.",
            states: ["Mobile vuốt ngang nếu thiếu chỗ.", "Mở lại tab Đội hình từ banner trở về Tất cả."],
            navigation: "Bấm tab để lọc danh sách tại chỗ."
          },
          taskflow: squadFlow
        },
        {
          key: "sq-groups", id: "TM-03", name: "Danh sách cầu thủ",
          sel: "#squad-groups-container", status: "sim", tab: "doi-hinh",
          rule: {
            source: "Danh sách squad theo vị trí.",
            count: "Tối đa 4 nhóm, mỗi nhóm hiện đủ cầu thủ phù hợp.",
            order: "Thủ môn, Hậu vệ, Tiền vệ, Tiền đạo.",
            display: "Tiêu đề nhóm, bảng số áo, cầu thủ, trận, bàn, điểm và nút Thống kê.",
            states: ["Ẩn nhóm rỗng.", "Thiếu số liệu hiện dấu gạch.", "Nút Thống kê mở dòng chi tiết."],
            navigation: "Chọn vị trí hoặc mở thống kê ngay trong tab."
          },
          taskflow: squadFlow
        },
        {
          key: "sq-player-row", id: "TM-05", name: "Hàng cầu thủ",
          sel: "#squad-groups-container [data-action=\"toggleSquadPlayerStats\"]", status: "sim", tab: "doi-hinh",
          rule: {
            source: "Hồ sơ và số liệu cầu thủ từ squad.",
            count: "1 cầu thủ mỗi hàng.",
            order: "Trong nhóm vị trí của cầu thủ.",
            display: "Số áo, tên, ảnh, vai trò, trận, bàn, điểm và nút Thống kê.",
            states: ["Khi mở thêm quốc tịch, tuổi, chiều cao, chân thuận, bàn, kiến tạo, điểm.", "Dữ liệu thiếu hiện dấu gạch.", "Mobile chuyển một số số liệu phụ vào vùng mở rộng."],
            navigation: "Bấm Thống kê để mở hoặc thu gọn dòng tại chỗ."
          },
          taskflow: [
            "Bấm Thống kê ở hàng cầu thủ.",
            "Đọc số liệu trong dòng mở rộng rồi bấm lại để thu gọn."
          ]
        },
        {
          key: "sq-pitch", id: "TM-03", name: "Sơ đồ chiến thuật",
          sel: "#squad-pitch-panel", status: "sim", tab: "doi-hinh",
          rule: {
            source: "squad.starters theo tuyến, sơ đồ và HLV từ /api/team-detail.",
            count: "Các cầu thủ đá chính có trong nguồn, chia tối đa 4 tuyến.",
            order: "Tiền đạo, tiền vệ, hậu vệ, thủ môn từ trên xuống.",
            display: "Tiêu đề Sơ đồ chiến thuật, tên và số áo trên sân, HLV và sơ đồ dưới sân.",
            states: ["Thiếu HLV dùng “HLV CLB”, thiếu sơ đồ dùng 4-3-3.", "Desktop rê qua cầu thủ để tô hàng tương ứng.", "Mobile đặt dưới danh sách."],
            navigation: "Đổi sang sơ đồ hoặc danh sách trong tab Đội hình."
          },
          taskflow: [
            "Mở Sơ đồ để xem vị trí các tuyến.",
            "Trên desktop, rê qua cầu thủ để đối chiếu hàng tương ứng. Chuyển về Danh sách khi cần xem số liệu."
          ]
        },
        {
          key: "sq-schedule", id: "TM-01", name: "Khối Lịch thi đấu",
          sel: "#tm-squad-schedule", status: "ok", tab: "doi-hinh",
          rule: teamUpcoming
        },
        {
          key: "sq-standings", id: "TM-01", name: "Khối Bảng xếp hạng",
          sel: "#tm-squad-standings", status: "ok", tab: "doi-hinh",
          rule: teamMiniStandings
        },
        {
          key: "sq-ad", id: "TM-03", name: "Quảng cáo 300×600",
          sel: ".tm-squad-sidebar > .vne-news-ad", status: "ok", tab: "doi-hinh",
          rule: adRight
        }
      ]
    },
    {
      key: "tran", name: "Chi tiết trận", match: /^\/tran-dau\//,
      readingGuide: [
        { key: "card", summary: "Nắm thứ tự các vùng của Header trận và cách trạng thái quyết định giờ đá, tỷ số và dữ liệu đi kèm.", related: ["league-bar", "datebar", "status", "score", "channels", "scorers", "share", "dock"] },
        { key: "add-calendar", summary: "Biết khi nào nút Nhắc lịch xuất hiện và cách thêm trận vào Google Calendar hoặc tải tệp lịch.", related: ["calendar-dialog"] },
        { key: "tabs", summary: "Nắm tab nào xuất hiện và tab nào mở mặc định theo giai đoạn của trận.", related: ["form", "lineups", "standings", "st-table", "st-notes", "related"] },
        { key: "news", label: "Tin tức và tóm tắt trận", summary: "Nắm cách chọn và phân trang tin, vị trí khối tóm tắt và đường sang tab chi tiết.", related: ["summary", "sum-stats", "sum-form", "sum-standings", "sum-next", "sum-lineups"] },
        { key: "timeline", label: "Diễn biến và nội dung sau khi trận bắt đầu", summary: "Nắm cách đọc mốc trận và tìm số liệu, tường thuật hoặc tổng thuật khi tab tương ứng xuất hiện.", related: ["timeline-more", "stats", "commentary", "recap", "comments"] }
      ],
      regions: [
        {
          key: "top-ad", id: "CH-10", name: "Quảng cáo Masthead",
          sel: ".ltd-top-ad", status: "ok",
          rule: {
            source: "Khung quảng cáo đặt sẵn trong template trang.",
            count: "1 khung.",
            order: "Trên thanh đầu trang.",
            display: "Trên mobile ≤768 px, hiện khung giữ chỗ Ads Masthead rộng hết màn hình, tỷ lệ 2:1.",
            states: ["Trên desktop, vùng ẩn.", "Trên mobile, khung cuộn cùng nội dung."],
            navigation: ""
          }
        },
        {
          key: "header", id: "CH-10", name: "Header",
          sel: ".ltd-site-header", status: "ok",
          rule: {
            source: "Template thanh đầu trang và phiên tài khoản demo.",
            count: "1 thanh, 3 tiện ích gồm Tìm kiếm, Tài khoản và Thông báo.",
            order: "Logo và điều hướng trước, tiện ích sau.",
            display: "Đầu trang có logo VnExpress, mục Thể thao và các tiện ích.",
            states: ["Logo thu gọn ở ≤640 px.", "Mục Thể thao ẩn ở ≤414 px.", "Khi cột lọc trái hiện trên trang Lịch/Kết quả, ô tìm desktop nhường chỗ cho cột lọc."],
            navigation: "Logo mở trang chủ VnExpress. Thể thao mở /the-thao trên VnExpress. Các liên kết bóng đá mở trang tương ứng. Tìm kiếm, Tài khoản và Thông báo mở hộp."
          }
        },
        {
          key: "header-search", id: "CH-11", name: "Tìm kiếm đội bóng, giải đấu",
          sel: ".ltd-header-search-mobile, .ltd-header-search-desktop", status: "ok",
          rule: {
            source: "Danh mục /api/config và /api/teams, cùng các đội đã theo dõi trong trình duyệt.",
            count: "6 đội phổ biến ở trạng thái thu gọn. Khi tìm, hiện toàn bộ mục khớp theo nhóm. Giải hiển thị theo danh mục.",
            order: "Đội của tôi, Đội bóng phổ biến hoặc Đội bóng, rồi Giải đấu. Giữ thứ tự nguồn trong từng nhóm.",
            display: "Hộp có ô tìm, các nhóm gợi ý, nút X và “Xem tất cả” dưới nhóm đội phổ biến nếu có thêm đội.",
            states: ["Khi gõ, nhóm phổ biến đổi thành Đội bóng.", "Nhóm rỗng được ẩn.", "Khi tải, tải lỗi hoặc không khớp, dòng trạng thái báo tương ứng."],
            navigation: "Bấm kết quả đội hoặc giải để mở Tổng quan tương ứng."
          },
          taskflow: headerSearchFlow
        },
        {
          key: "account", id: "CH-10", name: "Nút Tài khoản",
          sel: "[data-auth-account]", status: "ok",
          rule: {
            source: "Phiên đăng nhập demo của trình duyệt.",
            count: "1 nút, 1 bảng tài khoản khi mở.",
            order: "Trong cụm tiện ích đầu trang.",
            display: "Khách thấy biểu tượng tài khoản. Sau đăng nhập, nút hiện avatar hoặc chữ cái đầu của tên.",
            states: ["Khách mở hộp Đăng nhập / Tạo tài khoản.", "Phiên đã đăng nhập mở menu có tên, email, mục yêu thích và Đăng xuất."],
            navigation: "Đăng xuất giữ người đọc ở trang hiện tại. Mục Đội và giải yêu thích mở phần quản lý trên trang Lịch."
          },
          taskflow: accountFlow
        },
        {
          key: "auth-dialog", id: "AUTH-01", name: "Hộp đăng nhập",
          sel: "dialog.vne-auth[open] .vne-auth__body:not(:has(.vne-auth__intro))", status: "sim",
          rule: {
            source: "Thông tin nhập và hồ sơ mẫu, phiên lưu trong trình duyệt.",
            count: "2 màn cho đăng nhập email, mỗi màn 1 ô nhập. Có thêm lựa chọn đăng nhập liên kết mô phỏng.",
            order: "Email trước, mật khẩu sau. Lời mời theo dõi đứng trước màn email nếu mở từ sao theo dõi.",
            display: "Hộp có tiêu đề, nút đóng, ô nhập, nút Tiếp tục. Email và mật khẩu demo được điền sẵn.",
            states: ["Email sai định dạng làm nút Tiếp tục bị khóa.", "Mật khẩu dưới 6 ký tự báo lỗi.", "Đăng nhập liên kết hiển thị bước chờ rồi hoàn tất demo."],
            navigation: "Hoàn tất hoặc đóng sẽ quay về vùng mở hộp. Đăng nhập thành công áp dụng thao tác theo dõi đang chờ nếu có."
          },
          taskflow: authDialogFlow
        },
        {
          key: "notifications", id: "CH-10", name: "Thông báo",
          sel: ".ltd-header-notifications", status: "ok",
          rule: {
            source: "Nội dung trống khai báo trong template, chưa có nguồn thông báo.",
            count: "0 thông báo.",
            order: "—",
            display: "Bảng nằm dưới nút chuông và hiện “Chưa có thông báo.”",
            states: ["Mặc định đóng.", "Khi mở, nút chuông thể hiện trạng thái mở."],
            navigation: "Mở và đóng tại chỗ."
          },
          taskflow: notificationsFlow
        },
        {
          key: "footer", id: "CH-10", name: "Chân trang",
          sel: "footer.site-footer", status: "ok",
          rule: {
            source: "Danh mục liên kết và nội dung liên hệ trong template chân trang.",
            count: "1 chân trang. Số liên kết theo danh mục.",
            order: "Mục chuyên mục, ứng dụng và thông tin liên hệ theo thứ tự trong template.",
            display: "Hiện ở cuối trang.",
            states: ["Các nhóm liên kết sắp lại theo chiều rộng màn hình."],
            navigation: "Mở chuyên mục, trang tải ứng dụng hoặc liên kết liên hệ tương ứng."
          }
        },
        {
          key: "back", id: "LTD-15", name: "Nút về đầu trang",
          sel: ".football-back-to-top", status: "ok",
          rule: {
            source: "Vị trí cuộn của trang hiện tại.",
            count: "1 nút.",
            order: "Cố định ở góc dưới bên phải.",
            display: "Nút hình mũi tên lên.",
            states: ["Cuộn mượt khi hệ thống cho phép chuyển động.", "Chế độ giảm chuyển động cuộn ngay."],
            navigation: "Về đầu trang hiện tại. Trên Lịch/Kết quả, bộ lọc được giữ."
          },
          taskflow: backFlow
        },
        {
          key: "dock", id: "MD-10", name: "Thanh gọn khi cuộn",
          sel: ".vne-md-dock-wrap.is-stuck .vne-md-dock, .vne-md-dock-wrap.is-stuck", status: "ok",
          rule: {
            source: "Ngày, tỷ số, trạng thái và các tab đang hiển thị trong Header trận.",
            count: "1 thanh với 2 đội và các tab hiện hành.",
            order: "Hàng thông tin trận trên, hàng tab dưới.",
            display: "Hiện sau khi cuộn qua Header trận. Có logo và tên hai đội, thông tin giữa và các tab.",
            states: ["Chưa đá hoặc hoãn hiện ngày và giờ.", "Đang đá hoặc xong hiện tỷ số.", "Tab ẩn trong khung chính cũng ẩn trên thanh gọn."],
            navigation: "Chọn tab để mở nội dung tương ứng và cuộn về đầu tab."
          },
          taskflow: dockFlow
        },
        {
          key: "card", id: "MD-03", name: "Header trận",
          sel: ".vne-match-detail-card", status: "ok",
          rule: {
            source: [
              { label: "Thông tin trận", text: "Lấy từ /api/match-detail theo ID trận." },
              { label: "Trạng thái trận", text: "Đối chiếu với /api/fixtures khi tìm thấy bản ghi." },
              { label: "Kênh phát sóng trước trận", text: "Đọc danh sách từ trường channels của /api/match-detail." },
              { label: "Cấu hình kênh", text: "Máy chủ đọc Google Sheet do BTV cấu hình, ưu tiên kênh theo trận rồi mới dùng kênh theo giải." }
            ],
            count: "1 trận với 2 đội. Trước trận, tối đa 2 kênh phát sóng theo thứ tự cấu hình, bỏ kênh trống hoặc trùng.",
            order: [
              { label: "Trận chưa đá", text: "Hàng giải → ngày và chia sẻ → hai đội và khối giữa có giờ đá, đếm ngược, Nhắc lịch khi khả dụng → kênh phát sóng nếu có → bộ tab." },
              { label: "Các giai đoạn khác", text: "Hàng giải → ngày và chia sẻ → hai đội và khối giữa → kênh và người ghi bàn khi đủ điều kiện → bộ tab." }
            ],
            display: [
              { label: "Thành phần chung", text: "Logo và tên giải, ngày, nút chia sẻ, tên và logo hai đội, trạng thái và giờ hoặc tỷ số." },
              { label: "Kênh phát sóng trước trận", text: "Ô có biểu tượng TV nằm dưới cụm giờ đá và trên bộ tab. Mỗi kênh hiện logo hoặc tên chữ nếu chưa có logo. Hai kênh cách nhau bằng vạch dọc." }
            ],
            states: [
              { label: "Đang tải", text: "Hiện khung chờ." },
              { label: "ID không tồn tại", text: "Trả 404." },
              { label: "Trận chưa đá", text: "Hiện giờ đá và có thể có Nhắc lịch. Header ẩn người ghi bàn nên không có nút Xem thêm." },
              { label: "Trận chưa đá thiếu dữ liệu kênh", text: "Ẩn toàn bộ ô Kênh phát sóng." },
              { label: "Đang đá hoặc đã kết thúc", text: "Hiện tỷ số." },
              { label: "Hoãn hoặc hủy", text: "Hiện nhãn trạng thái." },
              { label: "Dữ liệu đi kèm", text: "Kênh và người ghi bàn chỉ hiện khi đủ điều kiện." }
            ],
            navigation: [
              { label: "Tên giải", text: "Mở Tổng quan giải." },
              { label: "Tên đội", text: "Mở Tổng quan đội." },
              { label: "Tab", text: "Mở nội dung tương ứng." }
            ]
          }
        },
        {
          key: "league-bar", id: "MD-03", name: "Hàng giải đấu",
          sel: "#md-league-bar", status: "ok",
          rule: {
            source: "Thông tin giải từ bản ghi trận, ưu tiên vnName rồi name.",
            count: "1 liên kết.",
            order: "Logo và tên bên trái, “Chi tiết giải đấu” bên phải.",
            display: "Cả hàng mở được trên desktop và mobile.",
            states: ["Logo lỗi dùng ảnh thay thế.", "Khi thiếu thông tin giải, bản hiện tại dùng Champions League làm mặc định."],
            navigation: "Mở Tổng quan của giải trong cùng tab trình duyệt."
          }
        },
        {
          key: "datebar", id: "MD-03", name: "Thanh ngày",
          sel: "#md-header-date-bar", status: "ok",
          rule: {
            source: "Ngày từ /api/match-detail, theo giờ Việt Nam.",
            count: "1 ngày và 1 nút Chia sẻ.",
            order: "Ngày bên trái, Chia sẻ bên phải.",
            display: "“{Thứ}, d/m/yyyy”, bỏ số 0 đầu ngày và tháng.",
            states: ["Hoãn hoặc hủy giữ ngày dự kiến.", "Giờ đá nằm ở khối giữa."],
            navigation: "Nút Chia sẻ mở cách chia sẻ phù hợp với thiết bị."
          },
          taskflow: datebarFlow
        },
        {
          key: "share", id: "MD-03", name: "Nút Chia sẻ",
          sel: "#md-share", status: "ok",
          rule: {
            source: "Tiêu đề và URL hiện tại của trận.",
            count: "1 nút. Menu dự phòng có 4 lựa chọn.",
            order: "Facebook, X, LinkedIn, Sao chép liên kết.",
            display: "Nút tròn có biểu tượng chia sẻ. Menu mở dưới nút và căn bên phải.",
            states: ["Desktop rê chuột hoặc đưa tiêu điểm để hiện menu.", "Mobile ưu tiên bảng chia sẻ của hệ điều hành, thiếu hỗ trợ thì dùng menu.", "Sao chép có phản hồi khi thành công."],
            navigation: "Mạng xã hội mở trang chia sẻ ở tab mới. Sao chép giữ trang trận."
          },
          taskflow: datebarFlow
        },
        {
          key: "status", id: "CH-02", name: "Nhãn trạng thái",
          sel: "#md-status-pill", status: "ok",
          rule: {
            source: "Mã trạng thái từ /api/match-detail và bản ghi trận đối chiếu được.",
            count: "1 nhãn theo giai đoạn.",
            order: "Trên tỷ số khi trận đang đá hoặc đã xong.",
            display: "Nhãn ở giữa hai đội.",
            states: ["Đang đá có phút hoặc Trực tiếp, Nghỉ giữa hiệp, Hiệp phụ, Nghỉ trước hiệp phụ, Đá luân lưu hoặc Tạm ngưng.", "FT, AET, PEN, AWD, WO thuộc nhóm Kết thúc.", "Chưa đá và hoãn/hủy hiển thị giờ hoặc nhãn trong khối giữa.", "Mã không xác định có phản hồi tương ứng."],
            navigation: ""
          }
        },
        {
          key: "score", id: "MD-03", name: "Tỷ số / giờ đá",
          sel: "#md-score-pill", status: "ok",
          rule: {
            source: "Giờ, bàn thắng, mã trạng thái và dữ liệu luân lưu của trận.",
            count: "1 khối giờ hoặc tỷ số.",
            order: "Giữa hai đội, dưới trạng thái khi nhãn có mặt.",
            display: "Trước trận hiện giờ GMT+7, thứ, ngày/tháng, đếm ngược và Nhắc lịch khi còn thời gian.",
            states: ["Đang đá hoặc xong hiện tỷ số.", "Hoãn, hủy, tạm hoãn hoặc bỏ dở hiện nhãn thay tỷ số.", "Đếm ngược đổi theo ngày, giờ, phút hoặc “Sắp bắt đầu” và ẩn khi đến giờ."],
            navigation: "Nhắc lịch mở hộp Thêm vào lịch."
          },
          taskflow: matchReminderFlow
        },
        {
          key: "add-calendar", id: "MD-03", name: "Nhắc lịch",
          sel: "#md-calendar-action", status: "ok",
          rule: matchReminder,
          taskflow: matchReminderFlow
        },
        {
          key: "calendar-dialog", id: "MD-03", name: "Hộp Thêm vào lịch",
          sel: "#md-calendar[open]", status: "ok",
          rule: matchReminder,
          taskflow: matchReminderFlow
        },
        {
          key: "scorers", id: "MD-03", name: "Người ghi bàn",
          sel: "#md-scorers-grid", status: "sim",
          rule: {
            source: "Các bàn thắng từ dữ liệu người ghi bàn hoặc sự kiện của trận.",
            count: "Tối đa 2 bàn gần nhất mỗi đội khi thu gọn. Mở rộng hiện tất cả.",
            order: "Đội nhà trái, đội khách phải. Bàn mới nhất đứng đầu mỗi cột.",
            display: "Tên cầu thủ và phút ghi bàn. Nếu có hơn hai bàn ở một bên, hiện Xem thêm.",
            states: ["Chưa đá, hoãn/hủy hoặc không có bàn thì ẩn.", "Mở ra có Thu gọn.", "Khi dữ liệu cập nhật, giữ cách xem."],
            navigation: "Xem thêm và Thu gọn đổi danh sách tại chỗ."
          },
          taskflow: [
            "Khi có hơn 2 bàn ở một đội, bấm Xem thêm.",
            "Đọc toàn bộ người ghi bàn. Bấm Thu gọn để về hai bàn gần nhất mỗi đội."
          ]
        },
        {
          key: "channels", id: "CH-07", name: "Kênh phát sóng",
          sel: "#md-channel-row", status: "ok",
          rule: {
            source: "BTV chọn kênh trong Google Sheet kênh phát sóng. Máy chủ đưa danh sách kênh vào trường channels trong /api/match-detail.",
            sourceDetails: [
              "Với trận chưa đá, ưu tiên dòng có fixture_id trong tab Trận. Nếu không có kênh hợp lệ ở đó, dùng dòng có league_id trong tab Theo giải.",
              "Đọc Kênh 1 rồi Kênh 2, bỏ giá trị trống hoặc trùng. Nếu cả hai cấp đều thiếu kênh, ẩn ô phát sóng.",
              "Khi máy chủ chưa cấu hình Google Sheet, dùng tệp data/kenh-phat-song.xlsx theo cùng quy tắc."
            ],
            count: "Tối đa 2 kênh khác nhau, bỏ các ô trống.",
            order: "Kênh hợp lệ theo thứ tự trong cấu hình.",
            display: [
              { label: "Trước trận", text: "Ô có biểu tượng TV nằm dưới giờ đá và trên bộ tab." },
              { label: "Khi có tỷ số", text: "Ô nằm dưới tỷ số nếu trạng thái cho phép hiện kênh." },
              { label: "Nhận diện kênh", text: "Hiện logo hoặc tên chữ khi chưa có logo. Hai kênh cách nhau bằng vạch dọc." }
            ],
            states: [
              { label: "Có dữ liệu kênh", text: "Hiện ở trận chưa đá, đang đá hoặc hoãn, hủy." },
              { label: "Thiếu kênh hoặc trận đã kết thúc", text: "Ẩn ô kênh." }
            ],
            navigation: ""
          }
        },
        {
          key: "tabs", id: "MD-02", name: "Bộ tab theo giai đoạn",
          sel: ".vne-md-tabs-bar", status: "ok",
          rule: {
            source: "Trang chọn bộ tab theo mã trạng thái và cấu hình. Dữ liệu trận lấy từ",
            matchApiExampleId: 1570443,
            count: "Tối đa 5 tab trước trận, tối đa 6 khi đang đá hoặc đã xong.",
            order: "Theo thứ tự bộ tab của từng giai đoạn.",
            display: "Chưa đá mở Tin tức, rồi Phong độ, Đội hình dự kiến, Bảng xếp hạng và Trận liên quan khi có dữ liệu.",
            states: [
              {
                label: "Đang đá",
                text: "Mặc định mở Diễn biến. Bộ tab gồm Tin tức, Diễn biến, Thống kê, Tường thuật, Tổng thuật và Bảng xếp hạng khi có dữ liệu.",
                link: { href: "http://localhost:3001/tran-dau/arsenal-vs-chelsea-999001?spec=tabs", label: "Xem trận đang đá (mô phỏng, local)" }
              },
              {
                label: "Đã kết thúc",
                text: "Mặc định mở Tin tức. Bộ tab giống lúc đang đá.",
                link: { href: "/tran-dau/atletico-vs-barca-1570443?spec=tabs", label: "Xem trận đã kết thúc" }
              },
              { label: "Hoãn, hủy, tạm hoãn hoặc bỏ dở", text: "Mở Tin tức. Sau đó là Phong độ, Đội hình và Trận liên quan. La Liga có thêm Bảng xếp hạng." },
              { label: "Khi thiếu dữ liệu", text: "Ẩn Phong độ, Đội hình, Bảng xếp hạng và Trận liên quan nếu thiếu dữ liệu tương ứng." },
              { label: "La Liga đang đá hoặc đã kết thúc", text: "Có bảng xếp hạng trong Thống kê." }
            ],
            navigation: [
              { label: "Chọn tab", text: "Mở nội dung và đổi địa chỉ của trận." },
              { label: "Đường dẫn cũ trong hoặc sau trận", text: "Phong độ, Đội hình và Trận liên quan chuyển về Thống kê." },
              { label: "Tab khác đang ẩn", text: "Chuyển về tab mặc định." }
            ]
          },
          taskflow: dockFlow
        },
        {
          key: "news", id: "MD-08", name: "Tab Tin tức",
          sel: "#md-pane-tin-tuc", status: "bug", tab: "tin-tuc",
          rule: {
            source: "Tối đa 40 tin RSS Thể thao qua /api/news, lọc theo tên hai đội hoặc giải.",
            count: "Tối đa 30 tin trên mỗi trang.",
            order: [
              { label: "Ba tin đầu", text: "Hiện theo thứ tự danh sách sau khi lọc." },
              { label: "Nhóm box tóm tắt", text: "Trận chưa đá lần lượt hiện Phong độ → Đội hình dự kiến → Bảng xếp hạng nếu có dữ liệu. Trận đang đá hoặc đã kết thúc dùng bộ box của giai đoạn đó." },
              { label: "Tin còn lại", text: "Hiện tiếp sau nhóm box theo thứ tự danh sách." },
              { label: "Trang đầu có ít tin", text: "Nếu chỉ có 1 hoặc 2 tin, chèn nhóm box sau tin cuối. Khi chưa có tin, chưa chèn nhóm box." }
            ],
            display: "Dòng đếm tin liên quan, ảnh, tiêu đề và đoạn mở đầu, khối tóm tắt và phân trang khi đủ số tin.",
            states: [
              { label: "Không có tin khớp", text: "Dùng tin chung và hiện thông báo." },
              { label: "Các trang sau", text: "Không chèn lại cụm tóm tắt." }
            ],
            navigation: "Ảnh hoặc tiêu đề mở bài. Đổi trang cập nhật tại chỗ và đưa tiêu điểm về tin đầu."
          },
          taskflow: [
            "Bấm số trang hoặc nút trước/sau nếu xuất hiện.",
            "Danh sách đổi, tiêu điểm về tin đầu. Bấm ảnh hoặc tiêu đề để mở bài."
          ]
        },
        {
          key: "summary", id: "MD-08", name: "Khối tóm tắt",
          sel: ".vne-md-sum-stack", status: "ok", tab: "tin-tuc",
          rule: {
            source: "Phong độ, đội hình, BXH, thống kê và trận liên quan của /api/match-detail.",
            count: "Tối đa 3 khối trước trận và 4 khối trong hoặc sau trận.",
            order: [
              { label: "Trước trận", text: "Phong độ → Đội hình → Bảng xếp hạng." },
              { label: "Trong hoặc sau trận", text: "Thống kê → Phong độ → Bảng xếp hạng → Trận sắp tới." }
            ],
            display: "Tóm tắt trong trang đầu tab Tin tức. Mỗi khối có tiêu đề và Xem thêm khi phù hợp.",
            states: ["Ẩn khối không có dữ liệu.", "Mobile dùng bảng BXH gọn hơn."],
            navigation: "Xem thêm mở tab tương ứng của trận. Phong độ và Trận sắp tới trong hoặc sau trận mở Thống kê."
          }
        },
        {
          key: "sum-stats", id: "MD-08", name: "Tóm tắt · Thống kê trận đấu",
          sel: ".vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-stats)", status: "sim", tab: "tin-tuc",
          rule: {
            source: "Thống kê trong /api/match-detail, hiện là dữ liệu do máy chủ sinh.",
            count: "Tối đa 4 chỉ số.",
            order: "Ưu tiên kiểm soát bóng, dứt điểm hướng mục tiêu, dứt điểm và đường chuyền. Nếu thiếu bộ ưu tiên, lấy 4 chỉ số đầu.",
            display: "Hai đội và các hàng có tên chỉ số, hai giá trị, thanh so sánh và Xem thêm.",
            states: ["Chỉ hiện khi đang đá hoặc đã xong và có chỉ số.", "Thanh so sánh phản ánh tỷ trọng hai đội và có kiểu bằng nhau."],
            navigation: "Mũi tên và Xem thêm mở Thống kê."
          }
        },
        {
          key: "sum-form", id: "MD-08", name: "Tóm tắt · Phong độ",
          sel: ".vne-md-sum-stack .vne-md-sum-card--form", status: "ok", tab: "tin-tuc",
          rule: {
            source: "Kết quả gần đây của hai đội, bỏ trận đang xem và trận thiếu tỷ số.",
            count: "Tối đa 5 trận mỗi đội.",
            order: "Ô phong độ cũ đến mới. Khối đứng đầu trước trận, sau Thống kê trong hoặc sau trận.",
            display: "Logo, tên đội, số trận thắng và chuỗi T/H/B.",
            states: ["Thiếu lịch sử một đội thì ẩn hàng đó.", "Thiếu cả hai thì ẩn khối."],
            navigation: "Tên đội mở trang đội. Xem thêm mở Phong độ trước trận hoặc Thống kê trong và sau trận."
          }
        },
        {
          key: "sum-standings", id: "MD-08", name: "Tóm tắt · Bảng xếp hạng",
          sel: ".vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-table)", status: "ok", tab: "tin-tuc",
          rule: {
            source: "Bảng xếp hạng của giải trong /api/match-detail.",
            count: "Tối đa 5 đội dẫn đầu mỗi bảng, thêm đội của trận nếu nằm ngoài nhóm này.",
            order: "Theo hạng. Chỉ hiện các bảng có đội của trận.",
            display: "Cột hạng, đội, số trận, thành tích, bàn, hiệu số, điểm và phong độ. Các ô phong độ căn phải trong cột. Tô hai đội nếu có.",
            states: ["Hai đội khác bảng thì tách hai bảng.", "Thiếu bảng phù hợp thì ẩn khối.", "Mobile chỉ có hạng, đội, trận, hiệu số, điểm."],
            navigation: "Tên đội mở trang đội. Mũi tên và Xem thêm mở Bảng xếp hạng của trận."
          }
        },
        {
          key: "sum-next", id: "MD-08", name: "Tóm tắt · Trận sắp tới",
          sel: ".vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-rows)", status: "ok", tab: "tin-tuc",
          rule: {
            source: "Trận sắp tới của hai đội trong dữ liệu trận liên quan.",
            count: "Tối đa 2 hàng. Bỏ trùng nếu hai đội gặp nhau.",
            order: "Đội nhà trước, đội khách sau. Lấy trận sớm nhất của mỗi đội.",
            display: "Hai đội, tên giải, giờ và hàng trận dẫn đến chi tiết. Có Xem thêm.",
            states: ["Thiếu trận một đội thì bỏ hàng.", "Thiếu cả hai thì ẩn."],
            navigation: "Tên đội mở trang đội. Hàng mở trận tương ứng. Xem thêm mở Thống kê của trận hiện tại."
          }
        },
        {
          key: "sum-lineups", id: "MD-08", name: "Tóm tắt · Đội hình dự kiến",
          sel: ".vne-md-sum-stack .vne-md-sum-card:has(.vne-md-sum-lineups)", status: "sim", tab: "tin-tuc",
          rule: {
            source: "Đội hình trong /api/match-detail, hiện là dữ liệu mẫu.",
            count: "Tối đa 2 hàng đội.",
            order: "Đội nhà trước, đội khách sau.",
            display: "Logo, tên đội, sơ đồ và Xem thêm.",
            states: ["Chỉ hiện khi chưa đá hoặc hoãn và có đội hình.", "Thiếu sơ đồ thì hiện dấu gạch."],
            navigation: "Tên đội mở trang đội. Xem thêm mở tab Đội hình."
          }
        },
        {
          key: "form", id: "MD-04", name: "Tab Phong độ",
          sel: "#md-pane-ket-qua-gan-day", status: "ok", tab: "ket-qua-gan-day",
          rule: {
            source: [
              { label: "Kết quả gần đây", text: "Lấy từ trường recentForm của /api/match-detail cho đội nhà và đội khách." },
              { label: "Điều kiện loại", text: "Bỏ trận đang xem và trận thiếu tỷ số." }
            ],
            sourceDetails: [
              "recentForm.home là lịch sử của đội nhà. recentForm.away là lịch sử của đội khách.",
              "Dùng tỷ số của từng trận để xác định kết quả T/H/B cho đội đang xem."
            ],
            count: "Tối đa 5 trận mỗi đội.",
            order: [
              { label: "Danh sách trận", text: "Xếp từ mới đến cũ." },
              { label: "Chuỗi T/H/B", text: "Trận mới nhất nằm bên phải." }
            ],
            display: "Tên đội, logo, chuỗi phong độ, số trận thắng và các hàng kết quả.",
            states: ["Ít hơn 5 thì hiện số hiện có.", "Ẩn vùng khi trống.", "Tab riêng trước trận và khi hoãn, nằm trong Thống kê trong hoặc sau trận."],
            navigation: "Tên đội mở trang đội, phần còn lại của hàng mở trận tương ứng."
          }
        },
        {
          key: "lineups", id: "MD-09", name: "Tab Đội hình",
          sel: "#md-pane-doi-hinh-ra-san", status: "sim", tab: "doi-hinh-ra-san",
          rule: {
            source: "Đội hình trong /api/match-detail, hiện dùng dữ liệu mẫu.",
            count: "Mặc định tối đa 5 cầu thủ mỗi đội, mở rộng hiện toàn bộ và dự bị nếu có.",
            order: "Đội nhà trước, đội khách sau. Cầu thủ theo thứ tự đội hình nguồn.",
            display: "Tên đội, sơ đồ sân, danh sách số áo, tên, vị trí và nút Xem thêm.",
            states: ["Trước trận dùng Đội hình dự kiến.", "Hoãn dùng Đội hình.", "Trong hoặc sau trận nằm ở Thống kê.", "Thiếu sơ đồ dùng giá trị mẫu, thiếu cả đội hình thì ẩn.", "Hai cột mở chung, bố cục hẹp có nút riêng."],
            navigation: "Xem thêm và Thu gọn xử lý tại chỗ."
          },
          taskflow: [
            "Bấm Xem thêm dưới đội hình.",
            "Hiện đội hình còn lại và dự bị nếu có. Bố cục hai cột mở cả hai cùng lúc.",
            "Bấm Thu gọn để về 5 cầu thủ mỗi đội."
          ]
        },
        {
          key: "standings", id: "MD-09", name: "Tab Bảng xếp hạng",
          sel: "#md-pane-bang-xep-hang", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Bảng xếp hạng từ /api/match-detail.",
            count: "Mọi đội trong các bảng có dữ liệu.",
            order: "Theo thứ hạng trong mỗi bảng.",
            display: "Logo và tên giải, tên bảng nếu chia nhóm, các cột hạng, đội, T/H/B, BT/BB, hiệu số, điểm, phong độ và chú thích.",
            states: ["Tô hai đội của trận khi có.", "Thiếu BXH ẩn tab.", "Chỉ tô vạch vùng cho NHA hoặc La Liga khi đủ 20 đội trong một bảng.", "Mobile cuộn ngang, cột Điểm ngay sau Bại.", "Hạng 5 Ngoại hạng Anh hiện khác trang Giải."],
            navigation: "Tên đội mở trang đội."
          }
        },
        {
          key: "st-table", id: "MD-09", name: "Bảng (cuộn ngang)",
          sel: "#md-standings .md-standings-scroll", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Bảng xếp hạng từ /api/match-detail.",
            count: "Mọi đội trong các bảng có dữ liệu.",
            order: "Theo thứ hạng trong mỗi bảng.",
            display: "Hàng hai đội được tô nền. Ô hạng có vạch màu và nhãn vùng khi đủ điều kiện. Các ô Thắng, Hòa, Bại căn phải trong cột Kết quả gần đây, kể cả khi hàng có ít hơn 5 ô.",
            states: ["Mobile cuộn ngang, cột Điểm chuyển ngay sau Bại.", "Hạng 5 Ngoại hạng Anh ở trang Trận hiện khác trang Giải."],
            navigation: "Tên đội mở trang đội."
          }
        },
        {
          key: "st-notes", id: "MD-09", name: "Chú thích BXH",
          sel: "#md-standings .md-standings-notes", status: "ok", tab: "bang-xep-hang",
          rule: {
            source: "Cấu hình vùng hạng và viết tắt của bảng xếp hạng trận.",
            count: "Tối đa 4 nhãn nhóm hạng, kèm chú thích phong độ và số liệu.",
            order: "Nhóm hạng, T/H/B rồi BT, BB và hiệu số.",
            display: "Chú giải bên dưới bảng.",
            states: ["Thiếu cấu hình thì ẩn nhóm hạng.", "Giải chia bảng đặt chú thích dưới bảng có đội trong trận và dưới bảng cuối.", "Hạng 5 Ngoại hạng Anh hiện là Champions League ở trang Trận, khác trang Giải."],
            navigation: ""
          }
        },
        {
          key: "related", id: "MD-09", name: "Tab Trận liên quan",
          sel: "#md-pane-tran-lien-quan", status: "ok", tab: "tran-lien-quan",
          rule: {
            source: "Trận liên quan trong /api/match-detail, bỏ trận hiện tại và trận đã qua mốc một giờ.",
            count: "Tối đa 3 trận mỗi đội trước trận. Trong hoặc sau trận, tối đa 1 trận mỗi đội ở Thống kê.",
            order: "Đội nhà rồi đội khách. Trong nhóm, giờ sớm trước.",
            display: "Hai nhóm “3 trận sắp tới của {đội}” hoặc “Trận tiếp theo của {đội}”.",
            states: ["Đội thiếu trận thì ẩn nhóm.", "Cả hai thiếu thì ẩn tab.", "Lỗi tải có thông báo."],
            navigation: "Bấm tên đội mở trang đội, hàng mở trận tương ứng."
          }
        },
        {
          key: "timeline", id: "MD-11", name: "Tab Diễn biến",
          sel: "#md-pane-dien-bien", status: "sim", tab: "dien-bien",
          rule: {
            source: "Sự kiện từ /api/match-detail, hiện do máy chủ sinh mô phỏng.",
            count: "Ban đầu 3 tình huống, mở rộng hiện các tình huống còn lại.",
            order: "Mới nhất đến cũ nhất.",
            display: "Phút hoặc phút bù giờ, biểu tượng, cầu thủ và mô tả sự kiện. Có mốc hết hiệp và kết thúc khi phù hợp.",
            states: ["Chỉ hiện khi đang đá hoặc đã kết thúc.", "Trận đang đá mở Diễn biến mặc định.", "Có thêm sự kiện thì hiện Chi tiết."],
            navigation: "Chi tiết mở thêm ngay tại tab."
          },
          taskflow: timelineFlow
        },
        {
          key: "timeline-more", id: "MD-11", name: "Mở rộng Diễn biến",
          sel: "#md-tl-more", status: "sim", tab: "dien-bien",
          rule: {
            source: "Các sự kiện còn lại sau 3 mục đầu.",
            count: "1 nút nếu còn sự kiện.",
            order: "Cuối Diễn biến.",
            display: "Nút Chi tiết.",
            states: ["Khi mở, nút đổi thành Thu gọn.", "Khi thu, trang đưa khối trở lại vùng nhìn thấy nếu cần."],
            navigation: "Mở hoặc thu tại chỗ."
          },
          taskflow: timelineFlow
        },
        {
          key: "stats", id: "MD-09", name: "Tab Thống kê",
          sel: "#md-pane-thong-ke", status: "sim", tab: "thong-ke",
          rule: {
            source: [
              { label: "Nguồn", text: "Thống kê, trận tiếp theo, BXH, đội hình và phong độ lấy từ /api/match-detail." },
              { label: "Hiện trạng", text: "Thống kê đang dùng dữ liệu mô phỏng." }
            ],
            count: "Tối đa 5 nhóm nội dung có dữ liệu.",
            order: "Thống kê, trận tiếp theo, BXH, đội hình, phong độ.",
            display: "Hàng chỉ số có hai giá trị và thanh so sánh. Các nhóm bổ trợ ở dưới.",
            states: ["Chỉ hiện trong và sau trận.", "La Liga có BXH trong tab này, giải khác dùng tab riêng khi có.", "Các nhóm thiếu dữ liệu được ẩn."],
            navigation: [
              { label: "Trận tiếp theo", text: "Mở chi tiết trận tương ứng." },
              { label: "Đường dẫn cũ trong hoặc sau trận", text: "Phong độ, Đội hình và Trận liên quan chuyển đến Thống kê." }
            ]
          }
        },
        {
          key: "commentary", id: "MD-09", name: "Tab Tường thuật",
          sel: "#md-pane-tuong-thuat", status: "bug", tab: "tuong-thuat",
          rule: {
            source: "Bài tường thuật mẫu cố định, có thể không khớp trận đang xem.",
            count: "Tất cả mục của bài mẫu. Vùng ý kiến dùng 3 bình luận mẫu.",
            order: "Theo cách chọn Mới nhất hoặc Cũ nhất.",
            display: "Tiêu đề trận, bộ chọn thứ tự và các mục tường thuật. Đang đá có dòng cập nhật trực tiếp và phút.",
            states: ["Đã xong dùng nhãn Tường thuật trận đấu.", "Chưa có bài thật theo từng trận."],
            navigation: "Đổi thứ tự tại chỗ."
          },
          taskflow: [
            "Bấm Mới nhất hoặc Cũ nhất.",
            "Các mục tường thuật đổi thứ tự. Tiếp tục đọc trong tab hiện tại."
          ]
        },
        {
          key: "recap", id: "MD-09", name: "Tab Tổng thuật",
          sel: "#md-pane-tong-thuat", status: "bug", tab: "tong-thuat",
          rule: {
            source: "Bài tổng thuật, ảnh và video mẫu cố định, chưa gắn với từng trận.",
            count: "1 bài mẫu và các ảnh đi kèm có thể tải được.",
            order: "Tiêu đề, đoạn mở đầu, hình hoặc video, nội dung.",
            display: "Bài có nút chia sẻ và lưu. Khung video dùng poster và nút phát mẫu.",
            states: ["Ảnh lỗi được bỏ cùng khung.", "Nội dung mẫu có thể không khớp trận đang xem."],
            navigation: "Chia sẻ mở mạng xã hội hoặc ứng dụng email, hoặc sao chép URL. Lưu cập nhật dấu trang trong trình duyệt."
          },
          taskflow: [
            "Chọn Lưu để đánh dấu bài trên trình duyệt. Bấm lại để gỡ lưu.",
            "Khi chia sẻ, chọn mạng xã hội, email hoặc sao chép. Trình duyệt mở đích tương ứng hoặc chép URL tại chỗ."
          ]
        },
        {
          key: "comments", id: "MD-07", name: "Hộp Ý kiến",
          sel: "#md-comments:not([hidden])", status: "sim",
          rule: {
            source: "Bình luận mẫu trong trang trận.",
            count: "Các bình luận có sẵn trong mẫu.",
            order: "Quan tâm nhất hoặc Mới nhất.",
            display: "Hộp Ý kiến, nút X, ô Chia sẻ ý kiến và hai lựa chọn sắp xếp.",
            states: ["Mặc định đóng.", "Chưa hỗ trợ gửi bình luận thật."],
            navigation: "Đổi cách sắp xếp trong hộp. Đóng quay lại trang trận."
          },
          taskflow: [
            "Bấm Ý kiến để mở hộp.",
            "Chọn Quan tâm nhất hoặc Mới nhất để đổi cách xem. Ô nhập hiện ở bản mẫu.",
            "Bấm X, bấm ngoài hoặc nhấn Esc để quay lại trang trận."
          ]
        },
        {
          key: "ads", id: "MD-07", name: "Cột quảng cáo",
          sel: ".vne-sidebar-left, #sis_right", status: "ok",
          rule: {
            source: "Hai khung giữ chỗ trong template Chi tiết trận.",
            count: "2 khung desktop.",
            order: "Một cột trái và một ô cột phải.",
            display: "Nhãn giữ chỗ, ô phải 300 × 600.",
            states: ["Ẩn cả hai ở ≤768 px.", "Mobile có Ads Masthead riêng đầu trang."],
            navigation: ""
          }
        }
      ]
    }
  ]
};
})();
