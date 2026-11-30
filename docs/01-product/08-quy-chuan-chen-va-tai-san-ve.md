# 08. Quy Chuẩn Vị Trí Chèn, Chỉnh Sửa Thông Minh & Bộ Asset Vẽ Cho Người Dùng

> Tài liệu này quy định **chèn họa tiết/ảnh ở vị trí nào là đúng kỹ thuật mành cọ thật**, **hệ thống hỗ trợ chỉnh sửa ra sao (0đ không cần gọi AI trả phí)**, và **bộ asset (SVG, Texture, GIF/WebP hướng dẫn, Cọ vẽ tay)** được chuẩn hóa để người dùng tự do sáng tạo mà xưởng Đồng Thịnh vẫn làm được ngoài đời.

---

## 1. Quy Chuẩn Vị Trí Chèn Trên Tấm Mành (`Placement Zones`)

Một tấm mành cọ thật gồm thanh nẹp gỗ trên/dưới, hàng trăm nan ngang vót từ cật cuống cọ và các cột chỉ trắng ngà đan dọc. Studio áp dụng **4 vùng quy chuẩn** trên Canvas:

| Vùng trên tấm mành | Tọa độ / Quy ước | Hành vi của Studio | Lý do thực tế tại xưởng |
|---|---|---|---|
| **1. Vùng Cấm Chèn (`Exclusion Zone`)** | `Top 4%` & `Bottom 4%` (tối thiểu `1.5 cm` đầu/cuối) + `Left/Right 1.5 cm` | Ngăn không cho kéo sticker/chữ đè vào vùng này (tự đẩy vào trong kèm viền cảnh báo đỏ nhạt `#8B261D`). | Mép trên/dưới bị **thanh nẹp gỗ kẹp chặt**; hai mép trái/phải bị **dao cắt phẳng đầu nan**, chèn sát mép sẽ mất chữ. |
| **2. Vùng Khe Giữa Cột Chỉ (`Inter-Stitch Panels`)** | Khoảng trống giữa 2 đường chỉ trắng dọc (`8–10 cm/khoang`) | Hiện đường gióng đứt nét nhẹ khi kéo thả để chữ nhỏ/ấn triện **hít (snap)** vào chính giữa khoang nan. | Giúp chữ thư pháp, logo nhỏ **không bị đường chỉ dù trắng cắt ngang mặt chữ**. |
| **3. Vùng Phủ Toàn Mành (`Cross-Stitch Canvas`)** | Toàn bộ vùng an toàn bên trong (`Safe Area`) | Cho phép đặt tranh phong cảnh, ảnh stencil lớn vượt qua nhiều cột chỉ; **lớp chỉ trắng dọc (`#F4F1EA`) luôn render đè lên trên cùng**. | Mô phỏng trung thực 100%: ngoài đời họa tiết vẽ trên nan cọ nằm *bên dưới* các đường chỉ buộc dọc. |
| **4. Neo Vị Trí Gợi Ý (`Quick Slots`)** | `Giữa tranh` / `Dải viền thổ cẩm trên-dưới` / `Góc ấn triện phải dưới` | Nút 1-click đặt nhanh họa tiết/tên riêng vào bố cục cân đối cổ điển. | Người dùng không rành thiết kế vẫn đặt ra bố cục đẹp ngay trong 3 giây. |

---

## 2. Trợ Lý Chỉnh Sửa Thông Minh Khi Chèn Ảnh & Vẽ (100% Client-Side, Không API AI)

Thay vì gọi AI tạo ảnh tốn phí và dễ làm biến dạng mành cọ thật, Studio tích hợp **bộ xử lý ảnh & căn chỉnh thông minh ngay trên trình duyệt**:

1. **Tự động Tách Nền & Cắt Khung (`Auto Clean & Crop`):**
   - Khi khách tải ảnh/logo có nền trắng hoặc sáng, thuật toán tự động chuyển vùng nền sáng thành **trong suốt (`alpha = 0`)** để lộ lớp nan cọ bên dưới.
   - Cho phép cắt nhanh theo 3 dáng: *Vuông mộc*, *Tròn ấn triện*, *Khung vòm cổ*.
2. **Chuyển Ảnh Thành Nét Vẽ Stencil Có Thanh Tinh Chỉnh (`Smart Photo-to-Stencil`):**
   - Áp bộ lọc `Grayscale -> Contrast Boost -> Sobel Edge + Adaptive Threshold` biến ảnh chụp thành nét mực đơn sắc (`#2D1F16` nâu gỗ trầm, `#3B4D4B` chàm, hoặc `#8B261D` đỏ son).
   - Có **2 thanh trượt tức thì** để người dùng tự chỉnh lại nét:
     - *Độ đậm/ngưỡng nét (`Threshold`)*: Lọc bỏ chi tiết vụn quá nhỏ khó vẽ lên nan cọ.
     - *Độ mượt nét (`Smoothness`)*: Gom các mảng nét liền mạch để nghệ nhân dễ vẽ tay hoặc cắt rập.
3. **Cảnh Báo Tương Phản & Ngắt Khe Nan (`Contrast & Slat-Gap Guard`):**
   - Tự động kiểm tra màu mực vẽ với màu dải nan bên dưới: nếu khách chọn chữ tối đặt lên dải nan nhuộm chàm đậm (`#3B4D4B`), Studio hiện gợi ý đổi sang mực trắng ngà/vàng nắng để ngoài đời đọc rõ.
   - Khi render xem trước, tự động áp `multiply` + độ mờ nhẹ tại khe rãnh giữa hai nan ngang để nét vẽ **ôm theo từng nan cọ thật** thay vì trông như ảnh dán phẳng.

---

## 3. Bộ Asset Cho Người Dùng Vẽ, Ghép & Hướng Dẫn Trực Quan

### 3.1. Bộ Công Cụ Vẽ Tay Trực Tiếp (`Freehand Drawing Tools`)
- **Cọ vẽ tay (`Palm Brush`):** Vẽ trực tiếp bằng chuột hoặc ngón tay lên mặt nan với 3 đầu cọ (`Nét mảnh 2mm`, `Nét vừa 4mm`, `Nét to 8mm`).
- **4 Màu Mực Vẽ Thực Tế (làm được bằng sơn/màu vẽ thủ công):** Nâu gỗ trầm (`#2D1F16`), Chàm xanh (`#3B4D4B`), Đỏ son ấn triện (`#8B261D`), Trắng ngà (`#F4F1EA`).
- **Tẩy nét (`Eraser`) + Hoàn tác (`Undo/Redo` tối đa 20 bước) + Xóa lớp vẽ.**

### 3.2. Kho Sticker Vector Nghệ Thuật Bản Địa Đồng Thịnh — ATK Định Hóa (`public/stencils/`)
*Tuyệt đối không dùng hình vẽ tọa độ thô sơ hoặc lai căng lệch vùng văn hóa; toàn bộ sticker là nét vẽ khắc gỗ nghệ thuật (xuất từ thiết kế vector chuyên sâu, cho phép đổi màu mực & kích thước tự do):*

| Nhóm chủ đề | File Asset thật (`public/stencils/`) | Ý nghĩa văn hóa địa phương |
|---|---|---|
| **Cảnh sắc Định Hóa – Thái Nguyên** | `doi-che-rung-co-dinh-hoa.svg` | Đồi chè bậc thang & rừng cọ vùng chiến khu ATK Định Hóa. |
| **Di sản Tày/Nùng ATK** | `dan-tinh-nha-san-tay.svg` | Đàn Tính 2 dây (hát Then UNESCO) & nhà sàn mái cọ Làng Bầng. |
| **Hoa văn Thổ cẩm & Sen Việt** | `tho-cam-hoa-sen-atk.svg` | Đường diềm quả trám thổ cẩm Tày/Nùng kết hợp hoa sen & ấn triện. |

### 3.2b. Hệ Thống Tùy Biến Chữ & Decor Chữ Nghệ Thuật (`Typography & Text Decor`)
Khách hàng có thể tự do cá nhân hóa chữ viết/lời chúc/tên quán trên Studio:
- **Chọn Phong Cách Font (hỗ trợ đầy đủ dấu tiếng Việt):**
  - *Thư pháp nét cọ mềm:* `Charm`, `Dancing Script`, `Pattaya`.
  - *Cổ điển khắc gỗ / Di sản:* `Playfair Display`, `Cormorant Garamond`.
  - *Hiện đại tối giản (dễ đọc cho bảng hiệu quán):* `Be Vietnam Pro`.
- **Tùy chỉnh Màu Mực & Tương Phản:**
  - Chọn trong **6 màu mực thủ công** (Nâu gỗ `#2D1F16`, Đỏ son `#8B261D`, Vàng đồng `#B8860B`, Trắng ngà `#F4F1EA`, Chàm `#3B4D4B`, Xanh rêu `#4A5D23`).
  - Bật/tắt **Viền chữ tương phản (Outline Stroke)** & **Đổ bóng nhẹ** giúp chữ luôn sắc nét kể cả khi đặt trên dải nan màu đậm.
- **Bố Cục & Decor Quanh Chữ:**
  - Chọn hướng xếp: **Ngang**, **Dọc kiểu câu đối/liễn treo**, hoặc **Uốn cong nhẹ**.
  - Gắn **Khung triện son** (*Vuông / Tròn*), **Dấu ấn tên riêng / *"Đồng Thịnh"***, hoặc **Viền hoa văn thổ cẩm** kẹp hai đầu chữ.

### 3.3. Đồ Đính Kèm, Kiểu Nẹp & Hiệu Ứng Decor Thực Tế (`Decor Add-ons`)
Ngoài màu nan cọ (4 màu thảo mộc) và hình vẽ/chữ, khách có thể tùy chọn thêm các phụ kiện thật mà cô chú nghệ nhân Đồng Thịnh gắn trực tiếp lên tấm mành:
- **Kiểu & Màu Thanh Nẹp Gỗ / Tre (4 lựa chọn):** Gỗ trầm (`#3D2B1F`), Tre vàng mộc (`#D6C38B`), Nâu hun khói (`#6E4F3A`), Sơn chàm (`#3B4D4B`).
- **Phụ kiện đính kèm bật/tắt (`attachments[]`):**
  1. `hemp_rope_hanger` — **Dây treo thừng đay bện** ở thanh trên (mặc định có).
  2. `bottom_tassels` — **Tua rua chỉ đay / sợi thổ cẩm** thả rủ ở mép dưới.
  3. `bamboo_chimes` — **Ống chuông tre / gỗ nhỏ** buộc hai góc dưới (phát tiếng nhẹ khi gió thổi).
  4. `brocade_border` — **Nẹp viền vải thổ cẩm Tày/Nùng** hai bên hông tấm mành.
  5. `wooden_qr_tag` — **Thẻ gỗ ấn triện khắc tên + QR Hộ chiếu số** treo góc phải dưới.
- **Tùy chọn hiệu ứng bề mặt trên Studio:** Phủ bóng nắng nhẹ (mộc), Hun khói cổ điển (ấm trầm), hoặc Phủ dầu bảo vệ chống ẩm ngoài trời (chỉ tăng nhẹ độ bóng trên Preview & ghi vào Phiếu lệnh xưởng).

### 3.4. Bộ Asset GIF / Animated WebP Hướng Dẫn Thao Tác (`public/guides/`)
Dùng hình ảnh động ngắn (`3–4 giây`, dung lượng `< 300 KB`, lặp nhẹ hoặc chạy khi mở hướng dẫn) để khách **nhìn là biết vẽ và mở Cam ngay** không cần đọc chữ dài:
1. `guide-select-slats.webp` — Mô phỏng chạm/kéo tô màu các dải nan ngang.
2. `guide-place-and-draw.webp` — Mô phỏng đặt sticker vào vùng an toàn giữa cột chỉ + kéo thanh chỉnh nét Stencil + vẽ tay.
3. `guide-live-camera.webp` — Mô phỏng bật Cam thực tế chĩa vào tường/cửa sổ, kéo tấm mành khớp kích thước và bấm chụp ảnh.
*(Tuân thủ `@media (prefers-reduced-motion: reduce)`: tự động thay bằng ảnh tĩnh PNG khi người dùng tắt chuyển động.)*
