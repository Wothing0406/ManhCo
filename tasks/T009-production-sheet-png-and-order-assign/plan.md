# Kế hoạch thực hiện — T009 — Sinh Ảnh Phiếu Lệnh PNG 1080x1920 Zalo & Điều Phối Đơn

## Điểm bắt đầu

- Phụ thuộc: T007, T008
- Tài liệu cần mở: `docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md, docs/02-engineering/03-hop-dong-api.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây production-sheet.service.ts bằng satori/resvg hoặc sharp vẽ layout 1080x1920 | Ảnh PNG đọc rõ từng dòng RLE trên điện thoại | [ ] |
| 2 | Xây API POST /api/admin/orders/[id]/assign (ACID update status + token hash + order_events) | TC-01, TC-02 PASS | [ ] |
| 3 | Xây UI /admin/orders chi tiết đơn + nút Tải PNG Zalo & Copy Magic Link | Thao tác mượt trong 1 click | [ ] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
