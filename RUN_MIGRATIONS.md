# 🔧 Chạy Migrations cho Database

## Vấn Đề

Database `Like68DB` đã được tạo nhưng chưa có tables. Cần chạy Entity Framework migrations để tạo schema.

## Giải Pháp

### Bước 1: Đảm Bảo SQL Server Đang Chạy

```powershell
docker-compose ps sqlserver
```

Kết quả phải là `Up` và `healthy`.

### Bước 2: Chạy Migrations

**Từ máy của bạn (cần có .NET SDK):**

```powershell
# Di chuyển đến thư mục backend project
cd ..\Batap\Batap

# Chạy migrations
dotnet ef database update --connection "Server=localhost,1433;Database=Like68DB;User Id=sa;Password=123;TrustServerCertificate=True;Encrypt=True;"
```

**Hoặc nếu backend project ở vị trí khác:**

```powershell
# Tìm đường dẫn đến project có DbContext
cd <đường-dẫn-đến-backend-project>

# Chạy migrations
dotnet ef database update --connection "Server=localhost,1433;Database=Like68DB;User Id=sa;Password=123;TrustServerCertificate=True;Encrypt=True;"
```

### Bước 3: Kiểm Tra

Sau khi migrations chạy xong, kiểm tra:

```powershell
# Kiểm tra tables đã được tạo
docker exec your-sqlserver /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "123" -C -Q "USE Like68DB; SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';"
```

### Bước 4: Restart API

```powershell
docker-compose restart api
```

## Lưu Ý

- Đảm bảo bạn có .NET SDK cài đặt trên máy
- Connection string phải khớp với cấu hình trong `docker-compose.yml`
- Password SQL Server là `123` (đã được set trong init script)

## Nếu Không Có .NET SDK

Nếu bạn không có .NET SDK trên máy, bạn có thể:

1. **Cài đặt .NET SDK**: https://dotnet.microsoft.com/download
2. **Hoặc chạy migrations từ một container khác có .NET SDK**

