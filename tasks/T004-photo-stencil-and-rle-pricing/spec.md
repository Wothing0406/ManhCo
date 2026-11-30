# Đặc tả nhiệm vụ — T004 — Photo-to-Stencil client-side, slat_rle_json & Giá tham khảo

## Vấn đề và kết quả mong muốn

Khách tải ảnh chuyển nét vẽ stencil ngay trên trình duyệt (0 AI), hệ thống tính chuẩn bảng đếm nan RLE & giá tham khảo và lưu Design.

## Phạm vi

- **Trong phạm vi:** `src/lib/stencil-filter.ts, src/server/services/rle.service.ts, src/server/services/pricing.service.ts, src/app/api/studio/designs/route.ts`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Khách B2C, Khách B2B
- **Tài liệu chuẩn:** `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md, docs/02-engineering/03-hop-dong-api.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Khách upload ảnh JPG/PNG làm họa tiết lên mành | Client Canvas tự tách nền sáng (tùy chọn), chạy Sobel/Threshold kèm thanh chỉnh độ đậm/mượt, cảnh báo tương phản với màu nan & đặt gọn trong Safe Area (không gọi AI) | TC-01 |
| AC-02 | Lưu thiết kế qua POST /api/studio/designs | Server tính slat_rle_json khớp tổng 88/176/352 nan và tính lại estimated_craft_price (bỏ qua giá client gửi lên) | TC-02 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
