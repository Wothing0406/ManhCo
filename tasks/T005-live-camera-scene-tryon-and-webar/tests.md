# Kế hoạch và kết quả kiểm thử — T005 — Cam Thực Tế ướm phong cảnh (getUserMedia + fallback + WebAR)

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Khách bấm Mở Cam Ướm Phong Cảnh và cấp quyền Camera | Mở video camera sau (environment), kéo-thả/zoom/nghiêng/chỉnh sáng tấm mành đè lên video và chụp ra ảnh PNG ghép hoàn chỉnh | Vitest / Playwright / CLI | Chưa chạy |
| TC-02 | AC-02 | Khách từ chối quyền Camera hoặc thiết bị không có cam | Tự động chuyển sang giao diện tải ảnh tường/quán hoặc 3 cảnh mẫu để ướm thử và chụp lưu bình thường | Vitest / Playwright / CLI | Chưa chạy |
| TC-03 | AC-03 | Đóng modal Camera / rời trang Studio | Giải phóng 100% MediaStream tracks không để đèn camera chạy ngầm | Vitest / Playwright / CLI | Chưa chạy |
