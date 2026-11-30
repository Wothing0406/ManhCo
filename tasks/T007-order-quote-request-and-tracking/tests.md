# Kế hoạch và kết quả kiểm thử — T007 — Trang Đặt hàng RFQ (Giá tham khảo) & Tra cứu /track

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Khách xem trang đặt hàng /order/[designId] | Hiển thị tách bạch Giá chế tác tham khảo + Phí ship ước tính kèm nhãn 'Giá ước tính tham khảo' | Vitest / Playwright / CLI | Chưa chạy |
| TC-02 | AC-02 | Khách nhập SĐT VN hợp lệ + Zalo + ghim map và bấm Gửi Yêu Cầu | Tạo orders (QUOTE_REQUESTED) + order_events trong transaction, trả order_code | Vitest / Playwright / CLI | Chưa chạy |
| TC-03 | AC-03 | Khách vào /track nhập order_code + 4 số cuối SĐT | Xem đúng trạng thái hiện tại, giá chốt (nếu có) và lịch sử sự kiện; nhập sai 4 số cuối trả 404 | Vitest / Playwright / CLI | Chưa chạy |
