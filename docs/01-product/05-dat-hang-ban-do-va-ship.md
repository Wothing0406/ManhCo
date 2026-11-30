# 05. Giỏ Hàng Không Login, Chọn Xưởng Theo Tay Nghề, 3 Hình Thức Nhận & Ship

## 1. Trải Nghiệm Không Cần Đăng Nhập & Giỏ Hàng Đa Mẫu (`/cart`)
- **Khách hàng KHÔNG cần đăng ký hay đăng nhập** ở bất kỳ bước nào. Trình duyệt lưu `guest_session_id` (UUID) giúp giữ nguyên các mẫu đã thiết kế và Giỏ hàng ngay cả khi tải lại trang.
- **Luồng Giỏ Hàng (`Studio -> Giỏ hàng -> Chốt Yêu Cầu`):**
  1. Từ Studio (`/studio`), khách thiết kế xong 1 mẫu -> bấm **"Thêm vào giỏ hàng"** (hoặc *"Đặt ngay mẫu này"*).
  2. Khách có thể quay lại Studio thiết kế thêm mẫu khác (VD: 1 tranh `A4` làm quà + 2 rèm cửa sổ may đo `95x140cm` cho quán cà phê) rồi gom chung vào **1 Giỏ hàng (`/cart`)**.
  3. Tại `/cart`, khách tăng/giảm số lượng từng mẫu, xóa mẫu, xem tổng **`Giá mẫu tham khảo`** của cả giỏ hàng và bấm **"Tiếp tục chọn xưởng & hình thức nhận"**.

---

## 2. Lựa Chọn Xưởng Phù Hợp Với Tay Nghề (`Skill-Matched Workshop Selector`)
Khi đặt hàng từ Giỏ hàng (`/checkout`), hệ thống tự động đối chiếu cấu hình các mẫu trong giỏ với năng lực từng xưởng ở Đồng Thịnh:
- **Tiêu chí khớp tự động:**
  - *Năng lực khổ dệt:* `workshop.max_width_cm >= max(item.width_cm)` và `max_height_cm >= max(item.height_cm)`.
  - *Tay nghề kỹ thuật:* Nếu giỏ có vẽ tay / ảnh Stencil -> ưu tiên lọc xưởng có `supports_stencil = true`.
  - *Tay nghề chuyên môn (`specialty_tags`):* VD *"Chuyên tranh mini thư pháp"*, *"Chuyên rèm cửa khổ lớn quán cà phê"*, *"Đan nan nhuộm chàm truyền thống"*.
- **Thông tin hiển thị giúp khách chọn dễ:** Tuổi nghề (`craft_years`), Sao đánh giá thật (`rating_avg`, `rating_count`), Số đơn đã đặt (`completed_orders_count`), Thời gian làm dự kiến (`avg_lead_days`), và **nhãn trạng thái khớp** (*"Phù hợp 100% với giỏ hàng của bạn"* vs *"Không nhận khổ quá lớn/vẽ stencil"*).
- Vẫn có lựa chọn mặc định: **"Nhờ Admin ghép xưởng Đồng Thịnh phù hợp nhất"**.

---

## 3. Ba Hình Thức Nhận Hàng & Thực Hiện (`fulfillment_type`)
Tại `/checkout`, khách chọn **1 trong 3 hình thức**:

| Hình thức (`fulfillment_type`) | Ý nghĩa thực tế | Yêu cầu địa chỉ / bản đồ | Phí vận chuyển |
|---|---|---|---|
| **1. `PICKUP_AT_WORKSHOP` — Lấy trực tiếp tại xưởng** | Khách du lịch hoặc người ở Thái Nguyên đến tận xưởng cô chú tại Đồng Thịnh kiểm tra và lấy mành trực tiếp. | **Không cần** nhập địa chỉ ship (hiển thị bản đồ chỉ đường tới xưởng Đồng Thịnh). | **`0đ`** |
| **2. `DELIVERY_SHIP` — Gửi ship tận nơi** | Xưởng hoàn thiện, đóng gói và gửi đơn vị vận chuyển tới nhà/quán của khách toàn quốc. | **Bắt buộc** chọn địa giới 3 cấp VN + kéo ghim bản đồ OSM (tính `distance_km` từ Đồng Thịnh). | **Chờ chủ xưởng / ĐVVC báo phí thực tế** khi xác nhận đơn (Viettel Post, GHTK, xe khách...). |
| **3. `WORKSHOP_EXPERIENCE_PICKUP` — Kết hợp Làm Workshop tại làng nghề** | Khách đặt lịch ngày về Đồng Thịnh để tự tay vót/vẽ cùng cô chú nghệ nhân theo mẫu đã chọn, sau đó **mang về trực tiếp hoặc nhờ xưởng gửi ship sau**. | Chọn ngày dự kiến ghé xưởng + số người (`workshop_visit_date`, `group_size`); tùy chọn địa chỉ nếu muốn gửi ship sau. | `0đ` (nếu tự mang về) hoặc báo phí ship thực tế sau nếu gửi về nhà. |

---

## 4. Quy Tắc "Giá Mẫu Tham Khảo — Chờ Chủ Xưởng Xác Nhận"
- Mọi con số trên Studio, Giỏ hàng và Checkout bắt buộc gắn nhãn: **`Giá mẫu tham khảo`**.
- Giải thích rõ: *"Giá trên web chỉ là giá mẫu tham khảo theo diện tích & số nan cọ. Chủ xưởng Đồng Thịnh sẽ kiểm tra bản rập từng mẫu trong giỏ và liên hệ báo giá thật + cước vận chuyển (nếu có) qua Zalo/SĐT của bạn."*
- Công thức giá mẫu tham khảo cho mỗi item (`src/server/services/pricing.service.ts`):
  ```text
  area_m2 = (width_cm * height_cm) / 10000
  base_craft_price = max(min_order_floor, round(area_m2 * price_per_m2_sample))
  unit_estimated_price = base_craft_price
                       + (colored_band_count * dyed_band_unit_fee)
                       + (motif_count * motif_unit_fee)
                       + (has_custom_stencil ? custom_stencil_fee : 0)
  ```

---

## 5. Liên Hệ, Tra Cứu & Đánh Giá Không Cần Đăng Nhập
- Khách bắt buộc nhập: Họ tên/Tên quán, **SĐT**, **Zalo** (checkbox *"Dùng chung SĐT"*), Email (tùy chọn), ghi chú chung cho đơn.
- Vòng đời trạng thái đơn:
  `QUOTE_REQUESTED` → `SENT_TO_WORKSHOP` → `WORKSHOP_QUOTED` → `FINAL_QUOTE_SENT` → `CUSTOMER_CONFIRMED` → `IN_PRODUCTION` → `COMPLETED_PASSPORT` → `SHIPPING` (hoặc `READY_FOR_PICKUP`) → `DELIVERED` (hoặc `CANCELLED`).
- Khách tra cứu tại `/track` bằng `(Mã đơn + 4 số cuối SĐT)` và **đánh giá 1–5 sao ngay trên `/track` hoặc `/passport/[code]`** sau khi đơn ở trạng thái `DELIVERED`.
