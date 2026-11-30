# 03. Hợp Đồng API RESTful (Zod + ApiResponse)

Mọi endpoint tuân thủ format thống nhất: `{ "success": boolean, "data": T | null, "error": { "code": string, "message": string, "details"?: unknown } | null }`.

---

## 1. Public, Cart & Customer Endpoints (100% Không cần Login)
- `GET /api/health` → Kiểm tra kết nối app + `SELECT 1` PostgreSQL.
- `GET /api/workshops?minWidth=...&minHeight=...&needsStencil=...&cursor=...&limit=10` → Lấy danh sách xưởng `ACTIVE` kèm flag `is_skill_matched` (khớp tay nghề theo khổ & stencil trong giỏ hàng), `craft_years`, `rating_avg`, `completed_orders_count`.
- `GET /api/studio/catalog` → Lấy khổ mành, màu nan, sticker vector ATK Định Hóa đang `is_active = true` + giới hạn khung dệt + bảng giá tham khảo.
- `POST /api/studio/designs` → Lưu bản thiết kế (`size_code`, `width_cm`, `height_cm`, `canvas_state_json`, `procedural_preview`, `camera_mockup`); Server tính `slat_count`, `stitch_cols`, `slat_rle_json` & `estimated_craft_price` mẫu tham khảo.
- `GET / POST / PATCH / DELETE /api/cart` → Quản lý giỏ hàng gắn với cookie ẩn danh `guest_session_id` (thêm mẫu từ Studio, tăng giảm `quantity`, xóa item, tính tổng giá mẫu tham khảo).
- `POST /api/shipping/estimate` → Input Zod: `{ width_cm, height_cm, lat, lng }`. Tính khoảng cách từ `origin_hub` (OSRM + Haversine fallback), trả `{ distance_km, distance_source, shipping_tier, shipping_note }`.
- `POST /api/orders` → Tạo đơn từ `cart_item_ids[]` (hoặc 1 `design_id`), nhận `fulfillment_type` (`PICKUP_AT_WORKSHOP` | `DELIVERY_SHIP` | `WORKSHOP_EXPERIENCE_PICKUP`), `preferred_workshop_id`, địa chỉ/map (khi ship) hoặc `workshop_visit_date` (khi làm workshop), SĐT/Zalo. Chạy ACID transaction tạo `orders` + `order_items` + `order_events` + dọn `cart_items` đã đặt.
- `GET /api/orders/track?code=MC-261101&phone_last4=1234` → Tra cứu tiến độ đơn, từng item, báo giá chốt và lịch sử sự kiện.
- `POST /api/orders/track/review` → Khách ở đơn `DELIVERED` gửi đánh giá 1–5 sao (xác thực qua `order_code` + `phone_last4`) cập nhật ACID vào `workshop_reviews` & `workshops`.
- `GET /api/passports/[code]` → Trả thông tin Hộ chiếu số QR công khai (tác phẩm, hướng dẫn bảo quản chống mốc, hồ sơ xưởng, đánh giá).
- `POST /api/passports/[code]/reviews` → Khách quét QR trên đơn `DELIVERED` gửi đánh giá 1–5 sao cho xưởng trong ACID transaction.
- `POST /api/visit-requests` → Lưu yêu cầu trải nghiệm workshop 1 ngày làm nghệ nhân Đồng Thịnh.

## 2. Artisan Magic Link Endpoints (Không mật khẩu, Token Hash)
- `GET /api/artisan/orders/[token]` → Hash token bằng SHA-256 tra cứu `orders.artisan_magic_token_hash`, kiểm tra `magic_token_expires_at > now()`, trả dữ liệu tối giản: `order_code`, khổ mành, `slat_rle_json`, `procedural_preview_url`, `camera_mockup_url`, `customer_note`.
- `POST /api/artisan/orders/[token]/respond` → Input Zod: `{ action: "ACCEPT" | "REJECT", quoted_price?: number, lead_days?: number, reject_reason?: string }`. Cập nhật `WORKSHOP_QUOTED` hoặc trả về `QUOTE_REQUESTED` kèm log `order_events`.

## 3. Admin Endpoints (Yêu cầu Cookie JWT Admin hợp lệ)
- `POST /api/admin/auth/login` & `POST /api/admin/auth/logout`
- `GET /api/admin/stats` → Thống kê số lượng đơn theo trạng thái, tổng xưởng hoạt động, tổng đơn hoàn thành.
- `GET / POST /api/admin/workshops` & `PATCH /api/admin/workshops/[id]`
- `GET / PATCH /api/admin/materials/[id]`
- `GET / PATCH /api/admin/settings` → Sửa tọa độ `origin_hub` Thái Nguyên & bảng cước ship.
- `GET /api/admin/orders?status=...&cursor=...`
- `POST /api/admin/orders/[id]/assign` → Gán `assigned_workshop_id`, sinh token `crypto.randomBytes(32)` (lưu hash SHA-256, TTL 7 ngày), render **Ảnh Phiếu Lệnh PNG 1080x1920**, chuyển trạng thái `SENT_TO_WORKSHOP`.
- `POST /api/admin/orders/[id]/notify-retry` → Gửi lại email thông báo đơn (`notification_logs`) về cho Admin nếu lần trước bị lỗi mạng/SMTP.
- `POST /api/admin/security/block` & `DELETE /api/admin/security/block/[id]` → Admin đánh dấu/gỡ chặn SĐT hoặc IP hash spam đơn ảo (`blocked_contacts`).
- `PATCH /api/admin/orders/[id]/quote` → Nhập/sửa giá xưởng hộ nghệ nhân, chốt `final_craft_price`, `platform_fee`, `shipping_provider`, `final_shipping_fee` + chuyển `FINAL_QUOTE_SENT` / `CUSTOMER_CONFIRMED` / `IN_PRODUCTION`.
- `POST /api/admin/orders/[id]/complete` → Upload ảnh thành phẩm thật, sinh mã QR & kích hoạt `digital_passports` (`COMPLETED_PASSPORT`), tăng `completed_orders_count`.
- `PATCH /api/admin/orders/[id]/deliver` → Cập nhật `tracking_code` (`SHIPPING` -> `DELIVERED`).
