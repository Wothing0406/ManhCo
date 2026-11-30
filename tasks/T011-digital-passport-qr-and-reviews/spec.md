# Đặc tả nhiệm vụ — T011 — Hộ Chiếu Số QR (/passport/[code]) & Đánh giá ACID uy tín xưởng

## Vấn đề và kết quả mong muốn

Admin upload ảnh thành phẩm kích hoạt QR Hộ chiếu số (kèm hướng dẫn bảo quản chống mốc) và khách giao hàng xong đánh giá sao cập nhật thật vào xưởng.

## Phạm vi

- **Trong phạm vi:** `src/app/(public)/passport/[code]/page.tsx, src/app/api/admin/orders/[id]/complete/route.ts, src/app/api/passports/[code]/**`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Admin, Khách B2C/B2B, Cô chú Nghệ nhân
- **Tài liệu chuẩn:** `docs/01-product/06-ho-so-nghe-nhan-va-ho-chieu-qr.md, docs/02-engineering/02-du-lieu-sql.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Admin upload ảnh thành phẩm thật & bấm Kích hoạt QR | Transaction tạo digital_passports + QR PNG + tăng workshops.completed_orders_count += 1 | TC-01 |
| AC-02 | Khách quét QR mở /passport/[code] | Xem ảnh thật, video nghệ nhân, tuổi nghề, hướng dẫn chống mốc bảo quản, vị trí Đồng Thịnh | TC-02 |
| AC-03 | Khách ở đơn DELIVERED gửi đánh giá 1–5 sao (chỉ 1 lần/đơn) | Transaction lưu workshop_reviews, tính lại rating_avg & rating_count; gửi lần 2 bị chặn 409/422 | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
