"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

const DeliveryMapPicker = dynamic(
  () => import("@/components/map/DeliveryMapPicker").then((m) => m.DeliveryMapPicker),
  { ssr: false }
);
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { VN_PROVINCES, ORIGIN_HUB_DEFAULT } from "@/lib/vn-locations";
import {
  loadAllVnProvincesV2,
  matchBestAdminOption,
  type VnProvince2Level,
  type ResolvedVnAddress,
} from "@/lib/geo-address";
import { formatVnd, estimateWorkshopPrice } from "@/lib/domain";
import { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import {
  ShoppingBag,
  Trash2,
  MapPin,
  Truck,
  Store,
  CalendarHeart,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
} from "lucide-react";

interface CartItemDto {
  id: string;
  quantity: number;
  itemNote: string | null;
  design: {
    id: string;
    sizeCode: string;
    widthCm: number;
    heightCm: number;
    slatCount: number;
    stitchCols: number;
    hasStencil: boolean;
    proceduralPreviewUrl: string;
    cameraMockupUrl: string | null;
    estimatedCraftPrice: number;
    canvasStateJson?: {
      assemblyMode?: string;
    } | null;
  };
}

export default function CartCheckoutPage() {
  const [items, setItems] = useState<CartItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [workshops, setWorkshops] = useState<WorkshopCardItem[]>([]);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string>("");

  const [fulfillmentType, setFulfillmentType] = useState<
    "DELIVERY_SHIP" | "PICKUP_AT_WORKSHOP" | "WORKSHOP_EXPERIENCE_PICKUP"
  >("DELIVERY_SHIP");

  // Customer info
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerZalo, setCustomerZalo] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  // 2-level VN address (34 merged provinces + full wards) & Coordinates
  const [provincesList, setProvincesList] = useState<VnProvince2Level[]>(() =>
    VN_PROVINCES.map((p) => ({
      name: p.name,
      lat: p.lat,
      lng: p.lng,
      wards: p.districts.flatMap((d) => d.wards),
    }))
  );
  const [province, setProvince] = useState(VN_PROVINCES[0].name);
  const [district, setDistrict] = useState("Chính quyền 2 cấp");
  const [ward, setWard] = useState(VN_PROVINCES[0].districts[0].wards[0]);
  const [wardFilter, setWardFilter] = useState("");
  const [addressDetail, setAddressDetail] = useState("");
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [lat, setLat] = useState(VN_PROVINCES[0].lat);
  const [lng, setLng] = useState(VN_PROVINCES[0].lng);
  const [distanceInfo, setDistanceInfo] = useState<{
    distanceKm: number;
    distanceSource: string;
    shippingTier: string;
    shippingNote: string;
  } | null>(null);

  // Workshop experience visit
  const [visitDate, setVisitDate] = useState("");
  const [groupSize, setGroupSize] = useState(2);

  // Anti-spam & submit
  const formOpenedAtRef = useRef<number>(Date.now());
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "00000000-0000-4000-8000-000000000001"
  );
  const [companyFax, setCompanyFax] = useState("");
  const [challengeQuestion, setChallengeQuestion] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [humanAnswer, setHumanAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<{
    orderCode: string;
    estimatedCraftPrice: number;
    customerPhone: string;
  } | null>(null);

  async function refreshCart() {
    setLoading(true);
    try {
      const r = await fetch("/api/cart");
      const j = await r.json();
      if (j.success) {
        setItems(j.data.items || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function refreshHumanChallenge() {
    try {
      const r = await fetch("/api/security/challenge");
      const j = await r.json();
      if (j.success && j.data) {
        setChallengeQuestion(j.data.question);
        setChallengeToken(j.data.token);
        setHumanAnswer("");
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshCart();
    refreshHumanChallenge();
    loadAllVnProvincesV2().then((full) => {
      if (full.length > 0) setProvincesList(full);
    });
    const params = new URLSearchParams(window.location.search);
    const wId = params.get("workshopId");
    if (wId) setSelectedWorkshopId(wId);
  }, []);

  const maxW = useMemo(
    () => (items.length ? Math.max(...items.map((i) => i.design.widthCm)) : 40),
    [items]
  );
  const maxH = useMemo(
    () => (items.length ? Math.max(...items.map((i) => i.design.heightCm)) : 60),
    [items]
  );
  const needsStencil = useMemo(
    () => items.some((i) => i.design.hasStencil),
    [items]
  );

  useEffect(() => {
    const q = new URLSearchParams({
      minWidth: String(maxW),
      minHeight: String(maxH),
      needsStencil: String(needsStencil),
    });
    fetch(`/api/workshops?${q.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setWorkshops(j.data.items || []);
      })
      .catch(() => {});
  }, [maxW, maxH, needsStencil]);

  const currentProvince =
    provincesList.find((p) => p.name === province) || provincesList[0];

  const provinceOptions = useMemo(() => {
    const names = provincesList.map((p) => p.name);
    return province && !names.includes(province) ? [province, ...names] : names;
  }, [provincesList, province]);

  const wardOptions = useMemo(() => {
    const base = currentProvince.wards;
    const all = ward && !base.includes(ward) ? [ward, ...base] : base;
    const q = wardFilter.trim().toLowerCase();
    if (!q) return all;
    const filtered = all.filter((w) => w.toLowerCase().includes(q));
    return ward && !filtered.includes(ward) ? [ward, ...filtered] : filtered;
  }, [currentProvince, ward, wardFilter]);

  function handleProvinceChange(nextProv: string) {
    setProvince(nextProv);
    setWardFilter("");
    const found = provincesList.find((p) => p.name === nextProv) || provincesList[0];
    setDistrict("Chính quyền 2 cấp");
    setWard(found.wards[0] || "Trung tâm");
    setLat(found.lat);
    setLng(found.lng);
  }

  function handleMapAddressResolved(addr: ResolvedVnAddress) {
    setLat(addr.lat);
    setLng(addr.lng);
    setWardFilter("");

    const matchedProvName =
      matchBestAdminOption(addr.province, provincesList.map((p) => p.name)) ||
      addr.province;
    if (matchedProvName) {
      setProvince(matchedProvName);
      const provObj = provincesList.find((p) => p.name === matchedProvName);
      const wList = provObj ? provObj.wards : [];
      const matchedWard =
        matchBestAdminOption(addr.ward, wList) ||
        matchBestAdminOption(addr.district, wList) ||
        addr.ward ||
        addr.district;
      if (matchedWard) setWard(matchedWard);
    }

    if (addr.district) {
      setDistrict(addr.district);
    }
    if (addr.addressDetail) {
      setAddressDetail(addr.addressDetail);
    }
  }

  async function handleEstimateDistance() {
    setErrorMsg(null);
    const r = await fetch("/api/shipping/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ widthCm: maxW, heightCm: maxH, lat, lng }),
    });
    const j = await r.json();
    if (j.success) {
      setDistanceInfo(j.data);
    } else {
      setErrorMsg(j.error?.message || "Không thể tính khoảng cách.");
    }
  }

  async function updateQty(cartItemId: string, nextQty: number) {
    if (nextQty < 1) return;
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartItemId, quantity: nextQty }),
    });
    refreshCart();
  }

  async function removeItem(id: string) {
    await fetch(`/api/cart?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    refreshCart();
  }

  function calcCartForWorkshop(w?: WorkshopCardItem): number {
    if (!w) {
      return items.reduce((s, it) => s + it.design.estimatedCraftPrice * it.quantity, 0);
    }
    return items.reduce((s, it) => {
      const unit = estimateWorkshopPrice({
        basePricePerSqm: w.basePricePerSqm,
        stencilSurcharge: w.stencilSurcharge,
        sizeCode: it.design.sizeCode,
        widthCm: it.design.widthCm,
        heightCm: it.design.heightCm,
        hasStencil: it.design.hasStencil,
        hasTextDecor: true,
        usesIndigoSlat: false,
        attachments: ["hemp_rope_hanger", "wooden_qr_tag"],
        assemblyMode: it.design.canvasStateJson?.assemblyMode,
      });
      return s + unit * it.quantity;
    }, 0);
  }

  const activeSelectedWorkshop = useMemo(
    () => workshops.find((w) => w.id === selectedWorkshopId),
    [workshops, selectedWorkshopId]
  );

  const totalEstimated = calcCartForWorkshop(activeSelectedWorkshop);

  function handleOpenConfirmStep(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (fulfillmentType === "DELIVERY_SHIP" && addressDetail.trim().length < 6) {
      setErrorMsg("Vui lòng nhập đầy đủ số nhà, tên đường hoặc thôn/xóm (ít nhất 6 ký tự).");
      return;
    }
    setConfirmModalOpen(true);
  }

  async function handleConfirmAndSubmitOrder() {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          cartItemIds: items.map((i) => i.id),
          preferredWorkshopId: selectedWorkshopId || null,
          fulfillmentType,
          workshopVisitDate:
            fulfillmentType === "WORKSHOP_EXPERIENCE_PICKUP" ? visitDate : null,
          workshopGroupSize:
            fulfillmentType === "WORKSHOP_EXPERIENCE_PICKUP" ? groupSize : null,
          customerName,
          customerPhone,
          customerZalo: customerZalo || customerPhone,
          customerEmail,
          shippingProvince:
            fulfillmentType === "DELIVERY_SHIP" ? province : null,
          shippingDistrict:
            fulfillmentType === "DELIVERY_SHIP" ? district : null,
          shippingWard: fulfillmentType === "DELIVERY_SHIP" ? ward : null,
          shippingAddressDetail:
            fulfillmentType === "DELIVERY_SHIP" ? addressDetail : null,
          shippingLat: fulfillmentType === "DELIVERY_SHIP" ? lat : null,
          shippingLng: fulfillmentType === "DELIVERY_SHIP" ? lng : null,
          customerNote,
          companyFax,
          formOpenedAt: formOpenedAtRef.current,
          humanAnswer: Number(humanAnswer),
          humanChallengeToken: challengeToken,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setErrorMsg(json.error?.message || "Không thể gửi yêu cầu báo giá.");
        refreshHumanChallenge();
      } else {
        setConfirmModalOpen(false);
        setCreatedOrder({
          orderCode: json.data.order.orderCode,
          estimatedCraftPrice: json.data.order.estimatedCraftPrice,
          customerPhone: json.data.order.customerPhone,
        });
        refreshCart();
      }
    } catch {
      setErrorMsg("Lỗi kết nối khi gửi đơn.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h1 className="font-display text-3xl font-bold text-ink-wood">
            Giỏ Mẫu & Gửi Yêu Cầu Báo Giá (Không Cần Đăng Nhập)
          </h1>
          <p className="mt-1 text-sm text-ink-earth">
            Mọi đơn hàng hiển thị <strong>Giá mẫu tham khảo</strong> và gửi
            thẳng tới Ban quản lý cùng cô chú nghệ nhân Đồng Thịnh để báo giá
            công thật.
          </p>

          {createdOrder ? (
            <div className="mt-8 rounded-3xl border border-palm-deep/30 bg-paper p-8 shadow-heritage">
              <div className="flex items-center gap-3 text-palm-deep">
                <CheckCircle2 className="h-8 w-8" />
                <h2 className="font-display text-2xl font-bold">
                  Đã gửi yêu cầu báo giá thành công!
                </h2>
              </div>
              <div className="mt-4 space-y-2 rounded-2xl bg-linen p-5 text-sm">
                <p>
                  Mã đơn của bạn:{" "}
                  <strong className="text-lg text-seal-red">
                    {createdOrder.orderCode}
                  </strong>
                </p>
                <p>
                  Giá mẫu tham khảo:{" "}
                  <strong>{formatVnd(createdOrder.estimatedCraftPrice)}</strong>{" "}
                  (chờ nghệ nhân xác nhận giá thật)
                </p>
                <p className="text-xs text-ink-earth">
                  Dùng mã đơn <strong>{createdOrder.orderCode}</strong> + 4 số
                  cuối SĐT{" "}
                  <strong>{createdOrder.customerPhone.slice(-4)}</strong> để tra
                  cứu tiến độ bất cứ lúc nào.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/track?code=${createdOrder.orderCode}&phone_last4=${createdOrder.customerPhone.slice(-4)}`}
                  className="rounded-full bg-seal-red px-6 py-3 text-sm font-bold text-paper hover:bg-ink-wood"
                >
                  Theo dõi đơn hàng ngay
                </Link>
                <Link
                  href="/studio"
                  className="rounded-full border border-ink-wood/20 bg-linen px-6 py-3 text-sm font-semibold text-ink-wood"
                >
                  Thiết kế thêm mẫu khác
                </Link>
              </div>
            </div>
          ) : loading ? (
            <div className="mt-8 h-48 animate-pulse rounded-2xl bg-linen" />
          ) : items.length === 0 ? (
            <div className="mt-8 rounded-3xl border-2 border-dashed border-ink-wood/20 bg-linen/60 p-10 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-ink-earth" />
              <h2 className="mt-3 font-display text-xl font-bold text-ink-wood">
                Giỏ mẫu thiết kế đang trống
              </h2>
              <p className="mt-1 text-sm text-ink-earth">
                Hãy vào Studio Zero-AI để tự phối nan cọ, viết chữ thư pháp và
                ướm Cam thực tế.
              </p>
              <Link
                href="/studio"
                className="mt-5 inline-flex rounded-full bg-seal-red px-6 py-3 text-sm font-bold text-paper"
              >
                Mở Studio Thiết Kế Ngay
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              {/* LEFT: Cart Items & Skill-Matched Workshops */}
              <div className="space-y-6 lg:col-span-6">
                <div className="space-y-3 rounded-3xl border border-ink-wood/15 bg-paper p-5">
                  <h2 className="font-display text-lg font-bold text-ink-wood">
                    1. Các mẫu mành đã chọn ({items.length})
                  </h2>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 rounded-2xl border border-ink-wood/10 bg-linen/60 p-3"
                    >
                      <img
                        src={item.design.proceduralPreviewUrl}
                        alt="Mẫu mành cọ"
                        className="h-24 w-20 rounded-lg border border-ink-wood/20 object-cover"
                      />
                      <div className="flex-1 text-xs">
                        <div className="font-bold text-ink-wood">
                          Khổ {item.design.widthCm}×{item.design.heightCm} cm (
                          {item.design.slatCount} nan)
                        </div>
                        <div className="mt-0.5 text-ink-earth">
                          {item.design.hasStencil
                            ? "Dệt phối nan + Vẽ/In Stencil"
                            : "Dệt nan thảo mộc"}
                        </div>
                        <div className="mt-1 font-bold text-seal-red">
                          Giá mẫu tham khảo:{" "}
                          {formatVnd(item.design.estimatedCraftPrice)}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                            className="rounded border border-ink-wood/20 bg-paper p-1"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                            className="rounded border border-ink-wood/20 bg-paper p-1"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="ml-auto inline-flex items-center gap-1 text-seal-red hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Xóa
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center justify-between border-t border-ink-wood/10 pt-3 text-sm font-bold">
                    <span>Tổng giá mẫu tham khảo:</span>
                    <span className="text-lg text-seal-red">
                      ~{formatVnd(totalEstimated)}
                    </span>
                  </div>
                </div>

                {/* Skill-matched Workshop selector */}
                <div className="rounded-3xl border border-ink-wood/15 bg-paper p-5">
                  <h2 className="font-display text-lg font-bold text-ink-wood">
                    2. Gợi ý Xưởng Khớp Tay Nghề (Tùy chọn)
                  </h2>
                  <p className="mt-1 text-xs text-ink-earth">
                    Hệ thống tự lọc theo khổ lớn nhất ({maxW}×{maxH}cm) & yêu cầu
                    vẽ Stencil. Nếu để trống, Ban quản lý sẽ điều phối xưởng phù
                    hợp nhất.
                  </p>
                  <div className="mt-3 space-y-2 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink-wood/15 bg-linen/60 p-3">
                      <input
                        type="radio"
                        name="workshop"
                        checked={selectedWorkshopId === ""}
                        onChange={() => setSelectedWorkshopId("")}
                        className="accent-seal-red"
                      />
                      <span className="font-semibold">
                        Nhờ Ban quản lý Đồng Thịnh chọn xưởng nhanh nhất
                      </span>
                    </label>
                    {workshops.map((w) => (
                      <label
                        key={w.id}
                        className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-3 ${
                          selectedWorkshopId === w.id
                            ? "border-seal-red bg-seal-red/10"
                            : "border-ink-wood/15 bg-linen/40"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <input
                            type="radio"
                            name="workshop"
                            disabled={!w.isSkillMatched}
                            checked={selectedWorkshopId === w.id}
                            onChange={() => setSelectedWorkshopId(w.id)}
                            className="mt-0.5 accent-seal-red"
                          />
                          <div>
                            <div className="font-bold text-ink-wood">
                              {w.artisanName} — {w.name}
                            </div>
                            <div className="text-[11px] text-ink-earth">
                              {w.craftYears} năm tuổi nghề · {w.commune} ·{" "}
                              {w.isSkillMatched
                                ? "Khớp tay nghề"
                                : w.mismatchReason}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-bold text-seal-red tabular-nums">
                          ~{formatVnd(calcCartForWorkshop(w))}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT: Checkout Form + 3 Fulfillment + Map */}
              <form
                onSubmit={handleOpenConfirmStep}
                className="space-y-5 rounded-3xl border border-ink-wood/15 bg-paper p-5 shadow-sm lg:col-span-6"
              >
                <h2 className="font-display text-lg font-bold text-ink-wood">
                  3. Hình thức nhận hàng & Thông tin liên hệ
                </h2>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-xl bg-seal-red/10 p-3 text-xs font-semibold text-seal-red">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* 3 Fulfillment modes */}
                <div className="grid gap-2 text-xs sm:grid-cols-3">
                  {[
                    {
                      id: "DELIVERY_SHIP",
                      label: "Gửi Ship tận nơi",
                      sub: "ĐVVC xác nhận phí sau",
                      icon: Truck,
                    },
                    {
                      id: "PICKUP_AT_WORKSHOP",
                      label: "Lấy tại Đồng Thịnh",
                      sub: "0đ phí vận chuyển",
                      icon: Store,
                    },
                    {
                      id: "WORKSHOP_EXPERIENCE_PICKUP",
                      label: "Làm Workshop & Nhận",
                      sub: "Trải nghiệm Làng Bầng",
                      icon: CalendarHeart,
                    },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setFulfillmentType(m.id as typeof fulfillmentType)
                        }
                        className={`flex flex-col items-start rounded-2xl border p-3 text-left ${
                          fulfillmentType === m.id
                            ? "border-seal-red bg-seal-red/10 font-bold text-ink-wood"
                            : "border-ink-wood/15 bg-linen/50 text-ink-earth"
                        }`}
                      >
                        <Icon className="mb-1 h-4 w-4 text-seal-red" />
                        <span>{m.label}</span>
                        <span className="text-[10px] font-normal">{m.sub}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Honeypot */}
                <input
                  type="text"
                  name="companyFax"
                  tabIndex={-1}
                  aria-hidden="true"
                  value={companyFax}
                  onChange={(e) => setCompanyFax(e.target.value)}
                  className="hidden"
                />

                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <label className="font-semibold text-ink-wood">
                    Họ tên khách hàng *
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nguyễn Minh Anh"
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/40 px-3 py-2.5"
                    />
                  </label>
                  <label className="font-semibold text-ink-wood">
                    Số điện thoại VN (bắt buộc) *
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0912345679"
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/40 px-3 py-2.5"
                    />
                  </label>
                  <label className="font-semibold text-ink-wood">
                    Số Zalo (nếu khác SĐT)
                    <input
                      value={customerZalo}
                      onChange={(e) => setCustomerZalo(e.target.value)}
                      placeholder="Mặc định dùng chung SĐT"
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/40 px-3 py-2.5"
                    />
                  </label>
                  <label className="font-semibold text-ink-wood">
                    Email nhận bản rập (tùy chọn)
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="email@cuaban.vn"
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/40 px-3 py-2.5"
                    />
                  </label>
                </div>

                {fulfillmentType === "DELIVERY_SHIP" && (
                  <div className="space-y-3 rounded-2xl border border-ink-wood/15 bg-linen/60 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-ink-wood">
                        Địa chỉ nhận hàng thật (34 Tỉnh/Thành mới &amp; Ghim tọa độ)
                      </span>
                      <span className="text-[11px] text-palm-deep font-semibold">
                        Tìm trên bản đồ sẽ tự điền ô địa chỉ
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        value={province}
                        onChange={(e) => handleProvinceChange(e.target.value)}
                        className="rounded-xl border border-ink-wood/20 bg-paper px-2.5 py-2 font-medium"
                      >
                        {provinceOptions.map((pName) => (
                          <option key={pName} value={pName}>
                            {pName}
                          </option>
                        ))}
                      </select>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={wardFilter}
                          onChange={(e) => setWardFilter(e.target.value)}
                          placeholder="Lọc xã/phường..."
                          className="w-28 shrink-0 rounded-xl border border-ink-wood/20 bg-paper px-2 py-2 text-[11px]"
                        />
                        <select
                          value={ward}
                          onChange={(e) => setWard(e.target.value)}
                          className="min-w-0 flex-1 rounded-xl border border-ink-wood/20 bg-paper px-2.5 py-2 font-medium"
                        >
                          {wardOptions.map((wName) => (
                            <option key={wName} value={wName}>
                              {wName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      required
                      value={addressDetail}
                      onChange={(e) => setAddressDetail(e.target.value)}
                      placeholder="Số nhà, ngõ, tên đường hoặc tên Homestay / Quán cà phê..."
                      className="w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2.5"
                    />

                    <DeliveryMapPicker
                      lat={lat}
                      lng={lng}
                      onSelectLocation={(nextLat, nextLng) => {
                        setLat(nextLat);
                        setLng(nextLng);
                      }}
                      onAddressResolved={handleMapAddressResolved}
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <label>
                        Vĩ độ ghim (Lat)
                        <input
                          type="number"
                          step="0.0001"
                          value={lat}
                          onChange={(e) => setLat(Number(e.target.value))}
                          className="mt-1 w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5"
                        />
                      </label>
                      <label>
                        Kinh độ ghim (Lng)
                        <input
                          type="number"
                          step="0.0001"
                          value={lng}
                          onChange={(e) => setLng(Number(e.target.value))}
                          className="mt-1 w-full rounded-lg border border-ink-wood/20 bg-paper px-2.5 py-1.5"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleEstimateDistance}
                        className="inline-flex items-center gap-1 rounded-full bg-ink-wood px-3.5 py-1.5 font-semibold text-paper"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Tính khoảng cách từ {ORIGIN_HUB_DEFAULT.name}
                      </button>
                      {distanceInfo && (
                        <span className="font-semibold text-palm-deep">
                          ~{distanceInfo.distanceKm} km ({distanceInfo.distanceSource})
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {fulfillmentType === "WORKSHOP_EXPERIENCE_PICKUP" && (
                  <div className="grid grid-cols-2 gap-3 rounded-2xl bg-linen/60 p-4 text-xs">
                    <label className="font-semibold">
                      Ngày đến làm Workshop *
                      <input
                        type="date"
                        required
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
                      />
                    </label>
                    <label className="font-semibold">
                      Số người tham gia
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={groupSize}
                        onChange={(e) => setGroupSize(Number(e.target.value))}
                        className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
                      />
                    </label>
                  </div>
                )}

                <label className="block text-xs font-semibold text-ink-wood">
                  Ghi chú thêm cho nghệ nhân Đồng Thịnh
                  <textarea
                    rows={2}
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="VD: Cần giao trước cuối tháng để khai trương homestay..."
                    className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/40 px-3 py-2"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-wood/15 bg-linen/50 px-3.5 py-2.5 text-xs">
                  <div className="font-semibold text-ink-wood">
                    Xác nhận chống đơn ảo:{" "}
                    <span className="font-bold text-seal-red">
                      {challengeQuestion || "Đang tải..."}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      required
                      value={humanAnswer}
                      onChange={(e) => setHumanAnswer(e.target.value)}
                      placeholder="Nhập kết quả"
                      className="w-28 rounded-lg border border-ink-wood/25 bg-paper px-2.5 py-1.5 text-center font-bold text-ink-wood"
                    />
                    <button
                      type="button"
                      onClick={refreshHumanChallenge}
                      className="text-[11px] font-semibold text-ink-earth underline hover:text-ink-wood"
                    >
                      Đổi phép tính
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-seal-red py-3.5 text-sm font-bold text-paper shadow-heritage hover:bg-ink-wood disabled:opacity-50"
                >
                  Kiểm Tra &amp; Xác Nhận Gửi Yêu Cầu
                </button>
              </form>

              {confirmModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
                  <div className="w-full max-w-lg rounded-3xl border border-ink-wood/20 bg-paper p-6 text-ink-wood shadow-2xl">
                    <h3 className="font-display text-xl font-bold text-ink-wood">
                      Xác Nhận Thông Tin Đặt Hàng
                    </h3>
                    <p className="mt-1 text-xs text-ink-earth">
                      Vui lòng kiểm tra kỹ thông tin &amp; địa chỉ thật trước khi gửi tới cô chú nghệ nhân Đồng Thịnh.
                    </p>

                    {errorMsg && (
                      <div className="mt-3 rounded-xl border border-seal-red/30 bg-seal-red/10 p-2.5 text-xs font-semibold text-seal-red">
                        {errorMsg}
                      </div>
                    )}

                    <div className="mt-4 space-y-2 rounded-2xl border border-ink-wood/15 bg-linen/50 p-4 text-xs leading-relaxed">
                      <div>
                        <span className="text-ink-earth">Người đặt:</span>{" "}
                        <strong>{customerName}</strong> — {customerPhone}
                      </div>
                      <div>
                        <span className="text-ink-earth">Hình thức:</span>{" "}
                        <strong>
                          {fulfillmentType === "DELIVERY_SHIP"
                            ? "Gửi ship tận nơi"
                            : fulfillmentType === "PICKUP_AT_WORKSHOP"
                              ? "Đến lấy trực tiếp tại xưởng"
                              : `Workshop trải nghiệm (${visitDate})`}
                        </strong>
                      </div>
                      {fulfillmentType === "DELIVERY_SHIP" && (
                        <div>
                          <span className="text-ink-earth">Địa chỉ nhận thật:</span>{" "}
                          <strong>
                            {addressDetail}, {ward}, {province}
                          </strong>{" "}
                          <span className="text-[11px] text-palm-deep">
                            ({lat.toFixed(4)}, {lng.toFixed(4)})
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-ink-earth">Số lượng mẫu:</span>{" "}
                        <strong>{items.reduce((s, i) => s + i.quantity, 0)} mẫu</strong>{" "}
                        | Giá mẫu tham khảo:{" "}
                        <strong className="text-seal-red">{formatVnd(totalEstimated)}</strong>
                      </div>
                      <div className="text-[11px] italic text-ink-earth">
                        * Lưu ý: Đây là giá mẫu tham khảo. Cô chú nghệ nhân sẽ gọi xác minh lại và báo giá chốt.
                      </div>
                    </div>

                    <div className="mt-5 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => setConfirmModalOpen(false)}
                        disabled={submitting}
                        className="flex-1 rounded-full border border-ink-wood/25 bg-linen py-2.5 text-xs font-bold text-ink-wood hover:bg-paper"
                      >
                        Quay lại chỉnh sửa
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmAndSubmitOrder}
                        className="flex-1 rounded-full bg-seal-red py-2.5 text-xs font-bold text-paper hover:bg-ink-wood disabled:opacity-50"
                      >
                        {submitting ? "Đang gửi đơn..." : "Xác Nhận Gửi Đơn Chính Thức"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
