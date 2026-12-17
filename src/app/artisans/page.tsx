"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArtisanDirectory } from "@/components/heritage/ArtisanDirectory";
import { VisitRequestModal } from "@/components/heritage/VisitRequestModal";
import { DirectionalTransition } from "@/components/ui/DirectionalTransition";
import { Award, ShieldCheck } from "lucide-react";

export default function ArtisansPage() {
  const [visitOpen, setVisitOpen] = useState(false);
  const [workshopId, setWorkshopId] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain">
        <DirectionalTransition>
          <section className="border-b border-ink-wood/15 bg-linen/80 py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-seal-red">
                <Award className="h-4 w-4 text-bronze" />
                Hồ sơ nghệ danh chính thức · Xã Đồng Thịnh, Định Hóa
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold text-ink-wood sm:text-4xl">
                Coi Nghệ Danh &amp; Uy Tín Từng Xưởng Mành Cọ
              </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-earth sm:text-base">
              Cô chú nghệ nhân không cần tự tạo tài khoản phức tạp. Hồ sơ do Ban
              quản lý Làng nghề thẩm định trực tiếp tại Làng Bầng — Co Quân — Ru
              Nghệ, kèm chỉ số tuổi nghề, số tấm đã hoàn thiện và sao đánh giá
              thật gắn trên từng Hộ chiếu QR.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-paper px-4 py-2 text-xs font-medium text-palm-deep shadow-sm">
              <ShieldCheck className="h-4 w-4" />
              Cam kết 100% số liệu đánh giá được xác thực từ đơn hàng thật đã hoàn thành.
            </div>
          </div>
        </section>

        <ArtisanDirectory
          onSelectVisitWorkshop={(id) => {
            setWorkshopId(id);
            setVisitOpen(true);
          }}
        />
        </DirectionalTransition>
      </main>
      <SiteFooter />
      <VisitRequestModal
        open={visitOpen}
        workshopId={workshopId}
        onClose={() => setVisitOpen(false)}
      />
    </div>
  );
}
