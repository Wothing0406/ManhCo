# Bàn giao nhiệm vụ — T004 — Photo-to-Stencil client-side, slat_rle_json & Giá tham khảo

- **Trạng thái cuối:** `done`
- **Đã làm:** Tích hợp lọc ảnh thành nét Stencil ngay trên trình duyệt bằng ngưỡng sáng (0đ không gọi AI), hàm đếm nan `buildSlatRle` & `estimateReferenceCraftPrice` dùng chung client/server, và `POST /api/studio/designs` lưu file PNG thật + tính lại giá mẫu tham khảo phía server.
- **File/code/docs thay đổi:** `src/lib/domain.ts`, `src/components/studio/PalmBlindStudio.tsx`, `src/app/api/studio/designs/route.ts`, `tests/domain-validators.test.ts`.
- **Test đã chạy:** `vitest run` (`4/4` pass cho `buildSlatRle`, `estimateReferenceCraftPrice`, VN phone & geo drift), `npm run build` (2026-11-28).
- **Test chưa chạy/giới hạn:** Chưa test `POST /api/studio/designs` với ảnh dung lượng >5MB trên E2E (`T012`).
- **Rủi ro còn lại:** Không.
- **Điểm tiếp tục chính xác:** Đã nối thẳng nút Lưu & Thêm Giỏ Hàng sang `/cart`.
