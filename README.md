# Báo cáo sale

Khung app báo cáo ngày cho điện thoại. Dữ liệu và mã riêng không nằm ở đây.

## Điều hành bán hàng (`dieu-hanh/`)

App riêng cho người quản lý kinh doanh: số bán mỗi ngày, top 3 mặt hàng, báo giá tuần, giá vốn, cảnh báo hàng hoá, nhịp làm việc. App chạy trên một trang riêng tư của Claude. Sổ bán hàng, giá vốn, chiết khấu, target và việc cần làm nằm trong kho dữ liệu của trang đó, không nằm ở đây.

- `index.html`: khung trang, màu, hình vẽ
- `tinhso.js`: đọc file Excel của Misa, ghi file Excel xuất ra và tính số, kèm nơi nhận hàng và khu vực (HCM, HN) của từng dòng. Bảng tên gọn của cửa hàng nằm trong cấu hình riêng, không nằm ở đây
- `khohang.js`: đọc file tồn mỗi sáng của ba kho, gộp theo mã hàng, tính mỗi ngày bán bao nhiêu và lô nào sắp hết hạn tồn. Tên kho nằm trong cấu hình riêng
- `app.js`: bảy trang và kết nối kho dữ liệu. Trang Chi tiết kênh xem một kênh theo mặt hàng hoặc theo cửa hàng, bấm vào một cửa hàng thì xổ ra mặt hàng đã giao từng ngày trong tuần. Mỗi mặt hàng có cột Giá bán, trong tuần đổi giá thì ghi kèm những ngày của từng giá. Trang Bán hàng có doanh số ngày, tổng tuần, tổng tháng và doanh số từng mặt hàng. Trang Chi tiết sản phẩm xem mỗi sản phẩm bán qua từng kênh bao nhiêu mỗi ngày, HCM ở trên, HN ở dưới. Bảng số nào cũng xếp theo số đang hiện, lớn trước nhỏ sau; việc theo hạn, lô theo ngày hết hạn, cảnh báo theo mức nặng, kênh có đơn nhỏ thì nhỏ nhất đứng đầu. Đang xem một kênh hay một sản phẩm thì có mũi tên ở thanh trên cùng, bấm là về đúng dòng vừa bấm
- `baogia.js`: trang Báo giá (giá đang bán và lãi net từng kênh, giá đề xuất tuần sau, tác động của các lần đổi giá, ý kiến, xuất Excel) và trang Giá vốn (cách chia từng mã đóng gói, đánh dấu đã kiểm, danh sách cần bổ sung). Giá thật nằm trong kho dữ liệu riêng
- `nhacsale.js`: mục Cần đẩy sale ở trang Kênh: so 7 ngày gần nhất với 7 ngày trước đó và nhịp đặt 4 tuần nền của từng cửa hàng, gom theo bạn sale, soạn sẵn tin để chép.
- `dukien.js`: trang Dự kiến, bốn tuần liền nhau: hàng dự kiến nhập, ký gửi gõ tay, số bán theo tuần trước, số đặt cho từng kênh; hai bảng sau kèm tồn cuối ngày; xuất Excel có công thức. Số gõ tay lưu ở `cfg/dukien`.
- `hop.js`: các hộp nhập liệu, danh sách chọn kênh, cửa hàng và sản phẩm, nạp file, soạn báo cáo, xuất Excel trang Chi tiết kênh và Chi tiết sản phẩm. Tên bạn sale và cửa hàng nằm trong cấu hình riêng
- `ngu.js`: nút VI | EN. Dịch chữ ngay trước khi hiện ra màn hình; số liệu và dữ liệu đã lưu vẫn là tiếng Việt. Bản dịch của việc cần làm, lô hàng nằm trong kho dữ liệu, không nằm ở đây
- `nap.js`: đọc file Excel từ dòng lệnh bằng cùng bộ tính số, xuất ra các mục cần ghi vào kho
- `giavon.js`: so các bảng giá trên Drive với giá vốn đang dùng, xuất ra mục cần ghi vào kho; giá đổi quá 30% thì giữ lại chờ xác nhận. Giá vốn chốt theo tuần: thứ Hai app chép giá đang dùng vào `chot/<thứ Hai tuần trước>`, tuần đó không đổi nữa
