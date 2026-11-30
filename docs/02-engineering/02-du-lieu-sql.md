# 02. Thiết Kế Cơ Sở Dữ Liệu PostgreSQL & Prisma Schema

> Quy chuẩn: Tên bảng `snake_case` số nhiều, khóa ngoại rõ ràng, sử dụng Migration script, bọc các thao tác đa bảng vào `prisma.$transaction`, đánh index cho các trường `WHERE`, `JOIN`, `ORDER BY`.

## Danh Sách 15 Bảng Cốt Lõi (Không Bắt Khách Login + Chống Spam/DDoS)

### 1. `users` (Quản trị viên hệ thống)
- `id` (UUID PK), `email` (VARCHAR unique), `password_hash` (TEXT), `full_name` (VARCHAR), `role` (`ADMIN` | `OPERATOR`), `created_at`, `updated_at`.

### 2. `system_settings` (Cấu hình vận hành động)
- `key` (VARCHAR PK — vd `origin_hub`, `shipping_rates`, `loom_limits`), `value_json` (JSONB), `updated_at`.

### 3. `workshops` (Hồ sơ Xưởng / Cô chú Nghệ nhân Thái Nguyên)
- `id` (UUID PK), `slug` (VARCHAR unique), `name` (VARCHAR), `artisan_name` (VARCHAR), `phone` (VARCHAR), `zalo_phone` (VARCHAR), `commune` (VARCHAR — Thôn/Xã, vd `Làng Bầng, Đồng Thịnh`), `district` (VARCHAR), `province` (VARCHAR default `'Thái Nguyên'`), `lat` (DOUBLE PRECISION), `lng` (DOUBLE PRECISION), `craft_years` (INT — Tuổi nghề), `bio` (TEXT), `avatar_url` (TEXT), `craft_video_url` (TEXT), `specialty_tags` (JSONB — vd `["Tranh mini thư pháp", "Rèm may đo khổ lớn", "Đan nan nhuộm chàm"]`), `max_width_cm` (INT default `200`), `max_height_cm` (INT default `250`), `supports_stencil` (BOOLEAN default `true`), `capabilities_json` (JSONB), `avg_lead_days` (INT), `rating_avg` (DECIMAL(3,2) default `0.00`), `rating_count` (INT default `0`), `completed_orders_count` (INT default `0`), `status` (`ACTIVE` | `PAUSED`), `created_at`, `updated_at`.
- **Index:** `(status, rating_avg DESC, completed_orders_count DESC)`, `(district)`.

### 4. `materials` (Kho nguyên liệu khóa chặt theo năng lực xưởng)
- `id` (UUID PK), `type` (`SIZE` | `SLAT_COLOR` | `MOTIF`), `code` (VARCHAR unique), `name` (VARCHAR), `specs_json` (JSONB — `{ width_cm, height_cm, slat_count, stitch_cols, hex, svg_url }`), `reference_price` (INT — VNĐ), `is_active` (BOOLEAN default `true`), `sort_order` (INT).
- **Index:** `(type, is_active, sort_order)`.

### 5. `designs` (Bản thiết kế Studio Không AI + Kích thước May đo + Ảnh ướm Cam)
- `id` (UUID PK), `guest_session_id` (VARCHAR), `size_code` (VARCHAR — `A4_DESK` | `WALL_40_60` | `BLIND_80_120` | `CUSTOM`), `width_cm` (INT), `height_cm` (INT), `slat_count` (INT), `stitch_cols` (INT), `has_stencil` (BOOLEAN default `false`), `canvas_state_json` (JSONB — mảng màu từng nan, danh sách sticker/chữ/nét vẽ tay/stencil, thông số `camera_pose`), `slat_rle_json` (JSONB — Run-Length Encoding đếm nan từ trên xuống dưới), `procedural_preview_url` (TEXT — ảnh render vật liệu thật không AI), `camera_mockup_url` (TEXT nullable — ảnh khách chụp qua Cam Thực Tế ướm phong cảnh/tường), `estimated_craft_price` (INT), `created_at`.
- **Index:** `(guest_session_id, created_at DESC)`.

### 6. `cart_items` (Giỏ hàng ẩn danh — Không cần Login)
- `id` (UUID PK), `guest_session_id` (VARCHAR), `design_id` (UUID FK -> `designs`), `quantity` (INT default `1`), `item_note` (TEXT nullable), `created_at`, `updated_at`.
- **Index:** `(guest_session_id, created_at DESC)`.

### 7. `orders` (Đơn yêu cầu báo giá & sản xuất)
- `id` (UUID PK), `order_code` (VARCHAR unique — vd `MC-261101`), `idempotency_key` (UUID unique — chống double submit), `guest_session_id` (VARCHAR nullable), `ip_hash` (VARCHAR nullable), `preferred_workshop_id` (UUID FK nullable -> `workshops`), `assigned_workshop_id` (UUID FK nullable -> `workshops`), `fulfillment_type` (`PICKUP_AT_WORKSHOP` | `DELIVERY_SHIP` | `WORKSHOP_EXPERIENCE_PICKUP`), `workshop_visit_date` (DATE nullable), `workshop_group_size` (INT nullable), `customer_name` (VARCHAR), `customer_phone` (VARCHAR), `customer_zalo` (VARCHAR), `customer_email` (VARCHAR nullable), `shipping_province` (VARCHAR nullable), `shipping_district` (VARCHAR nullable), `shipping_ward` (VARCHAR nullable), `shipping_address_detail` (TEXT nullable), `shipping_lat` (DOUBLE PRECISION nullable), `shipping_lng` (DOUBLE PRECISION nullable), `distance_km` (DECIMAL(8,2) nullable), `distance_source` (`OSRM` | `HAVERSINE_FALLBACK` | `NONE`), `shipping_tier` (`STANDARD_PARCEL` | `BULKY_LONG` | `PICKUP`), `shipping_provider` (VARCHAR nullable), `estimated_craft_price` (INT), `estimated_shipping_fee` (INT nullable), `workshop_quoted_price` (INT nullable), `platform_fee` (INT nullable), `workshop_lead_days` (INT nullable), `final_craft_price` (INT nullable), `final_shipping_fee` (INT nullable), `customer_note` (TEXT nullable), `status` (VARCHAR), `production_sheet_url` (TEXT nullable), `artisan_magic_token_hash` (VARCHAR unique nullable), `magic_token_expires_at` (TIMESTAMPTZ nullable), `tracking_code` (VARCHAR nullable), `created_at`, `updated_at`.
- **Index:** `(status, created_at DESC)`, `(assigned_workshop_id, status)`, `(customer_phone, order_code)`, `(customer_phone, status)`.

### 8. `order_items` (Chi tiết từng mẫu mành trong 1 đơn hàng)
- `id` (UUID PK), `order_id` (UUID FK -> `orders`), `design_id` (UUID FK -> `designs`), `quantity` (INT), `unit_estimated_price` (INT), `unit_final_price` (INT nullable), `item_note` (TEXT nullable).
- **Index:** `(order_id)`.

### 9. `order_events` (Nhật ký chuyển trạng thái)
- `id` (UUID PK), `order_id` (UUID FK -> `orders`), `from_status` (VARCHAR nullable), `to_status` (VARCHAR), `actor_type` (`CUSTOMER` | `ARTISAN` | `ADMIN` | `SYSTEM`), `note` (TEXT nullable), `created_at`.
- **Index:** `(order_id, created_at ASC)`.

### 10. `digital_passports` (Hộ chiếu số QR Code cho từng sản phẩm)
- `id` (UUID PK), `order_id` (UUID FK -> `orders`), `order_item_id` (UUID unique FK -> `order_items`), `passport_code` (VARCHAR unique), `qr_url` (TEXT), `finished_photos_json` (JSONB), `craft_video_url` (TEXT nullable), `preservation_guide` (TEXT — quy trình chống mốc & bảo quản), `artisan_story_note` (TEXT nullable), `published_at` (TIMESTAMPTZ).

### 11. `workshop_reviews` (Đánh giá thật từ khách sau nhận hàng — Không cần Login)
- `id` (UUID PK), `order_id` (UUID unique FK -> `orders`), `workshop_id` (UUID FK -> `workshops`), `customer_name` (VARCHAR), `rating` (INT `1..5`), `comment` (TEXT), `photo_url` (TEXT nullable), `created_at`.
- **Index:** `(workshop_id, created_at DESC)`.

### 12. `workshop_visit_requests` (Đặt lịch trải nghiệm làng nghề Đồng Thịnh độc lập)
- `id` (UUID PK), `workshop_id` (UUID FK nullable -> `workshops`), `visitor_name` (VARCHAR), `visitor_phone` (VARCHAR), `group_size` (INT), `preferred_date` (DATE), `note` (TEXT nullable), `status` (`PENDING` | `CONFIRMED` | `CANCELLED`), `created_at`.

### 13. `notification_logs` (Outbox Thông Báo Email Admin & Kênh Mở Rộng)
- `id` (UUID PK), `order_id` (UUID FK -> `orders`), `channel` (`EMAIL_ADMIN` | `ZALO_OA` | `WEBHOOK_BACKUP`), `recipient` (VARCHAR), `payload_json` (JSONB — SĐT, tên, hình ảnh mẫu, link đơn), `status` (`PENDING` | `SENT` | `FAILED`), `attempts` (INT default `0`), `last_error` (TEXT nullable), `sent_at` (TIMESTAMPTZ nullable), `created_at`.
- **Index:** `(status, created_at DESC)`, `(order_id)`.

### 14. `rate_limit_buckets` (Giới Hạn Tần Suất Sliding Window `0đ`)
- `key` (VARCHAR PK — vd `orders:ip_hash`), `hits` (INT), `window_reset_at` (TIMESTAMPTZ).
- **Index:** `(window_reset_at)`.

### 15. `blocked_contacts` (Danh Sách Chặn SĐT / IP Spam Đơn Ảo)
- `id` (UUID PK), `type` (`PHONE` | `IP_HASH`), `value` (VARCHAR unique), `reason` (TEXT), `blocked_by` (UUID FK -> `users`), `created_at`.
- **Index:** `(type, value)`.

---

## Giao Dịch ACID Trọng Yếu (`prisma.$transaction`)
1. **Giao & kích hoạt Hộ chiếu QR (`POST /api/admin/orders/[id]/complete`):** Tạo `digital_passports` + cập nhật `orders.status = COMPLETED_PASSPORT` + ghi `order_events` + tăng `workshops.completed_orders_count += 1` trong cùng 1 transaction.
2. **Khách gửi đánh giá (`POST /api/passports/[code]/reviews`):** Kiểm tra đơn là `DELIVERED` & chưa có review -> chèn `workshop_reviews` -> tính lại `rating_avg` & `rating_count` của `workshops` trong cùng 1 transaction.
