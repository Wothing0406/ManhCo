# 02. Hành Trình UX & Cấu Trúc Trang Chủ Di Sản (`/`)

## 1. Nguyên Tắc Trang Chủ: "Hiểu Nghề Trước — Sáng Tạo Sau"
Thứ đầu tiên người truy cập muốn biết không phải là bảng công cụ kỹ thuật, mà là: **Mành cọ là gì? Trông thực tế ra sao? Dùng vào việc gì?**

### Cấu Trúc 5 Khối Trên Trang Chủ (`/`)

1. **Khối 1 — Hero Di Sản Đồng Thịnh (Above the fold):**
   - Tiêu đề (*Playfair Display*): *"Hồn Cọ Vùng Cao Thái Nguyên — Tự Tay Phối Dệt Tác Phẩm Của Riêng Bạn"*.
   - Mô tả ngắn: Giới thiệu làng nghề truyền thống **Làng Bầng – Đồng Thịnh** vùng chiến khu **ATK Định Hóa, Thái Nguyên** (hình thành từ thập niên 1980, công nhận làng nghề năm 2013): từ phần **cật cứng của cuống lá cọ bánh tẻ**, nghệ nhân róc gai, chẻ 9–12 nan mỗi cuống, vót nhẵn đều tay và phơi nắng dệt cùng chỉ dù trắng ngà.
   - Hình ảnh trung tâm: Ảnh cận cảnh mành cọ thật (`image_89d1fc.jpg`) không qua chỉnh sửa giả tạo.
   - 2 nút hành động: **"Vào Xưởng Lắp Ráp (Miễn phí)"** (`/studio`, đỏ son `#8B261D`) và **"Xem Mành Cọ Làm Được Gì?"** (cuộn xuống Khối 3).

2. **Khối 2 — Mành Cọ Đồng Thịnh Là Gì? (Quy Trình 4 Bước Thủ Công Đúng Truyền Thống):**
   - 4 thẻ mộc bản kể đúng kỹ thuật thật tại **Làng Bầng, Co Quân, Ru Nghệ (xã Đồng Thịnh)**:
     1. **Chọn cuống lá cọ bánh tẻ trên đồi ATK Định Hóa:** Lên đồi chọn những tàu cọ khỏe, phần cuống dài thẳng (mỗi cuống chỉ lấy được **9–12 nan** đạt chuẩn).
     2. **Róc gai, lột cật & vót nan nhẵn mịn:** Tước lấy phần cật cứng bên ngoài cuống cọ, dùng dao nhỏ sắc vót đều tăm tắp để sợi chỉ khi dệt không bị cứa đứt.
     3. **Phơi nắng tự nhiên & Nhuộm thảo mộc (tùy chọn):** Phơi khô dọc đường làng dưới nắng vùng cao để nan lên sắc vàng rơm – xanh cọ dịu, nhẹ, bền và chống mối mọt tự nhiên; nan nhấn nhuộm nhẹ màu vàng sáng/chàm Tày.
     4. **Dệt cột chỉ dù trên khung truyền thống:** Ghép sát hàng trăm nan ngang (từ `88` đến `352+` nan tùy khổ) bằng các cột chỉ trắng ngà song song, cắt phẳng hai đầu và kẹp nẹp gỗ.

3. **Khối 3 — Mành Cọ Làm Được Những Gì? (3 Ứng Dụng Chuẩn):**
   Mỗi thẻ ghi rõ **kích thước thật, công dụng thực tế, và nhãn *"Giá ước tính tham khảo"***:
   - **Tranh Mành Mini Để Bàn (`A4 — 21x30cm`):** Quà lưu niệm du lịch bỏ gọn vào vali/balo, decor bàn làm việc, bảng menu mini quán cà phê.
   - **Mành Treo Tường Decor (`40x60cm`):** Tranh treo phòng khách, góc trà, homestay; phối dải nan màu + họa tiết bản địa + chữ thư pháp.
   - **Mành Cửa Sổ Chắn Nắng (`80x120cm`):** Rèm cửa sổ/vách ngăn không gian xanh cho quán cà phê, homestay phong cách Đông Dương (Indochine), lọc nắng tạo vệt sáng ấm.

4. **Khối 4 — Điểm Khác Biệt & Đội Ngũ Nghệ Nhân Thái Nguyên:**
   - Giải thích hành trình **Tự lắp ráp -> Mở Cam thực tế ướm vào tường/phong cảnh -> Nghệ nhân đan thật -> Quét QR xem câu chuyện**.
   - **Danh sách Xưởng / Cô chú Nghệ nhân (từ DB thật):** Mỗi thẻ hiển thị Tên nghệ nhân & địa danh Đồng Thịnh, **Tuổi nghề** (VD: `25 năm`), **Đánh giá trung bình** (VD: `4.9★`), **Số đơn đã đặt trên web**, và nút xem thử mẫu **Hộ chiếu số QR**.
   - *(Nếu DB chưa có xưởng khi vừa deploy trước khi đi thực địa: hiển thị minh bạch thẻ mời kết nối xưởng Thái Nguyên & cho phép khách gửi thiết kế để Admin kết nối hộ dệt đầu tiên — tuyệt đối không bịa xưởng giả.)*

5. **Khối 5 — Đặt Lịch Trải Nghiệm "1 Ngày Làm Nghệ Nhân" & Footer:**
   - Form gọn đăng ký nhóm/cá nhân muốn về làng nghề Đồng Thịnh tự tay vót nan, vẽ mành (`POST /api/visit-requests`).
   - Liên hệ điều phối, link tra cứu đơn (`/track`) và cổng quản trị (`/admin`).
