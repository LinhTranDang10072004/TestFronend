# Docker Deployment Guide - Angular + .NET API + SQL Server

## 📋 Mục Lục

1. [Tổng Quan](#tổng-quan)
2. [Yêu Cầu](#yêu-cầu)
3. [Cấu Trúc Project](#cấu-trúc-project)
4. [Build và Deploy](#build-và-deploy)
5. [Docker Commands](#docker-commands)
6. [Configuration](#configuration)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Tổng Quan

Kiến trúc deployment:
- **Angular Frontend**: Build static files và deploy riêng (IIS/Nginx/CDN)
- **.NET API**: Containerize với Docker
- **SQL Server**: Containerize với Docker (hoặc dùng SQL Server trên host)

**Lợi ích:**
- ✅ API chạy độc lập, dễ scale
- ✅ Angular deploy riêng, tối ưu performance
- ✅ Dễ quản lý và maintain
- ✅ Có thể deploy API lên bất kỳ server nào có Docker

---

## 📦 Yêu Cầu

### Development
- Docker Desktop (Windows/Mac) hoặc Docker Engine (Linux)
- Docker Compose
- .NET SDK 8.0 (để build)
- Node.js và Angular CLI (để build Angular)

### Production Server
- Docker Engine >= 20.10
- Docker Compose >= 2.0
- Nginx hoặc IIS (cho Angular)

---

## 📁 Cấu Trúc Project

```
project-root/
├── backend/                    # .NET API Project
│   ├── YourApi.csproj
│   ├── Program.cs
│   ├── appsettings.json
│   └── ...
├── frontend/                   # Angular Project
│   ├── src/
│   ├── angular.json
│   └── ...
├── Dockerfile                  # Dockerfile cho .NET API
├── docker-compose.yml          # Docker Compose configuration
├── .dockerignore              # Files to ignore in Docker build
├── nginx.conf                 # Nginx config (optional)
└── DOCKER_DEPLOYMENT.md       # This file
```

---

## 🚀 Build và Deploy

### Bước 1: Build Angular Frontend

```bash
# Navigate to Angular project
cd frontend

# Install dependencies
npm install

# Build production
ng build --configuration production

# Output sẽ ở: frontend/dist/
```

**Cấu hình environment.prod.ts:**

```typescript
export const environment = {
  production: true,
  apiUrl: 'http://your-api-domain.com/api'  // Hoặc https://api.your-domain.com/api
};
```

### Bước 2: Build và Run Docker Containers

```bash
# Navigate to project root (nơi có docker-compose.yml)
cd /path/to/project-root

# Build và start containers
docker-compose up -d --build

# Hoặc build riêng API
docker build -t your-api:latest -f Dockerfile ./backend

# Run API container
docker run -d \
  --name your-api \
  -p 5000:80 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  -e ConnectionStrings__DefaultConnection="Server=sqlserver;Database=YourDB;User Id=sa;Password=YourPassword;TrustServerCertificate=True;" \
  your-api:latest
```

### Bước 3: Deploy Angular Frontend

#### Option A: Deploy lên IIS (Windows)

```powershell
# Copy files từ dist/ vào IIS
xcopy /E /I /Y "frontend\dist\*" "C:\inetpub\wwwroot\YourApp"

# Configure web.config (xem DEPLOYMENT_GUIDE.md)
```

#### Option B: Deploy lên Nginx (Linux)

```bash
# Copy files
sudo cp -r frontend/dist/* /var/www/html/your-app/

# Configure Nginx (xem nginx.conf hoặc DEPLOYMENT_GUIDE.md)
sudo systemctl reload nginx
```

#### Option C: Sử dụng Docker Nginx (trong docker-compose.yml)

```bash
# Build Angular trước
cd frontend && ng build --configuration production && cd ..

# Copy dist vào thư mục root
cp -r frontend/dist/* ./dist/

# Start nginx container
docker-compose up -d nginx
```

---

## 🐳 Docker Commands

### Build và Run

```bash
# Build image
docker build -t your-api:latest -f Dockerfile ./backend

# Run container
docker run -d \
  --name your-api \
  -p 5000:80 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  your-api:latest

# Build và start với docker-compose
docker-compose up -d --build

# Rebuild chỉ API service
docker-compose build api
docker-compose up -d api
```

### Quản Lý Containers

```bash
# Xem containers đang chạy
docker ps

# Xem logs
docker logs your-api
docker logs -f your-api  # Follow logs

# Stop containers
docker-compose down

# Stop và xóa volumes
docker-compose down -v

# Restart service
docker-compose restart api

# Xem logs của tất cả services
docker-compose logs -f
```

### Database Management

```bash
# Connect vào SQL Server container
docker exec -it your-sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P YourStrong@Password123

# Backup database
docker exec your-sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P YourStrong@Password123 \
  -Q "BACKUP DATABASE YourDB TO DISK='/var/opt/mssql/backup/YourDB.bak'"

# Restore database
docker exec your-sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P YourStrong@Password123 \
  -Q "RESTORE DATABASE YourDB FROM DISK='/var/opt/mssql/backup/YourDB.bak'"
```

### Update và Redeploy

```bash
# Pull latest code
git pull

# Rebuild Angular
cd frontend && ng build --configuration production && cd ..

# Rebuild và restart API
docker-compose build api
docker-compose up -d api

# Hoặc full restart
docker-compose down
docker-compose up -d --build
```

---

## ⚙️ Configuration

### 1. Environment Variables

**docker-compose.yml:**

```yaml
services:
  api:
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=Server=sqlserver;Database=YourDB;User Id=sa;Password=YourPassword;TrustServerCertificate=True;
      - Jwt__Key=YourSecretKeyHere
      - Jwt__Issuer=YourIssuer
      - Jwt__Audience=YourAudience
      - Cors__AllowedOrigins__0=https://your-domain.com
      - Cors__AllowedOrigins__1=https://www.your-domain.com
```

**Hoặc sử dụng .env file:**

```bash
# .env
ASPNETCORE_ENVIRONMENT=Production
DB_PASSWORD=YourStrong@Password123
JWT_KEY=YourSecretKeyHere
API_PORT=5000
```

```yaml
# docker-compose.yml
services:
  api:
    env_file:
      - .env
```

### 2. CORS Configuration

**.NET API - Program.cs:**

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

app.UseCors("AllowAngularApp");
```

### 3. Network Configuration

**docker-compose.yml:**

```yaml
networks:
  app-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

### 4. Volume Mounts

```yaml
services:
  api:
    volumes:
      - ./logs:/app/logs
      - ./appsettings.Production.json:/app/appsettings.Production.json:ro
```

---

## 🔧 Production Deployment

### 1. Production Docker Compose

**docker-compose.prod.yml:**

```yaml
version: '3.8'

services:
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    image: your-api:latest
    container_name: your-api-prod
    ports:
      - "5000:80"
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=${DB_CONNECTION_STRING}
    restart: always
    networks:
      - app-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: your-sqlserver-prod
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=${DB_PASSWORD}
    ports:
      - "1433:1433"
    volumes:
      - sqlserver-data:/var/opt/mssql
    restart: always
    networks:
      - app-network

volumes:
  sqlserver-data:

networks:
  app-network:
    driver: bridge
```

**Deploy:**

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### 2. Reverse Proxy với Nginx

**Nginx config cho production:**

```nginx
# API Backend
upstream api_backend {
    server localhost:5000;
}

server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Angular Frontend
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    root /var/www/html/your-app;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 3. SSL/HTTPS

**Sử dụng Let's Encrypt:**

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com -d api.your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

**Update Nginx config với SSL:**

```nginx
server {
    listen 443 ssl http2;
    server_name api.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/api.your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.your-domain.com/privkey.pem;

    location / {
        proxy_pass http://api_backend;
        # ... proxy settings
    }
}
```

---

## 🔍 Troubleshooting

### 1. Container không start

```bash
# Check logs
docker logs your-api

# Check container status
docker ps -a

# Check docker-compose logs
docker-compose logs api
```

### 2. API không kết nối được SQL Server

```bash
# Check SQL Server container
docker logs your-sqlserver

# Test connection từ API container
docker exec your-api curl http://sqlserver:1433

# Check network
docker network inspect app-network
```

### 3. Port đã được sử dụng

```bash
# Check port usage
netstat -ano | findstr :5000  # Windows
lsof -i :5000                  # Linux/Mac

# Change port trong docker-compose.yml
ports:
  - "5001:80"  # Thay vì 5000:80
```

### 4. Build fails

```bash
# Clean build
docker-compose down
docker system prune -a
docker-compose build --no-cache

# Check Dockerfile syntax
docker build --no-cache -t test .
```

### 5. Angular không gọi được API

**Check:**
- CORS configuration trong API
- API URL trong environment.prod.ts
- Network connectivity
- Firewall rules

---

## 📝 Quick Reference

### Build và Deploy Script

**deploy-docker.sh:**

```bash
#!/bin/bash

echo "=== Docker Deployment ==="

# Build Angular
echo "Building Angular..."
cd frontend
npm install
ng build --configuration production
cd ..

# Build và start Docker containers
echo "Building Docker containers..."
docker-compose build

echo "Starting containers..."
docker-compose up -d

# Deploy Angular (nếu không dùng Docker Nginx)
echo "Deploying Angular..."
sudo cp -r frontend/dist/* /var/www/html/your-app/

echo "=== Deployment Complete ==="
docker-compose ps
```

**deploy-docker.ps1:**

```powershell
# deploy-docker.ps1
Write-Host "=== Docker Deployment ===" -ForegroundColor Cyan

# Build Angular
Write-Host "Building Angular..." -ForegroundColor Yellow
Set-Location frontend
npm install
ng build --configuration production
Set-Location ..

# Build và start Docker containers
Write-Host "Building Docker containers..." -ForegroundColor Yellow
docker-compose build

Write-Host "Starting containers..." -ForegroundColor Yellow
docker-compose up -d

# Deploy Angular
Write-Host "Deploying Angular..." -ForegroundColor Yellow
xcopy /E /I /Y "frontend\dist\*" "C:\inetpub\wwwroot\YourApp"

Write-Host "=== Deployment Complete ===" -ForegroundColor Green
docker-compose ps
```

---

## ✅ Checklist

- [ ] Build Angular production (`ng build --configuration production`)
- [ ] Build Docker image (`docker build`)
- [ ] Configure environment variables
- [ ] Setup SQL Server container
- [ ] Configure CORS
- [ ] Deploy Angular frontend
- [ ] Start Docker containers (`docker-compose up -d`)
- [ ] Test API endpoints
- [ ] Test Angular app
- [ ] Setup reverse proxy (Nginx/IIS)
- [ ] Configure SSL/HTTPS
- [ ] Setup monitoring (optional)
- [ ] Setup backup strategy

---

**Chúc bạn deploy thành công với Docker! 🐳🚀**

