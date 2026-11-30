# Đặc tả nhiệm vụ — T010 — Magic Link Nghệ Nhân (/artisan/order/[token]) & Chốt giá hộ

## Vấn đề và kết quả mong muốn

Cô chú mở link từ Zalo (không cần đăng nhập) bấm 1 chạm nhận làm & nhập giá công, hoặc Admin nhập hộ; sau đó gửi giá chốt cho khách.

## Phạm vi

- **Trong phạm vi:** `src/app/(artisan)/artisan/order/[token]/page.tsx, src/app/api/artisan/orders/[token]/**, src/app/api/admin/orders/[id]/quote/route.ts`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Cô chú Nghệ nhân, Admin
- **Tài liệu chuẩn:** `docs/01-product/03-he-thiet-ke.md, docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Cô chú mở /artisan/order/[token] hợp lệ trên mobile | Hiển thị tương phản cao, chữ ≥18px, ảnh mẫu, bảng đếm nan RLE, không yêu cầu mật khẩu | TC-01 |
| AC-02 | Cô chú bấm NHẬN LÀM, nhập giá công + số ngày và gửi | Cập nhật workshop_quoted_price, chuyển trạng thái WORKSHOP_QUOTED; token sai/hết hạn trả lỗi rõ ràng | TC-02 |
| AC-03 | Admin nhập giá xưởng hộ nghệ nhân, thêm biên độ nền tảng (platform_fee) & chọn ĐVVC/phí ship thực tế | PATCH /api/admin/orders/[id]/quote cập nhật final_craft_price, platform_fee, shipping_provider, final_shipping_fee -> chuyển FINAL_QUOTE_SENT | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
