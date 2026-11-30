# Kế hoạch và kết quả kiểm thử — T003 — Studio Konva Không AI (Procedural Texture từ ảnh thật)

Viết ca kiểm thử từ `spec.md` trước coding. Chỉ điền kết quả sau khi chạy thật.

| ID | Liên kết AC | Kịch bản/đầu vào | Kết quả mong đợi | Cách chạy/môi trường | Kết quả thực/ngày |
|---|---|---|---|---|---|
| TC-01 | AC-01 | Khách mở /studio và chọn khổ 21x30, 40x60, 80x120 hoặc Custom W×H cm | Tải danh mục từ GET /api/studio/catalog; vẽ đúng số nan ngang & số cột chỉ dọc trắng ngà #F4F1EA | Live `next start` + `next build` (2026-11-28) | PASS (`/studio` 200, `/api/studio/catalog` 4782B) |
| TC-02 | AC-02 | Khách tô màu dải nan (4 màu thảo mộc), kéo sticker bản địa ATK, gõ chữ thư pháp | Render tức thì 0đ giữ vân lá cọ multiply từ `/images/palm-blind-material.jpg`, 0 network request AI | `PalmBlindStudio.tsx` + Vitest (2026-11-28) | PASS (Zero-AI verified) |
