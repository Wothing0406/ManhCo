4rew. Vận Hành Admin, Sinh Phiếu Lệnh PNG Zalo & Magic Link

## 1. Generator Ảnh Phiếu Lệnh Sản Xuất PNG (1080 x 1920px)

- Dùng `sharp` hoặc `@napi-rs/canvas` / `satori` + `@resvg/resvg-js` phía server (`src/server/services/production-sheet.service.ts`) để render ảnh PNG độ nét cao **không phụ thuộc trình duyệt** khi Admin bấm **"Giao Xưởng & Tạo Phiếu Zalo"**.
- **Bố cục 1 trang dọc tối ưu màn hình Zalo điện thoại:**
  1. **Thanh tiêu đề (Nền gỗ trầm `#3D2B1F`, chữ trắng to):** `PHIẾU DỆT PHÔI MÀNH CỌ TRƠN • MÃ #MC-261101`
  2. **Khối kích thước cực lớn (Nền vàng nhạt `#FAF4E4`, viền đỏ son):** `KHỔ: 40 x 60 CM • TỔNG 176 NAN • 5 CỘT CHỈ (XƯỞNG KHÔNG CẦN VẼ)`
  3. **Ảnh mẫu sản phẩm:** Ảnh `procedural_preview_url` chiếm ~45% chiều cao phiếu (kèm ảnh thu nhỏ `camera_mockup_url` nếu khách có chụp không gian lắp đặt).
  4. **Bảng Đếm Nan Theo Từng Dải (Từ trên xuống dưới):** In cỡ chữ `28px` đậm từng dòng từ `slat_rle_json` (VD: `Nan 1 – 12: Xanh cọ mộc (12 nan)`).
  5. **Bộ Phụ Kiện Charm 3D Xuất Kho & Gói Hoàn Thiện (`DIY_KIT` / `PRE_ASSEMBLED`):** Liệt kê danh sách charm gỗ/decal nổi + chữ gỗ + ghi chú riêng phần đóng gói (tách biệt với công dệt phôi trơn của xưởng).

---

## 2. Bảo Mật & Trải Nghiệm Magic Link Nghệ Nhân (`/artisan/order/[token]`)

1. **Sinh Token An Toàn:**
   - Dùng `crypto.randomBytes(32).toString('base64url')` làm raw token gửi trong link cho cô chú; DB chỉ lưu **`SHA-256(rawToken)`** vào `orders.artisan_magic_token_hash` (kèm `magic_token_expires_at` = `+7 ngày`).
2. **Giao Diện Không Mật Khẩu:**
   - Mở link là thấy ngay: Mã đơn, Ảnh mẫu to hết chiều ngang, Bảng đếm nan chữ to, và đúng 2 nút bấm khổng lồ:
     - **"NHẬN LÀM TẤM NÀY"** -> Hiện 2 ô số to: _Tiền công cô chú nhận (VNĐ)_ + _Số ngày làm xong_ -> Bấm **"GỬI XÁC NHẬN"**.
     - **"KHÔNG LÀM ĐƯỢC"** -> Chọn 1 trong 3 lý do nhanh (_Đang bận việc đồng/mùa vụ_, _Hết nguyên liệu nan màu_, _Mẫu chữ/hình quá khó_).
3. **Admin Nhập Hộ Nghệ Nhân:**
   - Nếu cô chú chỉ xem Ảnh Phiếu PNG trên Zalo rồi gọi điện/nhắn tin báo giá lại, Admin bấm **"Nhập giá xưởng hộ nghệ nhân"** trên `/admin/orders/[id]` để chuyển sang `WORKSHOP_QUOTED` -> cộng phí ship & biên độ vận hành -> chuyển `FINAL_QUOTE_SENT` báo cho khách.

---

## 3. Thông Báo Đơn Về Email Admin & Phối Hợp Zalo Cho Cô Chú (Outbox Pattern, `0đ`)

### 3.1. Luồng Thực Tế: Khách Đặt → Gửi Email Về Admin → Admin Copy Gửi Zalo / Gọi Cho Cô Chú → Xác Nhận Trên Dashboard

1. **Khách gửi đơn (không cần login):** Hệ thống lưu `orders` + `order_items` + `order_events` thành công trong PostgreSQL trước (`COMMIT` ACID), sau đó tạo bản ghi trong **`notification_logs`** (`status = PENDING`, `channel = EMAIL_ADMIN`).
2. **Gửi Email tự động ngay về hộp thư Admin (`OrderNotifierService`):**
   - Dùng **Resend Free Tier (`3.000 email/tháng` `0đ`)** hoặc **Gmail SMTP (`0đ`)** gửi tức thì về email Người Quản Lý gồm đầy đủ:
     - Mã đơn (`#MC-261101`), Tên khách, **SĐT & Zalo khách**
     - Hình thức nhận (`Lấy tại xưởng / Ship / Làm Workshop`), Địa chỉ & khoảng cách (`km`)
     - Danh sách các mẫu trong giỏ (khổ `W x H`, số lượng, `Giá mẫu tham khảo`) + **Ảnh mẫu thiết kế (`procedural_preview_url`)** & **Ảnh Cam ướm tường** + Xưởng khách ưu tiên chọn
     - Link mở thẳng chi tiết đơn trên `/admin/orders/[id]`.
   - Đồng thời hiển thị thông báo đơn mới ngay trên **Admin Dashboard**.
3. **Admin gửi cho cô chú Xưởng qua Zalo (3 giây, `0đ`):**
   - Mở `/admin/orders/[id]` trên Dashboard -> bấm **"Tải Ảnh Phiếu Lệnh PNG (1080x1920)"** + **"Copy tin nhắn kèm Magic Link"** (hoặc bấm nút **Mở chat Zalo `https://zalo.me/<SĐT>`**) để gửi cho cô chú nghệ nhân Đồng Thịnh, hoặc gọi điện trực tiếp.
4. **Xác nhận & Điều chỉnh khi Xưởng báo thiếu màu / sai khổ (`/quan-ly-noi-bo/don-hang`):**
   - Trong Admin, mỗi xưởng được cấu hình **Màu nan đang có sẵn (`availableColors`)**, **Khổ mành nhận dệt (`availableSizeCodes` & `maxWidthCm × maxHeightCm`)** và **Trạng thái nhận đơn** (`ACTIVE` / `OUT_OF_MATERIAL` / `OVERLOADED`).
   - Khi xưởng báo hết màu nan hoặc quá khổ khung, Admin dùng nút **"Sửa thông số theo năng lực xưởng"** (`PATCH /api/admin/orders/[id]/adjust`) để đổi màu nan thay thế, chỉnh kích thước khả thi, hoặc chuyển sang xưởng khác; hệ thống tự tính lại giá tham khảo + sinh lại **Phiếu Rập Phôi Mành Trơn + Danh sách Charm 3D xuất kho** + tạo sẵn **Tin nhắn Zalo/SMS chuẩn 1 chạm copy** gửi khách xác nhận trước khi dệt.
   - Mọi thay đổi đều lưu nhật ký **`order_events`** để không bao giờ bị thất lạc hay quên đơn dù mạng yếu.

### 3.2. Thiết Kế Outbox Bền Vững (`0đ`, Không Làm Sập Đơn Hàng)

- **Non-blocking Outbox:** Tuyệt đối không chờ SMTP/Email API trả lời mới cho tạo đơn. Nếu gửi email bị chậm hoặc lỗi mạng, đơn hàng vẫn lưu an toàn 100% trên Admin Dashboard và `notification_logs` ghi `FAILED` + nút **"Gửi lại thông báo"** (`POST /api/admin/orders/[id]/notify-retry`).
- **Tránh tốn `2.5tr/năm` cho Zalo OA Growth & phí ZNS:** Giai đoạn thi `SV_STARTUP` và vận hành ổn định ban đầu chỉ cần **Email Admin + Dashboard + Copy gửi Zalo cá nhân (`0đ` mãi mãi)**. Sau này nếu hợp tác với HTX có GPKD và muốn tự động hóa Zalo OA/ZNS thì chỉ cần bật thêm channel `ZALO_OA` trong Adapter mà không sửa code lõi.
