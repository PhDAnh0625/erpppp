# Ma trận nghiệp vụ

UC01–56 giữ ưu tiên và tiêu chí từ ma trận cũ. UC57–78 và UC85–100 dùng ưu tiên triển khai nội bộ. Không có UC79–84 trong đặc tả. API tính từ /api/v1. Cột quyền ghi một quyền tiêu biểu. TESTED chỉ áp dụng cho tình huống đã chạy. Edge bao gồm mở màn hình, xem QA_REPORT để biết các thao tác đã ghi. PARTIAL còn giới hạn hoặc thiếu kiểm chứng.

|Mã UC|Tên Use Case|Module|Tác nhân|Ưu tiên|Database|Backend|API|Frontend|Permission|Transaction|Test|Trạng thái|Ghi chú|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|UC01|Cấp tài khoản và vai trò|M01|Quản trị|P0|users, roles, role_permissions, role_warehouses|users|users|Cấp tài khoản và vai trò|users.view|Nền|UC01 · Giới hạn quyền duyệt, xuất, hủy theo kho|EXTENDED|Nền UC01–56|
|UC02|Đăng nhập, đăng xuất|M01|Người dùng|P0|users, sessions|auth|auth|Đăng nhập, đăng xuất|Phiên|Nền|UC02 · Tài khoản khóa không tạo được phiên, API kiểm tra quyền|EXISTING|Nền UC01–56|
|UC03|Khai báo nguyên liệu, bao bì, thành phẩm|M02|Quản lý sản phẩm|P0|catalog|catalog|products|Khai báo nguyên liệu, bao bì, thành phẩm|products.view|Nền|UC03 · SKU duy nhất, đơn vị cơ sở, khối lượng tịnh, quy tắc HSD và bảo quản|EXISTING|Nền UC01–56|
|UC04|Thiết lập kho và vị trí|M02|Thủ kho|P0|catalog|catalog|locations|Thiết lập kho và vị trí|locations.view|Nền|UC04 · Phân khu chờ kiểm, đạt, cách ly, đang giao|EXISTING|Nền UC01–56|
|UC05|Quản lý đối tác|M02|Mua hàng, kinh doanh|P0|catalog|catalog|suppliers|Quản lý đối tác|suppliers.view|Nền|UC05 · Phân biệt nhà cung cấp và khách hàng, lưu hồ sơ nguồn gốc|EXISTING|Nền UC01–56|
|UC06|Lập đơn mua (PO)|M03|Nhân viên mua|P0|documents, items|doc|purchase-orders|Lập đơn mua (PO)|purchase-orders.view|Nền|UC06 · Có nhà cung cấp, hàng, lượng, giá, ngày dự kiến|EXISTING|Nền UC01–56|
|UC07|Duyệt hoặc từ chối PO|M03|Quản lý mua|P0|documents, items|doc|purchase-orders|Duyệt hoặc từ chối PO|purchase-orders.view|Nền|UC07 · Ghi lý do, chỉ PO duyệt mới nhận hàng|EXISTING|Nền UC01–56|
|UC08|Nhận một phần hoặc toàn bộ|M03|Thủ kho|P0|documents, items|doc|purchase-orders|Nhận một phần hoặc toàn bộ|purchase-orders.view|Nền|UC08 · Ghi cân thực tế, lô nhà cung cấp, ngày sản xuất, HSD, nhiệt độ, chứng từ và lượng còn thiếu|EXISTING|Nền UC01–56|
|UC09|Trả nhà cung cấp|M03|Thủ kho|P0|lots, documents, movements|lots|lots|Trả nhà cung cấp|inventory.view|Nền|UC09 · Trừ đúng lượng cách ly theo phiếu nhận gốc|EXISTING|Nền UC01–56|
|UC10|So sánh báo giá|M03|Nhân viên mua|P1|documents, items|doc|offers|So sánh báo giá|offers.view|Nền|UC10 · Chuyển báo giá được chọn thành PO một lần|EXISTING|Nền UC01–56|
|UC11|Đặt điểm kiểm soát|M06|Trưởng QA|P0|catalog|catalog|controls|Đặt điểm kiểm soát|controls.view|Nền|UC11 · Chọn sản phẩm, bước, chỉ tiêu, đơn vị đo, giới hạn, người duyệt|EXISTING|Nền UC01–56|
|UC12|Ghi phép đo và gửi duyệt|M06|Nhân viên QC|P0|documents, items|doc|quality-inspections|Ghi phép đo và gửi duyệt|quality-inspections.view|Nền|UC12 · Lưu tiêu chuẩn áp dụng, giá trị, bằng chứng, kết luận đề xuất|EXISTING|Nền UC01–56|
|UC13|Duyệt kết quả|M06|Trưởng QA|P0|documents, items|doc|quality-inspections|Duyệt kết quả|quality-inspections.view|Nền|UC13 · Đạt thì giải phóng, không đạt thì cách ly. Thiếu chỉ tiêu bắt buộc thì chặn duyệt|EXISTING|Nền UC01–56|
|UC14|Ghi nhận sai lệch nhiệt độ kho|M06|Thủ kho, QA|P1|documents, items|doc|incidents|Ghi nhận sai lệch nhiệt độ kho|incidents.view|Nền|UC14 · Ghi thời điểm, vị trí, các lô liên quan và tạm khóa chờ đánh giá|EXISTING|Nền UC01–56|
|UC15|Tra cứu thẻ kho và hạn dùng|M04|Thủ kho|P0|lots, inventory, movements, allocations|read|inventory|Tra cứu thẻ kho và hạn dùng|inventory.view|Nền|UC15 · Hiện tồn thực tế, giữ chỗ, khả dụng theo lô và vị trí|EXISTING|Nền UC01–56|
|UC16|Chuyển vị trí|M04|Thủ kho|P0|lots, documents, movements|lots|lots|Chuyển vị trí|inventory.view|Nền|UC16 · Giảm nguồn, tăng đích, bảo toàn tổng, kiểm tra điều kiện bảo quản|EXISTING|Nền UC01–56|
|UC17|Chọn và giữ lô FEFO|M04|Thủ kho, hệ thống|P0|documents, lots, allocations, movements|doc|sales-orders|Chọn và giữ lô FEFO|sales-orders.view|Nền|UC17 · Chỉ chọn lô đủ điều kiện, hỗ trợ cấp từ nhiều lô và báo thiếu|EXISTING|Nền UC01–56|
|UC18|Cảnh báo và chặn lô hết hạn|M04|Hệ thống, quản lý kho|P0|lots, inventory, movements, allocations|read|inventory|Cảnh báo và chặn lô hết hạn|inventory.view|Nền|UC18 · Cận hạn thì cảnh báo, hết hạn thì khóa cấp phát kể cả khi tác vụ định kỳ chưa chạy|EXISTING|Nền UC01–56|
|UC19|Duyệt và ghi nhận tiêu hủy|M04|Quản lý kho, thủ kho|P0|documents, lots, allocations, movements|doc|disposals|Duyệt và ghi nhận tiêu hủy|disposals.view|Nền|UC19 · Lưu lý do, khối lượng, người duyệt, biên bản và giảm tồn đúng một lần|EXISTING|Nền UC01–56|
|UC20|Kiểm kê và xử lý chênh lệch|M04|Thủ kho, quản lý|P1|documents, lots, allocations, movements|doc|counts|Kiểm kê và xử lý chênh lệch|counts.view|Nền|UC20 · Lưu số đếm, chênh lệch, lý do, phiếu điều chỉnh được duyệt|EXISTING|Nền UC01–56|
|UC21|Lập định mức (BOM)|M05|Kỹ thuật|P0|documents, items|doc|boms|Lập định mức (BOM)|boms.view|Nền|UC21 · Lượng chuẩn đầu ra, nguyên liệu, bao bì, hao hụt dự kiến, phiên bản hiệu lực|EXTENDED|Nền UC01–56|
|UC22|Lập và xác nhận lệnh (MO)|M05|Điều độ|P0|documents, items|doc|manufacturing-orders|Lập và xác nhận lệnh (MO)|manufacturing-orders.view|Nền|UC22 · Chốt phiên bản BOM, tính nhu cầu, báo lượng thiếu, liên kết đơn bán nếu có|EXTENDED|Nền UC01–56|
|UC23|Cấp nguyên liệu và ghi tiêu hao|M05|Tổ trưởng|P0|documents, items|doc|manufacturing-orders|Cấp nguyên liệu và ghi tiêu hao|manufacturing-orders.view|Nền|UC23 · Lưu từng lô thực dùng, lượng cân, mẻ, người thao tác. Không ghi trùng lần cấp|EXISTING|Nền UC01–56|
|UC24|Ghi công đoạn|M05|Công nhân|P1|documents, items|doc|operations|Ghi công đoạn|operations.view|Nền|UC24 · Ghi bắt đầu, hoàn tất, kết quả kiểm và sự cố trước khi chuyển bước|EXISTING|Nền UC01–56|
|UC25|Hoàn tất mẻ|M05|Tổ trưởng|P0|documents, items|doc|manufacturing-orders|Hoàn tất mẻ|manufacturing-orders.view|Nền|UC25 · Nhập lô đầu ra chờ QC, lưu hao hụt và liên kết đầu vào với đầu ra|EXISTING|Nền UC01–56|
|UC26|Tính nhu cầu bổ sung|M05|Điều độ|P1|inventory, documents, items|analysis|planning|Tính nhu cầu bổ sung|planning.view|Đọc|UC26 · Tổng hợp thiếu hụt từ đơn bán sau khi trừ tồn khả dụng và nguồn cung đã xác nhận đúng hạn|EXTENDED|Nền UC01–56|
|UC27|Lập và xác nhận đơn bán (SO)|M07|Kinh doanh|P0|documents, items|doc|sales-orders|Lập và xác nhận đơn bán (SO)|sales-orders.view|Nền|UC27 · Lưu ngày giao, số lượng, giá và hạn còn lại tối thiểu khách yêu cầu|EXISTING|Nền UC01–56|
|UC28|Soạn và xuất một phần hoặc toàn bộ|M07|Thủ kho|P0|documents, items|doc|sales-orders|Soạn và xuất một phần hoặc toàn bộ|sales-orders.view|Nền|UC28 · Đối chiếu lô giữ, ghi lô thực xuất, chuyển sang đang giao, giữ phần còn thiếu trên đơn|EXISTING|Nền UC01–56|
|UC29|Xác nhận kết quả giao|M07|Giao nhận|P0|documents, items, movements|doc|deliveries|Xác nhận kết quả giao|deliveries.view|Nền|UC29 · Ghi số giao thành công, số giao thất bại chờ hoàn và bằng chứng|EXISTING|Nền UC01–56|
|UC30|Nhận hoàn hoặc trả hàng|M07|Thủ kho, QC|P0|documents, items, movements|doc|deliveries|Nhận hoàn hoặc trả hàng|deliveries.view|Nền|UC30 · Đối chiếu lần giao, đưa vào khu cách ly để đánh giá|EXISTING|Nền UC01–56|
|UC31|Truy ngược thành phẩm|M08|QA|P0|genealogy, documents, lots, items|read|traceability|Truy ngược thành phẩm|traceability.view|Nền|UC31 · Từ lô tìm mẻ, các lô đầu vào, phiếu nhận, nhà cung cấp và QC|EXISTING|Nền UC01–56|
|UC32|Truy xuôi nguyên liệu|M08|QA|P0|genealogy, documents, lots, items|read|traceability|Truy xuôi nguyên liệu|traceability.view|Nền|UC32 · Liệt kê mọi mẻ, lô đầu ra, số tồn, phiếu giao và khách bị ảnh hưởng|EXISTING|Nền UC01–56|
|UC33|Mở và theo dõi thu hồi|M08|Trưởng QA|P0|documents, lots, allocations, genealogy|doc|recalls|Mở và theo dõi thu hồi|recalls.view|Nền|UC33 · Khóa lô liên quan, hủy giữ chỗ, theo dõi lượng đã giao, đã thu, chưa thu theo khách|EXISTING|Nền UC01–56|
|UC34|Xem báo cáo vận hành|M08|Quản lý|P0|genealogy, lots, documents|read|reports|Xem báo cáo vận hành|reports.view|Nền|UC34 · Tồn cận hạn, tỷ lệ hao hụt theo mẻ, lượng bị cách ly và thu hồi còn mở|EXISTING|Nền UC01–56|
|UC35|Đối chiếu hóa đơn mua|M09|Kế toán|P1|documents, items|doc|invoices|Đối chiếu hóa đơn mua|invoices.view|Nền|UC35 · So PO, lượng chấp nhận sau trả và hóa đơn. Gắn cờ sai lệch, chặn chi chờ xử lý|EXISTING|Nền UC01–56|
|UC36|Lập hóa đơn bán|M09|Kế toán|P1|documents, items|doc|invoices|Lập hóa đơn bán|invoices.view|Nền|UC36 · Chỉ tính phần đã giao thành công chưa lập hóa đơn, điều chỉnh hàng trả|EXISTING|Nền UC01–56|
|UC37|Ghi nhận thu chi|M09|Kế toán|P1|documents|doc|payments|Ghi nhận thu chi|payments.view|Nền|UC37 · Phân bổ thanh toán từng phần, tính số dư theo đối tác và hạn nợ|EXTENDED|Nền UC01–56|
|UC38|Hủy hoặc đảo chứng từ|M01|Quản lý, người lập|P0|documents, movements, lots|doc|purchase-receipts|Hủy hoặc đảo chứng từ|purchase-receipts.view|Nền|UC38 · Trả giữ chỗ khi hủy nháp đã giữ. Lập chứng từ đảo có lý do nếu đã ghi nhận và đủ điều kiện|EXISTING|Nền UC01–56|
|UC39|Thiết lập quy đổi và cân thực tế|M02|Quản lý sản phẩm|P0|catalog|catalog|conversions|Thiết lập quy đổi và cân thực tế|conversions.view|Nền|UC39 · Ghi cả số gói và khối lượng cân. Chặn hệ số âm hoặc chuyển sai đại lượng|EXISTING|Nền UC01–56|
|UC40|Xác minh nguồn nguyên liệu|M03|Mua hàng|P1|catalog|catalog|suppliers|Xác minh nguồn nguyên liệu|suppliers.view|Nền|UC40 · Tra vùng cung ứng và chứng nhận. Cảnh báo hồ sơ thiếu hoặc hết hiệu lực|EXISTING|Nền UC01–56|
|UC41|Tách và gộp lô|M04|Thủ kho|P1|lots, inventory, movements, allocations|read|inventory|Tách và gộp lô|inventory.view|Nền|UC41 · Bảo toàn lượng, lưu từng lô cha và con. Chặn gộp khác SKU hoặc tình trạng QC|EXISTING|Nền UC01–56|
|UC42|In và quét tem truy xuất|M04|Thủ kho|P1|lots, inventory, movements, allocations|read|inventory|In và quét tem truy xuất|inventory.view|Nền|UC42 · Mã quét mở đúng lô, hiển thị ngày sản xuất, HSD và vị trí theo quyền|EXISTING|Nền UC01–56|
|UC43|Đề xuất bổ sung tồn|M04|Quản lý kho|P1|catalog, inventory|analysis|replenishment|Đề xuất bổ sung tồn|replenishment.view|Đọc|UC43 · So lượng dự kiến dùng được với mức tối thiểu, báo thiếu theo kho và ngày cần|EXTENDED|Nền UC01–56|
|UC44|Xếp lịch ca và dây chuyền|M05|Điều độ|P1|documents, items|doc|schedules|Xếp lịch ca và dây chuyền|schedules.view|Nền|UC44 · Cảnh báo xung đột công suất, ca và thời gian dừng máy|EXTENDED|Nền UC01–56|
|UC45|Kiểm tra vệ sinh trước ca|M06|Tổ trưởng|P1|documents, items|doc|sanitation|Kiểm tra vệ sinh trước ca|sanitation.view|Nền|UC45 · Lưu kết quả theo khu vực và thiết bị. Chặn mở ca khi hạng mục bắt buộc chưa đạt|EXISTING|Nền UC01–56|
|UC46|Kiểm tra hiệu chuẩn thiết bị|M06|Nhân viên QC|P1|catalog|catalog|equipment|Kiểm tra hiệu chuẩn thiết bị|equipment.view|Nền|UC46 · Gắn thiết bị với phép đo, chặn sử dụng thiết bị quá hạn theo cấu hình|EXISTING|Nền UC01–56|
|UC47|Theo dõi hành động khắc phục|M06|Trưởng QA|P1|documents, items|doc|corrections|Theo dõi hành động khắc phục|corrections.view|Nền|UC47 · Lưu nguyên nhân, người xử lý, hạn và bằng chứng kiểm tra lại trước khi đóng|EXISTING|Nền UC01–56|
|UC48|Rà soát chất gây dị ứng|M06|Trưởng QA|P1|documents, items|doc|boms|Rà soát chất gây dị ứng|boms.view|Nền|UC48 · So thành phần BOM với khai báo trên mẫu nhãn. Báo chênh lệch trước khi duyệt|EXISTING|Nền UC01–56|
|UC49|Lập báo giá theo khách hàng|M07|Kinh doanh|P1|documents, items|doc|quotations|Lập báo giá theo khách hàng|quotations.view|Nền|UC49 · Chọn bảng giá hiệu lực, chuyển báo giá được chấp nhận thành SO một lần|EXISTING|Nền UC01–56|
|UC50|Theo dõi điều kiện vận chuyển|M07|Giao nhận|P1|documents, items, movements|doc|deliveries|Theo dõi điều kiện vận chuyển|deliveries.view|Nền|UC50 · Ghi xe, thời điểm và nhiệt độ giao. Sai lệch chuyển QA đánh giá trước khi bàn giao|EXISTING|Nền UC01–56|
|UC51|Tính giá thành mẻ|M09|Kế toán|P1|documents, items|doc|costs|Tính giá thành mẻ|costs.view|Nền|UC51 · Tổng hợp nguyên liệu thực dùng, công và chi phí phân bổ. Cảnh báo khi sản lượng đạt bằng 0|EXTENDED|Nền UC01–56|
|UC52|Phân tích hiệu quả kinh doanh|M08|Quản lý|P1|documents, items, lots|analysis|profit|Phân tích hiệu quả kinh doanh|profit.view|Đọc|UC52 · So doanh thu sau trả hàng với giá vốn của lượng bán cùng kỳ và cùng sản phẩm|EXTENDED|Nền UC01–56|
|UC53|Kiểm tra lịch sử thao tác|M01|Quản trị|P0|audit_logs, users|read|audit-logs|Kiểm tra lịch sử thao tác|audit-logs.view|Nền|UC53 · Lọc theo tài khoản, thời điểm và chứng từ. Xem giá trị trước và sau khi thay đổi|EXTENDED|Nền UC01–56|
|UC54|Sao lưu và kiểm tra phục hồi|M01|Quản trị|P1|documents|doc|backups|Sao lưu và kiểm tra phục hồi|backups.view|Nền|UC54 · Ghi lịch sao lưu, kết quả phục hồi thử và lỗi cần xử lý|EXTENDED|Nền UC01–56|
|UC55|Xử lý khiếu nại theo lô|M08|Trưởng QA|P1|documents, items|doc|complaints|Xử lý khiếu nại theo lô|complaints.view|Nền|UC55 · Đối chiếu khách, dòng giao và mã lô. Chuyển sang hồ sơ sự cố nếu có rủi ro|EXISTING|Nền UC01–56|
|UC56|Ghi nhận phụ phẩm|M05|Tổ trưởng|P1|documents, items|doc|manufacturing-orders|Ghi nhận phụ phẩm|manufacturing-orders.view|Nền|UC56 · Tạo lô phụ phẩm gắn mẻ và đưa khối lượng vào cân bằng đầu ra|EXISTING|Nền UC01–56|
|UC57|Quản lý đơn vị tổ chức|M01|Quản trị|P0|catalog|people|DM01|Đơn vị tổ chức|DM01.view|Ghi chung|TC01/02|EXTENDED|DM01|
|UC58|Quản lý phòng ban và bộ phận|M01|Quản trị|P0|catalog|people|departments|Phòng ban|departments.view|Ghi chung|TC01|TESTED|Theo đặc tả|
|UC59|Quản lý chức vụ|M01|Quản trị|P0|catalog|people|positions|Chức vụ|positions.view|Ghi chung|TC01|TESTED|Theo đặc tả|
|UC60|Quản lý cơ cấu tổ chức|M01|Quản trị|P1|catalog, documents|people|org-tree|Sơ đồ tổ chức|org-tree.view|Đọc|TC01|TESTED|Cây theo cấp đơn vị và phòng|
|UC61|Quản lý hồ sơ nhân viên|M10|Nhân sự, tổ trưởng|P0|catalog, employee_accounts|people|employees|Hồ sơ nhân viên|employees.personal|T20/21|TC01|TESTED|UC01, tài khoản duy nhất|
|UC62|Quản lý hợp đồng lao động|M10|Nhân sự, tổ trưởng|P0|documents|people|contracts|Hợp đồng lao động|contracts.view|Ghi chung|UC62|TESTED|Kích hoạt, gia hạn, chấm dứt và chống trùng|
|UC63|Phân công nhân viên vào ca làm việc|M10|Nhân sự, tổ trưởng|P0|documents, staff_slots|people|shift-assignments|Lịch phân công|shift-assignments.view|T22|TC03/04/19|EXTENDED|DM33|
|UC64|Phân công nhân viên vào lệnh sản xuất|M10|Nhân sự, tổ trưởng|P0|documents, staff_slots|people|production-assignments|Phân công sản xuất|production-assignments.create|T23|TC06|EXTENDED|UC22/24, step-rules|
|UC65|Kiểm tra trùng lịch và thiếu nhân sự|M10|Nhân sự, tổ trưởng|P0|documents, staff_slots|people|shift-assignments|Lịch phân công|shift-assignments.view|T22|TC03/05/06|TESTED|TC18/19|
|UC66|Chấm công|M10|Nhân sự, tổ trưởng|P0|documents, staff_slots|people|attendance|Chấm công|attendance.view|T24|Edge|TESTED|Theo đặc tả|
|UC67|Tổng hợp giờ công|M10|Nhân sự, tổ trưởng|P1|catalog, documents|people|hours|Báo cáo giờ công|hours.view|Đọc|UC67|TESTED|Tám tiêu chí tổng hợp|
|UC68|Quản lý nghỉ phép|M10|Nhân sự, tổ trưởng|P0|documents, staff_slots|people|leave-requests|Nghỉ phép|leave-requests.approve|T25|TC05|TESTED|Theo đặc tả|
|UC69|Quản lý đơn giá nhân công|M10|Nhân sự, tổ trưởng|P0|documents|people|labor-rates|Đơn giá nhân công|labor-rates.view|Ghi chung|TC11/UC69|TESTED|Theo nhân viên, chức vụ hoặc công đoạn|
|UC70|Tính và duyệt bảng lương|M10|Nhân sự, tổ trưởng|P0|documents|people|payrolls|Bảng lương|payrolls.calculate|T26|Edge|TESTED|Không tính thuế tự động|
|UC71|Phân bổ chi phí nhân công theo mẻ|M10|Nhân sự, tổ trưởng|P0|documents, batch_charges|people|labor-costs|Phân bổ nhân công|labor-costs.confirm|T27|TC11|EXTENDED|UC51|
|UC72|Tổng hợp nhu cầu sản xuất|M05|Điều độ|P0|catalog, documents, inventory, items|analysis và demand|planning|Nhu cầu nguyên liệu|planning.view|Đọc|TC07|PARTIAL|UC26/43, theo ngày, tuần, tháng|
|UC73|Lập kế hoạch sản xuất tổng thể MPS|M05|Điều độ|P0|documents, inventory, items|plans|production-plans|Kế hoạch sản xuất MPS|production-plans.approve|T28|TC07|TESTED|UC21/22/44|
|UC74|Hoạch định nhu cầu nguyên liệu MRP|M05|Điều độ|P0|documents, inventory, items|plans|mrp|Hoạch định nguyên liệu MRP|mrp.view|T30|TC07/08|PARTIAL|UC21/26/43, quy cách mua theo DM27, chưa lập MO riêng cho bán thành phẩm|
|UC75|Cân đối năng lực sản xuất|M05|Điều độ|P1|catalog, documents, inventory, items|plans|capacities|Cân đối năng lực|capacities.view|Đọc|TC09|PARTIAL|UC44, chưa tối ưu đa máy|
|UC76|Chuyển kế hoạch thành chứng từ|M05|Điều độ|P0|documents, inventory, items|plans|production-plans|Kế hoạch sản xuất MPS|production-plans.convert|T29/30|TC10|EXTENDED|UC06/22, PO nháp|
|UC77|Điều chỉnh kế hoạch sản xuất|M05|Điều độ|P1|documents, inventory, items|plans|production-plans|Kế hoạch sản xuất MPS|production-plans.update|T28|TC07|TESTED|Đổi ngày sau khi bị từ chối vì trùng chuyền|
|UC78|Lịch sản xuất dạng Gantt|M05|Điều độ|P1|catalog, documents, inventory, items|plans|gantt|Lịch sản xuất Gantt|gantt.view|Đọc|Edge|PARTIAL|UC44, không kéo thả|
|UC85|Quản lý quỹ tiền mặt và ngân hàng|M09|Kế toán|P0|catalog, fund_entries|money|cash-accounts|Quỹ tiền|cash-accounts.view|Ghi chung|TC15|TESTED|UC37|
|UC86|Quản lý danh mục chi phí|M09|Kế toán|P0|catalog|money|DM48|Khoản mục chi phí|DM48.view|Ghi chung|Edge|EXTENDED|DM48|
|UC87|Ghi nhận chi phí phát sinh|M09|Kế toán|P0|documents|money|expenses|Chi phí phát sinh|expenses.view|T31|TC15|TESTED|Theo đặc tả|
|UC88|Phê duyệt chi phí|M09|Kế toán|P0|documents, fund_entries|money|expenses|Chi phí phát sinh|expenses.approve|T31/32|TC15|TESTED|Hạn mức chung|
|UC89|Phân bổ chi phí sản xuất chung|M09|Kế toán|P0|documents, batch_charges|money|expense-allocations|Phân bổ chi phí chung|expense-allocations.confirm|T33|TC12|TESTED|UC51|
|UC90|Quản lý tạm ứng và hoàn ứng|M09|Kế toán|P1|documents, fund_entries|money|advances|Tạm ứng và hoàn ứng|advances.view|T32|UC90|TESTED|Tạm ứng và hoàn lại phần dư|
|UC91|Chuyển tiền giữa các quỹ|M09|Kế toán|P0|documents, fund_entries|money|internal-transfers|Chuyển quỹ|internal-transfers.view|T36|Edge|TESTED|Theo đặc tả|
|UC92|Báo cáo dòng tiền|M09|Kế toán|P1|catalog, documents, fund_entries|money|ledger|Sổ quỹ|ledger.view|Đọc|T36|EXTENDED|UC37|
|UC93|Tính giá thành và báo cáo lợi nhuận|M09|Kế toán|P0|documents, batch_charges|money|costs|Giá thành mẻ|costs.approve|T34/35|TC13/14, UC93|TESTED|UC51/52, giá theo mẻ và sản phẩm, chi phí theo phòng và danh mục|
|UC94|Quản lý ngân sách|M09|Kế toán|P1|documents|money|budgets|Ngân sách|budgets.view|T31|UC94|TESTED|Chặn kỳ trùng và kiểm tra vượt ngân sách|
|UC95|Tải lên và phân loại tài liệu|M11|QA, quản lý tài liệu|P0|documents, file_versions, file_links|files|documents|Danh sách tài liệu|documents.upload|T37|TC16|TESTED|Theo đặc tả|
|UC96|Đính kèm tài liệu vào chứng từ|M11|QA, quản lý tài liệu|P0|documents, file_versions, file_links|files|documents|Danh sách tài liệu|documents.update|T38|Edge|EXTENDED|UC08/12/22/40/45/46|
|UC97|Xem và tải xuống tài liệu|M11|QA, quản lý tài liệu|P0|documents, file_versions, file_links|files|documents|Danh sách tài liệu|documents.download|T37|TC16|TESTED|UC53|
|UC98|Phân quyền và phê duyệt tài liệu|M11|QA, quản lý tài liệu|P0|documents, file_versions, file_links|files|documents|Danh sách tài liệu|documents.approve|T37|TC17, UC98|TESTED|Theo vai trò, phòng và đối tượng|
|UC99|Quản lý phiên bản tài liệu|M11|QA, quản lý tài liệu|P0|documents, file_versions, file_links|files|documents|Danh sách tài liệu|documents.upload|T37|TC16|TESTED|Theo đặc tả|
|UC100|Cảnh báo chứng nhận và tài liệu hết hạn|M11|QA, quản lý tài liệu|P0|catalog, documents, file_versions, file_links|files|document-alerts|Hiệu lực và cảnh báo|document-alerts.view|T38|UC100|PARTIAL|UC40/46, quét theo phút|
