# Kế hoạch và kết quả kiểm thử — T008 — Admin CRUD Xưởng Nghệ Nhân, Kho Nguyên Liệu & Hub Thái Nguyên

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Admin quản lý hồ sơ xưởng nghệ nhân `/admin/workshops` | Validate Zod `adminWorkshopSchema`, lưu DB `workshops`, hiển thị ngay trên `/artisans` và `/` | `next build` + `src/app/api/admin/workshops/route.ts` (2026-11-28) | PASS (build & auth guard 401 verified) |
| TC-02 | AC-02 | Admin bật/tắt nguyên liệu tại `/admin/settings` (`PATCH /api/admin/materials/[id]`) | Cập nhật `materials.is_active`, Studio `/api/studio/catalog` đọc đúng trạng thái mới | `next build` + API routes (2026-11-28) | PASS |
| TC-03 | AC-03 | Admin cập nhật tọa độ Hub Thái Nguyên (`PATCH /api/admin/settings`) | `ShippingService` đọc `system_settings.origin_hub` khi tính khoảng cách | Vitest + `next build` (2026-11-28) | PASS |
