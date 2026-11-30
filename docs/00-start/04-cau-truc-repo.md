# Cấu Trúc Repository Chuẩn Vibe Code (`manhco`)

```text
manhco/
├── .agent/
│   └── rules/
│       └── project-rules.md                 # Quy tắc ngắn gọn luôn được Agent load
├── AGENTS.md                                # Luật tối cao & bất biến cho AI coding
├── README.md                                # Tổng quan dự án & hướng dẫn chạy nhanh
├── PLAN.md                                  # Tóm tắt lộ trình M0->M6 (trỏ tới docs/00-start/02-lo-trinh.md)
├── TASKS.md                                 # Bảng tiến độ tổng T001->T012 (trỏ tới tasks/)
├── docs/
│   ├── README.md                            # Bản đồ nguồn chuẩn & Ma trận đọc theo task
│   ├── assets/                              # Ảnh thực tế: image_89d1fc.jpg, ảnh Đồng Thịnh
│   ├── 00-start/                            # Hiện trạng, Lộ trình, Quy trình, Cấu trúc, Quyết định, Skills
│   ├── 01-product/                          # PRD & Vai trò, UX Trang chủ, Design System, Studio & Cam, Ship, QR
│   ├── 02-engineering/                      # Kiến trúc Clean, SQL/Prisma, API Contract, Procedural/Cam, Admin/Zalo
│   └── 03-quality/                          # Kế hoạch test, Ma trận AC-TC, Runbook chạy thử
├── tasks/
│   ├── README.md                            # Luật lập & cập nhật hồ sơ task
│   ├── _template/                           # Mẫu 6 file chuẩn cho mọi task
│   ├── T001-foundation-docker-prisma-auth/
│   ├── ...
│   └── T012-e2e-verification-and-docker-release/
├── scripts/
│   ├── check_docs_links.py                  # Kiểm tra link Markdown không gãy
│   └── check_task_records.py                # Kiểm tra hồ sơ tasks/TNNN đầy đủ
├── quychethi/                               # Hồ sơ dự thi SV_STARTUP tham chiếu (không sửa nhầm làm code)
│
│   # --- Các thư mục mã nguồn sẽ được tạo từ T001 trở đi ---
├── prisma/
│   ├── schema.prisma                        # 10 bảng PostgreSQL (snake_case số nhiều)
│   ├── migrations/
│   └── seed.ts                              # Seed dữ liệu hệ thống chuẩn (không fake xưởng/đơn)
├── public/
│   ├── textures/                            # Texture nan cọ trích từ image_89d1fc.jpg
│   ├── stencils/                            # Thư viện SVG bản địa (đồi chè, rừng cọ, nón lá...)
│   └── models/                              # 3 phôi .glb 1:1 (21x30, 40x60, 80x120) cho WebAR phụ trợ
├── src/
│   ├── app/                                 # Next.js App Router (Pages + API Route Handlers)
│   │   ├── (public)/                        # /, /studio, /order/[designId], /track, /passport/[code]
│   │   ├── (artisan)/                       # /artisan/order/[token] (Magic Link không mật khẩu)
│   │   ├── (admin)/                         # /admin/** (RBAC protected)
│   │   └── api/                             # Chỉ gọi Controller, không viết logic nghiệp vụ tại đây
│   ├── components/                          # UI Components theo feature (heritage, studio, camera, map, admin)
│   ├── lib/                                 # Client utilities (procedural texture, stencil edge filter, validators)
│   └── server/                              # Clean Architecture Backend
│       ├── controllers/                     # Parse request, validate Zod, trả ApiResponse chuẩn
│       ├── services/                        # Business logic (RLE, pricing, OSRM, PNG Zalo sheet, QR)
│       ├── repositories/                    # Truy vấn Prisma + ACID transaction
│       └── lib/                             # Prisma client, Auth JWT, Storage adapter, Logger
├── tests/                                   # Unit, Integration (API/DB) & E2E tests
├── Dockerfile                               # Multi-stage build (non-root user + HEALTHCHECK)
├── docker-compose.yml                       # app + postgres trên bridge network riêng
└── .env.example                             # Mẫu biến môi trường (không chứa secret thật)
```
