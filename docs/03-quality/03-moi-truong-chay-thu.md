# 03. Hướng Dẫn Môi Trường Chạy Thử (Local & Docker Runbook)

## 1. Yêu Cầu Môi Trường
- Node.js `>= 20.x`
- Docker & Docker Compose (để chạy PostgreSQL local sạch sẽ)
- Python `>= 3.10` (chỉ dùng chạy `scripts/check_docs_links.py` & `scripts/check_task_records.py`, không phụ thuộc thư viện ngoài)

## 2. Biến Môi Trường Mẫu (`.env.example`)
*(Sẽ tạo chi tiết ở `T001` — tuyệt đối không commit `.env` thật.)*
- `DATABASE_URL` — Chuỗi kết nối PostgreSQL
- `ADMIN_JWT_SECRET` — Chuỗi bí mật ký JWT Admin (tối thiểu 32 ký tự)
- `APP_BASE_URL` — URL gốc để sinh QR Hộ chiếu số và Magic Link
- `STORAGE_DRIVER` — `local` (dev) hoặc `s3` / `supabase` (production)
- `OSRM_BASE_URL` — Mặc định `https://router.project-osrm.org` (có Haversine fallback)

## 3. Lệnh Kiểm Chứng Chuẩn Trước Khi Bàn Giao Task
```bash
npm run typecheck
npm run lint
npm run test
python scripts/check_docs_links.py
python scripts/check_task_records.py
```

*(Lưu ý cho tính năng **Cam thực tế (`getUserMedia`)** trên điện thoại thật: trình duyệt yêu cầu ngữ cảnh bảo mật **HTTPS** hoặc `localhost`. Khi test trên điện thoại qua mạng LAN ở bước `T005`, cần dùng HTTPS tunnel hoặc deploy preview.)*
