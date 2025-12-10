# 🚀 Hướng dẫn Push Code lên GitHub

## ⚠️ Bước 0: Cài đặt Git (Nếu chưa có)

1. **Tải Git**: https://git-scm.com/download/win
2. **Cài đặt**: Chạy file .exe và chọn "Next" với các tùy chọn mặc định
3. **Mở lại CMD/Terminal** sau khi cài xong

## ✅ Cách 1: Dùng Script Tự Động (Dễ nhất)

1. **Double-click** file `push_to_github.bat` trong thư mục `LessonAI_backend`
2. Script sẽ tự động:
   - Kiểm tra Git đã cài chưa
   - Khởi tạo Git repository
   - Add tất cả files
   - Commit
   - Push lên GitHub

## 📝 Cách 2: Chạy Lệnh Thủ Công

Mở CMD/Terminal và chạy từng lệnh:

```cmd
cd "C:\Odoo Space\Odoo Material\odoo\LessonAI_backend"

# Kiểm tra Git đã cài chưa
git --version

# Khởi tạo Git (nếu chưa có)
git init

# Thêm tất cả files
git add .

# Commit
git commit -m "Initial commit: GiaoAnAI Backend - Fullstack React + Express application"

# Kết nối với GitHub
git remote add origin https://github.com/Anh21-Hoang/-LessonAI_backend.git

# Đổi tên branch thành main
git branch -M main

# Push lên GitHub
git push -u origin main
```

## 🔐 Xác thực với GitHub

Khi push, GitHub có thể yêu cầu xác thực:

### Option 1: Personal Access Token (Khuyến nghị)

1. Tạo token tại: https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Chọn quyền: **repo** (full control)
4. Copy token
5. Khi Git hỏi password, **paste token** (không phải password GitHub)

### Option 2: GitHub CLI

```cmd
# Cài GitHub CLI (nếu chưa có)
winget install GitHub.cli

# Đăng nhập
gh auth login
```

## ✅ Kiểm tra kết quả

Sau khi push thành công, truy cập:
**https://github.com/Anh21-Hoang/-LessonAI_backend**

Bạn sẽ thấy:
- ✅ Tất cả code files
- ✅ README.md
- ✅ Documentation files
- ✅ .gitignore
- ❌ KHÔNG có `.env` (bảo mật)
- ❌ KHÔNG có `node_modules/`

## 🔄 Cập nhật code sau này

Khi có thay đổi code:

```cmd
cd "C:\Odoo Space\Odoo Material\odoo\LessonAI_backend"

# Xem các file đã thay đổi
git status

# Thêm các file đã thay đổi
git add .

# Commit với message mô tả
git commit -m "Mô tả thay đổi của bạn"

# Push lên GitHub
git push
```

## 🐛 Xử lý lỗi

### Lỗi: "fatal: not a git repository"
**Giải pháp**: Chạy `git init` trước

### Lỗi: "remote origin already exists"
**Giải pháp**: 
```cmd
git remote remove origin
git remote add origin https://github.com/Anh21-Hoang/-LessonAI_backend.git
```

### Lỗi: "Authentication failed"
**Giải pháp**: Dùng Personal Access Token thay vì password

### Lỗi: "Permission denied"
**Giải pháp**: Kiểm tra bạn có quyền truy cập repository không

