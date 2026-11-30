# TASKS.md — Bảng Tiến Độ Tổng Hợp (`T001` → `T012`)

> Mỗi mã task bên dưới tương ứng với một thư mục hồ sơ chi tiết trong `tasks/` gồm `README.md`, `spec.md`, `plan.md`, `tests.md`, `worklog.md`, `handoff.md`.

## Phase 0: Tài Sản Thực Tế (Chủ Dự Án)
- [x] Khởi tạo cấu trúc chuẩn MindClock (`AGENTS.md`, `docs/`, `tasks/`, `scripts/`)
- [ ] Chép ảnh mẫu mành cọ thật `image_89d1fc.jpg` vào [docs/assets/](docs/assets/README.md)
- [ ] Chuẩn bị 3 phôi 3D `.glb` tỷ lệ `1:1` (`21x30`, `40x60`, `80x120`) cho WebAR phụ trợ (hoặc tạo ở `T005`)

## Danh Sách Task Triển Khai

| ID | Nhiệm vụ | Mốc | Trạng thái | Hồ sơ chi tiết |
|---|---|---|---|---|
| `T001` | Foundation, Docker, Prisma 15 bảng (gồm Rate Limit, Blocklist & Outbox), Auth | M1 | `done` | [T001](tasks/T001-foundation-docker-prisma-auth/README.md) |
| `T002` | Trang chủ Di sản Đồng Thịnh, Thẻ Uy tín Xưởng & Workshop | M2 | `done` | [T002](tasks/T002-heritage-landing-and-workshops/README.md) |
| `T003` | Studio Konva Không AI (Procedural Texture từ `image_89d1fc.jpg`) | M3 | `done` | [T003](tasks/T003-studio-procedural-material-engine/README.md) |
| `T004` | Photo-to-Stencil client-side, `slat_rle_json` & Giá tham khảo | M3 | `done` | [T004](tasks/T004-photo-stencil-and-rle-pricing/README.md) |
| `T005` | Cam Thực Tế ướm phong cảnh (`getUserMedia` + fallback + WebAR) | M3 | `in_progress` | [T005](tasks/T005-live-camera-scene-tryon-and-webar/README.md) |
| `T006` | Địa giới 3 cấp VN, Bản đồ Leaflet/OSM & Ship Thái Nguyên | M4 | `done` | [T006](tasks/T006-map-shipping-estimator/README.md) |
| `T007` | Giỏ hàng không Login (`/cart`), Chọn xưởng theo tay nghề, 3 Hình thức nhận & `/track` | M4 | `in_progress` | [T007](tasks/T007-order-quote-request-and-tracking/README.md) |
| `T008` | Admin CRUD Xưởng Nghệ Nhân, Kho Nguyên Liệu & Cài đặt Hub | M5 | `done` | [T008](tasks/T008-admin-workshops-materials-settings/README.md) |
| `T009` | Sinh Ảnh Phiếu Lệnh PNG 1080x1920 Zalo & Điều phối Đơn | M5 | `in_progress` | [T009](tasks/T009-production-sheet-png-and-order-assign/README.md) |
| `T010` | Magic Link Nghệ Nhân (`/artisan/order/[token]`) & Chốt giá hộ | M5 | `in_progress` | [T010](tasks/T010-artisan-magic-link-and-quote-confirm/README.md) |
| `T011` | Hộ chiếu số QR (`/passport/[code]`) & Đánh giá ACID uy tín xưởng | M6 | `in_progress` | [T011](tasks/T011-digital-passport-qr-and-reviews/README.md) |
| `T012` | Kiểm thử E2E toàn hệ thống & Đóng gói Docker Release | M6 | `planned` | [T012](tasks/T012-e2e-verification-and-docker-release/README.md) |
