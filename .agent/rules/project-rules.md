# PROJECT RULES: MÀNH CỌ PHYGITAL ĐỒNG THỊNH THÁI NGUYÊN

> Luật ngắn gọn cho mọi phiên Vibe Code. Đọc cùng [AGENTS.md](../../AGENTS.md) và [docs/README.md](../../docs/README.md).

1. **Single Source of Truth:** Đọc `docs/README.md` và tài liệu tương ứng của task trong `tasks/TNNN-.../` trước khi viết code. Không tự bịa dữ liệu xưởng/đơn hàng giả thay luồng thật.
2. **Chuẩn vật liệu thật (`docs/assets/image_89d1fc.jpg`):** Nan cọ vót mảnh xếp ngang (`~3mm`), xanh cọ non ngả vàng rơm (`#7C8456`/`#9AA16D`), dải nan nhấn vàng sáng (`#D6C38B`), cột chỉ trắng ngà (`#F4F1EA`) đan dọc song song cách đều.
3. **Studio 100% KHÔNG dùng AI:** Render bằng Procedural Texture Blending từ ảnh vật liệu thật + Photo-to-Stencil client-side (0đ, tức thì). Tuyệt đối không gắn AI tạo ảnh trả phí vào bước thiết kế mành.
4. **Cam Thực Tế ướm phong cảnh:** Sau khi thiết kế xong, mở Camera thực tế (`getUserMedia`, kèm fallback chọn ảnh tường) để ướm tấm mành lên không gian/phong cảnh thực, chỉnh tỷ lệ/ánh sáng/bóng đổ và chụp lưu ảnh phối cảnh.
5. **Không bắt khách login — Giỏ hàng, Chọn xưởng theo tay nghề & 3 Hình thức nhận:** Khách không cần đăng nhập vẫn tạo nhiều mẫu, thêm vào giỏ hàng (`/cart`), lọc chọn xưởng Đồng Thịnh phù hợp tay nghề (khổ dệt, vẽ stencil, tuổi nghề, đánh giá, số đơn), chọn **Lấy trực tiếp tại xưởng / Gửi ship / Làm Workshop tại làng nghề**, mọi giá trên web là *"Giá mẫu tham khảo"*, và đánh giá 1–5 sao sau khi nhận hàng (`DELIVERED`).
6. **Nghệ nhân không tự đăng ký & Clean Architecture:** Admin tạo hồ sơ xưởng + xuất Phiếu PNG Zalo & Magic Link 1 chạm; Backend `Route -> Controller (Zod) -> Service -> Repository (Prisma)`, response `{ success, data, error }`; chạy `check_docs_links.py` & `check_task_records.py` trước bàn giao.
