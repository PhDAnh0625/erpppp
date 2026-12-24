# Thao tác

|Mã bước|Module|Mã UC|Bước|Thao tác cần triển khai|
|---|---|---|---|---|
|UC01-1|M01|UC01|1|Tạo vai trò và chọn kho|
|UC01-2|M01|UC01|2|Gán quyền xem, lập, duyệt và hủy|
|UC01-3|M01|UC01|3|Kiểm tra quyền trên từng API|
|UC02-1|M01|UC02|1|Xác thực tài khoản đang hoạt động|
|UC02-2|M01|UC02|2|Tạo phiên theo quyền hiện tại|
|UC02-3|M01|UC02|3|Thu hồi phiên khi đăng xuất hoặc khóa tài khoản|
|UC03-1|M02|UC03|1|Chọn nhóm hàng và đơn vị gốc|
|UC03-2|M02|UC03|2|Khai báo SKU, quy cách và chế độ theo lô|
|UC03-3|M02|UC03|3|Kiểm tra trùng mã trước khi kích hoạt|
|UC04-1|M02|UC04|1|Tạo kho thuộc cơ sở|
|UC04-2|M02|UC04|2|Khai báo khu chờ kiểm, đạt và cách ly|
|UC04-3|M02|UC04|3|Kiểm tra điều kiện lưu trữ trước khi dùng vị trí|
|UC05-1|M02|UC05|1|Chọn loại đối tác|
|UC05-2|M02|UC05|2|Nhập liên hệ, địa điểm và chứng nhận|
|UC05-3|M02|UC05|3|Kiểm tra hồ sơ trùng trước khi lưu|
|UC06-1|M03|UC06|1|Chọn nhà cung cấp và ngày cần hàng|
|UC06-2|M03|UC06|2|Nhập mặt hàng, đơn vị, lượng và giá|
|UC06-3|M03|UC06|3|Kiểm tra tổng tiền và gửi duyệt đơn mua|
|UC07-1|M03|UC07|1|Mở đơn đang chờ duyệt|
|UC07-2|M03|UC07|2|Kiểm tra giá và thẩm quyền|
|UC07-3|M03|UC07|3|Duyệt hoặc trả về kèm lý do|
|UC08-1|M03|UC08|1|Lấy lượng chưa nhận từ đơn mua|
|UC08-2|M03|UC08|2|Nhập cân thực tế, lô, ngày sản xuất, hạn dùng và nhiệt độ|
|UC08-3|M03|UC08|3|Ghi nhận vào khu chờ kiểm và tạo phiếu QC|
|UC09-1|M03|UC09|1|Chọn lô cách ly và dòng nhận gốc|
|UC09-2|M03|UC09|2|Xác nhận lượng trả và lý do|
|UC09-3|M03|UC09|3|Ghi xuất trả, cập nhật số trả lũy kế|
|UC10-1|M03|UC10|1|Gửi yêu cầu báo giá cho các nhà cung cấp|
|UC10-2|M03|UC10|2|So sánh giá quy đổi và thời gian giao|
|UC10-3|M03|UC10|3|Chọn báo giá và tạo đơn mua|
|UC11-1|M06|UC11|1|Chọn sản phẩm và hoạt động kiểm tra|
|UC11-2|M06|UC11|2|Đặt chỉ tiêu, giới hạn, tần suất|
|UC11-3|M06|UC11|3|Duyệt phiên bản và ngày áp dụng|
|UC12-1|M06|UC12|1|Mở phiếu kiểm theo lô|
|UC12-2|M06|UC12|2|Nhập kết quả đo và bằng chứng|
|UC12-3|M06|UC12|3|Kiểm tra đủ chỉ tiêu trước khi gửi QA|
|UC13-1|M06|UC13|1|Đối chiếu kết quả với tiêu chuẩn tại thời điểm đo|
|UC13-2|M06|UC13|2|Chọn đạt, cách ly hoặc yêu cầu kiểm lại|
|UC13-3|M06|UC13|3|Cập nhật trạng thái và vị trí lô|
|UC14-1|M06|UC14|1|Ghi thời gian và vùng có nhiệt độ vượt ngưỡng|
|UC14-2|M06|UC14|2|Tra lịch sử lô có mặt trong khoảng sự cố|
|UC14-3|M06|UC14|3|Khóa lô liên quan và chuyển QA|
|UC15-1|M04|UC15|1|Lọc sản phẩm, kho, vị trí và lô|
|UC15-2|M04|UC15|2|Đối chiếu nhập, xuất và số dư|
|UC15-3|M04|UC15|3|Hiển thị lượng giữ, khả dụng và hạn còn lại|
|UC16-1|M04|UC16|1|Chọn lô, vị trí nguồn và đích|
|UC16-2|M04|UC16|2|Kiểm tra tồn tự do và điều kiện bảo quản|
|UC16-3|M04|UC16|3|Ghi giảm nguồn và tăng đích cùng số lượng|
|UC17-1|M04|UC17|1|Loại lô bị khóa, thiếu hạn hoặc chưa đạt|
|UC17-2|M04|UC17|2|Sắp theo ngày ưu tiên xuất rồi đến ngày nhập|
|UC17-3|M04|UC17|3|Khóa dòng tồn và giữ lần lượt đến đủ hoặc báo thiếu|
|UC18-1|M04|UC18|1|So hạn dùng với ngày hiện tại và ngưỡng cảnh báo|
|UC18-2|M04|UC18|2|Thông báo lô cận hạn theo kho|
|UC18-3|M04|UC18|3|Chặn lô hết hạn và giải phóng lượng giữ|
|UC19-1|M04|UC19|1|Chọn hàng cần hủy và lập biên bản|
|UC19-2|M04|UC19|2|Duyệt khối lượng và lý do|
|UC19-3|M04|UC19|3|Chuyển khỏi tồn và lưu người xác nhận|
|UC20-1|M04|UC20|1|Chốt số dư tại thời điểm đếm|
|UC20-2|M04|UC20|2|Ghi lượng thực đếm và giải thích lệch|
|UC20-3|M04|UC20|3|Duyệt phát sinh điều chỉnh khi số dư vẫn hợp lệ|
|UC21-1|M05|UC21|1|Chọn sản phẩm và lượng đầu ra chuẩn|
|UC21-2|M05|UC21|2|Khai báo thành phần, bao bì và hao hụt|
|UC21-3|M05|UC21|3|Phê duyệt phiên bản BOM theo ngày hiệu lực|
|UC22-1|M05|UC22|1|Nhập sản lượng mục tiêu và ngày cần|
|UC22-2|M05|UC22|2|Tính nguyên liệu theo phiên bản BOM|
|UC22-3|M05|UC22|3|Chốt mẻ và báo phần nguyên liệu còn thiếu|
|UC23-1|M05|UC23|1|Đối chiếu lô thực cấp với phân bổ|
|UC23-2|M05|UC23|2|Cân và ghi lượng sử dụng từng lô|
|UC23-3|M05|UC23|3|Giảm tồn, giảm giữ và lưu đầu vào mẻ|
|UC24-1|M05|UC24|1|Mở bước kế tiếp của mẻ|
|UC24-2|M05|UC24|2|Ghi thời gian, kết quả QC và sự cố|
|UC24-3|M05|UC24|3|Xác nhận hoàn thành trước khi chuyển bước|
|UC25-1|M05|UC25|1|Cân đầu ra và xác định hao hụt|
|UC25-2|M05|UC25|2|So cân bằng khối lượng với dung sai|
|UC25-3|M05|UC25|3|Tạo lô thành phẩm chờ QC và đóng mẻ|
|UC26-1|M05|UC26|1|Tổng hợp nhu cầu theo ngày giao|
|UC26-2|M05|UC26|2|Trừ hàng dùng được và nguồn về kịp hạn|
|UC26-3|M05|UC26|3|Đề xuất số cần mua hoặc sản xuất|
|UC27-1|M07|UC27|1|Chọn khách, điểm giao và yêu cầu hạn dùng|
|UC27-2|M07|UC27|2|Nhập sản phẩm, giá, lượng và ngày giao|
|UC27-3|M07|UC27|3|Xác nhận đơn và tạo yêu cầu xuất|
|UC28-1|M07|UC28|1|Lấy danh sách lô đã giữ|
|UC28-2|M07|UC28|2|Quét lô và kiểm tra lại hạn còn lại|
|UC28-3|M07|UC28|3|Chuyển lượng thực xuất sang đang giao|
|UC29-1|M07|UC29|1|Mở phiếu đang giao|
|UC29-2|M07|UC29|2|Nhập lượng giao thành công và phần thất bại|
|UC29-3|M07|UC29|3|Lưu bằng chứng và đánh dấu phần chờ hoàn|
|UC30-1|M07|UC30|1|Tra dòng giao và lượng có thể trả|
|UC30-2|M07|UC30|2|Nhận lại từng lô vào khu cách ly|
|UC30-3|M07|UC30|3|Tạo phiếu QC và cập nhật số thu hồi nếu có|
|UC31-1|M08|UC31|1|Nhập mã thành phẩm|
|UC31-2|M08|UC31|2|Tìm mẻ và từng lô thực dùng|
|UC31-3|M08|UC31|3|Hiển thị phiếu nhận, nguồn cung và kết quả QC|
|UC32-1|M08|UC32|1|Chọn lô nguyên liệu nghi vấn|
|UC32-2|M08|UC32|2|Duyệt các mẻ và lô đầu ra liên quan|
|UC32-3|M08|UC32|3|Loại dòng giao trùng và tổng hợp theo khách|
|UC33-1|M08|UC33|1|Xác nhận phạm vi và phong tỏa lô|
|UC33-2|M08|UC33|2|Theo dõi liên hệ, lượng nhận lại và lượng còn thiếu|
|UC33-3|M08|UC33|3|Đối soát trước khi đóng hoặc duyệt ngoại lệ|
|UC34-1|M08|UC34|1|Chọn kỳ và kho|
|UC34-2|M08|UC34|2|Tổng hợp hạn dùng, hao hụt, cách ly và thu hồi|
|UC34-3|M08|UC34|3|Mở chứng từ chi tiết từ từng chỉ tiêu|
|UC35-1|M09|UC35|1|Nhập hóa đơn nhà cung cấp|
|UC35-2|M09|UC35|2|So giá PO và lượng đạt sau trả với hóa đơn|
|UC35-3|M09|UC35|3|Chặn sai lệch hoặc ghi nhận phải trả|
|UC36-1|M09|UC36|1|Chọn các dòng đã giao thành công|
|UC36-2|M09|UC36|2|Trừ số đã lập hóa đơn và điều chỉnh trả hàng|
|UC36-3|M09|UC36|3|Xác nhận hóa đơn và ghi phải thu|
|UC37-1|M09|UC37|1|Chọn đối tác và hóa đơn còn dư|
|UC37-2|M09|UC37|2|Nhập số thu chi và phân bổ từng hóa đơn|
|UC37-3|M09|UC37|3|Kiểm tra số dư sau phân bổ và lưu phiếu|
|UC38-1|M01|UC38|1|Tra chứng từ và giao dịch phụ thuộc|
|UC38-2|M01|UC38|2|Kiểm tra quyền và nhập lý do|
|UC38-3|M01|UC38|3|Nhả giữ hoặc ghi chứng từ đảo có liên kết|
|UC39-1|M02|UC39|1|Chọn đơn vị nguồn và đơn vị cơ sở|
|UC39-2|M02|UC39|2|Đặt hệ số hoặc nhập cân thực tế theo sản phẩm|
|UC39-3|M02|UC39|3|Kiểm tra sai số làm tròn khi đổi đơn vị|
|UC40-1|M03|UC40|1|Tra cơ sở và vùng cung ứng|
|UC40-2|M03|UC40|2|Kiểm tra thời hạn của hồ sơ liên quan|
|UC40-3|M03|UC40|3|Gắn bằng chứng nguồn gốc với lô nhận|
|UC41-1|M04|UC41|1|Chọn các lô nguồn và lượng trích|
|UC41-2|M04|UC41|2|Kiểm tra tính tương thích và cân bằng lượng|
|UC41-3|M04|UC41|3|Sinh lô mới và lưu liên kết đến từng nguồn|
|UC42-1|M04|UC42|1|Chọn lô và mẫu tem hiệu lực|
|UC42-2|M04|UC42|2|Sinh mã truy xuất và in tem|
|UC42-3|M04|UC42|3|Quét kiểm tra mã, sản phẩm và hạn dùng|
|UC43-1|M04|UC43|1|Lấy tồn dùng được theo ngày|
|UC43-2|M04|UC43|2|So với ngưỡng và lượng đang về|
|UC43-3|M04|UC43|3|Đề xuất bổ sung đến mức mục tiêu|
|UC44-1|M05|UC44|1|Chọn dây chuyền và ca|
|UC44-2|M05|UC44|2|Kiểm tra thời gian dừng và tải công việc|
|UC44-3|M05|UC44|3|Gán mẻ vào khoảng còn công suất|
|UC45-1|M06|UC45|1|Chọn khu và thiết bị cần vệ sinh|
|UC45-2|M06|UC45|2|Ghi kết quả từng hạng mục|
|UC45-3|M06|UC45|3|Xác nhận mở ca hoặc yêu cầu làm lại|
|UC46-1|M06|UC46|1|Tra thiết bị theo mã|
|UC46-2|M06|UC46|2|Đối chiếu hạn hiệu chuẩn với ngày đo|
|UC46-3|M06|UC46|3|Cho phép ghi đo hoặc yêu cầu thay thiết bị|
|UC47-1|M06|UC47|1|Phân tích nguyên nhân của lỗi|
|UC47-2|M06|UC47|2|Giao việc và đặt hạn khắc phục|
|UC47-3|M06|UC47|3|Kiểm tra hiệu quả trước khi đóng|
|UC48-1|M06|UC48|1|Tra các thành phần trong BOM|
|UC48-2|M06|UC48|2|Tổng hợp chất gây dị ứng từ nguyên liệu|
|UC48-3|M06|UC48|3|Đối chiếu với nhãn và yêu cầu sửa nếu thiếu|
|UC49-1|M07|UC49|1|Chọn bảng giá theo nhóm khách|
|UC49-2|M07|UC49|2|Lập báo giá và ghi hạn chấp nhận|
|UC49-3|M07|UC49|3|Chuyển báo giá đã chấp thuận thành đơn bán|
|UC50-1|M07|UC50|1|Chọn xe và ghi nhiệt độ khi xuất|
|UC50-2|M07|UC50|2|Ghi điều kiện lúc bàn giao|
|UC50-3|M07|UC50|3|Chuyển sai lệch cho QA và lưu quyết định|
|UC51-1|M09|UC51|1|Tập hợp chi phí thực tế của mẻ|
|UC51-2|M09|UC51|2|Phân bổ chi phí chung theo tiêu thức|
|UC51-3|M09|UC51|3|Tính chi phí đơn vị trên sản lượng đạt|
|UC52-1|M08|UC52|1|Chọn kỳ và sản phẩm phân tích|
|UC52-2|M08|UC52|2|Đối chiếu doanh thu sau trả với giá vốn|
|UC52-3|M08|UC52|3|Hiển thị lãi gộp và chi tiết chứng từ|
|UC53-1|M01|UC53|1|Lọc theo thời gian, tài khoản và mã phiếu|
|UC53-2|M01|UC53|2|So sánh dữ liệu trước và sau|
|UC53-3|M01|UC53|3|Đối chiếu người thao tác và lý do|
|UC54-1|M01|UC54|1|Lập lịch và chọn phạm vi sao lưu|
|UC54-2|M01|UC54|2|Phục hồi thử vào môi trường riêng|
|UC54-3|M01|UC54|3|Đối chiếu chứng từ và ghi kết quả|
|UC55-1|M08|UC55|1|Ghi nội dung và chứng cứ của khách|
|UC55-2|M08|UC55|2|Đối chiếu lô với lịch sử giao|
|UC55-3|M08|UC55|3|Mở sự cố QA hoặc phản hồi và đóng|
|UC56-1|M05|UC56|1|Phân loại phần có thể thu hồi|
|UC56-2|M05|UC56|2|Cân và tạo lô phụ phẩm theo mẻ|
|UC56-3|M05|UC56|3|Cộng phụ phẩm vào đầu ra trước khi tính hao hụt|