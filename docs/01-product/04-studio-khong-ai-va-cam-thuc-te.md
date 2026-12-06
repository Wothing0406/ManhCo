# 04. Studio Lắp Ráp Không AI & Mở Cam Thực Tế Ướm Phong Cảnh

## 1. Vì Sao Studio Phải "Không Cần AI" (`Zero-AI Procedural Engine`)?
1. **Giữ đúng 100% chất liệu mành cọ thật (Xưởng dệt phôi trơn):** Khảo sát thực tế tại Đồng Thịnh cho thấy nghệ nhân chỉ nhận dệt phôi mành cọ trơn theo các khổ & màu nan sẵn có (không nhận vẽ mỹ thuật trực tiếp lên nan cọ). Studio vì vậy giữ mặt phôi nan cọ chuẩn thật và tách phần trang trí thành **Bộ phụ kiện Decor Nổi 3D (Relief Charm Kit)**.
2. **Chi phí 0đ & Tốc độ tức thì:** Khách kéo-thả, đổi màu nan, gắn charm 3D nổi khối ngay trên Canvas mà **không tốn tiền API AI tạo ảnh**, không chờ 15–30 giây.
3. **100% khớp sản xuất 2 luồng:** Mọi thiết kế xuất thành **(a) Thông số dệt phôi trơn cho xưởng** (số lượng nan từng màu, kích thước lọt trong giới hạn xưởng) và **(b) Danh sách Phụ kiện 3D rời** (gỗ khắc laser, chữ gỗ nổi, hoa lá ép, thẻ QR) theo 2 gói giao hàng.

---

## 2. Trải Nghiệm Studio 3 Bước (`/studio`)

### Bước 1: Chọn Xưởng (Đồng Bộ Năng Lực Thật), Khổ Mẫu & Màu Nan Phôi Trơn
- **Ràng buộc năng lực xưởng động (`Dynamic Constraints`):** Khi chọn một xưởng nghệ nhân cụ thể, hệ thống tự động khóa các **màu nan tạm hết** và **khổ mẫu vượt khung dệt** của xưởng đó để tránh đặt đơn sai năng lực thật.
- **Chọn nhanh 1 trong 3 khổ mẫu phổ thông:**
  - `A4_DESK` (`21 x 30 cm`, `88 nan ngang`, `3 cột chỉ dọc`)
  - `WALL_40_60` (`40 x 60 cm`, `176 nan ngang`, `5 cột chỉ dọc`)
  - `BLIND_80_120` (`80 x 120 cm`, `352 nan ngang`, `9 cột chỉ dọc`)
- **HOẶC Chế độ May Đo Kích Thước Riêng (`CUSTOM`):** Khách nhập trực tiếp `Rộng cm` × `Cao cm` trong giới hạn khung dệt của xưởng đang chọn (mặc định `20–200 cm` × `20–250 cm`).
- **Tô màu nan theo dải ngang:** Chọn trong các màu thảo mộc thật đang có tại xưởng (VD: *Xanh cọ non*, *Vàng rơm mộc*, *Vàng sáng nhấn*, *Chàm*, *Nâu gụ*).

### Bước 2: Gắn Phụ Kiện Decor Nổi 3D (3D Relief Decor Kit) & Chọn Gói Hoàn Thiện
*(Tuân theo quy chuẩn vị trí & bộ asset chi tiết tại [08-quy-chuan-chen-va-tai-san-ve.md](08-quy-chuan-chen-va-tai-san-ve.md))*
- **Bộ phụ kiện Decor Nổi 3D (Charm / Gỗ khắc / Hoa khô ép / Thẻ QR):**
  - Charm gỗ khắc laser bản địa (Đồi chè Định Hóa, Nón lá, Chim lạc, Hoa sen, Trống đồng), Chữ thư pháp gỗ nổi, Cụm hoa khô/lá cọ ép nổi, hoặc mẫu cắt rời (`Die-cut`) từ hình/nét khách tự vẽ.
  - Trên Canvas 2D/2.5D hiển thị **hiệu ứng nổi khối (`drop-shadow` theo hướng sáng) + ghim cài/keo gắn**, tự tính **kích thước vật lý thật (`cm`)** và cảnh báo nếu charm quá to so với khổ mành.
- **2 Lựa chọn Gói hoàn thiện (`assemblyMode`):**
  - **`DIY_KIT` (Bộ Kit Tự Tay Gắn):** Giao phôi mành cọ trơn từ xưởng + túi phụ kiện 3D cắt sẵn + keo chuyên dụng + bản rập vị trí gắn (phù hợp khách du lịch & học sinh/sinh viên trải nghiệm).
  - **`PRE_ASSEMBLED` (Đội Ngũ Gắn Hoàn Thiện Sẵn):** Đội ngũ vận hành nhận phôi mành từ xưởng và gắn cố định đầy đủ phụ kiện 3D đúng tọa độ thiết kế trước khi giao khách.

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
