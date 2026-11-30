# Kế hoạch và kết quả kiểm thử — T009 — Sinh Ảnh Phiếu Lệnh PNG 1080x1920 Zalo & Điều Phối Đơn

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Admin mở đơn QUOTE_REQUESTED, chọn xưởng và bấm Gán Xưởng & Xuất Phiếu | Sinh file PNG 1080x1920px chứa mã đơn, khổ, ảnh mẫu, bảng đếm nan RLE chữ to và lưu production_sheet_url | Vitest / Playwright / CLI | Chưa chạy |
| TC-02 | AC-02 | Sinh Magic Token gửi cô chú | Raw token 32 bytes chỉ trả 1 lần cho Admin copy gửi Zalo; DB chỉ lưu SHA-256 hash + hạn 7 ngày | Vitest / Playwright / CLI | Chưa chạy |
