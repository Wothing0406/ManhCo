# Kế hoạch và kết quả kiểm thử — T010 — Magic Link Nghệ Nhân (/artisan/order/[token]) & Chốt giá hộ

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Cô chú mở /artisan/order/[token] hợp lệ trên mobile | Hiển thị tương phản cao, chữ ≥18px, ảnh mẫu, bảng đếm nan RLE, không yêu cầu mật khẩu | Vitest / Playwright / CLI | Chưa chạy |
| TC-02 | AC-02 | Cô chú bấm NHẬN LÀM, nhập giá công + số ngày và gửi | Cập nhật workshop_quoted_price, chuyển trạng thái WORKSHOP_QUOTED; token sai/hết hạn trả lỗi rõ ràng | Vitest / Playwright / CLI | Chưa chạy |
| TC-03 | AC-03 | Admin nhập giá hộ nghệ nhân & chốt báo giá cho khách | PATCH /api/admin/orders/[id]/quote chuyển FINAL_QUOTE_SENT -> CUSTOMER_CONFIRMED -> IN_PRODUCTION | Vitest / Playwright / CLI | Chưa chạy |
