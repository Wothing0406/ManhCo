# Đặc tả nhiệm vụ — T002 — Trang chủ Di sản Đồng Thịnh, Uy tín Xưởng & Workshop

## Vấn đề và kết quả mong muốn

Khách vào / hiểu ngay Mành cọ là gì, làm được gì (3 khổ), xem uy tín xưởng thật (tuổi nghề, sao, số đơn) và gửi đăng ký Workshop.

## Phạm vi

- **Trong phạm vi:** `src/app/(public)/page.tsx, src/components/heritage/*, src/app/api/workshops/route.ts, src/app/api/visit-requests/route.ts`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Khách B2C, Khách B2B
- **Tài liệu chuẩn:** `docs/01-product/01-prd.md, docs/01-product/02-hanh-trinh-ux-va-trang-chu.md, docs/01-product/03-he-thiet-ke.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Khách truy cập trang chủ / trên mobile và desktop | Hiển thị đủ 5 khối Heritage Classic, ảnh thật image_89d1fc.jpg, 3 khổ có nhãn Giá ước tính tham khảo | TC-01 |
| AC-02 | Gọi GET /api/workshops | Trả các xưởng ACTIVE kèm craft_years, rating_avg, completed_orders_count bằng cursor pagination (nếu chưa có xưởng hiện trạng thái chờ kết nối minh bạch) | TC-02 |
| AC-03 | Khách gửi form đặt lịch trải nghiệm Đồng Thịnh | Validate Zod -> lưu workshop_visit_requests -> trả 201 | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
