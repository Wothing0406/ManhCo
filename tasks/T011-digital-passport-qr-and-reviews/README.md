# T011 — Hộ Chiếu Số QR (/passport/[code]) & Đánh giá ACID uy tín xưởng

- **Trạng thái:** `in_progress`
- **Mục tiêu:** Admin upload ảnh thành phẩm kích hoạt QR Hộ chiếu số (kèm hướng dẫn bảo quản chống mốc) và khách giao hàng xong đánh giá sao cập nhật thật vào xưởng.
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `src/app/(public)/passport/[code]/page.tsx, src/app/api/admin/orders/[id]/complete/route.ts, src/app/api/passports/[code]/**`
- **Liên quan / Phụ thuộc:** T010
- **Source refs phải đọc:** `docs/01-product/06-ho-so-nghe-nhan-va-ho-chieu-qr.md, docs/02-engineering/02-du-lieu-sql.md`
- **Điểm tiếp tục:** Đọc `spec.md` -> rà soát `plan.md` & `tests.md` -> bắt đầu Bước 1.

## Cổng trước coding

- [ ] Đã đọc tài liệu liên quan và code hiện tại.
- [ ] Đã xác định mâu thuẫn/điểm chưa rõ và cập nhật hoặc ghi quyết định.
- [ ] `spec.md`, `plan.md`, `tests.md` có nội dung cụ thể.

## Cổng kết thúc

- [ ] Acceptance trong `spec.md` đạt hoặc ghi rõ phần chưa đạt.
- [ ] Các bước `plan.md` đã đánh dấu thật.
- [ ] `tests.md` có lệnh, kết quả, ngày/môi trường; test không chạy có lý do.
- [ ] Docs chuẩn/API/schema được cập nhật nếu hành vi thay đổi.
- [ ] `handoff.md` nêu cách kiểm tra và điểm tiếp tục.
