# Đặc tả nhiệm vụ — T007 — Trang Đặt hàng RFQ (Giá tham khảo) & Tra cứu /track

## Vấn đề và kết quả mong muốn

Khách gửi yêu cầu báo giá kèm SĐT/Zalo, ảnh Cam ướm thử, bản đồ địa chỉ và tra cứu tiến độ tại /track.

## Phạm vi

- **Trong phạm vi:** `src/app/(public)/cart/page.tsx, src/app/(public)/checkout/page.tsx, src/app/(public)/track/page.tsx, src/app/api/cart/route.ts, src/app/api/orders/route.ts, src/app/api/orders/track/**`
- **Ngoài phạm vi:** Không làm các tính năng thuộc task khác trong [lộ trình](../../docs/00-start/02-lo-trinh.md).
- **Vai trò/quyền liên quan:** Khách B2C, Khách B2B (100% không cần đăng nhập)
- **Tài liệu chuẩn:** `docs/01-product/05-dat-hang-ban-do-va-ship.md, docs/02-engineering/02-du-lieu-sql.md, docs/02-engineering/03-hop-dong-api.md`

## Yêu cầu kiểm chứng được

| ID | Điều kiện | Hành vi hệ thống phải làm | Bằng chứng/test |
|---|---|---|---|
| AC-01 | Khách không đăng nhập thêm nhiều mẫu vào /cart và mở /checkout | Lưu giỏ hàng theo guest_session_id; tự lọc & gắn nhãn xưởng phù hợp tay nghề (khổ dệt + stencil + tuổi nghề + đánh giá); hiển thị rõ 'Giá mẫu tham khảo' | TC-01 |
| AC-02 | Khách chọn 1 trong 3 hình thức nhận và bấm Gửi Yêu Cầu (hoặc bot spam SĐT/địa chỉ giả) | Validate đầu số VN thật (chặn số rác/lặp), kiểm tra tọa độ nằm trong hộp VN & khớp tỉnh đã chọn, Turnstile + Honeypot + Idempotency-Key + giới hạn 2 đơn treo/SĐT -> đơn thật tạo ACID, đơn giả bị chặn 422/429 | TC-02 |
| AC-03 | Khách vào /track nhập order_code + 4 số cuối SĐT | Xem đúng trạng thái, giá chốt & chi tiết các tấm; nếu đơn đã DELIVERED cho phép gửi đánh giá 1-5 sao ngay trên /track | TC-03 |

## Hợp đồng và trường hợp biên

Tuân thủ [AGENTS.md](../../AGENTS.md): Clean Architecture (`Route -> Controller Zod -> Service -> Repository`), chuẩn response `{ success, data, error }`, Studio 0đ Không AI, mọi giá đều là *Giá ước tính tham khảo*.

## Quyết định/mâu thuẫn

Chưa có mâu thuẫn; tuân theo [05-quyet-dinh-va-gia-dinh.md](../../docs/00-start/05-quyet-dinh-va-gia-dinh.md).
