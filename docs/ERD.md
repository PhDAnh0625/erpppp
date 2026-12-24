# Thiết kế phần mềm quản lý doanh nghiệp

Monolith Express phục vụ HTML và REST. Controller xác thực và kiểm tra tham số. Service điều phối nghiệp vụ. Repository dùng một kết nối InnoDB cho mỗi lệnh. Mã tài nguyên xác định quyền và loại chứng từ. Số tự tăng toàn cục phân biệt chứng từ. Một tài khoản có một vai trò, một vai trò có nhiều quyền.

```mermaid
erDiagram
 roles ||--o{ users : assigns
 roles ||--o{ role_permissions : grants
 users ||--o{ sessions : opens
 users ||--o{ audit_logs : performs
 users ||--o{ requests : retries
 catalog ||--o{ catalog : parent
 catalog ||--o{ documents : partner
 documents ||--o{ documents : source
 documents ||--o{ items : contains
 catalog ||--o{ items : product
 items ||--o{ lots : produces
 lots ||--o{ movements : changes
 lots ||--o{ allocations : reserves
 items ||--o{ allocations : needs
 lots ||--o{ genealogy : input
 lots ||--o{ genealogy : output
 documents ||--o{ movements : posts
 lots ||--o{ items : references
```

Một lô con đại diện cho phần tách sang vị trí khác hoặc hàng hoàn. Không cộng lại lượng đã xuất trên lô gốc. Lượng giữ tính từ phân bổ còn mở. Phiếu QC, giao hàng, hóa đơn, thanh toán và thu hồi dùng chung đầu phiếu và dòng chi tiết. Thuộc tính đặc thù và bản chụp tiêu chuẩn lưu JSON.

## Bổ sung sau migration 008–013

```mermaid
erDiagram
 roles ||--o{ role_warehouses : scopes
 catalog ||--o{ role_warehouses : warehouse
 role_warehouses ||--o| warehouse_limits : approval
 documents ||--o{ payment_allocations : payment
 documents ||--o{ payment_allocations : invoice
```

View document_warehouses liên kết phiếu với các kho từ dòng hàng, phân bổ, biến động và thuộc tính chứng từ. Lọc bổ sung ở services/scope.js theo quan hệ nguồn. Mỗi BOM lưu ánh xạ từ sản phẩm đến phiên bản con trong attrs.components. Lệnh sản xuất lưu bản chụp định mức và cây cấu phần. Nhật ký sao lưu dùng documents với kind bằng backups.

## Thiết kế mở rộng UC57–78 và UC85–100

DM01, DM33, DM31, DM48 vẫn dùng catalog. Cơ cấu, hồ sơ, đơn giá, quỹ và loại tài liệu dùng cùng khóa danh mục. documents lưu trạng thái và người duyệt. source_id truy nguồn, attrs lưu thông tin phiên bản, không chứa nội dung tệp. Bổ sung quan hệ chi tiết để khóa đồng thời, ràng buộc duy nhất và tổng hợp số dư.

```mermaid
erDiagram
 catalog ||--o| employee_accounts : employee
 users ||--o| employee_accounts : linked
 catalog ||--o{ staff_slots : employee
 documents ||--o{ staff_slots : assignment
 documents ||--o{ fund_entries : posts
 catalog ||--o{ fund_entries : fund
 documents ||--o{ batch_charges : source
 documents ||--o{ batch_charges : batch
 documents ||--o{ file_versions : owns
 file_versions ||--o{ file_links : pins
 file_versions ||--o{ file_alerts : expires
```

Bảng extension_refs tham chiếu documents qua doc_id. Một chứng từ có thể có nhiều khóa nghiệp vụ theo cặp kind và ref_code. Liên kết file_links đến đối tượng đích là quan hệ đa hình, do backend xác minh. Migration 022–024 bổ sung chỉ mục và quyền.
