"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Storyboard3DHero } from "./Storyboard3DHero";
import { MengToSketchbookSection } from "./MengToSketchbookSection";
import { ArtisanDirectory } from "./ArtisanDirectory";
import { VisitRequestModal } from "./VisitRequestModal";
import { PRESET_SIZES, formatVnd } from "@/lib/domain";
import {
  DirectionalTransition,
  TransitionLink,
} from "@/components/ui/DirectionalTransition";
import { ArrowRight, Calendar } from "lucide-react";

const revealProps = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.5, ease: "easeOut" as const },
};

const CRAFT_PILLARS = [
  {
    no: "01",
    title: "Tuyển cật cọ bánh tẻ",
    desc: "Thu hái tại đồi Định Hóa, chẻ tay từng nan dẻo đều không giòn gãy.",
  },
  {
    no: "02",
    title: "Phơi 3 nắng & dệt lược gỗ",
    desc: "Căng chỉ cotton thắt nhịp chắc tay giữ khe thoáng lọc nắng gió.",
  },
  {
    no: "03",
    title: "Gắn Decor 3D & thẻ gỗ QR",
    desc: "Phối phụ kiện nổi 3D theo mùa hoặc tự tay lắp ghép tại nhà, kèm thẻ gỗ lưu dấu nghệ nhân.",
  },
];

export function HomeClient() {
  const [visitOpen, setVisitOpen] = useState(false);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string | null>(
    null
  );

  function openVisitFor(workshopId?: string) {
    setSelectedWorkshopId(workshopId || null);
    setVisitOpen(true);
  }

  return (
    <DirectionalTransition>
      {/* PHẦN 1: Hero 3D Mành Vẽ Thủy Mặc */}
      <Storyboard3DHero onOpenVisitModal={() => openVisitFor()} />

      {/* PHẦN 2: Tập Họa Bì & Kính Lúp Soi Nan Cọ */}
      <MengToSketchbookSection />

      {/* PHẦN 3: Quy Trình Thủ Công & Ba Khổ Mẫu Chuẩn */}
      <motion.section
        {...revealProps}
        className="border-b border-ink-wood/12 bg-linen/45 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Top split: Real artisan loom photo + 3-step concise craft logic */}
          <div className="grid items-center gap-10 border-b border-ink-wood/12 pb-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <img
                src="/images/heritage/artisan-loom-dong-thinh.jpg"
                alt="Nghệ nhân xã Đồng Thịnh dệt mành cọ thủ công trên khung lược gỗ"
                width={680}
                height={382}
                className="h-72 w-full rounded-xl border border-ink-wood/15 object-cover shadow-heritage sm:h-[340px]"
              />
            </div>

            <div className="space-y-5 lg:col-span-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-seal-red">
                  Làng nghề Đồng Thịnh · Khởi nghề 1983
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold leading-snug text-ink-wood sm:text-3xl">
                  Từ cuống lá cọ đồi tới tấm mành che nắng dịu
                </h2>
              </div>

              <div className="grid gap-3">
                {CRAFT_PILLARS.map((item) => (
                  <div
                    key={item.no}
                    className="flex items-start gap-3 rounded-lg border border-ink-wood/10 bg-paper/80 px-4 py-3"
                  >
                    <span className="font-display text-sm font-bold text-seal-red">
                      {item.no}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-ink-wood">
                        {item.title}
                      </div>
                      <p className="text-xs leading-relaxed text-ink-earth">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <TransitionLink
                  href="/workshop"
                  direction="nav-forward"
                  className="inline-flex items-center gap-2 rounded-md bg-ink-wood px-5 py-2.5 text-xs font-bold text-paper transition-colors hover:bg-seal-red sm:text-sm"
                >
                  <Calendar className="h-4 w-4" />
                  Đặt lịch trải nghiệm Workshop
                </TransitionLink>
                <TransitionLink
                  href="/studio"
                  direction="nav-forward"
                  className="inline-flex items-center gap-1.5 rounded-md border border-ink-wood/20 bg-paper px-4 py-2.5 text-xs font-semibold text-ink-wood hover:border-seal-red/50 sm:text-sm"
                >
                  Vào Studio tự phối mẫu
                  <ArrowRight className="h-4 w-4" />
                </TransitionLink>
              </div>
            </div>
          </div>

          {/* Bottom band: 3 Preset Sizes + Custom Size */}
          <div className="mt-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-display text-2xl font-bold text-ink-wood">
                Ba khổ mẫu chuẩn &amp; May đo theo cửa nhà
              </h3>
              <p className="mt-1 text-sm text-ink-earth">
                Giá hiển thị là giá mẫu tham khảo; cô chú nghệ nhân sẽ xác nhận
                lại sau khi xem mẫu phôi và kích thước thực tế.
              </p>
            </div>
            <TransitionLink
              href="/studio"
              direction="nav-forward"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-seal-red hover:underline"
            >
              Nhập kích thước riêng (20–250 cm)
              <ArrowRight className="h-4 w-4" />
            </TransitionLink>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {PRESET_SIZES.map((preset, idx) => (
              <motion.div
                key={preset.code}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="flex flex-col justify-between rounded-xl border border-ink-wood/15 bg-paper p-6 transition-transform duration-200 hover:-translate-y-1 hover:shadow-heritage"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-palm-deep">
                    <span>{preset.badge}</span>
                    <span className="tabular-nums">
                      {preset.widthCm} × {preset.heightCm} cm
                    </span>
                  </div>
                  <h4 className="mt-3 font-display text-xl font-bold text-ink-wood">
                    {preset.name}
                  </h4>
                  <p className="mt-2 font-serif text-sm leading-relaxed text-ink-earth sm:text-base">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-ink-wood/10 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-ink-earth">
                      Giá mẫu tham khảo
                    </span>
                    <span className="font-display text-xl font-bold tabular-nums text-seal-red">
                      ~{formatVnd(preset.referencePrice)}
                    </span>
                  </div>
                  <TransitionLink
                    href={`/studio?size=${preset.code}`}
                    direction="nav-forward"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-ink-wood py-2.5 text-xs font-bold text-paper transition-colors hover:bg-seal-red"
                  >
                    Thiết kế khổ {preset.widthCm}×{preset.heightCm} cm
                  </TransitionLink>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* PHẦN 4: Hình ảnh thực tế gắn Mành Cọ Decor tại xã Trung Hội, Thái Nguyên */}
      <section className="border-b border-ink-wood/12 bg-paper py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-seal-red">
                Xã Trung Hội · Tỉnh Thái Nguyên
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink-wood sm:text-3xl">
                Từ phôi nan mộc đến Mành Cọ Decor hoàn thiện
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-ink-earth sm:text-sm">
              Các bạn học sinh trường THCS Trung Hội và người dân địa phương tự tay gắn phụ kiện Decor nổi 3D lên phôi mành cọ trơn, trưng bày và bán hàng tại Trung tâm Dịch vụ tổng hợp xã Trung Hội.
            </p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                src: "/images/community/khoi-nghiep-tuong-lai-trung-hoi.jpg",
                caption: "Học sinh trường THCS Trung Hội trong trang phục Tày cùng Mành Cọ Decor Ý Tưởng Trẻ",
              },
              {
                src: "/images/community/decor-tet-trung-hoi-1.jpg",
                caption: "Thành phẩm Mành Cọ Decor Tết trưng bày cùng học sinh trường THCS Trung Hội",
              },
              {
                src: "/images/community/gan-decor-thu-cong-1.jpg",
                caption: "Trải nghiệm tự tay gắn phụ kiện trang trí nổi 3D lên phôi mành cọ",
              },
              {
                src: "/images/community/trung-bay-ocop-trung-hoi.jpg",
                caption: "Bán hàng & giới thiệu sản phẩm tại Trung tâm Dịch vụ tổng hợp xã Trung Hội (Điểm OCOP Quán Vuông, xã Trung Hội, tỉnh Thái Nguyên)",
              },
            ].map((photo) => (
              <figure
                key={photo.src}
                className="overflow-hidden rounded-xl border border-ink-wood/15 bg-linen/50 shadow-sm"
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="h-52 w-full object-cover"
                />
                <figcaption className="p-3 text-xs leading-relaxed text-ink-wood">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* PHẦN 5: Hồ sơ Hộ xưởng Nghệ nhân Đồng Thịnh */}
      <ArtisanDirectory compact onSelectVisitWorkshop={openVisitFor} />

      <VisitRequestModal
        open={visitOpen}
        workshopId={selectedWorkshopId}
        onClose={() => setVisitOpen(false)}
      />
    </DirectionalTransition>
  );
}
