# Đặc tả nhiệm vụ — T012 — Kiểm thử E2E toàn hệ thống & Đóng gói Docker Release

## Vấn đề và kết quả mong muốn

Chạy kiểm thử End-to-End xuyên suốt từ Studio Không AI -> Cam thực tế -> Đặt hàng OSM -> Phiếu Zalo -> Magic Link -> QR Review và kiểm Docker production.

## Phạm vi

- **Trong phạm vi:** `tests/e2e/*, Dockerfile, docker-compose.yml`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Hệ thống, Admin
- **Tài liệu chuẩn:** `docs/03-quality/01-ke-hoach-kiem-thu.md, docs/03-quality/02-truy-vet-yeu-cau.md, docs/03-quality/03-moi-truong-chay-thu.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Chạy bộ test E2E Playwright toàn luồng chính + ca từ chối quyền Camera | Toàn bộ luồng PASS, 0 console error, 0 request AI ngoài | TC-01 |
| AC-02 | Build docker build & chạy docker compose up | Image non-root khởi động sạch, HEALTHCHECK healthy, các route chính phản hồi 200 | TC-02 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
