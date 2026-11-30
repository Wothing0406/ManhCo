# Kế hoạch thực hiện — T008 — Admin CRUD Xưởng Nghệ Nhân, Kho Nguyên Liệu & Hub Thái Nguyên

## Điểm bắt đầu

- Phụ thuộc: T001
- Tài liệu cần mở: `docs/01-product/01-prd.md, docs/02-engineering/05-van-hanh-admin-va-zalo-magic-link.md, docs/02-engineering/03-hop-dong-api.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Xây trang /admin/login & Layout dashboard /admin thống kê thật từ DB | Auth bảo vệ toàn bộ /admin/** | [x] |
| 2 | Xây /admin/workshops CRUD + upload avatar/video nghệ nhân | TC-01 PASS | [x] |
| 3 | Xây /admin/materials & /admin/settings cấu hình Hub & bảng phí | TC-02, TC-03 PASS | [x] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
