# Quyền của bản mở rộng

|Vai trò|Phạm vi chính|Giới hạn|
|---|---|---|
|Quản trị viên|Quyền mở rộng, liên kết tài khoản và nhật ký|Không tự duyệt chứng từ đã trình|
|Giám đốc|Xem và duyệt các nhóm, quản trị tổ chức|Chỉ được thao tác khi có quyền trên đối tượng nguồn|
|Quản lý nhân sự|Nhân viên, hợp đồng, giá công, tính lương, duyệt nghỉ|Không có quyền chi quỹ mặc định|
|Nhân viên nhân sự|Hồ sơ và chấm công|Không xem lương theo mặc định|
|Tổ trưởng, quản lý sản xuất|Xếp ca, ghi nhận công việc và giờ công|Ẩn đơn giá và tiền công cá nhân|
|Công nhân|Hồ sơ, chấm công và nghỉ phép của bản thân|Phải liên kết tài khoản trước|
|Nhân viên kế hoạch|MPS, chạy MRP, chuyển MO và PO|Cần người khác duyệt|
|Kế toán, kế toán trưởng|Quỹ, chi phí, ngân sách, thanh toán|Có quyền lương riêng, duyệt theo vai trò|
|QA, QC, quản lý tài liệu|Hồ sơ theo phạm vi được cấp|Kiểm tra đối tượng liên kết khi đọc và tải|

Tên quyền theo dạng tài nguyên.hành_động. Ví dụ employees.personal, employees.salary, employees.all, payrolls.calculate, payrolls.approve, payrolls.pay, production-plans.run, production-plans.convert, mrp.convert, expenses.pay, costs.approve, documents.upload, documents.download, documents.archive. Quyền xem tệp và quyền tải tách biệt. Xem trước cần quyền tải. Xem chi tiết phân quyền tại scripts/extension-roles.js và migration 023. Quyền thực tế lấy từ role_permissions của MySQL. Tránh cấp employees.all, documents.all và audit-logs.all cho vai trò thông thường.