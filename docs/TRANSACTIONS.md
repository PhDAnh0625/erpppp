# Giao dịch mở rộng

Mọi lệnh ghi qua controllers/resources.js giữ Idempotency-Key theo người dùng, kiểm tra nội dung gửi lại, khóa chứng từ, kiểm tra quyền và trạng thái, lưu kết quả và nhật ký trong cùng giao dịch InnoDB READ COMMITTED. Lỗi ném ra trước commit dẫn đến rollback. Các thao tác liên quan dùng chung kết nối. Nhật ký đặt trên đối tượng chính. Quét hạn chạy bằng giao dịch riêng của máy chủ.

|Mã|Nghiệp vụ|Dữ liệu chính|
|---|---|---|
|T20|Tạo hồ sơ nhân viên và liên kết tài khoản.|catalog, employee_accounts|
|T21|Điều chuyển phòng ban và lưu lịch sử.|catalog, audit_logs|
|T22|Phân công nhân viên vào ca.|staff_slots|
|T23|Phân công nhân viên vào lệnh sản xuất.|staff_slots, documents|
|T24|Ghi nhận và điều chỉnh chấm công.|staff_slots, extension_refs|
|T25|Phê duyệt nghỉ phép và xử lý lịch liên quan.|staff_slots, documents|
|T26|Xác nhận bảng lương.|documents, fund_entries|
|T27|Phân bổ chi phí nhân công.|batch_charges|
|T28|Phê duyệt kế hoạch sản xuất.|documents, catalog|
|T29|Chuyển kế hoạch thành lệnh sản xuất.|documents, extension_refs|
|T30|Chuyển nhu cầu MRP thành đề xuất mua.|documents, items, extension_refs|
|T31|Phê duyệt chi phí.|documents|
|T32|Thanh toán chi phí và cập nhật quỹ.|fund_entries|
|T33|Phân bổ chi phí sản xuất chung.|batch_charges, extension_refs|
|T34|Tính và chốt giá thành mẻ.|items, documents|
|T35|Ghi nhận giá vốn hàng bán.|deliveries trong documents|
|T36|Ghi nhận chuyển quỹ nội bộ.|fund_entries|
|T37|Phê duyệt phiên bản tài liệu.|file_versions|
|T38|Liên kết chứng nhận và cập nhật hiệu lực.|file_links, file_versions|
