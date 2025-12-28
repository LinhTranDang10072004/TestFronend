# ✅ BƯỚC TIẾP THEO - Deploy Angular

## 🎉 Build Đã Thành Công!

Build Angular đã hoàn thành! Files nằm trong: `dist/baitapfronend/`

---

## 🚀 BƯỚC TIẾP THEO: Deploy Với Docker

### Bước 1: Kiểm Tra Build Output

```bash
# Kiểm tra files đã build
dir dist\baitapfronend
```

Bạn sẽ thấy:
- ✅ index.html
- ✅ main.[hash].js
- ✅ styles.[hash].css
- ✅ assets/

---

### Bước 2: Start Docker Container

```bash
# Start Nginx container để serve Angular
docker-compose up -d
```

**Kết quả mong đợi:**
```
Creating network "baitapfronend_app-network" ... done
Creating your-angular-app ... done
```

---

### Bước 3: Kiểm Tra Containers

```bash
# Xem containers đang chạy
docker ps
```

Bạn sẽ thấy:
```
CONTAINER ID   IMAGE          STATUS
xxx            nginx:alpine   Up
```

---

### Bước 4: Kiểm Tra Logs

```bash
# Xem logs của Nginx
docker-compose logs nginx

# Hoặc xem real-time
docker-compose logs -f nginx
```

---

### Bước 5: Mở Browser và Test

Mở browser và truy cập:

**Angular Frontend:**
```
http://localhost:8080
```

**Swagger API (trực tiếp, độc lập):**
```
http://localhost:7086/swagger/index.html
```

**Kết quả mong đợi:**
- ✅ Angular app hiển thị tại `http://localhost:8080`
- ✅ Swagger UI chạy độc lập tại `http://localhost:7086/swagger/index.html`
- ✅ Có thể login/register
- ✅ API calls hoạt động

---

## 🔧 Nếu Gặp Lỗi

### Lỗi: Port 80 đã được dùng

**Giải pháp:** Đổi port trong `docker-compose.yml`:

```yaml
ports:
  - "8080:80"  # Dùng http://localhost:8080
```

Sau đó:
```bash
docker-compose down
docker-compose up -d
```

### Lỗi: Container không start

**Giải pháp:**
```bash
# Xem logs chi tiết
docker-compose logs nginx

# Kiểm tra dist folder
dir dist\baitapfronend

# Restart
docker-compose restart nginx
```

### Lỗi: Angular không hiển thị

**Giải pháp:**
```bash
# Kiểm tra volume mount
docker inspect your-angular-app

# Kiểm tra nginx config
docker exec your-angular-app cat /etc/nginx/nginx.conf
```

---

## 📋 Checklist

- [x] ✅ Build Angular thành công
- [ ] ⏳ Docker container đang chạy
- [ ] ⏳ Angular app hiển thị tại http://localhost
- [ ] ⏳ API calls hoạt động

---

## 🎯 Sau Khi Deploy Thành Công

Bạn sẽ có:
- ✅ Angular app chạy tại: `http://localhost:8080`
- ✅ Swagger UI (độc lập): `http://localhost:7086/swagger/index.html`
- ✅ API endpoint: `http://localhost:7086/api`
- ✅ SQL Server: `localhost:1433`
- ✅ Có thể test toàn bộ ứng dụng

---

## 🛑 Dừng Services

```bash
# Stop containers
docker-compose down
```

---

## 🔄 Update và Redeploy

Khi có thay đổi code:

```bash
# 1. Build lại
ng build --configuration production

# 2. Restart container
docker-compose restart nginx
```

---

**Bây giờ chạy: `docker-compose up -d` để deploy! 🚀**

