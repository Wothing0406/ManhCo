# Kế hoạch thực hiện — T001 — Foundation, Docker, Prisma 10 bảng, Clean Arch & Admin Auth

## Điểm bắt đầu

- Phụ thuộc: Không
- Tài liệu cần mở: `docs/00-start/04-cau-truc-repo.md, docs/02-engineering/01-kien-truc.md, docs/02-engineering/02-du-lieu-sql.md, docs/03-quality/03-moi-truong-chay-thu.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Khởi tạo Next.js TypeScript + Tailwind Heritage Tokens + fonts tiếng Việt | App chạy dev, lint/typecheck pass | [x] |
| 2 | Viết docker-compose.yml, multi-stage Dockerfile & .env.example | Postgres container chạy healthy | [x] |
| 3 | Viết prisma/schema.prisma (10 bảng) + migration + seed.ts (không fake xưởng/đơn) | Migrate & seed chạy idempotent | [x] |
| 4 | Xây tầng Clean Architecture (ApiResponse, Zod helper, Auth JWT Admin, /api/health) | TC-01..TC-03 PASS | [x] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
