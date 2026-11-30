# Kế hoạch thực hiện — T004 — Photo-to-Stencil client-side, slat_rle_json & Giá tham khảo

## Điểm bắt đầu

- Phụ thuộc: T003
- Tài liệu cần mở: `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md, docs/02-engineering/03-hop-dong-api.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Viết stencil-filter.ts (client-side edge/threshold) + unit test xử lý ảnh | Chạy offline mượt mà | [x] |
| 2 | Viết rle.service.ts & pricing.service.ts + unit test đầy đủ biên 88/176/352 nan | Unit test RLE & Pricing PASS | [x] |
| 3 | Viết POST /api/studio/designs lưu procedural_preview_url lên Storage & DB | TC-01, TC-02 PASS | [x] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
