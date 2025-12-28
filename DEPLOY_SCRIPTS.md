# Deployment Scripts - Quick Reference

## 🚀 Quick Deploy Scripts

### Windows PowerShell Scripts

#### 1. Build Angular (build-angular.ps1)

```powershell
# build-angular.ps1
Write-Host "Building Angular application..." -ForegroundColor Green

# Navigate to Angular project
Set-Location "C:\path\to\angular\project"

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

# Build production
Write-Host "Building production..." -ForegroundColor Yellow
ng build --configuration production

# Check if build succeeded
if ($LASTEXITCODE -eq 0) {
    Write-Host "Build successful! Files in dist/" -ForegroundColor Green
} else {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}
```

#### 2. Build .NET API (build-api.ps1)

```powershell
# build-api.ps1
Write-Host "Building .NET API..." -ForegroundColor Green

# Navigate to API project
Set-Location "C:\path\to\api\project"

# Restore packages
Write-Host "Restoring packages..." -ForegroundColor Yellow
dotnet restore

# Build release
Write-Host "Building release..." -ForegroundColor Yellow
dotnet build --configuration Release

# Publish
Write-Host "Publishing..." -ForegroundColor Yellow
dotnet publish --configuration Release --output ./publish

if ($LASTEXITCODE -eq 0) {
    Write-Host "Publish successful! Files in publish/" -ForegroundColor Green
} else {
    Write-Host "Publish failed!" -ForegroundColor Red
    exit 1
}
```

#### 3. Deploy to IIS (deploy-iis.ps1)

```powershell
# deploy-iis.ps1
param(
    [string]$AngularPath = "C:\path\to\dist",
    [string]$ApiPath = "C:\path\to\publish",
    [string]$IisAngularPath = "C:\inetpub\wwwroot\YourApp",
    [string]$IisApiPath = "C:\inetpub\wwwroot\YourApi"
)

Write-Host "Deploying to IIS..." -ForegroundColor Green

# Stop IIS sites (optional)
Write-Host "Stopping IIS sites..." -ForegroundColor Yellow
Stop-WebSite -Name "YourApp" -ErrorAction SilentlyContinue
Stop-WebSite -Name "YourApi" -ErrorAction SilentlyContinue

# Backup existing files (optional)
$backupDate = Get-Date -Format "yyyyMMdd_HHmmss"
if (Test-Path $IisAngularPath) {
    Write-Host "Backing up Angular..." -ForegroundColor Yellow
    Copy-Item -Path $IisAngularPath -Destination "$IisAngularPath.backup.$backupDate" -Recurse
}

# Deploy Angular
Write-Host "Deploying Angular..." -ForegroundColor Yellow
if (Test-Path $IisAngularPath) {
    Remove-Item -Path $IisAngularPath\* -Recurse -Force
}
Copy-Item -Path "$AngularPath\*" -Destination $IisAngularPath -Recurse -Force

# Deploy API
Write-Host "Deploying API..." -ForegroundColor Yellow
if (Test-Path $IisApiPath) {
    Remove-Item -Path $IisApiPath\* -Recurse -Force
}
Copy-Item -Path "$ApiPath\*" -Destination $IisApiPath -Recurse -Force

# Set permissions
Write-Host "Setting permissions..." -ForegroundColor Yellow
icacls $IisAngularPath /grant "IIS_IUSRS:(OI)(CI)F" /T
icacls $IisApiPath /grant "IIS_IUSRS:(OI)(CI)F" /T

# Start IIS sites
Write-Host "Starting IIS sites..." -ForegroundColor Yellow
Start-WebSite -Name "YourApp"
Start-WebSite -Name "YourApi"

Write-Host "Deployment complete!" -ForegroundColor Green
```

#### 4. Full Deploy Script (full-deploy.ps1)

```powershell
# full-deploy.ps1
Write-Host "=== Full Deployment Script ===" -ForegroundColor Cyan

# Build Angular
& ".\build-angular.ps1"
if ($LASTEXITCODE -ne 0) { exit 1 }

# Build API
& ".\build-api.ps1"
if ($LASTEXITCODE -ne 0) { exit 1 }

# Deploy to IIS
& ".\deploy-iis.ps1"
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "=== Deployment Complete ===" -ForegroundColor Green
```

### Linux Bash Scripts

#### 1. Build Angular (build-angular.sh)

```bash
#!/bin/bash
# build-angular.sh

echo "Building Angular application..."

cd /path/to/angular/project

echo "Installing dependencies..."
npm install

echo "Building production..."
ng build --configuration production

if [ $? -eq 0 ]; then
    echo "Build successful! Files in dist/"
else
    echo "Build failed!"
    exit 1
fi
```

#### 2. Build .NET API (build-api.sh)

```bash
#!/bin/bash
# build-api.sh

echo "Building .NET API..."

cd /path/to/api/project

echo "Restoring packages..."
dotnet restore

echo "Building release..."
dotnet build --configuration Release

echo "Publishing..."
dotnet publish --configuration Release --output ./publish

if [ $? -eq 0 ]; then
    echo "Publish successful! Files in publish/"
else
    echo "Publish failed!"
    exit 1
fi
```

#### 3. Deploy Script (deploy.sh)

```bash
#!/bin/bash
# deploy.sh

ANGULAR_SOURCE="/path/to/dist"
API_SOURCE="/path/to/publish"
NGINX_WEB_ROOT="/var/www/html/your-app"
API_ROOT="/var/www/your-api"

echo "Deploying application..."

# Backup
BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
if [ -d "$NGINX_WEB_ROOT" ]; then
    echo "Backing up Angular..."
    cp -r $NGINX_WEB_ROOT "${NGINX_WEB_ROOT}.backup.${BACKUP_DATE}"
fi

# Deploy Angular
echo "Deploying Angular..."
sudo rm -rf $NGINX_WEB_ROOT/*
sudo cp -r $ANGULAR_SOURCE/* $NGINX_WEB_ROOT/
sudo chown -R www-data:www-data $NGINX_WEB_ROOT

# Deploy API
echo "Deploying API..."
sudo rm -rf $API_ROOT/*
sudo cp -r $API_SOURCE/* $API_ROOT/
sudo chown -R www-data:www-data $API_ROOT

# Restart services
echo "Restarting services..."
sudo systemctl restart nginx
sudo systemctl restart your-api

echo "Deployment complete!"
```

#### 4. Make Scripts Executable

```bash
chmod +x build-angular.sh
chmod +x build-api.sh
chmod +x deploy.sh
```

---

## 🔧 Configuration Files

### web.config for Angular (IIS)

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
    <httpProtocol>
      <customHeaders>
        <add name="X-Content-Type-Options" value="nosniff" />
        <add name="X-Frame-Options" value="DENY" />
        <add name="X-XSS-Protection" value="1; mode=block" />
      </customHeaders>
    </httpProtocol>
  </system.webServer>
</configuration>
```

### web.config for .NET API (IIS)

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
                  stdoutLogEnabled="true" 
                  stdoutLogFile=".\logs\stdout" 
                  hostingModel="inprocess">
        <environmentVariables>
          <environmentVariable name="ASPNETCORE_ENVIRONMENT" value="Production" />
        </environmentVariables>
      </aspNetCore>
    </system.webServer>
  </location>
</configuration>
```

### Nginx Configuration

```nginx
# Angular Frontend
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    root /var/www/html/your-app;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Angular routes
    location / {
        try_files $uri $uri/ /index.html;
    }
}

# .NET API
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

## 📋 Quick Commands Reference

### Angular
```bash
# Build
ng build --configuration production

# Build with custom output
ng build --configuration production --output-path=../dist

# Serve locally
ng serve --host 0.0.0.0 --port 4200
```

### .NET API
```bash
# Restore
dotnet restore

# Build
dotnet build --configuration Release

# Publish
dotnet publish --configuration Release --output ./publish

# Run locally
dotnet run --urls "http://localhost:5000"
```

### SQL Server
```bash
# Connect
sqlcmd -S localhost -U sa -P YourPassword

# Run script
sqlcmd -S localhost -d YourDB -i script.sql

# Backup
sqlcmd -S localhost -Q "BACKUP DATABASE YourDB TO DISK='C:\Backup.bak'"
```

### IIS
```powershell
# List sites
Get-WebSite

# Start site
Start-WebSite -Name "YourApp"

# Stop site
Stop-WebSite -Name "YourApp"

# Restart app pool
Restart-WebAppPool -Name "YourAppPool"
```

### Linux/Nginx
```bash
# Test Nginx config
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx

# Restart service
sudo systemctl restart your-api

# Check logs
sudo journalctl -u your-api -f
```

---

**Sử dụng các scripts này để tự động hóa quá trình deploy! 🚀**

