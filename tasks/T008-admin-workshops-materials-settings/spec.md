# Đặc tả nhiệm vụ — T008 — Admin CRUD Xưởng Nghệ Nhân, Kho Nguyên Liệu & Hub Thái Nguyên

## Vấn đề và kết quả mong muốn

Admin đăng nhập /admin để thêm/sửa hồ sơ cô chú nghệ nhân Đồng Thịnh, bật tắt nguyên liệu Studio và cấu hình tọa độ Hub/cước ship.

## Phạm vi

- **Trong phạm vi:** `src/app/(admin)/admin/**, src/app/api/admin/workshops/**, src/app/api/admin/materials/**, src/app/api/admin/settings/route.ts`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Admin
- **Tài liệu chuẩn:** `docs/01-product/01-prd.md, docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md, docs/02-engineering/03-hop-dong-api.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Admin tạo mới xưởng nghệ nhân kèm tuổi nghề, chuyên môn tay nghề (specialty_tags, max_width/height, supports_stencil), xã/thôn Đồng Thịnh, video làm nghề | Lưu bảng workshops và hiển thị ngay trên trang chủ / & bộ lọc chọn xưởng theo tay nghề ở /checkout | TC-01 |
| AC-02 | Admin tắt 1 màu nan trong /admin/materials | Studio /studio tự động ẩn màu nan đó qua GET /api/studio/catalog | TC-02 |
| AC-03 | Admin đổi tọa độ Hub Thái Nguyên trong /admin/settings | API tính phí ship áp dụng ngay tọa độ mới | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
