# Kế hoạch và kết quả kiểm thử — T004 — Photo-to-Stencil client-side, slat_rle_json & Giá tham khảo

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Khách upload ảnh JPG/PNG làm họa tiết lên mành | Client Canvas chạy Threshold lọc nét đơn sắc phủ lên nan cọ (không gọi AI) | `PalmBlindStudio.tsx` + `next build` (2026-11-28) | PASS |
| TC-02 | AC-02 | Tính bảng đếm nan `buildSlatRle` & `estimateReferenceCraftPrice` và lưu Design | Server tính chuẩn RLE và giá mẫu tham khảo trong `POST /api/studio/designs` | Vitest `tests/domain-validators.test.ts` (2026-11-28) | PASS (4/4 unit tests) |
