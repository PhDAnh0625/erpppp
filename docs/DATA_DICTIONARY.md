# Danh mục

|Mã DM|Module|Danh mục|Trường dữ liệu chính|Quy tắc kiểm tra|UC liên quan|
|---|---|---|---|---|---|
|DM01|M01|Đơn vị tổ chức|Mã, tên, đơn vị cha, cơ sở|Một kho thuộc một cơ sở|UC01|
|DM02|M01|Vai trò và quyền|Vai trò, hành động, kho, hạn mức|Tách quyền lập và duyệt|UC01|
|DM03|M01|Người dùng|Tên đăng nhập, email, vai trò, trạng thái|Khóa tài khoản khi thôi việc|UC01|
|DM04|M01|Loại chứng từ|Tiền tố, kỳ đánh số, số tiếp theo|Số duy nhất theo cơ sở và loại|UC38|
|DM05|M01|Quy trình phê duyệt|Loại phiếu, cấp, vai trò, ngưỡng|Chỉ chuyển đúng cấp|UC07|
|DM06|M02|Nhóm sản phẩm|Mã, tên, nhóm cha, loại tồn|Phân loại nguyên liệu, bao bì, bán thành phẩm, thành phẩm và phụ phẩm|UC03|
|DM07|M02|Sản phẩm|SKU, tên, nhóm, đơn vị gốc, theo lô, quy cách|Mã duy nhất, không lưu tồn trực tiếp trên SKU|UC03|
|DM08|M02|Đơn vị tính|Mã, tên, đại lượng, độ chính xác|Phân biệt khối lượng và số đếm|UC39|
|DM09|M02|Quy đổi|SKU, đơn vị nguồn, đích, hệ số|Hệ số dương. Hàng cân thực tế lưu cả số gói và kg|UC39|
|DM10|M02|Quy cách bao gói|SKU, loại bao bì, khối lượng bì, tịnh|Phân biệt bì và khối lượng tịnh|UC03|
|DM11|M02|Nhà cung cấp|Mã, tên, địa chỉ, liên hệ, nhóm hàng|Ngừng mua mới khi bị khóa|UC05|
|DM12|M02|Khách hàng|Mã, tên, liên hệ, hạn mức|Gắn khách với địa điểm giao|UC05|
|DM13|M02|Điểm giao nhận|Đối tác, địa chỉ, khung giờ, người nhận|Lưu địa chỉ tại thời điểm giao|UC27|
|DM14|M02|Vùng nguyên liệu|Mã vùng, cơ sở, địa điểm, nhà cung cấp|Liên kết nguồn với lô nhận|UC40|
|DM15|M02|Kho|Mã, tên, cơ sở, quản lý|Chỉ kho hoạt động được nhận hàng|UC04|
|DM16|M02|Vị trí|Kho, mã, loại khu, điều kiện bảo quản|Tách khu chờ kiểm, cách ly và hàng đạt|UC04|
|DM17|M03|Hàng mua theo nhà cung cấp|SKU, mã đối tác, lượng tối thiểu, thời gian giao|Chỉ chọn đối tác đang hoạt động|UC06|
|DM18|M03|Bảng giá mua|Nhà cung cấp, SKU, đơn vị, giá, hiệu lực|Chọn giá đúng ngày đặt|UC10|
|DM19|M03|Chứng nhận nhà cung cấp|Loại, số, ngày hết hiệu lực, tệp|Cảnh báo trước hạn theo cấu hình|UC40|
|DM20|M04|Chính sách hạn dùng|SKU, hạn mặc định, ngày cảnh báo, ngày ưu tiên xuất|Ngày ưu tiên xuất không sau hạn dùng|UC18|
|DM21|M04|Điều kiện bảo quản|Nhóm hàng, đơn vị đo, khoảng cho phép|QA duyệt trước khi áp dụng|UC14|
|DM22|M04|Quy tắc cấp lô|Kho, sản phẩm, FEFO, tiêu chí phụ|Lọc lô đủ điều kiện trước khi sắp xếp|UC17|
|DM23|M04|Loại di chuyển kho|Loại phiếu, nguồn, đích, quyền ghi|Phân biệt nội bộ với nhập và xuất ngoài|UC16|
|DM24|M04|Lý do điều chỉnh|Mã, nguyên nhân, yêu cầu bằng chứng|Bắt buộc khi lệch kiểm kê|UC20|
|DM25|M04|Lý do hủy|Mã, phân loại, cấp duyệt|Chứng từ hủy có người duyệt|UC19|
|DM26|M04|Mẫu tem lô|SKU, mẫu mã, trường in, phiên bản|In lại giữ nguyên định danh lô|UC42|
|DM27|M04|Mức tồn mục tiêu|SKU, kho, tối thiểu, tối đa|Tối đa không thấp hơn tối thiểu|UC43|
|DM28|M05|Định mức BOM|Mã, phiên bản, đầu ra, lượng chuẩn, hiệu lực|Chốt phiên bản khi xác nhận mẻ|UC21|
|DM29|M05|Thành phần BOM|BOM, nguyên liệu, lượng, đơn vị, bao bì|Không tạo vòng tham chiếu|UC21|
|DM30|M05|Quy trình công đoạn|Sản phẩm, thứ tự, bước, điểm kiểm|Bước bắt buộc phải hoàn tất|UC24|
|DM31|M05|Trung tâm làm việc|Dây chuyền, công suất, ca, lịch dừng|Loại giờ dừng khi tính công suất|UC44|
|DM32|M05|Tỷ lệ hao hụt|SKU, bước, dung sai, người duyệt|Vượt ngưỡng phải giải trình|UC25|
|DM33|M05|Ca sản xuất|Mã, giờ bắt đầu, giờ kết thúc, tổ|Cho phép ca qua ngày|UC44|
|DM34|M06|Chỉ tiêu kiểm tra|Tên, kiểu đo, đơn vị, phương pháp|Có thể dùng đạt hoặc không đạt|UC11|
|DM35|M06|Tiêu chuẩn chất lượng|SKU, phiên bản, chỉ tiêu, giới hạn, hiệu lực|Giữ tiêu chuẩn cũ trên phiếu đã lập|UC11|
|DM36|M06|Điểm kiểm soát|Sản phẩm, bước, tần suất, người duyệt|Sinh yêu cầu QC đúng bước|UC11|
|DM37|M06|Loại lỗi|Mã, nhóm, mức độ, cách xử lý|Lỗi nghiêm trọng chuyển QA|UC47|
|DM38|M06|Thiết bị đo|Mã, vị trí, ngày hiệu chuẩn, hạn tiếp theo|Báo quá hạn trước khi ghi phép đo|UC46|
|DM39|M06|Mẫu vệ sinh|Khu vực, thiết bị, hạng mục, tần suất|Lưu phiên bản áp dụng cho ca|UC45|
|DM40|M06|Chất gây dị ứng|Mã, tên, nguyên liệu liên quan|Rà soát khi thay công thức|UC48|
|DM41|M07|Bảng giá bán|SKU, nhóm khách, giá, mức lượng, hiệu lực|Đơn đã xác nhận giữ giá cũ|UC49|
|DM42|M07|Yêu cầu giao hàng|Khách, SKU, hạn còn lại, điều kiện giao|Kiểm tại ngày giao dự kiến và khi xuất|UC27|
|DM43|M07|Phương tiện vận tải|Biển số, tải trọng, điều kiện bảo quản|Chọn xe phù hợp lô hàng|UC50|
|DM44|M07|Lý do trả hàng|Mã, nhóm lỗi, chứng từ yêu cầu|Tham chiếu dòng giao gốc|UC30|
|DM45|M08|Loại sự cố và thu hồi|Mức độ, phạm vi, đầu mối, hạn phản hồi|Chỉ QA có quyền đóng hồ sơ|UC33|
|DM46|M09|Điều khoản thanh toán|Mã, số ngày, mốc tính hạn|Chốt ngày đến hạn theo hóa đơn|UC37|
|DM47|M09|Phương thức thanh toán|Mã, tên, tài khoản nhận, loại tiền|Mỗi phiếu có một phương thức|UC37|
|DM48|M09|Khoản mục chi phí|Mã, loại, đối tượng tập hợp, tiêu thức phân bổ|Tách nguyên liệu, nhân công và chi phí chung|UC51|

## Lược đồ vật lý

| Bảng | Khóa và ý nghĩa |
|---|---|
| roles, role_permissions, role_warehouses | Một vai trò có nhiều cặp tài nguyên và hành động. Danh sách kho rỗng áp dụng mọi kho. |
| users, sessions | username duy nhất, password_hash bcrypt, role_id. Phiên lưu mã định danh, băm token xoay vòng và hạn. |
| requests | Khóa ghép user_id và request_key. digest đại diện yêu cầu, result lưu kết quả đã commit. |
| catalog | Mã duy nhất mỗi kind. parent_id nối nhóm, kho hoặc SKU. unit_id tham chiếu đơn vị. kg là khối lượng tịnh trên mỗi đơn vị. attrs lưu trường riêng. DM02–03 dùng bảng quản trị. DM28–29 dùng documents và items. |
| documents | kind và id tạo mã phiếu, source_id là phiếu nguồn, partner_id là đối tác. due, amount, status và attrs lưu ngày, tiền, trạng thái và bản chụp. MO đồng thời là mẻ. |
| items | Dòng chứng từ có product_id, qty, price và lot_id khi cụ thể. done là lượng đã xử lý theo nghiệp vụ của phiếu. |
| lots | code duy nhất, item_id là dòng nhập, location_id là vị trí hiện tại, made và expiry là ngày sản xuất và hạn, qty là tồn vật lý tại kho. |
| allocations | Khóa item_id và lot_id, lưu lượng giữ đang mở. |
| movements | Số lượng có dấu gắn với lô và phiếu. Nhập dương, xuất âm. |
| inventory | View kết hợp sản phẩm, vị trí, kho, lượng giữ và khả dụng trên từng lô. |
| genealogy | Cặp parent_id và child_id duy nhất, liên kết tiêu hao, tách gộp và hàng hoàn. |
| audit_logs | Tài khoản, tài nguyên, mã, hành động, thời điểm, ảnh dữ liệu trước và sau. |
| migrations | Theo dõi phiên bản đã chạy. |

Giá và tiền dùng DECIMAL với hai chữ số thập phân, số lượng bốn chữ số và khối lượng tịnh sáu chữ số. Xem database/schema.sql và migrations để biết ràng buộc thực tế. Quy tắc DM ở phần trên là tiêu chí mục tiêu, chưa phải toàn bộ ràng buộc đã thực thi.
## Dữ liệu mở rộng

|Migration|Bảng|Quy tắc|
|---|---|---|
|014|employee_accounts|Một nhân viên gắn tối đa một user và ngược lại|
|015|staff_slots|Khoảng thời gian theo chứng từ và nhân viên, gồm SHIFT, WORK, LEAVE, PRESENCE|
|016|fund_entries|Số tiền có dấu, duy nhất theo quỹ, chứng từ và lý do|
|017|batch_charges|Một nguồn phân bổ một lần cho từng MO, nhóm LABOR, DIRECT, OVERHEAD|
|018|file_versions|Phiên bản tăng trong từng hồ sơ, tên lưu UUID, nội dung base64, metadata và người duyệt|
|019|file_links|Khóa ghép phiên bản, loại đối tượng và ID, kiểm tra đích tại ứng dụng|
|020|file_alerts|Một dòng trên phiên bản và mốc ngày|
|021|extension_refs|Khóa nghiệp vụ theo loại và mã, tham chiếu documents|
|022|documents|Chỉ mục kind, due, source_id và cấp quyền mở rộng ban đầu|
|023–024|role_permissions|Quy tắc công đoạn, duyệt giá thành và quyền tài liệu kế toán|

catalog.kind dùng DM01, departments, positions, employees, DM33, step-rules, leave-types, DM31, cash-accounts, DM48 và document-categories. documents.kind tách phân công, chấm công, lương, kế hoạch, MRP, quỹ, chi phí, tài liệu và chứng nhận. Các thuộc tính động trong attrs được kiểm tra bằng Zod và truy vấn bản ghi nguồn. Chỉ những quan hệ có khóa ngoại trong migration được MySQL cưỡng chế.
