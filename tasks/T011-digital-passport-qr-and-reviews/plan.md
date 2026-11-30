# Kế hoạch thực hiện — T011 — Hộ Chiếu Số QR (/passport/[code]) & Đánh giá ACID uy tín xưởng

## Điểm bắt đầu

- Phụ thuộc: T010
- Tài liệu cần mở: `docs/01-product/06-ho-so-nghe-nhan-va-ho-chieu-qr.md, docs/02-engineering/02-du-lieu-sql.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây API POST /api/admin/orders/[id]/complete sinh mã QR & transaction +1 đơn hoàn thành | TC-01 PASS | [ ] |
| 2 | Xây trang công khai /passport/[code] Heritage Classic | TC-02 PASS | [ ] |
| 3 | Xây API POST /api/passports/[code]/reviews + form đánh giá & test chống nộp trùng | TC-03 PASS | [ ] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
