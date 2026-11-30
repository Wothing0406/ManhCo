# 07. Bảo Mật, Chống DDoS, Rate Limit & Chống Spam Đơn / SĐT / Địa Chỉ Giả

> Nguyên tắc: Bảo vệ hệ thống và cô chú nghệ nhân Đồng Thịnh **ở mức Production-ready với chi phí `0đ`**, không bắt khách thật phải login hay giải CAPTCHA phiền phức.

---

## 1. Tầng 1 — Chống DDoS & Bảo Vệ Biên Mạng (`0đ`)
1. **Cloudflare Proxy / Vercel Edge:**
   - Bật Proxy (đám mây cam) trên Cloudflare Free Tier để hấp thụ DDoS Layer 3/4/7 và bật **Bot Fight Mode (`0đ`)** tự động chặn các request tool quét hàng loạt trước khi chạm vào Next.js/PostgreSQL.
2. **HTTP Security Headers (trong `next.config` & `middleware.ts`):**
   - `X-Frame-Options: DENY` (chống clickjacking)
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy`: Chỉ bật `camera=(self)` và `geolocation=(self)` cho chính domain, khóa các quyền thừa (`microphone=()`).
   - Giới hạn kích thước request body: JSON API `≤ 512 KB`, upload ảnh Cam/Stencil `≤ 5 MB` (trả `413 Payload Too Large` nếu vượt).

---

## 2. Tầng 2 — Rate Limiting Đa Lớp (`Sliding Window` — `0đ`)
Dùng `RateLimitService` (`src/server/services/rate-limit.service.ts`) hỗ trợ **Upstash Redis Free** hoặc **PostgreSQL `rate_limit_buckets`** (0đ không cần dịch vụ ngoài), băm IP bằng `SHA-256(ip + RATE_LIMIT_SALT)` để bảo vệ quyền riêng tư:

| Endpoint | Giới hạn | Hành vi khi vượt ngưỡng |
|---|---|---|
| `POST /api/orders` | `3 đơn / giờ / IP` & `2 đơn / giờ / SĐT` | HTTP `429` + header `Retry-After` + thông báo tiếng Việt thân thiện |
| `POST /api/visit-requests` | `3 lượt / giờ / IP` | HTTP `429` |
| `POST /api/studio/designs` | `20 lượt / giờ / IP` | HTTP `429` |
| `GET /api/orders/track` | `15 lượt / 15 phút / IP` | HTTP `429` (chống dò brute-force 4 số cuối SĐT) |
| `POST /api/passports/[code]/reviews` | `5 lượt / giờ / IP` + chỉ `1 review / đơn` | HTTP `429` / `409` |
| `POST /api/admin/auth/login` | `5 lần sai / 15 phút / IP` | HTTP `429` (khóa tạm chống brute-force mật khẩu Admin) |
| `GET / POST /api/artisan/orders/[token]` | `20 lượt / 15 phút / IP` | HTTP `429` (chống dò token) |

---

## 3. Tầng 3 — Chống Bot & Spam Tạo Đơn Ảo (`0đ`)
1. **Cloudflare Turnstile (`0đ`, không giới hạn):**
   - Gắn ở `POST /api/orders`, `POST /api/visit-requests` và gửi đánh giá. Chạy chế độ **Invisible / Managed** (người dùng thật không bị bắt chọn ảnh đèn giao thông, nhưng script `curl`/bot bị chặn hoàn toàn ở server qua `siteverify`).
2. **Honeypot & Form Timing Trap:**
   - Form đặt hàng có 1 trường ẩn CSS (`aria-hidden="true"`, `tabIndex={-1}`, tên giả như `company_fax`) và timestamp `form_opened_at`. Nếu trường ẩn có giá trị HOẶC thời gian từ lúc mở form đến lúc submit `< 2.5 giây`, backend từ chối âm thầm (`422`).
3. **Idempotency & Chống Double-Submit:**
   - Client gửi kèm `idempotency_key` (UUID v4) cho mỗi lần mở checkout; SQL đặt ràng buộc `UNIQUE(idempotency_key)` trên bảng `orders` để bấm đúp nút gửi chỉ tạo đúng 1 đơn.
   - Chặn cùng `customer_phone` gửi trùng cấu hình trong vòng `10 phút`.

---

## 4. Tầng 4 — Chống Số Điện Thoại Giả (Không Tốn Tiền SMS OTP)
*(Không ép dùng SMS OTP vì tốn `450–800đ/tin`; thay bằng 4 lớp lọc thực chiến)*:
1. **Validate Đầu Số Nhà Mạng Việt Nam Thật (Zod):**
   - Chuẩn hóa `+84 / 84 / 0` -> `0xxxxxxxxx` (đúng 10 chữ số).
   - Chỉ chấp nhận đầu số di động hợp lệ tại Việt Nam (`03[2-9]`, `05[25689]`, `07[06-9]`, `08[1-9]`, `09[0-46-9]`).
   - **Chặn số rác / số test:** Từ chối số có ≥ 7 chữ số giống nhau (`0900000000`, `0999999999`), chuỗi tiến/lùi (`0123456789`, `0987654321`).
2. **Giới hạn đơn treo chưa xác thực theo SĐT:**
   - Một SĐT chỉ được có tối đa **2 đơn đang ở trạng thái `QUOTE_REQUESTED`** chưa qua Admin xác nhận. Muốn đặt thêm phải chờ Admin chốt đơn cũ hoặc liên hệ trực tiếp.
3. **Cơ chế Danh sách Đen (`blocked_contacts`):**
   - Khi Admin gọi điện/nhắn Zalo phát hiện số ảo, trêu đùa hoặc bom hàng, Admin bấm **"Chặn SĐT / IP Spam"** trên `/admin/orders/[id]` -> lưu vào `blocked_contacts` -> mọi đơn mới từ SĐT hoặc IP hash đó bị chặn ngay lập tức.
4. **Cổng gác của Admin bảo vệ Nghệ nhân:**
   - Cô chú nghệ nhân Đồng Thịnh **không nhận trực tiếp đơn thô**. Chỉ sau khi Admin kiểm tra thông tin/SĐT hợp lệ (gọi hoặc nhắn Zalo kiểm chứng nếu đơn lạ/giá trị cao) mới bấm **"Gán Xưởng & Xuất Phiếu PNG"**.

---

## 5. Tầng 5 — Chống Địa Chỉ Giả & Tọa Độ Ma (`DELIVERY_SHIP`)
1. **Chọn từ Danh mục Hành chính 3 Cấp Việt Nam chuẩn:** Không cho gõ tỉnh/huyện/xã tự do sai chính tả hay bịa tên địa phương không tồn tại.
2. **Kiểm tra Ranh Giới Lãnh Thổ & Độ Lệch Tâm (`Geo Drift Check`):**
   - Tọa độ `[shipping_lat, shipping_lng]` bắt buộc nằm trong hộp ranh giới Việt Nam (`lat ∈ [8.15, 23.40]`, `lng ∈ [102.10, 109.50]`).
   - So sánh tọa độ ghim với tâm Tỉnh/Thành đã chọn: nếu lệch quá `80–120 km` (ví dụ chọn *Hà Nội* nhưng ghim tận *Đà Nẵng* hay ngoài biển), hệ thống báo lỗi `INVALID_COORDINATES` yêu cầu ghim lại đúng khu vực!
3. **Validate Địa chỉ chi tiết (`shipping_address_detail`):** Tối thiểu `6 ký tự`, phải chứa ít nhất 2 từ có nghĩa (chặn chuỗi rác như `aaaaaaa`, `123123`).

---

## 6. Bảo Mật File Upload, Token & Dữ Liệu
- **Upload ảnh (Cam thực tế / Photo-to-Stencil / Ảnh thành phẩm):** Kiểm tra Magic Bytes (`PNG`, `JPEG`, `WEBP`), giới hạn `≤ 5 MB`, đổi tên file thành UUID ngẫu nhiên (không giữ tên file gốc chống Path Traversal).
- **Chống XSS/SQL Injection:** 100% truy vấn qua Prisma ORM parameterized queries; escape mọi input text khi render email HTML & ảnh Phiếu PNG.
- **Bảo vệ Magic Link & Admin:** Token nghệ nhân `32 bytes` ngẫu nhiên chỉ lưu **SHA-256 hash** trong DB + TTL `7 ngày`; Admin cookie `HttpOnly`, `SameSite=Lax`.

---

## 7. Tầng 7 — Cô Lập Cổng Quản Trị (`/quan-ly-noi-bo`) & Kiểm Duyệt Ngôn Từ
1. **Ẩn đường dẫn Admin công khai:** `src/middleware.ts` tự động trả HTTP `404` cho `/admin` và `/admin/**` khi `HIDE_PUBLIC_ADMIN="true"`, đồng thời tách riêng toàn bộ luồng vận hành sang `/quan-ly-noi-bo/**` với giao diện riêng (không chứa Header/Footer công khai, không gắn link ở trang chủ).
2. **Bảo vệ Search Engine & Cache & CSRF:**
   - Gắn `X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: no-store`, `X-Frame-Options: DENY` và `public/robots.txt` chặn bot quét cổng nội bộ.
   - Chặn truy cập chưa xác thực cookie JWT ở tầng Edge Middleware trước khi render page, chuyển hướng về `/quan-ly-noi-bo/dang-nhap`.
   - Kiểm tra Same-Origin `Origin`/`Host` cho các API thay đổi trạng thái (`POST`/`PATCH`/`DELETE`).
3. **Kiểm duyệt ngôn từ & chống chèn mã (`src/lib/text-moderation.ts` & `ModerationService`):**
   - Lọc từ ngữ thô tục, quảng cáo rác và thẻ `<script>` / event handler XSS trên chữ thư pháp Studio, AI Refine, Đặt lịch Workshop, Tạo đơn hàng và Đánh giá.
   - Quản trị viên cấu hình thêm từ cấm trực tiếp tại `/quan-ly-noi-bo/bao-mat` (lưu `system_settings.blocked_words`).
