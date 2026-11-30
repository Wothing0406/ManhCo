# Kế hoạch thực hiện — T002 — Trang chủ Di sản Đồng Thịnh, Uy tín Xưởng & Workshop

## Điểm bắt đầu

- Phụ thuộc: T001, docs/assets/image_89d1fc.jpg
- Tài liệu cần mở: `docs/01-product/01-prd.md, docs/01-product/02-hanh-trinh-ux-va-trang-chu.md, docs/01-product/03-he-thiet-ke.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây Layout Heritage Classic (Header, Footer, nhãn Giá ước tính tham khảo) | Responsive 390px & 1440px | [x] |
| 2 | Xây 5 khối Storytelling trang chủ / bám 02-hanh-trinh-ux-va-trang-chu.md | AC-01 đạt | [x] |
| 3 | Xây API GET /api/workshops (cursor) & POST /api/visit-requests (Zod + Service + Repo) | TC-02, TC-03 PASS | [x] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
