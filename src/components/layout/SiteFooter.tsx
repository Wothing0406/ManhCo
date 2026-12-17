import Link from "next/link";
import { MapPin } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-ink-wood/15 bg-ink-wood text-paper/90">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-palm-gold/30 bg-paper p-0.5 shadow-sm">
              <img
                src="/images/brand-logo.jpg"
                alt="Biểu trưng Mành Cọ Đồng Thịnh"
                className="h-full w-full rounded-full object-cover scale-[1.06]"
              />
            </div>
            <h3 className="font-display text-lg font-bold text-palm-gold">
              Mành Cọ Phygital Đồng Thịnh
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-paper/75">
            Kết nối nghề đan mành từ cật cuống lá cọ bánh tẻ Làng Bầng — Co
            Quân — Ru Nghệ, xã Đồng Thịnh, huyện Định Hóa, Thái Nguyên.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="font-semibold text-palm-gold">Giá trị thủ công</div>
          <p className="text-paper/80">
            Chế tác thủ công hoàn toàn từ cật cuống cọ vùng cao; khách xem mẫu
            trực quan không cần đăng nhập, giá hiển thị là giá mẫu tham khảo chờ
            nghệ nhân xác nhận.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="font-semibold text-palm-gold">Xưởng &amp; Điểm bán</div>
          <p className="flex items-start gap-2 text-paper/80">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-palm-gold" />
            <span>
              Làng Bầng, xã Đồng Thịnh / Định Hóa, tỉnh Thái Nguyên · Bán hàng tại{" "}
              <strong className="font-semibold text-paper">
                Trung tâm Dịch vụ tổng hợp xã Trung Hội
              </strong>{" "}
              (Điểm OCOP Quán Vuông, xã Trung Hội, tỉnh Thái Nguyên)
            </span>
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs text-palm-gold">
            <Link href="/studio" className="hover:underline">
              Studio Chế Tác
            </Link>
            <Link href="/artisans" className="hover:underline">
              Coi Nghệ Danh
            </Link>
            <Link href="/track" className="hover:underline">
              Tra Cứu Đơn
            </Link>
            <Link href="/cart" className="hover:underline">
              Giỏ Mẫu
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
