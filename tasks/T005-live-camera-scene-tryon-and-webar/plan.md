# Kế hoạch thực hiện — T005 — Cam Thực Tế ướm phong cảnh (getUserMedia + fallback + WebAR)

## Điểm bắt đầu

- Phụ thuộc: T003, T004
- Tài liệu cần mở: `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md, docs/03-quality/01-ke-hoach-kiem-thu.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây LiveCameraTryOn.tsx (WebRTC getUserMedia, drag/scale/tilt/lighting controls, offscreen compositor snapshot) | Chạy mượt cả chuột & cảm ứng | [ ] |
| 2 | Xây chế độ fallback Upload ảnh không gian + 3 bối cảnh mẫu | TC-02 PASS | [ ] |
| 3 | Tích hợp tùy chọn phụ WebAR <model-viewer> với 3 phôi .glb 1:1 dán texture trực tiếp từ Konva | TC-01..TC-03 PASS | [ ] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
