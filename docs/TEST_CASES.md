# Kiểm thử

|Bước|Tình huống|Kết quả mong đợi|Mã UC|
|---|---|---|---|
|1|Đặt 120 kg, nhận A 60 kg và B 40 kg|Đã nhận 100 kg, còn chờ 20 kg, khả dụng 0 kg|UC08|
|2|A đạt trước, B chờ kiểm|Chỉ dùng được 60 kg. Sau khi B đạt, dùng được 100 kg|UC12–UC13|
|3|A cần xuất trước B. MO yêu cầu 80 kg|Giữ A 60 kg và B 20 kg. Tồn vật lý 100 kg, khả dụng 20 kg|UC17|
|4|Tiêu hao đúng lượng giữ, đóng 150 gói × 0,5 kg|Còn B 20 kg. Lô C chờ kiểm 150 gói. Hao hụt 5 kg, tương đương 6,25% đầu vào|UC23, UC25|
|5|C đạt, giao khách X 90 gói và Y 30 gói|C còn 30 gói. Truy ngược C thấy A và B cùng các phiếu nhận|UC28–UC31|
|6|Phát hiện sự cố ở B|Khóa 20 kg B và 30 gói C. Cả 120 gói đã giao thuộc phạm vi vì mẻ có dùng B|UC32–UC33|
|7|X trả 70 gói|C có 30 gói bị khóa và 70 gói trả cách ly. Còn phải thu 20 từ X và 30 từ Y. Tổng 150 gói|UC30, UC33|
|8|Gửi lại yêu cầu ở bước 7 với cùng khóa|Không tăng tồn lần hai. Vẫn còn 50 gói chưa thu|UC30|
## Mở rộng UC57–100

Chạy npm.cmd test trên fresh_erp_test có dấu nhận diện. Trong backend/tests/flow.test.js một số TC dùng chung giao dịch nghiệp vụ và được nhóm vào một test.

|Ca|Dữ liệu và điều kiện đạt|
|---|---|
|TC01–02|Từ công ty tới nhân viên, truy vấn cây đúng cha, chặn vòng|
|TC03–06|Ca giao nhau, ca đêm 8 giờ trước nghỉ, phép đã duyệt và chứng nhận hết hạn|
|TC07–08|1.000 gói, tồn 200, nguyên liệu 300 kg cộng 100 kg không đủ hạn, thiếu 121,053 kg, 800 bao bì mua 27 bó 30|
|TC09–10|Thiếu 200 kg công suất, chỉ một MO khi gửi lại, chặn PO thứ hai|
|TC11–14|Công 300.000, phân bổ 3 và 2 triệu, giá thành 20.000, lãi 4,5 triệu|
|TC15–17|Không chi hai lần, tải đúng bản cũ và kiểm soát quyền|
|TC18–19|Lỗi ngày thứ hai hoàn tác ngày đầu, hai quản lý đồng thời chỉ một thành công|
|TC20|Hồi quy 8 bước và các ca nền, kiểm tra seed không trùng|

Bổ sung T20, T21, T23, T27, T33, T34, T36, UC62, UC67, UC69, UC90, UC94, UC98–100. scripts/ui-flow.js dùng Edge bấm nút, kiểm tra phản hồi và đọc MySQL trên máy chủ test cổng tạm. scripts/browser.js kiểm tra các màn hình demo, không tạo chứng từ.

UC93 đối soát tổng theo sản phẩm với từng mẻ, đối soát chi phí theo phòng và danh mục. UC98 xác nhận cùng một người mua hàng chỉ thấy thông báo chung, không đọc được tệp gắn nhân viên hoặc giới hạn phòng ban. UC99 duyệt bản mới hiệu lực trong tương lai vẫn dùng được bản đang áp dụng.
