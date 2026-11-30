# Kế hoạch thực hiện — T010 — Magic Link Nghệ Nhân (/artisan/order/[token]) & Chốt giá hộ

## Điểm bắt đầu

- Phụ thuộc: T009
- Tài liệu cần mở: `docs/01-product/03-he-thiet-ke.md, docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây API GET/POST /api/artisan/orders/[token] kiểm hash & TTL | Chặn token giả/hết hạn | [ ] |
| 2 | Xây UI /artisan/order/[token] tối ưu cô chú lớn tuổi (2 nút to rõ ràng) | Mobile 390px không tràn ngang | [ ] |
| 3 | Xây API & UI Admin nhập giá hộ & chốt đơn gửi khách | TC-01..TC-03 PASS | [ ] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
