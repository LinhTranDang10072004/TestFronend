#!/bin/bash
# deploy-docker.sh - Script tự động deploy với Docker

set -e  # Exit on error

echo "=========================================="
echo "  Docker Deployment Script"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
ANGULAR_DIR="frontend"
API_DIR="backend"
DIST_DIR="dist"
COMPOSE_FILE="docker-compose.yml"

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

print_success "Docker is installed"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

print_success "Docker Compose is installed"

# Step 1: Build Angular
echo ""
echo "Step 1: Building Angular Frontend..."
echo "-----------------------------------"

if [ ! -d "$ANGULAR_DIR" ]; then
    print_error "Angular directory not found: $ANGULAR_DIR"
    exit 1
fi

cd "$ANGULAR_DIR"

# Install dependencies
if [ ! -d "node_modules" ]; then
    print_warning "Installing Angular dependencies..."
    npm install
else
    print_success "Dependencies already installed"
fi

# Build production
print_warning "Building Angular production..."
ng build --configuration production

if [ $? -eq 0 ]; then
    print_success "Angular build successful!"
else
    print_error "Angular build failed!"
    exit 1
fi

cd ..

# Step 2: Build Docker images
echo ""
echo "Step 2: Building Docker Images..."
echo "-----------------------------------"

print_warning "Building Docker images..."
docker-compose build

if [ $? -eq 0 ]; then
    print_success "Docker images built successfully!"
else
    print_error "Docker build failed!"
    exit 1
fi

# Step 3: Stop existing containers
echo ""
echo "Step 3: Stopping Existing Containers..."
echo "-----------------------------------"

print_warning "Stopping existing containers..."
docker-compose down

print_success "Containers stopped"

# Step 4: Start containers
echo ""
echo "Step 4: Starting Containers..."
echo "-----------------------------------"

print_warning "Starting containers..."
docker-compose up -d

if [ $? -eq 0 ]; then
    print_success "Containers started successfully!"
else
    print_error "Failed to start containers!"
    exit 1
fi

# Step 5: Wait for services to be ready
echo ""
echo "Step 5: Waiting for Services..."
echo "-----------------------------------"

print_warning "Waiting for services to be ready..."
sleep 10

# Check API health
print_warning "Checking API health..."
for i in {1..30}; do
    if curl -f http://localhost:5000/health &> /dev/null; then
        print_success "API is healthy!"
        break
    fi
    if [ $i -eq 30 ]; then
        print_warning "API health check timeout (may still be starting)"
    else
        sleep 2
    fi
done

# Step 6: Show status
echo ""
echo "Step 6: Deployment Status"
echo "-----------------------------------"

echo ""
print_success "Deployment completed!"
echo ""
echo "Container Status:"
docker-compose ps

echo ""
echo "Services:"
echo "  - API: http://localhost:5000"
echo "  - SQL Server: localhost:1433"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f api"
echo ""
echo "To stop services:"
echo "  docker-compose down"
echo ""

