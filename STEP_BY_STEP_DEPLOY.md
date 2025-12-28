# 🚀 Hướng Dẫn Deploy Từng Bước - Chi Tiết

## 📋 Checklist Trước Khi Bắt Đầu

- [ ] Đã cài Docker Desktop (Windows) hoặc Docker Engine (Linux)
- [ ] Đã cài Node.js và Angular CLI
- [ ] Đã có .NET API backend (hoặc sẽ deploy API sau)
- [ ] Đã có SQL Server database (hoặc sẽ dùng Docker SQL Server)

---

## BƯỚC 1: Kiểm Tra Môi Trường

### 1.1. Kiểm Tra Docker

Mở **Command Prompt** hoặc **PowerShell** và chạy:

```bash
docker --version
docker-compose --version
```

**Kết quả mong đợi:**
```
Docker version 20.10.x
docker-compose version 1.29.x
```

**Nếu chưa có Docker:**
- Windows: Download [Docker Desktop](https://www.docker.com/products/docker-desktop)
- Cài đặt và khởi động lại máy

### 1.2. Kiểm Tra Node.js và Angular

```bash
node --version
npm --version
ng version
```

**Kết quả mong đợi:**
```
v18.x.x hoặc cao hơn
9.x.x hoặc cao hơn
Angular CLI: 17.x.x
```

**Nếu chưa có:**
```bash
# Cài Node.js từ https://nodejs.org/
# Sau đó cài Angular CLI
npm install -g @angular/cli
```

---

## BƯỚC 2: Chuẩn Bị Project

### 2.1. Kiểm Tra Cấu Trúc Project

Project của bạn hiện tại:
```
baitapfronend/
├── src/              # Angular source code
├── angular.json
├── package.json
├── Dockerfile        # ✅ Đã có
├── docker-compose.yml # ✅ Đã có
└── ...
```

### 2.2. Cập Nhật Environment File

Tạo hoặc cập nhật file: `src/environments/environment.prod.ts`

```typescript
export const environment = {
  production: true,
  apiUrl: 'http://localhost:5000/api'  // Hoặc URL API của bạn
};
```

**Lưu ý:** 
- Nếu API chạy trên Docker (port 5000), dùng: `http://localhost:5000/api`
- Nếu API deploy riêng, dùng URL thực tế: `https://api.your-domain.com/api`

---

## BƯỚC 3: Build Angular Frontend

### 3.1. Cài Dependencies (Nếu Chưa Có)

```bash
# Đảm bảo đang ở thư mục root của project
cd C:\Users\letha\OneDrive\Documents\HongQuan\baitapfronend

# Cài dependencies
npm install
```

### 3.2. Build Production

```bash
# Build Angular với production mode
ng build --configuration production
```

**Kết quả:**
- Files sẽ được tạo trong thư mục `dist/baitapfronend/`
- Nếu thành công, bạn sẽ thấy: `✔ Browser application bundle generation complete.`

### 3.3. Kiểm Tra Output

```bash
# Kiểm tra thư mục dist
dir dist\baitapfronend
```

Bạn sẽ thấy:
```
dist/baitapfronend/
├── index.html
├── main.[hash].js
├── styles.[hash].css
└── assets/
```

---

## BƯỚC 4: Chuẩn Bị .NET API Backend

### Tình Huống A: Bạn Đã Có Backend Riêng

Nếu backend nằm ở thư mục khác (ví dụ: `../backend`):

**4.1. Cập Nhật Dockerfile:**

```dockerfile
# Thay đổi context và paths
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy từ thư mục backend
COPY ["../backend/YourApi.csproj", "./"]
RUN dotnet restore "YourApi.csproj"

COPY ../backend/. .
# ... rest of Dockerfile
```

**4.2. Cập Nhật docker-compose.yml:**

```yaml
services:
  api:
    build:
      context: ../backend  # Đường dẫn đến backend
      dockerfile: Dockerfile
```

### Tình Huống B: Chưa Có Backend Hoặc Backend Ở Đâu Đó

**Option 1: Tạm thời comment API service trong docker-compose.yml**

```yaml
services:
  # api:
  #   build:
  #     context: .
  #     dockerfile: Dockerfile
  #   ...

  sqlserver:
    # ... SQL Server config

  nginx:
    # ... Nginx config
```

**Option 2: Deploy chỉ Angular trước, API deploy sau**

---

## BƯỚC 5: Cập Nhật Docker Configuration

### 5.1. Cập Nhật Dockerfile (Nếu Cần)

Nếu backend nằm ở thư mục khác, tạo Dockerfile mới:

**Dockerfile** (nếu backend ở `../backend`):

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj từ backend folder
COPY ["../backend/*.csproj", "./"]
RUN dotnet restore

# Copy toàn bộ backend code
COPY ../backend/. .

# Build và publish
RUN dotnet build -c Release -o /app/build
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

EXPOSE 80
ENV ASPNETCORE_URLS=http://+:80
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "YourApi.dll"]
```

### 5.2. Cập Nhật docker-compose.yml

**Nếu không có backend, sửa docker-compose.yml:**

```yaml
version: '3.8'

services:
  # Comment API service nếu chưa có
  # api:
  #   build:
  #     context: .
  #     dockerfile: Dockerfile
  #   container_name: your-api
  #   ports:
  #     - "5000:80"
  #   environment:
  #     - ASPNETCORE_ENVIRONMENT=Production
  #   networks:
  #     - app-network

  # SQL Server (nếu cần)
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: your-sqlserver
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrong@Password123
      - MSSQL_PID=Express
    ports:
      - "1433:1433"
    volumes:
      - sqlserver-data:/var/opt/mssql
    networks:
      - app-network
    restart: unless-stopped

  # Nginx cho Angular
  nginx:
    image: nginx:alpine
    container_name: your-angular-app
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./dist/baitapfronend:/usr/share/nginx/html:ro
    networks:
      - app-network
    restart: unless-stopped

volumes:
  sqlserver-data:

networks:
  app-network:
    driver: bridge
```

---

## BƯỚC 6: Deploy Với Docker

### 6.1. Build Docker Images

```bash
# Build images
docker-compose build
```

**Lưu ý:** Nếu có lỗi về backend, comment API service trong docker-compose.yml trước.

### 6.2. Start Containers

```bash
# Start tất cả services
docker-compose up -d
```

**Kết quả:**
```
Creating network "baitapfronend_app-network" ... done
Creating your-sqlserver ... done
Creating your-angular-app ... done
```

### 6.3. Kiểm Tra Containers Đang Chạy

```bash
# Xem containers
docker ps
```

Bạn sẽ thấy:
```
CONTAINER ID   IMAGE                    STATUS
xxx            nginx:alpine            Up
xxx            mcr.microsoft.com/...    Up
```

### 6.4. Kiểm Tra Logs

```bash
# Xem logs của tất cả services
docker-compose logs

# Xem logs của nginx
docker-compose logs nginx

# Xem logs real-time
docker-compose logs -f nginx
```

---

## BƯỚC 7: Test Deployment

### 7.1. Test Angular App

Mở browser và truy cập:
```
http://localhost
```

**Kết quả mong đợi:**
- Trang Angular hiển thị
- Không có lỗi trong console

### 7.2. Test API (Nếu Có)

```bash
# Test API endpoint
curl http://localhost:5000/api/health

# Hoặc mở browser
http://localhost:5000/api/health
```

### 7.3. Test SQL Server (Nếu Có)

```bash
# Connect vào SQL Server container
docker exec -it your-sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P YourStrong@Password123 \
  -Q "SELECT @@VERSION"
```

---

## BƯỚC 8: Troubleshooting

### Lỗi 1: Port Đã Được Sử Dụng

**Lỗi:**
```
Error: bind: address already in use
```

**Giải pháp:**
```bash
# Tìm process đang dùng port
netstat -ano | findstr :80
netstat -ano | findstr :5000

# Hoặc đổi port trong docker-compose.yml
ports:
  - "8080:80"  # Thay vì 80:80
```

### Lỗi 2: Angular Build Failed

**Lỗi:**
```
Error: Cannot find module '...'
```

**Giải pháp:**
```bash
# Xóa node_modules và reinstall
rm -rf node_modules package-lock.json
npm install
ng build --configuration production
```

### Lỗi 3: Docker Build Failed

**Lỗi:**
```
Error: COPY failed: file not found
```

**Giải pháp:**
- Kiểm tra đường dẫn trong Dockerfile
- Đảm bảo file tồn tại
- Nếu không có backend, comment API service

### Lỗi 4: Nginx Không Hiển Thị Angular

**Lỗi:** Trang trắng hoặc 404

**Giải pháp:**
```bash
# Kiểm tra volume mount
docker-compose logs nginx

# Kiểm tra dist folder
dir dist\baitapfronend

# Update nginx.conf nếu cần
```

---

## BƯỚC 9: Deploy Lên Production Server

### 9.1. Copy Files Lên Server

**Windows Server:**
```powershell
# Copy project lên server
xcopy /E /I /Y "C:\path\to\project" "\\server\C$\Deploy\project"
```

**Linux Server:**
```bash
# SCP files
scp -r ./project user@server:/var/www/project
```

### 9.2. Trên Server

```bash
# SSH vào server
ssh user@server

# Navigate to project
cd /var/www/project

# Build Angular
cd frontend
npm install
ng build --configuration production
cd ..

# Start Docker
docker-compose up -d --build
```

---

## 📝 Quick Commands Reference

### Build và Deploy

```bash
# 1. Build Angular
ng build --configuration production

# 2. Build Docker images
docker-compose build

# 3. Start containers
docker-compose up -d

# 4. Xem logs
docker-compose logs -f

# 5. Stop containers
docker-compose down

# 6. Restart
docker-compose restart
```

### Kiểm Tra

```bash
# Containers
docker ps

# Images
docker images

# Logs
docker-compose logs

# Network
docker network ls
```

### Clean Up

```bash
# Stop và xóa containers
docker-compose down

# Xóa images
docker rmi your-api nginx:alpine

# Xóa volumes (cẩn thận - mất data)
docker-compose down -v
```

---

## ✅ Checklist Hoàn Thành

- [ ] Docker đã cài và chạy
- [ ] Angular build thành công
- [ ] Docker images build thành công
- [ ] Containers đang chạy
- [ ] Angular app hiển thị tại http://localhost
- [ ] API hoạt động (nếu có)
- [ ] SQL Server kết nối được (nếu có)
- [ ] Logs không có lỗi

---

## 🎯 Next Steps

1. **Nếu chưa có backend:**
   - Tạo .NET API project
   - Update Dockerfile và docker-compose.yml
   - Deploy API

2. **Production:**
   - Setup domain name
   - Configure SSL/HTTPS
   - Setup reverse proxy
   - Configure firewall

3. **Monitoring:**
   - Setup logging
   - Setup monitoring tools
   - Setup backup

---

**Chúc bạn deploy thành công! 🚀**

Nếu gặp lỗi, hãy check logs: `docker-compose logs -f`

