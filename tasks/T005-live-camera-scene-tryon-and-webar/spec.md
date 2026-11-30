# Đặc tả nhiệm vụ — T005 — Cam Thực Tế ướm phong cảnh (getUserMedia + fallback + WebAR)

## Vấn đề và kết quả mong muốn

Sau khi thiết kế, khách mở Camera thực tế chiếu ra tường/cửa sổ/phong cảnh để ướm tấm mành, chỉnh tỷ lệ/sáng, chụp lưu ảnh (kèm fallback & WebAR 1:1).

## Phạm vi

- **Trong phạm vi:** `src/components/camera/LiveCameraTryOn.tsx, src/components/camera/WebArPreviewModal.tsx, public/models/*.glb`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Khách B2C, Khách B2B
- **Tài liệu chuẩn:** `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md, docs/03-quality/01-ke-hoach-kiem-thu.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Khách bấm Mở Cam Ướm Phong Cảnh và cấp quyền Camera | Mở video camera sau (environment), kéo-thả/zoom/nghiêng/chỉnh sáng tấm mành đè lên video và chụp ra ảnh PNG ghép hoàn chỉnh | TC-01 |
| AC-02 | Khách từ chối quyền Camera hoặc thiết bị không có cam | Tự động chuyển sang giao diện tải ảnh tường/quán hoặc 3 cảnh mẫu để ướm thử và chụp lưu bình thường | TC-02 |
| AC-03 | Đóng modal Camera / rời trang Studio | Giải phóng 100% MediaStream tracks không để đèn camera chạy ngầm | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
