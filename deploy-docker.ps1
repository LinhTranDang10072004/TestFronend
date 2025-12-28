# deploy-docker.ps1 - PowerShell script để deploy với Docker

param(
    [switch]$SkipAngularBuild = $false,
    [switch]$SkipDockerBuild = $false
)

$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Docker Deployment Script" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$AngularDir = "frontend"
$ApiDir = "backend"
$DistDir = "dist"
$ComposeFile = "docker-compose.yml"

# Function to print colored messages
function Print-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Print-Warning {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

function Print-Error {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

# Check if Docker is installed
try {
    docker --version | Out-Null
    Print-Success "Docker is installed"
} catch {
    Print-Error "Docker is not installed. Please install Docker Desktop first."
    exit 1
}

# Check if Docker Compose is installed
try {
    docker compose version | Out-Null
    Print-Success "Docker Compose is installed"
} catch {
    try {
        docker-compose --version | Out-Null
        Print-Success "Docker Compose is installed"
    } catch {
        Print-Error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    }
}

# Step 1: Build Angular
if (-not $SkipAngularBuild) {
    Write-Host ""
    Write-Host "Step 1: Building Angular Frontend..." -ForegroundColor Cyan
    Write-Host "-----------------------------------" -ForegroundColor Cyan

    if (-not (Test-Path $AngularDir)) {
        Print-Error "Angular directory not found: $AngularDir"
        exit 1
    }

    Set-Location $AngularDir

    # Install dependencies
    if (-not (Test-Path "node_modules")) {
        Print-Warning "Installing Angular dependencies..."
        npm install
        if ($LASTEXITCODE -ne 0) {
            Print-Error "npm install failed!"
            exit 1
        }
    } else {
        Print-Success "Dependencies already installed"
    }

    # Build production
    Print-Warning "Building Angular production..."
    ng build --configuration production

    if ($LASTEXITCODE -eq 0) {
        Print-Success "Angular build successful!"
    } else {
        Print-Error "Angular build failed!"
        exit 1
    }

    Set-Location ..
} else {
    Print-Warning "Skipping Angular build"
}

# Step 2: Build Docker images
if (-not $SkipDockerBuild) {
    Write-Host ""
    Write-Host "Step 2: Building Docker Images..." -ForegroundColor Cyan
    Write-Host "-----------------------------------" -ForegroundColor Cyan

    Print-Warning "Building Docker images..."
    
    # Try docker compose first, fallback to docker-compose
    try {
        docker compose build
    } catch {
        docker-compose build
    }

    if ($LASTEXITCODE -eq 0) {
        Print-Success "Docker images built successfully!"
    } else {
        Print-Error "Docker build failed!"
        exit 1
    }
} else {
    Print-Warning "Skipping Docker build"
}

# Step 3: Stop existing containers
Write-Host ""
Write-Host "Step 3: Stopping Existing Containers..." -ForegroundColor Cyan
Write-Host "-----------------------------------" -ForegroundColor Cyan

Print-Warning "Stopping existing containers..."
try {
    docker compose down
} catch {
    docker-compose down
}

Print-Success "Containers stopped"

# Step 4: Start containers
Write-Host ""
Write-Host "Step 4: Starting Containers..." -ForegroundColor Cyan
Write-Host "-----------------------------------" -ForegroundColor Cyan

Print-Warning "Starting containers..."
try {
    docker compose up -d
} catch {
    docker-compose up -d
}

if ($LASTEXITCODE -eq 0) {
    Print-Success "Containers started successfully!"
} else {
    Print-Error "Failed to start containers!"
    exit 1
}

# Step 5: Wait for services
Write-Host ""
Write-Host "Step 5: Waiting for Services..." -ForegroundColor Cyan
Write-Host "-----------------------------------" -ForegroundColor Cyan

Print-Warning "Waiting for services to be ready..."
Start-Sleep -Seconds 10

# Check API health
Print-Warning "Checking API health..."
$maxRetries = 30
$retryCount = 0
$apiHealthy = $false

while ($retryCount -lt $maxRetries) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:7086/health" -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Print-Success "API is healthy!"
            $apiHealthy = $true
            break
        }
    } catch {
        # API not ready yet
    }
    $retryCount++
    Start-Sleep -Seconds 2
}

if (-not $apiHealthy) {
    Print-Warning "API health check timeout (may still be starting)"
}

# Step 6: Show status
Write-Host ""
Write-Host "Step 6: Deployment Status" -ForegroundColor Cyan
Write-Host "-----------------------------------" -ForegroundColor Cyan

Write-Host ""
Print-Success "Deployment completed!"
Write-Host ""

Write-Host "Container Status:" -ForegroundColor Yellow
try {
    docker compose ps
} catch {
    docker-compose ps
}

Write-Host ""
Write-Host "Services:" -ForegroundColor Yellow
Write-Host "  - API: http://localhost:7086"
Write-Host "  - Frontend: http://localhost:8080"
Write-Host "  - SQL Server: localhost:1433"
Write-Host ""
Write-Host "To view logs:" -ForegroundColor Yellow
Write-Host "  docker compose logs -f api"
Write-Host ""
Write-Host "To stop services:" -ForegroundColor Yellow
Write-Host "  docker compose down"
Write-Host ""

