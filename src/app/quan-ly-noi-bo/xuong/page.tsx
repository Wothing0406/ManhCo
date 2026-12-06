"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import {
  formatVnd,
  SLAT_COLORS,
  DEFAULT_WORKSHOP_COLOR_CODES,
  DEFAULT_WORKSHOP_SIZE_CODES,
  WORKSHOP_AVAILABILITY_LABELS,
  type WorkshopAvailabilityStatus,
} from "@/lib/domain";
import {
  Plus,
  Award,
  CheckCircle2,
  MapPin,
  Upload,
  Trash2,
  Star,
  Edit3,
  X,
  Mail,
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

export default function PrivateAdminWorkshopsPage() {
  const [workshops, setWorkshops] = useState<WorkshopCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [artisanName, setArtisanName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [commune, setCommune] = useState("Làng Bầng, Xã Đồng Thịnh");
  const [district, setDistrict] = useState("Huyện Định Hóa");
  const [province, setProvince] = useState("Thái Nguyên");
  const [lat, setLat] = useState(21.9082);
  const [lng, setLng] = useState(105.6432);
  const [craftYears, setCraftYears] = useState(20);
  const [bio, setBio] = useState("");
  const [tagsText, setTagsText] = useState("Thư pháp nan mộc, Đan rèm truyền thống");
  const [maxWidthCm, setMaxWidthCm] = useState(200);
  const [maxHeightCm, setMaxHeightCm] = useState(250);
  const [basePricePerSqm, setBasePricePerSqm] = useState(780000);
  const [stencilSurcharge, setStencilSurcharge] = useState(65000);
  const [supportsStencil, setSupportsStencil] = useState(false);
  const [availableColors, setAvailableColors] = useState<string[]>([
    ...DEFAULT_WORKSHOP_COLOR_CODES,
  ]);
  const [availableSizeCodes, setAvailableSizeCodes] = useState<string[]>([
    ...DEFAULT_WORKSHOP_SIZE_CODES,
  ]);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<WorkshopAvailabilityStatus>("ACTIVE");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);

  async function fetchWorkshops() {
    setLoading(true);
    const r = await fetch("/api/admin/workshops");
    const j = await r.json();
    if (j.success) setWorkshops(j.data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchWorkshops();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setArtisanName("");
    setPhone("");
    setEmail("");
    setCommune("Làng Bầng, Xã Đồng Thịnh");
    setLat(21.9082);
    setLng(105.6432);
    setCraftYears(20);
    setBio("");
    setTagsText("Thư pháp nan mộc, Đan rèm truyền thống");
    setMaxWidthCm(200);
    setMaxHeightCm(250);
    setBasePricePerSqm(780000);
    setStencilSurcharge(65000);
    setSupportsStencil(false);
    setAvailableColors([...DEFAULT_WORKSHOP_COLOR_CODES]);
    setAvailableSizeCodes([...DEFAULT_WORKSHOP_SIZE_CODES]);
    setAvailabilityStatus("ACTIVE");
    setAvatarUrl(null);
    setGalleryUrls([]);
  }

  function startEdit(w: WorkshopCardItem) {
    setEditingId(w.id);
    setName(w.name);
    setArtisanName(w.artisanName);
    setPhone("");
    setEmail(w.email || "");
    setCommune(w.commune);
    setLat(w.lat);
    setLng(w.lng);
    setCraftYears(w.craftYears);
    setBio(w.bio);
    setTagsText(w.specialtyTags.join(", "));
    setMaxWidthCm(w.maxWidthCm);
    setMaxHeightCm(w.maxHeightCm);
    setBasePricePerSqm(w.basePricePerSqm ?? 780000);
    setStencilSurcharge(w.stencilSurcharge ?? 65000);
    setSupportsStencil(w.supportsStencil);
    setAvailableColors(
      w.availableColors && w.availableColors.length > 0
        ? w.availableColors
        : [...DEFAULT_WORKSHOP_COLOR_CODES]
    );
    setAvailableSizeCodes(
      w.availableSizeCodes && w.availableSizeCodes.length > 0
        ? w.availableSizeCodes
        : [...DEFAULT_WORKSHOP_SIZE_CODES]
    );
    setAvailabilityStatus(w.availabilityStatus || "ACTIVE");
    setAvatarUrl(w.avatarUrl);
    setGalleryUrls(w.galleryUrls || []);
    setError(null);
    setMsg(null);
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch {
      setError("Không đọc được ảnh chân dung cô chú.");
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const urls = await Promise.all(files.slice(0, 6).map(fileToDataUrl));
      setGalleryUrls((prev) => [...prev, ...urls].slice(0, 6));
    } catch {
      setError("Không đọc được ảnh hoạt động xưởng.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMsg(null);
    setSaving(true);

    const payload: Record<string, unknown> = {
      name,
      artisanName,
      email: email.trim(),
      commune,
      district: district.trim() || "Huyện Định Hóa",
      province: province.trim() || "Thái Nguyên",
      lat,
      lng,
      craftYears,
      bio,
      avatarUrl,
      galleryUrls,
      specialtyTags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      maxWidthCm,
      maxHeightCm,
      basePricePerSqm,
      stencilSurcharge,
      supportsStencil,
      availableColors,
      availableSizeCodes,
      availabilityStatus,
      status: "ACTIVE",
    };
    if (phone.trim()) {
      payload.phone = phone.trim();
      payload.zaloPhone = phone.trim();
    } else if (!editingId) {
      setSaving(false);
      setError("Vui lòng nhập số điện thoại liên hệ của xưởng.");
      return;
    }

    const url = editingId
      ? `/api/admin/workshops/${editingId}`
      : "/api/admin/workshops";
    const method = editingId ? "PATCH" : "POST";

    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await r.json();
    setSaving(false);

    if (!j.success) {
      setError(j.error?.message || "Không thể lưu xưởng.");
    } else {
      setMsg(
        editingId
          ? "Đã cập nhật địa điểm, bảng giá & Gmail nhận đơn của xưởng!"
          : "Đã thêm địa điểm xưởng thật! Đã hiển thị trên bản đồ /workshop, /studio và trang Nghệ nhân."
      );
      resetForm();
      fetchWorkshops();
    }
  }

  async function handleDelete(id: string, workshopName: string) {
    if (!confirm(`Xóa địa điểm "${workshopName}" khỏi bản đồ hệ thống?`)) return;
    const r = await fetch(`/api/admin/workshops/${id}`, { method: "DELETE" });
    const j = await r.json();
    if (j.success) {
      setMsg("Đã xóa địa điểm khỏi hệ thống.");
      fetchWorkshops();
    } else {
      setError(j.error?.message || "Không thể xóa.");
    }
  }

  return (
    <AdminShell
      title="Hồ Sơ Xưởng, Đơn Giá Riêng & Địa Điểm Làng Nghề"
      subtitle="Quản trị viên nhập tọa độ bản đồ, Gmail nhận thông báo đơn hàng, bảng giá riêng từng xưởng và ảnh làm nghề thật."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-2xl border border-ink-wood/15 bg-paper p-5 text-xs lg:col-span-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-display text-lg font-bold text-ink-wood">
              {editingId ? (
                <>
                  <Edit3 className="h-4 w-4 text-seal-red" /> Sửa Địa Điểm Xưởng
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-seal-red" /> Thêm Địa Điểm &amp; Xưởng Thật
                </>
              )}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 rounded-full border border-ink-wood/20 px-2.5 py-1 text-[11px] font-semibold text-ink-wood"
              >
                <X className="h-3 w-3" /> Hủy sửa
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-seal-red/10 p-3 font-semibold text-seal-red">
              {error}
            </div>
          )}
          {msg && (
            <div className="flex items-center gap-1.5 rounded-xl bg-palm-green/15 p-3 font-semibold text-palm-deep">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {msg}
            </div>
          )}

          <div className="grid gap-2 sm:grid-cols-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên xưởng / địa điểm (VD: Xưởng Cô Mùi)"
              className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
            <input
              required
              value={artisanName}
              onChange={(e) => setArtisanName(e.target.value)}
              placeholder="Chủ xưởng / Nghệ nhân (VD: Cô Triệu Thị Mùi)"
              className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              required={!editingId}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={editingId ? "SĐT mới (bỏ trống nếu giữ nguyên)" : "SĐT / Zalo (09...)"}
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Gmail nhận báo đơn của xưởng"
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              placeholder="Địa chỉ thôn / xóm / xã"
              className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
            <input
              type="number"
              min={1}
              value={craftYears}
              onChange={(e) => setCraftYears(Number(e.target.value))}
              placeholder="Số năm kinh nghiệm"
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Huyện / Thành phố"
              className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
            <input
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Tỉnh / Thành phố"
              className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5"
            />
          </div>

          <textarea
            required
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Mô tả không gian xưởng, câu chuyện cô chú nghệ nhân và hoạt động trải nghiệm tại điểm này..."
            className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
          />

          {/* Per-workshop reference pricing rates */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-ink-wood/12 bg-linen/35 p-3">
            <label>
              <span className="font-semibold text-ink-wood">Đơn giá đan mành (VNĐ / m²)</span>
              <input
                type="number"
                min={200000}
                step={10000}
                value={basePricePerSqm}
                onChange={(e) => setBasePricePerSqm(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5 font-bold"
              />
            </label>
            <label>
              <span className="font-semibold text-ink-wood">Phụ phí vẽ tay / Stencil (VNĐ)</span>
              <input
                type="number"
                min={0}
                step={5000}
                value={stencilSurcharge}
                onChange={(e) => setStencilSurcharge(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5 font-bold"
              />
            </label>
          </div>

          {/* Photo Uploads: Artisan Portrait + Craft Photos */}
          <div className="grid gap-3 rounded-xl border border-ink-wood/12 bg-linen/40 p-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 font-semibold text-ink-wood">
                Ảnh chủ xưởng / cô chú
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-wood/20 bg-paper px-3 py-1.5 font-semibold hover:bg-linen">
                <Upload className="h-3.5 w-3.5 text-seal-red" />
                Chọn ảnh đại diện
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              {avatarUrl && (
                <div className="mt-2 flex items-center gap-2">
                  <img
                    src={avatarUrl}
                    alt="Ảnh nghệ nhân"
                    className="h-14 w-14 rounded-xl border border-ink-wood/15 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setAvatarUrl(null)}
                    className="text-seal-red hover:underline"
                  >
                    Xóa ảnh
                  </button>
                </div>
              )}
            </div>

            <div>
              <div className="mb-1.5 font-semibold text-ink-wood">
                Ảnh làm nghề tại xưởng (tối đa 6 ảnh)
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-wood/20 bg-paper px-3 py-1.5 font-semibold hover:bg-linen">
                <Upload className="h-3.5 w-3.5 text-seal-red" />
                Thêm ảnh làm việc
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
              </label>
              {galleryUrls.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {galleryUrls.map((url, idx) => (
                    <div key={idx} className="relative h-12 w-12 overflow-hidden rounded-lg border border-ink-wood/15">
                      <img src={url} alt={`Ảnh xưởng ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-0.5 top-0.5 rounded-full bg-ink-wood/80 p-0.5 text-paper"
                        aria-label="Xóa ảnh"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Map Pin Picker */}
          <div className="space-y-2 rounded-xl border border-ink-wood/15 bg-linen/30 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1 font-semibold text-ink-wood">
                <MapPin className="h-3.5 w-3.5 text-seal-red" /> Chạm lên bản đồ để ghim tọa độ xưởng
              </span>
              <span className="font-mono text-[11px] text-ink-earth">
                {lat.toFixed(5)}, {lng.toFixed(5)}
              </span>
            </div>
            <WorkshopLocationMap
              spots={workshops.map((w) => ({
                id: w.id,
                label: w.name,
                subtitle: `${w.artisanName} · ${w.commune}`,
                lat: w.lat,
                lng: w.lng,
                isArtisanWorkshop: true,
              }))}
              selectedId={editingId || ""}
              pickedCoords={{ lat, lng }}
              onPickLocation={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
              }}
              onAddressResolved={(addr) => {
                setLat(addr.lat);
                setLng(addr.lng);
                const nextCommune = [addr.addressDetail, addr.ward]
                  .filter(Boolean)
                  .join(", ");
                if (nextCommune) setCommune(nextCommune);
                if (addr.district) setDistrict(addr.district);
                if (addr.province) setProvince(addr.province);
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <label>
                Vĩ độ (Lat)
                <input
                  type="number"
                  step="0.00001"
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5"
                />
              </label>
              <label>
                Kinh độ (Lng)
                <input
                  type="number"
                  step="0.00001"
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5"
                />
              </label>
            </div>
          </div>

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

          <div className="space-y-3 rounded-xl border border-palm-green/35 bg-palm-green/10 p-3">
            <div className="font-bold text-ink-wood">
              Năng lực vật liệu &amp; Khổ khung thật của xưởng (Đồng bộ lên Studio)
            </div>

            <div>
              <div className="mb-1.5 font-semibold text-ink-wood">
                Màu nan xưởng đang có sẵn:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SLAT_COLORS.map((c) => {
                  const checked = availableColors.includes(c.code);
                  return (
                    <label
                      key={c.code}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                        checked
                          ? "border-seal-red bg-paper text-ink-wood"
                          : "border-ink-wood/15 bg-linen/40 text-ink-earth opacity-65"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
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
                      <span
                        className="h-3 w-3 rounded-xs border border-ink-wood/30"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-semibold text-ink-wood">
                Khổ mành xưởng nhận dệt:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { code: "A4_DESK", label: "21×30cm" },
                  { code: "WALL_40_60", label: "40×60cm" },
                  { code: "BLIND_80_120", label: "80×120cm" },
                  { code: "CUSTOM", label: "May đo tự do" },
                ].map((sz) => {
                  const checked = availableSizeCodes.includes(sz.code);
                  return (
                    <label
                      key={sz.code}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-wood/15 bg-paper px-2.5 py-1.5 text-[11px] font-semibold"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setAvailableSizeCodes((prev) =>
                            prev.includes(sz.code)
                              ? prev.length > 1
                                ? prev.filter((x) => x !== sz.code)
                                : prev
                              : [...prev, sz.code]
                          )
                        }
                        className="accent-seal-red"
                      />
                      {sz.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <label className="block font-semibold text-ink-wood">
              Trạng thái tiếp nhận đơn thực tế
              <select
                value={availabilityStatus}
                onChange={(e) =>
                  setAvailabilityStatus(e.target.value as WorkshopAvailabilityStatus)
                }
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
              >
                {Object.entries(WORKSHOP_AVAILABILITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={supportsStencil}
              onChange={(e) => setSupportsStencil(e.target.checked)}
              className="accent-seal-red"
            />
            Xưởng hỗ trợ xử lý thêm mực/vẽ thủ công (mặc định chỉ dệt phôi trơn)
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-seal-red py-3 font-bold text-paper hover:bg-ink-wood disabled:opacity-60"
          >
            {saving
              ? "Đang lưu & tải ảnh lên..."
              : editingId
              ? "Cập Nhật Địa Điểm & Bảng Giá Xưởng"
              : "Lưu Địa Điểm Xưởng Lên Bản Đồ"}
          </button>
        </form>

        <div className="space-y-3 lg:col-span-6">
          {loading ? (
            <div className="h-40 animate-pulse rounded-2xl bg-paper" />
          ) : workshops.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink-wood/25 bg-paper p-8 text-center text-sm text-ink-earth">
              Chưa có địa điểm xưởng nào được cấu hình. Hãy điền thông tin thật ở biểu mẫu bên trái và ghim vị trí lên bản đồ.
            </div>
          ) : (
            workshops.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-ink-wood/15 bg-paper p-5 text-sm shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {w.avatarUrl ? (
                      <img
                        src={w.avatarUrl}
                        alt={w.artisanName}
                        className="h-14 w-14 shrink-0 rounded-xl border border-ink-wood/15 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-linen font-display text-lg font-bold text-ink-wood">
                        {w.artisanName.slice(0, 1)}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-ink-wood">
                        <Award className="h-4 w-4 text-bronze" /> {w.artisanName} — {w.name}
                      </div>
                      <div className="text-xs text-ink-earth">
                        {w.commune} · {w.craftYears} năm nghề · Tối đa {w.maxWidthCm}×
                        {w.maxHeightCm}cm ·{" "}
                        <span className="font-semibold text-ink-wood">
                          {w.availableColors?.length ?? 5} màu nan
                        </span>
                        {w.availabilityStatus && w.availabilityStatus !== "ACTIVE" && (
                          <span className="ml-1.5 rounded bg-seal-red/15 px-1.5 py-0.5 text-[10px] font-bold text-seal-red">
                            {WORKSHOP_AVAILABILITY_LABELS[w.availabilityStatus]}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-earth">
                        <span className="font-bold text-seal-red">
                          {formatVnd(w.basePricePerSqm ?? 780000)}/m²
                          {w.stencilSurcharge ? ` (+${formatVnd(w.stencilSurcharge)} vẽ)` : ""}
                        </span>
                        {w.email && (
                          <span className="inline-flex items-center gap-1 text-palm-deep">
                            <Mail className="h-3 w-3" /> {w.email}
                          </span>
                        )}
                        <span className="flex items-center gap-1 font-semibold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          {w.ratingAvg > 0 ? w.ratingAvg.toFixed(1) : "Chưa có"} ({w.ratingCount})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(w)}
                      className="rounded-lg border border-ink-wood/15 px-2.5 py-1.5 text-xs font-semibold hover:bg-linen"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(w.id, w.name)}
                      className="rounded-lg border border-seal-red/20 px-2.5 py-1.5 text-xs font-semibold text-seal-red hover:bg-seal-red/10"
                      aria-label="Xóa"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-ink-wood/80">
                  {w.bio}
                </p>

                {w.galleryUrls && w.galleryUrls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {w.galleryUrls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`${w.name} ${idx + 1}`}
                        className="h-16 w-20 rounded-lg border border-ink-wood/12 object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
