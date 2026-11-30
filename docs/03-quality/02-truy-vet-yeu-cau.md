# 02. Ma Trận Truy Vết Yêu Cầu (`AC <-> TC`)

| Yêu cầu Cốt lõi (Requirement) | Mã AC | Test Case kiểm chứng (TC) | Task |
|---|---|---|---|
| Studio render vật liệu thật không dùng AI (`image_89d1fc.jpg`) | `AC-STUDIO-01` | Canvas render đủ nan ngang + cột chỉ dọc, 0 request tới AI API bên ngoài | `T003` |
| Chuyển ảnh khách thành Stencil nét đơn sắc client-side | `AC-STUDIO-02` | Upload JPG/PNG trên trình duyệt -> xuất stencil trong suốt không gọi server AI | `T004` |
| Tính đúng bảng đếm nan `slat_rle_json` & giá tham khảo | `AC-RLE-01` | Unit test 88/176/352 nan + tổng số nan đầu vào bằng tổng `count` trong RLE | `T004` |
| Mở Cam thực tế ướm phong cảnh + fallback khi từ chối quyền | `AC-CAM-01` | Cho phép cam -> hiện video + overlay kéo thả + chụp PNG; Từ chối cam -> mở upload ảnh tường | `T005` |
| Bản đồ OSM/Leaflet ghim tọa độ & tính ship từ Đồng Thịnh | `AC-SHIP-01` | Ghim map -> tính `distance_km`, tách `STANDARD_PARCEL` (`21x30`/`40x60`) vs `BULKY_LONG` (`80x120`) | `T006` |
| Mọi giá hiển thị là *Giá ước tính tham khảo* | `AC-QUOTE-01` | Kiểm DOM trang `/studio` & `/order/[id]` có nhãn *"Giá ước tính tham khảo"* | `T007` |
| Admin tạo xưởng Thái Nguyên & bật/tắt nguyên liệu | `AC-ADM-01` | Admin tạo xưởng thật (kèm tuổi nghề) -> hiện trên trang chủ; tắt màu nan -> ẩn trên Studio | `T008` |
| Sinh Ảnh Phiếu Lệnh PNG 1 trang & Magic Link không mật khẩu | `AC-OPS-01` | Gán xưởng -> xuất PNG `1080x1920` hợp lệ + mở Magic Link xem không cần login | `T009`, `T010` |
| Nghệ nhân bấm 1 chạm báo giá / từ chối qua Magic Link | `AC-ART-01` | Nhập giá & ngày -> trạng thái nhảy `WORKSHOP_QUOTED`; token sai -> báo lỗi an toàn | `T010` |
| Kích hoạt QR Hộ chiếu số & đánh giá ACID cập nhật uy tín xưởng | `AC-QR-01` | Kích hoạt QR -> `completed_orders_count +1`; gửi review khi `DELIVERED` -> cập nhật `rating_avg` | `T011` |
