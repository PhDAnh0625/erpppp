# Phần mềm quản lý doanh nghiệp

## Khởi động nhanh trên Windows

Với dữ liệu MySQL cục bộ đã có, nhấp đúp **Khoi-dong-ERP.cmd** trong thư mục dự án. Tệp sẽ kiểm tra MySQL cổng 33316, chạy ERP ở chế độ nền và mở http://localhost:3000/ khi API đã sẵn sàng. Sau khi khởi động lại máy, nhấp đúp tệp này để chạy lại. Có thể dùng lệnh `npm.cmd start` để chạy nền mà không mở trình duyệt. Nếu gặp lỗi, xem `.local/mysql-start.log` và `.local/erp-start.log`.


Ứng dụng quản trị sản xuất thực phẩm bằng tiếng Việt. Máy chủ Express phục vụ giao diện HTML, Bootstrap 5, JavaScript và REST tại cùng địa chỉ. MySQL 8 lưu chứng từ và sổ kho. Bản hiện tại dành cho học tập và thử nghiệm. Xem [tiến độ và giới hạn](PROGRESS.md) trước khi nhập dữ liệu thực.

## Trên máy đã cấu hình

1. Mở [Phần mềm quản lý doanh nghiệp](http://localhost:3000). Nếu trình duyệt ưu tiên IPv6, dùng [127.0.0.1](http://127.0.0.1:3000).
2. Đăng nhập bằng tài khoản quản trị đã cấu hình. Dữ liệu mẫu mới dùng tài khoản `admin` và biến `DEMO_PASSWORD` trong `.env`. Nếu đã đổi thành `admin.erp`, dùng tên và mật khẩu mới.
3. Khi khởi động lại máy, mở thư mục dự án trong VS Code và mở Terminal → New Terminal. Chạy lần lượt ở **hai terminal riêng**. Giữ cả hai chạy trong lúc dùng ứng dụng.

```powershell
Set-Location 'D:\erp code\erp-backend'
npm.cmd run db:local
```

Đợi MySQL báo ready for connections tại cổng 33316. Trong terminal thứ hai chạy

```powershell
Set-Location 'D:\erp code\erp-backend'
npm.cmd run dev
```

Nếu địa chỉ đang hoạt động thì không cần chạy thêm tiến trình. Dùng Ctrl+C để dừng máy chủ sau khi dùng. MySQL cục bộ lưu trong .local/data. Không xóa thư mục đó. Máy chủ MySQL80 trên cổng 3306 là dịch vụ riêng.

## Cài đặt mới trên Windows

Cài Node.js 24, npm, MySQL Server 8.0 và Workbench. Mở thư mục có package.json. Các lệnh sau chạy ở thư mục này. PowerShell chặn npm.ps1 thì thay npm bằng npm.cmd.

```powershell
npm install
```

**Cách 1 — Dùng MySQL riêng cho đồ án.** Khi chưa có .env và .local/data, chạy `npm run db:local`. Script tìm mysqld.exe trong C:\Program Files\MySQL\MySQL Server 8.0\bin, tạo thư mục dữ liệu mới, chỉ lắng nghe loopback tại cổng 33316, tạo hai database và sinh cấu hình ngẫu nhiên. Chạy lần sau dùng lại dữ liệu cũ. Không dùng cách này trên máy chủ công cộng. Giữ terminal này mở.

**Cách 2 — Dùng MySQL đã có.** Chỉ thực hiện trên máy cài mới, dùng tài khoản quản trị trong Workbench. Chọn mật khẩu mạnh riêng, thay giá trị trong dấu nháy. Nếu tên đã có, dừng và kiểm tra quyền sở hữu trước khi dùng.

```sql
CREATE DATABASE fresh_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE fresh_erp_test CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'fresh_erp_app'@'localhost' IDENTIFIED BY 'THAY_BANG_MAT_KHAU_RIENG';
GRANT SELECT,INSERT,UPDATE,DELETE,CREATE,ALTER,INDEX,REFERENCES,CREATE VIEW,SHOW VIEW,DROP ON fresh_erp.* TO 'fresh_erp_app'@'localhost';
GRANT SELECT,INSERT,UPDATE,DELETE,CREATE,ALTER,INDEX,REFERENCES,CREATE VIEW,SHOW VIEW,DROP,CREATE TEMPORARY TABLES ON fresh_erp_test.* TO 'fresh_erp_app'@'localhost';
```

Sao chép .env.example thành .env khi chưa có tệp này. Điền DB_PASSWORD, chọn cổng 3306, NODE_ENV=development và DB_NAME=fresh_erp. Sinh chuỗi độc lập cho JWT_SECRET, JWT_REFRESH_SECRET, BACKUP_KEY và DEMO_PASSWORD bằng cách chạy lệnh sau bốn lần. Không đưa bất kỳ khóa nào vào Git.

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Nếu mysql2 yêu cầu xác minh máy chủ caching_sha2_password, đặt DB_PUBLIC_KEY trong .env trỏ tới bản sao đáng tin cậy của public_key.pem do quản trị viên MySQL cung cấp. Không dùng khóa riêng. Dùng tài khoản riêng chỉ có quyền đọc và ghi cần thiết cho ứng dụng sau khi triển khai migration. Quyền thay đổi cấu trúc ở trên phục vụ cài đặt và kiểm thử nội bộ.

**Hoàn tất cài mới** trong terminal thứ hai

```powershell
npm run db:migrate
npm run db:seed
npm run dev
```

Migration tạo bảng, view và áp dụng lần lượt các tệp trong database/migrations. Chỉ seed vào database trống, một lần. Seed từ chối chạy nếu đã có vai trò. Không đổi DEMO_PASSWORD để đặt lại mật khẩu tài khoản đã có. Đổi trong Cài đặt sau đăng nhập. Dữ liệu mẫu lấy ngày hiện tại khi seed, nên các lô có thể hết hạn sau vài ngày.

## Tài khoản và thao tác mẫu

Tất cả tài khoản do seed tạo trong development dùng mật khẩu demo ở .env. Mỗi tài khoản gắn một vai trò. Bảng sau đối chiếu tác nhân trong đặc tả.

| Tên đăng nhập | Vai trò và tác vụ |
|---|---|
| admin | Quản trị, tài khoản, quyền, cấu hình, nhật ký |
| director | Giám đốc, xem báo cáo, xét đơn mua |
| purchase_manager / purchase | Quản lý mua / nhân viên mua |
| warehouse_manager / warehouse | Quản lý kho / thủ kho |
| production_manager / production | Điều độ, kỹ thuật / tổ trưởng và công nhân |
| qa / qc | Trưởng QA / nhân viên kiểm tra |
| sales | Kinh doanh |
| accountant | Kế toán |
| delivery | Giao nhận |

- Thanh bên mở từng phân hệ. Tìm chức năng bằng ô tìm kiếm trên thanh đầu trang. Bấm một dòng để xem chi tiết và các thao tác theo trạng thái. Excel xuất trang hiện tại.
- Thử luồng mua hàng bằng **purchase**. Tạo đơn, chọn nhà cung cấp, ngày, thêm sản phẩm và gửi duyệt. Đăng xuất rồi dùng **purchase_manager** duyệt. Dùng **warehouse** mở lại đơn và nhận hàng vào vị trí Chờ kiểm cùng điều kiện bảo quản. Một lần nhận tạo một lô. Nhận nhiều lần để hoàn thành đơn.
- Dùng **qc** mở phiếu kiểm, nhập đủ chỉ tiêu và bằng chứng. Dùng **qa** duyệt hoặc từ chối. Khi chưa có điểm kiểm soát, demo sử dụng nhiệt độ 0–5 °C. Đây chỉ là cấu hình minh họa. Phải thiết lập tiêu chuẩn phù hợp với từng sản phẩm trước khi dùng thực tế.
- Trong Sản xuất, chọn BOM đã duyệt và ngày có hiệu lực. Xác nhận, giữ hàng, ghi tiêu hao từng lô, hoàn tất mẻ và duyệt QC đầu ra. Khối lượng tính bằng kg trên đơn vị cơ sở. Bao bì mẫu có khối lượng tịnh bằng 0.
- Trong Bán hàng, xác nhận đơn và giữ FEFO. Mỗi lần xuất chọn một lô đã giữ. Trong Giao hàng nhập lượng khách nhận, nhiệt độ và bằng chứng. Khi có sai lệch, QA phải xem xét. Lô hoàn được tạo mã mới ở khu cách ly.
- Mở Truy xuất nguồn gốc, chọn lô và xem cây truy ngược hoặc truy xuôi. Mở Thu hồi sản phẩm khi cần phong tỏa. Chọn đúng phiếu giao khi nhận trả. Thao tác ảnh hưởng dữ liệu thật trong database đang dùng.
- Xem [ma trận 56 UC](docs/UC_MATRIX.md), [luồng xử lý](docs/WORKFLOWS.md), [quy tắc giao dịch](docs/BUSINESS_RULES.md), [ERD](docs/ERD.md), [từ điển](docs/DATA_DICTIONARY.md) và [hướng dẫn API](docs/API.md).

## Kiểm thử và sao lưu

- [Health](http://localhost:3000/api/v1/health) kiểm tra kết nối thật. [Swagger](http://localhost:3000/api-docs/) cung cấp tài liệu API.
- `npm test` chạy Node Test Runner và Supertest, dùng riêng **fresh_erp_test**. Bộ test xóa và tạo lại dữ liệu thử của chính nó ở mỗi lần chạy. Không lưu dữ liệu cần giữ trong database này. Test dừng nếu database có bảng mà thiếu dấu nhận diện. Không chạy đồng thời hai bộ test.
- `node scripts/browser.js` cần Edge, ứng dụng đang mở, thư mục .local và tài khoản quản trị. Nếu đã đổi tài khoản mẫu, đặt `ERP_SMOKE_USERNAME` và `ERP_SMOKE_PASSWORD` trong phiên terminal. Chụp màn hình desktop và mobile vào .local.
- `npm run db:backup` ghi bản sao logic có mã hóa vào .local/backups và kiểm tra phục hồi bằng bảng tạm trong fresh_erp_test. Chạy `npm run db:backup -- .local/backups/TEN_TEP.bak` để thử lại bản cũ. Sao lưu riêng BACKUP_KEY ở nơi an toàn. Bản sao không gồm phiên đăng nhập, chương trình và cấu hình. Lịch tự động chạy trong dịch vụ web. Xem hướng dẫn bên dưới. Bảng tạm dùng để thử phục hồi sẽ biến mất khi ngắt kết nối.
- Nếu lỗi EADDRINUSE, kiểm tra tiến trình đang dùng cổng và tránh mở hai bản. Nếu thiếu bảng, chạy db:migrate trên đúng database. Nếu bị chặn giữ hàng, kiểm tra ngày giao, hạn dùng, trạng thái QC, kho và lượng đã giữ. API trả 409 khi vi phạm ràng buộc hoặc chuyển trạng thái sai.

## Sử dụng các chức năng nâng cao

### Phân quyền kho

Vào Quản trị hệ thống → Vai trò và quyền. Chọn các kho và nhập hạn mức duyệt đơn mua (VND) theo từng kho. Để trống mức tiền nếu được phép duyệt không giới hạn. Mức 0 chặn các đơn có giá trị dương. Người duyệt vẫn phải có quyền duyệt và độc lập với người lập. **Không chọn kho nào cho vai trò nghĩa là áp dụng toàn bộ kho**. Chỉ dùng cấu hình này cho vai trò cần quyền trên toàn hệ thống.

Khi tạo đơn mua, đơn bán hoặc lệnh sản xuất, chọn kho áp dụng. Khi chỉ được cấp một kho, máy chủ có thể gán kho đó tự động. Phiếu liên quan nhiều kho chỉ hiện cho người có đủ tất cả các kho liên quan. Các phiếu chưa xác định được kho nằm ngoài tài khoản giới hạn kho, trừ cấu hình và chứng từ dùng chung như BOM, báo giá, vệ sinh, khắc phục. Các vai trò giới hạn kho không truy cập quản trị tài khoản, vai trò, nhật ký toàn hệ thống và sao lưu.

### Sản xuất

Tạo và duyệt phiên bản con trước. Tại Công thức BOM, mỗi dòng có thể chọn một BOM con tương ứng với sản phẩm trên dòng đó. Nếu để trống, hệ thống lấy mặt hàng trực tiếp từ kho. BOM con phải bao phủ thời gian hiệu lực của cha. Khi xác nhận lệnh, hệ thống quy đổi theo sản lượng từng cấp và cộng các nguyên liệu trùng nhau trước khi làm tròn 4 chữ số. Mở chi tiết để xem cấp, mã công thức, phiên bản và số lượng. Giới hạn 32 cấp và 2.000 dòng. Bung định mức không tạo lệnh riêng cho từng bán thành phẩm.

### Tài chính và báo cáo

- Trong Phiếu thu chi, bấm Thêm mới. Nhập số tiền ở các hóa đơn cùng đối tác và cùng loại phải thu hoặc phải trả. Một dòng sai sẽ hoàn tác toàn bộ phiếu. Hóa đơn dư tiền sau trả hàng có nút Hoàn tiền. Có thể hoàn từng phần.
- Tuổi nợ theo hóa đơn lọc theo hạn thanh toán và tính ngày quá hạn đến hôm nay. Số dư âm biểu thị khoản còn phải hoàn. Bấm vào dòng để mở hóa đơn khi được cấp quyền.
- Dòng tiền theo ngày lấy số thu, chi, tiền ròng gồm hoàn tiền. Lãi gộp ghi doanh thu và giá vốn tại ngày giao thành công, trừ khoản khách trả theo ngày nhận hoàn. Dữ liệu cũ chưa lưu ngày giao và giá vốn chốt dùng ngày tạo phiếu giao và giá trên lô nguồn.
- Tồn và hạn dùng theo kho cho phép mở lô, lọc kho và tính số ngày còn lại theo mốc chọn. Số lượng hiển thị là số dư hiện tại. Đề xuất bổ sung chỉ tính nguồn về gắn kho rõ ràng. Báo cáo tổng hợp xuất toàn bộ kết quả lọc, danh sách nghiệp vụ xuất trang hiện tại.

### Sao lưu

Mở Quản trị hệ thống → Nhật ký sao lưu để xem lịch, thời điểm, trạng thái và kết quả phục hồi. Nút Sao lưu ngay chạy độc lập với lịch. Mặc định ứng dụng kiểm tra mỗi phút và chạy sau 02:00 theo giờ Việt Nam. Nếu chưa có lần thành công trong ngày, máy chủ sẽ chạy bù khi khởi động sau giờ này. Khi lỗi, máy chủ thử lại sau 15 phút. Khóa MySQL ngăn hai tiến trình sao lưu tự động đồng thời. Có thể đổi hai biến dưới đây trong .env rồi khởi động lại máy chủ.

```dotenv
BACKUP_ENABLED=true
BACKUP_TIME=02:00
```

Cần để Node.js và MySQL hoạt động. Không có dịch vụ Windows chạy khi ứng dụng tắt. Bản sao vẫn nằm trên cùng máy tại .local/backups. Quản lý dung lượng và lưu thêm bản sao ở vị trí độc lập. Chương trình không tự xóa bản cũ. Máy đã cài bản trước chỉ cần chạy `npm run db:migrate` trước khi khởi động bản mới. Không chạy lại seed.
## Bổ sung quản trị tổ chức, nhân sự, MPS/MRP, chi phí và tài liệu

Xem [quy trình vận hành](docs/ERP_EXTENSION.md), [ma trận UC](docs/UC_MATRIX.md) và [báo cáo QA](docs/QA_REPORT.md). Mã nguồn chính tại backend/src/extension và frontend/assets/js/extension.js. Dùng Node.js 24, npm và MySQL 8 như dự án hiện tại.

Với bản đã cài, chạy các lệnh sau trong PowerShell tại thư mục dự án khi MySQL đang hoạt động.

```powershell
npm.cmd run db:migrate
npm.cmd run dev
```

Nếu dùng MySQL riêng của dự án trên Windows, khởi động bằng npm.cmd run db:local trước đó ở cửa sổ riêng. Dùng http://localhost:3000 và http://localhost:3000/api-docs/. Trên database mẫu mới đã có seed nền, chạy npm.cmd run db:seed:extension một lần. Script kiểm tra mã DEMO-CT và chỉ dùng cho development hoặc test. Không chạy lại db:seed trên database đang có dữ liệu.

Để kiểm thử, chạy npm.cmd test rồi npm.cmd run test:ui. Lệnh đầu làm mới dữ liệu của fresh_erp_test có dấu nhận diện. Lệnh sau cần Edge và ghi thêm dữ liệu thử trong cùng database test. Không chạy đồng thời hai lệnh. Tạo lại Swagger và Postman bằng node scripts/api-docs.js.

Các biến tùy chọn trong .env.example gồm UPLOAD_MB, ALERT_DAYS, EXPENSE_LIMIT và SUPPLIER_CERTIFICATE. Mặc định tối đa 10 MB, cảnh báo trước 30, 15, 7 và 1 ngày. Hạn mức 0 tắt giới hạn chi chung. Chỉ điền SUPPLIER_CERTIFICATE khi có quy định bắt buộc chứng nhận cho nhận hàng. Các tài khoản mẫu bổ sung gồm hr, hr_manager, planner, foreman, worker, chief_accountant và doc_manager. Tài khoản worker cần gắn hồ sơ trước khi dùng chức năng cá nhân. Không dùng tài khoản mẫu trong sản xuất.

## Triển khai Railway

Xem [hướng dẫn đưa ERP lên Railway](DEPLOY.md) để tạo MySQL, thiết lập biến dịch vụ và lấy đường dẫn HTTPS.
