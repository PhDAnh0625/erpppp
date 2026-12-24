# Kiểm chứng bản mở rộng ngày 24/12/2026

## Môi trường và phạm vi

Windows, Node.js 24, MySQL 8 trên máy cục bộ và Edge không giao diện. API dùng Express và Supertest. fresh_erp_test có bảng đánh dấu riêng. Bộ test làm mới dữ liệu thử trong database này. scripts/ui-flow.js mở một máy chủ cổng tạm chỉ dùng database thử. scripts/browser.js đọc bản demo trên cổng 3000.

|Kiểm tra|Kết quả|
|---|---|
|Migration 001–024|24 dấu migration trong MySQL, chạy lại thành công|
|npm.cmd test|63 đạt, 0 lỗi, gồm nhóm TC01–TC20 và hồi quy nền|
|npm.cmd run test:ui|17 thao tác ghi từ giao diện, hai tài khoản, đối chiếu MySQL, xem ảnh và lọc tháng|
|node scripts/browser.js|57 màn hình danh sách, mở chi tiết khi có dòng, mở biểu mẫu tạo khi có quyền, dashboard 36 chỉ số và 6 biểu đồ, đăng xuất, Swagger, chiều rộng di động 390 px|
|npm.cmd run db:backup|Bản sao mã hóa, phục hồi thử 24 bảng tạm, 188 chứng từ và 25 lô. Đối chiếu tồn với phát sinh kho|
|API|Health trả MySQL ok. Đã sinh 608 thao tác trong OpenAPI và Postman, chưa chạy toàn bộ bằng Postman|

## Kết quả nghiệp vụ

- TC03, TC05, TC06, TC18 và TC19 chặn trùng ca, ngày phép và thiếu chứng nhận. Khi ngày thứ hai bị trùng, không còn dữ liệu ngày đầu. Hai người đồng thời tạo ca nhận một phản hồi 201 và một phản hồi 409.
- Ca đêm 22 giờ đến 6 giờ trừ nghỉ 30 phút còn 7,5 giờ. Lương 35.000 đồng mỗi giờ tạo bút toán chi 262.500 đồng. Giờ trực tiếp của hai lao động tương ứng 160.000 và 140.000 đồng.
- Nhu cầu 1.000 gói, tồn 200, sản xuất 800. MRP bỏ 100 kg hết hạn trước khi dùng và đề xuất 121,053 kg sau khi trừ 300 kg hợp lệ. Cần 800 bao bì, làm tròn thành 27 bó 30 cái. Lịch thử trùng chuyền ở hai kho bị từ chối, phiên bản đã đổi ngày được duyệt.
- Kiểm tra đơn mua và lệnh sản xuất tạo một lần. Không trừ quỹ hai lần, hai vế chuyển quỹ có tổng bằng 0. Đã thử hoàn ứng, chặn kỳ ngân sách trùng, giá thành đã phân bổ, lãi gộp, trả hàng khác kỳ và đối soát báo cáo.
- Tệp sai chữ ký định dạng bị từ chối. Giữ tệp đã duyệt khi tải bản mới. Người mua không có quyền xem tệp giới hạn phòng hoặc hồ sơ nhân viên. Quét lặp không thêm bản ghi cùng mốc.

## Giới hạn còn lại

1. UC72, UC74. Phân kỳ dựa trên đơn bán thực, chưa có nguồn dự báo riêng. BOM con có đề xuất sản lượng, chưa tách thành lệnh con độc lập. Cần kiểm tra thêm tình huống nhiều kế hoạch khác kỳ cùng tranh nguồn cung có hạn dùng khác nhau.
2. UC75, UC78. Năng lực dựa trên ca, nhân sự và dây chuyền, chưa mô hình đầy đủ từng máy và sức chứa kho lạnh. Lịch thay đổi qua phiên bản kế hoạch. Phần trăm Gantt phản ánh bước xử lý của MO, chưa đo liên tục sản lượng thực tế.
3. UC100. Có quét hạn, cảnh báo tập trung và trên liên kết trực tiếp. Chưa phủ tự động mọi hồ sơ gián tiếp từ nhà cung cấp tới QC. Chỉ kiểm tra định dạng tệp, chưa có trình quét mã độc.
4. Mở màn hình không tương đương bấm mọi nút với mọi vai trò. Chưa đo tải lớn, kiểm thử toàn bộ phạm vi liên doanh nghiệp hoặc diễn tập phục hồi toàn máy. Mã 401 khi trình duyệt thử khôi phục phiên trước đăng nhập không làm gián đoạn luồng đăng nhập.
5. Không có ERP_Breakdown(2).xlsx và Danh_sach_UC_(4).xlsx. Đã tham khảo ERP_Breakdown.xlsx, Danh_sach_UC_(3).xlsx và yêu cầu văn bản. Không suy diễn UC79–84.