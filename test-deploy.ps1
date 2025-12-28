# test-deploy.ps1 - Script test deployment nhanh

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Deployment Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Docker
Write-Host "Step 1: Checking Docker..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    Write-Host "✓ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker is not running. Please start Docker Desktop!" -ForegroundColor Red
    exit 1
}

# Step 2: Check if Angular is built
Write-Host ""
Write-Host "Step 2: Checking Angular build..." -ForegroundColor Yellow
if (Test-Path "dist\baitapfronend\index.html") {
    Write-Host "✓ Angular build found in dist/baitapfronend/" -ForegroundColor Green
} else {
    Write-Host "⚠ Angular not built yet. Building now..." -ForegroundColor Yellow
    Write-Host "Running: ng build --configuration production" -ForegroundColor Gray
    
    if (-not (Test-Path "node_modules")) {
        Write-Host "Installing dependencies..." -ForegroundColor Gray
        npm install
    }
    
    ng build --configuration production
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Angular build successful!" -ForegroundColor Green
    } else {
        Write-Host "✗ Angular build failed!" -ForegroundColor Red
        exit 1
    }
}

# Step 3: Check docker-compose.yml
Write-Host ""
Write-Host "Step 3: Checking docker-compose.yml..." -ForegroundColor Yellow
if (Test-Path "docker-compose.yml") {
    Write-Host "✓ docker-compose.yml found" -ForegroundColor Green
} else {
    Write-Host "✗ docker-compose.yml not found!" -ForegroundColor Red
    exit 1
}

# Step 4: Stop existing containers
Write-Host ""
Write-Host "Step 4: Stopping existing containers..." -ForegroundColor Yellow
docker-compose down 2>$null
Write-Host "✓ Containers stopped" -ForegroundColor Green

# Step 5: Start containers
Write-Host ""
Write-Host "Step 5: Starting containers..." -ForegroundColor Yellow
docker-compose up -d --build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Containers started!" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to start containers!" -ForegroundColor Red
    Write-Host "Check logs: docker-compose logs" -ForegroundColor Yellow
    exit 1
}

# Step 6: Wait and check
Write-Host ""
Write-Host "Step 6: Waiting for services..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deployment Status" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

docker-compose ps

Write-Host ""
Write-Host "Services:" -ForegroundColor Yellow
Write-Host "  Angular App: http://localhost" -ForegroundColor White
Write-Host "  API (if running): http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "To view logs:" -ForegroundColor Yellow
Write-Host "  docker-compose logs -f" -ForegroundColor Gray
Write-Host ""
Write-Host "To stop:" -ForegroundColor Yellow
Write-Host "  docker-compose down" -ForegroundColor Gray
Write-Host ""

