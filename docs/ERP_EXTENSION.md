# Năm nhóm nghiệp vụ mở rộng

Bản phát triển 24/12/2026 giữ Express, MySQL 8, Bootstrap và JavaScript hiện tại. Các danh mục và chứng từ dùng cùng bộ điều khiển, biểu mẫu động và quyền từ /meta. Không có cơ sở dữ liệu nhân sự riêng.

## 1. Tổ chức
Trong Quản trị, tạo đơn vị DM01, thêm nhà máy trực thuộc, tạo phòng ban và chức vụ rồi mở Sơ đồ tổ chức. Mở một phòng để xem danh sách nhân viên khi được cấp đủ quyền. Từ hồ sơ nhân viên dùng Điều chuyển để lưu lịch sử phòng và chức vụ.

## 2. Nhân sự
Gắn một tài khoản đã có cho mỗi nhân viên bằng tài khoản có quyền sửa người dùng. Lập hợp đồng và đơn giá, trình người thứ hai duyệt. Khai báo ca DM33 theo phòng, giờ bắt đầu, giờ kết thúc và số phút nghỉ. Có thể phân nhiều người và lặp từ 1 đến 7 ngày. Ca 22 giờ đến 6 giờ hôm sau, nghỉ 30 phút, ghi nhận 7,5 giờ. Đơn nghỉ đã duyệt rút người khỏi các phân công chưa thực hiện.

Trong Điều kiện công đoạn, dùng đúng tên công đoạn làm tên quy tắc. Kỹ năng trong hồ sơ phân tách bằng dấu phẩy. Phân công sản xuất cần ca, nhân viên và lệnh sản xuất. Vào ca, ra ca rồi ghi thời gian thực tế của công đoạn. Xác nhận phân bổ nhân công sau khi kết thúc các công việc. Bảng lương có hai cách tính theo tháng và giờ. Phụ cấp, thưởng, khấu trừ và hệ số do doanh nghiệp khai báo. Không tự tính thuế hoặc bảo hiểm.

## 3. Sản xuất
Mở Nhu cầu nguyên liệu để tổng hợp theo sản phẩm hoặc kỳ giao hàng. Lọc theo kho, khách và đơn bán. Kỳ tuần bắt đầu thứ hai. Chọn BOM đã duyệt, kho, chuyền, ca và ngày trong MPS. Với đơn bán nguồn, lượng cần dựa trên đơn sau giao và giữ hàng. Với kế hoạch thủ công, nhập mục tiêu. Mở Cân đối năng lực để kiểm tra thiếu người, trùng chuyền và thời gian dừng máy.

Trình và duyệt MPS, chạy MRP rồi mở kết quả để xem lượng thiếu và bán thành phẩm theo BOM con. Lập đề xuất mua trước khi chuyển MPS sang lệnh. Sau khi duyệt đề xuất, chọn nhà cung cấp và đơn giá để tạo PO nháp. Kiểm tra từng dòng giá trước khi trình PO. Chuyển MPS tạo một MO nháp, tiếp tục xác nhận, giữ vật tư và tiêu hao theo quy trình cũ. Tính lại tạo kết quả so sánh. Lập phiên bản mới giữ bản cũ. Gantt có bộ lọc khoảng ngày.

## 4. Chi phí
Tạo quỹ, nhóm chi phí DM48 và ngân sách theo phòng. Phê duyệt chi phí, chọn quỹ để chi. Với chi phí chung, chọn các mẻ đã hoàn tất và tiêu thức phân bổ. Chốt nhân công, phân bổ chi phí trước khi tính giá thành. Thành phẩm phải đạt QC. Giao diện mặc định trình duyệt, người có quyền chốt có thể chọn chốt ngay. Lãi gộp dùng giá vốn đã ghi tại giao hàng và trừ hàng trả theo kỳ. Sổ quỹ bao gồm chuyển nội bộ, kết quả kinh doanh loại chuyển nội bộ.

## 5. Tài liệu
Tạo loại hồ sơ theo phạm vi, sau đó vào chi tiết chứng từ, mở Tài liệu, chọn Tải lên và liên kết. Chọn tệp PDF, PNG hoặc JPEG. Trình và duyệt bằng hai tài khoản. Mỗi phiên bản giữ tên tệp, metadata, người lập, thời điểm và lý do. Chứng nhận tham chiếu phiên bản đã duyệt. Xem cảnh báo tại chuông và Hiệu lực và cảnh báo. Máy chủ kiểm tra mỗi phút khi hoạt động.

## Vận hành
Trên máy đã có MySQL của dự án, dùng npm.cmd run db:local nếu cổng 33316 chưa hoạt động. Mở cửa sổ PowerShell khác, chạy npm.cmd run db:migrate rồi npm.cmd run dev. Truy cập http://localhost:3000. Chỉ dùng npm.cmd run db:seed:extension trên dữ liệu mẫu development hoặc test đã có dữ liệu nền. Không chạy lại db:seed trên database đang dùng.

Xem [ma trận](UC_MATRIX.md), [quyền](RBAC_MATRIX.md), [giao dịch](TRANSACTIONS.md) và [kết quả kiểm thử](QA_REPORT.md).
## Cấu hình bổ sung
Trong DM27 chọn quy đổi mua có cùng sản phẩm và đơn vị đích. Ví dụ 800 cái cần 27 bó 30 cái. MRP giữ lượng cần 800 và đề xuất PO 810 cái. Không chọn quy đổi nếu mua từng đơn vị. Báo cáo giờ công tách giờ có mặt khỏi giờ trực tiếp. Chọn nhóm theo nhân viên, phòng, ca, mẻ, công đoạn, ngày, tuần hoặc tháng. Khi nhóm theo mẻ hoặc công đoạn chỉ tổng hợp các dòng lao động trực tiếp.
