# Bàn giao nhiệm vụ — T003 — Studio Không AI (Procedural Texture từ vật liệu thật)

- **Trạng thái cuối:** `done`
- **Đã làm:** Xây dựng `/studio` (`PalmBlindStudio.tsx`) chạy 100% bằng Canvas procedural vật liệu thật trên nền `/images/palm-blind-material.jpg`, chọn 3 khổ chuẩn + Custom `Rộng×Cao`, 4 màu nan thảo mộc, 4 thanh nẹp gỗ, 5 phụ kiện vật lý, 3 sticker SVG ATK Định Hóa (`public/stencils/`), thư pháp tiếng Việt, cọ vẽ tay, xem 3D nghiêng, và `GET /api/studio/catalog`.
- **File/code/docs thay đổi:** `src/app/studio/page.tsx`, `src/components/studio/PalmBlindStudio.tsx`, `src/lib/domain.ts`, `src/app/api/studio/catalog/route.ts`.
- **Test đã chạy:** `npm run typecheck`, `npm run lint`, `npm run build`, live HTTP 200 `/studio` & `/api/studio/catalog` (2026-11-28).
- **Test chưa chạy/giới hạn:** Kiểm thử kéo thả Canvas trên màn hình cảm ứng thật ở `T012`.
- **Rủi ro còn lại:** Dùng HTML5 Canvas thuần 2D thay cho `react-konva` để tương thích sạch với React 19 + Next 15 SSR; cập nhật `docs/` nếu chốt kiến trúc này lâu dài.
- **Điểm tiếp tục chính xác:** Kiểm thử tương tác kéo/vẽ trực tiếp trong browser & `T012`.
