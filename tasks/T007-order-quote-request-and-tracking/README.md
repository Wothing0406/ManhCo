# T007 — Trang Đặt hàng RFQ (Giá tham khảo) & Tra cứu /track

- **Trạng thái:** `in_progress`
- **Mục tiêu:** Khách gửi yêu cầu báo giá kèm SĐT/Zalo, ảnh Cam ướm thử, bản đồ địa chỉ và tra cứu tiến độ tại /track.
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `src/app/(public)/order/[designId]/page.tsx, src/app/(public)/track/page.tsx, src/app/api/orders/route.ts, src/app/api/orders/track/route.ts`
- **Liên quan / Phụ thuộc:** T004, T005, T006
- **Source refs phải đọc:** `docs/01-product/05-dat-hang-ban-do-va-ship.md, docs/02-engineering/02-du-lieu-sql.md, docs/02-engineering/03-hop-dong-api.md`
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
