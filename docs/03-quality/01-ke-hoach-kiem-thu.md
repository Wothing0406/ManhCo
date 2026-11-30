# 01. Kế Hoạch Kiểm Thử (Test Strategy & Gates)

## 1. Các Tầng Kiểm Thử
1. **Unit Tests (Vitest):**
   - Thuật toán `slat_rle_json`: kiểm đếm chính xác 88 / 176 / 352 nan, gộp đúng các dải liên tiếp, không mất nan.
   - Công thức `pricing.service.ts`: tính đúng giá tham khảo theo kích thước + số dải màu + stencil.
   - Thuật toán `shipping.service.ts`: phân loại `STANDARD_PARCEL` vs `BULKY_LONG`, Haversine fallback nhân `1.28` khi OSRM lỗi.
   - State machine `order.service.ts`: chặn chuyển trạng thái sai (VD không thể đánh giá khi đơn chưa `DELIVERED`).
2. **API Integration Tests (Vitest + PostgreSQL thật):**
   - Kiểm tra validation Zod từ chối input sai (`422`), trả đúng format `{ success, data, error }`.
   - Kiểm tra RBAC Admin (`401` khi thiếu token), Magic Token sai/hết hạn (`404`/`403`).
   - Kiểm tra ACID transaction khi kích hoạt QR (`completed_orders_count += 1`) và khi gửi review (`rating_avg` & `rating_count` cập nhật chuẩn, chống nộp review kép).
3. **UI & Browser / Device Tests (Playwright + Kiểm thực tế):**
   - Kiểm tra Trang chủ & Studio không phát sinh console error.
   - Kiểm tra luồng **Cam thực tế**: cấp quyền camera giả lập (Playwright `--use-fake-ui-for-media-stream`) VÀ ca **từ chối quyền camera** -> tự động chuyển sang fallback tải ảnh tường thành công.
   - Kiểm tra hiển thị mobile (`390x844`) cho Magic Link nghệ nhân: cỡ chữ ≥ `18px`, không tràn ngang.
4. **Doctor & Integrity Scripts (Chạy mọi task):**
   - `python scripts/check_docs_links.py`
   - `python scripts/check_task_records.py`
   - `npm run typecheck && npm run lint`
