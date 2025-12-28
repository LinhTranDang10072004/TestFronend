# 🚀 Hướng Dẫn Deploy Backend API với Docker

## 📋 Tổng Quan

Hướng dẫn này sẽ giúp bạn deploy **.NET API Backend** cùng với **SQL Server** và **Angular Frontend** bằng Docker Compose.

---

## ✅ Yêu Cầu

- ✅ Docker Desktop đã cài đặt và đang chạy
- ✅ Angular đã build thành công (`dist/baitapfronend/browser/`)
- ✅ Backend project nằm ở `../Batap/Batap/`

---

## 🔧 Bước 1: Kiểm Tra Cấu Hình

### 1.1. Kiểm Tra Dockerfile

Backend Dockerfile nằm ở: `../Batap/Dockerfile`

Đảm bảo Dockerfile có:
- ✅ Build stage với `dotnet restore` và `dotnet build`
- ✅ Publish stage
- ✅ Runtime stage với `curl` cho health check

### 1.2. Kiểm Tra docker-compose.yml

File `docker-compose.yml` trong thư mục `baitapfronend` đã được cấu hình với:
- ✅ **SQL Server** service (port 1433)
- ✅ **.NET API** service (port 5000)
- ✅ **Nginx** service cho Angular (port 8080)

### 1.3. Kiểm Tra Connection String

Connection string trong `docker-compose.yml`:
```yaml
ConnectionStrings__DefaultConnection=Server=sqlserver;Database=Like68DB;User Id=sa;Password=YourStrong@Password123;TrustServerCertificate=True;Encrypt=True;
```

**Lưu ý:** `Server=sqlserver` là tên service trong Docker Compose, không phải `localhost`!

---

## 🚀 Bước 2: Deploy Backend

### 2.1. Dừng Containers Hiện Tại (Nếu Có)

```powershell
# Dừng tất cả containers
docker-compose down

# Hoặc dừng từng service
docker stop your-angular-app
```

### 2.2. Build và Start Tất Cả Services

```powershell
# Build và start tất cả services (SQL Server, API, Nginx)
docker-compose up -d --build

# Xem logs
docker-compose logs -f
```

**Giải thích:**
- `-d`: Chạy ở background (detached mode)
- `--build`: Build lại images nếu có thay đổi

### 2.3. Kiểm Tra Trạng Thái

```powershell
# Xem tất cả containers
docker ps

# Xem logs của từng service
docker-compose logs sqlserver
docker-compose logs api
docker-compose logs nginx
```

**Kết quả mong đợi:**
```
CONTAINER ID   IMAGE                    STATUS          PORTS
xxx            your-api                 Up 2 minutes    0.0.0.0:5000->80/tcp
xxx            your-sqlserver           Up 2 minutes    0.0.0.0:1433->1433/tcp
xxx            your-angular-app         Up 2 minutes    0.0.0.0:8080->80/tcp
```

---

## 🗄️ Bước 3: Setup Database

### 3.1. Chờ SQL Server Khởi Động

SQL Server cần khoảng **10-30 giây** để khởi động hoàn toàn.

```powershell
# Kiểm tra health check
docker-compose ps

# Xem logs để đảm bảo SQL Server đã sẵn sàng
docker-compose logs sqlserver | Select-String "SQL Server is now ready"
```

### 3.2. Chạy Migrations (Nếu Cần)

Nếu backend có Entity Framework Migrations:

```powershell
# Vào container API
docker exec -it your-api bash

# Chạy migrations (nếu có script)
dotnet ef database update

# Hoặc chạy từ host (nếu có .NET SDK)
cd ../Batap/Batap
dotnet ef database update --connection "Server=localhost,1433;Database=Like68DB;User Id=sa;Password=YourStrong@Password123;TrustServerCertificate=True;"
```

### 3.3. Seed Data (Nếu Cần)

Nếu có script seed data:

```powershell
# Vào container API
docker exec -it your-api bash

# Chạy seed script (nếu có)
dotnet run --seed
```

---

## ✅ Bước 4: Kiểm Tra API

### 4.1. Test API Health

```powershell
# Test Swagger
curl http://localhost:5000/swagger/index.html

# Hoặc mở browser
# http://localhost:5000/swagger/index.html
```

### 4.2. Test API Endpoints

```powershell
# Test một endpoint
curl http://localhost:5000/api/auth/me

# Hoặc dùng Postman/Insomnia
# GET http://localhost:5000/api/auth/me
```

### 4.3. Kiểm Tra Logs

```powershell
# Xem logs real-time
docker-compose logs -f api

# Xem logs của SQL Server
docker-compose logs -f sqlserver
```

---

## 🌐 Bước 5: Kiểm Tra Frontend

### 5.1. Truy Cập Angular App

Mở browser và truy cập:
```
http://localhost:8080
```

### 5.2. Kiểm Tra API Connection

1. Mở **Developer Tools** (F12)
2. Vào tab **Network**
3. Thử login hoặc load data
4. Kiểm tra requests đến `http://localhost:5000/api/...`

**Nếu có lỗi CORS:**
- Đảm bảo CORS trong `Program.cs` đã cho phép `http://localhost:8080`
- Restart API container: `docker-compose restart api`

---

## 🔍 Troubleshooting

### ❌ Lỗi: API không khởi động

**Nguyên nhân:** SQL Server chưa sẵn sàng

**Giải pháp:**
```powershell
# Kiểm tra SQL Server logs
docker-compose logs sqlserver

# Đợi SQL Server khởi động xong, sau đó restart API
docker-compose restart api
```

### ❌ Lỗi: Connection String không đúng

**Nguyên nhân:** Connection string dùng `localhost` thay vì `sqlserver`

**Giải pháp:**
- Trong Docker Compose, dùng `Server=sqlserver` (tên service)
- Không dùng `Server=localhost` vì mỗi container có network riêng

### ❌ Lỗi: Port đã được sử dụng

**Nguyên nhân:** Port 5000, 1433, hoặc 8080 đã được dùng

**Giải pháp:**
```powershell
# Kiểm tra port nào đang dùng
netstat -ano | findstr :5000
netstat -ano | findstr :1433
netstat -ano | findstr :8080

# Hoặc đổi port trong docker-compose.yml
ports:
  - "5001:80"  # Thay vì 5000:80
```

### ❌ Lỗi: Database không tồn tại

**Nguyên nhân:** Database chưa được tạo

**Giải pháp:**
```powershell
# Tạo database thủ công
docker exec -it your-sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P YourStrong@Password123 \
  -Q "CREATE DATABASE Like68DB"

# Hoặc chạy migrations
cd ../Batap/Batap
dotnet ef database update
```

### ❌ Lỗi: CORS Error

**Nguyên nhân:** CORS chưa cho phép `http://localhost:8080`

**Giải pháp:**
1. Kiểm tra `Program.cs` đã có `http://localhost:8080` trong CORS policy
2. Restart API: `docker-compose restart api`

---

## 📊 Kiểm Tra Tổng Quan

### Tất Cả Services Đang Chạy

```powershell
docker-compose ps
```

**Kết quả:**
```
NAME                STATUS          PORTS
your-api            Up 5 minutes    0.0.0.0:5000->80/tcp, 0.0.0.0:5001->443/tcp
your-sqlserver      Up 5 minutes    0.0.0.0:1433->1433/tcp
your-angular-app    Up 5 minutes    0.0.0.0:8080->80/tcp
```

### Test Tất Cả Endpoints

1. **SQL Server:** `localhost:1433`
2. **API Swagger:** `http://localhost:5000/swagger/index.html`
3. **API Health:** `http://localhost:5000/health` (nếu có)
4. **Angular App:** `http://localhost:8080`

---

## 🎯 Tóm Tắt Commands

```powershell
# Build và start tất cả
docker-compose up -d --build

# Xem logs
docker-compose logs -f

# Restart một service
docker-compose restart api

# Stop tất cả
docker-compose down

# Stop và xóa volumes (xóa database)
docker-compose down -v

# Rebuild một service
docker-compose up -d --build api
```

---

## ✅ Checklist

- [ ] Docker Desktop đang chạy
- [ ] Angular đã build (`dist/baitapfronend/browser/`)
- [ ] `docker-compose.yml` đã cấu hình đúng
- [ ] SQL Server container đang chạy
- [ ] API container đang chạy
- [ ] Nginx container đang chạy
- [ ] API Swagger accessible: `http://localhost:5000/swagger`
- [ ] Angular app accessible: `http://localhost:8080`
- [ ] Frontend có thể gọi API (không có CORS error)

---

## 🎉 Hoàn Thành!

Nếu tất cả đều OK, bạn đã deploy thành công:
- ✅ **Backend API:** `http://localhost:5000`
- ✅ **SQL Server:** `localhost:1433`
- ✅ **Frontend:** `http://localhost:8080`

**Tiếp theo:**
- Test đầy đủ các chức năng
- Setup SSL/HTTPS (nếu cần)
- Deploy lên production server

