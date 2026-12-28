/* Bản tiếng Anh của app. Mọi chữ trong app và dữ liệu lưu vẫn là tiếng Việt; khi chọn EN, lớp này dịch chữ ngay trước khi hiện ra.
   Mỗi dòng: câu tiếng Việt => câu tiếng Anh. {} là chỗ của số hoặc tên, {2} là chỗ thứ hai khi đổi thứ tự, (s) là số nhiều.
   Bản dịch của việc, lô hàng, chiến lược là dữ liệu riêng, nằm trong kho ở cfg/dich, không nằm ở đây. */
{
'use strict';
const CAU = `
Điều hành bán hàng => Sales control
Hôm nay => Today
Bán hàng => Sales
Kế hoạch => Plan
Cảnh báo => Alerts
Hiệu quả => Efficiency
Dữ liệu => Data
Giao cho sale => Assigned to sales
Kỳ xem => Period
Cách xếp => Ranking
Cách xem => View
Xem theo => Group by
Đo bằng => Measure
Lọc việc => Task filter
Đang mở kho dữ liệu… => Opening your data…
Lần đầu mở có thể mất vài giây. => The first time can take a few seconds.
Các trang => Pages
Ngôn ngữ => Language
Cảnh báo, {} việc phải xử lý ngay => Alerts, {} to act on now
kỳ trước không bán => not sold in the previous period
bằng kỳ trước => same as the previous period
, bằng tuần trước => , same as last week
gấp {} lần => {}×
, gấp {} lần => , {}× last week
gấp {} => {}×
tăng {} => up {}
, tăng {} => , up {}
giảm {} => down {}
, giảm {} => , down {}
tăng => up
giảm => down
Máy này không cho lưu dữ liệu, số sẽ mất khi đóng trang. => This device does not allow saving, so the numbers will be lost when you close the page.
Mất kết nối với kho dữ liệu ({}). Đóng app và mở lại để thử tiếp. => Lost the connection to your data ({}). Close and reopen the app to try again.
Bộ nhớ của máy đã đầy, chưa lưu được. => Device storage is full. Not saved.
Kho dữ liệu đã đầy, chưa lưu được. Xoá bớt ngày cũ trong phần Dữ liệu. => Your data space is full. Not saved. Delete some old days in Data.
App đã mất kết nối với kho, chưa lưu được. Đóng app và mở lại. => The app lost the connection to your data. Not saved. Close and reopen the app.
Chưa lưu được, kiểm tra mạng rồi thử lại. => Not saved. Check your connection and try again.
Khác => Other
Ký gửi => Consignment
ký gửi => consignment
Tuần {} => Week {}
{} tuần trước => {} last week
cùng {} tuần trước => {} last week
cùng những ngày này tuần trước => the same days last week
bốn tuần trước đó => the previous four weeks
Chưa có target {} => No target for {}
Tuần tới kết thúc trong {} nên cần target tháng đó để tính % đạt. => Next week ends in {}, so that month's target is needed to work out % achieved.
Chốt target tuần {} => Set the weekly target for {}
Sổ nạp lúc {}, chưa đủ ngày nên chưa so với tuần trước. => Ledger loaded at {}, before the day ended, so it is not compared with last week yet.
Cần thêm sổ {} để so. => Load the ledger for {} to compare.
Chưa đủ sổ để so. => Not enough ledgers to compare.
Lùi một ngày => Previous day
Lùi một tuần => Previous week
Lùi một tháng => Previous month
Tới một tuần => Next week
Tới một tháng => Next month
Xem cả tuần {} => View the whole week {}
Xem cả {} => View all of {}
Tháng trước => Previous month
Tháng sau => Next month
Ngày mới nhất => Latest day
Bấm vào một con số để xem chi tiết. => Tap a number for details.
Kỳ này => This period
Bấm vào một kênh để xem từng mặt hàng bán theo từng ngày trong tuần. => Tap a channel to see each item sold day by day.
Kênh này không có hàng bán ra trong tuần. => This channel sold nothing this week.
Cùng những ngày này tuần trước: {} => Same days last week: {}
Số nhỏ là cùng thứ tuần trước. => Small numbers are the same weekday last week.
Cột đậm màu là thứ Bảy, Chủ nhật. => Shaded columns are Saturday and Sunday.
Ngày lễ, chữ đỏ: => Holidays, in red:
Ô trống ở cả cột là ngày chưa đủ sổ. => A fully empty column is a day without a full ledger.
Xem số lượng từng mặt hàng => Show quantity by item
Chi tiết kênh => Channel details
Tất cả kênh => All channels
Khu vực => Region
Cả kênh => Whole channel
Tuần này chưa có đơn. => No orders this week.
Tuần này không có đơn. => No orders that week.
HN gồm các tỉnh phía Bắc, HCM gồm những nơi còn lại. => HN covers the northern provinces, HCM covers everywhere else.
Kênh, cửa hàng => Channel, store
Chọn kênh => Choose a channel
Tìm kênh, cửa hàng, bạn sale => Find a channel, store or salesperson
Theo bạn sale => By salesperson
Các kênh của {} => {=}'s channels
Cả kênh {} => All of {=}
{} cửa hàng => {} store(s)
{} khách => {} customer(s)
{} kho chung => {} shared warehouse(s)
gần nhất {} => last order {}
Cửa hàng có đặt hàng trong {} ngày gần đây. => Stores that ordered in the last {} days.
Đặt gần nhất {}. => Last order {}.
Các kênh này không có đơn trong tuần. => These channels had no orders this week.
Cửa hàng này không đặt hàng trong tuần. => This store ordered nothing this week.
Khách này không đặt hàng trong tuần. => This customer ordered nothing this week.
Bấm vào một mặt hàng để so với các cửa hàng khác. => Tap an item to compare with the other stores.
Bấm vào một mặt hàng để so với các khách khác. => Tap an item to compare with the other customers.
Bấm vào một cửa hàng để xem mọi mặt hàng. => Tap a store to see all its items.
Bấm vào một khách để xem mọi mặt hàng. => Tap a customer to see all their items.
Không tìm thấy kênh hay cửa hàng nào. => No channel or store found.
Xuất Excel => Export to Excel
Đã xuất file Excel. => Excel file exported.
Chưa xuất được file Excel, thử lại sau ít phút. => The Excel file could not be exported. Try again in a few minutes.
Theo ngày => By day
Tổng tuần này => This week
Tổng tuần trước => Last week
Tăng giảm => Change
Cửa hàng, khách => Store or customer
Số lượng theo đơn vị bán. => Quantities in selling units.
Số lượng theo thùng, mặt hàng chưa rõ quy cách giữ đơn vị bán. => Quantities in cartons. Items with no known carton size keep their selling unit.
Đơn vị là triệu đồng. => In VND million.
Tuần trước chỉ cộng những ngày tuần này đã có sổ. => Last week only adds up the days already in this week's ledger.
Tuần này chưa có đơn => No orders this week
Tổng doanh số => Total revenue
Doanh số các mặt hàng này => Revenue of these items
Tổng tuần, đến {} => Week total, to {}
Tổng tháng {}, đến {} => Total for month {}, to {}
{} so với cùng ngày tuần trước => {} vs same days last week
{} so với bốn tuần trước đó => {} vs the four weeks before
{} so với {} tuần trước => {} vs {} last week
Giá bán => Price
bình quân => average
mỗi thùng => per carton
Giá bán là đơn giá trong sổ Misa, chưa gồm thuế. => Prices are the unit prices in the Misa ledger, before tax.
Trong tuần có đổi giá thì mỗi giá ghi kèm những ngày bán giá đó. => If the price changed during the week, each price shows the days it was used.
Ngày bán lẫn nhiều giá thì chưa tách được, nạp lại sổ tuần đó để xem đủ. => Days with mixed prices cannot be split yet, reload that week's ledger to see them all.
Cột Doanh số tính bằng triệu đồng. => The Revenue column is in VND million.
Nho mẫu đơn bán theo kg quy hết ra thùng {} kg, vì sổ Misa chưa tách thùng 2 kg và 4 kg. => Shine Muscat sold by kg is all converted to {} kg cartons, because the Misa ledger does not separate 2 kg and 4 kg cartons.
chưa gồm ký gửi => excludes consignment
Doanh số từng kênh => Revenue by channel
Chi tiết sản phẩm => Product details
Sản phẩm => Product
Tất cả sản phẩm => All products
Mọi sản phẩm => All products
Mọi kênh => All channels
Chọn sản phẩm => Choose a product
Tìm sản phẩm, nhóm hàng, kênh => Find a product, group or channel
Theo nhóm hàng => By product group
Theo sản phẩm => By product
Hàng khác => Other goods
Số bán trong {}. => Sold in {}.
Số bán trong tuần {}. => Sold in the week {}.
Doanh số trong {}. => Revenue in {}.
Doanh số trong tuần {}. => Revenue in the week {}.
tấn => t
{} kênh => {} channel(s)
{} sản phẩm => {} product(s)
Không tìm thấy sản phẩm nào. => No product found.
Số lượng từng sản phẩm => Quantity by product
Bấm vào một sản phẩm để xem từng kênh bán bao nhiêu. => Tap a product to see how much each channel sold.
Bấm vào một kênh để xem cửa hàng nào đặt. => Tap a channel to see which stores ordered.
Sản phẩm này chưa bán trong tuần. => This product has not sold yet this week.
Sản phẩm này không bán trong tuần. => This product did not sell that week.
Các sản phẩm này không bán trong tuần. => These products did not sell that week.
Tuần này không có đơn => No orders that week
Sản phẩm x kênh => Products x channels
Doanh số {} => Revenue {}
triệu đồng => VND million
Bấm vào một kênh để xem từng mặt hàng, từng cửa hàng. => Tap a channel to see its items and stores.
Theo cửa hàng => By store
Theo khách => By customer
Bấm vào một cửa hàng để xổ ra mặt hàng đã giao trong tuần. => Tap a store to see the items delivered that week.
Bấm vào một khách để xổ ra mặt hàng đã giao trong tuần. => Tap a customer to see the items delivered that week.
Xổ ra tất cả => Open all
Thu gọn tất cả => Close all
Bấm vào một mặt hàng để xem cửa hàng nào đặt. => Tap an item to see which stores ordered it.
Bấm vào một mặt hàng để xem khách nào đặt. => Tap an item to see which customers ordered it.
Mọi mặt hàng => All items
Đã trừ chiết khấu, hàng trả: => After discounts and returns:
Cửa hàng => Store
Kho chung => Shared warehouse
{} cửa hàng đặt, cùng những ngày này tuần trước {}. => {} store(s) ordered, {} on the same days last week.
{} cửa hàng đặt. => {} store(s) ordered.
{} cửa hàng đặt => {} store(s) ordered
{} khách đặt, cùng những ngày này tuần trước {}. => {} customer(s) ordered, {} on the same days last week.
{} khách đặt. => {} customer(s) ordered.
{} khách đặt => {} customer(s) ordered
Tuần trước có đặt, tuần này chưa đặt => Ordered last week, not yet this week
Tuần trước có đặt, tuần này không đặt => Ordered last week, not this week
Tuần này không có ai đặt. => Nobody ordered this week.
Xem đủ {} cửa hàng => Show all {} stores
Hàng giao vào kho chung thì sổ Misa không ghi từng cửa hàng. => For goods sent to a shared warehouse, Misa does not record each store.
Chưa có cửa hàng của {}, nạp lại sổ ngày đó để xem. => No store data for {}. Load that day's ledger again to see it.
Bấm vào một mặt hàng để xem chi tiết. => Tap an item for details.
Tết Dương lịch => New Year's Day
Quốc tế Phụ nữ => Women's Day
Giải phóng miền Nam => Reunification Day
Quốc tế Lao động => Labour Day
Quốc khánh => National Day
Phụ nữ Việt Nam => Vietnamese Women's Day
Nhà giáo Việt Nam => Teachers' Day
đêm Noel => Christmas Eve
Noel => Christmas
30 Tết => Tet Eve
mùng 1 Tết => Tet day 1
mùng 2 Tết => Tet day 2
mùng 3 Tết => Tet day 3
Giỗ Tổ => Hung Kings Day
Đơn vị bán => Selling unit
Quy thùng theo số đơn vị mỗi thùng trong file giá vốn, hoặc theo những lần bán nguyên thùng trong sổ. => Cartons use the units per carton in the cost file, or past whole-carton sales in the ledger.
Mặt hàng chưa rõ quy cách giữ đơn vị bán. => Items with no known carton size keep their selling unit.
Theo mặt hàng => By item
Từng ngày => Day by day
7 ngày gần nhất => Last 7 days
Bốn tuần trước => Four weeks earlier
Còn {} dòng khác => {} more rows
Còn {} lô nữa, hạn xa hơn. => {} more batches with later limits.
Tồn sáng {} => Stock on the morning of {}
Nhập => In
Kho => Warehouse
bán {} => sold {}
Đang ở kho nào => Where it is
Lô đang còn => Batches in stock
về {} => arrived {}
Sáu nhóm hàng chính => Six main groups
Dâu {}g => Strawberry {}g
Số lệch là kho xuất trừ bán trực tiếp và khách sỉ. => Gap is shipped minus direct and wholesale sales.
Chưa đủ file kho và sổ Misa để tính. => Not enough warehouse files and ledgers to work this out.
Tồn là số lúc 8 giờ sáng. Nhập và xuất tính từ 8 giờ sáng hôm trước. => Stock is the 8 am count. In and out run from 8 am the day before.
Tuần => Week
Số nhỏ là tấn hàng đã bán. Ngày chữ mờ là chưa có sổ. => Small figures are tonnes sold. Faded days have no ledger yet.
Chọn ngày => Choose a date
Tới một ngày => Next day
chưa có sổ => no ledger
{} tấn => {} t
Số kg bán ra 14 ngày, chạm một cột để xem ngày đó => Kg sold over 14 days, tap a bar to see that day
Lượng bán 14 ngày của {}, cột cuối là ngày đang xem => 14 days of {} sales, the last bar is the day shown
Xử lý ngay => Act now
Cần xem => Check
Theo dõi => Watch
Quá hạn {} ngày => {} day(s) overdue
Hạn hôm nay => Due today
Hạn ngày mai => Due tomorrow
Hạn {} => Due {}
Mở lại việc này => Reopen this task
Đánh dấu đã xong => Mark as done
Gấp => Urgent
Đã có trong kế hoạch => Already in the plan
Đưa vào kế hoạch => Add to plan
Đã xử lý => Handled
Đã về kho => Arrived
Nhập target => Enter target
Ẩn 7 ngày => Hide for 7 days
Cách lấy sổ từ Misa => How to get the ledger from Misa
Bán hàng, Báo cáo, Sổ chi tiết bán hàng. Chọn khoảng ngày, tích Chọn tất cả cho hàng hóa và khách hàng, bấm Xem báo cáo rồi Xuất ra Excel. => In Misa open Bán hàng (Sales), Báo cáo (Reports), Sổ chi tiết bán hàng (sales ledger). Choose the dates, tick Chọn tất cả (Select all) for items and customers, press Xem báo cáo (View report), then Xuất ra Excel (Export to Excel).
Lần đầu nên xuất một file từ đầu tháng đến hôm nay. App cần số tuần trước để so và cần khoảng 10 ngày để nhận ra kênh ngừng đặt. => For the first load, export one file from the start of the month to today. The app needs last week to compare, and about 10 days to notice a channel that has stopped ordering.
Dữ liệu đang lưu trên riêng máy này, không đồng bộ sang máy khác. Mở app từ tài khoản Claude của bạn để dùng chung điện thoại và laptop. => Data is saved on this device only. Open the app from your Claude account to use it on both phone and laptop.
Chưa nối được kho dữ liệu, số bên dưới có thể chưa mới. App vẫn đang thử lại. => Not connected to your data yet, so the numbers below may be out of date. The app is still trying.
Chưa có sổ bán hàng nào => No sales ledger yet
Chưa có sổ {} => No ledger for {}
Không có hàng bán ra => Nothing sold
kg, sổ chưa đủ ngày => kg, day not complete
kg, chưa hết ngày => kg, day not over
{} kg, chưa hết ngày => {} kg, day not over
{} kg, sổ chưa đủ ngày => {} kg, day not complete
{} kg bán ra{} => {} kg sold{}
Nạp Sổ chi tiết bán hàng của Misa để bắt đầu. Kế hoạch, cảnh báo giá vốn và cấu hình đã có sẵn. => Load the Misa sales ledger to start. The plan, cost alerts and settings are already in place.
Nạp sổ Misa của ngày này để xem số. => Load the Misa ledger for this day to see the numbers.
Sổ này nạp lúc {} hôm đó nên còn thiếu đơn. Nạp lại sổ {} để có số đủ ngày. => This ledger was loaded at {} that day, so some orders are missing. Load {} again for the full day.
{} tuần trước cả ngày bán {} kg. => {} last week sold {} kg over the whole day.
Sổ nạp lúc {} nên chưa so với tuần trước. => Ledger loaded at {}, so it is not compared with last week yet.
So với {}, {}. Quy về kg, không gồm hàng tặng và ký gửi. => Compared with {}, {}. In kg, excluding free goods and consignment.
Chưa có sổ {} để so. Quy về kg, không gồm hàng tặng và ký gửi. => No ledger for {} to compare. In kg, excluding free goods and consignment.
Quy về kg, không gồm hàng tặng và ký gửi. => In kg, excluding free goods and consignment.
Tạm tính => Provisional
Đã đủ ngày => Full day
chưa gồm {} ký gửi => excludes {} consignment
của {} => of {}
chưa có target => no target
trên {} doanh số có giá vốn => on {} of revenue with a cost
Doanh số => Revenue
Target ngày => Daily target
Lãi gộp ước tính => Est. gross margin
Lãi gộp => Gross margin
Số đơn => Orders
Soạn báo cáo => Write report
Không còn việc nào đang mở. => No open tasks left.
Tất cả {} => All {}
Tất cả => All
Mở trang => Open page
Chưa có cảnh báo nào. => No alerts.
Nạp sổ Misa => Load Misa ledger
Việc tiếp theo => Next tasks
Nguy cơ hàng hóa => Goods at risk
Nhịp tuần {} => Weekly pace {}
Đối chiếu tuần => Compare weeks
Chưa có target cho tháng này. Mở Dữ liệu, Phân công và target để nhập. => No target for this month. Open Data, then assignments and targets, to enter it.
Tuần này chưa có sổ nào. => No ledgers this week yet.
đủ sổ => with full ledgers
Đạt {} target tuần sau {} ngày{}, nhịp chuẩn {} => {} of weekly target after {} day(s){}, on-pace level {}
Vạch đứng là nhịp chuẩn. Nếu giữ mức bán này, cả tuần đạt khoảng {}. => The vertical line is the on-pace level. At this rate the full week reaches about {}.
Vạch đứng là nhịp chuẩn. => The vertical line is the on-pace level.
Xếp theo số kg bán ra. => Ranked by kg sold.
Xếp theo số kg tăng thêm so với {}. => Ranked by extra kg compared with {}.
Xếp theo doanh số, giống báo cáo ngày của đội. => Ranked by revenue, the same as the team's daily report.
Quy ra {} kg. => Equal to {} kg.
Tăng thêm {} kg. => Up by {} kg.
Số kg => Kg
Tăng mạnh => Rising
Không có mặt hàng nào tăng so với {}. => No item is up compared with {}.
Chưa có hàng bán ra. => Nothing sold yet.
Top 3 chạy nhất => Top 3 best sellers
Hàng tặng và ký gửi không tính. Cột nhỏ là 14 ngày gần nhất. => Free goods and consignment not counted. Small bars show the last 14 days.
{} mỗi ngày => {} a day
Tổng {} {}, {}, lãi {}% => Total {} {}, {}, margin {}%
Mức bán làm mốc, {} => Baseline sales, {}
Đây là bình quân ngày, để biết mức nào là bình thường khi có số mới. => This is the daily average, to show what is normal when new numbers come in.
Ngày => Day
Tuần => Week
Tháng => Month
Chưa có sổ trong kỳ này => No ledger in this period
{} bán nhiều nhất, {} kg => {} sold the most, {} kg
{}, đến {} => {}, to {}
{}. Thiếu sổ {} => {}. Missing ledgers: {}
{}. Chưa gồm {} vì chưa hết ngày => {}. Excludes {} because the day is not over
Vạch trắng là {}. => The white line is {}.
Nạp sổ Misa để xem số. => Load a Misa ledger to see the numbers.
Danh sách => List
Bảng theo kênh => By channel
Từng mặt hàng => Item by item
Tìm mặt hàng hoặc kênh => Search items or channels
Theo kênh => By channel
Theo sale => By sales rep
Theo miền => By region
Ví dụ: dâu, nho 450g => e.g. strawberry, muscat 450g
Tuần này => This week
Tuần đang xem => Week shown
Tuần trước => Last week
Cùng ngày tuần trước => Same days last week
Cả tuần trước => Full last week
mới có {} ngày => {} day(s) so far
đủ 7 ngày => all 7 days
hết bán => stopped
mới bán => new
Mặt hàng => Item
Kênh => Channel
Sale => Sales rep
Số lượng => Quantity
Đạt => % of
Chênh => Change
Tổng => Total
Xem đủ {} dòng => Show all {} rows
Chênh so đúng những ngày đã có sổ trong tuần. => Change compares only the days that have a ledger this week.
Đỏ là giảm, xanh là tăng từ {}% trở lên. => Red is down, green is up, by {}% or more.
Xếp theo tuần đang xem, lớn trước nhỏ sau. => Sorted by the week shown, largest first.
Cuối bảng kèm những dòng tuần trước bán nhiều mà tuần này giảm. => The last rows sold well the week before and are down now.
Ký gửi để cuối bảng. => Consignment is at the bottom.
Thùng đã quy về hộp, gói hoặc kg. => Cartons are converted to boxes, packs or kg.
Số lượng quy về kg. => Quantities in kg.
Không gồm hàng tặng và ký gửi. => Excludes free goods and consignment.
Đạt target tính theo số ngày đã có sổ. => % of target counts only the days with a ledger.
Không gồm ký gửi. => Excludes consignment.
Đối chiếu theo tuần => Week by week
Tuần tính từ thứ Hai. => Weeks start on Monday.
Không có mặt hàng nào khớp. => No matching items.
Kỳ trước => Previous
Xem đủ {} mặt hàng => Show all {} items
ĐVT => Unit
Tổng bán => Total sold
Tặng 0đ => Free (0đ)
Vuốt ngang để xem hết kênh. => Swipe sideways to see every channel.
Tổng bán không gồm hàng tặng và ký gửi. => Total sold excludes free goods and consignment.
chỉ có ký gửi => consignment only
không bán trong kỳ => not sold in this period
{} (ký gửi) => {} (consignment)
(ký gửi) => (consignment)
trước {} => was {}
Tặng 0đ {}. => Free (0đ): {}.
Doanh số {}, chưa có giá vốn. => Revenue {}, no cost yet.
Doanh số {}, lãi gộp ước tính {}. => Revenue {}, est. gross margin {}.
Doanh số {}. => Revenue {}.
So kỳ trước => vs previous
Đơn => Orders
Xem đủ {} khách => Show all {} customers
Khách sỉ => Wholesale
Khách => Customer
Chốt đối soát {} => Consignment settlement: {}
Lô {} => Shipment {}
Quá hạn => Overdue
Ngày mai => Tomorrow
Trong 7 ngày => Within 7 days
Sau đó => Later
Chưa có hạn => No due date
{} việc đã quá hạn => {} task(s) overdue
{} việc cần xong trong 3 ngày tới => {} task(s) due in the next 3 days
{} việc đang mở, không việc nào gấp => {} open task(s), none urgent
Chưa có việc nào trong kế hoạch => No tasks in the plan yet
thêm {} mục => {} more
Bỏ qua 7 ngày => Skip for 7 days
Nên làm tiếp => Suggested next
App tự chọn tối đa 3 việc từ cảnh báo nặng nhất. => The app picks up to 3 tasks from the most serious alerts.
Việc của tôi => My tasks
Không có việc nào trong mục này. => Nothing in this list.
Đã xong {} việc => {} task(s) done
Lịch 14 ngày gồm hạn việc, lô hàng về và ngày chốt đối soát ký gửi. => The 14-day calendar shows task due dates, arriving shipments and consignment settlement dates.
Thêm việc => Add task
Soạn tin cho sale => Message a sales rep
Đẩy mạnh => Push
Duy trì => Maintain
Hạn chế => Limit
{}, mốc {} => {}, baseline {}
hộp, mốc {} => boxes, baseline {}
mỗi ngày => a day
Nho mẫu đơn và dâu chiếm {} doanh số. => Shine Muscat and strawberry make up {} of revenue.
Thanh là {} ngày gần nhất, vạch là mức bình quân {}. => Bars show the last {} day(s), the line is the {} average.
Gồm cả khách sỉ và ký gửi, ký gửi chia đều theo tháng. => Includes wholesale and consignment, with consignment spread evenly over the month.
Mức bán {}, gồm cả khách sỉ và ký gửi. => Sales for {}, including wholesale and consignment.
Có sổ mới thì phần này tự so. => This part compares itself once a new ledger is loaded.
Vai trò từng kênh => Role of each channel
{} ở {} => {} at {}
Cần đẩy mà chưa có đơn: {}. => To push but no orders yet: {}.
Số là lượng bán 7 ngày gần nhất. => Numbers are sales over the last 7 days.
Có sổ thì mỗi ô hiện lượng bán 7 ngày và báo đỏ kênh cần đẩy mà chưa có đơn. => With a ledger loaded, each cell shows 7-day sales and marks in red the channels to push that have no orders.
Nguyên tắc đang áp dụng => Rules in force
Đối chiếu chiến lược => Check against strategy
Bốn mã Hàn chủ lực, bình quân ngày => Four key Korean items, daily average
Tồn kho => Stock
Chất lượng và hàng trả => Quality and returns
Lô hàng sắp về => Incoming shipments
Kênh và khách giảm đặt => Channels and customers ordering less
Giá bán và hàng tặng => Prices and free goods
Dữ liệu còn thiếu => Missing data
{} mục cần xem, chưa có gì gấp => {} item(s) to check, nothing urgent
Không có nguy cơ nào đáng lo => No risks to worry about
Đây là việc nặng nhất trong {} việc cần xử lý ngay => This is the most serious of {} things to act on now
Đây là việc duy nhất cần xử lý ngay => This is the only thing to act on now
{}, còn {} mục cần xem. => {}, plus {} to check.
Tính đến sổ {}. => Up to the ledger of {}.
Chưa có sổ, đang dùng bảng giá vốn và kế hoạch tuần. => No ledger yet, using the cost list and the weekly plan.
kg, chưa rõ sức bán => kg, sales rate unknown
{}, ngưỡng {} => {}, limit {}
ngày, ngưỡng {} => days, limit {}
{} ngày, ngưỡng {} => {} day(s), limit {}
Số ngày đủ bán của hàng tồn. Vạch trắng là ngưỡng, thanh hồng là vượt ngưỡng. => Days of cover for stock on hand. The white line is the limit, a pink bar is over it.
Chưa có số tồn kho, nên app chưa tính được hàng nào sắp quá hạn bán. Nhập tồn dâu, hồng, nấm trước. => No stock numbers yet, so the app cannot tell which goods are about to go past their selling time. Enter strawberry, persimmon and mushroom stock first.
Cập nhật tồn => Update stock
Nhập tồn kho => Enter stock
Danh sách {} lô => List of {} shipment(s)
{} chưa về => {} not arrived
{} mục => {} item(s)
Xem thêm {} mục => Show {} more
Không lô nào về trong 3 ngày tới. => No shipments due in the next 3 days.
Đang ẩn {} cảnh báo. => {} alert(s) hidden.
Hiện lại => Show again
Ghi lỗi chất lượng => Log a quality issue
Thêm lô hàng => Add shipment
Nạp sổ bán hàng hôm qua => Load yesterday's sales ledger
Sáng => Morning
Trước 9 giờ => Before 9 am
9 giờ => 9 am
Gửi báo cáo tổng thể => Send the overall report
Cuối ngày => End of day
Cập nhật tồn dâu, hồng, nấm => Update strawberry, persimmon and mushroom stock
Đọc cảnh báo đỏ, chốt việc cần làm => Read the red alerts and decide what to do
Gửi việc cho từng sale => Send tasks to each sales rep
Nạp sổ hôm nay, gửi báo cáo ngày => Load today's ledger, send the daily report
Tuần này chưa có sổ => No ledger this week yet
đúng nhịp => on pace
nhanh hơn nhịp {} điểm => {} points ahead of pace
chậm hơn nhịp {} điểm => {} points behind pace
Đạt {} target tuần, {} => {} of weekly target, {}
Đã bán {} trên {}, target mỗi ngày {} là vạch đứt. => Sold {} of {}. The dashed line is the daily target of {}.
Tính trên {} ngày đủ sổ, giữ mức này thì cả tuần đạt khoảng {}. => Based on {} day(s) with full ledgers. At this rate the full week reaches about {}.
Target ngày bằng target tuần chia 7, gồm cả Chủ nhật. => Daily target is the weekly target divided by 7, Sundays included.
Doanh số tính target từng ngày trong tuần, vạch đứt là target ngày => Revenue counted toward target for each day of the week, the dashed line is the daily target
còn {} bước => {} step(s) left
đã xong hết => all done
{}, app tự đánh dấu => {}, ticked by the app
{} việc quá hạn, xử lý hoặc dời hạn trước khi nhận việc mới. => {} overdue task(s). Finish or reschedule them before taking new ones.
So tuần trước => vs last week
ký gửi, chưa giao target => consignment, no target set
Đội sale tuần này => Sales team this week
Đạt target => % of target
Mỗi đơn => Per order
Target tính cho {} ngày có sổ, nhịp chuẩn là 100%. => Target covers the {} day(s) with a ledger, so on pace is 100%.
Xếp theo % target vì mỗi bạn giữ kênh khác cỡ, đọc cùng cột lãi. => Sorted by % of target because each rep handles channels of a different size. Read it together with margin.
Lãi là ước tính, chưa trừ đóng gói, hao hụt, vận chuyển. => Margin is an estimate, before packing, wastage and transport.
{}, lãi {} => {}, margin {}
, lãi {} => , margin {}
Lãi => Margin
{} đơn => {} order(s)
mỗi đơn => per order
mỗi đơn, lãi {} => per order, margin {}
Kênh có đơn nhỏ => Channels with small orders
Đơn nhỏ tốn công soạn và giao nhiều hơn. Gộp chuyến hoặc đặt mức tối thiểu ở các kênh này trước. => Small orders take more picking and delivery work. Combine trips or set a minimum order at these channels first.
So với kênh có đơn lớn nhất tuần này: {}, {} mỗi đơn. => For comparison, the largest orders this week: {}, {} per order.
Soạn báo cáo, tin nhắn => Write report or message
Nhịp việc hôm nay => Today's routine
Việc trong tuần => This week's tasks
việc đã xong, còn => tasks done,
Xong {} => Done {}
việc có hạn trong tuần này. => still due this week.
Chưa nối được kho dữ liệu => Not connected to your data yet
Mạng có thể đang yếu. App vẫn đang thử, chưa cần tải lại trang. => The connection may be weak. The app is still trying, no need to reload.
Trang này gặp lỗi => This page has an error
{}. Dữ liệu vẫn còn nguyên. Chụp màn hình này gửi Claude để sửa. => {}. Your data is safe. Send a screenshot of this to Claude to fix it.
Thùng => Carton
Hộp => Box
Gói => Pack
Trái => Piece
Túi => Bag
Vỉ => Tray
Ống => Tube
Lon => Can
Quan trọng => Important
Bình thường => Normal
Sửa việc => Edit task
Lưu việc => Save task
Xoá => Delete
Việc cần làm => What to do
Hạn => Due
Mức => Priority
Người làm => Who
Ghi chú => Note
Nguồn: {} => Source: {}
Ghi việc cần làm trước khi lưu. => Write what to do before saving.
Đã lưu việc. => Task saved.
Đã xoá việc. => Task deleted.
Hoàn tác => Undo
Lưu số tồn hôm nay => Save today's stock
thiếu kg mỗi đơn vị, => missing kg per unit,
kiểm {} => counted {}
{}kiểm {} => {}counted {}
Tồn {} => {} in stock
Sửa số nào đổi, rồi lưu. Cả bảng được ghi là số kiểm ngày {}. => Change the numbers that differ, then save. The whole table is recorded as counted on {}.
Đơn vị của {} => Unit for {}
Điền số tồn của hàng mau hỏng để app tính còn đủ bán mấy ngày. Mặt hàng nào không có thì bỏ trống. => Enter stock of perishable goods so the app can work out how many days it will last. Leave blank anything you do not have.
Thêm mặt hàng => Add item
Nạp file tồn => Load stock file
Điền ít nhất một số tồn. => Enter at least one stock number.
Đã lưu tồn {} mặt hàng. => Stock saved for {} item(s).
Đã lưu số tồn ngày {}. => Stock for {} saved.
Sửa mặt hàng tồn => Edit stock item
Thêm mặt hàng tồn => Add stock item
Lưu => Save
Chọn đúng tên trong sổ Misa thì app tính được sức bán của riêng mặt hàng này. => Pick the exact name used in the Misa ledger so the app can work out how fast this item sells.
Số lượng tồn => Quantity in stock
Đơn vị => Unit
Kg mỗi đơn vị => Kg per unit
Ví dụ: 1,32 => e.g. 1.32
Ngày kiểm => Date counted
Nhóm hàng => Product group
Tự nhận theo tên => Detect from the name
Cần tên hàng và số lượng. => An item name and a quantity are needed.
App chưa nhận ra nhóm hàng, chọn nhóm ở ô cuối. => The app does not recognise the group. Choose it in the last field.
Ghi kg mỗi {} để quy đổi được sức bán. => Enter kg per {} so the sales rate can be converted.
Đã lưu tồn {}. => Stock saved: {}.
Đã xoá mặt hàng tồn. => Stock item deleted.
Tồn kho đọc từ file => Stock read from file
Lưu {} mặt hàng => Save {} item(s)
chưa rõ => unknown
{} dòng đang tồn âm trong file, app tính là 0. Thường do phiếu nhập chưa ghi sổ. => {} row(s) have negative stock in the file and are counted as 0. Usually a goods receipt has not been posted yet.
Bỏ qua {} dòng không thuộc nhóm trái cây, nấm. => Skipped {} row(s) that are not fruit or mushrooms.
Kiểm tra vài dòng trước khi lưu, vì mỗi báo cáo tồn của Misa có cách đặt cột khác nhau. Lưu sẽ thay toàn bộ số tồn đang có. => Check a few rows before saving, because Misa stock reports place their columns differently. Saving replaces all current stock numbers.
Tồn => Stock
Kg mỗi ĐVT => Kg per unit
Lô hàng => Shipments
Dự kiến {} => Expected {}
Chưa có ngày về => No arrival date
chưa ghi loại hàng => goods not recorded
Đánh dấu lô đã về => Mark shipment as arrived
Chưa có lô nào. => No shipments yet.
Thêm lô => Add shipment
Sửa lô hàng => Edit shipment
Lưu lô => Save shipment
Tên lô => Shipment name
Ngày dự kiến về => Expected arrival
Chưa rõ => Not known
Hàng và số lượng => Goods and quantity
Ví dụ: dâu 330g, 600 thùng => e.g. strawberry 330g, 600 cartons
Tình trạng => Status
Chưa về kho => Not arrived
Ghi tên lô trước khi lưu. => Enter the shipment name before saving.
Đã lưu lô hàng. => Shipment saved.
Đã xoá lô hàng. => Shipment deleted.
Hàng => Goods
Kênh hoặc nơi phát hiện => Channel or place found
Cần ghi hàng và tình trạng. => The goods and the condition are needed.
Đã ghi lỗi chất lượng. => Quality issue logged.
Soạn nhanh => Quick message
Gửi cho ai => Send to
Cả đội: báo cáo ngày {} => Whole team: daily report {}
Nội dung, sửa được trước khi chép => Text, you can edit it before copying
Chép để dán vào Zalo => Copy to paste into Zalo
Sổ bán hàng => Sales ledgers
{} ngày, mới nhất {} => {} day(s), latest {}
chưa có sổ nào => no ledgers yet
{} mặt hàng => {} item(s)
chưa nhập => not entered
{} lô chưa về => {} shipment(s) not arrived
Phân công, chiết khấu, target => Assignments, discounts, targets
{} kênh, {} người => {} channel(s), {} people
chưa có, nạp file cấu hình => none yet, load the settings file
Giá vốn => Cost prices
{}, {} giá đã đổi => {}, {} price(s) changed
{} mã, cập nhật {} => {} item(s), updated {}
chưa có, nạp file giá vốn => none yet, load the cost file
Ngưỡng cảnh báo => Alert limits
số ngày tồn, mức giảm, mức lãi => days of stock, drop, margin
Sao lưu => Backup
tải về hoặc khôi phục => download or restore
Nạp file Excel => Load Excel file
Một nút cho mọi file: sổ chi tiết bán hàng, tồn kho, giá vốn, cấu hình. App tự nhận loại file. Trên laptop có thể kéo file thả vào app. => One button for every file: sales ledger, stock, costs, settings. The app detects the type. On a laptop you can drag the file into the app.
thiếu => missing
Chạm một ngày để xem hoặc xoá. Đỏ là ngày thiếu sổ, vàng là số tạm tính vì nạp ngay trong ngày. => Tap a day to view or delete it. Red means the ledger is missing, yellow means provisional because it was loaded the same day.
Sổ ngày => Day ledger
Sổ ngày {} => Ledger of {}
Ngày này đã xoá. => This day has been deleted.
Xoá ngày này => Delete this day
Số tạm tính: nạp lại sau khi kế toán chốt ngày. => Provisional: load again after accounting closes the day.
{} dòng, tổng {} đ. => {} row(s), total {} đ.
File {}, nạp lúc {}. => File {}, loaded at {}.
Xem số ngày này => View this day
Đã xoá sổ {}. => Ledger of {} deleted.
là {} => is {}
chưa có => none
Chép target {} sang {} => Copy the {} target to {}
chưa giao => not assigned
{}, chiết khấu {}, target {} => {}, discount {}, target {}
Target tuần cả đội: {} là {}, {} là {}. => Weekly target for the whole team: {} is {}, {} is {}.
Target tuần cả đội: {} là {}, {} chưa có. => Weekly target for the whole team: {} is {}, {} is not set.
Sale phụ trách => Sales rep in charge
Loại kênh => Channel type
Trực tiếp => Direct
{} trực tiếp => {} direct
Chiết khấu, % => Discount, %
Chỉ áp dụng cho sổ nạp từ bây giờ, số ngày cũ giữ nguyên. => Applies only to ledgers loaded from now on. Past days stay as they are.
Target tuần, {} => Weekly target, {}
Chiết khấu phải nhỏ hơn 100%. => The discount must be under 100%.
Đã lưu {}. => {} saved.
Chưa có giá vốn. Bấm nạp rồi chọn file Bảng giá vốn và lợi nhuận theo hệ thống. => No cost prices yet. Press load and choose the cost and margin file.
Nạp file giá vốn => Load cost file
file giá vốn => the cost file
Bảng giá vốn và lợi nhuận theo hệ thống => Cost and margin by channel
{}: {} thành {} ({}) => {}: {} to {} ({})
{} giá đã đổi trong app, chưa đưa vào file giá vốn => {} price(s) changed in the app, not yet in the cost file
Chép danh sách => Copy list
Đã đưa vào file => Added to the file
Theo {}. Đổi giá gốc của cả lô thì sửa trong file giá vốn rồi nạp lại, để mã hộp và mã thùng đổi cùng lúc. => From {}. To change the base cost of a whole shipment, edit the cost file and load it again, so box and carton items change together.
Tìm mã => Search items
So với giá đang dùng => Compare with the current price
Giá vốn mới, đồng => New cost, VND
Giá đang dùng: => Current price:
Nhập giá mới bằng số. => Enter the new price as a number.
Trùng giá đang dùng, không cần đổi gì. => Same as the current price, nothing to change.
Xác nhận đổi giá => Confirm the price change
Giá cũ => Old price
Giá mới => New price
Áp dụng cho sổ nạp từ bây giờ. Số các ngày đã nạp giữ nguyên. => Applies to ledgers loaded from now on. Days already loaded stay as they are.
Đã đổi giá {}. => Price of {} changed.
Lưu ngưỡng => Save limits
{}, ngày => {}, days
Giảm so tuần trước, % => Drop vs last week, %
Lãi mỏng dưới, % => Thin margin below, %
Giá vốn hàng tặng 7 ngày, đồng => Cost of free goods over 7 days, VND
Nhắc kiểm tồn sau, ngày => Remind to recount stock after, days
Số ngày đủ bán tối đa của hàng tồn, quá mức này app báo. Dâu, hồng, nấm 3 ngày là theo đề xuất trong dự án; các nhóm còn lại là mức tạm, sửa theo kinh nghiệm của bạn. => Maximum days of cover for stock; above this the app alerts you. 3 days for strawberry, persimmon and mushroom comes from the project proposal; the other groups are placeholders, adjust them from your experience.
Mức khác => Other limits
Đã lưu ngưỡng cảnh báo. => Alert limits saved.
Dữ liệu đang nằm ở {}. Bản sao lưu là một file, gồm cấu hình, kế hoạch, tồn kho và {} ngày sổ gần nhất. => Your data is in {}. The backup is one file with settings, plan, stock and the last {} day(s) of ledgers.
kho riêng của app trên tài khoản Claude của bạn => the app's private storage in your Claude account
bộ nhớ của máy này => this device's storage
File có giá vốn và doanh số. Đừng gửi ra ngoài công ty. => The file contains costs and revenue. Do not send it outside the company.
Tải bản sao lưu => Download backup
Khôi phục từ file => Restore from file
Đang nạp file => Loading file
Có file chưa nạp được => A file could not be loaded
Còn số tồn chờ bạn lưu => Stock numbers are waiting for you to save
Còn một file chờ bạn lưu => One file is waiting for you to save
Đã nạp xong => Loaded
Giữ app mở đến khi lưu xong. => Keep the app open until saving is finished.
Xem số tồn => View stock
Xem thay đổi => View changes
Xem số => View numbers
Hoàn tác lần nạp này => Undo this load
Áp dụng thay đổi => Apply changes
Mục => Item
Đang dùng => Current
File này trùng với dữ liệu đang dùng, không có gì phải đổi. => This file matches the current data. Nothing to change.
Đã áp dụng {} thay đổi. => {} change(s) applied.
{} ngày {}. => {} on {}.
{}:{} ngày {} => {}:{} on {}
Không có mã nào khớp. => No matching items.
Quay lại => Back
Quay lại {} => Back to {}
Đóng => Close
Ô “{}” cần là số, ví dụ 1.200 hoặc 12,5. => “{=}” must be a number, for example 1,200 or 12.5.
Chưa có sổ ngày {}. => No ledger for {}.
Báo cáo ngày {} ({}) => Daily report {} ({})
{}, số tạm tính đến {} => {}, provisional up to {}
{}, số tạm tính => {}, provisional
Số lượng bán ra => Quantities sold
{}, tặng {} => {}, {} free
Tăng, giảm rõ so với {} => Clear changes compared with {}
Không có mặt hàng nào lệch quá {}%. => No item changed by more than {}%.
{} tăng {} ({} thành {}), nhiều nhất ở {} => {} up {} ({} to {}), mostly at {}
{} giảm {} ({} thành {}), nhiều nhất ở {} => {} down {} ({} to {}), mostly at {}
Kênh ngừng đặt => Channels that stopped ordering
Chưa thấy kênh nào ngừng đặt bất thường. => No channel has stopped ordering unexpectedly.
Lưu ý => Points to note
Không có hàng bán dưới giá vốn hay tặng nhiều. => Nothing sold below cost, no large free quantities.
Việc cần làm tiếp => Next actions
Không có việc gấp. => Nothing urgent.
Tham khảo: {} => For reference: {}
đạt {} target ngày, {} => {} of daily target, {}
doanh số {}, lãi gộp ước tính {} => revenue {} VND, est. gross margin {}
doanh số {} => revenue {}
{} (trên {} doanh số có giá vốn) => {} (on {} of revenue with a cost)
Ký gửi đối soát {}, không tính vào số trên. => Consignment settled {}, not included above.
Gửi {}, việc cần xem ngày {}: => {}, things to check on {}:
{} (hạn {}) => {} (due {})
Hôm nay chưa có việc nào cần xử lý riêng. => Nothing specific to handle today.
Hàng bán nhiều nhất tuần này ở các kênh của {}: {}. => Best sellers this week at {}'s channels: {}.
Có gì vướng thì báo lại sớm để cùng xử lý. => If anything blocks you, tell me early so we can solve it together.
Đang đọc… => Reading…
Bản sao lưu, chờ bạn xác nhận. => Backup, waiting for you to confirm.
File giá vốn, chờ bạn xác nhận. => Cost file, waiting for you to confirm.
File cấu hình, chờ bạn xác nhận. => Settings file, waiting for you to confirm.
Không nhận ra file này. App đọc được sổ chi tiết bán hàng Misa, file tồn của ba kho, báo cáo tồn kho, file giá vốn và file cấu hình. => File not recognised. The app reads the Misa sales ledger, the three warehouse files, stock reports, the cost file and the settings file.
File tồn kho không có mặt hàng trái cây hay nấm nào còn tồn. => The stock file has no fruit or mushrooms in stock.
File tồn kho, {} mặt hàng, chờ bạn xem rồi lưu. => Stock file, {} item(s), waiting for you to review and save.
Chưa có cấu hình phân công, nạp file "Cau hinh nhan vien sale HH.xlsx" trước. => No assignments yet. Load "Cau hinh nhan vien sale HH.xlsx" first.
Sổ có ngày {} ở tương lai. Kiểm tra lại khoảng ngày khi xuất. => The ledger has {}, a future date. Check the date range used for the export.
Đang lưu {} ngày… => Saving {} days…
Mới lưu được {} ngày vì mất kết nối. Nạp lại file này khi có mạng, app không cộng trùng. => Only {} days were saved because the connection dropped. Load this file again when online; nothing is counted twice.
{} ngày, {} => {} day(s), {}
{}: {} dòng, {}. => {}: {} row(s), {}.
Tổng các dòng khớp dòng Tổng cộng của Misa. => The rows add up to Misa's grand total.
File không có dòng Tổng cộng nên chưa đối chiếu được tổng. => The file has no grand total row, so the total could not be checked.
ngày {} => {}
{} ngày => {} day(s)
ngày => days
số dòng không đổi, => same number of rows,
{} dòng, {} => {} rows, {}
thêm {} => added {}
bớt {} => removed {}
số không đổi. => numbers unchanged.
Đã thay bản cũ của {}: {} => Replaced the old version of {}: {}
Kênh chưa có trong phân công: {}. Thêm vào file cấu hình rồi nạp lại. => Channels missing from the assignments: {}. Add them to the settings file and load it again.
Không đọc được file. => The file could not be read.
Còn một file chờ bạn lưu. => One file is waiting for you to save.
Mở => Open
không còn => removed
File giá vốn => Cost file
{} mã khác với giá đang dùng. => {} item(s) differ from the current prices.
{}, loại kênh => {}, channel type
{}, chiết khấu => {}, discount
{} dòng => {} row(s)
{} dòng, {} khác => {} row(s), {} different
Mã khách => Customer codes
Quy đổi giá vốn => Cost conversion
Quy cách bán => Pack formats
Hệ thống => Channels
File cấu hình => Settings file
{} mục khác với cấu hình đang dùng. => {} item(s) differ from the current settings.
Đây không phải bản sao lưu của app này. => This is not a backup of this app.
Khôi phục bản sao lưu => Restore backup
Bản lưu lúc {} có {} mục. Áp dụng sẽ ghi đè các mục cùng tên đang có, mục khác giữ nguyên. => The backup of {} has {} item(s). Applying it overwrites current items with the same name; the rest stay as they are.
Ở đây chưa tải file được. Mở app trên trình duyệt laptop rồi thử lại. => Files cannot be downloaded here. Open the app in a laptop browser and try again.
Đã tải bản sao lưu. => Backup downloaded.
Chưa tải được bản sao lưu, thử lại sau ít phút. => The backup could not be downloaded. Try again in a few minutes.
Đã xong: {} => Done: {}
Đã mở lại việc. => Task reopened.
cảnh báo ngày {} => alert of {}
Đã đưa vào kế hoạch, hạn {}. => Added to the plan, due {}.
Sửa => Edit
Đã ẩn cảnh báo này 7 ngày. => Alert hidden for 7 days.
Đã đánh dấu xử lý xong. => Marked as handled.
Đã đánh dấu lô {} về kho. Nhớ cập nhật tồn. => Shipment {} marked as arrived. Remember to update stock.
Đã chuyển lô về trạng thái chờ. => Shipment set back to waiting.
Máy chưa cho chép tự động. Nội dung đã được bôi đen, bấm Sao chép của máy. => The device blocked automatic copying. The text is selected, use the device's Copy.
Máy chưa cho chép tự động. => The device blocked automatic copying.
Đã chép tin cho {}. => Message for {} copied.
Đã chép báo cáo ngày. => Daily report copied.
Đã chép target sang {}, sửa từng kênh nếu cần. => Target copied to {}. Adjust each channel if needed.
Đã chép danh sách giá. => Price list copied.
Đã xoá danh sách chờ. => Waiting list cleared.
Đã trả lại số trước lần nạp này. => The numbers from before this load are back.
File này là .xls đời cũ hoặc có đặt mật khẩu. Mở bằng Excel, lưu lại thành .xlsx rồi nạp. => This is an old .xls file or it has a password. Open it in Excel, save it as .xlsx, then load it.
File này không phải Excel .xlsx. Tải lại từ Misa rồi nạp, đừng đổi tên file khác thành .xlsx. => This is not an Excel .xlsx file. Download it from Misa again. Do not rename another file to .xlsx.
File .xlsx bị hỏng. => The .xlsx file is damaged.
File .xlsx dùng kiểu nén lạ. => The .xlsx file uses an unusual compression.
File không có bảng tính nào. => The file has no sheets.
Sổ thiếu cột: {}. Vào Misa bật lại các cột này rồi xuất lại. => The ledger is missing columns: {=}. Turn them on in Misa and export again.
Có dòng không đọc được ngày hạch toán: {}, chứng từ {}. => One row has an unreadable posting date: {}, document {}.
ô trống => empty cell
Sổ không có dòng bán hàng nào. => The ledger has no sales rows.
Tổng các dòng ({}) khác dòng Tổng cộng ({}). Chưa lưu gì. Xuất lại file từ Misa. => The rows add up to {}, but the grand total says {}. Nothing saved. Export the file from Misa again.
Không thấy cột "Ngày hạch toán". Đây không phải Sổ chi tiết bán hàng của Misa. => No "Ngày hạch toán" (posting date) column. This is not a Misa sales ledger.
Không thấy cột tên hàng và cột tồn cuối kỳ trong file này. => No item name or closing stock column in this file.
Sheet "{}" thiếu cột "{}". => Sheet "{=}" is missing the column "{=}".
File thiếu sheet "{}". => The file is missing the sheet "{=}".
Hàng khác, chiết khấu => Other goods, discounts
Chưa phân công => Unassigned
Miền Bắc => North
Miền Trung => Central
Miền Nam => South
{} tồn {}, 7 ngày qua không bán được => {}: {} in stock, nothing sold in 7 days
Kiểm hàng thực tế trước khi chào tiếp. => Check the actual goods before offering them again.
Kiểm và đẩy tồn {} ({}) => Check and move {} stock ({})
{} tồn đủ bán {} ngày, ngưỡng {} ngày => {}: stock covers {} day(s), limit {} day(s)
Tồn {}, đang bán {} kg mỗi ngày. Dư khoảng {} kg. => {} in stock, selling {} kg a day. About {} kg too much.
Tồn {}, đang bán {} kg mỗi ngày. => {} in stock, selling {} kg a day.
Đẩy {} kg {} đang dư => Move {} kg of surplus {}
{} sắp hết: chỉ đủ bán {} ngày => {} running out: only {} day(s) left
Bổ sung {} hoặc báo kênh giảm đơn => Restock {} or tell channels to order less
Số tồn {} đã {} ngày chưa cập nhật => {} stock not updated for {} day(s)
Kiểm ngày {}. Cảnh báo tồn phía trên có thể đã lệch. => Counted on {}. The stock alerts above may be off.
Cập nhật tồn {} => Update {} stock
Lô {} quá ngày dự kiến {} ngày => Shipment {} is {} day(s) past its expected date
Hàng: {}. => Goods: {}.
Dự kiến về {}, chưa đánh dấu đã về. => Expected {}, not marked as arrived.
Xác nhận lô {} đã về kho chưa => Confirm whether shipment {} has arrived
Lô {} về hôm nay => Shipment {} arrives today
Lô {} về ngày mai => Shipment {} arrives tomorrow
Lô {} về ngày {} => Shipment {} arrives on {}
Hàng cũ còn đủ bán {} ngày, cần đẩy trước khi hàng mới vào. => Old stock still covers {} day(s). Move it before the new goods come in.
Chốt kênh nhận hàng trước khi lô vào kho. => Settle which channels take the goods before the shipment arrives.
Chốt phân bổ lô {} theo kênh đã có đơn => Allocate shipment {} to channels that have ordered
ở {} => at {}
Ghi ngày {}, {}. => Logged {}, {}.
Ghi ngày {}, theo {}. => Logged {}, from {}.
Ghi ngày {}. => Logged {}.
Xử lý {} ở {}: {} => Handle {} at {}: {}
Xử lý {}: {} => Handle {}: {}
trong 7 ngày đến {} => in the 7 days to {}
không bán được => not sold
{} giảm {}% so với {} => {} down {}% vs {}
{} không bán được so với {} => {} not sold, compared with {}
cùng thứ tuần trước => the same weekday last week
cùng {} ngày tuần trước => the same {} day(s) last week
{} ngày tuần trước => {} day(s) last week
{}, trước đó {}. Giảm nhiều nhất ở {} ({}). => {}, before that {}. Largest drop at {} ({}).
{}, trước đó {}. => {}, before that {}.
Hỏi {} vì sao giảm {} => Ask {} why {} is down
{} mã khác bán dưới giá vốn, mỗi mã lỗ dưới 200 nghìn => {} other item(s) sold below cost, each losing less than 200K
{}; và {} mã khác. Cộng lại {}. => {}; and {} more. Together {}.
{}; và {} mã khác => {}; and {} more
{}. Cộng lại {}. => {}. Together {}.
{} trong 7 ngày đến {} => {} in the 7 days to {}
Lỗ khoảng {} ngày {}. => Loss of about {} on {}.
Cộng lại {} ngày {}. => Together {} on {}.
Rà giá các mã lỗ nhỏ => Review prices of the small loss-makers
{} ở {} bán dưới giá vốn => {} sold below cost at {}
{} ở {} bán dưới giá vốn, gồm {} tặng 0đ => {} sold below cost at {}, including {} given free (0đ)
{}, gồm {} tặng 0đ => {}, including {} given free (0đ)
Thực nhận {} đ mỗi {}, giá vốn {} đ. Lỗ khoảng {}. => Net price {} đ per {}, cost {} đ. Loss of about {}.
Rà lại giá {} ở {} => Review the price of {} at {}
{} mã lãi dưới {}% => {} item(s) with margin below {}%
Rà giá các mã lãi dưới {}% => Review prices of items with margin below {}%
{} nhận hàng 0đ trị giá vốn {} => {} received free goods costing {}
{}% doanh số kênh này. => {}% of this channel's revenue.
toàn bộ, vì kênh chưa có doanh số. => everything, because the channel has no revenue yet.
Nhiều nhất: {}. Bằng {} => Mostly: {}. Equal to {}
Kiểm tra chương trình tặng hàng ở {} => Check the free goods programme at {}
{} trả hàng hoặc giảm trừ {}: {} => {} returned goods or took a deduction, {}: {}
{} trả hàng hoặc giảm trừ {} => {} returned goods or took a deduction of {}
Trong sổ ghi “{}”. => The ledger says “{=}”.
Kiểm tra có phải do chất lượng hàng không. => Check whether quality was the reason.
Hỏi {} lý do trả {} => Ask {} why they returned {}
{} mặt hàng chưa có giá vốn, doanh số {} => {} item(s) without a cost price, revenue {}
{}. Chưa tính được lãi các mã này. => {}. Margin cannot be calculated for these yet.
Chưa tính được lãi các mã này. => Margin cannot be calculated for these yet.
Bổ sung giá vốn {} => Add cost prices {}
Thực nhận {} đ, giá vốn {} đ, lãi {}%. Theo giá ngày {} trong file giá vốn. => Net price {} đ, cost {} đ, margin {}%. Based on the {} price in the cost file.
{} mã khác cũng đang dưới giá vốn => {} other item(s) are also below cost
Rà giá các mã dưới giá vốn trong file giá vốn => Review prices of the items below cost in the cost file
{} ngừng đặt {} => {} stopped ordering {}
ngày nào cũng đặt => ordered every day
khoảng {} ngày đặt một lần => ordered about every {} day(s)
Trước đây {}, mỗi lần {}. Lần cuối {}, mất khoảng {} mỗi tuần. => Previously {}, {} each time. Last order {}, losing about {} a week.
Hỏi lại đơn {} ở {} => Ask {2} about their {1} order
Khách sỉ {} lâu chưa đặt lại => Wholesale customer {} has not reordered for a while
Lần cuối {}, trước đây khoảng {} ngày một lần, mỗi lần {}. => Last order {}, previously about every {} day(s), {} each time.
Gọi lại khách sỉ {} => Call back wholesale customer {}
Số ngày {} còn là tạm tính => The numbers for {} are still provisional
Sổ được nạp ngay trong ngày, sau đó kế toán có thể đã nhập bổ sung. => The ledger was loaded the same day. Accounting may have added entries since.
Nạp lại sổ ngày {} => Load the ledger of {} again
Thiếu sổ {} ngày: {} => Ledgers missing for {} day(s): {}
Thiếu ngày thì so sánh và nhịp đặt hàng sẽ lệch. => With days missing, comparisons and ordering patterns will be off.
Nạp sổ Misa các ngày còn thiếu => Load the Misa ledgers for the missing days
hôm nay => today
ngày mai => tomorrow
và {} => and {}
{}: {} => {}: {}
{} ({}) => {} ({})
(hạn {}) => (due {})
(trên {} doanh số có giá vốn) => (on {} of revenue with a cost)
, chưa có giá vốn => , no cost yet
thêm => added
bớt => removed
lần => times
Dâu tây => Strawberry
Nho mẫu đơn => Shine Muscat
Nho khác => Other grapes
Việt quất => Blueberry
Việt quất {} {}g => Blueberry {} {}g
Việt quất chưa ghi xuất xứ => Blueberry, origin not stated
Hồng giòn => Sweet persimmon
Lê => Pear
Nấm => Mushroom
Táo => Apple
Cam quýt chanh => Citrus
Sâm => Ginseng
Chiết khấu thương mại => Trade discount
Chiết khấu => Discount
Gạo đang xử lý 50% Hàn Quốc => Korean rice, 50% processed
Chưa có số tồn kho => No stock numbers yet
Chưa có số tồn kho. => No stock numbers yet.
Nạp file sáng nay của kho {}. Chọn cả ba file một lúc cũng được, app tự nhận file nào của kho nào. => Load this morning's files for {}. You can pick all three at once; the app works out which is which.
Nạp file kho => Load warehouse files
Nạp file tồn của ba kho => Load the three warehouse files
Chưa có số tồn kho, nên app chưa tính được hàng nào sắp quá hạn bán. Nạp file kho sáng nay trước. => No stock numbers yet, so the app cannot tell which goods are about to go past their limit. Load this morning's warehouse files first.
Xem bảng tồn kho => Open the stock table
Số ngày đủ bán của hàng ở kho {}, kiểm sáng {}. Vạch trắng là ngưỡng, thanh hồng là vượt ngưỡng. => Days of cover for goods at warehouse {}, counted on the morning of {}. The white mark is the limit, a pink bar is over it.
Kiểm sáng {}, {} => Counted {} morning, {}
{}, {} chùm => {}, {} bunches
Thiếu {} => Missing {}
Lần kiểm kho trước => Previous count
Lần kiểm kho sau => Next count
Ngày {} bán {} thùng, còn {} thùng => {}: {} cartons sold, {} left
Thiếu file kho {}, chưa tính được hàng bán => No {} file, so sales cannot be worked out
Nho mẫu đơn, dâu, lê, hồng, nấm, việt quất: bán ra {}, còn {} ở ba kho. Tính từ 8 giờ sáng {} đến 8 giờ sáng {}. => Shine Muscat, strawberry, pear, persimmon, mushrooms and blueberries: {} sold, {} left across three warehouses. From 8 am on {} to 8 am on {}.
Nho mẫu đơn, dâu, lê, hồng, nấm, việt quất: bán ra {}, còn {} ở kho {}. Tính từ 8 giờ sáng {} đến 8 giờ sáng {}. => Shine Muscat, strawberry, pear, persimmon, mushrooms and blueberries: {} sold, {} left at {}. From 8 am on {} to 8 am on {}.
Kho lạnh xuất sang {} chỉ là chuyển kho, nên phải có file {} của ngày này mới biết bán bao nhiêu. Hai kho lạnh đang còn {} thùng. => Goods going from cold storage to {} are only transfers, so the {} file for this day is needed to know what was sold. The two cold stores hold {} cartons.
Chép gửi Zalo => Copy for Zalo
thùng, {} => cartons, {}
Bảng tồn kho => Stock table
Bảng tồn kho sáng {} => Stock table, morning of {}
Kg => Kg
Đủ bán => Cover
trên 99 ngày => over 99 days
đủ trên 99 ngày => over 99 days of cover
đủ {} ngày => {} days of cover
Cộng {} nhóm => Total, {} groups
{} kg, {} hộp => {} kg, {} boxes
{} chuyển {} thùng sang kho {}, kể cả hàng khác. Đó là chuyển kho nên không tính là bán. => {} moved {} cartons to warehouse {}, other goods included. That is a transfer, so it does not count as sold.
Kho lạnh xuất {} thùng {} nhưng {} không ghi nhận, app tính là giao thẳng cho khách. => Cold storage shipped {} cartons of {} that {} never received, so the app counts them as delivered straight to customers.
{} nhận {} thùng {} nhưng ghi chung vào dòng {}. => {} received {} cartons of {} but recorded them under {}.
Hàng mới về trong kỳ: {}. => New arrivals in the period: {}.
Ngày này không có số của kho {}, app dùng số sáng {}. => No {} numbers for this day, so the app uses the count of {}.
Xếp theo tổng tồn, lớn trước nhỏ sau. => Sorted by total stock, largest first.
Xếp theo tồn sáng {}, lớn trước nhỏ sau. => Sorted by stock on the morning of {}, largest first.
Đủ bán tính theo sức bán bình quân 7 ngày gần nhất trong sổ Misa. => Cover is based on average daily sales over the last 7 days in the Misa ledger.
Tồn mỗi ngày => Stock each day
Xem từng mã => Show each item
Số đỏ: tồn đủ bán quá {} ngày, theo sức bán 7 ngày gần nhất. => Red: more than {} days of cover, based on the last 7 days of sales.
Sáng {}: số kho {} lấy từ tồn đầu trong file {}. => Morning of {}: warehouse {} figures are the opening stock in the {} file.
Kho {} chưa có file sáng {} nên chưa lên cột. => No column yet: the {} file is missing for the morning of {}.
(ngày) => (days)
Thu gọn => Show less
Cộng => Total
Bán mỗi ngày => Sold each day
Lô cần đẩy trước => Batches to move first
Lô => Batch
Hạn tồn => Stock limit
Dư khi tới hạn => Left at the limit
về {} => arrived {}
còn {} ngày => {} day(s) left
quá hạn => past the limit
kịp bán => will sell
Xem đủ {} mục => Show all {} items
Xem đủ {} lô => Show all {} batches
Gồm cả ba kho, tính bằng thùng. Hạn tồn là ngày về cộng số ngày tối đa ghi trong file {}: {}. Dư là phần chưa bán hết nếu giữ sức bán 7 ngày qua và bán lô cũ trước. => All three warehouses, in cartons. The stock limit is the arrival date plus the maximum days in the {} file: {}. Left means what would remain at the pace of the last 7 days, selling older batches first.
Gồm cả ba kho, tính bằng thùng. Hạn tồn là ngày về cộng số ngày tối đa ghi trong file {}: {}. Hàng ở kho {} tính {} ngày. Dư là phần chưa bán hết nếu giữ sức bán 7 ngày qua và bán lô cũ trước. => All three warehouses, in cartons. The stock limit is the arrival date plus the maximum days in the {} file: {}. Goods at {} count {} days. Left means what would remain at the pace of the last 7 days, selling older batches first.
Kiểm chất lượng {} {} đã quá hạn tồn => Check the quality of {} {} past its stock limit
Không gồm hàng tặng. => Excludes free goods.
Số lệch {}, kho xuất trừ số bán: {} => Gap {}, shipped minus sold: {}
Số lệch => Gap
Số lệch {} => Gap {}
Số lệch là kho xuất trừ số bán, chỉ tính những ngày có đủ file kho và sổ Misa. => Gap is shipped minus sold, only for days with both warehouse files and a Misa ledger.
Kho xuất => Shipped
Misa ghi => In Misa
Sổ Misa ngày này chưa đủ đơn. => The Misa ledger for this day is not complete yet.
Cần hỏi lại kho => Questions for the warehouse
{}, lô {} ({}) => {}, batch {} ({})
{}, lô {} => {}, batch {}
{}: {} ghi xuất {} thùng, có thể là hàng trả về hoặc chỉnh số. => {}: {} shows {} cartons out, perhaps a return or a correction.
{}: tồn đầu {} thùng, file {} để trống số xuất và số cuối. => {}: opened with {} cartons, but the {} file leaves the out and closing numbers blank.
{}: đầu {}, nhập {}, xuất {} thì phải còn {}, file {} ghi {}. => {}: opening {}, in {}, out {} should leave {}, but the {} file says {}.
{}: đếm thực tế {} thùng, sổ kho ghi {}. => {}: {} cartons counted, {} on the books.
Kho {}: cộng từng dòng được {} thùng, dòng tổng của file ghi {}. => Warehouse {}: the rows add up to {} cartons, the total row says {}.
{} ở kho {} đang âm {} thùng. => {} at warehouse {} is negative by {} cartons.
{}: file {} ghi {} kg mỗi thùng, file {} ghi {} kg. => {}: the {} file says {} kg per carton, the {} file says {} kg.
{} ở kho {}: sáng {} còn {} thùng, sáng {} lại tính từ {}. => {} at warehouse {}: {3} closed with {4} cartons, but {5} opens with {6}.
Bảng bán theo từng ngày sẽ hiện khi có từ hai ngày file {}. Kho {} đã có số từ {}, nên nạp thêm file {} của các ngày trước là có ngay. => The day-by-day sales table appears once two days of {} files are loaded. {} already go back to {}, so loading earlier {} files fills it at once.
Hàng khác: còn {} thùng => Other goods: {} cartons left
Ba kho => All three
Cần bán => Sell first
Phần tồn kho => Stock view
Kho {} còn {} thùng => Warehouse {}: {} cartons left
Chưa có file kho {} sáng {} => No {} file for the morning of {}
Sáng {} còn {}, nhập {}, xuất {} thùng. => Morning of {}: {} cartons, then {} in and {} out.
{} thùng quá hạn hoặc còn 3 ngày trở lại. => {} cartons are past the stock limit or within 3 days of it.
Hai kho lạnh đang còn {} thùng. => The two cold stores hold {} cartons.
Sáng {} chưa có file kho {}. => No {2} file for the morning of {1}.
Xem sáng {} => Open morning of {}
Tìm mặt hàng trong kho {} => Find an item at warehouse {}
Ví dụ: dâu, táo, size 28 => e.g. strawberry, apple, size 28
Tồn sáng => Stock on
Còn sáng => Left on
Xuất => Out
Còn => Left
Tồn trước => Before
Cả kho => Whole warehouse
Cộng phần đang lọc => Total of this filter
Xuất là tồn sáng {} cộng nhập trừ số còn sáng {}. Bấm vào một mặt hàng để xem từng lô. => Out is the stock of {} plus goods in, minus what is left on {}. Tap an item to see each lot.
quá hạn {} => past limit {}
hạn {}, còn {} ngày => limit {}, {} day(s) left
hết hạn hôm nay => limit is today
Còn (thùng) => Left (cartons)
Đã quá hạn => Past the limit
Còn 3 ngày trở lại => 3 days or less
Còn 4 đến 7 ngày => 4 to 7 days
Kho có ghi chú => Noted by the warehouse
Kho lạnh => Cold stores
Không có lô nào tới hạn trong 7 ngày. => No lot reaches its limit within 7 days.
Hạn tồn và ghi chú lấy từ file kho {}. => Stock limits and notes come from the {} file.
Hạn tồn và ghi chú lấy từ file kho {}. File kho lạnh không ghi hạn, app tính {} ngày kể từ ngày về. => Stock limits and notes come from the {} file. Cold store files give no limit, so the app counts {} days from arrival.
Cần hỏi lại kho: {} mục => Questions for the warehouse: {}
{} chuyển {} thùng sang kho {}, kể cả hàng khác. => {} moved {} cartons to warehouse {}, other goods included.
Kho {}, sáng {} => Warehouse {}, morning of {}
Từng lần kiểm => Each count
Từng lô => Each lot
xuất {} => out {}
File {} sáng {} để trống số xuất và tồn cuối, app lấy cột đếm thực tế làm tồn. => The {} file of {} leaves out and closing blank, so the app uses the counted stock.
File để trống số xuất và tồn cuối, app lấy cột đếm thực tế làm tồn. => The file leaves out and closing blank, so the app uses the counted stock.
{}: có {} thùng mà cột đếm thực tế không ghi số, app tính là đã xuất hết. => {}: {} cartons on the books but no count, so the app treats them all as shipped.
{}: đếm được {} thùng, nhiều hơn sổ {} thùng. => {}: {} cartons counted, {} more than the books.
{}: xuất {}, còn {} ({}) => {}: {} out, {} left ({})
{} còn {} thùng, hạn tồn {} => {}: {} cartons left, stock limit {}
{} còn {} thùng, đã quá hạn tồn {} => {}: {} cartons left, past the stock limit of {}
Bán {} kg mỗi ngày thì tới hạn còn dư khoảng {} thùng. => At {} kg a day, about {} cartons will be left at the limit.
Kiểm chất lượng rồi quyết định đẩy hay bỏ. => Check the quality, then decide whether to push it or write it off.
Nhiều nhất là {} thùng {} và {} thùng {}. => Mostly {} cartons of {} and {} cartons of {}.
Nhiều nhất là {} thùng {}. => Mostly {} cartons of {}.
Bán => Sold
Đẩy {} thùng {} trước {} => Move {} cartons of {} before {}
File kho {} đã {} ngày chưa nạp => Warehouse {} file not loaded for {} day(s)
Bản mới nhất là sáng {}. Số tồn và số bán mỗi ngày đang thiếu. => The latest is from the morning of {}. Stock and daily sales are missing since then.
{} kg ở kho {} => {} kg at warehouse {}
Tồn ba kho => Stock in three warehouses
chưa nạp file nào => no file loaded yet
Tồn nhập tay => Stock typed in by hand
Mỗi ô là một lần kiểm kho buổi sáng. Vàng là ngày chưa có file kho {} nên chưa tính được hàng bán. Chạm một ngày để xem hoặc xoá. => Each cell is one morning count. Yellow means there is no {} file for that day, so sales cannot be worked out. Tap a day to view or delete it.
{}/3 kho => {} of 3
Kiểm kho => Stock count
Kiểm kho {} => Stock count {}
Kho {} => Warehouse {}
Chưa đọc được tên các kho trong cấu hình. Đóng app, mở lại rồi nạp lại file này. => The warehouse names in your settings are not loaded yet. Close the app, open it again and reload this file.
{} dòng, còn {} thùng. => {} rows, {} cartons left.
Xem bảng ngày này => Open this day's table
Đã xoá số kho {}. => Stock count of {} deleted.
Báo cáo tổng thể => Overall report
Báo cáo tổng thể sáng {} => Overall report, morning of {}
Báo cáo tổng thể sáng {} ({}) => Overall report, morning of {} ({})
Bán ra ngày {} theo sổ Misa, số tạm tính đến {} => Sold on {}, from the Misa ledger, provisional up to {}
Bán ra ngày {} theo sổ Misa, số tạm tính => Sold on {}, from the Misa ledger, provisional
Bán ra ngày {} theo sổ Misa => Sold on {}, from the Misa ledger
Tồn ba kho, kiểm sáng {} => Stock in three warehouses, counted on the morning of {}
Ngày {} xuất {} thùng, còn {} thùng. => {}: {} cartons out, {} left.
{}: xuất {}, còn {} thùng, đủ bán {} ngày => {}: {} out, {} cartons left, {} days of cover
{}: xuất {}, còn {} thùng => {}: {} out, {} cartons left
{}: {} thùng, hạn tồn {}, dư khoảng {} thùng => {}: {} cartons, stock limit {}, about {} left over
Không có lô nào sắp tới hạn tồn. => No batch is close to its stock limit.
Chưa có số của kho {}. => No numbers yet for warehouse {}.
Tồn kho sáng {} ({}) => Stock on the morning of {} ({})
Ngày {} bán {} thùng, còn {} thùng. => {}: {} cartons sold, {} left.
Còn {} thùng. => {} cartons left.
{}: bán {}, còn {} thùng => {}: {} sold, {} cartons left
{}: còn {} thùng => {}: {} cartons left
{}: bán {}, còn {} ({}) => {}: {} sold, {} left ({})
{}: còn {} ({}) => {}: {} left ({})
hết hàng => none left
Lô cần đẩy trước: => Batches to move first:
{}: {} thùng, đã quá hạn tồn {} => {}: {} cartons, past the stock limit of {}
{}: {} thùng, hạn tồn {} => {}: {} cartons, stock limit {}
File kho {}, chờ lưu. => {} warehouse file, waiting to be saved.
Chưa đọc được số kho đã lưu vì mất kết nối. Nạp lại file này khi có mạng. => Could not read the saved stock numbers because the connection dropped. Load this file again when you are online.
Sáng {} chưa có số của kho {}. => No {2} numbers for the morning of {1}.
Kho {}, kiểm sáng {}: còn {} thùng, xuất {} thùng. => Warehouse {}, counted on the morning of {}: {} cartons left, {} out.
Tổng các dòng khớp dòng TOTAL của file. => The rows add up to the TOTAL row in the file.
Dòng TOTAL của file ghi còn {}, xuất {} thùng. Hỏi lại kho. => The TOTAL row says {} left and {} cartons out. Check with the warehouse.
Kho {}, {} ngày từ {} đến {}. Sáng {} còn {} thùng. => {} warehouse, {} days from {} to {}. {6} cartons left on the morning of {5}.
Số không đổi so với lần nạp trước. => No change since the last load.
Kho đã sửa số của ngày {} và {} ngày khác. => The warehouse changed its numbers for {} and {} other days.
Kho đã sửa số của ngày {}. => The warehouse changed its numbers for {}.
File kho {} thiếu cột Inventory, In, Out hoặc Closing. => The {} file is missing the Inventory, In, Out or Closing column.
File kho {} không ghi ngày kiểm kê ở đầu bảng. => The {} file has no count date above the table.
File kho {} không có dòng hàng nào. => The {} file has no item rows.
App chưa biết file này của kho nào. Đổi tên file cho có chữ {} hoặc {} rồi nạp lại. => The app cannot tell which warehouse this file is from. Put {} or {} in the file name and load it again.
File kho ghi ngày {} ở tương lai. Kiểm tra lại ngày ở đầu bảng rồi nạp lại. => The warehouse file is dated {}, which is in the future. Check the date above the table and load it again.
Đã chép bảng tồn kho. => Stock table copied.
`;

/* ---------- Tên hàng: đọc theo từng phần rồi ghép lại kiểu tiếng Anh ---------- */
const LOAI = [['nấm kim châm vàng', 'golden enoki mushroom'], ['combo lẩu nấm', 'mushroom hotpot combo'], ['lẩu nấm', 'mushroom hotpot'], ['nho mẫu đơn', 'Shine Muscat'], ['mẫu đơn', 'Shine Muscat'], ['nho rượu', 'grape'], ['nho đen', 'black grape'], ['nho đỏ', 'red grape'], ['nho xanh', 'green grape'], ['nho', 'grape'], ['dâu tây', 'strawberry'], ['dâu', 'strawberry'], ['hồng giòn', 'sweet persimmon'], ['hồng', 'persimmon'], ['lê nâu', 'brown pear'], ['lê', 'pear'],
  ['nấm kim châm', 'enoki mushroom'], ['nấm nâu', 'brown mushroom'], ['nấm trắng', 'white mushroom'], ['nấm đông cô', 'shiitake mushroom'], ['đông cô', 'shiitake mushroom'], ['nấm sò', 'oyster mushroom'], ['nấm đùi gà baby', 'baby king oyster mushroom'], ['nấm đùi gà', 'king oyster mushroom'], ['nấm mỡ', 'button mushroom'], ['nấm', 'mushroom'], ['việt quất', 'blueberry'], ['táo tàu', 'jujube'], ['táo đỏ', 'red apple'], ['táo xanh', 'green apple'], ['táo', 'apple'],
  ['quýt vàng', 'yellow mandarin'], ['quýt', 'mandarin'], ['cam vàng', 'orange'], ['cam', 'orange'], ['chanh vàng', 'lemon'], ['chanh', 'lime'], ['kim quất', 'kumquat'], ['lựu đỏ', 'red pomegranate'], ['lựu', 'pomegranate'], ['sâm tươi', 'fresh ginseng'], ['sâm', 'ginseng'], ['kiwi vàng', 'gold kiwi'], ['kiwi xanh', 'green kiwi'], ['kiwi', 'kiwi'], ['cherry', 'cherry']];
const NUOC = [['hàn quốc', 'Korean'], ['hàn', 'Korean'], ['ba lan', 'Polish'], ['balan', 'Polish'], ['mỹ', 'US'], ['úc', 'Australian'], ['newzealand', 'NZ'], ['new zealand', 'NZ'], ['nzl', 'NZ'], ['nz', 'NZ'], ['nam phi', 'South African'], ['trung quốc', 'Chinese'], ['trung', 'Chinese'], ['chile', 'Chilean'], ['nhật', 'Japanese']];
const TRON = { 'táo gala đỏ': 'red Gala apple', 'nho hàn quốc mix 2 màu': 'Korean 2-colour grape mix', 'nho mix đỏ đen mỹ': 'US red & black grape mix', 'nho mix đen đỏ': 'black & red grape mix', 'nho mix xanh đen không hạt': 'seedless green & black grape mix', 'nho mix xanh + đen': 'green & black grape mix', 'nho mix mẫu đơn + đen': 'Shine Muscat & black grape mix', 'combo nho mix 3 màu': '3-colour grape mix', 'combo mẫu đơn hàn mix nho đen mỹ': 'Korean Shine Muscat & US black grape mix', 'nho mẫu đơn hàn mix nho đen mỹ': 'Korean Shine Muscat & US black grape mix', 'nho mẫu đơn hàn mix nho đỏ trung': 'Korean Shine Muscat & Chinese red grape mix' };
const GOI = { 'hộp': 'box', 'túi': 'bag', 'thùng': 'carton', 'vỉ': 'tray', 'gói': 'pack', 'ống': 'tube' };
const hoa = s => s.replace(/^\P{L}*\p{L}/u, c => c.toUpperCase());
/* Phần quy cách ở cuối tên: 330g, hộp 6 trái, thùng 2kg… */
const CACH = [
  [/ thùng (\d+) hộp (\d+) ?gr?$/, m => `carton of ${m[1]} × ${m[2]}g boxes`],
  [/ (hộp|túi|thùng|vỉ|gói|ống) (\d+(?:[.,]\d+)?) ?(kg|gr?)$/, m => `${m[2].replace(',', '.')}${m[3][0] === 'k' ? 'kg' : 'g'} ${GOI[m[1]]}`],
  [/ (hộp|túi|vỉ|ống) (\d+) trái$/, m => `${m[2]}-pc ${GOI[m[1]]}`],
  [/ (\d+) trái$/, m => m[1] + (m[1] === '1' ? ' pc' : ' pcs')],
  [/ (\d+(?:[.,]\d+)?) ?(kg|gr?)$/, m => `${m[1].replace(',', '.')}${m[2][0] === 'k' ? 'kg' : 'g'}`],
  [/, (\d+) chùm$/, m => m[1] + (m[1] === '1' ? ' bunch' : ' bunches')], [/ size (\S+)$/, m => 'size ' + m[1].toUpperCase()], [/ (s\d+(?:[-\/]\d+)?)$/, m => m[1].toUpperCase()],
  [/ theo kg$| kg$/, () => 'by the kg'], [/ (hộp|túi|thùng|vỉ|gói)$/, m => GOI[m[1]]],
];
const GIONG = new Set('envy gala fuji ambrosia rockit queen crisp cripps cripred red pink lady juliet jazz kanzi dazzle'.split(' '));
function hang(ten, chat = false, vietHoa = new Set(ten.split(/\s+/).filter(w => /^\p{Lu}/u.test(w)).map(w => w.toLowerCase()))) {
  let s = ten.toLowerCase().replace(/\s+/g, ' ').trim(), duoi = [], tem = false, m;
  if (s.length > 70) return null;
  if (s.startsWith('tem ')) { tem = true; s = s.slice(4); }
  if ((m = /^set quà( \d+)?(?: \((\d+) trái (.+)\))?$/.exec(s))) { const x = m[3] && hang(m[3], chat, vietHoa); return m[3] && !x ? null : 'Gift set' + (m[1] || '') + (x ? ` (${m[2]}-pc ${x})` : ''); }
  s = s.replace(/ (\d+(?:[.,]\d+)?) ?(gr?|kg) nzl$/, ' nzl $1$2').replace(/ (s\d+) nzl$/, ' nzl $1');
  for (let i = 0; i < 4; i++) { const c = CACH.find(([re]) => re.test(s)); if (!c) break; m = c[0].exec(s); duoi.unshift(c[1](m)); s = s.slice(0, m.index); }
  let goc = TRON[s];
  if (!goc && s.includes(' mix ')) { const [a, b] = s.split(' mix ').map(x => hang(x.replace(/^combo /, ''), chat, vietHoa)); if (a && b) goc = a + ' & ' + b + ' mix'; }
  if (!goc) {
    let nuoc = '', loai = '', them = [], q = ' ' + s + ' ';
    const lay = ds => { for (const [v, e] of ds) { const i = q.indexOf(' ' + v + ' '); if (i >= 0) { q = q.slice(0, i) + ' ' + q.slice(i + v.length + 1); return e; } } return ''; };
    loai = lay(LOAI); if (!loai) return null;
    nuoc = lay(NUOC); if (q.includes(' ước nguyện ')) { them.push('Wishful'); q = q.replace(' ước nguyện ', ' '); } if (q.includes(' tươi ')) { them.push('fresh'); q = q.replace(' tươi ', ' '); } if (q.includes(' không hạt ')) { them.push('seedless'); q = q.replace(' không hạt ', ' '); }
    q = q.trim(); if (VI.test(q) || /[^a-z ]/.test(q) || q.split(' ').some(w => w && !GIONG.has(w) && (chat || !vietHoa.has(w)))) return null;
    goc = [nuoc, ...them, ...q.split(' ').filter(Boolean).map(hoa), loai].filter(Boolean).join(' ');
  }
  return hoa(goc + (duoi.length ? ' ' + duoi.join(', ') : '') + (tem ? ' label' : ''));
}

/* ---------- Số, ngày, đơn vị ---------- */
const VI = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const conVi = s => (s.replace(/(\d|\()\s?đ(?!\p{L})/gu, '$1').match(new RegExp(VI.source, 'gi')) || []).length;
const THG = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], THGD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const THU = { hai: 'Monday', ba: 'Tuesday', 'tư': 'Wednesday', 'năm': 'Thursday', 'sáu': 'Friday', 'bảy': 'Saturday' }, THN = { T2: 'Mon', T3: 'Tue', T4: 'Wed', T5: 'Thu', T6: 'Fri', T7: 'Sat', CN: 'Sun' };
const dung = (d, t) => d >= 1 && d <= 31 && t >= 1 && t <= 12, DVN = { 'hộp': 'boxes', 'gói': 'packs', 'thùng': 'cartons', 'trái': 'pcs', 'túi': 'bags', 'vỉ': 'trays', 'ống': 'tubes' }, DVI = { 'hộp': 'box', 'gói': 'pack', 'thùng': 'carton', 'trái': 'pc', 'túi': 'bag', 'vỉ': 'tray', 'ống': 'tube' };
function so(s) {
  return s
    .replace(/(?<![\d.,])(\d{1,2})(?:\.(\d{1,2}))?–(\d{1,2})\.(\d{1,2})(?!\d|[.,]\d| ?(?:kg|gr?)(?!\p{L}))/gu, (m, a, b, c, d) => dung(+c, +d) && (!b || dung(+a, +b)) ? (!b || b === d ? `${a}–${c} ${THG[d - 1]}` : `${a} ${THG[b - 1]}–${c} ${THG[d - 1]}`) : m)
    .replace(/(?<![\d.,])(\d{1,2})\.(\d{1,2})(?:\.(20\d\d))?(?!\d|[.,]\d|%| ?(?:kg|gr?)(?!\p{L}))/gu, (m, a, b, n) => dung(+a, +b) ? a + ' ' + THG[b - 1] + (n ? ' ' + n : '') : m)
    .replace(/tháng (\d{1,2})\/(\d{4})/gi, (m, a, b) => THG[a - 1] ? THG[a - 1] + ' ' + b : m).replace(/tháng (\d{1,2})(?![\d/])/gi, (m, a) => THGD[a - 1] || m)
    .replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?:,\d+)?(?!\d)|(?<![\d.,])\d+,\d+(?!\d)/g, m => m.replace(/[.,]/g, c => c === '.' ? ',' : '.'))
    .replace(/(\d) tỷ(?!\p{L})/gu, '$1B').replace(/(\d) tấn(?!\p{L})/gu, '$1 t').replace(/(\d) tr(?!\p{L})/gu, '$1M').replace(/(\d) nghìn(?!\p{L})/gu, '$1K')
    .replace(/([\d.,]*\d) (hộp|gói|thùng|trái|túi|vỉ|ống)(?!\p{L})/giu, (m, n, d) => n + ' ' + (n === '1' ? DVI : DVN)[d.toLowerCase()])
    .replace(/thứ (hai|ba|tư|năm|sáu|bảy)(?!\p{L})/giu, (m, t) => THU[t.toLowerCase()]).replace(/chủ nhật/gi, 'Sunday')
    .replace(/(?<![\p{L}\d])(T[2-7]|CN)(?![\p{L}\d])/gu, m => THN[m]);
}

/* ---------- Dịch một câu ---------- */
const chinh = new Map(), khuon = [], CAU_ = /(?<=[.?…])\s+(?!\p{Ll})/u;
const cap = CAU.split('\n').map(d => [d, d.indexOf(' => ')]).filter(x => x[1] >= 0).map(([d, i]) => [d.slice(0, i), d.slice(i + 4)]), co = new Set(cap.map(x => x[0]));
/* Mẫu có nhiều câu thì mỗi câu cũng thành một mẫu riêng, vì app có lúc chỉ ghép một phần. */
for (const [v, e] of [...cap]) { const a = v.split(CAU_), b = e.split(CAU_); if (a.length > 1 && a.length === b.length && !/\{[\d=]\}/.test(e)) a.forEach((x, i) => { if (!co.has(x) && x.split('{}').length === b[i].split('{}').length && /\p{L}/u.test(x)) { co.add(x); cap.push([x, b[i]]); } }); }
for (const [v, e] of cap) {
  if (!v.includes('{}')) { chinh.set(v, e); continue; }
  const p = v.split('{}'); khuon.push({ re: new RegExp('^' + p.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$', 's'), dai: p.reduce((a, b) => b.length > a.length ? b : a), nang: p.join('').length, nguyen: e.includes('{=}'), e });
}
khuon.sort((a, b) => b.nang - a.nang);
let rieng = new Map(), rieng_ = null, ten = new Set(), nho = new Map(), go = new Set(), goKhoa = '[]';
/* Chữ người dùng tự gõ: dịch được trọn câu thì dịch, không thì giữ nguyên từng chữ, từng số. Gõ sẵn tiếng Anh thì không đụng vào. */
const tuGo = c => { if (!VI.test(c)) return [rieng.get(c) ?? chinh.get(c) ?? LOAI.find(x => x[0] === c.toLowerCase())?.[1] ?? c, true]; const r = tim_(c); return r[1] ? r : [c, true]; };
const dangGo = x => [x, ...x.split('\n')].flatMap(d => { const c = d.replace(/\s+/g, ' ').trim(), b = c.replace(/^(?:- |\d+\. (?=\D))/, ''); return [c, b, c.toLowerCase(), b.toLowerCase()]; }).filter(Boolean);
const nhieu = s => s.replace(/(?<![\d.,])1((?: [a-z-]+){1,3})\((?:e?s)\)/g, '1$1').replace(/\((e?s)\)/g, '$1');
const ghep = (e, p, goc) => { let i = 0; return nhieu(e.replace(/\{(\d?|=)\}/g, (m, k) => (k === '=' ? goc[i++] : p[k ? k - 1 : i++]) ?? '')); };
function tim(s) { // -> [chữ, đã dịch đủ chưa]
  if (!s) return ['', true];
  let r = nho.get(s); if (r) return r;
  nho.set(s, [s, false]);
  const c = s.trim(); r = !c ? [s, true] : go.has(c) ? tuGo(c) : tim_(c);
  if (c && /^\p{Lu}/u.test(c) && /^\p{Ll}/u.test(r[0])) r = [hoa(r[0]), r[1]];
  if (c && c !== s) r = [s.match(/^\s*/)[0] + r[0] + s.match(/\s*$/)[0], r[1]];
  nho.set(s, r); return r;
}
const ngan_ = (e, n) => e.length <= n ? e : e.slice(0, n).replace(/\s+\S*$/, '') + '…';
function tim_(c) {
  if (!/\p{L}/u.test(c)) return [so(c), true];
  const x = rieng.get(c) ?? chinh.get(c); if (x != null) return [x, true];
  const y = chinh.get(hoa(c)); if (y != null) return [y.replace(/^\p{Lu}(?=\p{Ll}| )/u, z => z.toLowerCase()), true];
  const cho = []; // các cách dịch chưa trọn, lấy cách còn ít chữ Việt nhất
  for (const k of khuon) {
    if (!c.includes(k.dai)) continue; const m = k.re.exec(c); if (!m) continue;
    const q = m.slice(1); let du = true; const p = q.map(g => { const [a, b] = tim(g); if (!k.nguyen && (!b || CAU_.test(g))) du = false; return a; }), r = ghep(k.e, p, q);
    if (du) return [r, true]; if (k.nang >= 8 && cho.length < 4) cho.push(r);
  }
  const cuoi = /^(.*[^.…])([.,;:])$/s.exec(c); if (cuoi) { const [u, v] = tim(cuoi[1]); if (v) return [u + cuoi[2], true]; cho.push(u + cuoi[2]); }
  if (ten.has(c.toLowerCase())) return [c, true];
  if (c.endsWith('…')) { const d = c.slice(0, -1).trim(); for (const [v, e] of rieng) if (v.startsWith(d)) return [ngan_(e, c.length), true]; for (const g of go) if (g.startsWith(d)) { const e = tim(g)[0]; return [e === g ? c : ngan_(e, c.length), true]; } }
  const h = hang(c, go.has(c)); if (h) return [h, true];
  const q = so(c); if (!conVi(q)) return [q, true];
  const t = /^([^,;]+?) (−?(?:[\d.]+(?:,\d+)?)(?: (?:kg|hộp|gói|thùng|trái|túi|vỉ|ống|tr|tỷ|nghìn|đ))?)$/i.exec(c); if (t) { const [a, b] = tim(t[1]); if (b) return [a + ' ' + so(t[2]), true]; }
  const t2 = /^([\d.]+(?:,\d+)? (?:kg|hộp|gói|thùng|trái|túi|vỉ|ống)) (\p{L}.+)$/iu.exec(c); if (t2) { const [a, b] = tim(t2[2]); if (b) return [so(t2[1]) + ' ' + a, true]; }
  for (const [tach, phan] of [[CAU_, true], [/(?<=;)\s+/, false], [/(?<=,)\s+/, false]]) {
    const a = c.split(tach); if (a.length < 2) continue;
    const b = a.map(tim);
    if (b.every(z => z[1])) return [b.map(z => z[0]).join(' '), true]; if (phan && b.some(z => z[1])) cho.push(b.map(z => z[0]).join(' '));
  }
  if (/^(?:(?:[\p{Lu}(][^\s,]*|\d+|-)(?: |$)){2,}$/u.test(c) && !/[.,;:]$/.test(c)) return [c, true]; // tên người, tên khách: chữ nào cũng viết hoa thì giữ nguyên
  return cho.length ? [cho.reduce((a, b) => conVi(b) < conVi(a) ? b : a), false] : [c, false];
}
const dong = (s, mot) => { const u = s.trim(); if (DVN[u]) return s.replace(u, (mot ? DVI : DVN)[u]); const m = /^(\s*(?:- |\d+\. (?=\D))?)([\s\S]*?)(\s*)$/.exec(s); const g = m[2].replace(/\s+/g, ' '), e = tim(g)[0]; return e === g ? s : m[1] + e + m[3]; };
const van = s => s.split('\n').map(x => dong(x)).join('\n');

/* ---------- Thay chữ trên màn hình ---------- */
const goc = new WeakMap(), NHAN = ['aria-label', 'placeholder', 'title', 'label'], BO = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
function chu(n) {
  const p = n.parentElement; if (!p || BO[p.tagName] || p.translate === false) return; const cu = goc.get(n), v = n.data; if (cu && cu[1] === v) return; if (!/\S/.test(v)) return;
  const e = dong(v, (n.previousSibling || p.previousSibling)?.textContent.trim() === '1'); goc.set(n, [v, e]); if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', v); if (e !== v) n.data = e;
}
function nhan(x) { for (const a of NHAN) { const v = x.getAttribute(a); if (!v) continue; const g = goc.get(x) || {}; if (g[a]?.[1] === v) continue; const e = dong(v); g[a] = [v, e]; goc.set(x, g); if (e !== v) x.setAttribute(a, e); } }
function than(x) { if (x.id !== 'o-van' || goc.has(x)) return; const v = x.value, e = van(v); goc.set(x, { than: [v, e] }); x.value = e; }
function duyet(x) {
  if (x.nodeType === 3) return chu(x); if (x.nodeType !== 1) return;
  const w = document.createTreeWalker(x, 5); let n = x; do { if (n.nodeType === 3) chu(n); else { nhan(n); if (n.tagName === 'TEXTAREA') than(n); } } while (n = w.nextNode());
}
const XEM = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: NHAN };
const canhChung = new MutationObserver(ds => { for (const d of ds) if (d.type === 'childList') d.addedNodes.forEach(duyet); else if (d.type === 'attributes') nhan(d.target); else chu(d.target); canhChung.takeRecords(); });
function traLai() {
  const w = document.createTreeWalker(document.body, 5); let n = document.body;
  do { const g = goc.get(n); if (!g) continue; if (n.nodeType === 3) { if (n.data === g[1]) n.data = g[0]; } else for (const a in g) if (a === 'than') { if (n.value === g[a][1]) n.value = g[a][0]; } else if (n.getAttribute(a) === g[a][1]) n.setAttribute(a, g[a][0]); goc.delete(n); } while (n = w.nextNode());
}
const KHOA = 'dhbh-ngu', nutNgu = () => document.querySelectorAll('#ngu button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === NGU.ma)));
const NGU = window.NGU = {
  ma: 'vi', van, dich: s => tim(s)[0], du: s => tim(s)[1], hang, so,
  /* Chữ để tìm kiếm: khi xem tiếng Anh thì gõ tên tiếng Anh cũng ra. */
  tim: s => NGU.ma === 'en' ? ' ' + tim(s)[0] : '',
  /* Bản dịch riêng trong kho và tên người, tên kênh giữ nguyên. */
  nap(ds, tenRieng, chuGo = []) { const kg = JSON.stringify(chuGo); if (kg !== goKhoa) { goKhoa = kg; go = new Set(chuGo.filter(Boolean).flatMap(dangGo)); nho = new Map(); } if (ds !== rieng_) { rieng_ = ds; rieng = new Map(); for (const { v, e } of ds || []) { const a = v.split(CAU_), b = e.split(CAU_); if (a.length > 1 && a.length === b.length) a.forEach((x, i) => rieng.set(x, b[i])); rieng.set(v, e); } nho = new Map(); } const t = new Set(tenRieng.filter(Boolean).map(x => x.toLowerCase())); if (t.size !== ten.size || [...t].some(x => !ten.has(x))) { ten = t; nho = new Map(); } },
  /* Ô soạn báo cáo được trả lại sau khi app cập nhật: chữ trong đó đã dịch rồi, không dịch lần nữa. */
  giu(x) { if (NGU.ma === 'en') goc.set(x, { than: [x.value, x.value] }); },
  doi(ma) {
    if (ma !== 'en') ma = 'vi'; if (ma !== NGU.ma) { NGU.ma = ma; document.documentElement.lang = ma; canhChung.disconnect(); if (ma === 'en') { duyet(document.body); canhChung.observe(document.body, XEM); } else traLai(); }
    try { localStorage.setItem(KHOA, ma); } catch { } nutNgu();
  },
};
let luc = 'vi'; try { luc = localStorage.getItem(KHOA) || 'vi'; } catch { }
document.addEventListener('click', e => { const b = e.target.closest?.('#ngu button'); if (b) NGU.doi(b.dataset.v); });
NGU.doi(luc);
}
