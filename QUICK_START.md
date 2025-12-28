# ⚡ Quick Start - Deploy Nhanh

## 🎯 Mục Tiêu
Deploy Angular app với Docker trong **5 phút**

---

## 📋 Yêu Cầu
- ✅ Docker Desktop đã cài và chạy
- ✅ Node.js và Angular CLI đã cài

---

## 🚀 3 Bước Deploy

### Bước 1: Build Angular (2 phút)

```bash
# 1. Cài dependencies (nếu chưa có)
npm install

# 2. Build production
ng build --configuration production
```

**✅ Kết quả:** Files trong `dist/baitapfronend/`

---

### Bước 2: Cập Nhật docker-compose.yml (1 phút)

Mở `docker-compose.yml` và **comment API service** nếu chưa có backend:

```yaml
version: '3.8'

services:
  # Comment nếu chưa có backend
  # api:
  #   build:
  #     context: .
  #     dockerfile: Dockerfile
  #   ...

  # Chỉ giữ lại Nginx
  nginx:
    image: nginx:alpine
    container_name: your-angular-app
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./dist/baitapfronend:/usr/share/nginx/html:ro
    restart: unless-stopped
```

---

### Bước 3: Start Docker (2 phút)

```bash
# Start containers
docker-compose up -d

# Kiểm tra
docker ps
```

**✅ Kết quả:** Mở browser → `http://localhost` → Thấy Angular app!

---

## 🔍 Kiểm Tra

```bash
# Xem logs
docker-compose logs nginx

# Xem containers
docker ps

# Test
curl http://localhost
```

---

## 🛑 Dừng Services

```bash
docker-compose down
```

---

## ❓ Gặp Lỗi?

### Port 80 đã được dùng?
```yaml
# Đổi port trong docker-compose.yml
ports:
  - "8080:80"  # Dùng http://localhost:8080
```

### Angular không hiển thị?
```bash
# Kiểm tra dist folder
dir dist\baitapfronend

# Kiểm tra nginx logs
docker-compose logs nginx
```

### Docker không chạy?
- Mở Docker Desktop
- Đợi Docker khởi động xong
- Thử lại `docker ps`

---

**Xong! Angular app đã chạy trên Docker! 🎉**

