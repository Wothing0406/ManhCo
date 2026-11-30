# 04. Studio Lắp Ráp Không AI & Mở Cam Thực Tế Ướm Phong Cảnh

## 1. Vì Sao Studio Phải "Không Cần AI" (`Zero-AI Procedural Engine`)?
1. **Giữ đúng 100% chất liệu mành cọ thật:** AI tạo ảnh thường tự ý biến mành cọ mảnh thành mành tre nan to, rèm sáo gỗ hoặc vải bạt, làm sai lệch sản phẩm thật của nghệ nhân Thái Nguyên.
2. **Chi phí 0đ & Tốc độ tức thì:** Khách kéo-thả, đổi màu nan, thử hàng chục mẫu họa tiết mà **không tốn tiền API AI**, không phải chờ 15–30 giây hay bị giới hạn lượt thử.
3. **100% khớp bản rập sản xuất:** Mọi chi tiết khách nhìn thấy trên Studio đều quy đổi trực tiếp ra **số lượng nan ngang từng màu** và **vị trí họa tiết** cho cô chú ở Đồng Thịnh làm theo chính xác.

---

## 2. Trải Nghiệm Studio 3 Bước (`/studio`)

### Bước 1: Chọn Khổ Mẫu Hoặc Tự Nhập Kích Thước May Đo (`W x H cm`)
- **Chọn nhanh 1 trong 3 khổ mẫu phổ thông:**
  - `A4_DESK` (`21 x 30 cm`, `88 nan ngang`, `3 cột chỉ dọc`)
  - `WALL_40_60` (`40 x 60 cm`, `176 nan ngang`, `5 cột chỉ dọc`)
  - `BLIND_80_120` (`80 x 120 cm`, `352 nan ngang`, `9 cột chỉ dọc`)
- **HOẶC Chế độ May Đo Kích Thước Riêng (`CUSTOM` — cho cửa sổ/tường từng nhà, quán cà phê, homestay):**
  - Khách nhập trực tiếp **Chiều rộng (`Rộng cm`)** và **Chiều cao (`Cao cm`)** trong giới hạn năng lực khung dệt xưởng thật (cấu hình trong Admin, mặc định `20 – 200 cm` rộng × `20 – 250 cm` cao).
  - Studio tự động quy đổi chuẩn xác theo vật liệu thật:
    - `slat_count = Math.round((height_cm * 10) / 3.4)` (số nan cọ ngang thực tế)
    - `stitch_cols = Math.max(3, Math.round(width_cm / 10) + 1)` (cột chỉ trắng ngà cách đều `8–10 cm`)
    - Nếu chiều rộng `> 120 cm`, hiện gợi ý thân thiện: *"Với khổ rộng lớn, xưởng có thể tư vấn chia thành 2 tấm treo cạnh nhau để dễ vận chuyển và bền khung hơn."*
- **Tô màu nan theo dải ngang:** Chọn trong **4 màu thảo mộc thật** (Xanh cọ mộc `#7C8456`, Vàng nắng `#D6C38B`, Nâu khói bếp `#6E4F3A`, Chàm `#3B4D4B`). Có nút chọn nhanh mẫu nhịp điệu truyền thống (VD: *2 dải vàng đầu-cuối như ảnh mẫu `image_89d1fc.jpg`*, *viền chàm cổ điển*, hoặc tô tự do từng cụm nan).
- **Render vật liệu thật không AI:** Từng nan ngang mang vân xơ lấy từ ảnh thật `image_89d1fc.jpg`, có khe bóng giữa các nan và **overlay cột chỉ trắng ngà (`#F4F1EA`)** đan dọc song song ở lớp trên cùng.

### Bước 2: Vẽ Tay, Chèn Họa Tiết Bản Địa / Chữ / Ảnh Thành Nét Stencil
*(Tuân theo quy chuẩn vị trí & bộ asset chi tiết tại [08-quy-chuan-chen-va-tai-san-ve.md](08-quy-chuan-chen-va-tai-san-ve.md))*
- **Sticker Vector Bản Địa ATK Định Hóa – Thái Nguyên:** Rừng cọ Làng Bầng, Đồi chè Thái Nguyên, Đàn Tính Tày/Nùng, Hoa văn quả trám thổ cẩm, Nhà sàn mái cọ, Khung ấn triện.
- **Vẽ Tay Trực Tiếp (`Freehand Brush`):** Khách tự cầm cọ vẽ trực tiếp lên nan cọ với 3 cỡ nét (`2/4/8mm`), 4 màu mực thủ công, tẩy & `Undo/Redo`.
- **Chữ Thư Pháp / Lời Chúc:** Gõ tên riêng, tên quán cà phê hoặc câu chúc, tự động kiểm tra tương phản với màu nan bên dưới và gợi ý đặt lọt giữa các cột chỉ dọc.
- **Tải ảnh lên -> Chuyển thành nét Stencil (100% Client-side, không AI):**
  - Tự động tách nền sáng (tùy chọn) -> Chạy bộ lọc **Grayscale + Contrast + Sobel/Adaptive Threshold** kèm thanh kéo tinh chỉnh độ đậm/mượt nét, biến ảnh thành **nét vẽ đơn sắc** bám theo khe nan ngang.
- **Hướng dẫn trực quan (GIF/WebP):** Tích hợp 3 thẻ GIF ngắn (`3–4s`) hướng dẫn chọn dải nan, chèn/vẽ đúng vùng an toàn và mở Cam thực tế.

### Bước 3: Mở Cam Thực Tế Ướm Phong Cảnh & Không Gian Phù Hợp (`/studio` → Chế Độ Cam Thực Tế)
Ngay khi hài lòng với bản thiết kế (đạt chuẩn vật liệu thật ngay trên Canvas, không cần bước chờ AI Render), khách bấm nút **"Mở Cam Ướm Phong Cảnh / Tường Nhà"**:

1. **Mở Camera Thực Tế (`WebRTC getUserMedia`):**
   - Tự động ưu tiên **Camera sau** (`facingMode: { ideal: "environment" }`) trên điện thoại, hoặc webcam trên laptop.
   - Luồng video trực tiếp quay không gian thực (bức tường phòng khách, khung cửa sổ quán cà phê, ban công homestay, phong cảnh sân vườn ngoài trời) hiển thị toàn màn hình.
2. **Đặt Tấm Mành Thiết Kế Lên Khung Cảnh Thật:**
   - Tấm mành khách vừa thiết kế (xuất dạng PNG nền trong suốt có nẹp gỗ + dây treo + bóng đổ mềm) phủ lên video camera.
   - **Thao tác trực quan:**
     - Kéo bằng 1 ngón tay / chuột để đặt đúng vị trí treo trên tường hoặc khung cửa sổ.
     - Kéo thanh trượt **Kích thước hiển thị** (hoặc chụm 2 ngón tay) để khớp với tỷ lệ khung cảnh thực.
     - Thanh chỉnh **Nghiêng phối cảnh nhẹ (Tilt/Perspective)** nếu chụp chéo góc tường.
     - Thanh chỉnh **Độ hòa ánh sáng & Bóng đổ** (Nắng ấm / Bóng râm / Trong nhà) để tấm mành hòa vào màu sắc phong cảnh xung quanh.
3. **Chụp Ảnh Phối Cảnh (Snapshot) & Lưu Kèm Đơn:**
   - Bấm **"Chụp Ảnh Ướm Thử"** → Hệ thống ghép khung hình Camera thực tế + tấm mành thành 1 bức ảnh hoàn chỉnh để khách tải về khoe/duyệt với chủ quán, hoặc **đính kèm thẳng vào đơn đặt hàng** cho cô chú nghệ nhân xem không gian lắp đặt.
4. **Fallback An Toàn & WebAR Phụ Trợ:**
   - Nếu khách **từ chối quyền Camera** hoặc dùng máy bàn không có webcam: tự động mở chế độ **"Tải ảnh tường / phong cảnh của bạn lên để ướm thử"** (kèm 3 khung cảnh mẫu trong nhà/quán cà phê/cửa sổ để test nhanh).
   - Kèm nút tùy chọn **"Xem AR 3D tỷ lệ 1:1"** (`<model-viewer>` nạp 3 phôi `.glb` `21x30`, `40x60`, `80x120` dán trực tiếp texture Canvas — hoàn toàn không cần AI).
