# 01. Tài Liệu Yêu Cầu Sản Phẩm & Phân Quyền Vai Trò (PRD & Roles)

## 1. Bốn Nỗi Đau Thực Tế Cần Giải Quyết
1. **Nghệ nhân làng nghề Đồng Thịnh (Thái Nguyên):** Chủ yếu làm mành che nắng khổ lớn truyền thống, khó tiếp cận thị hiếu thẩm mỹ trẻ/quốc tế; bán qua thương lái bị ép giá và thiếu kênh kể câu chuyện văn hóa đằng sau từng nan cọ.
2. **Khách du lịch (B2C):** Mành truyền thống quá dài và nặng, khó mang về qua máy bay/tàu xe; thiếu tính cá nhân hóa và trải nghiệm đồng sáng tạo.
3. **Chủ quán cà phê, homestay, kiến trúc sư (B2B):** Muốn dùng vật liệu mành cọ mộc cho không gian xanh/Indochine nhưng không hình dung được mẫu và kích thước có hợp với tường/cửa sổ/phong cảnh quán trước khi đặt đan.
4. **Khoảng trống vận hành vùng cao:** Cô chú nghệ nhân lớn tuổi không dùng được app bán hàng phức tạp hay tự đăng ký tài khoản; việc báo giá và quy đổi mẫu vẽ sang số lượng nan cọ dễ sai lệch.

---

## 2. Phân Quyền Hệ Thống — 4 Vai Trò Rõ Ràng (RBAC & Responsibilities)

| Vai trò | Định nghĩa | Quyền & Việc được làm trên Web | Giới hạn / Bảo vệ |
|---|---|---|---|
| **1. Khách Du Lịch (B2C)** | Người mua quà lưu niệm, trang trí nhà, khách tham quan | **Không cần đăng nhập/tạo tài khoản:** Xem trang chủ Di sản; lắp ráp nhiều mẫu ở Studio (Không AI); mở **Cam thực tế** ướm tường; thêm vào **Giỏ hàng (`/cart`)**; lọc & chọn **Xưởng phù hợp tay nghề**; chọn **Lấy trực tiếp tại xưởng / Gửi ship / Làm Workshop tại làng nghề**; tra cứu `/track`; quét QR Hộ chiếu số; **đánh giá 1–5 sao sau khi nhận hàng**. | Lưu phiên ẩn danh bằng cookie/session an toàn; chỉ gửi đánh giá được khi đơn ở trạng thái `DELIVERED` (xác thực qua mã đơn + 4 số cuối SĐT hoặc mã QR). |
| **2. Khách Decor / Quán (B2B)** | Chủ quán cà phê, homestay, resort, KTS | Toàn bộ quyền B2C (không cần login) + thiết kế nhiều mẫu kích thước may đo `W x H` khác nhau gom chung vào **1 Giỏ hàng** với số lượng từng mẫu (`quantity`), ghim vị trí công trình trên bản đồ OSM, chọn xưởng có năng lực làm đơn lô lớn & tay nghề stencil. | Mọi giá trên web đều hiển thị *"Giá mẫu tham khảo"* chờ xưởng chốt công & tiến độ thật. |
| **3. Cô Chú Nghệ Nhân (Workshop / Tổ dệt)** | Hộ làm nghề tại Đồng Thịnh, Thái Nguyên | **KHÔNG tự đăng ký tài khoản.** Nhận **Ảnh Phiếu Lệnh 1 trang qua Zalo** và **Magic Link không mật khẩu** (`/artisan/order/[token]`) để xem ảnh mẫu, bảng đếm nan RLE, bấm 1 chạm *"Nhận làm + Nhập giá công"* hoặc *"Từ chối"*. | Chỉ xem được đúng đơn hàng gắn với Magic Token còn hiệu lực; không truy cập dữ liệu khách hàng khác hoặc bảng quản trị. |
| **4. Quản Trị Viên (Admin / Đội Dự Án)** | Đầu mối vận hành kết nối làng nghề Thái Nguyên | Đăng nhập `/admin` (JWT/Session RBAC): Tạo & quản lý hồ sơ Xưởng nghệ nhân (tuổi nghề, video, năng lực); bật/tắt nguyên liệu & bảng giá; điều phối đơn -> xuất PNG Zalo + Magic Link; nhập giá chốt hộ nghệ nhân; upload ảnh thành phẩm kích hoạt QR; cấu hình tọa độ Hub Thái Nguyên. | Bắt buộc xác thực Admin; mọi thao tác chốt đơn/kích hoạt QR được ghi log vào `order_events`. |

---

## 3. Tiêu Chí Thành Công Cốt Lõi
- Khách lần đầu vào trang chủ hiểu ngay trong 10 giây **Mành cọ Đồng Thịnh là gì** và **làm được gì** (`21x30cm`, `40x60cm`, `80x120cm`).
- Thiết kế từ lúc mở Studio đến lúc mở **Cam thực tế ướm phong cảnh** diễn ra mượt mà trên trình duyệt di động, **0 đồng chi phí AI**.
- Nghệ nhân lớn tuổi đọc hiểu được Phiếu lệnh sản xuất trong 10 giây trên điện thoại mà không cần hướng dẫn phần mềm.
