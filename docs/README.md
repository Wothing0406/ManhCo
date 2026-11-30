# Mành Cọ Phygital Đồng Thịnh (Thái Nguyên) — Docs Index

**Bắt đầu tại đây.** Bộ tài liệu này là nguồn chuẩn duy nhất để xây dựng Web App Phygital kết nối làng nghề mành cọ vùng cao **Đồng Thịnh, Thái Nguyên** với khách du lịch (B2C), đơn vị decor/quán cà phê (B2B), cô chú nghệ nhân và đội ngũ điều phối (Admin).

> **Đặc điểm cốt lõi:** Thiết kế Studio **100% Không cần AI** (Procedural Real-Texture từ ảnh mành thật `image_89d1fc.jpg`) + **Mở Cam Thực Tế ướm phong cảnh/tường nhà** (`getUserMedia` + fallback ảnh) + **Bản đồ OSM/Leaflet tính phí ship vùng cao** + **Phiếu Zalo PNG & Magic Link không mật khẩu** + **Hộ chiếu số QR**.

---

## Thứ tự đọc 1 lần cho AI / Thành viên mới

1. [AGENTS.md](../AGENTS.md) và [Project Rules](../.agent/rules/project-rules.md) — Các bất biến sản phẩm & kỷ luật code.
2. [00-start/01-hien-trang.md](00-start/01-hien-trang.md) — Hiện trạng thật của repo (phần nào đã có, phần nào chưa code).
3. [00-start/02-lo-trinh.md](00-start/02-lo-trinh.md) — Lộ trình các mốc `M0 -> M6` và danh sách task `T001 -> T012`.
4. [00-start/03-quy-trinh-vibe-code.md](00-start/03-quy-trinh-vibe-code.md) — Hợp đồng làm từng task (`spec`, `plan`, `tests`, `worklog`, `handoff`).
5. [00-start/06-quy-tac-skills-va-ai-agent.md](00-start/06-quy-tac-skills-va-ai-agent.md) & [00-start/07-doi-chieu-quy-che-sv-startup.md](00-start/07-doi-chieu-quy-che-sv-startup.md) — Chọn skill & đối chiếu quy chế thi SV_STARTUP IX.

---

## Ma trận đọc theo Task (Chỉ đọc đúng file cần cho task đang làm)

| Khi làm phần việc | Tài liệu Hành vi / Sản phẩm | Tài liệu Kỹ thuật / Hợp đồng | Tài liệu Chất lượng / Kiểm thử |
|---|---|---|---|
| Nền tảng, Docker, DB, Auth, Bảo mật | [PRD](01-product/01-prd.md) | [Kiến trúc](02-engineering/01-kien-truc.md), [Cấu trúc repo](00-start/04-cau-truc-repo.md), [SQL](02-engineering/02-du-lieu-sql.md), [Bảo mật & Chống spam](02-engineering/07-bao-mat-rate-limit-va-chong-spam.md) | [Môi trường chạy thử](03-quality/03-moi-truong-chay-thu.md) |
| Trang chủ Di sản & UX | [Hành trình UX & Trang chủ](01-product/02-hanh-trinh-ux-va-trang-chu.md), [Hệ thiết kế](01-product/03-he-thiet-ke.md) | [Hợp đồng API](02-engineering/03-hop-dong-api.md), [Animation, 3D & Figma](02-engineering/06-animation-3d-va-figma-motion.md) | [Truy vết AC-TC](03-quality/02-truy-vet-yeu-cau.md) |
| Studio Không AI & Cam thực tế | [Studio & Cam thực tế](01-product/04-studio-khong-ai-va-cam-thuc-te.md), [Quy chuẩn chèn & Asset vẽ](01-product/08-quy-chuan-chen-va-tai-san-ve.md) | [Vật liệu Procedural & Camera](02-engineering/04-vat-lieu-procedural-va-camera.md), [Animation, 3D & Figma](02-engineering/06-animation-3d-va-figma-motion.md) | [Kế hoạch kiểm thử](03-quality/01-ke-hoach-kiem-thu.md) |
| Đặt hàng, Bản đồ, Ship Thái Nguyên | [Đặt hàng, Map & Ship](01-product/05-dat-hang-ban-do-va-ship.md), [Mô hình kinh doanh](01-product/07-mo-hinh-kinh-doanh.md) | [Hợp đồng API](02-engineering/03-hop-dong-api.md), [SQL](02-engineering/02-du-lieu-sql.md) | [Truy vết AC-TC](03-quality/02-truy-vet-yeu-cau.md) |
| Admin, Phiếu Zalo PNG & Magic Link | [PRD](01-product/01-prd.md), [Hệ thiết kế](01-product/03-he-thiet-ke.md) | [Vận hành Admin & Zalo/Magic Link](02-engineering/05-van-hanh-admin-va-zalo-magic-link.md) | [Kế hoạch kiểm thử](03-quality/01-ke-hoach-kiem-thu.md) |
| Hộ chiếu số QR, Đánh giá & Workshop | [Hồ sơ nghệ nhân & QR](01-product/06-ho-so-nghe-nhan-va-ho-chieu-qr.md) | [SQL](02-engineering/02-du-lieu-sql.md), [Hợp đồng API](02-engineering/03-hop-dong-api.md) | [Truy vết AC-TC](03-quality/02-truy-vet-yeu-cau.md) |

---

## Cấu trúc thư mục `docs/`

```text
docs/
├── README.md                                  # Bản đồ tài liệu & ma trận đọc theo task
├── assets/                                    # Ảnh thật: image_89d1fc.jpg, ảnh làng nghề Đồng Thịnh
├── 00-start/                                  # Khởi đầu, hiện trạng, lộ trình, quy trình, quyết định, skill
├── 01-product/                                # PRD, vai trò, UX trang chủ, Design System, Studio & Cam, Ship, QR
├── 02-engineering/                            # Kiến trúc Clean, SQL/Prisma, API Contract, Procedural/Cam, Admin/Zalo
└── 03-quality/                                # Kế hoạch kiểm thử, ma trận truy vết AC-TC, runbook
```

Trước khi bàn giao mọi task, chạy kiểm tra liên kết và hồ sơ task:
```bash
python scripts/check_docs_links.py
python scripts/check_task_records.py
```
