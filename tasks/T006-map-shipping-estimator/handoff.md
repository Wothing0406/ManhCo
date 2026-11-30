# Bàn giao nhiệm vụ — T006 — Địa giới 3 cấp VN, Bản đồ Leaflet/OSM & Ship Thái Nguyên

- **Trạng thái cuối:** `done`
- **Đã làm:** Xây dựng danh mục 3 cấp Tỉnh/Huyện/Xã VN (`src/lib/vn-locations.ts`), validator chặn lệch tọa độ vùng (`isGeoDriftAcceptable`), bản đồ OpenStreetMap Leaflet tương tác (`DeliveryMapPicker.tsx` load dynamic `ssr: false`), và `ShippingService.estimate` (OSRM + Haversine fallback).
- **File/code/docs thay đổi:** `src/components/map/DeliveryMapPicker.tsx`, `src/app/cart/page.tsx`, `src/lib/vn-locations.ts`, `src/server/services/shipping.service.ts`, `src/app/api/shipping/estimate/route.ts`.
- **Test đã chạy:** Vitest integration test `tests/api-lifecycle.test.ts`, HTTP live `/api/shipping/estimate` (`OSRM`, `123.3 km`), `npm run build` (2026-11-28).
- **Test chưa chạy/giới hạn:** Chưa test tương tác click bản đồ trực tiếp trên Chromium headless (`T012`).
- **Rủi ro còn lại:** Nếu mạng trường thi offline, tile bản đồ OSM cần cache trình duyệt hoặc dùng chọn 3 cấp hành chính kết hợp nhập tọa độ mặc định tỉnh.
- **Điểm tiếp tục chính xác:** Mở `/cart` chọn *Gửi Ship tận nơi* để thử ghim bản đồ và tính khoảng cách.
