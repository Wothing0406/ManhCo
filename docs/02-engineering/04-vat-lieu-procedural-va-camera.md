# 04. Kỹ Thuật Render Vật Liệu Không AI & Cam Thực Tế

## 1. Engine Render Vật Liệu Thật Không Cần AI (Procedural Texture Engine)
Mục tiêu: Trên `react-konva` (Studio) và xuất ảnh `procedural_preview_url`, tấm mành trông **y như ảnh chụp thật `image_89d1fc.jpg`** mà **0 gọi bất kỳ API AI nào**:

1. **Chuẩn bị Texture Gốc Từ `image_89d1fc.jpg` (`public/textures/`):**
   - Cắt trích 1 dải nan cọ mẫu liền mạch (`palm-slat-tile.png`) giữ nguyên độ hạt xơ, vết vót dao tự nhiên và rãnh tối `0.5px–1px` giữa các nan ngang.
   - Tách ảnh trắng đen kênh sáng (`palm-slat-luminance.png`) để làm mặt nạ ánh sáng khi nhuộm màu.
2. **Thuật toán Tô Màu Dải Nan Giữ Vân Thật:**
   - Với mỗi hàng nan `i` (`0 .. slat_count - 1`) mang màu `M_i` (`#7C8456`, `#D6C38B`, `#6E4F3A`, `#3B4D4B`):
     - Vẽ lớp nền màu `M_i` theo chiều cao `slatHeightPx` (tỷ lệ theo kích thước thật `height_cm / slat_count`).
     - Phủ lớp texture vân lá cọ (`palm-slat-luminance.png`) với `globalCompositeOperation = 'multiply'` (hoặc `soft-light`) + biến thiên sáng/tối ngẫu nhiên có seed (`±4%`) giữa từng nan kế tiếp để không bị đều tăm tắp kiểu nhựa công nghiệp.
     - Vẽ đường rãnh bóng mảnh (`rgba(35, 25, 18, 0.28)`) ở mép dưới mỗi nan để tạo chiều sâu 3D.
3. **Overlay Họa Tiết & Ảnh Chuyển Stencil Client-Side (No-AI):**
   - Khi người dùng tải ảnh bất kỳ (PNG/JPG) lên để vẽ/in lên mành:
     - Chạy bộ lọc ảnh thuần JavaScript trên Offscreen Canvas: `Resize (max 512px)` -> `Grayscale` -> `Contrast Stretch` -> `Sobel Edge / Adaptive Threshold` -> xuất ảnh nét mực nâu gỗ trầm (`#2D1F16`) hoặc xanh chàm trên nền trong suốt.
     - Áp lên Canvas Konva với `opacity: 0.88` và `globalCompositeOperation: 'multiply'` để nét vẽ ăn vào vân nan cọ chứ không nổi bồng bềnh như decal nhựa.
4. **Lớp Trên Cùng — Cột Chỉ Đan Dọc (`#F4F1EA`) & Thanh Nẹp Gỗ:**
   - Vẽ đúng số cột chỉ dọc (`3`, `5` hoặc `9` cột tùy khổ), tại giao điểm mỗi nan vẽ 1 gạch nhấn trắng ngà ngắn mô phỏng vòng chỉ buộc giữ nan + bóng đổ siêu mảnh (`1px`) tạo cảm giác sợi chỉ nằm nổi trên mặt nan.
   - Vẽ thanh nẹp gỗ mộc ở mép trên & mép dưới kèm dây treo đay.

---

## 2. Thuật Toán Run-Length Encoding (`slat_rle_json`) Cho Cô Chú Đếm Nan
Dù ở frontend hay backend (`src/server/services/rle.service.ts`), mảng màu `slatColors[]` (từ nan 1 trên cùng xuống nan cuối) được nén thành bảng đọc nhanh:
```json
[
  { "from_slat": 1, "to_slat": 12, "color_code": "PALM_NATURAL", "color_name": "Xanh cọ mộc", "count": 12 },
  { "from_slat": 13, "to_slat": 20, "color_code": "SUN_GOLD", "color_name": "Vàng nắng nhấn", "count": 8 }
]
```
-> Khi in lên **Phiếu Lệnh PNG Zalo**, cô chú chỉ việc nhìn: *"Đan 12 nan xanh -> 8 nan vàng -> ..."*, không thể đếm nhầm!

---

## 3. Cam Thực Tế Ướm Phong Cảnh (`LiveCameraTryOn.tsx`)
1. **Khởi tạo Camera WebRTC:**
   - Gọi `navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })`.
   - Gắn `MediaStream` vào `<video playsInline muted autoPlay>` (bắt buộc có `playsInline` cho iOS Safari).
   - **Dọn dẹp tài nguyên:** Dừng toàn bộ `stream.getTracks().forEach(t => t.stop())` khi đóng tab Cam hoặc unmount component.
2. **Tương tác Overlay Tấm Mành Lên Luồng Video:**
   - Ảnh tấm mành xuất từ Konva Stage (`toDataURL({ pixelRatio: 2 })`) không nền, đặt trong layer tương tác:
     - Kéo di chuyển `(x, y)` bằng Pointer Events (mượt cả chuột & chạm cảm ứng).
     - Điều chỉnh kích thước `scale` (`0.2x` đến `2.0x`) + hiển thị thanh thước tham chiếu kích thước thật (`21x30cm`, `40x60cm`, `80x120cm`).
     - Điều chỉnh góc nghiêng phối cảnh (`rotateY` / `skewY` nhẹ `-25deg .. +25deg`) cho tường chụp chéo góc.
     - Chọn nhanh 3 chế độ ánh sáng hòa cảnh (`Nắng ngoài trời`, `Trong nhà dịu`, `Đèn vàng quán cà phê`) dùng CSS/Canvas filter (`brightness`, `contrast`, `drop-shadow`).
3. **Chụp Ảnh Phối Cảnh (Compositor Snapshot):**
   - Khi bấm **"Chụp Ảnh Ướm Thử"**: Tạo `<canvas>` ẩn kích thước đúng bằng video/ảnh nền -> vẽ frame hiện tại từ `<video>` (hoặc `<img>` fallback) -> vẽ tấm mành theo đúng tọa độ, tỷ lệ, góc nghiêng & bóng đổ -> xuất `image/png` cho khách tải về hoặc đính kèm thẳng vào `designs.camera_mockup_url`.
4. **Fallback & WebAR Phụ Trợ:**
   - Nếu `getUserMedia` bị từ chối (`NotAllowedError`) hoặc trình duyệt không có camera: tự động chuyển sang giao diện **"Chọn ảnh tường / quán của bạn"** (upload ảnh hoặc chọn 3 bối cảnh mẫu) mà vẫn giữ nguyên 100% thao tác kéo, phóng to, chỉnh sáng và chụp lưu.
   - Nút phụ **"Mở AR 3D tỷ lệ 1:1"**: dùng `@google/model-viewer` nạp `blind_21x30.glb` / `blind_40x60.glb` / `blind_80x120.glb` và gán trực tiếp DataURL từ Konva làm `baseColorTexture`.
