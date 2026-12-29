# Triển khai ERP lên Railway từ GitHub

Bản này chạy frontend và API trên cùng một service web. Railway cấp HTTPS cho đường dẫn công khai. MySQL chạy trong service riêng và chỉ cần mạng nội bộ. Dự án dùng `Dockerfile` ở thư mục gốc để cài Node.js 24 và các dependency từ lockfile. [Tài liệu Dockerfile của Railway](https://docs.railway.com/builds/dockerfiles)

## 1. Tạo dịch vụ

1. Đưa các thay đổi của dự án lên nhánh muốn triển khai của `phdanh0625/erpppp`. Trong Railway, cấp quyền cho ứng dụng GitHub của Railway đọc repo này và chọn đúng nhánh. Trong Railway, tạo project từ repo và chọn thư mục gốc của repo làm Root Directory. Có thể giữ repo GitHub ở chế độ riêng tư nếu Railway đã được cấp quyền đọc. [Dịch vụ GitHub trên Railway](https://docs.railway.com/services)
2. Trong cùng project và environment, thêm database **MySQL**. Các tham chiếu ở bước sau giả định service database có tên `MySQL`. Nếu bạn đổi tên, sửa phần tên service trong tham chiếu. Giữ MySQL ở mạng nội bộ. Để các truy vấn ngày của MySQL dùng giờ Việt Nam, đặt `TZ=Asia/Ho_Chi_Minh` trong Variables của service MySQL. [MySQL trên Railway](https://docs.railway.com/databases/mysql)

## 2. Cấu hình service web

Mở **Variables → Raw Editor** của service web và nhập các biến dưới đây. Thay ba giá trị trong dấu ngoặc nhọn bằng giá trị riêng trước khi triển khai. Hai khóa JWT phải khác nhau và mỗi khóa có ít nhất 32 ký tự. Mật khẩu quản trị cần ít nhất 14 ký tự và tối đa 72 byte UTF-8. [Biến và tham chiếu service trên Railway](https://docs.railway.com/variables)

```dotenv
NODE_ENV=production
APP_HOST=0.0.0.0
BACKUP_ENABLED=false
DB_HOST=${{MySQL.RAILWAY_PRIVATE_DOMAIN}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_USER=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
DB_NAME=${{MySQL.MYSQLDATABASE}}
JWT_SECRET=<khóa-ngẫu-nhiên-thứ-nhất>
JWT_REFRESH_SECRET=<khóa-ngẫu-nhiên-thứ-hai>
ERP_ADMIN_PASSWORD=<mật-khẩu-quản-trị-ban-đầu>
```

Nếu cần tạo khóa trong PowerShell, chạy lệnh sau riêng cho từng biến JWT và dán kết quả vào Railway. Giữ các giá trị này trong Variables. File `.env` đang dùng trên máy không cần đưa lên GitHub.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Cài đặt service web | Giá trị |
|---|---|
| Pre-deploy Command | `npm run db:deploy` |
| Start Command | Để trống để dùng `CMD` của Dockerfile, hoặc đặt `npm run start:production` nếu cần ghi đè |
| Healthcheck Path | `/api/v1/health` |
| PORT | Dùng biến do Railway cấp |

Pre-deploy tạo bảng, áp dụng migrations và tạo tài khoản `admin.erp` khi database chưa có tài khoản. Các lần triển khai tiếp theo giữ mật khẩu và dữ liệu hiện có. Khi đã xác nhận đăng nhập thành công, có thể xóa biến `ERP_ADMIN_PASSWORD` khỏi service. [Pre-deploy](https://docs.railway.com/deployments/pre-deploy-command) · [Healthcheck](https://docs.railway.com/deployments/healthchecks)

## 3. Lấy đường dẫn HTTPS

Sau khi deploy thành công, mở **Settings → Networking → Public Networking → Generate Domain** trên service web. Dùng địa chỉ HTTPS đó để mở trang đăng nhập. Kiểm tra thêm `/api/v1/health`, rồi đăng nhập với tên `admin.erp` và mật khẩu khởi tạo ở bước 2. [Tạo domain công khai trên Railway](https://docs.railway.com/networking/public-networking)

Database mới trên Railway bắt đầu với tài khoản quản trị, còn dữ liệu localhost và các tài khoản demo nằm trên máy hiện tại. Nếu cần chuyển dữ liệu lên, dùng quy trình sao lưu và nhập MySQL riêng. `BACKUP_ENABLED=false` tắt lịch sao lưu cục bộ của ERP trong container. Bật sao lưu cho volume MySQL theo nhu cầu. Lệnh `npm.cmd start` và tệp `Khoi-dong-ERP.cmd` vẫn dùng để chạy trên Windows. [Sao lưu volume Railway](https://docs.railway.com/volumes/backups)

## 4. Kiểm tra sau khi triển khai

| Triệu chứng | Cách kiểm tra |
|---|---|
| Build chạy lệnh Windows | Kiểm tra Root Directory trỏ tới thư mục có Dockerfile và xóa Start Command cũ nếu đang dùng npm start |
| Pre-deploy báo thiếu biến | Kiểm tra Variables của service web và Deploy các thay đổi đang chờ |
| MySQL báo `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` | Kiểm tra `DB_HOST` dùng `RAILWAY_PRIVATE_DOMAIN` của MySQL và có đuôi `.railway.internal`. Khi chạy MySQL riêng ngoài Railway, có thể cấu hình `DB_PUBLIC_KEY` trỏ tới khóa công khai của server. |
| MySQL từ chối kết nối | Kiểm tra MySQL đã chạy trong cùng project và environment, tên service khớp các tham chiếu và không dùng cổng MySQL trên máy cá nhân |
| Domain trả 502 | Xem log service web và kiểm tra thời gian healthcheck. ERP dùng PORT do Railway gán và lắng nghe trên 0.0.0.0 |
| Trang mở được nhưng đăng nhập báo sai | Database mới dùng tài khoản admin.erp và ERP_ADMIN_PASSWORD đã đặt ở lần khởi tạo đầu. Khi đã có người dùng, thay biến này không đổi mật khẩu |

Tài khoản ứng dụng, dữ liệu chứng từ và phiên bản tài liệu nằm trong MySQL. Giữ volume của MySQL khi triển khai phiên bản web mới. Frontend dùng URL cùng nguồn như `/api/v1/dashboard` và `/assets/css/app.css`, nên không cần biến URL public. Kiểm tra cả `/`, `/api/v1/health` và `/api-docs/` trên domain HTTPS đã tạo.

Tùy chọn nghiệp vụ gồm `UPLOAD_MB`, `ALERT_DAYS`, `EXPENSE_LIMIT` và `SUPPLIER_CERTIFICATE`. Có thể giữ các mặc định trong mã hoặc nhập biến riêng trên Railway. Không đặt `DEMO_PASSWORD` trên dịch vụ public. Chạy seed demo chỉ trên môi trường phát triển hoặc kiểm thử.

Railway dùng Dockerfile ở gốc repo. Dự án cấu hình Start Command, Pre-deploy và Healthcheck trong dashboard vì Railway không cho dịch vụ mới chọn cách dùng railway.json đã cũ. [Hướng dẫn cấu hình dịch vụ của Railway](https://docs.railway.com/config-as-code)

## Chạy tại localhost

Tệp `.env.example` minh họa cấu hình local. Dùng `Khoi-dong-ERP.cmd` hoặc `npm.cmd start` trên máy đã có MySQL của dự án. Với MySQL cài riêng, đặt `.env` cho máy đó, chạy `npm.cmd run db:migrate` và `npm.cmd run dev`. Local mặc định mở trên `127.0.0.1:3000`. Không cần reset hoặc chạy lại seed trên database đang có dữ liệu.
