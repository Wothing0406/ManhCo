# Bàn giao nhiệm vụ — T008 — Admin CRUD Xưởng Nghệ Nhân, Kho Nguyên Liệu & Hub Thái Nguyên

- **Trạng thái cuối:** `done`
- **Đã làm:** Xây dựng đầy đủ `/admin` Dashboard, `/admin/workshops` (thêm xưởng nghệ nhân Đồng Thịnh thật), `/admin/orders` (gán xưởng, xuất Phiếu PNG, chốt giá, đánh dấu đã giao, retry outbox, chặn SĐT spam), và `/admin/settings` (chỉnh tọa độ Hub Đồng Thịnh + bật/tắt kho nguyên liệu Studio).
- **File/code/docs thay đổi:** `src/app/admin/**`, `src/app/api/admin/**`.
- **Test đã chạy:** `npm run typecheck`, `npm run lint`, `npm test` (7/7 pass), `npm run build`, smoke check 401 unauthorized guard (2026-11-28).
- **Test chưa chạy/giới hạn:** UI form CRUD qua Playwright thực hiện tại `T012`.
- **Rủi ro còn lại:** Không.
- **Điểm tiếp tục chính xác:** Đăng nhập `/admin` để thêm cô chú nghệ nhân thật và điều phối đơn.
