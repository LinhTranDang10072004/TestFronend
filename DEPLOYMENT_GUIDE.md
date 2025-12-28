# Hướng Dẫn Build và Deploy - Angular + .NET API + SQL Server

## 📋 Mục Lục

1. [Yêu Cầu Hệ Thống](#yêu-cầu-hệ-thống)
2. [Chuẩn Bị](#chuẩn-bị)
3. [Build Angular Frontend](#build-angular-frontend)
4. [Build .NET API Backend](#build-net-api-backend)
5. [Setup SQL Server Database](#setup-sql-server-database)
6. [Deploy lên Server](#deploy-lên-server)
7. [Configuration](#configuration)
8. [Troubleshooting](#troubleshooting)

---

## 🖥️ Yêu Cầu Hệ Thống

### Development Environment
- **Node.js** >= 18.x
- **Angular CLI** >= 17.x
- **.NET SDK** >= 8.0
- **SQL Server** >= 2019 (hoặc SQL Server Express)
- **Visual Studio 2022** (hoặc VS Code)

### Production Server
- **Windows Server** 2019/2022 (hoặc Windows 10/11)
- **IIS** >= 10.0
- **.NET Runtime** >= 8.0
- **SQL Server** (hoặc SQL Server Express)

---

## 📦 Chuẩn Bị

### 1. Kiểm Tra Dependencies

```bash
# Kiểm tra Node.js
node --version

# Kiểm tra Angular CLI
ng version

# Kiểm tra .NET SDK
dotnet --version

# Kiểm tra SQL Server
sqlcmd -S localhost -Q "SELECT @@VERSION"
```

### 2. Clone Repository

```bash
# Clone project
git clone <repository-url>
cd baitapfronend

# Install Angular dependencies
npm install

# Navigate to backend (nếu có)
cd ../backend
dotnet restore
```

---

## 🎨 Build Angular Frontend

### 1. Build Production

```bash
# Navigate to Angular project
cd src/app

# Build với production mode
ng build --configuration production

# Hoặc với custom output
ng build --configuration production --output-path=../dist
```

### 2. Build với Environment Variables

```bash
# Tạo file environment.prod.ts
# src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://your-api-domain.com/api'
};

# Build với production environment
ng build --configuration production
```

### 3. Optimize Build

```bash
# Build với optimization
ng build --configuration production --optimization

# Build với source maps (cho debugging)
ng build --configuration production --source-map

# Build với AOT (Ahead of Time compilation)
ng build --configuration production --aot
```

### 4. Output

Sau khi build, files sẽ nằm trong thư mục `dist/`:
```
dist/
├── index.html
├── main.[hash].js
├── polyfills.[hash].js
├── runtime.[hash].js
├── styles.[hash].css
└── assets/
```

---

## 🔧 Build .NET API Backend

### 1. Restore Dependencies

```bash
# Navigate to backend project
cd backend

# Restore NuGet packages
dotnet restore

# Hoặc restore và build
dotnet restore && dotnet build
```

### 2. Update Connection String

**appsettings.json** hoặc **appsettings.Production.json**:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=YourDB;User Id=sa;Password=YourPassword;TrustServerCertificate=True;"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "Jwt": {
    "Key": "YourSecretKeyHere",
    "Issuer": "YourIssuer",
    "Audience": "YourAudience"
  }
}
```

### 3. Build Production

```bash
# Build release version
dotnet build --configuration Release

# Publish cho production
dotnet publish --configuration Release --output ./publish

# Publish với self-contained (không cần .NET runtime trên server)
dotnet publish --configuration Release --output ./publish --self-contained false --runtime win-x64
```

### 4. Output

Files sẽ nằm trong thư mục `publish/`:
```
publish/
├── YourApi.dll
├── appsettings.json
├── appsettings.Production.json
├── web.config
└── ...
```

---

## 🗄️ Setup SQL Server Database

### 1. Tạo Database

```sql
-- Kết nối SQL Server
sqlcmd -S localhost -U sa -P YourPassword

-- Tạo database
CREATE DATABASE YourDatabaseName;
GO

USE YourDatabaseName;
GO

-- Tạo user (nếu cần)
CREATE LOGIN YourAppUser WITH PASSWORD = 'YourPassword';
CREATE USER YourAppUser FOR LOGIN YourAppUser;
ALTER ROLE db_owner ADD MEMBER YourAppUser;
GO
```

### 2. Chạy Migrations

```bash
# Navigate to backend
cd backend

# Update database với Entity Framework
dotnet ef database update

# Hoặc chạy SQL scripts thủ công
sqlcmd -S localhost -d YourDatabaseName -i migrations.sql
```

### 3. Backup Database (Optional)

```sql
-- Backup database
BACKUP DATABASE YourDatabaseName
TO DISK = 'C:\Backups\YourDatabaseName.bak'
WITH FORMAT, COMPRESSION;
GO
```

---

## 🚀 Deploy lên Server

### Option 1: Deploy lên IIS (Windows Server)

#### 1. Install IIS và .NET Runtime

```powershell
# Mở PowerShell as Administrator
# Install IIS
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole
Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServer
Enable-WindowsOptionalFeature -Online -FeatureName IIS-CommonHttpFeatures
Enable-WindowsOptionalFeature -Online -FeatureName IIS-HttpErrors
Enable-WindowsOptionalFeature -Online -FeatureName IIS-ApplicationInit

# Install .NET Hosting Bundle
# Download từ: https://dotnet.microsoft.com/download/dotnet/8.0
# Install: dotnet-hosting-8.0.x-win.exe
```

#### 2. Deploy Angular Frontend

```powershell
# Copy files từ dist/ vào IIS
# Tạo website mới trong IIS Manager
# Hoặc copy vào thư mục C:\inetpub\wwwroot\YourApp

# Copy files
xcopy /E /I /Y "C:\path\to\dist\*" "C:\inetpub\wwwroot\YourApp"

# Set permissions
icacls "C:\inetpub\wwwroot\YourApp" /grant "IIS_IUSRS:(OI)(CI)F" /T
```

**IIS Configuration:**

1. Mở **IIS Manager**
2. Tạo **New Website**:
   - Site name: `YourApp`
   - Physical path: `C:\inetpub\wwwroot\YourApp`
   - Binding: `http://your-domain.com:80`
3. Configure **web.config**:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="Angular Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/" />
        </rule>
      </rules>
    </rewrite>
    <staticContent>
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <mimeMap fileExtension=".woff" mimeType="application/font-woff" />
      <mimeMap fileExtension=".woff2" mimeType="application/font-woff2" />
    </staticContent>
  </system.webServer>
</configuration>
```

#### 3. Deploy .NET API

```powershell
# Copy files từ publish/ vào IIS
xcopy /E /I /Y "C:\path\to\publish\*" "C:\inetpub\wwwroot\YourApi"

# Set permissions
icacls "C:\inetpub\wwwroot\YourApi" /grant "IIS_IUSRS:(OI)(CI)F" /T
```

**IIS Configuration cho API:**

1. Tạo **New Application Pool**:
   - Name: `YourApiPool`
   - .NET CLR Version: **No Managed Code** (cho .NET Core/8)
   - Managed Pipeline Mode: **Integrated**
2. Tạo **New Website**:
   - Site name: `YourApi`
   - Application pool: `YourApiPool`
   - Physical path: `C:\inetpub\wwwroot\YourApi`
   - Binding: `http://your-api-domain.com:80` hoặc `https://api.your-domain.com:443`
3. Install **ASP.NET Core Module** (có trong .NET Hosting Bundle)

**web.config cho API:**

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <location path="." inheritInChildApplications="false">
    <system.webServer>
      <handlers>
        <add name="aspNetCore" path="*" verb="*" modules="AspNetCoreModuleV2" resourceType="Unspecified" />
      </handlers>
      <aspNetCore processPath="dotnet" 
                  arguments=".\YourApi.dll" 
                  stdoutLogEnabled="false" 
                  stdoutLogFile=".\logs\stdout" 
                  hostingModel="inprocess" />
    </system.webServer>
  </location>
</configuration>
```

### Option 2: Deploy lên Azure

#### 1. Deploy Angular lên Azure Static Web Apps

```bash
# Install Azure CLI
# Login
az login

# Create Static Web App
az staticwebapp create \
  --name YourApp \
  --resource-group YourResourceGroup \
  --sku Free \
  --location "East US"

# Deploy
az staticwebapp deploy \
  --name YourApp \
  --resource-group YourResourceGroup \
  --source-location dist \
  --app-location dist
```

#### 2. Deploy .NET API lên Azure App Service

```bash
# Create App Service Plan
az appservice plan create \
  --name YourAppServicePlan \
  --resource-group YourResourceGroup \
  --sku B1 \
  --is-linux

# Create Web App
az webapp create \
  --name YourApi \
  --resource-group YourResourceGroup \
  --plan YourAppServicePlan \
  --runtime "DOTNET|8.0"

# Deploy
az webapp deployment source config-zip \
  --resource-group YourResourceGroup \
  --name YourApi \
  --src publish.zip
```

#### 3. Setup Azure SQL Database

```bash
# Create SQL Server
az sql server create \
  --name YourSqlServer \
  --resource-group YourResourceGroup \
  --location "East US" \
  --admin-user YourAdmin \
  --admin-password YourPassword

# Create SQL Database
az sql db create \
  --resource-group YourResourceGroup \
  --server YourSqlServer \
  --name YourDatabase \
  --service-objective S0
```

### Option 3: Deploy lên VPS/Linux Server

#### 1. Setup Nginx cho Angular

```bash
# Install Nginx
sudo apt update
sudo apt install nginx

# Copy files
sudo cp -r dist/* /var/www/html/your-app/

# Configure Nginx
sudo nano /etc/nginx/sites-available/your-app
```

**Nginx Configuration:**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/your-app;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/your-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 2. Setup .NET API với Systemd

```bash
# Create service file
sudo nano /etc/systemd/system/your-api.service
```

**Service File:**

```ini
[Unit]
Description=Your .NET API
After=network.target

[Service]
Type=notify
ExecStart=/usr/bin/dotnet /var/www/your-api/YourApi.dll
Restart=always
RestartSec=10
KillSignal=SIGINT
SyslogIdentifier=your-api
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=DOTNET_PRINT_TELEMETRY_MESSAGE=false

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start service
sudo systemctl enable your-api
sudo systemctl start your-api
sudo systemctl status your-api
```

#### 3. Setup Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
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
```

---

## ⚙️ Configuration

### 1. Environment Variables

**Angular - environment.prod.ts:**

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.your-domain.com/api'
};
```

**.NET API - appsettings.Production.json:**

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=YourDB;User Id=sa;Password=YourPassword;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "YourProductionSecretKey",
    "Issuer": "https://api.your-domain.com",
    "Audience": "https://your-domain.com"
  },
  "Cors": {
    "AllowedOrigins": [
      "https://your-domain.com",
      "https://www.your-domain.com"
    ]
  }
}
```

### 2. CORS Configuration

**.NET API - Program.cs hoặc Startup.cs:**

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("https://your-domain.com", "https://www.your-domain.com")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

app.UseCors("AllowAngularApp");
```

### 3. SSL/HTTPS Configuration

**IIS - Install SSL Certificate:**

1. Mua SSL certificate hoặc dùng Let's Encrypt
2. Install certificate vào IIS
3. Configure HTTPS binding trong IIS Manager

**Nginx - SSL với Let's Encrypt:**

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## 🔍 Troubleshooting

### 1. Angular - 404 Errors

**Vấn đề:** Khi refresh page, bị 404.

**Giải pháp:** Configure URL rewriting trong IIS hoặc Nginx (đã có ở trên).

### 2. .NET API - 500 Errors

**Vấn đề:** API không chạy.

**Giải pháp:**

```bash
# Check logs
# IIS: C:\inetpub\logs\LogFiles\
# Linux: journalctl -u your-api -f

# Check permissions
icacls "C:\inetpub\wwwroot\YourApi" /grant "IIS_IUSRS:(OI)(CI)F" /T

# Check .NET runtime
dotnet --list-runtimes
```

### 3. SQL Server Connection Issues

**Vấn đề:** Không kết nối được database.

**Giải pháp:**

```sql
-- Enable SQL Server Authentication
EXEC xp_instance_regwrite N'HKEY_LOCAL_MACHINE', 
     N'Software\Microsoft\MSSQLServer\MSSQLServer', 
     N'LoginMode', REG_DWORD, 2;
GO

-- Enable TCP/IP
-- SQL Server Configuration Manager > SQL Server Network Configuration > Protocols > TCP/IP > Enable

-- Check firewall
-- Allow port 1433 (SQL Server default port)
```

### 4. CORS Errors

**Vấn đề:** CORS policy blocking requests.

**Giải pháp:** Check CORS configuration trong .NET API và ensure origins match.

### 5. Performance Issues

**Giải pháp:**

```bash
# Enable compression
# IIS: Enable Dynamic Compression và Static Compression
# Nginx: Add gzip configuration

# Enable caching
# Angular: Add cache headers
# Nginx: Configure cache headers
```

---

## 📝 Checklist Deploy

- [ ] Build Angular production (`ng build --configuration production`)
- [ ] Build .NET API release (`dotnet publish --configuration Release`)
- [ ] Setup SQL Server database
- [ ] Update connection strings
- [ ] Configure CORS
- [ ] Deploy Angular files
- [ ] Deploy .NET API files
- [ ] Configure IIS/Nginx
- [ ] Setup SSL/HTTPS
- [ ] Test API endpoints
- [ ] Test Angular app
- [ ] Check logs for errors
- [ ] Setup monitoring (optional)
- [ ] Setup backup (optional)

---

## 🔐 Security Best Practices

1. **Never commit secrets** - Use environment variables
2. **Use HTTPS** - Always use SSL certificates
3. **SQL Injection** - Use parameterized queries
4. **XSS Protection** - Angular sanitizes by default
5. **CORS** - Only allow trusted origins
6. **JWT Security** - Use strong keys, set expiration
7. **Firewall** - Only open necessary ports
8. **Updates** - Keep .NET, Angular, SQL Server updated

---

## 📚 Additional Resources

- [Angular Deployment](https://angular.io/guide/deployment)
- [.NET Deployment](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/)
- [IIS Configuration](https://learn.microsoft.com/en-us/iis/)
- [SQL Server Documentation](https://learn.microsoft.com/en-us/sql/)

---

**Chúc bạn deploy thành công! 🚀**

