# 06. Hồ Sơ Uy Tín Nghệ Nhân, Hộ Chiếu Số QR & Đặt Lịch Workshop

## 1. Minh Bạch Uy Tín Cô Chú Nghệ Nhân Trên Web
Để khách hàng (cả khách du lịch lẫn chủ quán B2B) tin tưởng đặt đơn từ xa tại vùng cao Thái Nguyên, mọi thẻ Xưởng trên Trang chủ, trang Chọn Xưởng và trang Hộ chiếu số đều hiển thị công khai 4 chỉ số thật từ Database:
1. **Địa bàn & Danh tính thật:** Tên nghệ nhân / hộ dệt + Thôn/Xã tại Định Hóa, Thái Nguyên (VD: *Làng Bầng, Đồng Thịnh*).
2. **Tay nghề & Năng lực xưởng:** Chuyên môn nổi bật (`specialty_tags`, VD: *Chuyên vẽ stencil đồi chè/thư pháp*, *Chuyên rèm may đo khổ lớn*), giới hạn khung dệt (`max_width_cm`, `max_height_cm`), khả năng vẽ stencil (`supports_stencil`).
3. **Tuổi nghề (`craft_years`):** Số năm gắn bó với nghề chẻ nan, dệt mành cọ (VD: *28 năm kinh nghiệm*).
4. **Đánh giá thực tế (`rating_avg` / `rating_count`):** Điểm sao trung bình `1.0–5.0` kèm nhận xét và ảnh treo mành thật do khách hàng trước gửi lại.
5. **Số đơn đã đặt & hoàn thành trên web (`completed_orders_count`):** Tự động tăng `+1` trong ACID transaction khi đơn hàng được hoàn tất/giao thành công.

---

## 2. Hộ Chiếu Số QR Code (`/passport/[code]`)
Mỗi tấm mành cọ hoàn thành được buộc kèm 1 thẻ gỗ/giấy kraft in mã QR dẫn tới `/passport/[code]`:
- **Thông tin tác phẩm:** Mã đơn, kích thước (`21x30`, `40x60`, `80x120`), tổng số nan cọ, bảng phối màu thảo mộc, ảnh thành phẩm thật trước khi đóng gói.
- **Quy trình xử lý & Hướng dẫn bảo quản (chống mốc/mối mọt):** Ghi rõ tấm mành đã được phơi nắng/xử lý bề mặt ra sao và 3 lưu ý treo, vệ sinh để bền 5–10 năm.
- **Câu chuyện Nghệ nhân Đồng Thịnh:** Ảnh chân dung + video ngắn (`15–45s`) quá trình vót nan – dệt mành của chính cô/chú làm ra tấm mành đó, kèm bản đồ vị trí xưởng tại Thái Nguyên.
- **Khối Đánh Giá Sau Nhận Hàng:** Khi đơn ở trạng thái `DELIVERED` và chưa từng đánh giá, chủ nhân tấm mành có thể bấm gửi **Đánh giá 1–5 sao + lời nhận xét + ảnh treo thực tế**, cập nhật thẳng vào hồ sơ uy tín của cô chú nghệ nhân.

---

## 3. Đặt Lịch Workshop "1 Ngày Làm Nghệ Nhân"
- Trên Trang chủ và trang Hộ chiếu số có nút **"Đặt lịch trải nghiệm tại làng nghề Đồng Thịnh"**.
- Khách điền: Họ tên, SĐT/Zalo, số lượng người (`group_size`), ngày dự kiến, xưởng muốn ghé (tùy chọn), ghi chú (`POST /api/visit-requests`).
- Admin nhận thông báo trên `/admin` để liên hệ chốt lịch tiếp đón cùng cô chú tại Thái Nguyên.
