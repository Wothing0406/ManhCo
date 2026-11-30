# Lộ Trình Từ Docs Đến Sản Phẩm Thực Tế (`M0 -> M6`)

**Sản phẩm mục tiêu:** Web App Phygital **Mành Cọ Đồng Thịnh (Thái Nguyên)** chạy thật trên Next.js + PostgreSQL, thiết kế Studio **Không cần AI**, có **Cam thực tế ướm phong cảnh**, bản đồ **OSM/Leaflet** tính phí ship từ Thái Nguyên, quy trình **Admin -> Zalo PNG / Magic Link** cho cô chú nghệ nhân và **Hộ chiếu số QR Code**.

Mỗi mốc là một **cổng kiểm chứng (Gate)** có bằng chứng test thật, không đếm phần trăm cảm tính.

---

## Các Mốc Triển Khai (Milestones)

| Mốc | Kết quả người dùng / Vận hành | Phụ thuộc | Cổng ra (Acceptance Gate) |
|---|---|---|---|
| **M0 — Docs & Task System** | Đủ tài liệu vai trò, kỹ thuật, chất lượng và `T001–T012` | Không | `check_docs_links.py` và `check_task_records.py` PASS. |
| **M1 — Foundation & DB** | Next.js + Docker + PostgreSQL + Prisma 10 bảng + Auth Admin + `/api/health` | M0 | `prisma migrate`, seed danh mục thật, `typecheck`, `lint`, health API 200. |
| **M2 — Trang chủ Di sản & Uy tín Xưởng** | Trang chủ 5 khối giải đáp *"Mành cọ là gì & làm được gì?"*, danh sách xưởng (tuổi nghề, sao, số đơn), đăng ký Workshop | M1, ảnh `image_89d1fc.jpg` | Responsive mobile/desktop, API `GET /api/workshops` cursor pagination thật. |
| **M3 — Studio Không AI & Cam Thực Tế** | Lắp ráp `react-konva` dùng texture thật từ `image_89d1fc.jpg` (0đ, 0 AI), Photo-to-Stencil client-side, mở **Cam thực tế** ướm lên tường/phong cảnh & chụp ảnh lưu | M1, `image_89d1fc.jpg` | Xuất `slat_rle_json` chuẩn từng hàng nan, Camera + fallback upload chạy trên mobile/desktop, `<model-viewer>` WebAR 1:1 (nếu có `.glb`). |
| **M4 — Đặt hàng, Map & Ship Vùng Cao** | Chọn địa giới 3 cấp VN, ghim bản đồ Leaflet/OSM, tính km từ Đồng Thịnh (OSRM + Haversine), gửi RFQ kèm *"Giá ước tính tham khảo"* & trang `/track` | M1, M3 | `POST /api/shipping/estimate` & `POST /api/orders` lưu DB thật, Zod validation chặn input sai. |
| **M5 — Admin, Phiếu Zalo PNG & Magic Link** | Admin tạo xưởng thật, điều phối đơn, xuất **Ảnh Phiếu Lệnh PNG 1080x1920** + **Magic Link không mật khẩu** chữ to 1 chạm nhận làm & báo giá | M4 | Test luồng trọn vẹn: Admin gán -> Sinh PNG -> Nghệ nhân bấm Magic Link -> Admin chốt giá gửi khách. |
| **M6 — Hộ chiếu QR, Đánh giá & Thực địa** | Kích hoạt `/passport/[code]` kèm QR + hướng dẫn bảo quản chống mốc, khách đánh giá sao cập nhật ACID vào uy tín xưởng | M5 | ACID transaction rating test PASS, E2E test toàn luồng, sẵn sàng mang lên Đồng Thịnh kết nối cô chú nghệ nhân. |

---

## Backlog Task Chi Tiết (`T001` – `T012`)

| ID | Tên thư mục Task | Lát cắt dọc | Mốc | Trạng thái |
|---|---|---|---|---|
| `T001` | [T001-foundation-docker-prisma-auth](../../tasks/T001-foundation-docker-prisma-auth/README.md) | Next.js, Tailwind Heritage Tokens, Docker Compose, 10 bảng Prisma, Seed, Clean Architecture, Admin Auth | M1 | `planned` |
| `T002` | [T002-heritage-landing-and-workshops](../../tasks/T002-heritage-landing-and-workshops/README.md) | Trang chủ 5 khối Di sản Đồng Thịnh, `GET /api/workshops` (tuổi nghề, đánh giá, số đơn), đăng ký Workshop | M2 | `planned` |
| `T003` | [T003-studio-procedural-material-engine](../../tasks/T003-studio-procedural-material-engine/README.md) | Studio `react-konva` Không AI: texture từ `image_89d1fc.jpg`, 3 khổ chuẩn, tô dải nan màu, sticker, chữ | M3 | `planned` |
| `T004` | [T004-photo-stencil-and-rle-pricing](../../tasks/T004-photo-stencil-and-rle-pricing/README.md) | Chuyển ảnh tải lên thành nét Stencil client-side, sinh `slat_rle_json`, tính giá tham khảo, `POST /api/studio/designs` | M3 | `planned` |
| `T005` | [T005-live-camera-scene-tryon-and-webar](../../tasks/T005-live-camera-scene-tryon-and-webar/README.md) | Mở Cam thực tế (`getUserMedia`) ướm phong cảnh/tường + fallback ảnh + chụp snapshot + `<model-viewer>` WebAR 1:1 | M3 | `planned` |
| `T006` | [T006-map-shipping-estimator](../../tasks/T006-map-shipping-estimator/README.md) | Địa giới 3 cấp VN, Bản đồ OSM/Leaflet ghim vị trí, `POST /api/shipping/estimate` (OSRM + Haversine từ Thái Nguyên) | M4 | `planned` |
| `T007` | [T007-order-quote-request-and-tracking](../../tasks/T007-order-quote-request-and-tracking/README.md) | Trang `/order/[designId]` (*Giá ước tính tham khảo*), `POST /api/orders`, trang tra cứu `/track` | M4 | `planned` |
| `T008` | [T008-admin-workshops-materials-settings](../../tasks/T008-admin-workshops-materials-settings/README.md) | Admin CRUD Xưởng nghệ nhân Đồng Thịnh, bật/tắt nguyên liệu Studio, cấu hình tọa độ Hub & biểu phí ship | M5 | `planned` |
| `T009` | [T009-production-sheet-png-and-order-assign](../../tasks/T009-production-sheet-png-and-order-assign/README.md) | Service sinh Ảnh Phiếu Lệnh PNG 1080x1920 cho Zalo + gán xưởng + tạo Magic Token | M5 | `planned` |
| `T010` | [T010-artisan-magic-link-and-quote-confirm](../../tasks/T010-artisan-magic-link-and-quote-confirm/README.md) | Giao diện Magic Link `/artisan/order/[token]` chữ to không mật khẩu, 1 chạm báo giá + Admin chốt giá hộ | M5 | `planned` |
| `T011` | [T011-digital-passport-qr-and-reviews](../../tasks/T011-digital-passport-qr-and-reviews/README.md) | Kích hoạt `/passport/[code]` + QR + bảo quản chống mốc, khách đánh giá 1–5 sao ACID cập nhật uy tín xưởng | M6 | `planned` |
| `T012` | [T012-e2e-verification-and-docker-release](../../tasks/T012-e2e-verification-and-docker-release/README.md) | Kiểm thử E2E toàn hệ thống, hardening bảo mật, verify Docker production build sẵn sàng thực địa | M6 | `planned` |
