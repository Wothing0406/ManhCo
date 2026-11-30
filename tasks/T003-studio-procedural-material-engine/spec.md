# Đặc tả nhiệm vụ — T003 — Studio Konva Không AI (Procedural Texture từ ảnh thật)

## Vấn đề và kết quả mong muốn

Khách lắp ráp mành 2D trên /studio với kết cấu nan ngang & cột chỉ trắng ngà thật từ image_89d1fc.jpg, 0 gọi AI.

## Phạm vi

- **Trong phạm vi:** `src/app/(public)/studio/page.tsx, src/components/studio/*, src/lib/procedural-palm.ts, src/app/api/studio/catalog/route.ts, public/textures/*`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Khách B2C, Khách B2B
- **Tài liệu chuẩn:** `docs/01-product/04-studio-khong-ai-va-cam-thuc-te.md, docs/02-engineering/04-vat-lieu-procedural-va-camera.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Khách mở /studio và chọn khổ mẫu (21x30, 40x60, 80x120) HOẶC nhập kích thước May đo Custom (Rộng x Cao cm) | Tải danh mục từ GET /api/studio/catalog; tự quy đổi & vẽ đúng số nan ngang + số cột chỉ dọc trắng ngà #F4F1EA tương ứng với width_cm x height_cm | TC-01 |
| AC-02 | Khách tô màu dải nan, chọn nẹp gỗ & đồ đính kèm, chèn sticker vector nghệ thuật ATK, vẽ tay hoặc tùy biến chữ | Render tức thì 0đ giữ vân cật cuống cọ từ image_89d1fc.jpg; đổi được font (Charm/Dancing Script/Playfair/Be Vietnam Pro), màu mực, viền chữ tương phản, xếp ngang/dọc câu đối & khung triện son | TC-02 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
