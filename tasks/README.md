# Nhật Ký Nhiệm Vụ Coding (`tasks/`)

Mỗi yêu cầu thay đổi code, cấu hình, dữ liệu, API hoặc giao diện phải có một thư mục `tasks/TNNN-ten-ngan/` với đủ 6 file: `README.md`, `spec.md`, `plan.md`, `tests.md`, `worklog.md`, `handoff.md`. Các file trong `_template/` là mẫu, không phải nhiệm vụ đã hoàn thành.

## Quy Trình Thực Hiện

1. Đọc [AGENTS.md](../AGENTS.md), [docs/README.md](../docs/README.md) và các tài liệu nguồn đúng phạm vi trong bảng ma trận.
2. Mở thư mục `tasks/TNNN-.../` tương ứng, hoặc tạo task mới theo thứ tự tăng dần bằng lệnh:
   ```bash
   python scripts/new_task.py ten-task-ngan --title "Tên nhiệm vụ" --goal "Mục tiêu kiểm chứng được"
   ```
   (Script tự động sinh đủ 6 file từ `_template/` với mã `T013`, `T014`... và cập nhật link vào [TASKS.md](../TASKS.md)). Kiểm tra lại `spec.md`, `plan.md`, `tests.md` **trước khi sửa code**.
3. Làm từng lát nhỏ; sau mỗi bước cập nhật checkbox trong `plan.md`, chạy test thật và ghi kết quả (kèm lệnh + ngày/môi trường) vào `tests.md`.
4. Nếu gặp lỗi lặp lại, ghi vòng debug vào `worklog.md`. Sau 3 vòng không tiến bộ, dừng chỉnh mò và ghi điểm chặn.
5. Chạy kiểm tra trước khi bàn giao:
   ```bash
   python scripts/check_docs_links.py
   python scripts/check_task_records.py
   ```
6. Điền `handoff.md` với trạng thái cuối, file thay đổi, kết quả test thật và **điểm tiếp tục chính xác**.

## Vòng Đời Trạng Thái

`planned -> in_progress -> verifying -> done` (có thể chuyển `blocked` nếu thiếu tài sản/phụ thuộc ngoài). Chỉ chuyển sang `done` khi tất cả AC trong `spec.md` đã đạt và `tests.md` không còn test bắt buộc ở trạng thái `Chưa chạy`.
