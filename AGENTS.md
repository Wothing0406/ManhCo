# Mành Cọ Phygital Đồng Thịnh (Thái Nguyên) — Quy tắc AI Coding trong Repo

## 1. Bắt đầu đúng nguồn

Đọc theo thứ tự: [docs/README.md](docs/README.md) → [hiện trạng](docs/00-start/01-hien-trang.md) → [lộ trình](docs/00-start/02-lo-trinh.md) → [quy trình vibe code](docs/00-start/03-quy-trinh-vibe-code.md). Sau đó **chỉ đọc docs theo đúng task** trong ma trận ở `docs/README.md`.

- **Định vị sản phẩm:** Nền tảng web Phygital (Next.js App Router + PostgreSQL/Prisma) kết nối làng nghề mành cọ vùng cao **Đồng Thịnh, Định Hóa, Thái Nguyên** với khách du lịch (B2C) và đơn vị decor/homestay/quán cà phê (B2B).
- **Mục tiêu song song:** Xây dựng Web App **production-ready thực tế trước**, đủ chất lượng để vừa mang đi kết nối cô chú nghệ nhân Thái Nguyên thật, vừa dùng làm minh chứng dự thi khởi nghiệp (`SV_STARTUP`). Không tạo app demo giả hay bịa dữ liệu xưởng/đơn hàng giả.

## 2. Nguồn thẩm quyền

Thứ tự ưu tiên khi có mâu thuẫn:
`Yêu cầu người dùng hiện tại` → `AGENTS.md` (file này) & `.agent/rules/project-rules.md` → `docs/` canonical (`01-product/` cho hành vi, `02-engineering/` cho API/SQL/kỹ thuật, `03-quality/` cho kiểm thử) → `spec.md` của task hiện hành → code thực tế.

Khi docs và code mâu thuẫn, **không tự chọn ngầm**: ghi quyết định vào `tasks/TNNN-.../spec.md` và cập nhật cả docs + code + test trong cùng task.

## 3. Bất biến sản phẩm và kỹ thuật (Invariants)

1. **Thiết kế KHÔNG dùng AI tạo ảnh (Zero-AI Studio):**
   - Studio lắp ráp (`react-konva`) render **100% bằng thuật toán vật liệu thật (Procedural Texture Blending)** dựa trên ảnh mẫu `docs/assets/image_89d1fc.jpg` (nan ngang xanh cọ non ngả vàng rơm `#7C8456`/`#9AA16D`, dải nan nhấn vàng sáng `#D6C38B`, cột chỉ đan dọc trắng ngà `#F4F1EA`).
   - Tuyệt đối không tích hợp hoặc ép người dùng gọi API AI tạo ảnh trả phí để render mành; chuyển ảnh khách thành nét Stencil thực hiện 100% client-side bằng Canvas (Threshold/Edge Detection).
2. **Cam thực tế ướm phong cảnh (`Live Camera Scene Try-On`):**
   - Sau khi thiết kế xong, khách mở Camera thực tế (`getUserMedia`, ưu tiên camera sau `environment`) hoặc chọn ảnh tường/phong cảnh có sẵn (fallback khi từ chối quyền cam/máy bàn) để ướm trực tiếp tấm mành lên không gian thật, kéo chỉnh tỷ lệ, ánh sáng, bóng đổ và chụp ảnh phối cảnh đính kèm đơn.
   - Hỗ trợ thêm WebAR `<model-viewer>` tỷ lệ `1:1` với 3 phôi `.glb` chuẩn cho thiết bị di động có ARCore/ARKit.
3. **Hỗ trợ cả 3 khổ mẫu phổ thông VÀ kích thước May đo Custom (`Rộng × Cao cm`):**
   - Cho phép chọn nhanh 3 khổ mẫu (`21x30cm`, `40x60cm`, `80x120cm`) HOẶC nhập kích thước `Rộng x Cao` tùy chỉnh theo tường/cửa sổ từng nhà trong giới hạn khung dệt xưởng thật (cấu hình được trong Admin, mặc định `20–200cm` × `20–250cm`), 4 màu nan thảo mộc, và 2 kỹ thuật (phối dải nan ngang + vẽ tay/in stencil).
4. **Khách KHÔNG cần đăng nhập — Giỏ hàng đa mẫu & Giá tham khảo:**
   - Khách du lịch/B2B không phải tạo tài khoản hay login để thiết kế, thêm nhiều mẫu vào **Giỏ hàng (`/cart`)**, chọn xưởng phù hợp tay nghề, gửi yêu cầu báo giá, theo dõi đơn (`/track`) hay đánh giá sau khi nhận hàng.
   - Mọi màn hình Studio, Giỏ hàng và Đặt hàng bắt buộc gắn nhãn *"Giá mẫu tham khảo"* và giải thích chờ cô chú nghệ nhân xác nhận giá công thật sau khi xem bản rập.
5. **3 Hình thức nhận hàng (`fulfillment_type`) + Bản đồ & Ship vùng cao Thái Nguyên:**
   - Khách chọn 1 trong 3 hình thức: **(1) Lấy trực tiếp tại xưởng Đồng Thịnh (0đ ship)**, **(2) Gửi ship tận nơi** (nhập địa chỉ 3 cấp + ghim bản đồ OpenStreetMap/Leaflet; phí ship để *"Xác nhận sau khi chốt đơn với ĐVVC"*), hoặc **(3) Kết hợp làm Workshop tại làng nghề Đồng Thịnh** (trải nghiệm làm & mang về hoặc gửi ship sau).
6. **Nghệ nhân KHÔNG tự đăng ký — Chọn xưởng phù hợp tay nghề:**
   - Admin tạo & quản lý hồ sơ xưởng trên `/admin/workshops` (kèm giới hạn khổ dệt, tay nghề vẽ stencil, tuổi nghề, số đơn, sao đánh giá).
   - Hệ thống gợi ý & lọc xưởng **phù hợp với tay nghề** theo từng mẫu trong giỏ hàng; xuất song song **Ảnh Phiếu Lệnh 1 trang PNG (1080x1920)** cho Zalo và **Magic Link không mật khẩu** chữ to tương phản cao cho cô chú bấm 1 chạm nhận làm & báo giá (Admin có quyền nhập hộ).
7. **Chuẩn Backend & Clean Architecture:**
   - Phân tách `Route Handler -> Controller (Zod validation) -> Service -> Repository (Prisma)`.
   - Chuẩn response: `{ success: boolean, data: T | null, error: { code, message } | null }`.
   - Bảng PostgreSQL `snake_case` số nhiều, bọc ACID transaction cho các thao tác đa bảng, không N+1 query, không lộ secret lên Git/client.

## 4. Quy trình bắt buộc khi thay đổi code/config/UI/data

0. **Cổng phê duyệt trước khi bắt đầu code (`M0 Gate`):** Mọi thiết kế docs, quy chuẩn văn hóa, vị trí chèn, asset và backlog task phải qua **sự kiểm thử & duyệt của Chủ dự án** trước khi bắt đầu viết code ứng dụng (`T001`).
1. Đọc [tasks/README.md](tasks/README.md) và thư mục `tasks/TNNN-.../` tương ứng. Với mọi yêu cầu mới chưa có trong backlog `T001–T012`, **bắt buộc** chạy `python scripts/new_task.py <slug>` (hoặc sao chép `_template/`) để tạo thư mục `tasks/TNNN-.../` có đủ 6 file (`README.md`, `spec.md`, `plan.md`, `tests.md`, `worklog.md`, `handoff.md`), điền `spec.md`, `plan.md`, `tests.md` (khớp `AC <-> TC`) **trước khi viết code**, và ghi bổ sung vào `TASKS.md`.
2. Thực hiện theo lát cắt dọc từng task trong [lộ trình](docs/00-start/02-lo-trinh.md). Không gộp nhiều tính năng không liên quan vào một task.
3. Chạy kiểm tra (`typecheck`, `lint`, `test` tầng liên quan) sau mỗi bước; ghi kết quả thực vào `tests.md`; nếu gặp lỗi lặp, ghi vòng debug vào `worklog.md` (tối đa 3 vòng không tiến bộ thì dừng báo cáo).
4. Trước bàn giao: chạy `python scripts/check_docs_links.py` và `python scripts/check_task_records.py`, điền `handoff.md` với trạng thái, thay đổi, test thực và **điểm tiếp tục chính xác**. Không đánh dấu `done` nếu AC/test bắt buộc chưa chạy đạt.

## 5. Skill & Công cụ hỗ trợ

Đọc [quy tắc chọn skill](docs/00-start/06-quy-tac-skills-va-ai-agent.md) trước khi bắt đầu task để dùng đúng bộ skill đã cài trong `.agents/skills/` (`brainstorming`, `vercel-react-best-practices`, `next-best-practices`, `frontend-design`, `web-design-guidelines`, `web3d-integration-patterns`, `react-three-fiber`, `prisma-client-api`, `playwright-best-practices`) và skill kiểm tra (`dependency-doctor`, `scope-creep-detector`).
