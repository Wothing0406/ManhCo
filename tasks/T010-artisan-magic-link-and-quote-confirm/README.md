# T010 — Magic Link Nghệ Nhân (/artisan/order/[token]) & Chốt giá hộ

- **Trạng thái:** `in_progress`
- **Mục tiêu:** Cô chú mở link từ Zalo (không cần đăng nhập) bấm 1 chạm nhận làm & nhập giá công, hoặc Admin nhập hộ; sau đó gửi giá chốt cho khách.
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `src/app/(artisan)/artisan/order/[token]/page.tsx, src/app/api/artisan/orders/[token]/**, src/app/api/admin/orders/[id]/quote/route.ts`
- **Liên quan / Phụ thuộc:** T009
- **Source refs phải đọc:** `docs/01-product/03-he-thiet-ke.md, docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md`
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
