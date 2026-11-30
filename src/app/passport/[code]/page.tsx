import Link from "next/link";
import { prisma } from "@/server/lib/prisma";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { QrCode, Award, ShieldCheck, MapPin, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PassportPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const passport = await prisma.digitalPassport.findUnique({
    where: { passportCode: code },
    include: {
      orderItem: { include: { design: true } },
      order: {
        include: {
          assignedWorkshop: true,
          review: true,
        },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {!passport ? (
            <div className="rounded-3xl border border-ink-wood/20 bg-paper p-8 text-center">
              <h1 className="font-display text-2xl font-bold text-ink-wood">
                Không tìm thấy Hộ chiếu Di sản QR
              </h1>
              <Link
                href="/"
                className="mt-4 inline-flex rounded-full bg-seal-red px-5 py-2.5 text-sm font-bold text-paper"
              >
                Về Trang chủ
              </Link>
            </div>
          ) : (
            <div className="space-y-6 rounded-3xl border border-palm-gold bg-paper p-6 shadow-heritage sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-wood/15 pb-5">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-seal-red">
                    <QrCode className="h-4 w-4" />
                    HỘ CHIẾU DI SẢN SỐ · {passport.passportCode}
                  </div>
                  <h1 className="mt-1 font-display text-2xl font-bold text-ink-wood sm:text-3xl">
                    Tác phẩm Mành Cọ Thủ Công Đồng Thịnh
                  </h1>
                </div>
                <img
                  src={passport.qrUrl}
                  alt="QR Hộ chiếu"
                  className="h-24 w-24 rounded-xl border border-ink-wood/20 bg-white p-1"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <img
                  src={passport.orderItem.design.proceduralPreviewUrl}
                  alt="Ảnh tác phẩm"
                  className="w-full rounded-2xl border border-ink-wood/20 object-cover"
                />
                <div className="space-y-3 text-sm">
                  <div className="rounded-2xl bg-linen p-4">
                    <div className="font-bold text-ink-wood">
                      Thông số vật lý thật
                    </div>
                    <p className="mt-1 text-ink-earth">
                      Kích thước: {passport.orderItem.design.widthCm} ×{" "}
                      {passport.orderItem.design.heightCm} cm ·{" "}
                      {passport.orderItem.design.slatCount} nan cật cuống cọ ·{" "}
                      {passport.orderItem.design.stitchCols} cột chỉ dọc
                    </p>
                  </div>

                  {passport.order.assignedWorkshop && (
                    <div className="rounded-2xl bg-linen p-4">
                      <div className="flex items-center gap-1.5 font-bold text-palm-deep">
                        <Award className="h-4 w-4 text-bronze" />
                        Nghệ nhân thực hiện:{" "}
                        {passport.order.assignedWorkshop.artisanName}
                      </div>
                      <p className="mt-1 text-xs text-ink-earth">
                        {passport.order.assignedWorkshop.name} ·{" "}
                        {passport.order.assignedWorkshop.craftYears} năm tuổi
                        nghề
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-earth">
                        <MapPin className="h-3.5 w-3.5 text-seal-red" />
                        {passport.order.assignedWorkshop.commune}, Định Hóa, Thái
                        Nguyên
                      </p>
                    </div>
                  )}

                  {passport.order.review && (
                    <div className="rounded-2xl border border-bronze/40 bg-palm-gold/15 p-4 text-xs">
                      <div className="flex items-center gap-1 font-bold text-ink-wood">
                        <Star className="h-4 w-4 fill-bronze text-bronze" />
                        Đánh giá {passport.order.review.rating}/5 sao từ{" "}
                        {passport.order.review.customerName}
                      </div>
                      <p className="mt-1 italic text-ink-earth">
                        &ldquo;{passport.order.review.comment}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-palm-green/35 bg-palm-green/10 p-5 text-sm">
                <div className="flex items-center gap-2 font-bold text-palm-deep">
                  <ShieldCheck className="h-4 w-4" />
                  Hướng dẫn bảo quản & chống ẩm mốc bản địa
                </div>
                <p className="mt-2 leading-relaxed text-ink-wood">
                  {passport.preservationGuide}
                </p>
                {passport.artisanStoryNote && (
                  <p className="mt-2 border-t border-palm-green/20 pt-2 text-xs italic text-ink-earth">
                    Lời nhắn nghệ nhân: {passport.artisanStoryNote}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
