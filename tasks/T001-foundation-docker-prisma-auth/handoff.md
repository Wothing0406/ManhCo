# Bàn giao nhiệm vụ — T001 — Foundation, Docker, Prisma 15 bảng, Clean Arch & Admin Auth

- **Trạng thái cuối:** `done`
- **Đã làm:** Khởi tạo Next.js 15 + TypeScript + Tailwind Heritage Classic tokens + Google Fonts tiếng Việt; Docker Compose (`postgres:16-alpine` port `5439:5432` + `app` multi-stage non-root Dockerfile); Schema 15 bảng PostgreSQL (`prisma/schema.prisma`) + migration `20261128115323_init` + seed idempotent không tạo xưởng/đơn giả; tầng Clean Architecture (`Route -> Zod -> Service -> Repository`), `RateLimitService`, `jose` Admin JWT Auth, Security Headers, và `/api/health`.
- **File/code/docs thay đổi:** `package.json`, `Dockerfile`, `docker-compose.yml`, `.env.example`, `prisma/schema.prisma`, `prisma/seed.ts`, `src/server/**`, `src/app/api/**`, `next.config.ts`, `tailwind.config.ts`.
- **Test đã chạy:** `npm run typecheck`, `npm run lint`, `npm test` (4/4 pass), `npm run build` (28 static pages + APIs pass), live smoke test `/api/health` (200), `/api/admin/stats` (401), `/api/studio/catalog` (200).
- **Test chưa chạy/giới hạn:** Full Docker `app` container build & E2E multi-user load test thuộc `T012`.
- **Rủi ro còn lại:** Cổng host `5432` trên máy dev đã có dịch vụ khác chiếm nên compose map sang `5439:5432` (cấu hình qua `POSTGRES_HOST_PORT`).
- **Điểm tiếp tục chính xác:** Tiếp tục kiểm thử E2E trên UI thực tế trong `T012`.
