# Phần mềm quản lý doanh nghiệp · 24/12/2026

Bản phát triển chạy trên Windows bằng Node.js 24 và MySQL 8.0.46. Đã kiểm thử luồng liên hoàn. Chưa nghiệm thu đủ 56 UC và chưa sẵn sàng dùng cho vận hành thực tế.

## Bản nâng cấp theo yêu cầu tiếp theo

- Đã thay nhận diện hiển thị bằng Phần mềm quản lý doanh nghiệp. Logo SVG dựng lại từ ảnh trong hội thoại vì không có tệp ảnh gốc để sao chép. Giữ tên kỹ thuật database, cookie, biến và tiêu đề API cũ để tương thích.
- Đã chạy migration 008–013, không seed lại. Thêm phạm vi theo kho trên chứng từ, dashboard, báo cáo, xuất Excel, hạn mức duyệt đơn mua theo từng kho. BOM con được chọn rõ phiên bản, kiểm tra vòng lặp, quy đổi và cộng nhu cầu, lưu cây tại thời điểm xác nhận.
- Đã thêm phân bổ một phiếu cho nhiều hóa đơn cùng đối tác và loại nợ, hoàn tiền từng phần, sổ dòng tiền, tuổi nợ, giá vốn theo ngày giao và hàng trả theo ngày nhận, báo cáo tồn và hạn dùng, liên kết chi tiết.
- Đã bật lịch sao lưu trong tiến trình Node.js lúc 02:00 giờ Việt Nam. Lần chạy bù đã tạo bản sao và kiểm tra phục hồi 16 bảng, 96 chứng từ và 25 lô. Không cài tác vụ hệ điều hành. Chưa kiểm tra máy tắt mở qua nhiều ngày.
- npm test lần cuối qua 35/35 mục, bao gồm các nhóm kiểm thử. Đã kiểm tra Edge với 18 danh sách, 6 biểu đồ, liên kết từ báo cáo sang phiếu và chiều rộng 390 px. Đã kiểm tra API cho các luồng mới. Không nhập và gửi mọi biểu mẫu trên trình duyệt. Chưa kiểm thử tải lớn. Xem README để biết cách cấu hình và các giới hạn.

## Kết quả theo giai đoạn trước bản nâng cấp

| Giai đoạn | Đã triển khai | Kiểm tra đã chạy |
|---|---|---|
| 1. Phân tích | Đọc 7 sheet của ERP_Breakdown.xlsx được cung cấp. Đối chiếu 32 P0, 24 P1, 168 thao tác, 48 danh mục, 19 giao dịch, 8 bước. 542 dòng nguồn trong Đối chiếu chỉ dùng tham khảo. ERD, ma trận và yêu cầu ở docs. | Đọc XML của từng sheet và trích requirements.json. Không có bản mang hậu tố (2) để so từng ô. |
| 2. Khởi tạo | Express, mysql2 pool, migration, seed, cấu hình riêng trên cổng 33316. | Migration nhiều lần, seed một lần trên fresh_erp. Health trả MySQL ok. Có 13 tài khoản, 20 SKU, 5 NCC, 10 khách, 7 kho, 5 BOM, 10 PO, 10 SO, 5 MO, 25 lô và 25 phiếu QC. Số dư khớp sổ kho. |
| 3. Nền tảng | JWT, xoay cookie, RBAC, phạm vi kho, khóa tài khoản, hồ sơ, nhật ký, layout, biểu đồ. | Đăng nhập, quyền, thu hồi phiên và kiểm tra Edge. |
| 4. Danh mục | Biểu mẫu dùng chung cho danh mục và cấu hình. Tài khoản, vai trò, BOM và thành phần dùng bảng riêng. | Tạo sửa ngừng đơn vị, lọc toàn bộ danh sách, sử dụng SKU và vị trí trong giao dịch. |
| 5. Mua, kho và QC | Duyệt PO, nhận nhiều lần, QC theo lô, trả NCC, giữ, thẻ kho, hết hạn, tiêu hủy, kiểm kê, điều chuyển. | Bước 1–3, T04–06, T14–16. Kiểm tra thiếu quyền, quá lượng, hết hạn, chưa đạt QC, xung đột giữ và rollback. |
| 6. Sản xuất | BOM phiên bản, nhu cầu, tiêu hao theo lô, cân bằng khối lượng, QC đầu ra. | Bước 3–4 đạt 80 kg vào, 75 kg ra, 5 kg hao hụt, tỷ lệ 6,25%. Kịch bản khác dùng 79 kg thực tế và 2 kg phụ phẩm. |
| 7. Bán và giao | Đơn bán, giữ, xuất theo lô, đang giao, nhận thiếu, bằng chứng, trả cách ly. | Bước 5, 7, 8 và kịch bản giao thiếu. |
| 8. Truy xuất | Cây lô hai chiều, khóa lô, nhả phân bổ, danh sách khách, nhận trả có chống trùng. | Bước 5–8. Khóa 20 kg B và 30 gói C, trả cách ly 70, còn 20 và 30 gói. Gửi lại không phát sinh phiếu mới. |
| 9. P1 | Báo giá, bảng giá, tách gộp, tem QR, vệ sinh, lịch, công đoạn, thiết bị, hành động khắc phục, khiếu nại, giá thành, hóa đơn, thanh toán, dự báo, sao lưu. | Các ca mở rộng trong backend/tests/flow.test.js và npm run db:backup. |
| 10. Kiểm thử | Node Test Runner, Supertest, Edge, Swagger, Postman, README. | npm test báo 29/29 gồm 4 mục cấp cao nhất và 25 mục con. Có ca liên quan T01–T19, xem docs/API.md. Chưa kiểm tra mọi tổ hợp điều kiện. |

## Kiểm tra bổ sung

- Edge headless 1440 × 960 và 390 × 844. Đăng nhập, dashboard 11 chỉ số có dữ liệu và 6 biểu đồ, mở 9 danh sách, chi tiết khi có dòng và biểu mẫu tạo khi có quyền, đăng xuất và Swagger. Mobile không tràn ngang. Trình duyệt chưa đăng nhập nhận 401 khi thử khôi phục phiên rồi chuyển tới form đăng nhập. Chưa nhập thử mọi form, kiểm thử tablet, quét bằng camera thật hoặc in giấy.
- Phục hồi thử bản sao mã hóa trong 14 bảng tạm thuộc fresh_erp_test. Đối chiếu 95 chứng từ, 25 lô và tổng phát sinh kho. Chưa diễn tập thay thế máy chủ bị mất.
- Kiểm thử thực hiện theo nhóm sau khi ghép backend và sau các lần chỉnh sửa. Không có biên bản chạy riêng ở từng mốc. Collection đã sinh, chưa chạy bằng Postman.

## Các phần cần tiếp tục trước nghiệm thu

1. UC01, UC11–14, UC18, UC38. Phạm vi kho đã áp dụng cho các lô, điều chuyển và phân bổ. Cần rà soát quyền xuyên suốt báo cáo, chứng từ liên kho và hạn mức phê duyệt. Một vai trò mỗi tài khoản. Chưa có duyệt phiên bản điểm kiểm soát nhiều cấp, sai lệch nhiệt theo lịch sử vị trí trong một khoảng thời gian, quy trình tái kiểm đầy đủ hoặc đảo mọi loại chứng từ đã ghi sổ. Hiện đảo phiếu nhận khi chưa QC và chưa phát sinh phụ thuộc.
2. UC03–05, UC16, UC21–26, UC39–48, UC56. Một phần danh mục cấu hình đang lưu thuộc tính linh hoạt. Chưa thi hành toàn bộ quy tắc DM01–DM48, bắt buộc thứ tự tất cả công đoạn theo định tuyến, đầy đủ quy đổi và sai số cân. Điều chuyển sinh lô con giữ quan hệ nguồn. Cần bổ sung theo dõi cùng mã lô ở nhiều vị trí, phiếu nhập xuất độc lập. Khối lượng thực nhận lưu bổ sung, giá trị kg chuẩn trên SKU vẫn dùng để tính hao hụt.
3. UC27–37, UC49–52, UC55. Mỗi phiếu giao dùng một lô, mỗi hóa đơn một phiếu nguồn. Cần đóng thu hồi theo ngoại lệ, tự mở sự cố từ khiếu nại nghiêm trọng và khóa kỳ kế toán. Phần đang giao theo dõi trên phiếu giao. Nhiệt độ mặc định minh họa 0–5 °C. Chưa đồng bộ mọi ngưỡng theo xe, sản phẩm, kho. Báo cáo chưa có đầy đủ lọc và mở chi tiết từ mọi chỉ số.
4. UC53–54. Nhật ký lưu trước sau theo tài nguyên chính, chưa lưu chi tiết riêng cho từng thay đổi gián tiếp. Có công cụ sao lưu thủ công và sổ ghi kết quả. Lịch trong máy chủ ghi kết quả tự động. Chưa kiểm thử khôi phục toàn hệ thống trên máy mới.
5. Cần thử lại với dữ liệu nghiệp vụ độc lập và người dùng của 13 vai trò. Kiểm tra đầy đủ tiếng Việt của các thuộc tính mở rộng và thông báo lỗi. Đánh giá hiệu năng, phân quyền và bảo mật trước khi triển khai ngoài localhost.

## Quyết định triển khai và bổ sung ngoài Excel

Dùng monolith cùng nguồn, cơ sở dữ liệu tách biệt cho demo và kiểm thử, danh mục tổng quát và bảng chứng từ dùng chung. Bổ sung profile, tìm chức năng, xuất Excel theo trang, health check, Swagger, Postman và công cụ khởi tạo MySQL riêng theo yêu cầu văn bản. Xem README để chạy lại. Không seed lại database đang có dữ liệu.

## Giai đoạn 1 · Mở rộng nguồn lực
Đã đọc nguồn, API, các migration 001–013, README, PROGRESS, ERD, BUSINESS_RULES và UC_MATRIX. Đọc XML của cả 4 sheet Danh_sach_UC_(3).xlsx và 7 sheet ERP_Breakdown.xlsx. Không có bản (4) và (2). HT03, SX03, SX13, DM05, CL02 và BC02 là tham chiếu. Giữ phạm vi nhân sự, ngân sách theo yêu cầu văn bản. Không tự tạo UC79–84. Kế thừa DM01/31/33/48, UC21/22/26/35–38/40/43–47/51/52. Dùng migration bổ sung và cơ chế giao dịch cũ.
## Giai đoạn 2–4 · Xác minh dữ liệu và giao diện
Đã áp dụng 014–023, bổ sung 8 bảng, quyền và chỉ mục. Đã sao lưu trước migration 023 và phục hồi thử 24 bảng, 188 chứng từ, 25 lô. MySQL demo giữ nguyên dữ liệu cũ. Ca kiểm thử Edge trong scripts/ui-flow.js chạy trên fresh_erp_test, có 17 thao tác ghi thành công với admin và director. Đã đối chiếu quan hệ đơn vị, nhân viên, ca đêm, chấm công, tính và duyệt lương, quỹ, MPS/MRP, tệp liên kết. Đã sửa nhánh kiểm tra quy tắc công đoạn. Tiếp theo kiểm chứng chi phí, mua hàng và tài liệu.

## Giai đoạn 5–6 · Kiểm soát sau phê duyệt
58/58 mục kiểm thử tại mốc này. Đã kiểm chứng UC90, UC94, T20, T21, T23, T27, T30, T33, T34 và T36. Kiểm tra xung đột chuyền giữa các kho đã phát hiện lịch thử trùng, ca TC07 hiện xác nhận từ chối lịch cũ và duyệt phiên bản mới. Đã bổ sung lọc ngày, tuần, tháng cho UC72, kiểm tra lại dữ liệu trước khi tạo MO hoặc đề xuất mua, chặn phê duyệt lương khi giờ công thay đổi. Đã tạo ERP_EXTENSION, RBAC_MATRIX, TRANSACTIONS và ma trận 94 UC. Bước kế tiếp kiểm tra phiên bản có ngày hiệu lực tương lai và chạy lại Edge.

## Giai đoạn 7 · Kết quả mới nhất ngày 24/12/2026

- Đã cập nhật migration đến 024, bổ sung quyền tài liệu cho kế toán. Mã triển khai nằm ở backend/src/extension, controllers/resources, services, validators, frontend/assets/js, scripts và backend/tests/flow.test.js. Giữ nguyên công nghệ và bố cục chính.
- Bổ sung quy đổi mua DM27, kiểm tra ngày hiệu lực hợp đồng và đơn giá, thống kê giờ theo tám tiêu chí, giá thành theo mẻ hoặc sản phẩm và cơ cấu chi phí. Đã thử lựa chọn giá thành từng mẻ trên demo, trả 5 dòng.
- Kết quả lần cuối là 63/63 mục trong npm.cmd test, 17 thao tác ghi qua Edge trên database test, kiểm tra mở 57 màn hình. Kiểm tra phục hồi tạm 24 bảng thành công. OpenAPI và Postman có 608 thao tác.
- docs/ERP_EXTENSION.md trước đây còn thiếu, đã tạo cùng docs/QA_REPORT.md. UC_MATRIX.md có 94 dòng và 14 cột. Xem QA_REPORT để biết phạm vi thực sự đã xác minh. Ưu tiên tiếp theo là UC72/74 về dự báo và kế hoạch nhiều kỳ, UC100 về liên kết gián tiếp, UC75/78 về công suất máy và tiến độ thực tế. Cần kiểm tra thêm toàn bộ tổ hợp vai trò và quy mô dữ liệu trước khi triển khai thực tế.
