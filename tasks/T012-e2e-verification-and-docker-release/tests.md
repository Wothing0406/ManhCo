# Kế hoạch và kết quả kiểm thử — T012 — Kiểm thử E2E toàn hệ thống & Đóng gói Docker Release

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Chạy bộ test E2E Playwright toàn luồng chính + ca từ chối quyền Camera | Toàn bộ luồng PASS, 0 console error, 0 request AI ngoài | Vitest / Playwright / CLI | Chưa chạy |
| TC-02 | AC-02 | Build docker build & chạy docker compose up | Image non-root khởi động sạch, HEALTHCHECK healthy, các route chính phản hồi 200 | Vitest / Playwright / CLI | Chưa chạy |
