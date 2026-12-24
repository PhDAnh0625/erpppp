# Giao dịch

|Mã GD|Use case|Lệnh xác nhận|Dữ liệu ghi cùng nhau|Điều kiện chặn|
|---|---|---|---|---|
|T01|UC07|Duyệt PO|Trạng thái, người duyệt, thời điểm, nhật ký|PO không còn chờ duyệt|
|T02|UC08|Nhận hàng|Phiếu nhận và dòng lô, tăng tồn chờ kiểm, tạo yêu cầu QC, cập nhật lượng nhận lũy kế|Trùng lần nhận, quá lượng còn đặt, thiếu HSD bắt buộc|
|T03|UC12–UC13|Duyệt QC|Kết quả đã duyệt, trạng thái lô, chuyển vị trí đạt hoặc cách ly, cảnh báo lỗi|Lô đang thu hồi, thiếu phép đo hoặc đã duyệt|
|T04|UC09|Trả nhà cung cấp|Phiếu trả, giảm tồn cách ly, cập nhật lượng trả trên phiếu nhận|Trả quá tồn hoặc quá lượng đã nhận chưa trả|
|T05|UC16|Điều chuyển|Hai vế chuyển kho cùng lô, nhật ký|Sai vị trí, thiếu tồn tự do, vị trí đích không phù hợp|
|T06|UC17|Giữ hàng theo MO hoặc SO|Khóa dòng tồn, tạo phân bổ lô, cập nhật lượng giữ và lượng thiếu|Lô bị khóa hoặc số dư thay đổi khi kiểm lại|
|T07|UC22|Xác nhận MO|Lưu bản định mức áp dụng, tạo mẻ, dòng nhu cầu và liên kết đơn nguồn|BOM hết hiệu lực hoặc sai đơn vị|
|T08|UC23|Ghi tiêu hao|Giảm tồn và giữ chỗ tương ứng, ghi xuất dùng theo lô và mẻ|Lô mất điều kiện, lượng cấp vượt phân bổ|
|T09|UC25|Chốt mẻ|Ghi đầu ra, hao hụt, nhập chờ kiểm, tạo QC, giải phóng giữ dư, đóng MO|Sai cân bằng khối lượng ngoài dung sai chưa được duyệt|
|T10|UC27|Xác nhận SO|Chốt giá, ngày giao, tạo nhu cầu xuất|Đơn rỗng hoặc khách ngừng hoạt động|
|T11|UC28|Xuất giao|Kiểm lại HSD và trạng thái, giảm giữ, chuyển sang đang giao, cập nhật lượng xuất|Lô không khớp hoặc không đủ hạn khi giao|
|T12|UC29|Xác nhận giao|Chuyển phần thành công khỏi đang giao cho khách, ghi phần thất bại chờ hoàn|Tổng kết quả vượt lượng đang giao|
|T13|UC30|Nhận hàng hoàn|Ghi nguồn từ khách hoặc đang giao, tăng cách ly, tạo kiểm tra, cập nhật lượng hoàn và hồ sơ thu hồi nếu có|Vượt lượng có thể hoàn của dòng giao|
|T14|UC14, UC18, UC33|Phong tỏa|Ghi sự cố, khóa các lô liên quan, giải phóng phân bổ, đánh dấu đơn cần cấp lại và tạo danh sách liên hệ nếu thu hồi|Không đủ quyền hoặc sự cố đã xử lý cùng khóa yêu cầu|
|T15|UC19|Tiêu hủy|Chuyển lượng cách ly sang vị trí hủy ngoài tồn, ghi biên bản|Chưa duyệt hoặc thiếu tồn|
|T16|UC20|Điều chỉnh kiểm kê|Ghi chênh lệch có phê duyệt và phát sinh kho|Đã có biến động từ lúc chốt số đếm|
|T17|UC35–UC36|Xác nhận hóa đơn|Dòng hóa đơn, tham chiếu chứng từ nguồn, tăng phải thu hoặc phải trả|Vượt lượng chưa lập hoặc sai lệch chưa duyệt|
|T18|UC37|Ghi thanh toán|Phiếu thu hoặc chi, phân bổ, số dư và trạng thái|Thanh toán trùng hoặc vượt số dư trong phạm vi đồ án|
|T19|UC38|Hủy hoặc đảo|Ghi trạng thái hủy và nhả giữ, hoặc tạo phát sinh ngược tham chiếu bản gốc|Đã có giao dịch phụ thuộc chưa xử lý, ví dụ lô đã tiêu hao|
## Quy tắc mở rộng

- Khóa nhân viên khi phân công. Hai ca liền kề được phép. Ca đêm kết thúc vào hôm sau. Giờ công trừ số phút nghỉ. Giờ công trực tiếp nằm trong ca và chấm công đã hoàn tất. Chặn công đoạn khi thiếu kỹ năng hoặc chứng nhận bắt buộc.
- Chấm công chốt lương không cho điều chỉnh. Giá nhân công theo ngày hiệu lực, ưu tiên nhân viên, công đoạn rồi chức vụ. Phân bổ tiền công vào mẻ và chi tiền lương là hai sự kiện khác nhau.
- Kế hoạch không ghi giữ hàng. Tồn dùng cho MRP phải có available dương và hạn sau ngày sử dụng. Chỉ tính PO có thể đến đúng hạn. BOM đã chứa hao hụt để trống loss_percent. Bao bì không nhân thêm hao hụt thực phẩm. Làm tròn nhu cầu lên đơn vị đếm hoặc 0,001 cho khối lượng.
- Giá vốn theo lô. FEFO chọn hàng. Giá thành cộng vật tư thực dùng, bao bì, công, chi phí trực tiếp và chung, trừ thu hồi rồi chia sản lượng đạt. Phần lẻ phân bổ theo số tích lũy để giữ tổng tiền.
- Duyệt bằng người khác. Phiên bản mới giữ nguyên dữ liệu cũ. Chứng nhận phải nằm trong thời hạn phiên bản đính kèm. Hệ thống kiểm tra quyền của tất cả liên kết trước khi tải.
