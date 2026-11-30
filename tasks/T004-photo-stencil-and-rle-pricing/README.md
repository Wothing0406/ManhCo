# T004 — Photo-to-Stencil client-side, slat_rle_json & Giá tham khảo

- **Trạng thái:** `done`
- **Mục tiêu:** Khách tải ảnh chuyển nét vẽ stencil ngay trên trình duyệt (0 AI), hệ thống tính chuẩn bảng đếm nan RLE & giá tham khảo và lưu Design.
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `src/lib/stencil-filter.ts, src/server/services/rle.service.ts, src/server/services/pricing.service.ts, src/app/api/studio/designs/route.ts`
- **Liên quan / Phụ thuộc:** T003
- **Source refs phải đọc:** `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md, docs/02-engineering/03-hop-dong-api.md`
- **Điểm tiếp tục:** Đọc `spec.md` -> rà soát `plan.md` & `tests.md` -> bắt đầu Bước 1.

## Cổng trước coding

- [x] Đã đọc tài liệu liên quan và code hiện tại.
- [x] Đã xác định mâu thuẫn/điểm chưa rõ và cập nhật hoặc ghi quyết định.
- [x] `spec.md`, `plan.md`, `tests.md` có nội dung cụ thể.

## Cổng kết thúc

- [x] Acceptance trong `spec.md` đạt hoặc ghi rõ phần chưa đạt.
- [x] Các bước `plan.md` đã đánh dấu thật.
- [x] `tests.md` có lệnh, kết quả, ngày/môi trường; test không chạy có lý do.
- [x] Docs chuẩn/API/schema được cập nhật nếu hành vi thay đổi.
- [x] `handoff.md` nêu cách kiểm tra và điểm tiếp tục.
