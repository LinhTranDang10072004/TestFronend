# ✅ Deploy Thành Công - Backend + Frontend

## 🎉 Trạng Thái Hiện Tại

Tất cả services đã được deploy thành công:

- ✅ **SQL Server**: `localhost:1433`
- ✅ **.NET API**: `http://localhost:5000`
- ✅ **Angular Frontend**: `http://localhost:8080`

---

## 📊 Kiểm Tra Services

### 1. Xem Trạng Thái Containers

```powershell
docker-compose ps
```

**Kết quả mong đợi:**
```
NAME               STATUS          PORTS
your-angular-app   Up             0.0.0.0:8080->80/tcp
your-api           Up (healthy)   0.0.0.0:5000->80/tcp
your-sqlserver     Up (healthy)   0.0.0.0:1433->1433/tcp
```

### 2. Xem Logs

```powershell
# Xem logs của tất cả services
docker-compose logs -f

# Xem logs của từng service
docker-compose logs api
docker-compose logs sqlserver
docker-compose logs nginx
```

---

## 🌐 Truy Cập Ứng Dụng

### Frontend (Angular)
```
http://localhost:8080
```

### Backend API (Swagger)
```
http://localhost:5000/swagger/index.html
```

### API Base URL
```
http://localhost:5000/api
```

---

## 🔧 Các Lệnh Quản Lý

### Dừng Tất Cả Services
```powershell
docker-compose down
```

### Khởi Động Lại
```powershell
docker-compose up -d
```

### Restart Một Service
```powershell
docker-compose restart api
docker-compose restart sqlserver
docker-compose restart nginx
```

### Xem Logs Real-time
```powershell
docker-compose logs -f api
```

### Rebuild và Deploy Lại
```powershell
# Rebuild API
docker-compose up -d --build api

# Rebuild tất cả
docker-compose up -d --build
```

### Dừng và Xóa Tất Cả (Kể Cả Volumes)
```powershell
docker-compose down -v
```

---

## 🗄️ Database

### Connection String
```
Server=sqlserver;Database=Like68DB;User Id=sa;Password=YourStrong@Password123;TrustServerCertificate=True;Encrypt=True;
```

### Kết Nối Từ Host (Nếu Cần)
```
Server=localhost,1433;Database=Like68DB;User Id=sa;Password=YourStrong@Password123;TrustServerCertificate=True;
```

### Chạy Migrations (Nếu Cần)

```powershell
# Vào container API
docker exec -it your-api bash

# Hoặc chạy từ host (nếu có .NET SDK)
cd ../Batap/Batap
dotnet ef database update --connection "Server=localhost,1433;Database=Like68DB;User Id=sa;Password=YourStrong@Password123;TrustServerCertificate=True;"
```

---

## ⚠️ Lưu Ý Quan Trọng

### 1. Database Chưa Tồn Tại

Nếu database `Like68DB` chưa được tạo, bạn cần:

**Option 1: Tạo Database Thủ Công**
```powershell
docker exec -it your-sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P YourStrong@Password123 \
  -Q "CREATE DATABASE Like68DB"
```

**Option 2: Chạy Migrations**
```powershell
cd ../Batap/Batap
dotnet ef database update
```

### 2. CORS Configuration

API đã được cấu hình để cho phép:
- `http://localhost:4200` (Angular dev)
- `http://localhost:8080` (Angular production)

Nếu cần thêm origin khác, sửa file `../Batap/Batap/Program.cs`.

### 3. Environment Variables

Các biến môi trường quan trọng trong `docker-compose.yml`:
- `ConnectionStrings__DefaultConnection`: Connection string đến SQL Server
- `Jwt__Key`: Secret key cho JWT
- `Jwt__Issuer` và `Jwt__Audience`: JWT configuration

---

## 🐛 Troubleshooting

### API Không Kết Nối Được Database

**Kiểm tra:**
1. SQL Server đã sẵn sàng: `docker-compose logs sqlserver`
2. Database đã được tạo: Kiểm tra logs API
3. Connection string đúng: Kiểm tra `docker-compose.yml`

**Giải pháp:**
```powershell
# Xem logs API để xem lỗi
docker-compose logs api

# Restart API
docker-compose restart api
```

### Frontend Không Gọi Được API

**Kiểm tra:**
1. API đang chạy: `http://localhost:5000/swagger`
2. CORS đã cấu hình: Kiểm tra `Program.cs`
3. API URL trong Angular: `src/environments/environment.prod.ts`

**Giải pháp:**
```powershell
# Kiểm tra API
curl http://localhost:5000/api/health

# Restart API
docker-compose restart api
```

### Port Đã Được Sử Dụng

**Giải pháp:**
```powershell
# Kiểm tra port
netstat -ano | findstr :5000
netstat -ano | findstr :1433
netstat -ano | findstr :8080

# Đổi port trong docker-compose.yml nếu cần
```

---

## 📝 Next Steps

1. ✅ **Test API**: Truy cập `http://localhost:5000/swagger`
2. ✅ **Test Frontend**: Truy cập `http://localhost:8080`
3. ✅ **Test Login**: Đăng nhập và kiểm tra JWT token
4. ✅ **Test Database**: Kiểm tra data được lưu đúng

---

## 🎯 Production Deployment

Khi deploy lên production:

1. **Thay đổi passwords**: Cập nhật `SA_PASSWORD` và các secrets
2. **Setup SSL**: Cấu hình HTTPS cho API và Frontend
3. **Domain names**: Cập nhật CORS và API URLs
4. **Backup database**: Setup backup tự động
5. **Monitoring**: Setup logging và monitoring

---

## ✅ Checklist

- [x] SQL Server container đang chạy
- [x] API container đang chạy
- [x] Nginx container đang chạy
- [ ] Database đã được tạo (nếu chưa có)
- [ ] Migrations đã chạy (nếu có)
- [ ] API Swagger accessible
- [ ] Frontend accessible
- [ ] Frontend có thể gọi API (không có CORS error)

---

## 🎉 Hoàn Thành!

Bạn đã deploy thành công:
- ✅ Backend API
- ✅ SQL Server Database
- ✅ Angular Frontend

**Truy cập ngay:**
- Frontend: http://localhost:8080
- API Swagger: http://localhost:5000/swagger/index.html


