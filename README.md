# Báo cáo sale

Khung app báo cáo ngày cho điện thoại. Dữ liệu và mã riêng không nằm ở đây.

## Điều hành bán hàng (`dieu-hanh/`)

App riêng cho người quản lý kinh doanh: số bán mỗi ngày, top 3 mặt hàng, kế hoạch, cảnh báo hàng hoá, nhịp làm việc. App chạy trên một trang riêng tư của Claude. Sổ bán hàng, giá vốn, chiết khấu, target và việc cần làm nằm trong kho dữ liệu của trang đó, không nằm ở đây.

- `index.html`: khung trang, màu, hình vẽ
- `tinhso.js`: đọc file Excel của Misa và tính số
- `app.js`: năm trang và kết nối kho dữ liệu
- `hop.js`: các hộp nhập liệu, nạp file, soạn báo cáo
- `nap.js`: đọc file Excel từ dòng lệnh bằng cùng bộ tính số, xuất ra các mục cần ghi vào kho
