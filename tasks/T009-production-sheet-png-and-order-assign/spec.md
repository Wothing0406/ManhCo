# Đặc tả nhiệm vụ — T009 — Sinh Ảnh Phiếu Lệnh PNG 1080x1920 Zalo & Điều Phối Đơn

## Vấn đề và kết quả mong muốn

Admin gán xưởng cho đơn -> hệ thống tự động xuất ảnh Phiếu Lệnh 1 trang PNG sắc nét tối ưu Zalo và tạo Magic Token an toàn.

## Phạm vi

- **Trong phạm vi:** `src/server/services/production-sheet.service.ts, src/app/api/admin/orders/[id]/assign/route.ts, src/app/(admin)/admin/orders/**`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Admin
- **Tài liệu chuẩn:** `docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md, docs/02-engineering/03-hop-dong-api.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Admin mở đơn QUOTE_REQUESTED, chọn xưởng và bấm Gán Xưởng & Xuất Phiếu | Sinh file PNG 1080x1920px chứa mã đơn, khổ, ảnh mẫu, bảng đếm nan RLE chữ to và lưu production_sheet_url | TC-01 |
| AC-02 | Sinh Magic Token gửi cô chú & Email Outbox cho Admin | Raw token 32 bytes trả 1 lần cho Admin copy gửi Zalo (DB lưu SHA-256); gửi email full đơn + ảnh về hộp thư Admin kèm nút gửi lại nếu lỗi mà không làm sập đơn | TC-02 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
