# 03. Hệ Thống Thiết Kế (Heritage Classic & High-Contrast Ops)

## 1. Hai Ngôn Ngữ Giao Diện Cho Đúng Đối Tượng

### A. Giao diện Khách Hàng (`/`, `/studio`, `/order`, `/passport`) — Heritage Classic
Mang hơi thở giấy dó, gỗ trầm và sắc cọ vùng cao Thái Nguyên:

| Token | Tên bản địa | Hex | Sử dụng |
|---|---|---|---|
| `--bg-paper` | Giấy dó ngà | `#F6F1E3` | Nền trang chính |
| `--bg-linen` | Lụa mộc ấm | `#EFE7D3` | Card, bảng thông số, thanh công cụ Studio |
| `--ink-wood` | Gỗ trầm vùng cao | `#3D2B1F` | Tiêu đề, chữ nội dung chính, viền khung |
| `--ink-earth` | Nâu đất dịu | `#6B5344` | Nhãn phụ, chú thích *"Giá ước tính tham khảo"* |
| `--palm-green` | Xanh cọ non | `#7C8456` | Điểm nhấn tự nhiên, badge vật liệu |
| `--palm-deep` | Xanh lá cọ đậm | `#4A5D23` | Hover, trạng thái xác nhận thành công |
| `--palm-gold` | Vàng nan cọ nắng | `#D6C38B` | Dải nhấn, viền card di sản |
| `--bronze` | Đồng cổ | `#B8860B` | Sao đánh giá nghệ nhân, huy hiệu tuổi nghề |
| `--seal-red` | Đỏ son ấn triện | `#8B261D` | Nút CTA chính, dấu ấn triện thương hiệu |

### B. Giao diện Nghệ Nhân (`/artisan/order/[token]`) & Phiếu PNG Zalo — High-Contrast Mobile
Tối ưu cho cô chú 55–70 tuổi đọc trên màn hình điện thoại ngoài trời hoặc trong xưởng:
- Nền trắng tinh (`#FFFFFF`) hoặc kem rất nhạt (`#FAF8F2`), chữ đen trầm (`#1A1410`), tương phản ≥ `7:1`.
- Cỡ chữ nội dung tối thiểu `18px`, số đo kích thước và số lượng nan tối thiểu `24px–28px` đậm.
- Chỉ có tối đa 2 nút hành động cỡ lớn (`min-height: 56px`): **Xanh đậm (`#2E5E2E`) "NHẬN LÀM TẤM NÀY"** và **Đỏ sẫm (`#8B261D`) "BẬN / KHÔNG LÀM ĐƯỢC"**.

---

## 2. Typography & Từ Ngữ Bản Địa
- **Display Font:** `Playfair Display` (subset `vietnamese`, weight `600`, `700`) cho tiêu đề di sản.
- **UI & Body Font:** `Be Vietnam Pro` (`400`, `500`, `600`, `700`) cho nội dung, số liệu kích thước, bảng rập, Admin.
- **Từ ngữ ưu tiên:** *Xưởng chế tác, Bản rập thủ công, Nan cọ mộc, Sợi chỉ đan dọc, Ấn triện nghệ nhân, Hộ chiếu di sản, Giá ước tính tham khảo*.
