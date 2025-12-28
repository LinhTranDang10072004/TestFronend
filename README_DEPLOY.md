# 📖 Hướng Dẫn Deploy - Đọc File Này Đầu Tiên!

## 🎯 Bạn Muốn Làm Gì?

### ✅ Tôi Muốn Deploy NHANH (5 phút)
👉 **Chạy script:** `.\test-deploy.ps1`  
👉 **Hoặc đọc:** `QUICK_START.md`

### ✅ Tôi Muốn Hiểu TỪNG BƯỚC
👉 **Đọc:** `STEP_BY_STEP_DEPLOY.md`

### ✅ Tôi Muốn Deploy Với Docker
👉 **Đọc:** `DOCKER_DEPLOYMENT.md`

---

## 🚀 Cách Nhanh Nhất (Windows)

### Mở PowerShell và chạy:

```powershell
# Chạy script tự động
.\test-deploy.ps1
```

**Script sẽ tự động:**
1. ✅ Kiểm tra Docker
2. ✅ Build Angular (nếu chưa build)
3. ✅ Start Docker containers
4. ✅ Hiển thị status

**Sau đó mở browser:** `http://localhost`

---

## 📋 Checklist Trước Khi Deploy

- [ ] **Docker Desktop đã cài và đang chạy**
  - Mở Docker Desktop
  - Đợi icon Docker ở system tray chuyển sang màu xanh
  - Test: `docker ps`

- [ ] **Node.js đã cài**
  - Test: `node --version`
  - Nếu chưa có: Download từ https://nodejs.org/

- [ ] **Angular CLI đã cài**
  - Test: `ng version`
  - Nếu chưa có: `npm install -g @angular/cli`

---

## 🎬 Bắt Đầu Deploy

### Option 1: Dùng Script (Khuyên Dùng)

```powershell
.\test-deploy.ps1
```

### Option 2: Làm Thủ Công

```powershell
# 1. Build Angular
ng build --configuration production

# 2. Start Docker
docker-compose up -d

# 3. Mở browser
# http://localhost
```

---

## 📁 Cấu Trúc Files

```
baitapfronend/
├── START_HERE.md              ← Đọc file này đầu tiên!
├── QUICK_START.md             ← Deploy nhanh 5 phút
├── STEP_BY_STEP_DEPLOY.md     ← Hướng dẫn chi tiết
├── DOCKER_DEPLOYMENT.md       ← Docker deployment guide
├── test-deploy.ps1            ← Script tự động (Windows)
├── deploy-docker.ps1          ← Script deploy đầy đủ
├── docker-compose.yml         ← Docker configuration
├── Dockerfile                  ← Dockerfile cho API
└── nginx.conf                 ← Nginx config
```

---

## ❓ Câu Hỏi Thường Gặp

### Q: Tôi chưa có .NET API backend?
**A:** Không sao! Chỉ deploy Angular trước:
- Comment API service trong `docker-compose.yml`
- Chỉ chạy Nginx container
- API deploy sau

### Q: Port 80 đã được dùng?
**A:** Đổi port trong `docker-compose.yml`:
```yaml
ports:
  - "8080:80"  # Dùng http://localhost:8080
```

### Q: Docker build lỗi?
**A:** 
- Nếu chưa có backend: Comment API service
- Nếu có backend: Kiểm tra đường dẫn trong Dockerfile

### Q: Angular không hiển thị?
**A:**
- Kiểm tra: `dir dist\baitapfronend`
- Xem logs: `docker-compose logs nginx`
- Kiểm tra nginx.conf

---

## 🆘 Gặp Lỗi?

1. **Đọc logs:**
   ```powershell
   docker-compose logs -f
   ```

2. **Kiểm tra containers:**
   ```powershell
   docker ps
   docker ps -a  # Xem cả containers đã stop
   ```

3. **Restart:**
   ```powershell
   docker-compose down
   docker-compose up -d
   ```

---

## ✅ Sau Khi Deploy Thành Công

Bạn sẽ có:
- ✅ Angular app tại: `http://localhost`
- ✅ API tại: `http://localhost:5000` (nếu có)
- ✅ SQL Server tại: `localhost:1433` (nếu có)

---

## 🎯 Next Steps

1. **Test app:** Mở `http://localhost`
2. **Check logs:** `docker-compose logs -f`
3. **Deploy production:** Xem `DEPLOYMENT_GUIDE.md`

---

**Bắt đầu ngay: Chạy `.\test-deploy.ps1` hoặc đọc `QUICK_START.md`! 🚀**

