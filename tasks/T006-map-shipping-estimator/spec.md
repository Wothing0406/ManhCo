# Đặc tả nhiệm vụ — T006 — Địa giới 3 cấp VN, Bản đồ Leaflet/OSM & Ship Thái Nguyên

## Vấn đề và kết quả mong muốn

Khách chọn Tỉnh/Huyện/Xã VN, kéo ghim trên bản đồ OSM/Leaflet thực tế và xem phí ship ước tính từ Đồng Thịnh (Thái Nguyên).

## Phạm vi

- **Trong phạm vi:** `src/components/map/DeliveryMapPicker.tsx, src/server/services/shipping.service.ts, src/app/api/shipping/estimate/route.ts`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Khách B2C, Khách B2B
- **Tài liệu chuẩn:** `docs/01-product/05-dat-hang-ban-do-va-ship.md, docs/02-engineering/03-hop-dong-api.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Khách chọn địa giới 3 cấp hoặc bấm GPS và kéo ghim trên Leaflet | Bản đồ flyTo đúng vị trí và cập nhật tọa độ lat/lng thật | TC-01 |
| AC-02 | Gọi POST /api/shipping/estimate cho khổ gọn (width <= 65cm) vs hàng dài may đo (width > 65cm) | Trả khoảng cách từ Hub Đồng Thịnh (OSRM + Haversine fallback), phân loại STANDARD_PARCEL vs BULKY_LONG và ghi chú 'Chờ chủ xưởng / ĐVVC xác nhận phí ship thực tế' | TC-02 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
