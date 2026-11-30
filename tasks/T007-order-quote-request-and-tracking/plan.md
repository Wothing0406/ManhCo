# Kế hoạch thực hiện — T007 — Trang Đặt hàng RFQ (Giá tham khảo) & Tra cứu /track

## Điểm bắt đầu

- Phụ thuộc: T004, T005, T006
- Tài liệu cần mở: `docs/01-product/05-dat-hang-ban-do-va-ship.md, docs/02-engineering/02-du-lieu-sql.md, docs/02-engineering/03-hop-dong-api.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây OrderController/Service/Repository + Zod validate SĐT VN & địa chỉ | Unit & Integration test PASS | [ ] |
| 2 | Xây UI /order/[designId] tích hợp DeliveryMapPicker + chọn xưởng ưu tiên | AC-01, AC-02 đạt | [ ] |
| 3 | Xây trang /track & API tra cứu bảo mật theo 4 số cuối SĐT | TC-01..TC-03 PASS | [ ] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
