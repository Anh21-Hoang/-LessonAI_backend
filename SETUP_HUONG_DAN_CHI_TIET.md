# Hướng dẫn chi tiết triển khai GiaoAnAI (React + Express + Odoo)

Tài liệu này giúp bạn dựng lại website GiaoAnAI giống bản demo trong hình và kết nối với module Odoo `lesson_plan_gen`.

---

## 1. Chuẩn bị môi trường

| Thành phần | Yêu cầu |
|------------|---------|
| Hệ điều hành | Windows 10/11, macOS, Linux |
| Node.js     | ≥ 18.x (cài đặt từ https://nodejs.org) |
| PostgreSQL  | Dùng dịch vụ như Neon/Render hoặc bản cài local; cần chuỗi `DATABASE_URL` chuẩn Postgres |
| Git (tuỳ chọn) | Để quản lý mã |

**Sau khi cài Node.js** mở PowerShell mới và xác nhận:
```powershell
node -v
npm -v
```

---

## 2. Tạo file `.env`

Trong thư mục `LessonAI_backend`, tạo file `.env` (hoặc `.env.local`) với nội dung mẫu:

```
DATABASE_URL=postgresql://user:pass@host:5432/dbname
OPENAI_API_KEY=sk-xxxx
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
SESSION_SECRET=your-session-secret
SSO_SECRET_KEY=64-char-hex-string
ODOO_APP_URL=http://localhost:8069
ODOO_API_KEY=optional
```

> Ghi chú: `SSO_SECRET_KEY` phải giống giá trị trong Odoo system parameter `giaoai.sso_secret_key`.

---

## 3. Cài đặt dependencies

```powershell
cd "C:\Odoo Space\Odoo Material\odoo\LessonAI_backend"
npm install
```

Lệnh này tải toàn bộ package cho cả frontend và backend.

---

## 4. Khởi tạo cơ sở dữ liệu

Drizzle ORM sẽ tạo bảng dựa trên `shared/schema.ts`:

```powershell
npm run db:push
```

Nhớ đảm bảo `DATABASE_URL` trỏ đến Postgres đang hoạt động.

---

## 5. Chạy máy chủ phát triển

```powershell
npm run dev
```

- Frontend + backend chạy chung ở `http://localhost:5000`
- API nằm dưới `http://localhost:5000/api/*`
- Khi thay đổi mã, Vite tự reload.

---

## 6. Build & chạy production

```powershell
npm run build   # bundle frontend + backend
npm start       # chạy Express phục vụ dist/public
```

Deploy lên server tùy ý (PM2, Docker, Replit…).

---

## 7. Kết nối với Odoo

1. **Copy module** `custom-addons/lesson_plan_gen` vào addons của Odoo (nếu chưa).
2. **Cài đặt module** trong giao diện Apps.
3. **Cấu hình System Parameters** (Settings → Technical → Parameters → System Parameters):
   - `giaoai.app_url` = URL nơi website chạy (vd `http://localhost:5000`)
   - `giaoai.api_url` = `http://localhost:5000/api/odoo`
   - `giaoai.api_key` = API key bạn tạo ở bước admin
   - `giaoai.sso_secret_key` = giá trị trùng `.env`
4. **Tạo API key** tại trang `/admin/api-keys` hoặc gọi `POST /api/admin/api-keys`.
5. **Kiểm tra SSO**: vào menu “Lesson Plan Generator” trong Odoo → “🚀 Full App”. Ứng dụng phải mở trong iframe và tự đăng nhập.

---

## 8. Kiểm thử các tính năng chính

| Mục | Cách kiểm tra |
|-----|---------------|
| Landing page | Mở `http://localhost:5000` và so sánh với mockup |
| Đăng nhập | Sử dụng trang `/auth` hoặc đăng nhập tự động qua Odoo |
| Form tạo giáo án | Trang `/lesson-plans/new` (hoặc `lesson-plan-form`), điền đủ 10 bước |
| Sinh nội dung AI | Nhấn “Tạo giáo án” → kiểm tra status `generating` → `completed` |
| Quản lý chương trình | Trang `/programs`, tạo program/folder/document |
| Admin prompt/API key | Các trang `/admin`, `/admin/prompts`, `/admin/api-keys` |
| PDF/Slides | Truy cập trang kết quả `/lesson-plans/:id` xem tab preview |

---

## 9. Xử lý lỗi thường gặp

| Lỗi | Nguyên nhân | Cách khắc phục |
|-----|-------------|----------------|
| `npm` không nhận | Node chưa thêm vào PATH | Cài lại Node hoặc mở Powershell mới |
| `db:push` thất bại | Sai `DATABASE_URL` hoặc Postgres chưa mở | Kiểm tra chuỗi kết nối và quyền truy cập |
| 401 trong iframe Odoo | Sai `SSO_SECRET_KEY` hoặc token chưa lưu | Đồng bộ secret, kiểm tra LocalStorage `auth_token`, xem `/debug-auth` |
| Không gọi được OpenAI | Thiếu `OPENAI_API_KEY` | Thêm vào `.env` hoặc kiểm tra hạn mức |

---

## 10. Tài liệu liên quan

- `LessonAI_backend/README.md` – Tổng quan dự án
- `LessonAI_backend/CURSOR_INSTRUCTIONS.md` – Chi tiết cấu trúc mã
- `LessonAI_backend/FILES_FOR_CURSOR.md` – Danh sách file quan trọng
- `custom-addons/lesson_plan_gen/DOCUMENTATION.md` – Hướng dẫn module Odoo
- `custom-addons/lesson_plan_gen/TEST_SSO_NOW.md` – Các bước test SSO nhanh

---

Hoàn thành các bước trên bạn sẽ có website GiaoAnAI đầy đủ chức năng và đã liên kết với Odoo như mô tả trong hình. Nếu cần hướng dẫn thêm (ví dụ triển khai trên server thật, cấu hình HTTPS, hay debug cụ thể) hãy liên hệ để được hỗ trợ. 

