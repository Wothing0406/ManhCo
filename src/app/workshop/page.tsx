"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DirectionalTransition } from "@/components/ui/DirectionalTransition";
import {
  WORKSHOP_PACKAGES,
  REFERENCE_CRAFT_VILLAGES,
  type ReferenceVillageCluster,
} from "@/lib/workshop-spots";
import { formatVnd } from "@/lib/domain";
import type { MapSpotMarker } from "@/components/map/WorkshopLocationMap";
import type { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import {
  MapPin,
  CalendarCheck,
  CheckCircle2,
  Award,
  Star,
  MessageSquarePlus,
  Upload,
  Search,
  X,
  Image as ImageIcon,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";

const WorkshopLocationMap = dynamic(
  () =>
    import("@/components/map/WorkshopLocationMap").then(
      (m) => m.WorkshopLocationMap
    ),
  { ssr: false }
);

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Không đọc được file ảnh."));
    reader.readAsDataURL(file);
  });
}

function normalizeSearch(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .trim();
}

export default function WorkshopBookingPage() {
  const [connectedWorkshops, setConnectedWorkshops] = useState<WorkshopCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpotId, setSelectedSpotId] = useState<string>(REFERENCE_CRAFT_VILLAGES[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [rightTab, setRightTab] = useState<"BOOKING" | "REVIEWS">("BOOKING");

  // Booking form state (for connected workshops only)
  const [selectedPackage, setSelectedPackage] = useState<string>(WORKSHOP_PACKAGES[0].code);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [timeSlot, setTimeSlot] = useState<"Sáng (08:30 – 11:30)" | "Chiều (13:30 – 16:30)">(
    "Sáng (08:30 – 11:30)"
  );
  const [groupSize, setGroupSize] = useState(4);
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [extraNote, setExtraNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookedRecord, setBookedRecord] = useState<{
    id: string;
    locationName: string;
    preferredDate: string;
  } | null>(null);

  // Experience review form state (for connected workshops only)
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewPhotoDataUrl, setReviewPhotoDataUrl] = useState<string | null>(null);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const loadWorkshops = useCallback(async () => {
    try {
      const r = await fetch("/api/workshops?limit=50");
      const j = await r.json();
      if (j.success && Array.isArray(j.data?.items)) {
        const items: WorkshopCardItem[] = j.data.items;
        setConnectedWorkshops(items);
        if (items.length > 0) {
          setSelectedSpotId((prev) =>
            prev && items.some((w) => w.id === prev) ? prev : items[0].id
          );
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkshops();
  }, [loadWorkshops]);

  // Search ONLY filters Connected Workshops (unconnected villages are excluded from search!)
  const filteredConnected = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    if (!q) return connectedWorkshops;
    return connectedWorkshops.filter((w) => {
      const hay = normalizeSearch(
        `${w.name} ${w.artisanName} ${w.commune} ${w.specialtyTags.join(" ")}`
      );
      return hay.includes(q);
    });
  }, [connectedWorkshops, searchQuery]);

  const mapMarkers = useMemo<MapSpotMarker[]>(() => {
    const connectedPins: MapSpotMarker[] = connectedWorkshops.map((w) => ({
      id: w.id,
      label: w.name,
      subtitle: `${w.artisanName} · ${w.commune}`,
      lat: w.lat,
      lng: w.lng,
      isConnected: true,
    }));
    const referencePins: MapSpotMarker[] = REFERENCE_CRAFT_VILLAGES.map((v) => ({
      id: v.id,
      label: v.name,
      subtitle: v.commune,
      lat: v.lat,
      lng: v.lng,
      isConnected: false,
    }));
    return [...connectedPins, ...referencePins];
  }, [connectedWorkshops]);

  const activeConnectedWorkshop = useMemo(
    () => connectedWorkshops.find((w) => w.id === selectedSpotId) || null,
    [connectedWorkshops, selectedSpotId]
  );

  const activeReferenceVillage = useMemo<ReferenceVillageCluster | null>(
    () =>
      activeConnectedWorkshop
        ? null
        : REFERENCE_CRAFT_VILLAGES.find((v) => v.id === selectedSpotId) ||
          REFERENCE_CRAFT_VILLAGES[0],
    [activeConnectedWorkshop, selectedSpotId]
  );

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConnectedWorkshop) return;
    setErrorMsg(null);
    setSubmitting(true);

    const pkgLabel =
      WORKSHOP_PACKAGES.find((p) => p.code === selectedPackage)?.label || "";
    const composedNote = [
      `Xưởng: ${activeConnectedWorkshop.name} (${activeConnectedWorkshop.artisanName})`,
      `Khung giờ: ${timeSlot}`,
      pkgLabel ? `Hình thức: ${pkgLabel}` : "",
      extraNote.trim() ? `Ghi chú: ${extraNote.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" | ")
      .slice(0, 490);

    try {
      const res = await fetch("/api/visit-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workshopId: activeConnectedWorkshop.id,
          visitorName,
          visitorPhone,
          groupSize,
          preferredDate,
          note: composedNote,
          companyFax: "",
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.error?.message || "Không thể lưu lịch đặt Workshop.");
      } else {
        setBookedRecord({
          id: data.data.id,
          locationName: `${activeConnectedWorkshop.name} (${activeConnectedWorkshop.artisanName})`,
          preferredDate,
        });
      }
    } catch {
      setErrorMsg("Lỗi kết nối máy chủ khi gửi yêu cầu đặt lịch.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConnectedWorkshop) return;
    setReviewError(null);
    setReviewMsg(null);
    setReviewSubmitting(true);

    try {
      const res = await fetch(`/api/workshops/${activeConnectedWorkshop.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: reviewAuthor,
          rating: reviewRating,
          comment: reviewComment,
          photoDataUrl: reviewPhotoDataUrl,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setReviewError(data.error?.message || "Chưa gửi được đánh giá.");
      } else {
        setReviewMsg("Cảm ơn bạn đã chia sẻ đánh giá trải nghiệm tại xưởng!");
        setReviewAuthor("");
        setReviewComment("");
        setReviewRating(5);
        setReviewPhotoDataUrl(null);
        await loadWorkshops();
      }
    } catch {
      setReviewError("Lỗi kết nối khi gửi đánh giá.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain">
        <DirectionalTransition>
          <section className="border-b border-ink-wood/15 bg-paper py-8 sm:py-10">
            <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <p className="text-sm font-semibold text-seal-red">
                  Bản đồ Làng nghề &amp; Trải nghiệm thực tế · Định Hóa, Thái Nguyên
                </p>
                <h1 className="font-display text-3xl font-bold text-ink-wood sm:text-4xl">
                  Bản Đồ Làng Nghề &amp; Xưởng Mành Cọ Đồng Thịnh
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-ink-earth sm:text-base">
                  Xem toàn cảnh các cụm làng nghề vùng cao trên bản đồ. Những{" "}
                  <strong className="text-seal-red">Xưởng đã kết nối với hệ thống</strong>{" "}
                  sẽ hỗ trợ tìm kiếm, đặt lịch ghé làm Workshop, xem đánh giá và đặt làm mành theo bảng giá riêng;
                  các điểm chưa kết nối chỉ hiển thị thông tin di sản tham khảo.
                </p>
              </div>
              <div className="lg:col-span-5">
                <img
                  src="/images/heritage/thai-nguyen-tea-palm-banner.jpg"
                  alt="Không gian nhà sàn và hiên trà Định Hóa đón khách làm workshop mành cọ"
                  width={1280}
                  height={720}
                  loading="eager"
                  decoding="async"
                  className="aspect-[16/9] w-full rounded-xl object-cover shadow-sm"
                />
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-12">
              {/* LEFT: Always-Visible Map + Connected Workshops (Searchable) + Reference Villages */}
              <div className="space-y-6 lg:col-span-7">
                <WorkshopLocationMap
                  spots={mapMarkers}
                  selectedId={selectedSpotId}
                  onSelectSpot={(id) => {
                    setSelectedSpotId(id);
                    setBookedRecord(null);
                    setReviewMsg(null);
                  }}
                />

                {/* Search ONLY searches Connected Workshops */}
                <div className="rounded-2xl border border-ink-wood/15 bg-paper p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-ink-wood">
                      Xưởng Nghệ Nhân Đã Kết Nối ({connectedWorkshops.length})
                    </h2>
                    <span className="rounded-full bg-seal-red/10 px-2.5 py-0.5 text-[11px] font-bold text-seal-red">
                      Hỗ trợ đặt lịch &amp; đặt mành
                    </span>
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-earth" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm xưởng đã kết nối (VD: tên cô chú, thôn, chuyên môn)..."
                      className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 py-2 pl-9 pr-8 text-xs text-ink-wood focus:border-seal-red focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 top-2 text-ink-earth hover:text-seal-red"
                        aria-label="Xóa tìm kiếm"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-earth">
                    Tìm kiếm chỉ áp dụng cho các xưởng đã ký kết &amp; kích hoạt trên hệ thống; điểm chưa kết nối không hiển thị trong danh sách tìm kiếm đặt lịch.
                  </p>

                  {loading ? (
                    <div className="h-28 animate-pulse rounded-xl bg-linen/60" />
                  ) : connectedWorkshops.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-ink-wood/20 bg-linen/40 p-4 text-xs text-ink-earth">
                      Hiện chưa có xưởng nào kích hoạt kết nối đặt lịch trực tuyến. Quản trị viên có thể thêm hồ sơ xưởng tại{" "}
                      <Link href="/quan-ly-noi-bo/xuong" className="font-bold text-seal-red underline">
                        Quản lý xưởng
                      </Link>
                      .
                    </div>
                  ) : filteredConnected.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-ink-wood/20 bg-linen/40 p-4 text-xs text-ink-earth">
                      Không tìm thấy xưởng đã kết nối khớp từ khóa &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredConnected.map((w) => {
                        const active = w.id === selectedSpotId;
                        return (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => {
                              setSelectedSpotId(w.id);
                              setBookedRecord(null);
                              setReviewMsg(null);
                            }}
                            className={`flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-all ${
                              active
                                ? "border-seal-red bg-linen/40 shadow-sm ring-1 ring-seal-red/30"
                                : "border-ink-wood/15 bg-paper hover:border-ink-wood/40"
                            }`}
                          >
                            {w.avatarUrl ? (
                              <img
                                src={w.avatarUrl}
                                alt={w.artisanName}
                                loading="lazy"
                                decoding="async"
                                className="h-14 w-14 shrink-0 rounded-xl border border-ink-wood/15 object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-linen font-display text-lg font-bold text-ink-wood">
                                {w.artisanName.slice(0, 1)}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-display text-base font-bold text-ink-wood">
                                  {w.name}
                                </h3>
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                  {w.ratingAvg > 0 ? w.ratingAvg.toFixed(1) : "Mới"} ({w.ratingCount})
                                </span>
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-earth">
                                <span className="inline-flex items-center gap-1 font-semibold text-palm-deep">
                                  <Award className="h-3.5 w-3.5" /> {w.artisanName} ({w.craftYears} năm)
                                </span>
                                <span className="font-bold text-seal-red">
                                  ~{formatVnd(w.basePricePerSqm ?? 780000)}/m²
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-1 text-[11px] text-ink-earth">
                                {w.commune} · {w.bio}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Unconnected Heritage Craft Villages (Only shown when search is empty!) */}
                {!searchQuery.trim() && (
                  <div className="rounded-2xl border border-ink-wood/15 bg-paper/80 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-ink-wood">
                        Làng Nghề Truyền Thống Đồng Thịnh (Tham khảo địa bàn)
                      </h2>
                      <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-ink-earth">
                        Chưa kết nối nhận đặt qua web
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {REFERENCE_CRAFT_VILLAGES.map((v) => {
                        const active = v.id === selectedSpotId;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setSelectedSpotId(v.id)}
                            className={`overflow-hidden rounded-xl border text-left transition-all ${
                              active
                                ? "border-ink-wood bg-linen/60 shadow-sm ring-1 ring-ink-wood/30"
                                : "border-ink-wood/15 bg-paper hover:border-ink-wood/35"
                            }`}
                          >
                            <img
                              src={v.imageUrl}
                              alt={v.name}
                              loading="lazy"
                              decoding="async"
                              className="aspect-[16/10] w-full object-cover"
                            />
                            <div className="p-2.5">
                              <div className="text-xs font-bold text-ink-wood line-clamp-1">
                                {v.name}
                              </div>
                              <div className="mt-0.5 text-[10px] text-ink-earth line-clamp-2">
                                {v.craftHighlight}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Connected Workshop Booking/Review Panel OR Non-bookable Village Reference Card */}
              <div className="lg:col-span-5">
                {activeConnectedWorkshop ? (
                  <div className="sticky top-24 overflow-hidden rounded-2xl border border-ink-wood/20 bg-paper shadow-heritage">
                    <div className="border-b border-ink-wood/12 bg-linen/45 p-5">
                      <div className="flex items-start gap-3">
                        {activeConnectedWorkshop.avatarUrl ? (
                          <img
                            src={activeConnectedWorkshop.avatarUrl}
                            alt={activeConnectedWorkshop.artisanName}
                            loading="lazy"
                            decoding="async"
                            className="h-14 w-14 shrink-0 rounded-full border-2 border-paper object-cover shadow-sm"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink-wood text-lg font-bold text-paper">
                            {activeConnectedWorkshop.artisanName.slice(0, 1)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="inline-block rounded bg-seal-red/10 px-2 py-0.5 text-[10px] font-bold text-seal-red">
                            Xưởng đã kết nối · Nhận đặt trực tuyến
                          </span>
                          <h2 className="mt-1 font-display text-xl font-bold text-ink-wood">
                            {activeConnectedWorkshop.name}
                          </h2>
                          <div className="text-xs font-semibold text-palm-deep">
                            Nghệ nhân: {activeConnectedWorkshop.artisanName} · {activeConnectedWorkshop.craftYears} năm nghề
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-earth">
                            <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                              {activeConnectedWorkshop.ratingAvg > 0
                                ? `${activeConnectedWorkshop.ratingAvg.toFixed(1)} sao`
                                : "Chưa có đánh giá"}
                              <span>({activeConnectedWorkshop.ratingCount})</span>
                            </span>
                            <span>·</span>
                            <span className="font-bold text-seal-red">
                              ~{formatVnd(activeConnectedWorkshop.basePricePerSqm ?? 780000)}/m²
                            </span>
                          </div>
                        </div>
                      </div>

                      {activeConnectedWorkshop.galleryUrls && activeConnectedWorkshop.galleryUrls.length > 0 && (
                        <div className="mt-4">
                          <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink-earth">
                            <ImageIcon className="h-3.5 w-3.5 text-seal-red" /> Hình ảnh làm nghề tại xưởng
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {activeConnectedWorkshop.galleryUrls.map((photo, idx) => (
                              <img
                                key={idx}
                                src={photo}
                                alt={`${activeConnectedWorkshop.name} hoạt động ${idx + 1}`}
                                loading="lazy"
                                decoding="async"
                                className="aspect-[4/3] w-full rounded-xl border border-ink-wood/15 object-cover"
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <p className="mt-3 text-xs leading-relaxed text-ink-wood/85">
                        {activeConnectedWorkshop.bio}
                      </p>

                      <div className="mt-3">
                        <Link
                          href={`/cart?workshopId=${activeConnectedWorkshop.id}`}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-ink-wood/20 bg-paper py-2 text-xs font-bold text-ink-wood hover:border-seal-red hover:text-seal-red"
                        >
                          Đặt gia công mành theo giá xưởng này <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRightTab("BOOKING")}
                          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                            rightTab === "BOOKING"
                              ? "bg-seal-red text-paper shadow-sm"
                              : "border border-ink-wood/15 bg-paper text-ink-wood hover:bg-linen"
                          }`}
                        >
                          <CalendarCheck className="h-4 w-4" /> Đặt lịch ghé
                        </button>
                        <button
                          type="button"
                          onClick={() => setRightTab("REVIEWS")}
                          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                            rightTab === "REVIEWS"
                              ? "bg-ink-wood text-paper shadow-sm"
                              : "border border-ink-wood/15 bg-paper text-ink-wood hover:bg-linen"
                          }`}
                        >
                          <MessageSquarePlus className="h-4 w-4" /> Đánh giá ({activeConnectedWorkshop.ratingCount})
                        </button>
                      </div>
                    </div>

                    <div className="p-5">
                      {rightTab === "BOOKING" ? (
                        bookedRecord ? (
                          <div className="space-y-4">
                            <div className="flex items-start gap-2.5 rounded-xl border border-palm-deep/30 bg-palm-green/15 p-4 text-sm text-palm-deep">
                              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                              <div>
                                <div className="font-bold">
                                  Đã gửi lịch hẹn ghé xưởng thành công!
                                </div>
                                <p className="mt-1 text-xs leading-relaxed">
                                  Điểm ghé: <strong>{bookedRecord.locationName}</strong>
                                  <br />
                                  Ngày dự kiến: <strong>{bookedRecord.preferredDate}</strong> ({timeSlot}).
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setBookedRecord(null);
                                setExtraNote("");
                              }}
                              className="w-full rounded-full border border-ink-wood/25 bg-linen py-2.5 text-xs font-bold text-ink-wood hover:bg-palm-gold/30"
                            >
                              Đặt thêm một lịch khác
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleBookingSubmit} className="space-y-3.5 text-sm">
                            {errorMsg && (
                              <div className="rounded-xl bg-seal-red/10 p-3 text-xs font-semibold text-seal-red">
                                {errorMsg}
                              </div>
                            )}

                            <div>
                              <label className="mb-1 block text-xs font-bold text-ink-wood">
                                Hình thức trải nghiệm
                              </label>
                              <select
                                value={selectedPackage}
                                onChange={(e) => setSelectedPackage(e.target.value)}
                                className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs font-medium text-ink-wood"
                              >
                                {WORKSHOP_PACKAGES.map((pkg) => (
                                  <option key={pkg.code} value={pkg.code}>
                                    {pkg.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="mb-1 block text-xs font-bold text-ink-wood">
                                  Ngày dự kiến
                                </label>
                                <input
                                  type="date"
                                  required
                                  value={preferredDate}
                                  onChange={(e) => setPreferredDate(e.target.value)}
                                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-bold text-ink-wood">
                                  Khung giờ đón
                                </label>
                                <select
                                  value={timeSlot}
                                  onChange={(e) =>
                                    setTimeSlot(
                                      e.target.value as
                                        | "Sáng (08:30 – 11:30)"
                                        | "Chiều (13:30 – 16:30)"
                                    )
                                  }
                                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
                                >
                                  <option value="Sáng (08:30 – 11:30)">Sáng (08:30 – 11:30)</option>
                                  <option value="Chiều (13:30 – 16:30)">Chiều (13:30 – 16:30)</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <div className="col-span-2">
                                <label className="mb-1 block text-xs font-bold text-ink-wood">
                                  Họ tên người đặt
                                </label>
                                <input
                                  required
                                  value={visitorName}
                                  onChange={(e) => setVisitorName(e.target.value)}
                                  placeholder="Nguyễn Văn An"
                                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-bold text-ink-wood">
                                  Số người
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={40}
                                  required
                                  value={groupSize}
                                  onChange={(e) => setGroupSize(Number(e.target.value))}
                                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-bold text-ink-wood">
                                Số điện thoại / Zalo
                              </label>
                              <input
                                required
                                value={visitorPhone}
                                onChange={(e) => setVisitorPhone(e.target.value)}
                                placeholder="09xxxxxxxx"
                                className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-bold text-ink-wood">
                                Ghi chú cho cô chú (tùy chọn)
                              </label>
                              <textarea
                                rows={2}
                                value={extraNote}
                                onChange={(e) => setExtraNote(e.target.value)}
                                placeholder="VD: Muốn thử chẻ nan, tự tay gắn 1 tấm mành Decor mang về..."
                                className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={submitting}
                              className="w-full rounded-full bg-seal-red py-3 text-sm font-bold text-paper transition-colors hover:bg-ink-wood disabled:opacity-60"
                            >
                              {submitting ? "Đang gửi đăng ký..." : "Xác Nhận Đặt Lịch Workshop"}
                            </button>
                          </form>
                        )
                      ) : (
                        <div className="space-y-4">
                          <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-xl border border-ink-wood/12 bg-linen/35 p-3.5 text-xs">
                            <div className="font-bold text-ink-wood">
                              Chia sẻ cảm nhận sau khi ghé xưởng
                            </div>
                            {reviewError && (
                              <div className="rounded-lg bg-seal-red/10 p-2 font-semibold text-seal-red">
                                {reviewError}
                              </div>
                            )}
                            {reviewMsg && (
                              <div className="rounded-lg bg-palm-green/15 p-2 font-semibold text-palm-deep">
                                {reviewMsg}
                              </div>
                            )}

                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-ink-earth">Chấm điểm:</span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    className="p-0.5"
                                    aria-label={`Đánh giá ${star} sao`}
                                  >
                                    <Star
                                      className={`h-5 w-5 ${
                                        star <= reviewRating
                                          ? "fill-amber-500 text-amber-500"
                                          : "text-ink-wood/25"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <input
                              required
                              value={reviewAuthor}
                              onChange={(e) => setReviewAuthor(e.target.value)}
                              placeholder="Tên của bạn (VD: Minh Anh - Hà Nội)"
                              className="w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
                            />
                            <textarea
                              required
                              rows={2}
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              placeholder="Kể lại cảm nhận khi trò chuyện cùng cô chú nghệ nhân và tự tay làm mành..."
                              className="w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
                            />

                            <div className="flex items-center justify-between gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5 font-semibold hover:bg-linen">
                                <Upload className="h-3.5 w-3.5 text-seal-red" />
                                Kèm ảnh kỷ niệm
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    setReviewPhotoDataUrl(await fileToDataUrl(file));
                                  }}
                                />
                              </label>
                              {reviewPhotoDataUrl && (
                                <span className="text-[11px] font-semibold text-palm-deep">
                                  Đã chọn 1 ảnh
                                </span>
                              )}
                            </div>

                            <button
                              type="submit"
                              disabled={reviewSubmitting}
                              className="w-full rounded-full bg-ink-wood py-2.5 text-xs font-bold text-paper hover:bg-seal-red disabled:opacity-60"
                            >
                              {reviewSubmitting ? "Đang đăng đánh giá..." : "Gửi Đánh Giá Trải Nghiệm"}
                            </button>
                          </form>

                          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                            {!activeConnectedWorkshop.reviews || activeConnectedWorkshop.reviews.length === 0 ? (
                              <p className="py-4 text-center text-xs text-ink-earth">
                                Chưa có đánh giá nào cho điểm xưởng này.
                              </p>
                            ) : (
                              activeConnectedWorkshop.reviews.map((rev) => (
                                <div
                                  key={rev.id}
                                  className="rounded-xl border border-ink-wood/12 bg-linen/30 p-3 text-xs"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-ink-wood">
                                      {rev.customerName}
                                    </span>
                                    <span className="flex items-center gap-0.5 font-bold text-amber-700">
                                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                                      {rev.rating}.0
                                    </span>
                                  </div>
                                  <p className="mt-1 leading-relaxed text-ink-wood/85">
                                    {rev.comment}
                                  </p>
                                  {rev.photoUrl && (
                                    <img
                                      src={rev.photoUrl}
                                      alt={`Ảnh đánh giá bởi ${rev.customerName}`}
                                      loading="lazy"
                                      decoding="async"
                                      className="mt-2 aspect-[4/3] w-32 rounded-lg border border-ink-wood/15 object-cover"
                                    />
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : activeReferenceVillage ? (
                  <div className="sticky top-24 overflow-hidden rounded-2xl border border-ink-wood/20 bg-paper shadow-sm">
                    <img
                      src={activeReferenceVillage.imageUrl}
                      alt={activeReferenceVillage.name}
                      loading="eager"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.src.includes("/images/heritage/lang-bang-dinh-hoa-aerial.jpg")) {
                          target.src = "/images/heritage/lang-bang-dinh-hoa-aerial.jpg";
                        }
                      }}
                    />
                    <div className="space-y-3 p-5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-linen px-3 py-1 text-[11px] font-semibold text-ink-earth">
                        <MapPin className="h-3.5 w-3.5 text-palm-deep" />
                        Làng nghề tham khảo · Chưa kết nối nhận đặt qua web
                      </span>
                      <h2 className="font-display text-xl font-bold text-ink-wood">
                        {activeReferenceVillage.name}
                      </h2>
                      <div className="text-xs font-semibold text-palm-deep">
                        {activeReferenceVillage.commune}
                      </div>
                      <p className="text-xs leading-relaxed text-ink-wood/85">
                        {activeReferenceVillage.description}
                      </p>

                      <div className="rounded-xl border border-amber-700/20 bg-amber-50/70 p-3.5 text-xs text-ink-wood">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900">
                          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
                          Chưa hỗ trợ tìm kiếm đặt lịch tại cụm này
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink-earth">
                          Để đặt lịch Workshop hoặc đặt làm mành trực tuyến, vui lòng chọn các{" "}
                          <strong>Xưởng đã kết nối</strong> (chấm Đỏ son trên bản đồ).
                        </p>
                      </div>

                      <Link
                        href="/studio"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-seal-red py-2.5 text-xs font-bold text-paper hover:bg-ink-wood"
                      >
                        Mở Studio Thiết Kế Mành Cọ <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        </DirectionalTransition>
      </main>
      <SiteFooter />
    </div>
  );
}
