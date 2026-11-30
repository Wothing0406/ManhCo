# 01. Kiến Trúc Hệ Thống & Docker (Clean Architecture)

## 1. Mô Hình Modular Monolith Trên Next.js App Router
Toàn bộ ứng dụng chạy trong một codebase TypeScript thống nhất nhưng tách lớp nghiêm ngặt để dễ kiểm thử và mở rộng:

```text
HTTP Request
   │
   ▼
src/app/api/** (Route Handler)        -> Chỉ parse params/body, kiểm auth header, gọi Controller
   │
   ▼
src/server/controllers/**             -> Validate đầu vào bằng Zod, bắt lỗi domain -> ApiResponse chuẩn
   │
   ▼
src/server/services/**                -> Logic nghiệp vụ (RLE, Pricing, OSRM, PNG Zalo, QR, State Machine)
   │
   ▼
src/server/repositories/**            -> Prisma ORM thuần túy, select cột tối ưu, ACID transaction
   │
   ▼
PostgreSQL (Docker / Supabase) + Object Storage (S3/Supabase Storage/Local Vol)
```

## 2. Quy Chuẩn Backend Bắt Buộc
- **Validation ở rìa hệ thống:** 100% API `POST`/`PATCH`/`PUT` phải validate qua `Zod` schema; trả HTTP `400` hoặc `422` kèm chi tiết field lỗi nếu không hợp lệ.
- **Response Format Nhất Quán:**
  ```typescript
  export type ApiResponse<T> =
    | { success: true; data: T; error: null }
    | { success: false; data: null; error: { code: string; message: string; details?: unknown } };
  ```
- **HTTP Status Codes:** `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized), `403` (Forbidden), `404` (Not Found), `422` (Validation Error), `429` (Rate Limit), `500` (Internal Error).
- **Bảo vệ Admin:** JWT HttpOnly Cookie (`SameSite=Lax`, `Secure` ở production) với `password_hash` dùng `bcryptjs` / `argon2`.
- **Chống N+1 Query:** Mọi danh sách có quan hệ (`orders -> design, workshop`) dùng Prisma `include`/`select` hợp lý và cursor-based pagination (`take`, `cursor`).

## 3. Docker Multi-Stage & Network Isolation
- **`Dockerfile`:**
  1. Stage `deps`: `COPY package*.json ./` + `npm ci` (tận dụng build cache).
  2. Stage `builder`: `npx prisma generate` + `npm run build` (`output: "standalone"`).
  3. Stage `runner`: Image `node:20-alpine`, tạo user `nextjs` (`non-root`), chỉ copy `.next/standalone`, `.next/static`, `public/`, `prisma/`, cấu hình `HEALTHCHECK` gọi `GET /api/health`.
- **`docker-compose.yml`:**
  - `app` và `postgres` nằm trên `bridge` network nội bộ; chỉ expose port `3000` của `app` ra ngoài; biến môi trường nạp từ `.env`.
