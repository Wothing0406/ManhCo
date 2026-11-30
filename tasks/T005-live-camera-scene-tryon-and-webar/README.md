# T005 — Cam Thực Tế ướm phong cảnh (getUserMedia + fallback + WebAR)

- **Trạng thái:** `in_progress`
- **Mục tiêu:** Sau khi thiết kế, khách mở Camera thực tế chiếu ra tường/cửa sổ/phong cảnh để ướm tấm mành, chỉnh tỷ lệ/sáng, chụp lưu ảnh (kèm fallback & WebAR 1:1).
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `src/components/camera/LiveCameraTryOn.tsx, src/components/camera/WebArPreviewModal.tsx, public/models/*.glb`
- **Liên quan / Phụ thuộc:** T003, T004
- **Source refs phải đọc:** `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md, docs/03-quality/01-ke-hoach-kiem-thu.md`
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
