# Kế hoạch và kết quả kiểm thử — T002 — Trang chủ Di sản Đồng Thịnh, Uy tín Xưởng & Workshop

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Khách truy cập `/` và `/artisans` | Hiển thị React 3D Storyboard 4 chặng, 3 khổ chuẩn + Custom W×H, nhãn Giá mẫu tham khảo và khu Coi Nghệ Danh | Live `next start` + Vitest (2026-11-28) | PASS (`/` & `/artisans` HTTP 200) |
| TC-02 | AC-02 | Gọi GET /api/workshops | Trả các xưởng ACTIVE bằng cursor pagination; khi DB chưa có xưởng trả `items: []` hiển thị trạng thái chờ kết nối minh bạch | Live `next start` (2026-11-28) | PASS (`WORKSHOPS=200`, `items: []`) |
| TC-03 | AC-03 | Gọi POST /api/visit-requests với SĐT giả `0900000000` và kiểm validator VN | Chặn SĐT rác HTTP 400 `VALIDATION_ERROR`, chấp nhận SĐT nhà mạng VN thật | Live `next start` + Vitest (2026-11-28) | PASS (`FAKE_PHONE_REJECT_CODE=400`, Vitest 4/4) |
