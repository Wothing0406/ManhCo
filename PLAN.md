# PLAN.md — Tóm Tắt Lộ Trình Dự Án

> Bản chi tiết chuẩn nằm tại [docs/00-start/02-lo-trinh.md](docs/00-start/02-lo-trinh.md).

## Tổng Quan 6 Mốc Kiểm Chứng (M0 → M6)

1. **M0 — Docs & Task System (`[x]` Hoàn thành):** Khởi tạo [AGENTS.md](AGENTS.md), bộ [docs/](docs/README.md) phân tầng (`00-start`, `01-product`, `02-engineering`, `03-quality`), cấu trúc `tasks/T001..T012` và script kiểm chứng tự động.
2. **M1 — Foundation & DB (`T001`):** Dựng Next.js + Tailwind Heritage Classic + Docker Compose + PostgreSQL 10 bảng Prisma + Seed dữ liệu chuẩn + Clean Architecture + Admin Auth.
3. **M2 — Trang Chủ Di Sản & Uy Tín Nghệ Nhân (`T002`):** Trang chủ 5 khối trả lời *"Mành cọ là gì & làm được gì?"*, danh sách xưởng Thái Nguyên (tuổi nghề, sao, số đơn), đăng ký Workshop Đồng Thịnh.
4. **M3 — Studio Không AI & Cam Thực Tế (`T003`–`T005`):** Render vật liệu thật 0đ từ `image_89d1fc.jpg`, Photo-to-Stencil client-side, tính `slat_rle_json` + giá tham khảo, mở **Cam thực tế** (`getUserMedia` + fallback ảnh) ướm phong cảnh/tường & chụp lưu + WebAR 1:1.
5. **M4 — Đặt Hàng, Bản Đồ OSM & Ship Vùng Cao (`T006`–`T007`):** Địa giới 3 cấp VN, Bản đồ Leaflet/OSM, OSRM + Haversine từ Đồng Thịnh (Thái Nguyên), RFQ *"Giá ước tính tham khảo"* & trang `/track`.
6. **M5 — Admin Dashboard, Phiếu Zalo PNG & Magic Link (`T008`–`T010`):** Admin tạo xưởng, bật/tắt nguyên liệu, xuất **Ảnh Phiếu Lệnh PNG 1080x1920** gửi Zalo + **Magic Link không mật khẩu** 1 chạm báo giá + Admin nhập hộ.
7. **M6 — Hộ Chiếu Số QR, Đánh Giá & Kiểm Thử Thực Địa (`T011`–`T012`):** QR `/passport/[code]` kèm bảo quản chống mốc, đánh giá 1–5 sao ACID vào uy tín xưởng, E2E & Docker Release.
