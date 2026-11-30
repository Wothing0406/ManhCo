# Kế hoạch thực hiện — T012 — Kiểm thử E2E toàn hệ thống & Đóng gói Docker Release

## Điểm bắt đầu

- Phụ thuộc: T001..T011
- Tài liệu cần mở: `docs/03-quality/01-ke-hoach-kiem-thu.md, docs/03-quality/02-truy-vet-yeu-cau.md, docs/03-quality/03-moi-truong-chay-thu.md`

## Các bước nhỏ

| Bước | Việc làm và file dự kiến | Điều kiện xong | Trạng thái |
|---|---|---|---|
| 1 | Viết Playwright E2E test toàn luồng khách -> admin -> nghệ nhân -> QR review | E2E test PASS | [ ] |
| 2 | Rà soát bảo mật, secret scan, dependency-doctor & scope check | Không lộ secret/lỗi P0-P1 | [ ] |
| 3 | Verify Docker production multi-stage build & cập nhật docs/00-start/01-hien-trang.md | M6 đạt cổng phát hành thực địa | [ ] |

## Rủi ro và đường lui

Nếu phát hiện thay đổi contract API/DB trong quá trình code, cập nhật ngay `docs/02-engineering/*` và `spec.md` trước khi tiếp tục.
