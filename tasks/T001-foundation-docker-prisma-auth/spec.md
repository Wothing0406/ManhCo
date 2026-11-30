# Đặc tả nhiệm vụ — T001 — Foundation, Docker, Prisma 10 bảng, Clean Arch & Admin Auth

## Vấn đề và kết quả mong muốn

Khởi tạo ứng dụng Next.js + Tailwind Heritage Classic, Docker Compose Postgres, 10 bảng Prisma, Clean Architecture & Auth Admin + /api/health trả 200.

## Phạm vi

- **Trong phạm vi:** `package.json, Dockerfile, docker-compose.yml, .env.example, prisma/schema.prisma, prisma/seed.ts, src/server/**, src/app/api/health/route.ts`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Admin, Hệ thống
- **Tài liệu chuẩn:** `docs/00-start/04-cau-truc-repo.md, docs/02-engineering/01-kien-truc.md, docs/02-engineering/02-du-lieu-sql.md, docs/03-quality/03-moi-truong-chay-thu.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Chạy docker compose up postgres và prisma migrate deploy | Tạo đủ 15 bảng snake_case số nhiều (gồm cart_items, order_items, notification_logs, rate_limit_buckets, blocked_contacts) + index và seed chuẩn | TC-01 |
| AC-02 | Gọi GET /api/health & kiểm RateLimit + Security Headers | Health 200; request vượt ngưỡng rate-limit trả 429; response có đủ Security Headers chống clickjacking/MIME sniff | TC-02 |
| AC-03 | Gọi /api/admin/stats không có Cookie JWT Admin | Chặn với HTTP 401 theo chuẩn ApiResponse | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
