"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Star,
  MapPin,
  Ruler,
  Paintbrush,
  CheckCircle2,
  ShieldAlert,
  Calendar,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";

export interface WorkshopCardItem {
  id: string;
  slug: string;
  name: string;
  artisanName: string;
  commune: string;
  district: string;
  province: string;
  lat: number;
  lng: number;
  craftYears: number;
  bio: string;
  avatarUrl: string | null;
  craftVideoUrl: string | null;
  galleryUrls?: string[];
  specialtyTags: string[];
  maxWidthCm: number;
  maxHeightCm: number;
  supportsStencil: boolean;
  availableColors?: string[];
  availableSizeCodes?: string[];
  availabilityStatus?: "ACTIVE" | "OUT_OF_MATERIAL" | "OVERLOADED";
  avgLeadDays: number;
  basePricePerSqm?: number;
  stencilSurcharge?: number;
  email?: string | null;
  ratingAvg: number;
  ratingCount: number;
  completedOrdersCount: number;
  isSkillMatched?: boolean;
  mismatchReason?: string | null;
  reviews?: {
    id: string;
    customerName: string;
    rating: number;
    comment: string;
    photoUrl?: string | null;
    createdAt: string;
  }[];
}

export function ArtisanDirectory({
  compact = false,
  onSelectVisitWorkshop,
}: {
  compact?: boolean;
  onSelectVisitWorkshop?: (workshopId: string) => void;
}) {
  const [workshops, setWorkshops] = useState<WorkshopCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMinWidth, setFilterMinWidth] = useState<number>(40);
  const [filterNeedsStencil, setFilterNeedsStencil] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      minWidth: String(filterMinWidth),
      needsStencil: String(filterNeedsStencil),
      limit: compact ? "6" : "20",
    });
    fetch(`/api/workshops?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (active && res?.success) {
          setWorkshops(res.data?.items || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterMinWidth, filterNeedsStencil, compact]);

  return (
    <section id="coi-nghe-danh" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-ink-wood/15 pb-6 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink-wood sm:text-3xl">
            Coi Nghệ Danh &amp; Chọn Xưởng Theo Tay Nghề
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-ink-earth">
            Hồ sơ tuổi nghề thực tế, số tấm đã hoàn thiện, đánh giá từ khách đã
            nhận hàng và giới hạn khung dệt tại xã Đồng Thịnh.
          </p>
        </div>

        {/* Interactive Skill Filter */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-ink-wood/15 bg-linen/90 p-2.5 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-ink-wood">
            <SlidersHorizontal className="h-3.5 w-3.5 text-seal-red" />
            Lọc tay nghề:
          </span>
          <select
            value={filterMinWidth}
            onChange={(e) => setFilterMinWidth(Number(e.target.value))}
            className="rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5 font-medium text-ink-wood"
          >
            <option value={21}>Khổ nhỏ ≥ 21cm</option>
            <option value={40}>Khổ vừa ≥ 40cm</option>
            <option value={80}>Khổ rèm ≥ 80cm</option>
            <option value={150}>Khổ đại may đo ≥ 150cm</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5 font-medium text-ink-wood">
            <input
              type="checkbox"
              checked={filterNeedsStencil}
              onChange={(e) => setFilterNeedsStencil(e.target.checked)}
              className="accent-seal-red"
            />
            Hỗ trợ chữ &amp; trang trí
          </label>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-ink-wood/10 bg-linen/60"
            />
          ))}
        </div>
      ) : workshops.length === 0 ? (
        <div className="mt-8 rounded-lg border border-ink-wood/20 bg-linen/60 p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-palm-gold/40 text-ink-wood">
            <ShieldAlert className="h-5 w-5 text-seal-red" />
          </div>
          <h3 className="mt-3 font-display text-xl font-bold text-ink-wood">
            Đang cập nhật hồ sơ các hộ đan Làng Bầng — Đồng Thịnh
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-earth">
            Hệ thống cam kết chỉ hiển thị hồ sơ và đánh giá thật sau khi xác
            thực tại địa phương. Trong lúc chờ cập nhật, bạn vẫn có thể tự thiết
            kế bản rập trong Studio hoặc đặt lịch ghé thăm làng nghề.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 rounded-md bg-seal-red px-5 py-2.5 text-sm font-bold text-paper hover:bg-ink-wood"
            >
              Thiết kế mẫu trong Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {workshops.map((w) => (
            <article
              key={w.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-all hover:shadow-heritage ${
                w.isSkillMatched
                  ? "border-palm-green/40 bg-paper"
                  : "border-ink-wood/15 bg-linen/50 opacity-85"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-palm-gold/40 px-2.5 py-0.5 text-[11px] font-bold text-ink-wood">
                      <Award className="h-3 w-3 text-bronze" />
                      {w.craftYears} năm tuổi nghề
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold text-ink-wood">
                      Nghệ nhân {w.artisanName}
                    </h3>
                    <p className="text-sm font-semibold text-palm-deep">{w.name}</p>
                  </div>

                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 rounded-lg bg-linen px-2 py-1 text-xs font-bold text-ink-wood">
                      <Star className="h-3.5 w-3.5 fill-bronze text-bronze" />
                      {w.ratingCount > 0 ? w.ratingAvg.toFixed(1) : "Mới"}
                      <span className="font-normal text-ink-earth">
                        ({w.ratingCount})
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-ink-earth">
                      {w.completedOrdersCount} tấm đã xuất
                    </div>
                  </div>
                </div>

                <p className="mt-2 flex items-center gap-1 text-xs text-ink-earth">
                  <MapPin className="h-3.5 w-3.5 text-seal-red" />
                  {w.commune}, {w.district}, {w.province}
                </p>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-wood/85">
                  {w.bio}
                </p>

                {/* Skill Tags */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {w.specialtyTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-ink-wood/15 bg-linen px-2 py-0.5 text-[11px] font-medium text-ink-wood"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Specs */}
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-linen/70 p-2.5 text-xs text-ink-wood">
                  <div className="flex items-center gap-1.5">
                    <Ruler className="h-3.5 w-3.5 text-palm-deep" />
                    Tối đa {w.maxWidthCm}×{w.maxHeightCm}cm
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Paintbrush className="h-3.5 w-3.5 text-seal-red" />
                    {w.supportsStencil ? "Phôi trơn & chữ" : "Chuyên phôi nan mộc"}
                  </div>
                </div>

                {w.galleryUrls && w.galleryUrls.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {w.galleryUrls.slice(0, 3).map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Hoạt động tại ${w.name} (${idx + 1})`}
                        className="h-16 w-full rounded-lg border border-ink-wood/15 object-cover"
                      />
                    ))}
                  </div>
                )}

                {w.isSkillMatched ? (
                  <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-palm-deep">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Khớp yêu cầu kích thước & kỹ thuật đang lọc
                  </p>
                ) : (
                  <p className="mt-2 text-xs font-medium text-seal-red">
                    Lưu ý: {w.mismatchReason}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-ink-wood/10 pt-3">
                <Link
                  href={`/studio?workshopId=${w.id}`}
                  className="flex-1 rounded-full bg-seal-red px-4 py-2 text-center text-xs font-bold text-paper hover:bg-ink-wood"
                >
                  Thiết kế cho xưởng này
                </Link>
                {onSelectVisitWorkshop && (
                  <button
                    type="button"
                    onClick={() => onSelectVisitWorkshop(w.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-ink-wood/20 bg-linen px-3 py-2 text-xs font-semibold text-ink-wood hover:bg-palm-gold/30"
                    title="Đặt lịch trải nghiệm tại xưởng"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Ghé xưởng
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
