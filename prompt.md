# Các prompt phát triển ERP

Tài liệu tập hợp các yêu cầu đã gửi theo thứ tự. Hai prompt dài được giữ nguyên nội dung từ tệp văn bản. Các yêu cầu ngắn có ảnh đi kèm được bổ sung mô tả vị trí trên giao diện.

## 1. Yêu cầu phát triển ERP ban đầu

Tài liệu tham chiếu đính kèm là `ERP_Breakdown.xlsx`. Phân biệt nội dung tham chiếu trong workbook với yêu cầu trực tiếp dưới đây.

```text
Bạn là một Senior Full-stack Developer, Software Architect,
Database Designer, Business Analyst và UI/UX Designer có kinh
nghiệm xây dựng hệ thống ERP cho doanh nghiệp sản xuất thực phẩm.

Hãy trực tiếp xây dựng một dự án phần mềm quản trị doanh nghiệp
ERP hoàn chỉnh, có thể chạy trên trình duyệt web.

========================================================
I. THÔNG TIN DỰ ÁN
========================================================

Tên dự án: FreshERP

Tên đầy đủ:
Hệ thống quản trị vận hành doanh nghiệp sản xuất thực phẩm
tươi sống – Enterprise Resource Planning.

Mục tiêu:
Xây dựng hệ thống quản lý tập trung toàn bộ quy trình vận hành
của doanh nghiệp sản xuất, sơ chế, chế biến, đóng gói và
phân phối thực phẩm tươi sống.

Hệ thống tham khảo cách tổ chức nghiệp vụ của Odoo ERP.

Tài liệu tham khảo:
https://www.odoo.com/documentation/19.0/vi/index.html

Tài liệu đặc tả nghiệp vụ chính:
ERP_Breakdown(2).xlsx

Trước khi lập trình, hãy đọc toàn bộ file Excel trong thư mục
dự án, bao gồm các sheet:

1. Module
2. Use case
3. Thao tác
4. Danh mục
5. Giao dịch
6. Kiểm thử
7. Đối chiếu

File có:
- 9 module.
- 56 Use Case.
- 32 Use Case P0.
- 24 Use Case P1.
- 168 thao tác.
- 48 danh mục.
- 19 giao dịch.
- 8 bước kiểm thử liên hoàn.

Lấy sheet Use case làm căn cứ xác định phạm vi chức năng.
Lấy sheet Thao tác làm căn cứ triển khai luồng xử lý.
Lấy sheet Danh mục làm căn cứ thiết kế dữ liệu.
Lấy sheet Giao dịch làm căn cứ xử lý transaction.
Lấy sheet Kiểm thử làm tiêu chí kiểm tra hệ thống.
Sheet Đối chiếu chỉ dùng để tham khảo nguồn yêu cầu ban đầu.

Giữ nguyên mã UC01 đến UC56.

Nếu không đọc được file Excel, hãy thông báo rõ nguyên nhân
và yêu cầu cung cấp dữ liệu còn thiếu. Không tự nhận đã đọc file.

========================================================
II. YÊU CẦU CÔNG NGHỆ
========================================================

1. Frontend
- HTML5.
- CSS3.
- JavaScript ES6 thuần.
- Bootstrap 5.
- Bootstrap Icons.
- Chart.js.
- Fetch API.
- Responsive Web Design.
- Có thể sử dụng SweetAlert2 cho hộp thoại xác nhận.

2. Backend
- Node.js.
- Express.js.
- JavaScript.
- RESTful API.
- Kiến trúc phân lớp Controller, Service, Repository.
- Middleware xử lý xác thực, phân quyền và lỗi.
- dotenv quản lý cấu hình.
- mysql2/promise kết nối MySQL.
- Sử dụng connection pool.
- Zod hoặc Joi để kiểm tra dữ liệu đầu vào.

3. Database
- MySQL 8.x.
- Database name: fresh_erp.
- Character set utf8mb4.
- Sử dụng InnoDB.
- Thiết kế database chuẩn hóa.
- Có Primary Key, Foreign Key, Unique, Index và Check Constraint.
- Có migration và seed data.

4. Authentication
- JWT.
- bcrypt để băm mật khẩu.
- RBAC phân quyền theo vai trò.
- Access token và refresh token có thời hạn.
- Refresh token lưu trong HttpOnly Cookie.
- Quản lý đăng xuất và thu hồi phiên đăng nhập.

5. Testing
- Jest hoặc Node.js Test Runner.
- Supertest.
- Postman Collection.
- Swagger/OpenAPI.

6. Môi trường
- Windows 10 hoặc Windows 11.
- Visual Studio Code.
- MySQL Server và MySQL Workbench.
- Node.js và npm.

Ưu tiên kiến trúc monolith phân module để dễ phát triển,
dễ kiểm thử và dễ bảo trì cho đồ án sinh viên.

Không sử dụng React, Angular, Vue hoặc TypeScript.
Không bắt buộc Docker.
Không sử dụng dịch vụ trả phí.

========================================================
III. YÊU CẦU GIAO DIỆN
========================================================

Xây dựng giao diện ERP hiện đại, chuyên nghiệp, dễ sử dụng,
tham khảo phong cách quản trị của Odoo và các hệ thống ERP.

Tên thương hiệu: FreshERP.

Ngôn ngữ giao diện: Tiếng Việt có dấu.

Màu sắc:
- Primary: #15803D
- Secondary: #16A34A
- Background: #F5F7FA
- Sidebar: #12372A
- White: #FFFFFF
- Warning: #F59E0B
- Danger: #DC2626
- Text: #1E293B

Font chữ: Inter hoặc Be Vietnam Pro.

Bố cục chung:

1. Sidebar bên trái
- Logo FreshERP.
- Dashboard.
- Quản trị hệ thống.
- Dữ liệu danh mục.
- Mua hàng.
- Quản lý kho.
- Sản xuất.
- Quản lý chất lượng.
- Bán hàng và giao nhận.
- Truy xuất và báo cáo.
- Tài chính và công nợ.
- Cài đặt.
- Đăng xuất.

Sidebar có thể thu gọn.
Menu hiển thị theo quyền của người dùng.

2. Header
- Breadcrumb.
- Thanh tìm kiếm.
- Thông báo.
- Cảnh báo.
- Avatar người dùng.
- Họ tên và vai trò.
- Menu tài khoản.

3. Dashboard
Hiển thị dữ liệu thực tế lấy từ database:
- Doanh thu.
- Tổng đơn mua.
- Tổng đơn bán.
- Số lệnh sản xuất.
- Tổng giá trị tồn kho.
- Số lô sắp hết hạn.
- Số lô đã hết hạn.
- Số lô đang chờ kiểm tra.
- Số lô bị khóa.
- Tỷ lệ hao hụt sản xuất.
- Công nợ phải thu.
- Công nợ phải trả.

Biểu đồ:
- Doanh thu theo thời gian.
- Sản lượng sản xuất.
- Tồn kho theo nhóm sản phẩm.
- Tỷ lệ kiểm tra chất lượng đạt và không đạt.
- Top sản phẩm bán chạy.
- Tình trạng đơn hàng.

Chỉ hiển thị các chỉ số khi đã có nguồn dữ liệu phù hợp.
Không tạo số liệu giả cố định trong JavaScript.

4. Trang danh sách
Mỗi trang quản lý cần có:
- Tiêu đề.
- Nút thêm mới.
- Tìm kiếm.
- Bộ lọc.
- Lọc theo ngày.
- Lọc theo trạng thái.
- Sắp xếp.
- Phân trang.
- Bảng dữ liệu.
- Xem chi tiết.
- Chỉnh sửa.
- Xóa hoặc ngừng sử dụng khi được phép.
- Xuất Excel khi phù hợp.
- Trạng thái loading.
- Trạng thái không có dữ liệu.
- Thông báo lỗi.

5. Trang chi tiết chứng từ
- Mã chứng từ.
- Ngày tạo.
- Người tạo.
- Người duyệt.
- Trạng thái.
- Thanh thể hiện quy trình xử lý.
- Thông tin chung.
- Bảng chi tiết sản phẩm.
- Ghi chú.
- Lịch sử thao tác.
- Các nút hành động theo trạng thái và quyền.

6. Yêu cầu UX
- Giao diện responsive.
- Tương thích máy tính, tablet và điện thoại.
- Có xác nhận trước thao tác quan trọng.
- Hiển thị lỗi ngay tại trường nhập liệu.
- Có Toast Notification.
- Có badge trạng thái.
- Không tạo nút bấm không hoạt động.
- Tái sử dụng các component giao diện.
- Định dạng ngày dd/MM/yyyy.
- Định dạng tiền tệ VND.
- Sử dụng múi giờ Asia/Ho_Chi_Minh.

========================================================
IV. CÁC MODULE NGHIỆP VỤ
========================================================

Triển khai đầy đủ 9 module theo file Excel.

MODULE M01 – QUẢN TRỊ HỆ THỐNG

- Đăng nhập.
- Đăng xuất.
- Quản lý tài khoản.
- Quản lý vai trò.
- Quản lý quyền.
- Phân quyền chức năng.
- Khóa và mở khóa tài khoản.
- Đổi mật khẩu.
- Quản lý thông tin cá nhân.
- Nhật ký hoạt động.
- Lịch sử thay đổi dữ liệu.
- Sao lưu và kiểm tra phục hồi dữ liệu.

MODULE M02 – DỮ LIỆU DANH MỤC

- Quản lý nguyên liệu.
- Quản lý thành phẩm.
- Quản lý bán thành phẩm khi cần.
- Quản lý bao bì.
- Nhóm sản phẩm.
- Đơn vị tính.
- Quy đổi đơn vị tính.
- Khối lượng thực tế.
- Nhà cung cấp.
- Khách hàng.
- Kho.
- Vị trí kho.
- Điều kiện bảo quản.
- Hạn sử dụng.
- Chỉ tiêu chất lượng.
- Nguồn gốc nguyên liệu.
- Chất gây dị ứng.

Thiết kế đầy đủ 48 danh mục và cấu hình trong file Excel.
Không nhất thiết mỗi danh mục phải tương ứng một bảng riêng.

MODULE M03 – MUA HÀNG

- Lập đơn mua hàng Purchase Order.
- Quản lý chi tiết đơn mua.
- So sánh báo giá nhà cung cấp.
- Trình duyệt đơn mua.
- Phê duyệt hoặc từ chối.
- Nhận hàng một phần.
- Nhận hàng toàn bộ.
- Theo dõi số lượng còn phải nhận.
- Tạo lô nguyên liệu.
- Ghi nhận ngày sản xuất và hạn sử dụng.
- Chuyển nguyên liệu sang trạng thái chờ kiểm tra.
- Trả hàng nhà cung cấp.
- Xác minh nguồn gốc nguyên liệu.

MODULE M04 – KHO, LÔ VÀ HẠN DÙNG

- Quản lý tồn kho.
- Quản lý tồn theo sản phẩm, kho, vị trí và lô.
- Phiếu nhập kho.
- Phiếu xuất kho.
- Điều chuyển kho.
- Điều chuyển vị trí.
- Thẻ kho.
- Quản lý số lô.
- Quản lý hạn sử dụng.
- Quản lý tồn vật lý.
- Quản lý tồn khả dụng.
- Quản lý tồn đã giữ.
- Quản lý tồn cách ly.
- Quản lý tồn bị khóa.
- FEFO.
- Cảnh báo sắp hết hạn.
- Chặn lô hết hạn.
- Kiểm kê kho.
- Xử lý chênh lệch kiểm kê.
- Tách và gộp lô.
- In và quét tem truy xuất.
- Đề xuất bổ sung tồn kho.
- Phê duyệt và ghi nhận tiêu hủy.

MODULE M05 – SẢN XUẤT

- Quản lý công thức sản xuất BOM.
- Quản lý phiên bản định mức.
- Quản lý nguyên liệu và bao bì theo BOM.
- Lập lệnh sản xuất Manufacturing Order.
- Xác nhận lệnh sản xuất.
- Tính nhu cầu nguyên liệu.
- Kiểm tra tồn khả dụng.
- Giữ nguyên liệu theo FEFO.
- Cấp phát nguyên liệu.
- Ghi nhận tiêu hao thực tế.
- Quản lý công đoạn sản xuất.
- Quản lý ca sản xuất.
- Quản lý dây chuyền.
- Ghi nhận sản lượng.
- Ghi nhận hao hụt.
- Ghi nhận phụ phẩm.
- Hoàn thành mẻ sản xuất.
- Tạo lô thành phẩm.
- Chuyển thành phẩm sang chờ kiểm tra.
- Tính giá thành mẻ sản xuất.

MODULE M06 – QUẢN LÝ CHẤT LƯỢNG

- Thiết lập điểm kiểm soát chất lượng.
- Kiểm tra nguyên liệu đầu vào.
- Kiểm tra trong sản xuất.
- Kiểm tra thành phẩm.
- Ghi nhận nhiệt độ.
- Ghi nhận các chỉ tiêu chất lượng.
- Gửi kết quả kiểm tra.
- Phê duyệt kết quả.
- Phân loại đạt và không đạt.
- Cách ly lô không đạt.
- Ghi nhận sai lệch nhiệt độ kho.
- Kiểm tra vệ sinh trước ca.
- Kiểm tra hiệu chuẩn thiết bị.
- Theo dõi hành động khắc phục.
- Rà soát chất gây dị ứng.

MODULE M07 – BÁN HÀNG VÀ GIAO NHẬN

- Quản lý báo giá.
- Quản lý khách hàng.
- Lập đơn bán Sales Order.
- Xác nhận đơn bán.
- Kiểm tra tồn khả dụng.
- Giữ hàng.
- Chọn lô theo FEFO.
- Soạn hàng.
- Xuất hàng một phần.
- Xuất hàng toàn bộ.
- Theo dõi giao hàng.
- Xác nhận giao hàng.
- Ghi nhận giao hàng thất bại.
- Nhận hàng hoàn.
- Xử lý hàng trả lại.
- Theo dõi điều kiện vận chuyển.
- Xử lý khiếu nại theo lô.

MODULE M08 – TRUY XUẤT VÀ BÁO CÁO

- Truy xuất nguồn gốc nguyên liệu.
- Truy ngược từ thành phẩm về nguyên liệu.
- Truy xuôi từ nguyên liệu đến thành phẩm.
- Truy xuất theo nhà cung cấp.
- Truy xuất theo lệnh sản xuất.
- Truy xuất theo khách hàng.
- Truy xuất theo đơn giao hàng.
- Hiển thị cây quan hệ giữa các lô.
- Mở đợt thu hồi sản phẩm.
- Khóa các lô bị ảnh hưởng.
- Xác định khách hàng bị ảnh hưởng.
- Theo dõi số lượng cần thu hồi.
- Theo dõi số lượng đã thu hồi.
- Báo cáo tồn kho.
- Báo cáo mua hàng.
- Báo cáo bán hàng.
- Báo cáo sản xuất.
- Báo cáo hao hụt.
- Báo cáo chất lượng.
- Báo cáo hạn sử dụng.
- Phân tích hiệu quả kinh doanh.

MODULE M09 – TÀI CHÍNH VÀ CÔNG NỢ

- Hóa đơn mua hàng.
- Đối chiếu hóa đơn mua với đơn mua và phiếu nhận.
- Hóa đơn bán hàng.
- Phiếu thu.
- Phiếu chi.
- Công nợ phải thu.
- Công nợ phải trả.
- Theo dõi thanh toán một phần.
- Theo dõi thanh toán toàn bộ.
- Lịch sử thanh toán.
- Hủy hoặc đảo chứng từ theo thẩm quyền.
- Báo cáo doanh thu và chi phí.

Tất cả chức năng cần bám sát tiêu chí nghiệm thu trong Excel.
Đánh dấu rõ chức năng bổ sung ngoài file nếu có.

========================================================
V. PHÂN QUYỀN NGƯỜI DÙNG
========================================================

Xây dựng hệ thống RBAC cho các vai trò đề xuất:

1. Admin – Quản trị viên.
2. Director – Giám đốc.
3. Purchase Manager – Trưởng bộ phận mua hàng.
4. Purchase Staff – Nhân viên mua hàng.
5. Warehouse Manager – Quản lý kho.
6. Warehouse Staff – Nhân viên kho.
7. Production Manager – Quản lý sản xuất.
8. Production Staff – Nhân viên sản xuất.
9. QC Manager – Quản lý chất lượng.
10. QC Staff – Nhân viên kiểm tra chất lượng.
11. Sales Staff – Nhân viên bán hàng.
12. Accountant – Kế toán.
13. Delivery Staff – Nhân viên giao hàng.

Đối chiếu các vai trò này với tác nhân trong sheet Use case.

Cho phép phân quyền chi tiết:
- View.
- Create.
- Update.
- Delete.
- Submit.
- Approve.
- Reject.
- Confirm.
- Cancel.
- Export.
- Print.

Kiểm tra quyền tại cả frontend và backend.
Backend là nơi quyết định quyền truy cập.

Áp dụng nguyên tắc quyền tối thiểu.

Phân tách người lập và người duyệt đối với nghiệp vụ
yêu cầu kiểm soát độc lập.

========================================================
VI. THIẾT KẾ DATABASE
========================================================

Trước khi viết chức năng, hãy phân tích và thiết kế ERD.

Các bảng dự kiến bao gồm:

Nhóm quản trị:
- users
- roles
- permissions
- user_roles
- role_permissions
- refresh_tokens
- audit_logs

Nhóm danh mục:
- products
- product_categories
- units
- unit_conversions
- suppliers
- customers
- warehouses
- warehouse_locations
- storage_conditions
- allergens
- product_allergens

Nhóm mua hàng:
- purchase_orders
- purchase_order_items
- purchase_receipts
- purchase_receipt_items
- purchase_returns
- purchase_return_items
- supplier_quotations

Nhóm kho:
- lots
- inventory_balances
- stock_movements
- stock_reservations
- stock_transfers
- stock_transfer_items
- stock_counts
- stock_count_items
- disposal_orders
- disposal_order_items
- lot_relations

Nhóm sản xuất:
- boms
- bom_versions
- bom_items
- manufacturing_orders
- manufacturing_order_items
- material_consumptions
- production_batches
- production_outputs
- production_wastes
- production_byproducts
- production_lines
- production_shifts
- production_operations

Nhóm chất lượng:
- quality_control_points
- quality_parameters
- quality_inspections
- quality_inspection_results
- quality_approvals
- temperature_logs
- corrective_actions
- sanitation_checks
- equipment_calibrations

Nhóm bán hàng:
- quotations
- quotation_items
- sales_orders
- sales_order_items
- deliveries
- delivery_items
- sales_returns
- sales_return_items
- customer_complaints

Nhóm truy xuất:
- lot_genealogy
- recall_orders
- recall_lots
- recall_customers
- recall_returns

Nhóm tài chính:
- purchase_invoices
- sales_invoices
- invoice_items
- payments
- payment_allocations
- production_costs

Nhóm hệ thống:
- notifications
- system_settings
- idempotency_keys
- document_sequences

Đây là danh sách đề xuất.
Hãy tối ưu, bổ sung hoặc hợp nhất bảng theo yêu cầu thực tế.
Tránh lưu trữ trùng lặp gây sai lệch dữ liệu.

Yêu cầu thiết kế:

- Dùng DECIMAL cho tiền, khối lượng và số lượng.
- Không sử dụng FLOAT cho tiền.
- Hỗ trợ số lượng thập phân.
- Có created_at, updated_at khi phù hợp.
- Có created_by, updated_by khi phù hợp.
- Có ràng buộc khóa ngoại.
- Có index cho các trường tìm kiếm.
- Mã chứng từ không được trùng.
- Không xóa vật lý chứng từ đã xác nhận.
- Danh mục đã được sử dụng chỉ được ngừng hoạt động.
- Có lịch sử biến động tồn kho.
- Có dữ liệu truy xuất giữa lô đầu vào và đầu ra.
- Có cơ chế chống ghi nhận giao dịch trùng.
- Bảo vệ dữ liệu khi nhiều người thao tác đồng thời.

Tạo các file:
- database/schema.sql
- database/seed.sql
- database/migrations/
- docs/ERD.md
- docs/DATA_DICTIONARY.md

========================================================
VII. QUY TẮC NGHIỆP VỤ BẮT BUỘC
========================================================

1. Quản lý tồn kho

Tồn vật lý bao gồm toàn bộ hàng thực tế còn trong kho.

Tồn khả dụng chỉ tính hàng:
- Đã được kiểm tra đạt.
- Còn hạn sử dụng.
- Không bị khóa.
- Không bị cách ly.
- Chưa được giữ cho đơn hàng hoặc lệnh sản xuất khác.

Không trừ hai lần các lượng tồn có trạng thái chồng lấn.

Không cho phép tồn kho âm.

Giữ hàng chỉ làm giảm tồn khả dụng, chưa làm giảm tồn vật lý.

Xuất kho thực tế mới làm giảm tồn vật lý.

2. FEFO

First Expired First Out.

Ưu tiên lô có hạn sử dụng gần nhất.
Nếu cùng hạn sử dụng thì ưu tiên lô nhập trước.
Nếu vẫn bằng nhau thì dùng mã hoặc ID lô để sắp xếp ổn định.

Không chọn lô:
- Hết hạn.
- Chưa kiểm tra.
- Không đạt chất lượng.
- Bị khóa.
- Đang cách ly.
- Đang bị thu hồi.
- Không còn tồn khả dụng.

Cho phép một yêu cầu xuất sử dụng nhiều lô.

3. Kiểm tra chất lượng

Nguyên liệu nhập về mặc định ở trạng thái chờ kiểm tra.

Thành phẩm sản xuất xong mặc định ở trạng thái chờ kiểm tra.

Chỉ sau khi kết quả kiểm tra được duyệt đạt mới cho phép
sử dụng hoặc xuất bán.

Hàng trả lại phải được cách ly trước khi xử lý tiếp.

4. Sản xuất

Lệnh sản xuất sử dụng BOM có phiên bản cụ thể.

Lưu lại định mức tại thời điểm xác nhận lệnh.

Theo dõi nguyên liệu dự kiến và nguyên liệu thực tế.

Một mẻ có thể sử dụng nhiều lô nguyên liệu.
Một lô nguyên liệu có thể tham gia nhiều mẻ sản xuất.

Tính hao hụt dựa trên khối lượng đầu vào và đầu ra,
có xét phụ phẩm và quy đổi đơn vị khi phù hợp.

Không cộng trực tiếp các đơn vị khác nhau như kg và gói.

Tỷ lệ hao hụt =
Khối lượng hao hụt / Khối lượng đầu vào × 100%.

5. Truy xuất và thu hồi

Phải truy xuất được:

Nhà cung cấp
→ Phiếu nhập
→ Lô nguyên liệu
→ Lệnh sản xuất
→ Mẻ sản xuất
→ Lô thành phẩm
→ Phiếu xuất
→ Khách hàng.

Khi phát hiện lô nguyên liệu có vấn đề:
- Xác định tất cả mẻ đã dùng nguyên liệu đó.
- Xác định tất cả lô thành phẩm liên quan.
- Khóa tồn kho bị ảnh hưởng.
- Xử lý các lượt giữ hàng liên quan.
- Xác định khách hàng đã nhận hàng.
- Tạo danh sách thu hồi.
- Theo dõi số lượng đã thu hồi và còn phải thu hồi.
- Ngăn ghi nhận trùng hàng trả lại.

6. Giao dịch database

Triển khai đầy đủ 19 transaction trong sheet Giao dịch.

Các nghiệp vụ thay đổi nhiều bảng phải sử dụng:
- BEGIN TRANSACTION.
- COMMIT.
- ROLLBACK.
- SELECT FOR UPDATE khi cần.
- Cùng một database connection trong mỗi transaction.

Kiểm tra lại số dư sau khi khóa dữ liệu.

Áp dụng idempotency key cho các yêu cầu xác nhận.

Nếu cùng một yêu cầu được gửi lại với cùng khóa,
không được ghi nhận thêm giao dịch.

Nếu cùng khóa nhưng nội dung khác, trả về lỗi xung đột.

Không được xảy ra tình trạng:
- Đã trừ kho nhưng chưa tạo phiếu xuất.
- Đã nhập kho nhưng chưa tạo lô.
- Đã giao hàng nhưng chưa cập nhật đơn bán.
- Đã thu tiền nhưng chưa cập nhật công nợ.
- Đã tiêu hao nguyên liệu nhưng thiếu lịch sử biến động.

7. Trạng thái chứng từ

Thiết kế luồng trạng thái riêng cho mỗi loại chứng từ.

Ví dụ đơn mua:
DRAFT → SUBMITTED → APPROVED
→ PARTIALLY_RECEIVED → RECEIVED.

Có nhánh REJECTED và CANCELLED phù hợp.

Không cho phép người dùng tùy ý chỉnh sửa trạng thái
bằng cách truyền status trực tiếp từ frontend.

Mọi chuyển trạng thái phải được kiểm tra ở backend.

========================================================
VIII. THIẾT KẾ RESTFUL API
========================================================

Base URL:
/api/v1

Các nhóm API dự kiến:

/auth
/users
/roles
/permissions
/products
/categories
/units
/suppliers
/customers
/warehouses
/locations
/lots
/inventory
/stock-movements
/stock-reservations
/purchase-orders
/purchase-receipts
/purchase-returns
/boms
/manufacturing-orders
/production-batches
/quality-inspections
/sales-orders
/deliveries
/sales-returns
/traceability
/recalls
/invoices
/payments
/reports
/dashboard
/notifications
/audit-logs

API CRUD mẫu:

GET    /api/v1/products
GET    /api/v1/products/:id
POST   /api/v1/products
PUT    /api/v1/products/:id
DELETE /api/v1/products/:id

API nghiệp vụ mẫu:

POST /api/v1/purchase-orders/:id/submit
POST /api/v1/purchase-orders/:id/approve
POST /api/v1/purchase-orders/:id/reject
POST /api/v1/purchase-orders/:id/receive

POST /api/v1/quality-inspections/:id/submit
POST /api/v1/quality-inspections/:id/approve
POST /api/v1/quality-inspections/:id/reject

POST /api/v1/manufacturing-orders/:id/confirm
POST /api/v1/manufacturing-orders/:id/reserve
POST /api/v1/manufacturing-orders/:id/consume
POST /api/v1/manufacturing-orders/:id/complete

POST /api/v1/sales-orders/:id/confirm
POST /api/v1/sales-orders/:id/reserve
POST /api/v1/sales-orders/:id/ship

GET /api/v1/traceability/lots/:id/backward
GET /api/v1/traceability/lots/:id/forward

POST /api/v1/recalls
POST /api/v1/recalls/:id/returns

Mọi API phải có:
- Kiểm tra dữ liệu đầu vào.
- Kiểm tra quyền.
- Xử lý lỗi.
- HTTP status code phù hợp.
- Tài liệu Swagger.
- Phân trang khi trả về danh sách.

Cấu trúc response thành công:

{
  "success": true,
  "message": "Thao tác thành công",
  "data": {},
  "meta": {}
}

Cấu trúc response lỗi:

{
  "success": false,
  "message": "Dữ liệu không hợp lệ",
  "errors": []
}

========================================================
IX. CẤU TRÚC THƯ MỤC DỰ ÁN
========================================================

Tạo cấu trúc thư mục tương tự như sau:

FreshERP/
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── assets/
│   │   ├── css/
│   │   ├── js/
│   │   ├── images/
│   │   └── icons/
│   ├── components/
│   │   ├── sidebar.html
│   │   ├── header.html
│   │   └── modal.html
│   ├── pages/
│   │   ├── dashboard/
│   │   ├── admin/
│   │   ├── master-data/
│   │   ├── purchase/
│   │   ├── inventory/
│   │   ├── production/
│   │   ├── quality/
│   │   ├── sales/
│   │   ├── traceability/
│   │   ├── reports/
│   │   └── finance/
│   ├── services/
│   └── utils/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── constants/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/
├── docs/
│   ├── ERD.md
│   ├── API.md
│   ├── BUSINESS_RULES.md
│   ├── DATA_DICTIONARY.md
│   ├── UC_MATRIX.md
│   └── TEST_CASES.md
├── postman/
├── scripts/
├── .env.example
├── .gitignore
├── package.json
├── PROGRESS.md
└── README.md

Có thể điều chỉnh cấu trúc nếu cần thiết nhưng phải đảm bảo
dễ hiểu, dễ mở rộng và dễ bảo trì.

========================================================
X. DỮ LIỆU MẪU
========================================================

Tạo dữ liệu mẫu phù hợp với doanh nghiệp thực phẩm Việt Nam.

Nguyên liệu:
- Thịt heo.
- Thịt bò.
- Thịt gà.
- Cá hồi.
- Tôm.
- Cà rốt.
- Rau cải.
- Nấm.
- Gia vị.

Bao bì:
- Khay nhựa.
- Túi hút chân không.
- Màng bọc.
- Tem nhãn.
- Thùng carton.

Thành phẩm:
- Thịt heo sơ chế 500g.
- Thịt bò thái lát 300g.
- Ức gà đóng gói 500g.
- Cá hồi phi lê 250g.
- Rau củ hỗn hợp 500g.

Kho:
- Kho nguyên liệu.
- Kho lạnh.
- Kho đông.
- Kho bao bì.
- Kho thành phẩm.
- Kho cách ly.
- Khu vực chờ tiêu hủy.

Tạo tối thiểu:
- 20 sản phẩm và nguyên liệu.
- 5 nhà cung cấp.
- 10 khách hàng.
- 5 công thức BOM.
- 10 đơn mua.
- 10 đơn bán.
- 5 lệnh sản xuất.
- 20 lô hàng.
- Các phiếu kiểm tra chất lượng tương ứng.

Tạo tài khoản demo cho từng vai trò.

Mật khẩu demo lấy từ biến môi trường hoặc được sinh khi seed.
Chỉ sử dụng tài khoản demo trong môi trường development.

Dữ liệu mẫu phải nhất quán với sổ kho và chứng từ.
Kịch bản kiểm thử nghiệp vụ có bộ dữ liệu riêng, độc lập.

========================================================
XI. KIỂM THỬ NGHIỆP VỤ BẮT BUỘC
========================================================

Tạo integration test tự động cho toàn bộ kịch bản sau.

Bước 1:
Đặt mua 120 kg nguyên liệu.
Nhận lô A 60 kg và lô B 40 kg.

Kết quả:
- Đã nhận 100 kg.
- Còn chờ nhận 20 kg.
- Tồn khả dụng 0 kg.

Bước 2:
Kiểm tra lô A đạt.
Lô B đang chờ kiểm tra.

Kết quả:
- Tồn khả dụng 60 kg.

Sau khi B được duyệt đạt:
- Tồn khả dụng 100 kg.

Bước 3:
Lô A có hạn sử dụng gần hơn lô B.
Tạo lệnh sản xuất cần 80 kg.

Kết quả:
- Giữ lô A 60 kg.
- Giữ lô B 20 kg.
- Tồn vật lý 100 kg.
- Tồn khả dụng 20 kg.

Bước 4:
Tiêu hao 80 kg nguyên liệu.
Sản xuất 150 gói, mỗi gói 0,5 kg.

Kết quả:
- Lô B còn 20 kg.
- Lô C có 150 gói chờ kiểm tra.
- Khối lượng thành phẩm 75 kg.
- Hao hụt 5 kg.
- Tỷ lệ hao hụt 6,25%.

Bước 5:
Lô C được duyệt đạt.
Giao khách hàng X 90 gói.
Giao khách hàng Y 30 gói.

Kết quả:
- Lô C còn 30 gói.
- Truy ngược được lô A và B.
- Truy ngược được các phiếu nhận hàng.

Bước 6:
Phát hiện nguyên liệu lô B có vấn đề.

Kết quả:
- Khóa 20 kg lô B.
- Khóa 30 gói lô C còn trong kho.
- Xác định 120 gói đã giao thuộc phạm vi thu hồi.
- Xác định đúng khách hàng X và Y.

Bước 7:
Khách hàng X trả lại 70 gói.

Kết quả:
- Có 30 gói bị khóa.
- Có 70 gói trả lại đang cách ly.
- Khách X còn phải thu hồi 20 gói.
- Khách Y còn phải thu hồi 30 gói.
- Tổng số lượng đối chiếu vẫn là 150 gói.

Bước 8:
Gửi lại yêu cầu nhận trả hàng bước 7 với cùng
idempotency key.

Kết quả:
- Không tăng tồn lần thứ hai.
- Không tạo chứng từ trùng.
- Vẫn còn 50 gói cần thu hồi.

Ngoài ra phải kiểm thử:
- Không cho xuất âm kho.
- Không cho xuất lô hết hạn.
- Không cho sử dụng lô chưa kiểm tra.
- Không cho người không có quyền duyệt chứng từ.
- Không cho nhận vượt số lượng đặt mua trái quy định.
- Hai người đồng thời giữ cùng một lượng hàng.
- Rollback khi một thao tác trong transaction thất bại.
- Không thay đổi dữ liệu khi API trả lỗi.

========================================================
XII. BẢO MẬT VÀ CHẤT LƯỢNG CODE
========================================================

- Không lưu mật khẩu dạng văn bản thuần.
- Không hardcode mật khẩu database.
- Không đưa file .env vào Git.
- Sử dụng parameterized queries.
- Kiểm tra dữ liệu phía server.
- Sử dụng Helmet.
- Cấu hình CORS phù hợp.
- Giới hạn tần suất đăng nhập.
- Bảo vệ các endpoint sử dụng cookie khỏi CSRF.
- Không trả stack trace nội bộ cho frontend ở production.
- Không ghi token hoặc mật khẩu vào log.
- Kiểm tra quyền truy cập từng tài nguyên.
- Ghi audit log cho các hành động quan trọng.
- Sử dụng async/await.
- Xử lý lỗi tập trung.
- Tên biến và tên hàm sử dụng tiếng Anh.
- Comment giải thích nghiệp vụ phức tạp bằng tiếng Việt.
- Tránh trùng lặp code.

========================================================
XIII. CÁCH TRIỂN KHAI DỰ ÁN
========================================================

Hãy thực hiện trực tiếp trong workspace theo từng giai đoạn.

Giai đoạn 1: Phân tích
- Đọc file Excel.
- Phân tích 56 Use Case.
- Lập ma trận UC với màn hình, API, bảng dữ liệu và test.
- Thiết kế kiến trúc.
- Thiết kế ERD.
- Lập kế hoạch triển khai.
- Tạo PROGRESS.md.

Giai đoạn 2: Khởi tạo dự án
- Tạo cấu trúc thư mục.
- Tạo package.json.
- Cài đặt thư viện.
- Cấu hình Express.
- Cấu hình MySQL.
- Tạo database và migration.
- Tạo seed data.
- Tạo API health check.

Giai đoạn 3: Chức năng nền tảng
- Đăng nhập.
- Đăng xuất.
- JWT.
- Phân quyền.
- Quản lý tài khoản.
- Layout frontend.
- Sidebar.
- Header.
- Dashboard cơ bản.

Giai đoạn 4: Dữ liệu danh mục
- Sản phẩm.
- Nguyên liệu.
- Bao bì.
- Đơn vị tính.
- Nhà cung cấp.
- Khách hàng.
- Kho và vị trí.

Giai đoạn 5: Mua hàng, kho và chất lượng đầu vào
- Đơn mua.
- Phê duyệt.
- Nhận hàng.
- Tạo lô.
- Kiểm tra chất lượng.
- Tồn kho.
- FEFO.
- Hạn sử dụng.

Giai đoạn 6: Sản xuất
- BOM.
- Lệnh sản xuất.
- Giữ nguyên liệu.
- Tiêu hao.
- Hao hụt.
- Hoàn thành mẻ.
- Kiểm tra thành phẩm.

Giai đoạn 7: Bán hàng và giao nhận
- Đơn bán.
- Giữ hàng.
- Xuất kho.
- Giao hàng.
- Trả hàng.

Giai đoạn 8: Truy xuất và thu hồi
- Truy ngược.
- Truy xuôi.
- Khóa lô.
- Thu hồi.
- Theo dõi khách hàng bị ảnh hưởng.
- Báo cáo vận hành.

Giai đoạn 9: Mở rộng P1
- Hoàn thành toàn bộ Use Case P1.
- Tài chính và công nợ.
- Giá thành sản xuất.
- Các nghiệp vụ mở rộng trong Excel.

Giai đoạn 10: Kiểm thử và hoàn thiện
- Chạy toàn bộ test.
- Kiểm tra 56 Use Case.
- Kiểm tra 19 transaction.
- Chạy kịch bản 8 bước.
- Kiểm tra giao diện responsive.
- Kiểm tra liên kết frontend và backend.
- Sửa lỗi.
- Hoàn thiện tài liệu.
- Viết hướng dẫn chạy dự án.

Ưu tiên hoàn thành toàn bộ 32 Use Case P0 trước khi mở rộng P1.

Mỗi giai đoạn phải hoàn thiện cả:
- Database.
- Backend.
- API.
- Frontend.
- Validation.
- Phân quyền.
- Kiểm thử.

Hãy triển khai theo từng luồng nghiệp vụ hoàn chỉnh.

========================================================
XIV. YÊU CẦU ĐẦU RA
========================================================

1. Trực tiếp tạo và chỉnh sửa các file trong workspace.

2. Viết source code đầy đủ có thể chạy được.

3. Không chỉ trả lời bằng lý thuyết hoặc kế hoạch.

4. Không sử dụng mã giả thay cho chức năng thực tế.

5. Không sử dụng dấu ... để bỏ qua phần code quan trọng.

6. Không sử dụng localStorage làm database.

7. Frontend phải gọi API thật.

8. Backend phải kết nối MySQL thật.

9. Dữ liệu phải được lưu và truy xuất từ MySQL.

10. Chức năng tạo, sửa, duyệt, xác nhận phải thay đổi dữ liệu
thực tế và đúng nghiệp vụ.

11. Không tạo giao diện có nút bấm rỗng.

12. Tạo README.md hướng dẫn chi tiết bằng tiếng Việt,
phù hợp với người mới học lập trình.

13. Cấu hình để có thể chạy dự án từ thư mục gốc bằng:

npm install
npm run db:migrate
npm run db:seed
npm run dev

14. Cấu hình Express phục vụ cả frontend và backend.

Địa chỉ chạy dự kiến:

Frontend:
http://localhost:3000

Backend:
http://localhost:3000/api/v1

Swagger:
http://localhost:3000/api-docs

Health check:
http://localhost:3000/api/v1/health

15. Tạo file .env.example bao gồm:

PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=fresh_erp_app
DB_PASSWORD=
DB_NAME=fresh_erp
JWT_SECRET=
JWT_REFRESH_SECRET=
DEMO_PASSWORD=

16. Hướng dẫn tạo database và tài khoản MySQL có quyền phù hợp.

17. Sau mỗi giai đoạn:
- Chạy thử chương trình.
- Chạy các test liên quan.
- Tự kiểm tra lỗi.
- Sửa lỗi có thể xử lý.
- Cập nhật PROGRESS.md.
- Ghi rõ chức năng hoàn thành.
- Ghi rõ chức năng chưa hoàn thành.
- Ghi rõ các test thực sự đã chạy.

18. Nếu môi trường chưa có MySQL hoặc thiếu thông tin kết nối,
hãy tiếp tục hoàn thành những phần có thể thực hiện và ghi rõ
phần chưa thể kiểm thử.

19. Nếu gặp giới hạn ngữ cảnh, hãy lưu tiến độ vào PROGRESS.md
để lần làm việc sau tiếp tục từ đúng vị trí.

20. Không tự ý xóa mã nguồn đã hoạt động hoặc xóa dữ liệu
người dùng khi cập nhật dự án.

21. Không tuyên bố dự án đã hoàn thành khi vẫn còn chức năng
chưa triển khai hoặc chưa kiểm chứng.

========================================================
XV. BẮT ĐẦU THỰC HIỆN
========================================================

Bây giờ hãy kiểm tra workspace, đọc file ERP_Breakdown(2).xlsx,
phân tích yêu cầu và bắt đầu xây dựng dự án FreshERP.

Hãy trực tiếp tạo source code trong workspace.

Bắt đầu từ giai đoạn 1 và tiếp tục sang các giai đoạn tiếp theo
khi đủ điều kiện.

Không dừng lại chỉ sau khi đưa ra kế hoạch.

Mục tiêu đầu tiên là có một ứng dụng chạy được, kết nối MySQL,
đăng nhập được, có giao diện Dashboard, phân quyền và quản lý
dữ liệu danh mục.

Sau đó tiếp tục hoàn thiện toàn bộ quy trình ERP theo file Excel.
```

## 2. Đổi nhận diện và hoàn thiện các chức năng nâng cao

> cập nhật logo mới, thay FreshERP bằng phần mềm quản lý doanh nghiệp, hoàn thiện Một số chức năng nâng cao về phân quyền theo kho, định mức nhiều tầng, tài chính, báo cáo và sao lưu tự động

Ảnh logo đính kèm có hình lá xanh, thịt, gà và cá.

## 3. Master Prompt bổ sung 5 nhóm nghiệp vụ

Tài liệu tham chiếu đính kèm là `Danh_sach_UC_(3).xlsx`. Phân biệt nội dung trong workbook với yêu cầu trực tiếp dưới đây.

```text
Bạn là Senior Full-stack Developer, Software Architect,
Database Architect, Business Analyst và ERP Consultant
có kinh nghiệm phát triển phần mềm quản trị doanh nghiệp
sản xuất thực phẩm tươi sống.

Hãy tiếp tục phát triển dự án ERP hiện có trong workspace.

========================================================
PHẦN 1. MỤC TIÊU
========================================================

Bổ sung và hoàn thiện 5 nhóm nghiệp vụ:

1. Quản lý nhân sự và phân công ca làm việc.
2. Hoạch định nhu cầu nguyên liệu và kế hoạch sản xuất MRP/MPS.
3. Quản trị tổ chức, phòng ban và chức vụ.
4. Quản lý chi phí sản xuất, nhân công và lợi nhuận.
5. Quản lý tài liệu, chứng nhận và hồ sơ chất lượng.

Mục tiêu là xây dựng hệ thống ERP có sự liên kết dữ liệu
giữa các nguồn lực:

- Nhân sự.
- Nguyên vật liệu.
- Máy móc.
- Dây chuyền sản xuất.
- Kho hàng.
- Đơn hàng.
- Tài chính.
- Chất lượng.
- Tài liệu.

Tài liệu nghiệp vụ tham khảo nếu có trong workspace:

- ERP_Breakdown(2).xlsx
- Danh_sach_UC_(4).xlsx
- README.md
- PROGRESS.md
- docs/UC_MATRIX.md
- docs/ERD.md
- docs/BUSINESS_RULES.md

Đọc các tài liệu hiện có và đối chiếu với source code
trước khi thực hiện thay đổi.

Nếu không có một trong các tài liệu trên, tiếp tục dựa
trên source code và đặc tả trong prompt này.
Ghi rõ những tài liệu chưa đọc được.

========================================================
PHẦN 2. NGUYÊN TẮC PHÁT TRIỂN
========================================================

Trước khi lập trình, hãy kiểm tra:

1. Cấu trúc thư mục dự án hiện tại.
2. Công nghệ frontend.
3. Công nghệ backend.
4. Database schema.
5. Các bảng, khóa ngoại và quan hệ hiện có.
6. API hiện có.
7. Cơ chế authentication.
8. Cơ chế authorization và RBAC.
9. Middleware.
10. Các component giao diện dùng chung.
11. Các module đã hoàn thành.
12. Các chức năng đã có một phần.
13. Các chức năng còn thiếu.
14. Các dependency và thư viện đã cài đặt.
15. Các quy tắc nghiệp vụ hiện tại.

Yêu cầu bắt buộc:

- Không khởi tạo lại dự án từ đầu.
- Không xóa source code đang hoạt động.
- Không thay đổi tên thương hiệu hiện tại.
- Không tự ý thay đổi công nghệ của dự án.
- Không xóa database hiện tại.
- Không DROP DATABASE.
- Không reset dữ liệu hiện có.
- Không tạo bảng trùng chức năng.
- Không tạo API trùng chức năng.
- Không tạo menu trùng lặp.
- Không phá vỡ API đang được sử dụng.
- Không thay đổi giao diện tổng thể nếu không cần thiết.
- Tái sử dụng component, middleware và service hiện có.
- Sử dụng migration để mở rộng database.
- Đảm bảo tương thích ngược với dữ liệu cũ.
- Không lưu dữ liệu nghiệp vụ bằng localStorage.
- Không sử dụng dữ liệu giả cố định trong frontend.
- Không tạo chức năng chỉ có giao diện mà thiếu xử lý backend.

Công nghệ dự kiến của dự án:

Frontend:
- HTML5.
- CSS3.
- JavaScript ES6.
- Bootstrap 5.
- Bootstrap Icons.
- Chart.js.
- Fetch API.

Backend:
- Node.js.
- Express.js.
- RESTful API.
- Controller, Service, Repository.
- JWT.
- bcrypt.
- RBAC.

Database:
- MySQL 8.x.
- mysql2/promise.
- InnoDB.
- utf8mb4.

Nếu source code đang sử dụng kiến trúc khác,
hãy ưu tiên kế thừa kiến trúc thực tế.

Mỗi chức năng mới phải hoàn thiện đầy đủ:

1. Database.
2. Backend.
3. REST API.
4. Frontend.
5. Validation.
6. Authentication.
7. Authorization.
8. Transaction.
9. Audit log.
10. Kiểm thử.
11. Tài liệu hướng dẫn.

========================================================
PHẦN 3. QUẢN TRỊ TỔ CHỨC, PHÒNG BAN VÀ CHỨC VỤ
========================================================

Tích hợp vào M01 – Quản trị hệ thống.

Triển khai trước nhóm chức năng này để làm nền tảng
cho quản lý nhân sự và phân quyền.

--------------------------------------------------------
UC57 – Quản lý đơn vị tổ chức
--------------------------------------------------------

Tác nhân:
- Admin.
- Giám đốc.

Chức năng:
- Xem danh sách đơn vị.
- Tìm kiếm đơn vị.
- Xem chi tiết.
- Thêm đơn vị.
- Cập nhật đơn vị.
- Ngừng hoạt động.
- Kích hoạt lại.
- Xem các đơn vị trực thuộc.

Thông tin:
- Mã đơn vị.
- Tên đơn vị.
- Loại đơn vị.
- Đơn vị cấp trên.
- Mã số thuế.
- Địa chỉ.
- Email.
- Số điện thoại.
- Người phụ trách.
- Ngày thành lập.
- Trạng thái.
- Ghi chú.

Loại đơn vị:
- Công ty.
- Chi nhánh.
- Nhà máy.
- Xưởng sản xuất.
- Văn phòng.
- Trung tâm phân phối.

Quy tắc:
- Mã đơn vị không trùng.
- Không cho phép đơn vị làm cấp trên của chính nó.
- Không cho phép tạo quan hệ tổ chức vòng tròn.
- Không ngừng đơn vị đang có nghiệp vụ chưa xử lý
  nếu chưa thực hiện phương án chuyển giao.

--------------------------------------------------------
UC58 – Quản lý phòng ban và bộ phận
--------------------------------------------------------

Chức năng:
- Thêm, sửa, xem phòng ban.
- Tìm kiếm và lọc.
- Gán trưởng phòng.
- Gán đơn vị quản lý.
- Gán phòng ban cấp trên.
- Xem danh sách nhân viên thuộc phòng ban.
- Thống kê số lượng nhân viên.
- Ngừng hoạt động và kích hoạt lại.

Thông tin:
- Mã phòng ban.
- Tên phòng ban.
- Đơn vị trực thuộc.
- Phòng ban cấp trên.
- Trưởng phòng.
- Mô tả nhiệm vụ.
- Trạng thái.

Dữ liệu mẫu:
- Ban giám đốc.
- Phòng nhân sự.
- Phòng mua hàng.
- Phòng kế toán.
- Phòng kinh doanh.
- Bộ phận kho.
- Bộ phận sản xuất.
- Bộ phận QA/QC.
- Bộ phận giao nhận.

--------------------------------------------------------
UC59 – Quản lý chức vụ
--------------------------------------------------------

Chức năng:
- Thêm chức vụ.
- Cập nhật chức vụ.
- Xem danh sách.
- Gán chức vụ cho nhân viên.
- Thiết lập cấp bậc.
- Ngừng sử dụng.
- Xem nhân viên theo chức vụ.

Các chức vụ mẫu:
- Giám đốc.
- Trưởng phòng.
- Phó phòng.
- Quản đốc.
- Tổ trưởng.
- Nhân viên.
- Công nhân sản xuất.
- Nhân viên kiểm tra chất lượng.

Phân biệt:
- Chức vụ là vị trí trong cơ cấu doanh nghiệp.
- Vai trò RBAC là tập quyền truy cập phần mềm.

Không tự động cấp quyền quản trị chỉ vì nhân viên
được gán chức vụ quản lý.

--------------------------------------------------------
UC60 – Quản lý cơ cấu tổ chức
--------------------------------------------------------

Xây dựng giao diện sơ đồ tổ chức dạng cây.

Cho phép:
- Xem sơ đồ toàn doanh nghiệp.
- Thu gọn và mở rộng từng cấp.
- Xem nhân sự trực thuộc.
- Xem người quản lý trực tiếp.
- Chuyển phòng ban cho nhân viên.
- Thay đổi người quản lý.
- Lưu lịch sử thay đổi cơ cấu tổ chức.

Các bảng database đề xuất:

- organizations
- departments
- positions
- employee_assignments
- organization_history

Kiểm tra và tái sử dụng bảng hiện có trước khi tạo.

API đề xuất:

GET    /api/v1/organizations
POST   /api/v1/organizations
GET    /api/v1/organizations/:id
PATCH  /api/v1/organizations/:id
GET    /api/v1/organizations/tree

GET    /api/v1/departments
POST   /api/v1/departments
PATCH  /api/v1/departments/:id
GET    /api/v1/departments/:id/employees

GET    /api/v1/positions
POST   /api/v1/positions
PATCH  /api/v1/positions/:id

========================================================
PHẦN 4. QUẢN LÝ NHÂN SỰ VÀ PHÂN CÔNG CA LÀM VIỆC
========================================================

Tạo module M10 – Quản lý nhân sự.

Bổ sung menu trên Sidebar:

Quản lý nhân sự
- Tổng quan nhân sự.
- Hồ sơ nhân viên.
- Hợp đồng lao động.
- Ca làm việc.
- Lịch phân công.
- Phân công sản xuất.
- Chấm công.
- Nghỉ phép.
- Đơn giá nhân công.
- Bảng lương.
- Báo cáo nhân sự.

--------------------------------------------------------
UC61 – Quản lý hồ sơ nhân viên
--------------------------------------------------------

Chức năng:
- Xem danh sách nhân viên.
- Tìm kiếm theo mã, tên, số điện thoại.
- Lọc theo phòng ban.
- Lọc theo chức vụ.
- Lọc theo trạng thái.
- Thêm nhân viên.
- Cập nhật hồ sơ.
- Điều chuyển nhân viên.
- Ghi nhận nghỉ việc.
- Kích hoạt lại hồ sơ.
- Liên kết tài khoản đăng nhập.
- Xem lịch sử làm việc.

Thông tin nhân viên:
- Mã nhân viên.
- Họ và tên.
- Ảnh đại diện.
- Ngày sinh.
- Giới tính.
- Email.
- Số điện thoại.
- Địa chỉ.
- Ngày vào làm.
- Đơn vị công tác.
- Phòng ban.
- Chức vụ.
- Người quản lý trực tiếp.
- Loại nhân viên.
- Mức lương hoặc đơn giá giờ công.
- Trạng thái.
- Tài khoản liên kết.

Trạng thái:
- PROBATION.
- ACTIVE.
- ON_LEAVE.
- SUSPENDED.
- TERMINATED.

Quy tắc:
- Mã nhân viên duy nhất.
- Một tài khoản liên kết tối đa một hồ sơ nhân viên.
- Nhân viên có thể tồn tại mà chưa có tài khoản.
- Không cho phép nhân viên đã nghỉ việc nhận ca mới.
- Khi nhân viên nghỉ việc, xử lý quyền truy cập và
  lịch phân công tương lai theo quy trình được phê duyệt.
- Bảo toàn lịch sử công việc.

Thông tin lương và dữ liệu cá nhân phải được phân quyền riêng.

--------------------------------------------------------
UC62 – Quản lý hợp đồng lao động
--------------------------------------------------------

Chức năng:
- Tạo hợp đồng.
- Cập nhật hợp đồng nháp.
- Phê duyệt.
- Kích hoạt.
- Gia hạn.
- Chấm dứt.
- Đính kèm tài liệu.
- Cảnh báo hợp đồng sắp hết hạn.

Thông tin:
- Mã hợp đồng.
- Nhân viên.
- Loại hợp đồng.
- Ngày bắt đầu.
- Ngày kết thúc.
- Mức lương.
- Phụ cấp.
- Tệp đính kèm.
- Trạng thái.

Kiểm tra các khoảng thời gian hợp đồng không hợp lệ.

--------------------------------------------------------
UC63 – Phân công nhân viên vào ca làm việc
--------------------------------------------------------

Quản lý ca làm việc gồm:
- Mã ca.
- Tên ca.
- Giờ bắt đầu.
- Giờ kết thúc.
- Thời gian nghỉ.
- Số lượng nhân viên yêu cầu.
- Bộ phận.
- Dây chuyền.
- Người phụ trách.
- Trạng thái.

Dữ liệu mẫu:
- Ca sáng: 06:00 – 14:00.
- Ca chiều: 14:00 – 22:00.
- Ca đêm: 22:00 – 06:00 ngày hôm sau.

Chức năng:
- Tạo ca.
- Phân công một nhân viên.
- Phân công nhiều nhân viên.
- Phân công theo tuần.
- Sao chép lịch tuần trước.
- Điều chuyển ca.
- Hủy phân công.
- Xem lịch theo ngày, tuần, tháng.
- Xem lịch cá nhân.

Hỗ trợ ca làm việc qua ngày.

--------------------------------------------------------
UC64 – Phân công nhân viên vào lệnh sản xuất
--------------------------------------------------------

Liên kết với Manufacturing Order hiện có.

Cho phép:
- Chọn lệnh sản xuất.
- Chọn mẻ sản xuất.
- Chọn công đoạn.
- Chọn ca.
- Chọn dây chuyền.
- Chọn nhân viên.
- Chỉ định người phụ trách.
- Ghi nhận thời gian dự kiến.
- Ghi nhận thời gian thực tế.
- Ghi nhận trạng thái công việc.
- Ghi nhận số lượng hoàn thành.
- Ghi chú sự cố.

Các công đoạn mẫu:
- Tiếp nhận nguyên liệu.
- Sơ chế.
- Cắt và phân loại.
- Chế biến.
- Cân định lượng.
- Đóng gói.
- Dán nhãn.
- Kiểm tra thành phẩm.

--------------------------------------------------------
UC65 – Kiểm tra trùng lịch và thiếu nhân sự
--------------------------------------------------------

Khi phân công phải kiểm tra:

- Nhân viên đang hoạt động.
- Nhân viên không nghỉ phép tại thời điểm phân công.
- Nhân viên không bị trùng khoảng thời gian làm việc.
- Không phân công đồng thời vào hai công đoạn
  có thời gian chồng lấn không được phép.
- Dây chuyền đủ nhân sự.
- Nhân viên có kỹ năng hoặc chứng nhận cần thiết
  nếu công đoạn có yêu cầu.
- Kiểm tra ca làm việc qua ngày.

Hiển thị cảnh báo:
- Thiếu nhân viên.
- Trùng lịch.
- Nhân viên nghỉ phép.
- Thiếu người phụ trách.
- Chứng nhận hết hiệu lực.

Kiểm tra đồng thời ở backend để tránh hai quản lý
phân công cùng một nhân viên trong cùng khoảng thời gian.

--------------------------------------------------------
UC66 – Chấm công
--------------------------------------------------------

Chức năng:
- Check-in.
- Check-out.
- Ghi nhận đi muộn.
- Ghi nhận về sớm.
- Ghi nhận vắng mặt.
- Ghi nhận tăng ca.
- Yêu cầu điều chỉnh chấm công.
- Phê duyệt điều chỉnh.
- Xem lịch sử chấm công.

Không cho phép check-in trùng.
Không cho phép check-out trước check-in.

--------------------------------------------------------
UC67 – Tổng hợp giờ công
--------------------------------------------------------

Tổng hợp theo:
- Nhân viên.
- Phòng ban.
- Ngày.
- Tuần.
- Tháng.
- Ca.
- Lệnh sản xuất.
- Mẻ sản xuất.
- Công đoạn.

Công thức:

Giờ làm thực tế =
Thời gian kết thúc - Thời gian bắt đầu - Thời gian nghỉ.

Không tính trùng thời gian giữa các công đoạn.

Phân biệt giờ có mặt tại doanh nghiệp và giờ trực tiếp
tham gia từng mẻ sản xuất.

--------------------------------------------------------
UC68 – Quản lý nghỉ phép
--------------------------------------------------------

- Thiết lập loại nghỉ phép.
- Tạo đơn nghỉ phép.
- Gửi đơn.
- Phê duyệt.
- Từ chối.
- Hủy đơn.
- Xem lịch nghỉ.
- Cảnh báo các ca bị ảnh hưởng.

--------------------------------------------------------
UC69 – Quản lý đơn giá nhân công
--------------------------------------------------------

Cho phép thiết lập:
- Đơn giá theo giờ.
- Đơn giá theo công đoạn.
- Đơn giá theo nhân viên.
- Đơn giá theo chức vụ.
- Hệ số tăng ca.
- Ngày bắt đầu hiệu lực.
- Ngày hết hiệu lực.

Lưu lịch sử đơn giá.
Không thay đổi chi phí lịch sử khi cập nhật đơn giá mới.

--------------------------------------------------------
UC70 – Tính và duyệt bảng lương
--------------------------------------------------------

Xây dựng bảng lương quản trị cơ bản.

Bao gồm:
- Lương cơ bản hoặc lương theo giờ.
- Giờ công.
- Tăng ca.
- Phụ cấp.
- Thưởng.
- Các khoản khấu trừ được cấu hình.
- Tổng thu nhập.
- Thực nhận.
- Trạng thái thanh toán.

Quy trình:
DRAFT → CALCULATED → APPROVED → PAID.

Không tự giả định công thức thuế, bảo hiểm hoặc quy định
pháp luật chưa được cung cấp.

Không tính trùng lương cơ bản và lương theo giờ.

--------------------------------------------------------
UC71 – Phân bổ chi phí nhân công theo mẻ
--------------------------------------------------------

Liên kết dữ liệu chấm công, phân công sản xuất và đơn giá.

Chi phí nhân công của một mẻ =
Tổng giờ công thực tế của từng nhân viên
nhân với đơn giá có hiệu lực tương ứng.

Ví dụ:

Nhân viên A: 4 giờ × 40.000 = 160.000 VND.
Nhân viên B: 4 giờ × 35.000 = 140.000 VND.

Tổng chi phí nhân công = 300.000 VND.

Chuyển chi phí đã xác nhận sang chức năng tính giá thành.

Không tính trùng chi phí nhân công khi chạy lại nghiệp vụ.

Database đề xuất:

- employees
- employment_contracts
- employee_skills
- work_shifts
- shift_assignments
- production_staff_assignments
- attendance_records
- attendance_adjustments
- leave_types
- leave_requests
- labor_rates
- payroll_periods
- payrolls
- payroll_items
- labor_cost_allocations

Kiểm tra bảng production_shifts và các bảng nhân sự
đã tồn tại để tái sử dụng.

API đề xuất:

/api/v1/employees
/api/v1/contracts
/api/v1/shifts
/api/v1/shift-assignments
/api/v1/production-assignments
/api/v1/attendance
/api/v1/leave-requests
/api/v1/labor-rates
/api/v1/payrolls
/api/v1/labor-costs

========================================================
PHẦN 5. HOẠCH ĐỊNH NHU CẦU NGUYÊN LIỆU MRP/MPS
========================================================

Tích hợp vào M05 – Quản lý sản xuất.

Đối chiếu và mở rộng các chức năng hiện có:

- UC21 – Định mức nguyên liệu BOM.
- UC22 – Lệnh sản xuất MO.
- UC26 – Tính nhu cầu bổ sung.
- UC43 – Đề xuất bổ sung tồn.
- UC44 – Xếp lịch ca và dây chuyền.

Không tạo hai hệ thống tính nhu cầu độc lập.

Bổ sung menu:

Quản lý sản xuất
- Tổng quan sản xuất.
- Định mức BOM.
- Nhu cầu sản xuất.
- Kế hoạch sản xuất MPS.
- Hoạch định nguyên liệu MRP.
- Năng lực sản xuất.
- Lịch sản xuất.
- Lệnh sản xuất.
- Công đoạn.
- Mẻ sản xuất.
- Hao hụt.
- Giá thành sản xuất.

--------------------------------------------------------
UC72 – Tổng hợp nhu cầu sản xuất
--------------------------------------------------------

Nguồn dữ liệu:

- Đơn bán đã xác nhận.
- Đơn bán chưa giao hết.
- Dự báo nhu cầu nếu được sử dụng.
- Tồn thành phẩm khả dụng.
- Thành phẩm đang sản xuất.
- Lượng hàng đã giữ.
- Tồn kho an toàn.
- Hạn sử dụng.
- Ngày giao hàng.

Cho phép:
- Tổng hợp theo sản phẩm.
- Tổng hợp theo ngày, tuần, tháng.
- Lọc theo khách hàng.
- Lọc theo kho.
- Lọc theo đơn bán.
- Xem nguồn phát sinh nhu cầu.

Không tính trùng nhu cầu của đơn bán đã được đáp ứng.
Không tính trùng dự báo và đơn bán thực tế.

--------------------------------------------------------
UC73 – Lập kế hoạch sản xuất tổng thể MPS
--------------------------------------------------------

Master Production Schedule.

Chức năng:
- Tạo kế hoạch sản xuất.
- Chọn kỳ kế hoạch.
- Chọn sản phẩm.
- Chọn BOM.
- Nhập sản lượng mục tiêu.
- Xác định ngày bắt đầu.
- Xác định ngày hoàn thành.
- Chọn dây chuyền.
- Chọn ca dự kiến.
- Kiểm tra năng lực.
- Trình duyệt.
- Phê duyệt.
- Từ chối.
- Điều chỉnh phiên bản.
- Theo dõi tiến độ.

Trạng thái:

DRAFT
SUBMITTED
APPROVED
IN_PROGRESS
COMPLETED
CANCELLED

Mỗi dòng kế hoạch phải truy xuất được nguồn nhu cầu.

Công thức cơ bản:

Nhu cầu sản xuất =
MAX(0,
Nhu cầu cần đáp ứng
+ Tồn an toàn mục tiêu
- Tồn có thể sử dụng cho nhu cầu đó
- Thành phẩm dự kiến hoàn thành đúng hạn).

Công thức phải tránh trừ hai lần lượng đã giữ
cho chính đơn hàng đang lập kế hoạch.

--------------------------------------------------------
UC74 – Hoạch định nhu cầu nguyên liệu MRP
--------------------------------------------------------

Material Requirements Planning.

Chức năng:
- Chọn kế hoạch sản xuất.
- Đọc phiên bản BOM có hiệu lực.
- Phân rã thành phẩm thành nguyên vật liệu.
- Hỗ trợ BOM nhiều cấp nếu cấu trúc hiện có cho phép.
- Phát hiện BOM có quan hệ vòng.
- Quy đổi đơn vị.
- Tính tỷ lệ hao hụt.
- Tính nhu cầu bao bì.
- Kiểm tra tồn khả dụng.
- Kiểm tra hàng đang mua.
- Kiểm tra ngày hàng về.
- Kiểm tra hạn sử dụng dự kiến.
- Tính lượng nguyên liệu thiếu.
- Đề xuất mua hàng.
- Đề xuất sản xuất bán thành phẩm.

Công thức:

Nếu tỷ lệ hao hụt được tính trên lượng đầu vào:

Nguyên liệu cần =
Nhu cầu đầu ra / (1 - Tỷ lệ hao hụt).

Nếu BOM đã bao gồm hao hụt thì không cộng thêm lần nữa.

Nhu cầu mua ròng =
MAX(0,
Nhu cầu nguyên liệu
+ Tồn an toàn
- Tồn đủ điều kiện
- Nguồn cung đã xác nhận đúng hạn).

Tính theo từng mốc thời gian cần nguyên liệu.
Không sử dụng cùng một lượng tồn để đáp ứng nhiều nhu cầu.

Điều kiện tồn đủ tiêu chuẩn:

- QC đã duyệt đạt.
- Không bị khóa.
- Không bị cách ly.
- Không bị thu hồi.
- Còn hạn tại thời điểm dự kiến sử dụng.
- Chưa được giữ cho nhu cầu khác.
- Đáp ứng điều kiện bảo quản và hạn dùng cần thiết.

Ví dụ kiểm thử:

Đơn bán: 1.000 gói thịt 500g.
Tồn thành phẩm khả dụng: 200 gói.
Cần sản xuất: 800 gói.
Khối lượng thành phẩm cần: 400 kg.
Hao hụt đầu vào: 5%.
Nguyên liệu cần: 421,053 kg.
Tồn nguyên liệu đạt: 300 kg.
Nguyên liệu cần mua: 121,053 kg.
Bao bì cần: 800 cái.

Làm tròn theo độ chính xác của đơn vị tính và quy cách mua.

--------------------------------------------------------
UC75 – Cân đối năng lực sản xuất
--------------------------------------------------------

Kiểm tra:

- Công suất dây chuyền.
- Năng suất máy.
- Giờ làm việc.
- Thời gian bảo trì.
- Thời gian vệ sinh.
- Số nhân viên.
- Kỹ năng nhân viên.
- Thời gian chuyển đổi sản phẩm.
- Năng lực kho lạnh nếu có dữ liệu.

Công thức:

Công suất khả dụng =
Thời gian sản xuất khả dụng × Năng suất theo giờ.

Ví dụ:

Dây chuyền A sản xuất 100 kg/giờ.
Ca làm việc 8 giờ.
Thời gian vệ sinh 1 giờ.

Công suất khả dụng = 700 kg.

Nếu kế hoạch yêu cầu 900 kg:
- Cảnh báo thiếu 200 kg công suất.
- Đề xuất ca bổ sung hoặc dây chuyền khác.
- Không tự động ghi đè kế hoạch đã duyệt.

--------------------------------------------------------
UC76 – Chuyển kế hoạch thành chứng từ
--------------------------------------------------------

Cho phép:

- Chuyển kế hoạch đã duyệt thành lệnh sản xuất.
- Chuyển nhu cầu nguyên liệu thiếu thành đề xuất mua.
- Chuyển đề xuất mua được duyệt thành RFQ hoặc PO.
- Liên kết kế hoạch với các chứng từ phát sinh.
- Theo dõi số lượng đã chuyển và còn lại.

Sử dụng database transaction.
Áp dụng idempotency key.
Không tạo trùng MO, RFQ hoặc PO.

Việc chạy mô phỏng MRP không được tự động trừ kho,
giữ kho hoặc tạo chứng từ chính thức.

--------------------------------------------------------
UC77 – Điều chỉnh kế hoạch sản xuất
--------------------------------------------------------

Khi có:
- Đơn hàng mới.
- Đơn hàng thay đổi.
- Đơn hàng bị hủy.
- Nguyên liệu không đạt.
- Nhà cung cấp giao trễ.
- Máy móc bị hỏng.
- Nhân viên nghỉ.
- Lô hàng bị thu hồi.

Hệ thống cần:
- Xác định kế hoạch bị ảnh hưởng.
- Tính lại nhu cầu.
- Đề xuất điều chỉnh.
- Lưu phiên bản cũ.
- So sánh trước và sau điều chỉnh.
- Yêu cầu duyệt lại thay đổi quan trọng.

Không tự động hủy các chứng từ đã thực hiện.

--------------------------------------------------------
UC78 – Lịch sản xuất dạng Gantt
--------------------------------------------------------

Xây dựng giao diện timeline trực quan.

Hiển thị:
- Dây chuyền.
- Ca.
- Lệnh sản xuất.
- Sản phẩm.
- Thời gian bắt đầu.
- Thời gian kết thúc.
- Tiến độ.
- Trạng thái.
- Nhân viên phụ trách.

Màu sắc:
- Xám: Chưa bắt đầu.
- Xanh dương: Đã lên lịch.
- Vàng: Đang thực hiện.
- Xanh lá: Hoàn thành.
- Đỏ: Trễ hạn hoặc xung đột.

Cho phép xem theo ngày, tuần và tháng.
Khi thay đổi lịch phải kiểm tra lại năng lực và phân quyền.

Database đề xuất:

- demand_forecasts
- production_demands
- production_plans
- production_plan_items
- production_plan_versions
- mrp_runs
- mrp_requirements
- mrp_supply_allocations
- purchase_requisitions
- purchase_requisition_items
- work_centers
- production_capacities
- production_schedules

API đề xuất:

/api/v1/production-demands
/api/v1/production-plans
/api/v1/mps
/api/v1/mrp
/api/v1/mrp/run
/api/v1/mrp/requirements
/api/v1/capacities
/api/v1/production-schedules
/api/v1/purchase-requisitions

========================================================
PHẦN 6. QUẢN LÝ CHI PHÍ SẢN XUẤT VÀ LỢI NHUẬN
========================================================

Tích hợp vào M09 – Tài chính và công nợ.

Đối chiếu và mở rộng:

- UC35 – Đối chiếu hóa đơn mua.
- UC36 – Hóa đơn bán.
- UC37 – Thu chi.
- UC38 – Đảo chứng từ.
- UC51 – Tính giá thành mẻ.
- UC52 – Phân tích hiệu quả kinh doanh.
- DM48 – Khoản mục chi phí.

Bổ sung menu:

Tài chính và công nợ
- Tổng quan tài chính.
- Hóa đơn mua.
- Hóa đơn bán.
- Phiếu thu.
- Phiếu chi.
- Công nợ phải thu.
- Công nợ phải trả.
- Quỹ tiền.
- Danh mục chi phí.
- Chi phí phát sinh.
- Phân bổ chi phí.
- Giá thành sản xuất.
- Báo cáo dòng tiền.
- Báo cáo lợi nhuận.

--------------------------------------------------------
UC85 – Quản lý quỹ tiền mặt và ngân hàng
--------------------------------------------------------

Chức năng:
- Tạo quỹ tiền mặt.
- Tạo tài khoản ngân hàng.
- Ghi nhận số dư đầu kỳ.
- Ghi nhận thu.
- Ghi nhận chi.
- Xem lịch sử biến động.
- Xem số dư hiện tại.
- Ngừng sử dụng quỹ.

Số dư cuối kỳ =
Số dư đầu kỳ + Tổng thu - Tổng chi.

Không tự động thay đổi số dư từ hóa đơn chưa thanh toán.

--------------------------------------------------------
UC86 – Quản lý danh mục chi phí
--------------------------------------------------------

Danh mục chi phí:

- Nguyên vật liệu trực tiếp.
- Bao bì.
- Nhân công trực tiếp.
- Điện sản xuất.
- Nước.
- Kho lạnh.
- Nhiên liệu.
- Vận chuyển.
- Bảo trì.
- Khấu hao.
- Vệ sinh.
- Tiêu hủy.
- Chi phí bán hàng.
- Chi phí quản lý.

Phân loại:
- Chi phí trực tiếp.
- Chi phí gián tiếp.
- Chi phí sản xuất.
- Chi phí ngoài sản xuất.
- Chi phí cố định.
- Chi phí biến đổi.

--------------------------------------------------------
UC87 – Ghi nhận chi phí phát sinh
--------------------------------------------------------

Thông tin:
- Mã phiếu.
- Ngày phát sinh.
- Người lập.
- Phòng ban.
- Loại chi phí.
- Số tiền.
- Nhà cung cấp hoặc người nhận.
- Lệnh sản xuất liên quan.
- Mẻ sản xuất liên quan.
- Chứng từ đính kèm.
- Nội dung.
- Trạng thái.

Chức năng:
- Lập phiếu.
- Cập nhật phiếu nháp.
- Gửi duyệt.
- Hủy phiếu nháp.
- Xem lịch sử.

--------------------------------------------------------
UC88 – Phê duyệt chi phí
--------------------------------------------------------

Quy trình:

DRAFT → SUBMITTED → APPROVED → PAID.

Cho phép từ chối kèm lý do.

Kiểm tra:
- Quyền duyệt.
- Hạn mức duyệt.
- Chứng từ đính kèm nếu bắt buộc.
- Phân tách người lập và người duyệt khi được cấu hình.

Phê duyệt chi phí và thanh toán là hai nghiệp vụ riêng.

Không tạo phiếu chi hoặc trừ tiền nhiều lần.

--------------------------------------------------------
UC89 – Phân bổ chi phí sản xuất chung
--------------------------------------------------------

Hỗ trợ phân bổ theo:

- Sản lượng.
- Khối lượng.
- Giờ công.
- Giờ máy.
- Chi phí nguyên vật liệu trực tiếp.

Công thức:

Chi phí phân bổ cho mẻ =
Tổng chi phí cần phân bổ
× Tiêu thức của mẻ
/ Tổng tiêu thức của các mẻ.

Kiểm tra tổng tiêu thức lớn hơn 0.

Ví dụ:

Tổng tiền điện: 5.000.000 VND.

Mẻ A: 600 kg.
Mẻ B: 400 kg.

Chi phí điện mẻ A: 3.000.000 VND.
Chi phí điện mẻ B: 2.000.000 VND.

Tổng số tiền sau phân bổ phải bằng tổng chi phí gốc.
Xử lý chênh lệch làm tròn một cách xác định.

--------------------------------------------------------
UC90 – Quản lý tạm ứng và hoàn ứng
--------------------------------------------------------

- Lập đề nghị tạm ứng.
- Phê duyệt.
- Ghi nhận chi tiền.
- Nộp chứng từ.
- Đối chiếu.
- Hoàn trả tiền thừa.
- Thanh toán bổ sung.
- Đóng hồ sơ.

Không ghi nhận tiền tạm ứng thành chi phí hai lần.

--------------------------------------------------------
UC91 – Chuyển tiền giữa các quỹ
--------------------------------------------------------

- Chọn quỹ nguồn.
- Chọn quỹ đích.
- Nhập số tiền.
- Ghi lý do.
- Xác nhận.
- Lưu lịch sử.

Trong cùng một transaction:
- Trừ quỹ nguồn.
- Cộng quỹ đích.
- Tạo lịch sử liên kết.

Không tính chuyển quỹ nội bộ vào doanh thu hoặc chi phí.

--------------------------------------------------------
UC92 – Báo cáo dòng tiền
--------------------------------------------------------

Thống kê:
- Số dư đầu kỳ.
- Tổng tiền thu.
- Tổng tiền chi.
- Dòng tiền thuần.
- Số dư cuối kỳ.
- Thu chi theo ngày.
- Thu chi theo tháng.
- Thu chi theo danh mục.

Lọc theo quỹ, thời gian và đơn vị tổ chức.

--------------------------------------------------------
UC93 – Tính giá thành và báo cáo lợi nhuận
--------------------------------------------------------

Mở rộng UC51 và UC52.

Tính giá thành thực tế theo từng mẻ sản xuất.

Chi phí nguyên liệu =
Tổng lượng nguyên liệu tiêu hao thực tế
× Đơn giá xuất kho tương ứng.

Chi phí bao bì =
Tổng lượng bao bì tiêu hao thực tế
× Đơn giá tương ứng.

Chi phí nhân công =
Tổng giờ công thực tế × Đơn giá có hiệu lực.

Tổng chi phí sản xuất =
Chi phí nguyên liệu
+ Chi phí bao bì
+ Chi phí nhân công
+ Chi phí sản xuất chung được phân bổ
- Giá trị thu hồi phụ phẩm nếu áp dụng.

Giá thành đơn vị =
Tổng chi phí sản xuất / Sản lượng thành phẩm đạt.

Không chia cho 0.

Phân biệt đánh giá giá trị hàng tồn kho với FEFO.
FEFO quyết định lô nào được xuất.
Phương pháp tính giá xác định giá trị xuất kho.

Tái sử dụng phương pháp tính giá hiện có.
Nếu chưa có, đề xuất và triển khai phương pháp
giá thực tế theo lô cho phạm vi đồ án.

Không tính lại chi phí nguyên liệu hoặc nhân công đã được
tập hợp từ chứng từ gốc.

Ví dụ kiểm thử:

Chi phí nguyên liệu: 8.000.000 VND.
Chi phí bao bì: 500.000 VND.
Chi phí nhân công: 1.000.000 VND.
Chi phí sản xuất chung: 500.000 VND.

Tổng chi phí: 10.000.000 VND.
Sản lượng đạt: 500 gói.

Giá thành: 20.000 VND/gói.

Bán 300 gói với giá 35.000 VND/gói.

Doanh thu thuần: 10.500.000 VND.
Giá vốn hàng bán: 6.000.000 VND.
Lợi nhuận gộp: 4.500.000 VND.
Giá trị 200 gói tồn kho: 4.000.000 VND.

Công thức:

Doanh thu thuần =
Doanh thu bán hàng được ghi nhận
- Chiết khấu
- Hàng bán bị trả lại
- Các khoản giảm trừ phù hợp.

Lợi nhuận gộp =
Doanh thu thuần - Giá vốn hàng bán.

Lợi nhuận hoạt động =
Lợi nhuận gộp - Chi phí bán hàng - Chi phí quản lý.

Biên lợi nhuận gộp =
Lợi nhuận gộp / Doanh thu thuần × 100%.

Không chia cho 0 khi doanh thu bằng 0.

Xử lý trả hàng và điều chỉnh giá vốn nhất quán.

Không ghi nhận toàn bộ chi phí của một mẻ vào giá vốn
khi mới bán một phần sản lượng.

Báo cáo:
- Giá thành theo sản phẩm.
- Giá thành theo mẻ.
- Lợi nhuận theo sản phẩm.
- Lợi nhuận theo thời gian.
- Chi phí theo phòng ban.
- Cơ cấu chi phí.
- So sánh chi phí kế hoạch và thực tế.
- Top sản phẩm có lợi nhuận cao.
- Sản phẩm có lợi nhuận âm.

--------------------------------------------------------
UC94 – Quản lý ngân sách
--------------------------------------------------------

- Thiết lập ngân sách theo kỳ.
- Thiết lập ngân sách theo phòng ban.
- Thiết lập ngân sách theo loại chi phí.
- So sánh kế hoạch với thực tế.
- Cảnh báo vượt ngân sách.

Database đề xuất:

- cash_accounts
- cash_transactions
- expense_categories
- expenses
- expense_approvals
- expense_attachments
- expense_allocations
- employee_advances
- advance_settlements
- internal_transfers
- production_costs
- production_cost_items
- inventory_cost_layers
- cost_of_goods_sold
- budgets
- budget_items

API đề xuất:

/api/v1/cash-accounts
/api/v1/cash-transactions
/api/v1/expense-categories
/api/v1/expenses
/api/v1/expense-allocations
/api/v1/advances
/api/v1/internal-transfers
/api/v1/production-costs
/api/v1/budgets
/api/v1/reports/cash-flow
/api/v1/reports/profit
/api/v1/reports/product-profit

========================================================
PHẦN 7. QUẢN LÝ TÀI LIỆU, CHỨNG NHẬN VÀ HỒ SƠ CHẤT LƯỢNG
========================================================

Xây dựng chức năng quản lý tài liệu dùng chung toàn hệ thống.

Tích hợp vào M01, M03, M04, M05, M06, M08, M09 và M10.

Tái sử dụng dữ liệu hiện có:

- DM19 – Chứng nhận nhà cung cấp.
- UC40 – Xác minh nguồn nguyên liệu.
- UC45 – Kiểm tra vệ sinh.
- UC46 – Kiểm tra hiệu chuẩn.
- UC47 – Theo dõi hành động khắc phục.

Bổ sung menu:

Quản lý tài liệu
- Tổng quan tài liệu.
- Danh sách tài liệu.
- Danh mục tài liệu.
- Chứng nhận.
- Hồ sơ chất lượng.
- Tài liệu sắp hết hạn.
- Tài liệu hết hiệu lực.
- Lịch sử phiên bản.

--------------------------------------------------------
UC95 – Tải lên và phân loại tài liệu
--------------------------------------------------------

Chức năng:

- Thêm tài liệu.
- Upload file.
- Phân loại.
- Tìm kiếm.
- Lọc theo loại tài liệu.
- Lọc theo module.
- Lọc theo ngày.
- Lọc theo trạng thái.
- Cập nhật thông tin.
- Lưu trữ tài liệu.

Thông tin:

- Mã tài liệu.
- Tên tài liệu.
- Loại tài liệu.
- Số hiệu.
- Phiên bản.
- Đơn vị ban hành.
- Ngày ban hành.
- Ngày hiệu lực.
- Ngày hết hiệu lực nếu có.
- Người tải lên.
- Người phê duyệt.
- Mô tả.
- Tệp.
- Trạng thái.

Định dạng có thể hỗ trợ:

- PDF.
- DOCX.
- XLSX.
- PNG.
- JPG.
- JPEG.

Giới hạn dung lượng mặc định 10MB mỗi file,
cho phép cấu hình bằng biến môi trường.

--------------------------------------------------------
UC96 – Đính kèm tài liệu vào chứng từ
--------------------------------------------------------

Cho phép liên kết tài liệu với:

- Nhà cung cấp.
- Đơn mua.
- Phiếu nhập.
- Lô nguyên liệu.
- Lô thành phẩm.
- Lệnh sản xuất.
- BOM.
- Mẻ sản xuất.
- Phiếu kiểm tra chất lượng.
- Thiết bị.
- Hồ sơ hiệu chuẩn.
- Hồ sơ vệ sinh.
- Phiếu tiêu hủy.
- Phiếu thu hồi.
- Hóa đơn.
- Phiếu chi phí.
- Nhân viên.
- Hợp đồng lao động.

Một chứng từ có thể có nhiều tài liệu.
Một tài liệu có thể liên kết nhiều đối tượng được phép.

Tại trang chi tiết mỗi chứng từ, tạo tab Tài liệu.

Tab gồm:
- Danh sách file.
- Tải lên.
- Xem trước.
- Tải xuống.
- Thông tin phiên bản.
- Ngày hết hiệu lực.
- Lịch sử cập nhật.

--------------------------------------------------------
UC97 – Xem và tải xuống tài liệu
--------------------------------------------------------

- Xem trước PDF và hình ảnh.
- Tải xuống file được phép.
- Xem metadata.
- Xem đối tượng liên kết.
- Xem lịch sử truy cập theo quyền.

Không cung cấp đường dẫn file nội bộ trực tiếp.
Kiểm tra quyền trước khi đọc hoặc tải file.

--------------------------------------------------------
UC98 – Phân quyền và phê duyệt tài liệu
--------------------------------------------------------

Phân quyền theo:
- Vai trò.
- Phòng ban.
- Loại tài liệu.
- Đối tượng nghiệp vụ liên kết.

Các quyền:
- VIEW.
- UPLOAD.
- UPDATE.
- DOWNLOAD.
- APPROVE.
- REJECT.
- ARCHIVE.

Quy trình:

DRAFT → PENDING_APPROVAL → APPROVED.

Các trạng thái bổ sung:
- REJECTED.
- EXPIRED.
- ARCHIVED.
- SUPERSEDED.

Người dùng không được truy cập hồ sơ nhân sự,
hợp đồng hoặc dữ liệu tài chính ngoài phạm vi được cấp quyền.

--------------------------------------------------------
UC99 – Quản lý phiên bản tài liệu
--------------------------------------------------------

Khi cập nhật file:

- Giữ nguyên phiên bản cũ.
- Tạo phiên bản mới.
- Ghi người cập nhật.
- Ghi thời điểm cập nhật.
- Ghi lý do thay đổi.
- Ghi nhận trạng thái phê duyệt.
- Cho phép xem lịch sử.
- Đánh dấu phiên bản đang hiệu lực.

Không ghi đè tệp đã được phê duyệt.

Đối với quy trình sản xuất và hồ sơ chất lượng,
lưu đúng phiên bản đã áp dụng tại thời điểm thực hiện.

--------------------------------------------------------
UC100 – Cảnh báo chứng nhận và tài liệu hết hạn
--------------------------------------------------------

Quản lý:

- Chứng nhận nhà cung cấp.
- Chứng nhận nguồn gốc.
- Hồ sơ kiểm nghiệm.
- Hồ sơ hiệu chuẩn thiết bị.
- Hồ sơ vệ sinh.
- Chứng nhận đào tạo nhân viên.
- Quy trình SOP.
- Tài liệu HACCP nếu doanh nghiệp sử dụng.
- Tài liệu ISO nếu doanh nghiệp sử dụng.

Thiết lập cảnh báo trước:
- 30 ngày.
- 15 ngày.
- 7 ngày.
- 1 ngày.

Cho phép cấu hình các mốc cảnh báo.

Hiển thị cảnh báo tại:
- Dashboard.
- Trung tâm thông báo.
- Hồ sơ nhà cung cấp.
- Phiếu nhận hàng.
- Hồ sơ nhân viên.
- Hồ sơ thiết bị.
- Màn hình QC.

Quy tắc xử lý:

- Chứng nhận nhà cung cấp hết hạn:
  Cảnh báo hoặc chặn theo chính sách cấu hình.

- Thiết bị hết hạn hiệu chuẩn:
  Không cho sử dụng vào phép đo yêu cầu hiệu chuẩn
  nếu quy tắc đang áp dụng yêu cầu còn hiệu lực.

- Nhân viên thiếu chứng nhận bắt buộc:
  Không cho phân công vào công đoạn tương ứng.

- Tài liệu hết hạn:
  Không mặc định coi là phiên bản còn hiệu lực.

Không tự suy diễn mọi chứng nhận đều bắt buộc.

Có cơ chế kiểm tra hết hạn định kỳ.
Không gửi thông báo trùng trong cùng một mốc cảnh báo.

Database đề xuất:

- document_categories
- documents
- document_versions
- document_links
- document_permissions
- document_approvals
- document_access_logs
- certificates
- certificate_requirements
- expiration_notifications

API đề xuất:

/api/v1/documents
/api/v1/documents/upload
/api/v1/documents/:id
/api/v1/documents/:id/preview
/api/v1/documents/:id/download
/api/v1/documents/:id/versions
/api/v1/documents/:id/approve
/api/v1/documents/:id/reject
/api/v1/documents/:id/links
/api/v1/certificates
/api/v1/certificates/expiring

Yêu cầu bảo mật upload:

- Kiểm tra dung lượng.
- Kiểm tra định dạng cho phép.
- Xác minh loại tệp thực tế.
- Tạo tên lưu trữ riêng.
- Lưu ngoài thư mục public.
- Không cho phép thực thi file upload.
- Kiểm tra quyền xem và tải xuống tại backend.
- Không để người dùng tự chỉ định đường dẫn lưu file.
- Xử lý file tạm và file lỗi khi transaction thất bại.

========================================================
PHẦN 8. LIÊN KẾT NGHIỆP VỤ GIỮA CÁC MODULE
========================================================

Hãy triển khai đầy đủ các luồng nghiệp vụ liên module sau.

LUỒNG 1 – TỔ CHỨC VÀ NHÂN SỰ

Tạo đơn vị tổ chức
→ Tạo phòng ban
→ Tạo chức vụ
→ Tạo hồ sơ nhân viên
→ Liên kết tài khoản
→ Cấp quyền
→ Phân công ca
→ Phân công sản xuất
→ Chấm công
→ Ghi nhận chi phí nhân công.

LUỒNG 2 – HOẠCH ĐỊNH SẢN XUẤT

Đơn bán hàng
→ Tổng hợp nhu cầu
→ Lập MPS
→ Phân rã BOM
→ Chạy MRP
→ Kiểm tra nguyên liệu
→ Kiểm tra năng lực
→ Đề xuất mua
→ Lập đơn mua
→ Nhận nguyên liệu
→ Kiểm tra chất lượng
→ Tạo lệnh sản xuất
→ Phân công nhân viên.

LUỒNG 3 – GIÁ THÀNH VÀ LỢI NHUẬN

Lệnh sản xuất
→ Tiêu hao nguyên liệu
→ Tiêu hao bao bì
→ Ghi nhận giờ công
→ Ghi nhận chi phí chung
→ Hoàn thành mẻ
→ Xác định sản lượng đạt
→ Tính giá thành
→ Nhập kho thành phẩm
→ Xuất bán
→ Ghi nhận giá vốn
→ Tính lợi nhuận.

LUỒNG 4 – TÀI LIỆU VÀ CHẤT LƯỢNG

Tạo nhà cung cấp
→ Đính kèm chứng nhận
→ Xác minh hiệu lực
→ Đặt mua nguyên liệu
→ Nhận hàng
→ Đính kèm hồ sơ theo lô
→ Kiểm tra chất lượng
→ Duyệt kết quả
→ Truy xuất hồ sơ khi phát sinh sự cố.

LUỒNG 5 – PHÂN CÔNG VÀ CHỨNG NHẬN

Tạo hồ sơ nhân viên
→ Gắn chứng nhận đào tạo
→ Xác định yêu cầu công đoạn
→ Phân công nhân viên
→ Kiểm tra hiệu lực chứng nhận
→ Thực hiện công việc
→ Ghi nhận lịch sử.

Dữ liệu giữa các module phải sử dụng khóa tham chiếu
và dữ liệu nghiệp vụ thực tế.

Không tạo dữ liệu trùng lặp giữa các module.

========================================================
PHẦN 9. YÊU CẦU GIAO DIỆN
========================================================

Kế thừa giao diện hiện tại của dự án.

Yêu cầu:
- Đồng bộ màu sắc.
- Đồng bộ font chữ.
- Đồng bộ Sidebar.
- Đồng bộ Header.
- Đồng bộ Button.
- Đồng bộ Modal.
- Đồng bộ Form.
- Đồng bộ bảng dữ liệu.
- Đồng bộ Toast Notification.
- Đồng bộ trạng thái chứng từ.
- Responsive.
- Ngôn ngữ tiếng Việt có dấu.

Mỗi màn hình danh sách phải có:

- Tiêu đề.
- Breadcrumb.
- Nút thêm mới khi có quyền.
- Thanh tìm kiếm.
- Bộ lọc.
- Phân trang.
- Sắp xếp.
- Xem chi tiết.
- Chỉnh sửa theo quyền.
- Trạng thái.
- Xuất Excel khi phù hợp.
- Loading.
- Empty state.
- Error state.

Mỗi màn hình chi tiết cần có:

- Thông tin chung.
- Dữ liệu liên quan.
- Trạng thái nghiệp vụ.
- Hành động được phép.
- Tài liệu đính kèm.
- Lịch sử thao tác.

Bổ sung Dashboard với các KPI:

NHÂN SỰ
- Tổng nhân viên.
- Nhân viên đang làm việc.
- Nhân viên nghỉ phép.
- Nhân viên đi muộn.
- Ca thiếu nhân sự.
- Tổng giờ công.

SẢN XUẤT
- Kế hoạch hôm nay.
- Sản lượng kế hoạch.
- Sản lượng thực tế.
- Tỷ lệ hoàn thành.
- Năng lực dây chuyền.
- Nguyên liệu còn thiếu.
- Lệnh sản xuất trễ hạn.

TÀI CHÍNH
- Doanh thu.
- Giá vốn hàng bán.
- Tổng chi phí.
- Lợi nhuận gộp.
- Lợi nhuận hoạt động.
- Biên lợi nhuận.
- Số dư quỹ.
- Chi phí nhân công.

TÀI LIỆU
- Tổng số tài liệu.
- Tài liệu chờ duyệt.
- Chứng nhận sắp hết hạn.
- Chứng nhận đã hết hiệu lực.
- Thiết bị cần hiệu chuẩn.

Chỉ hiển thị KPI mà người dùng có quyền xem.
Mọi số liệu phải lấy từ API và database.

========================================================
PHẦN 10. PHÂN QUYỀN RBAC
========================================================

Bổ sung các quyền theo hệ thống RBAC hiện tại.

Vai trò đề xuất:

1. Admin.
2. Giám đốc.
3. Quản lý nhân sự.
4. Nhân viên nhân sự.
5. Quản lý sản xuất.
6. Nhân viên kế hoạch.
7. Tổ trưởng sản xuất.
8. Công nhân.
9. Kế toán trưởng.
10. Kế toán.
11. Quản lý QA/QC.
12. Nhân viên QA/QC.
13. Quản lý tài liệu.

Không tạo vai trò mới nếu đã có vai trò tương đương.

Phân quyền chi tiết:

- organization.view
- organization.manage
- department.manage
- position.manage
- employee.view
- employee.create
- employee.update
- employee.salary.view
- contract.manage
- shift.manage
- shift.assign
- attendance.checkin
- attendance.approve
- leave.approve
- payroll.calculate
- payroll.approve
- production_plan.create
- production_plan.approve
- mrp.run
- mrp.convert
- expense.create
- expense.approve
- expense.pay
- production_cost.calculate
- production_cost.approve
- profit_report.view
- document.upload
- document.view
- document.download
- document.approve
- document.archive
- certificate.manage

Kiểm tra quyền tại backend cho mọi API.
Giới hạn dữ liệu theo doanh nghiệp, cơ sở, phòng ban
và phạm vi trách nhiệm khi cần.

========================================================
PHẦN 11. DATABASE TRANSACTION
========================================================

Bổ sung các transaction sau nếu chưa có.

T20 – Tạo hồ sơ nhân viên và liên kết tài khoản.
T21 – Điều chuyển phòng ban và lưu lịch sử.
T22 – Phân công nhân viên vào ca.
T23 – Phân công nhân viên vào lệnh sản xuất.
T24 – Ghi nhận và điều chỉnh chấm công.
T25 – Phê duyệt nghỉ phép và xử lý lịch liên quan.
T26 – Xác nhận bảng lương.
T27 – Phân bổ chi phí nhân công.
T28 – Phê duyệt kế hoạch sản xuất.
T29 – Chuyển kế hoạch thành lệnh sản xuất.
T30 – Chuyển nhu cầu MRP thành đề xuất mua.
T31 – Phê duyệt chi phí.
T32 – Thanh toán chi phí và cập nhật quỹ.
T33 – Phân bổ chi phí sản xuất chung.
T34 – Tính và chốt giá thành mẻ.
T35 – Ghi nhận giá vốn hàng bán.
T36 – Ghi nhận chuyển quỹ nội bộ.
T37 – Phê duyệt phiên bản tài liệu.
T38 – Liên kết chứng nhận và cập nhật hiệu lực.

Các mã T20–T38 là mã đề xuất.
Kiểm tra mã hiện có trước khi sử dụng để tránh trùng.

Áp dụng:

- BEGIN TRANSACTION.
- COMMIT.
- ROLLBACK.
- Row locking khi phù hợp.
- Idempotency key cho hành động xác nhận.
- Unique constraint.
- Kiểm tra trạng thái trước khi cập nhật.
- Kiểm tra lại dữ liệu sau khi khóa.
- Audit log.
- Xử lý lỗi đồng thời.

Không cho phép:
- Trùng lịch làm việc.
- Phân bổ chi phí hai lần.
- Tạo lệnh sản xuất trùng.
- Tạo đề xuất mua trùng.
- Thanh toán chi phí trùng.
- Ghi nhận giá vốn trùng.
- Ghi đè tài liệu đã duyệt.
- Thay đổi dữ liệu lịch sử ngoài quy trình điều chỉnh.

========================================================
PHẦN 12. KIỂM THỬ NGHIỆP VỤ
========================================================

Tạo unit test và integration test.

TC01 – Tạo cơ cấu tổ chức
- Tạo công ty.
- Tạo nhà máy.
- Tạo phòng sản xuất.
- Tạo chức vụ tổ trưởng.
- Tạo nhân viên.
- Kiểm tra quan hệ dữ liệu.

TC02 – Chặn cơ cấu tổ chức vòng tròn
- Gán đơn vị cha trở thành đơn vị con.
- Hệ thống phải từ chối.

TC03 – Phân công trùng ca
- Nhân viên A làm 06:00–14:00.
- Phân công thêm 12:00–18:00 cùng ngày.
- Hệ thống phải chặn.

TC04 – Ca làm việc qua ngày
- Ca bắt đầu 22:00.
- Kết thúc 06:00 ngày hôm sau.
- Tổng thời gian trước khi trừ giờ nghỉ là 8 giờ.

TC05 – Phân công nhân viên nghỉ phép
- Nhân viên có đơn nghỉ đã duyệt.
- Hệ thống không cho phân công vào khoảng nghỉ.

TC06 – Chứng nhận hết hạn
- Nhân viên có chứng nhận hết hiệu lực.
- Công đoạn yêu cầu chứng nhận còn hiệu lực.
- Hệ thống phải chặn phân công.

TC07 – MPS/MRP
- Chạy ví dụ 1.000 gói thịt 500g.
- Kiểm tra kết quả cần sản xuất 800 gói.
- Kiểm tra nguyên liệu cần mua 121,053 kg.

TC08 – Nguyên liệu hết hạn trước ngày sản xuất
- Tồn tại 100 kg nguyên liệu.
- Nguyên liệu hết hạn trước ngày sử dụng.
- MRP không được tính 100 kg này là nguồn khả dụng.

TC09 – Thiếu năng lực sản xuất
- Yêu cầu 900 kg.
- Công suất 700 kg.
- Cảnh báo thiếu 200 kg.

TC10 – Chuyển kế hoạch thành MO hai lần
- Gửi lại yêu cầu cùng idempotency key.
- Chỉ tạo một lệnh sản xuất.

TC11 – Tính chi phí nhân công
- Nhân viên A: 160.000 VND.
- Nhân viên B: 140.000 VND.
- Tổng chi phí: 300.000 VND.

TC12 – Phân bổ chi phí chung
- Tổng điện: 5.000.000 VND.
- Hai mẻ có tỷ lệ 60% và 40%.
- Kết quả 3.000.000 và 2.000.000 VND.

TC13 – Tính giá thành
- Tổng chi phí 10.000.000 VND.
- Sản lượng đạt 500 gói.
- Giá thành 20.000 VND/gói.

TC14 – Tính lợi nhuận
- Bán 300 gói × 35.000 VND.
- Giá vốn 6.000.000 VND.
- Lợi nhuận gộp 4.500.000 VND.

TC15 – Thanh toán chi phí hai lần
- Gửi lại yêu cầu đã thanh toán.
- Không trừ quỹ thêm lần nữa.

TC16 – Quản lý phiên bản tài liệu
- Upload phiên bản 1.
- Phê duyệt.
- Upload phiên bản 2.
- Phiên bản 1 vẫn được bảo toàn.

TC17 – Phân quyền
- Nhân viên kho không được xem lương nhân sự.
- Công nhân không được duyệt bảng lương.
- Nhân viên không được tải tài liệu ngoài quyền.

TC18 – Kiểm tra rollback
- Tạo lỗi giữa transaction.
- Dữ liệu phải được hoàn tác đầy đủ.

TC19 – Kiểm thử đồng thời
- Hai quản lý phân công một nhân viên cùng giờ.
- Chỉ cho phép một thao tác hợp lệ thành công.

TC20 – Kiểm thử hồi quy
- Đăng nhập.
- Mua hàng.
- Nhập kho.
- QC.
- FEFO.
- Sản xuất.
- Xuất bán.
- Truy xuất nguồn gốc.
- Thu hồi.
- Công nợ.

Chạy lại kịch bản 8 bước trong ERP_Breakdown(2).xlsx
nếu tài liệu có sẵn.

Sử dụng database test riêng.
Không chạy kiểm thử phá hủy trên dữ liệu người dùng.

========================================================
PHẦN 13. DỮ LIỆU MẪU
========================================================

Tạo seed data riêng cho các chức năng mới.

Bao gồm:

- 1 doanh nghiệp.
- 1 nhà máy.
- 9 phòng ban hoặc bộ phận.
- 8 chức vụ.
- 30 nhân viên.
- 3 ca làm việc.
- Lịch phân công 7 ngày.
- 10 hợp đồng.
- Dữ liệu chấm công mẫu.
- 5 kế hoạch sản xuất.
- 3 dây chuyền.
- 5 kết quả MRP.
- 10 khoản chi phí.
- 3 quỹ tiền.
- 5 bảng tính giá thành.
- 10 tài liệu mẫu.
- 5 chứng nhận.
- Chứng nhận còn hạn.
- Chứng nhận sắp hết hạn.
- Chứng nhận đã hết hạn.

Dữ liệu phải liên kết nhất quán.
Sử dụng dữ liệu giả lập cho thông tin cá nhân.
Không sử dụng dữ liệu cá nhân của người thật.

Seed phải có thể chạy lại mà không tạo dữ liệu trùng.
Chỉ chạy seed trong development hoặc test.

========================================================
PHẦN 14. TÀI LIỆU CẦN CẬP NHẬT
========================================================

Tạo hoặc cập nhật:

- README.md
- PROGRESS.md
- docs/ERD.md
- docs/API.md
- docs/DATA_DICTIONARY.md
- docs/BUSINESS_RULES.md
- docs/UC_MATRIX.md
- docs/TEST_CASES.md
- docs/TRANSACTIONS.md
- docs/RBAC_MATRIX.md
- docs/ERP_EXTENSION.md
- docs/QA_REPORT.md
- Postman Collection
- Swagger/OpenAPI

Tạo bảng theo dõi mỗi UC với các cột:

Mã UC
Tên Use Case
Module
Tác nhân
Ưu tiên
Database
Backend
API
Frontend
Permission
Transaction
Test
Trạng thái
Ghi chú

Phân loại:

- EXISTING: Đã có.
- EXTENDED: Đã mở rộng.
- NEW: Tạo mới.
- PARTIAL: Chưa hoàn chỉnh.
- BLOCKED: Có trở ngại cụ thể.
- TESTED: Đã kiểm thử.
- FAILED: Kiểm thử thất bại.

Các UC đã có chức năng tương đương phải ghi rõ mã UC
được kế thừa hoặc hợp nhất.

========================================================
PHẦN 15. TRÌNH TỰ THỰC HIỆN
========================================================

Giai đoạn 1:
- Kiểm tra toàn bộ dự án.
- Phân tích chức năng đã có và còn thiếu.
- Lập ma trận đối chiếu UC.
- Thiết kế migration.
- Cập nhật ERD.

Giai đoạn 2:
- Quản trị tổ chức.
- Phòng ban.
- Chức vụ.
- Hồ sơ nhân viên.

Giai đoạn 3:
- Ca làm việc.
- Phân công nhân viên.
- Chấm công.
- Nghỉ phép.
- Liên kết lệnh sản xuất.

Giai đoạn 4:
- Tổng hợp nhu cầu.
- MPS.
- MRP.
- Cân đối năng lực.
- Lịch sản xuất.
- Chuyển kế hoạch thành chứng từ.

Giai đoạn 5:
- Đơn giá nhân công.
- Phân bổ nhân công.
- Quản lý chi phí.
- Phân bổ chi phí.
- Tính giá thành.
- Tính lợi nhuận.

Giai đoạn 6:
- Quản lý tài liệu.
- Upload.
- Chứng nhận.
- Hồ sơ chất lượng.
- Phiên bản.
- Cảnh báo hết hạn.
- Liên kết chứng từ.

Giai đoạn 7:
- Dashboard.
- Báo cáo.
- Phân quyền.
- Kiểm tra liên kết giữa các module.
- Kiểm thử toàn hệ thống.
- Sửa lỗi.
- Cập nhật tài liệu.

Sau mỗi giai đoạn:
- Kiểm tra migration.
- Kiểm tra API.
- Kiểm tra giao diện.
- Chạy test liên quan.
- Kiểm tra các chức năng cũ có bị ảnh hưởng hay không.
- Sửa lỗi.
- Cập nhật PROGRESS.md.

========================================================
PHẦN 16. YÊU CẦU THỰC HIỆN CUỐI CÙNG
========================================================

Hãy bắt đầu thực hiện ngay trong workspace hiện tại.

Trực tiếp tạo và chỉnh sửa các file cần thiết.

Không chỉ trả lời bằng kế hoạch.
Không chỉ viết tài liệu.
Không chỉ đưa ra đoạn code minh họa.
Không sử dụng mã giả.
Không bỏ trống các hàm xử lý.
Không tạo nút bấm không hoạt động.
Không tạo giao diện sử dụng dữ liệu giả cố định.

Ưu tiên triển khai từng chức năng hoàn chỉnh từ database
đến backend, API và frontend.

Nếu một chức năng đã có, hãy kiểm tra và mở rộng
thay vì tạo mới trùng lặp.

Nếu thiếu MySQL hoặc cấu hình môi trường, tiếp tục thực hiện
các phần độc lập và ghi rõ phần chưa thể kiểm thử.

Nếu thiếu dependency, sử dụng package manager hiện có
và cập nhật file dependency tương ứng.

Nếu gặp lỗi, hãy tự phân tích nguyên nhân và sửa lỗi
trong phạm vi dự án.

Nếu cần các thay đổi có nguy cơ mất dữ liệu, không thực hiện
thay đổi phá hủy. Hãy sử dụng migration an toàn hoặc báo cáo
rõ phần cần quyết định.

Nếu gặp giới hạn ngữ cảnh, lưu đầy đủ tiến độ, file đã sửa,
test đã chạy và công việc tiếp theo vào PROGRESS.md.

Không tuyên bố hoàn thành khi chưa kiểm chứng.

Sau khi hoàn thành, tổng hợp:

1. Chức năng đã bổ sung.
2. Chức năng đã mở rộng.
3. Các bảng database mới.
4. Các migration.
5. Các API mới.
6. Các màn hình mới.
7. Các quyền mới.
8. Kết quả kiểm thử.
9. Lỗi còn tồn tại.
10. Hướng dẫn chạy dự án bằng tiếng Việt.

BẮT ĐẦU BẰNG VIỆC ĐỌC SOURCE CODE HIỆN TẠI,
SAU ĐÓ TRIỂN KHAI LẦN LƯỢT CÁC GIAI ĐOẠN TRÊN.
```

## 4. Tiếp tục triển khai theo Master Prompt

```text
Tiếp tục phát triển dự án ERP hiện tại theo Master Prompt
bổ sung 5 nhóm nghiệp vụ đã cung cấp.

Hãy đọc lại:

- PROGRESS.md
- docs/ERP_EXTENSION.md
- docs/UC_MATRIX.md
- docs/ERD.md
- Database schema và migration.
- Source code hiện tại.

Kiểm tra tiến độ các nhóm:

1. Quản trị tổ chức, phòng ban, chức vụ.
2. Quản lý nhân sự và phân công ca.
3. Hoạch định sản xuất MPS/MRP.
4. Chi phí, nhân công, giá thành và lợi nhuận.
5. Tài liệu, chứng nhận và hồ sơ chất lượng.

Xác định chức năng chưa hoàn thành gần nhất và tiếp tục
triển khai trực tiếp trong workspace.

Không khởi tạo lại dự án.
Không xóa dữ liệu.
Không viết lại chức năng đang hoạt động tốt.
Không thay đổi giao diện tổng thể.
Không thay đổi công nghệ hiện tại.

Hoàn thiện đầy đủ database, backend, API, frontend,
phân quyền, validation, transaction và kiểm thử.

Kiểm tra các nút bấm đã hoạt động thực tế,
dữ liệu đã lưu được vào MySQL và dữ liệu giữa các module
đã liên kết chính xác.

Ưu tiên hoàn thành P0 rồi đến P1 và P2.

Sau mỗi giai đoạn hãy tự chạy thử, sửa lỗi,
cập nhật tiến độ và tiếp tục công việc còn lại.

Không dừng lại ở bước phân tích hoặc đề xuất giải pháp.
```

## 5. Khắc phục lỗi khởi động localhost

> cập nhật để local host khởi chạy được

Ảnh đính kèm hiển thị lỗi `ERR_CONNECTION_REFUSED` khi truy cập `http://localhost:3000/`.

## 6. Bấm vào logo và tên để về trang chủ

> cập nhật để khi bấm vào đây sẽ trở về trang chủ

Vị trí trong ảnh là cụm logo và tên **Phần mềm quản lý doanh nghiệp** ở đầu thanh bên. Bấm vào logo hoặc tên sẽ mở trang **Tổng quan**.

## 7. Ghim thanh trên cùng

> để dòng này thành cố định

Vị trí trong ảnh là thanh trên cùng gồm nút menu, tên màn hình, tìm chức năng, chuông thông báo và thông tin tài khoản. Thanh này cần hiện khi cuộn nội dung.

## 8. Chừa chỗ cho mũi tên trong ô chọn

> cập nhật để chữ không bị đè lên mũi tên

Ảnh cho thấy chữ trong ô chọn **Tất cả trạng thái** và **Mới nhất** bị đè lên mũi tên. Cần chừa khoảng cách cho mũi tên trong ô.

## 9. Bấm vùng nền mờ để đóng hộp thoại

> cập nhật để click bấm ra ngoài ô cũng có thể tắt thay vì phải bấm vào nút x mới tắt được

Ảnh minh họa hộp thoại chi tiết **Tài khoản**. Bấm vào vùng nền mờ bên ngoài để đóng. Bấm bên trong vẫn thao tác bình thường. Nút **X** và phím **Esc** tiếp tục đóng được.

## 10. Đặt nhãn tiếng Việt cho hai ô lọc ngày

> chỉnh sửa thành từ ngày, đến ngày

Đổi hai ô ngày trong ảnh thành **Từ ngày** và **Đến ngày** khi chưa chọn ngày. Giữ biểu tượng lịch để người dùng chọn khoảng thời gian.

## 11. Căn hàng và đồng bộ chữ trên thanh bộ lọc

> chỉnh lại cho các ô thảng hàng đồng thời đồng bộ font chữ với các ô khác

Căn hai ô ngày thẳng hàng với ô tìm kiếm, ô chọn trạng thái và ô sắp xếp. Đồng bộ font, cỡ chữ và độ đậm.

## 12. Bổ sung Xóa và Kích hoạt lại cho tài khoản

> cập nhật thêm nút xóa, đồng thời khi 1 mục bị chọn ngừng sử dụng sẽ hiển thị nút sử dụng lại ( hoặc tái hoạt dộng hoặc 1 từ khác tương đồng)

Trong chi tiết **Tài khoản**, thêm nút **Xóa** và hiển thị **Kích hoạt lại** sau khi tài khoản ngừng sử dụng.

## 13. Mở rộng thao tác cho các danh mục phù hợp

> áp dụng cập nhật trên cho tất cả các mục khác có thể sử dụng được nút xóa và kích hoạt lại, ví dụ như mục nhóm sản phẩm

Áp dụng hai thao tác cho các danh mục hỗ trợ vòng đời tương tự, gồm **Nhóm sản phẩm**.

## 14. Hiển thị Xóa trên từng dòng

> cả nút xóa nữa

Hiển thị nút **Xóa** cạnh **Chi tiết** trực tiếp trên mỗi dòng đủ quyền trong danh sách.

## 15. Thêm và sắp xếp các nút thao tác trên từng dòng

> thêm cả nút ngừng sử dụng và chỉnh sửa trên từng dòng, theo thứ tự chi tiết - chỉnh sửa - ngừng sử dụng - xóa, nhớ hiển thị nút kích hoạt lại nếu 1 mục bị chọn ngừng sử dụng

Thứ tự là **Chi tiết → Chỉnh sửa → Ngừng sử dụng → Xóa**. Với mục đã ngừng sử dụng, hiển thị **Kích hoạt lại** ở vị trí tương ứng, tùy quyền và trạng thái.

## 16. Yêu cầu ban đầu về dòng tên tác giả

> thêm 1 dòng chữ dưới nút đăng xuất: Phạm Đức Anh - 2026

Ảnh chỉ vị trí dưới nút **Đăng xuất** trong thanh bên. Vị trí cuối cùng theo yêu cầu điều chỉnh ở mục 17.

## 17. Đặt dòng tên tác giả ở cuối nội dung

> thêm 1 dòng chữ nhỏ đủ đọc được ở góc dưới bên phải **Phạm Đức Anh - 2026,** dòng chữ chỉ nằm ở dưới cùng, phải lướt xuống dưới cùng mới thấy được chứ không phải cố định

Hiển thị **Phạm Đức Anh - 2026** bằng cỡ chữ nhỏ, dễ đọc, căn phải ở cuối nội dung. Dòng chữ cuộn theo trang và chỉ xuất hiện khi lướt xuống dưới cùng.


## 18. Lưu mọi prompt ERP tiếp theo

> từ giờ mỗi lần prompt sẽ lưu lại vào prompt.md, kể cả prompt này

Ghi nguyên văn từng yêu cầu mới vào cuối `prompt.md` theo thứ tự, kể cả các yêu cầu bổ sung trong lúc đang làm việc.

## 19. Bổ sung dữ liệu mẫu và biểu đồ Tổng quan

> nhập thêm thông tin vào 1 số danh mục chưa có data, có thể nhập thêm vào các danh mục đã có data để hiển thị đa dạng thêm các thông tin và con số ở trang chủ, có thể cập nhật thêm trang chủ index có thêm vài dashboard, biểu đồ nữa


## 20. Biểu đồ cột dọc và lịch sử theo tháng

> biểu đồ cột về hết dạng dọc thay vì ngang như này, điền thêm data từ các tháng trước hoặc năm trước để biểu đồ không bị đơn 1 cột

Ảnh minh họa biểu đồ giá trị tồn theo kho đang dùng cột ngang và biểu đồ doanh thu chỉ có một cột. Chuyển toàn bộ biểu đồ cột sang dạng dọc, đồng thời bổ sung số liệu mẫu của các tháng trước.

## 21. Chuẩn bị triển khai Railway

> cập nhật để tôi dùng railway để public link web

## 22. Hoàn tất cấu hình Railway qua GitHub

```text
Chuẩn bị toàn bộ dự án ERP hiện tại để triển khai
lên Railway thông qua GitHub repository
phdanh0625/erpppp.

Yêu cầu:
1. Kiểm tra và sửa cấu hình production.
2. Hỗ trợ process.env.PORT và host 0.0.0.0.
3. Tách cấu hình MySQL local và Railway.
4. Loại bỏ URL localhost cố định trong frontend.
5. Kiểm tra Express phục vụ frontend và REST API.
6. Tạo script khởi chạy tương thích Linux/Railway.
7. Chuẩn bị migration và seed database an toàn.
8. Tạo file .env.example đầy đủ.
9. Tạo railway.json nếu cần thiết.
10. Kiểm tra .gitignore và bảo mật thông tin.
11. Tạo file DEPLOY.md hướng dẫn triển khai chi tiết,
    liệt kê chính xác các Variables cần nhập trên Railway.
12. Kiểm thử và đảm bảo localhost vẫn hoạt động.

Giữ nguyên giao diện, dữ liệu và các nghiệp vụ ERP
hiện có. Không reset database cục bộ.

Trực tiếp chỉnh sửa mã nguồn và kiểm thử.
```


## 23. Thực hiện triển khai ERP lên Internet

```text
Đọc toàn bộ file DEPLOY.md và thực hiện đầy đủ
các yêu cầu triển khai hệ thống ERP lên Internet.
```


## 24. Xác nhận xác thực Railway

> đã xong

Xác nhận đã hoàn tất bước đăng nhập Railway để tiếp tục triển khai theo mục 23.

## 25. Xác nhận triển khai ERP và lấy link web công khai

> deploy lên railway để public link web

## 26. Cập nhật trang đăng nhập và tài khoản quản trị

> cập nhật giao diện đăng nhập giống như thế này, thay phần logo của bộ tài chính thành của mình, không thêm phần "(bỏ mof.gov.vn)", bỏ dòng fax, điện thoại: 0123456789, email: phamducanhkqvyvp@gmail.com, địa chỉ: 120 yên lãng, đống đa, hà nội, tài khoản admin là: tên đăng nhập: admin.erp, mật khẩu: [đã ẩn]

Ảnh minh họa thẻ đăng nhập với logo, nút hiện mật khẩu và khối liên hệ. Dùng nhận diện ERP.

## 27. Bổ sung dữ liệu mẫu nhiều phân hệ

> nhập ngẫu nhiên dữ liệu vào các mục, càng nhiều càng tốt


## 28. Xác nhận đăng xuất

> thêm 1 màn xác nhận đăng xuất

## 29. Bổ sung dữ liệu vào tất cả danh mục

> nhập dữ liệu vào tất cả danh mục, nhất là những danh mục chưa có dữ liệu

## 30. Áp dụng skill Unslop khi làm UI

> sử dụng skill unslop khi làm UI

## 31. Chỉnh sửa giao diện Tổng quan

> sửa lại giao diện trang tổng quan
