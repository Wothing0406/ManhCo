# Quy Trình AI Coding Có Thể Quay Lại Và Kiểm Chứng (Vibe Code Workflow)

Tài liệu này là **hợp đồng làm việc** cho AI và thành viên phát triển. [AGENTS.md](../../AGENTS.md) có mức ưu tiên cao hơn; [tasks/README.md](../../tasks/README.md) quy định trạng thái và cấu trúc thư mục task; [skill routing](06-quy-tac-skills-va-ai-agent.md) điều hướng công cụ đúng việc.

> Không bắt AI đọc lại toàn bộ `docs/` mỗi lượt: tra cứu [docs/README.md](../README.md) để đọc đúng tài liệu của task, đọc code hiện tại và hồ sơ `tasks/TNNN-.../`, rồi triển khai một lát cắt dọc sạch sẽ.

---

## Vòng Làm Một Task (7 Bước Bắt Buộc)

1. **Nhận mục tiêu:** Xác định đúng task `TNNN-...` từ [lộ trình](02-lo-trinh.md). Đọc `README.md`, `spec.md`, `plan.md`, `tests.md` trong thư mục task đó.
2. **Kiểm tra cổng trước coding:** Nếu yêu cầu mới làm thay đổi hành vi hoặc hợp đồng dữ liệu, ghi quyết định vào `spec.md` và cập nhật `docs/` tương ứng **trước hoặc cùng lần sửa code**. Mỗi AC bắt buộc có ít nhất 1 TC (bao gồm các ca biên: mất mạng, từ chối quyền Camera/GPS, input sai Zod, trùng request).
3. **Đọc đúng tầng kiến trúc:**
   - UI (`src/app/**`, `src/components/**`) -> Route Handler (`src/app/api/**`) -> Controller -> Service -> Repository (`src/server/**`) -> Prisma (`prisma/schema.prisma`).
   - Chốt Zod contract trước khi nối Frontend ↔ Backend.
4. **Thực hiện từng bước nhỏ:** Viết code sạch (không trùng lặp logic, hàm nhỏ dễ đọc), đánh dấu checkbox trong `plan.md`, chạy `typecheck`, `lint` và test đúng tầng, ghi kết quả thật vào `tests.md`.
   - *Quy tắc 3 vòng lỗi:* Nếu cùng một lỗi lặp lại 3 lần không tiến bộ, ghi giả thuyết và bằng chứng vào `worklog.md`, dừng đoán mò và báo điểm cần quyết định.
5. **Soát ngang (Cross-cutting Check):**
   - Studio có 100% **Không dùng AI** chưa?
   - Giá trên web đã có nhãn *"Giá ước tính tham khảo"* chưa?
   - Camera thực tế có fallback khi user từ chối quyền chưa?
   - API có đúng format `{ success, data, error }` và validate Zod chưa?
   - Không có secret/API key/mock data bịa lọt vào commit.
6. **Kiểm tra Script & Bàn giao:**
   - Chạy `python scripts/check_docs_links.py` và `python scripts/check_task_records.py`.
   - Điền đầy đủ `handoff.md` theo mẫu chuẩn: trạng thái cuối, file thay đổi, lệnh test đã chạy kèm ngày/môi trường, rủi ro còn lại, **điểm tiếp tục chính xác**.
7. **Chốt trạng thái:** Chỉ chuyển `README.md` của task sang `done` khi tất cả AC và test bắt buộc đã chạy PASS (nếu thiếu thiết bị thật hoặc chưa test camera trên điện thoại thật, ghi rõ giới hạn và giữ `verifying` nếu cần kiểm thêm).

---

## Mẫu Giao AI Coding Cho Mỗi Task

```text
Mục tiêu: Hoàn thành task <TNNN-ten-ngan>.
Nguồn chuẩn: Đọc AGENTS.md, docs/README.md -> các file docs theo ma trận của TNNN, và toàn bộ tasks/TNNN-*/.
Bất biến: Studio 0đ KHÔNG dùng AI; có Cam thực tế ướm phong cảnh; Giá chỉ là tham khảo; Nghệ nhân không tự đăng ký; Clean Architecture + Zod + Prisma.
Sau code: Chạy typecheck, lint, test trong tests.md, chạy python scripts/check_docs_links.py && python scripts/check_task_records.py, cập nhật worklog.md và handoff.md.
```
