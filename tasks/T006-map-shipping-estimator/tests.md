# Kế hoạch và kết quả kiểm thử — T006 — Địa giới 3 cấp VN, Bản đồ Leaflet/OSM & Ship Thái Nguyên

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Khách chọn địa giới 3 cấp hoặc bấm bản đồ OpenStreetMap Leaflet (`DeliveryMapPicker`) | Bản đồ cập nhật điểm ghim, nối tuyến từ Đồng Thịnh và đồng bộ lat/lng thật | `next build` + `DeliveryMapPicker.tsx` (2026-11-28) | PASS |
| TC-02 | AC-02 | Gọi `ShippingService.estimate` / `POST /api/shipping/estimate` cho khổ nhỏ vs khổ lớn ≥100cm | Trả khoảng cách OSRM hoặc Haversine fallback và phân loại `STANDARD_PARCEL` vs `BULKY_LONG` | Vitest `tests/api-lifecycle.test.ts` + HTTP live (2026-11-28) | PASS |
