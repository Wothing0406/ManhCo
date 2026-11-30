# Kế hoạch thực hiện — T003 — Studio Konva Không AI (Procedural Texture từ ảnh thật)

## Điểm bắt đầu

- Phụ thuộc: T001, docs/assets/image_89d1fc.jpg
- Tài liệu cần mở: `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Trích xuất palm-slat-tile.png & palm-slat-luminance.png từ image_89d1fc.jpg vào public/textures/ | Texture liền mạch khớp ảnh gốc | [x] |
| 2 | Xây API GET /api/studio/catalog & thư viện sticker vector bản địa | Catalog trả đúng dữ liệu DB | [x] |
| 3 | Xây Stage react-konva 3 lớp (nan màu vân cọ + sticker/chữ + overlay cột chỉ dọc & nẹp gỗ) | TC-01, TC-02 PASS | [x] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
