# Kế hoạch và kết quả kiểm thử — T011 — Hộ Chiếu Số QR (/passport/[code]) & Đánh giá ACID uy tín xưởng

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Admin upload ảnh thành phẩm thật & bấm Kích hoạt QR | Transaction tạo digital_passports + QR PNG + tăng workshops.completed_orders_count += 1 | Vitest / Playwright / CLI | Chưa chạy |
| TC-02 | AC-02 | Khách quét QR mở /passport/[code] | Xem ảnh thật, video nghệ nhân, tuổi nghề, hướng dẫn chống mốc bảo quản, vị trí Đồng Thịnh | Vitest / Playwright / CLI | Chưa chạy |
| TC-03 | AC-03 | Khách ở đơn DELIVERED gửi đánh giá 1–5 sao (chỉ 1 lần/đơn) | Transaction lưu workshop_reviews, tính lại rating_avg & rating_count; gửi lần 2 bị chặn 409/422 | Vitest / Playwright / CLI | Chưa chạy |
