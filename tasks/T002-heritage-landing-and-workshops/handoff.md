# Bàn giao nhiệm vụ — T002 — Trang chủ Di sản Đồng Thịnh, Uy tín Xưởng & Workshop

- **Trạng thái cuối:** `done`
- **Đã làm:** Xây dựng React 3D Storyboard (`/`, `Storyboard3DHero.tsx`), phần Coi Nghệ Danh (`/artisans` & `ArtisanDirectory.tsx` lọc khổ/stencil & gắn `GET /api/workshops`), Modal đặt lịch ghé xưởng (`VisitRequestModal.tsx` -> `POST /api/visit-requests`), và Header/Footer Heritage Classic.
- **File/code/docs thay đổi:** `src/app/page.tsx`, `src/app/artisans/page.tsx`, `src/components/heritage/*`, `src/components/layout/*`, `src/app/api/workshops/route.ts`, `src/app/api/visit-requests/route.ts`.
- **Test đã chạy:** `npm run build` & live smoke verify `/`, `/artisans`, `/api/workshops`, `/api/visit-requests` (2026-11-28).
- **Test chưa chạy/giới hạn:** Kiểm thử visual responsiveness trên mobile thật thực hiện ở `T012`.
- **Rủi ro còn lại:** Ảnh `docs/assets/image_89d1fc.jpg` bản chụp tay của chủ dự án đang dùng tạm ảnh sản xuất `/images/palm-blind-material.jpg`; dễ thay 1 file là cập nhật toàn app.
- **Điểm tiếp tục chính xác:** Admin vào `/admin/workshops` nhập hồ sơ nghệ nhân Đồng Thịnh thật để hiển thị trên Coi Nghệ Danh.
