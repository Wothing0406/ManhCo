# Kế hoạch và kết quả kiểm thử — T001 — Foundation, Docker, Prisma 15 bảng, Clean Arch & Admin Auth

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Chạy docker compose up postgres và prisma migrate dev/deploy + seed | Tạo đủ 15 bảng snake_case số nhiều + index và seed thành công 3 khổ, 4 màu nan, 3 motif ATK, tọa độ hub Đồng Thịnh | Docker `postgres:16-alpine` + Prisma CLI (2026-11-28) | PASS (`20261128115323_init` & `seed.ts` exit 0) |
| TC-02 | AC-02 | Gọi GET /api/health & kiểm Security Headers | Trả 200 `{success:true, data:{status:"healthy", database:"connected"}}`, có `X-Frame-Options: DENY` & `X-Content-Type-Options: nosniff` | Live `next start` + Postgres (2026-11-28) | PASS (`HEALTH_STATUS=200`, headers verified) |
| TC-03 | AC-03 | Gọi /api/admin/stats không có Cookie JWT Admin | Chặn với HTTP 401 theo chuẩn ApiResponse | Live `next start` smoke verify (2026-11-28) | PASS (`ADMIN_UNAUTH_CODE=401`) |
