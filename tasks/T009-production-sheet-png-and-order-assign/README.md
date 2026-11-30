# T009 — Sinh Ảnh Phiếu Lệnh PNG 1080x1920 Zalo & Điều Phối Đơn

- **Trạng thái:** `in_progress`
- **Mục tiêu:** Admin gán xưởng cho đơn -> hệ thống tự động xuất ảnh Phiếu Lệnh 1 trang PNG sắc nét tối ưu Zalo và tạo Magic Token an toàn.
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `src/server/services/production-sheet.service.ts, src/app/api/admin/orders/[id]/assign/route.ts, src/app/(admin)/admin/orders/**`
- **Liên quan / Phụ thuộc:** T007, T008
- **Source refs phải đọc:** `docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md, docs/02-engineering/03-hop-dong-api.md`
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
