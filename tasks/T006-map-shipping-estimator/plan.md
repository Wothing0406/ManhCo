# Kế hoạch thực hiện — T006 — Địa giới 3 cấp VN, Bản đồ Leaflet/OSM & Ship Thái Nguyên

## Điểm bắt đầu

- Phụ thuộc: T001
- Tài liệu cần mở: `docs/01-product/05-dat-hang-ban-do-va-ship.md, docs/02-engineering/03-hop-dong-api.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Chuẩn bị JSON địa giới hành chính 3 cấp VN + DeliveryMapPicker.tsx (dynamic import tránh SSR error Leaflet) | Map render sạch không lỗi hydration | [x] |
| 2 | Viết shipping.service.ts (đọc origin_hub từ DB, gọi OSRM + fallback Haversine) | Unit test shipping PASS | [x] |
| 3 | Nối API POST /api/shipping/estimate với Zod validation | TC-01, TC-02 PASS | [x] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
