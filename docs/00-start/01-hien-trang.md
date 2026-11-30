# Hiện Trạng Dự Án (Evidence-Based Status)

> Tài liệu này phân biệt rạch ròi giữa **đã có tài liệu/đề án**, **đã có mã nguồn/test thật**, và **đã triển khai thực địa**. Tuyệt đối không ghi "đã xong" khi chưa có bằng chứng chạy thật.

---

## 1. Những gì đã có trong Repo

| Thành phần | Trạng thái thật | Bằng chứng / Đường dẫn |
|---|---|---|
| Kế hoạch & Thể lệ thi `SV_STARTUP` lần IX (2026–2027) | Đã đọc toàn văn 11 trang PDF Sở GDĐT Thái Nguyên & lập bảng đối chiếu | [quychethi/](../../quychethi/) (`Sở GDĐT-Ke hoach SV_STARTUP_IX nam 2026-BH.signed.signed.signed (1).pdf`), [07-doi-chieu-quy-che-sv-startup.md](07-doi-chieu-quy-che-sv-startup.md) |
| Kiểm chứng văn hóa Đồng Thịnh (Làng Bầng, cuống lá cọ) | Đã rà soát đúng lịch sử & kỹ thuật cật cuống cọ ATK Định Hóa | [02-hanh-trinh-ux-va-trang-chu.md](../01-product/02-hanh-trinh-ux-va-trang-chu.md), [08-quy-chuan-chen-va-tai-san-ve.md](../01-product/08-quy-chuan-chen-va-tai-san-ve.md) |
| Bộ luật AI Coding & Cấu trúc Vibe Code | Đã khởi tạo đầy đủ (chờ Chủ dự án kiểm thử duyệt M0 trước khi code) | [AGENTS.md](../../AGENTS.md), [project-rules.md](../../.agent/rules/project-rules.md) |
| Bộ đặc tả Sản phẩm, Kỹ thuật & Kiểm thử | Đã khởi tạo đầy đủ (`00-start`, `01-product`, `02-engineering`, `03-quality`) | [docs/README.md](../README.md) |
| Hệ thống quản lý Task từng lát cắt dọc | Đã có `_template` + backlog `T001`–`T012` (`planned`) | [tasks/README.md](../../tasks/README.md) |
| Script kiểm tra chất lượng tài liệu | Đã tạo | [check_docs_links.py](../../scripts/check_docs_links.py), [check_task_records.py](../../scripts/check_task_records.py) |

## 2. Những gì CHƯA có (Cần làm theo lộ trình)

- **Tài sản thực tế (`docs/assets/`):** Chưa có file ảnh thật `image_89d1fc.jpg` và ảnh làng nghề Đồng Thịnh trong thư mục [assets](../../docs/assets/README.md); chưa có 3 file phôi 3D `.glb` cho WebAR phụ trợ.
- **Mã nguồn Web App (`src/`, `prisma/`):** Chưa khởi tạo Next.js, chưa có PostgreSQL schema hay Docker Compose.
- **Hồ sơ xưởng thật Thái Nguyên:** Chưa kết nối chính thức với hộ nghệ nhân tại Đồng Thịnh — theo chiến lược đã chốt, **xây dựng Web App hoàn chỉnh trước rồi mang đi kết nối thực tế**.
