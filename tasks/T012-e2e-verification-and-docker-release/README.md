# T012 — Kiểm thử E2E toàn hệ thống & Đóng gói Docker Release

- **Trạng thái:** `planned`
- **Mục tiêu:** Chạy kiểm thử End-to-End xuyên suốt từ Studio Không AI -> Cam thực tế -> Đặt hàng OSM -> Phiếu Zalo -> Magic Link -> QR Review và kiểm Docker production.
- **Nguồn yêu cầu:** [Lộ trình](../../docs/00-start/02-lo-trinh.md)
- **Chủ sở hữu/reviewer:** Nhóm phát triển Mành Cọ Đồng Thịnh
- **Phạm vi file dự kiến:** `tests/e2e/*, Dockerfile, docker-compose.yml`
- **Liên quan / Phụ thuộc:** T001..T011
- **Source refs phải đọc:** `docs/03-quality/01-ke-hoach-kiem-thu.md, docs/03-quality/02-truy-vet-yeu-cau.md, docs/03-quality/03-moi-truong-chay-thu.md`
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
