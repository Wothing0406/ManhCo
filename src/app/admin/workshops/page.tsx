"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import {
  SLAT_COLORS,
  DEFAULT_WORKSHOP_COLOR_CODES,
  DEFAULT_WORKSHOP_SIZE_CODES,
  WORKSHOP_AVAILABILITY_LABELS,
  type WorkshopAvailabilityStatus,
} from "@/lib/domain";
import { Plus, ArrowLeft, Award, CheckCircle2 } from "lucide-react";

export default function AdminWorkshopsPage() {
  const [workshops, setWorkshops] = useState<WorkshopCardItem[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Create form
  const [name, setName] = useState("");
  const [artisanName, setArtisanName] = useState("");
  const [phone, setPhone] = useState("");
  const [commune, setCommune] = useState("Làng Bầng, Xã Đồng Thịnh");
  const [craftYears, setCraftYears] = useState(20);
  const [bio, setBio] = useState("");
  const [tagsText, setTagsText] = useState("Thư pháp nan mộc, Rèm may đo");
  const [maxWidthCm, setMaxWidthCm] = useState(200);
  const [maxHeightCm, setMaxHeightCm] = useState(250);
  const [supportsStencil, setSupportsStencil] = useState(false);
  const [availableColors, setAvailableColors] = useState<string[]>([
    ...DEFAULT_WORKSHOP_COLOR_CODES,
  ]);
  const [availableSizeCodes, setAvailableSizeCodes] = useState<string[]>([
    ...DEFAULT_WORKSHOP_SIZE_CODES,
  ]);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<WorkshopAvailabilityStatus>("ACTIVE");

  async function fetchWorkshops() {
    setLoading(true);
    const r = await fetch("/api/admin/workshops");
    if (r.status === 401) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }
    const j = await r.json();
    if (j.success) setWorkshops(j.data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchWorkshops();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMsg(null);
    const r = await fetch("/api/admin/workshops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        artisanName,
        phone,
        zaloPhone: phone,
        commune,
        district: "Huyện Định Hóa",
        province: "Thái Nguyên",
        craftYears,
        bio,
        specialtyTags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        maxWidthCm,
        maxHeightCm,
        supportsStencil,
        availableColors,
        availableSizeCodes,
        availabilityStatus,
        status: "ACTIVE",
      }),
    });
    const j = await r.json();
    if (!j.success) {
      setError(j.error?.message || "Không thể lưu xưởng.");
    } else {
      setMsg("Đã thêm hồ sơ Nghệ danh Xưởng thật! Đã hiển thị tại Coi Nghệ Danh.");
      setName("");
      setArtisanName("");
      setPhone("");
      setBio("");
      fetchWorkshops();
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-xs font-bold text-ink-earth hover:text-ink-wood"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Về Dashboard Admin
          </Link>

          <h1 className="mt-2 font-display text-3xl font-bold text-ink-wood">
            Quản Lý Hồ Sơ Xưởng & Nghệ Danh Đồng Thịnh
          </h1>

          {unauthorized ? (
            <div className="mt-6 rounded-2xl bg-paper p-6 text-sm">
              Vui lòng{" "}
              <Link href="/admin" className="font-bold text-seal-red underline">
                đăng nhập Admin
              </Link>{" "}
              để thêm và duyệt hồ sơ xưởng nghệ nhân.
            </div>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleCreate}
                className="space-y-3 rounded-3xl border border-ink-wood/15 bg-paper p-6 text-xs lg:col-span-5"
              >
                <h2 className="flex items-center gap-1.5 font-display text-lg font-bold text-ink-wood">
                  <Plus className="h-4 w-4 text-seal-red" />
                  Thêm Xưởng Nghệ Nhân Thật
                </h2>

                {error && (
                  <div className="rounded-xl bg-seal-red/10 p-3 font-semibold text-seal-red">
                    {error}
                  </div>
                )}
                {msg && (
                  <div className="flex items-center gap-1.5 rounded-xl bg-palm-green/15 p-3 font-semibold text-palm-deep">
                    <CheckCircle2 className="h-4 w-4" />
                    {msg}
                  </div>
                )}

                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tên xưởng (VD: Xưởng Mành Cọ Ông Quản)"
                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
                />
                <input
                  required
                  value={artisanName}
                  onChange={(e) => setArtisanName(e.target.value)}
                  placeholder="Họ tên / Nghệ danh nghệ nhân chính"
                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="SĐT / Zalo (09...)"
                    className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
                  />
                  <input
                    type="number"
                    min={1}
                    value={craftYears}
                    onChange={(e) => setCraftYears(Number(e.target.value))}
                    placeholder="Tuổi nghề"
                    className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
                  />
                </div>
                <input
                  required
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  placeholder="Thôn / Xã"
                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
                />
                <textarea
                  required
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Giới thiệu tay nghề thật, nguồn cọ & kinh nghiệm của cô chú..."
                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                />
                <input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Thẻ sở trường (ngăn cách dấu phẩy)"
                  className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
                />
                <div className="grid grid-cols-2 gap-2">
                  <label>
                    Khổ rộng tối đa (cm)
                    <input
                      type="number"
                      value={maxWidthCm}
                      onChange={(e) => setMaxWidthCm(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                    />
                  </label>
                  <label>
                    Khổ cao tối đa (cm)
                    <input
                      type="number"
                      value={maxHeightCm}
                      onChange={(e) => setMaxHeightCm(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                    />
                  </label>
                </div>
                <div className="space-y-2 rounded-xl border border-palm-green/35 bg-palm-green/10 p-3 text-xs">
                  <div className="font-bold text-ink-wood">
                    Màu nan có sẵn &amp; Trạng thái xưởng:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SLAT_COLORS.map((c) => (
                      <label key={c.code} className="inline-flex items-center gap-1 rounded bg-paper px-2 py-1">
                        <input
                          type="checkbox"
                          checked={availableColors.includes(c.code)}
                          onChange={() =>
                            setAvailableColors((prev) =>
                              prev.includes(c.code)
                                ? prev.length > 1
                                  ? prev.filter((x) => x !== c.code)
                                  : prev
                                : [...prev, c.code]
                            )
                          }
                          className="accent-seal-red"
                        />
                        {c.name}
                      </label>
                    ))}
                  </div>
                  <select
                    value={availabilityStatus}
                    onChange={(e) =>
                      setAvailabilityStatus(e.target.value as WorkshopAvailabilityStatus)
                    }
                    className="w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5"
                  >
                    {Object.entries(WORKSHOP_AVAILABILITY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={supportsStencil}
                    onChange={(e) => setSupportsStencil(e.target.checked)}
                    className="accent-seal-red"
                  />
                  Hỗ trợ xử lý thêm mực/vẽ (mặc định chỉ dệt phôi trơn)
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-seal-red py-3 font-bold text-paper hover:bg-ink-wood"
                >
                  Lưu Hồ Sơ Xưởng Lên Hệ Thống
                </button>
              </form>

              <div className="space-y-4 lg:col-span-7">
                {loading ? (
                  <div className="h-40 animate-pulse rounded-2xl bg-linen" />
                ) : workshops.length === 0 ? (
                  <div className="rounded-3xl border border-ink-wood/15 bg-paper p-6 text-sm text-ink-earth">
                    Chưa có xưởng nào trong CSDL. Hãy điền biểu mẫu bên trái để
                    nhập hồ sơ nghệ nhân Đồng Thịnh thật.
                  </div>
                ) : (
                  workshops.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-ink-wood/15 bg-paper p-5 text-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 font-bold text-ink-wood">
                            <Award className="h-4 w-4 text-bronze" />
                            {w.artisanName} — {w.name}
                          </div>
                          <div className="text-xs text-ink-earth">
                            {w.commune} · {w.craftYears} năm tuổi nghề · Tối đa{" "}
                            {w.maxWidthCm}×{w.maxHeightCm}cm
                          </div>
                        </div>
                        <span className="rounded-full bg-palm-green/15 px-3 py-1 text-xs font-bold text-palm-deep">
                          {w.completedOrdersCount} đơn xong
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-ink-wood/80">{w.bio}</p>
                    </div>
                  ))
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
