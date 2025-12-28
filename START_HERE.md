# 🎯 BẮT ĐẦU TỪ ĐÂY - Hướng Dẫn Deploy

## 👋 Chào Bạn!

Bạn đang muốn deploy Angular app với Docker? Đây là hướng dẫn **ĐƠN GIẢN NHẤT** để bắt đầu!

---

## 📚 Chọn Hướng Dẫn Phù Hợp

### 🚀 Nếu Bạn Muốn Deploy NHANH (5 phút)
👉 **Đọc file: `QUICK_START.md`**

### 📖 Nếu Bạn Muốn Hướng Dẫn CHI TIẾT TỪNG BƯỚC
👉 **Đọc file: `STEP_BY_STEP_DEPLOY.md`**

### 🐳 Nếu Bạn Muốn Hiểu Về Docker Deployment
👉 **Đọc file: `DOCKER_DEPLOYMENT.md`**

### 📝 Nếu Bạn Muốn Deploy Không Dùng Docker
👉 **Đọc file: `DEPLOYMENT_GUIDE.md`**

---

## ⚡ Quick Start (3 Bước)

### 1️⃣ Build Angular
```bash
npm install
ng build --configuration production
```

### 2️⃣ Start Docker
```bash
docker-compose up -d
```

### 3️⃣ Mở Browser
```
http://localhost
```

**Xong! 🎉**

---

## ❓ Bạn Cần Gì?

### ✅ Đã Có:
- [x] Docker Desktop
- [x] Node.js
- [x] Angular CLI
- [x] Project code

### ❓ Chưa Có:
- [ ] .NET API Backend → Xem `STEP_BY_STEP_DEPLOY.md` phần "Tình Huống B"
- [ ] SQL Server → Sẽ tự động tạo với Docker
- [ ] Domain name → Deploy local trước, domain sau

---

## 🆘 Gặp Lỗi?

1. **Docker không chạy?**
   - Mở Docker Desktop
   - Đợi Docker khởi động
   - Thử lại

2. **Port 80 đã được dùng?**
   - Đổi port trong `docker-compose.yml`: `"8080:80"`
   - Truy cập: `http://localhost:8080`

3. **Angular build lỗi?**
   - Chạy: `npm install`
   - Chạy lại: `ng build --configuration production`

4. **Container không start?**
   - Xem logs: `docker-compose logs`
   - Kiểm tra: `docker ps -a`

---

## 📞 Cần Giúp Đỡ?

1. Đọc `STEP_BY_STEP_DEPLOY.md` - Hướng dẫn chi tiết nhất
2. Check logs: `docker-compose logs -f`
3. Kiểm tra containers: `docker ps`

---

## 🎯 Mục Tiêu Cuối Cùng

Sau khi deploy xong, bạn sẽ có:
- ✅ Angular app chạy tại `http://localhost`
- ✅ .NET API chạy tại `http://localhost:5000` (nếu có)
- ✅ SQL Server chạy tại `localhost:1433` (nếu có)

---

**Bắt đầu ngay: Đọc `QUICK_START.md` hoặc `STEP_BY_STEP_DEPLOY.md`! 🚀**

