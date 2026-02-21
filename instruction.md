# Hướng dẫn chạy dự án Vietnam Salary Calculator 2026 tại máy cá nhân (Local)

Để chạy dự án này trên máy tính của bạn, hãy làm theo các bước sau:

### 1. Yêu cầu hệ thống

- **Node.js**: Phiên bản 20 trở lên.
- **PostgreSQL**: Một cơ sở dữ liệu Postgres đang chạy (bạn có thể dùng Docker hoặc cài đặt trực tiếp).

### 2. Cài đặt Dependencies

Mở terminal tại thư mục gốc của dự án và chạy:

```bash
npm install
```

### 3. Cấu hình biến môi trường

Tạo một file tên là `.env` tại thư mục gốc và thêm các thông tin sau (thay đổi theo cấu hình Postgres của bạn):

```env
DATABASE_URL=postgres://username:password@localhost:5432/database_name
NODE_ENV=development
```

### 4. Khởi tạo Cơ sở dữ liệu

Chạy lệnh sau để đẩy cấu hình bảng (schema) vào database của bạn:

```bash
npm run db:push
```

### 5. Chạy ứng dụng

Dùng lệnh sau để khởi động cả Backend và Frontend (Vite) cùng lúc:

```bash
npm run dev
```

Sau khi chạy, bạn có thể truy cập ứng dụng tại địa chỉ: `http://localhost:5000`

---

**Lưu ý:** Dự án sử dụng cấu hình tích hợp của Replit, nên cổng mặc định là 5000 cho cả API và Giao diện.
