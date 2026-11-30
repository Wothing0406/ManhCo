# 06. Thiết Kế Animation, 3D Transforms & Kết Nối Full-Stack (Figma → Frontend → API → SQL)

Tài liệu này mô tả cách thiết kế **Animation / Chuyển động / 3D** cho dự án **Mành Cọ Phygital Đồng Thịnh** (từ Figma bằng `/figma-use`, `/figma-3d-transforms`, `figma-use-motion`, `figma-implement-motion`) và cách ánh xạ xuyên suốt xuống **Frontend → Backend API → SQL PostgreSQL**.

---

## 1. Kiến Trúc Animation & 3D Trên Từng Màn Hình

| Màn hình | Hiệu ứng 3D / Animation cần có | Công nghệ triển khai Frontend | Dữ liệu lưu Backend / SQL |
|---|---|---|---|
| **Trang chủ Di sản (`/`)** | • Rèm nan cọ đung đưa nhẹ (`gentle sway`) theo gió<br>• Parallax 2–3 lớp ảnh đồi cọ & khung chữ Heritage<br>• Card sản phẩm nghiêng 3D nhẹ khi hover (`perspective` + `rotateX`/`rotateY`) | CSS `@keyframes` + `motion` (`motion.dev`) + CSS `perspective: 1000px` / `transform-style: preserve-3d` | Không cần lưu DB (thuần UI/Motion tĩnh) |
| **Studio Không AI (`/studio`)** | • Lật thẻ mẫu vật liệu / chuyển tab mượt<br>• Nghiêng tấm mành xem độ dày nẹp gỗ & khe nan<br>• Thanh tiến độ đếm nan mượt khi tô màu | `react-konva` (2D canvas 60fps) + CSS transitions / `motion.dev` | Lưu `canvas_state_json`, `slat_rle_json`, `procedural_preview_url` vào bảng **`designs`** |
| **Cam Thực Tế (`/studio` → Live Cam)** | • Tấm mành đặt lên video Camera thật có **nghiêng phối cảnh 3D (`perspective`, `rotateX`, `rotateY`)** khớp góc tường chụp chéo<br>• Bóng đổ mềm + hòa ánh sáng | WebRTC `getUserMedia` + CSS 3D `perspective` + Offscreen Canvas Compositor chụp snapshot PNG | Lưu thông số góc nghiêng/tỷ lệ/sáng vào `canvas_state_json.camera_pose` và ảnh chụp vào **`designs.camera_mockup_url`** |
| **WebAR 1:1 (Tùy chọn di động)** | • Xoay 360° & đặt tấm mành tỷ lệ thật `1:1` lên tường qua AR Quick Look / Scene Viewer | `@google/model-viewer` + 3 phôi `.glb` (`21x30`, `40x60`, `80x120`) dán texture từ Konva | Dùng `size_code` từ **`materials`** và `procedural_preview_url` từ **`designs`** |
| **Hộ chiếu số QR (`/passport/[code]`)** | • Hiệu ứng lật thẻ ấn triện / mở Hộ chiếu di sản<br>• Video ngắn nghệ nhân Đồng Thịnh | CSS 3D Card Flip (`backface-visibility: hidden`) + `motion.dev` | Đọc từ **`digital_passports`**, **`orders`**, **`workshops`**, **`workshop_reviews`** |

> **Quy tắc Accessibility (Bắt buộc):** Mọi animation phải tôn trọng `@media (prefers-reduced-motion: reduce)` — tắt parallax/sway mạnh khi người dùng bật giảm chuyển động; giao diện Magic Link cho cô chú nghệ nhân (`/artisan/order/[token]`) **tuyệt đối không dùng animation gây rối mắt**.

---

## 2. Quy Trình Thiết Kế 3D & Motion Từ Figma (`/figma-use` + `/figma-3d-transforms`)

Khi bạn cung cấp link file Figma (`figma.com/design/:fileKey/:fileName`) để dựng UI/3D/Motion trước khi code:

1. **Dựng cấu trúc tĩnh bằng `figma-use` + `figma-generate-design`:**
   - Gọi `create_session` -> dựng Auto-Layout (`figma.createAutoLayout`), load font trước khi sửa chữ, gắn biến màu Heritage Classic (`#F6F1E3`, `#3D2B1F`, `#7C8456`, `#D6C38B`, `#8B261D`).
   - Mọi script `use_figma` phải `return` danh sách `createdNodeIds` / `mutatedNodeIds`.
2. **Thêm chiều sâu & phối cảnh 3D bằng `figma-3d-transforms`:**
   - **Tách lớp chứa `scene3d` và `transform3d`:** Container cha giữ `scene3d: { perspective: 800, preserve3d: true }` (nếu cha có nền màu/fill thì bọc thêm 1 frame trung gian trong suốt giữ `preserve3d: true` để tránh bị cắt hình xuyên nền).
   - **Element con giữ `transform3d`:** `{ type: 'FIXED_ORDER', translateZ, rotateX, rotateY, rotateZ, backfaceVisible }` (VD: thẻ mành cọ nghiêng `rotateY: 18` hoặc lật mặt sau Hộ chiếu số `rotateY: 180, backfaceVisible: false`).
   - **Bản lề mở/đung đưa (như tấm rèm treo ở thanh nẹp trên):** Đặt `transformOrigin` về mép trên (`x: 50%, y: 0%`) trước khi xoay `rotateX` để rèm đung đưa từ thanh treo thay vì xoay quanh tâm giữa.
3. **Keyframing & Xuất Code sang React/Next.js (`figma-use-motion` → `figma-implement-motion`):**
   - Trong Figma: keyframe `manualKeyframeTracks` + `setTimelineDuration`.
   - Khi port sang code: gọi `get_design_context` (cấu trúc JSX/Tailwind) + `get_motion_context(recursive=true)` (lấy sẵn `codeSnippets` CSS `@keyframes` / `motion.dev` và `timelineCohorts`) rồi ghép khớp theo `data-node-id`.

---

## 3. Ánh Xạ Xuyên Suốt: Frontend → Backend API → SQL

Luồng dữ liệu chuẩn khi khách thiết kế xong, nghiêng góc 3D trên Cam thực tế và đặt hàng:

```text
[1. FRONTEND (Next.js Client)]
  ├── Studio Konva (T003-T004): xuất slatColors[], motifs[], proceduralPreviewPng
  ├── Cam Thực Tế (T005):
  │     - Video stream (getUserMedia) hoặc ảnh tường fallback
  │     - Tấm mành áp 3D CSS/Canvas: { x, y, scale, rotateX, rotateY, lightingPreset }
  │     - Chụp Snapshot -> cameraMockupPng
  └── Gọi API:
        POST /api/studio/designs
        POST /api/shipping/estimate
        POST /api/orders

[2. BACKEND API (Clean Architecture - src/server/)]
  ├── Route Handler (src/app/api/**)
  │     └── Giao tiếp HTTP thuần
  ├── Controller (src/server/controllers/**)
  │     ├── Validate body bằng Zod (kích thước, tọa độ, SĐT VN, camera_pose)
  │     └── Trả ApiResponse { success, data, error }
  ├── Service (src/server/services/**)
  │     ├── RleService: nén slatColors[] -> slat_rle_json (để in Phiếu Zalo PNG)
  │     ├── PricingService: tính estimated_craft_price (bỏ qua giá client gửi)
  │     ├── ShippingService: OSRM / Haversine*1.28 từ Hub Đồng Thịnh
  │     └── ProductionSheetService: render ảnh PNG 1080x1920 + QRService
  └── Repository (src/server/repositories/**)
        └── Prisma ORM + prisma.$transaction (ACID)

[3. SQL POSTGRESQL (prisma/schema.prisma - 10 bảng snake_case)]
  ├── materials          (3 khổ chuẩn, 4 màu nan, họa tiết - khóa năng lực xưởng)
  ├── designs            (canvas_state_json gồm cả camera_pose, slat_rle_json, procedural_preview_url, camera_mockup_url)
  ├── orders             (địa chỉ 3 cấp + lat/lng + distance_km + shipping_tier + magic_token_hash)
  ├── order_events       (nhật ký chuyển trạng thái QUOTE_REQUESTED -> DELIVERED)
  ├── workshops          (hồ sơ nghệ nhân Đồng Thịnh, craft_years, rating_avg, completed_orders_count)
  ├── digital_passports  (mã QR, ảnh thành phẩm thật, hướng dẫn bảo quản chống mốc)
  ├── workshop_reviews   (đánh giá 1-5 sao cập nhật ACID vào workshops)
  ├── workshop_visit_requests (đặt lịch trải nghiệm 1 ngày làm nghệ nhân)
  ├── system_settings    (tọa độ Hub Đồng Thịnh, bảng phí ship)
  └── users              (tài khoản Admin/Operator)
```

---

## 4. Điểm Cần Lưu Ý Để Hệ Thống Ổn Định Tuyệt Đối
- **Không lưu file ảnh/video base64 nặng trực tiếp vào cột JSONB trong PostgreSQL:** Ảnh `procedural_preview_url`, `camera_mockup_url`, `production_sheet_url`, `finished_photos_json` upload ra Object Storage (Supabase Storage / S3 / Local Volume) và chỉ lưu **URL** trong SQL.
- **Không lưu keyframe animation vào SQL:** Animation/3D UI là tầng trình bày ở Frontend (`CSS` / `motion.dev` / `<model-viewer>`); SQL chỉ lưu trạng thái nghiệp vụ & thông số phối cảnh cần thiết cho đơn hàng (`camera_pose` trong `canvas_state_json`).
