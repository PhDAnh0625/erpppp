# API phần mềm quản lý doanh nghiệp

Máy chủ cục bộ dùng http://localhost:3000/api/v1. Xem [OpenAPI](openapi.json) hoặc mở /api-docs/. Tạo lại OpenAPI và Postman bằng `node scripts/api-docs.js`.

## Phiên đăng nhập

POST /auth/login nhận JSON chứa username và password. Đặt X-FreshERP bằng 1 và Content-Type bằng application/json. Access token nằm tại data.token. Dùng nút Authorize trong Swagger hoặc gửi Authorization bằng Bearer kèm token. Access token có hiệu lực 15 phút. Cookie refresh là HttpOnly, SameSite Strict, Secure trong production, được giới hạn cho /api/v1/auth. POST /auth/refresh xoay cookie và cấp lại token. POST /auth/logout thu hồi phiên. Các thao tác cookie cần tiêu đề X-FreshERP. API kiểm tra tài khoản, phiên và quyền hiện hành tại mỗi yêu cầu.

Nhập postman/FreshERP.postman_collection.json vào Postman. Điền password bằng biến cục bộ và chạy login trước. Script thu token từ phản hồi thành công. Đổi id và dữ liệu mẫu theo database. Các yêu cầu là mẫu độc lập. Không chạy toàn bộ collection trên dữ liệu cần giữ.

## Danh sách và thao tác

- GET /meta trả quyền hiển thị, trường nhập và hành động theo vai trò. GET /dashboard trả metrics, charts, alerts. GET /inventory và /lots là hai đường dẫn đến cùng tồn kho.
- Danh sách nhận page, limit tối đa 200, search, status, from, to và sort bằng asc hoặc desc. Thêm export=xlsx để lấy trang hiện tại khi được cấp quyền. Báo cáo tính toán /planning, /replenishment và /profit dùng to làm mốc ngày. /profit dùng thêm from. /comparison xếp theo sản phẩm và giá.
- POST tạo, PUT thay nội dung cho phép, DELETE ngừng sử dụng. Chuyển trạng thái bằng POST riêng. Không truyền status tùy ý. Mỗi lệnh ghi tài nguyên cần Idempotency-Key từ 8 đến 100 ký tự chữ, số, gạch ngang hoặc gạch dưới. Gửi lại đúng đường dẫn, nội dung và khóa khi mất kết nối. Nội dung khác với cùng khóa trả 409.
- data.id là ID tài nguyên, data.result là ID kết quả. Nhận hàng trả ID phiếu nhận, xuất giao trả ID phiếu giao. Dùng GET chi tiết để đọc items, allocations, history và customers nếu có.
- Lỗi 400 do sai dạng dữ liệu, 401 do phiên, 403 do quyền, 404 do ID hoặc đường dẫn, 405 do thao tác, 409 do trạng thái hoặc ràng buộc, 429 do giới hạn đăng nhập. Giao diện xử lý errors theo đường dẫn trường nhập.

## Ví dụ đơn mua

Gửi POST /purchase-orders với ID nhà cung cấp và ID sản phẩm có thật.

```json
{"supplier_id":1,"due":"2027-01-03","items":[{"product_id":2,"qty":120,"price":80000}]}
```

Sau khi tạo, gửi POST /purchase-orders/{id}/submit với {}. Người khác có quyền gửi POST /purchase-orders/{id}/approve. Dùng khóa mới cho từng thao tác. POST /purchase-orders/{id}/receive cần vị trí chờ kiểm.

```json
{"product_id":2,"qty":60,"code":"NL-01","vendor_lot":"NCC-17","made":"2027-01-02","expiry":"2027-01-08","location_id":3,"temperature":3,"evidence":"Biên bản giao nhận 17"}
```

Điều chỉnh ngày cho phù hợp ngày chạy. Xem backend/tests/flow.test.js để có ví dụ chạy được với ID thật từ dữ liệu kiểm thử.

## Ánh xạ giao dịch

| Mã | Tài nguyên và hành động | Kiểm thử |
|---|---|---|
| T01–02 | purchase-orders → approve, receive | Bước 1 và nhận quá lượng |
| T03 | quality-inspections → submit, approve, reject | Bước 2, QC độc lập, hiệu chuẩn |
| T04 | purchase-receipts → returnSupplier | Trả cách ly |
| T05 | inventory → transfer | Chuyển và đối chiếu tổng |
| T06 | manufacturing-orders, sales-orders → reserve | Bước 3 và tranh chấp giữ |
| T07–09 | manufacturing-orders → confirm, consume, complete | Bước 3–4 và phụ phẩm |
| T10–12 | sales-orders → confirm, ship rồi deliveries → deliver | Bước 5 và giao thiếu |
| T13 | deliveries hoặc recalls → returns | Bước 7–8 và hoàn giao lỗi |
| T14 | recalls, incidents và tác vụ hết hạn | Bước 6, nhiệt độ, chặn xuất hết hạn |
| T15–16 | disposals, counts → submit rồi approve | Tiêu hủy và kiểm kê |
| T17–18 | invoices → confirm rồi pay | Thu chi, sai lệch, thanh toán một phần |
| T19 | cancel và purchase-receipts → reverse | Nhả giữ và đảo phiếu chưa QC |

Các kiểm thử trên bao phủ nhánh chính. Xem PROGRESS.md về giới hạn của các nhánh khác.

## Bản nâng cấp

- Thêm warehouse_id cho đơn mua, đơn bán và lệnh sản xuất. GET danh sách nhận warehouse_id để chọn một kho trong phạm vi được cấp. API tự áp dụng phạm vi của người đăng nhập nếu thiếu tham số. Quyền vai trò có thêm limits là mảng các cặp warehouse_id, approval_limit. Phải gửi đầy đủ cấu hình khi cập nhật vai trò.
- POST /boms chấp nhận component_bom_id tùy chọn ở mỗi dòng items. Đọc attrs.tree sau duyệt và attrs.snapshot.tree ở lệnh sau xác nhận.
- POST /payments nhận note và distribution là mảng các cặp invoice_id, amount. POST /invoices/{id}/refund nhận amount, note. GET chi tiết trả settlements và số dư hóa đơn. Mỗi dòng payment_allocations dương là thu chi thông thường, âm là hoàn tiền.
- GET /aging, /cashflow, /stock-summary, /profit, /planning, /replenishment nhận tham số lọc phù hợp và export=xlsx. Báo cáo tổng hợp xuất mọi dòng sau lọc.
- GET /backups/schedule trả lịch sao lưu. POST /backups/run tạo một bản sao ngay, có kiểm tra phục hồi. Chỉ cấp cho quản trị toàn hệ thống. Mỗi lần bấm thủ công là một lần sao lưu mới, khóa tránh chạy song song. Dùng lịch tự động nếu cần giới hạn một lần thành công mỗi ngày.
## Mở rộng /api/v1

Tra cứu các đường dẫn, trường bắt buộc và phương thức trong [OpenAPI](openapi.json) hoặc /api-docs/. Gửi Bearer và Idempotency-Key cho yêu cầu ghi. Phản hồi có data.id là bản ghi gốc và data.result là ID kết quả khi tạo chứng từ khác. PUT thay toàn bộ trường nghiệp vụ, PATCH cập nhật một phần trên tài nguyên mở rộng có thể sửa.

|Luồng|Tài nguyên|Thao tác POST sau /{id}/|
|---|---|---|
|Tổ chức|DM01, departments, positions, employees|transferStaff, terminate, reinstate|
|Ca và công|DM33, step-rules, shift-assignments, production-assignments, attendance|copyWeek, moveShift, finishWork, checkout, adjust, acceptChange|
|Lương|contracts, leave-requests, labor-rates, payrolls, labor-costs|calculate, approve, disburse, confirm|
|Sản xuất|planning, production-plans, mrp, purchase-requisitions|run, revise, recompute, makeOrder, requisition, buy|
|Quỹ|cash-accounts, cash-transactions, internal-transfers, advances|post, disburse, settleAdvance, approveSettlement|
|Chi phí|DM48, expenses, expense-allocations, budgets, costs|submit, approve, reject, disburse, confirm|
|Tài liệu|document-categories, documents, certificates|editInfo, submit, approve, reject, newVersion, archive, link|

GET organizations/tree tải cây đầy đủ. organizations, shifts và expense-categories dùng chung DM01, DM33 và DM48. GET planning nhận group_by=day, week hoặc month và customer_id, order_id, warehouse_id, from, to. GET ledger nhận group_by=day, month hoặc category, org_id và fund_id.

POST documents nhận upload gồm filename và base64 thuần trong JSON. GET documents/linked/{resource}/{id} lấy danh sách liên kết. GET documents/{id}/versions và /links trả metadata. GET documents/{id}/preview hoặc /download cần version_id trong query và trả dữ liệu nhị phân. Không gửi đường dẫn máy chủ.

GET hours hỗ trợ group_by bằng employee, department, shift, batch, step, day, week hoặc month. GET documents nhận module như M10 để lọc theo đối tượng liên kết. DM27 nhận conversion_id của một quy đổi có sẵn từ đơn vị mua sang đơn vị gốc. MRP trả shortage, packs, buy_unit và buy_qty. Đề xuất mua dùng buy_qty theo đơn vị gốc.

GET expense-summary mặc định so sánh ngân sách. Tham số group_by=category hoặc department tổng hợp chi phí duyệt và tỷ trọng. Dùng batch hoặc product để xem giá thành mẻ hoặc giá bình quân gia quyền theo sản lượng đã chốt. Hai chế độ giá thành cần thêm costs.view.
