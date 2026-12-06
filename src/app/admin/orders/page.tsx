"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import { formatVnd } from "@/lib/domain";
import { ArrowLeft, Copy, ExternalLink, QrCode, ShieldBan, SlidersHorizontal } from "lucide-react";
import {
  AdminAdjustOrderModal,
  type AdjustOrderTarget,
} from "@/components/admin/AdminAdjustOrderModal";

interface AdminOrderItem {
  id: string;
  orderCode: string;
  status: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: string;
  estimatedCraftPrice: number;
  workshopQuotedPrice: number | null;
  finalCraftPrice: number | null;
  productionSheetUrl: string | null;
  assignedWorkshop: { id: string; name: string; artisanName: string; zaloPhone: string } | null;
  items: {
    id: string;
    design: {
      widthCm: number;
      heightCm: number;
      proceduralPreviewUrl: string;
      slatRleJson?: Array<{ colorCode?: string; colorName?: string }>;
    };
    digitalPassport: { passportCode: string } | null;
  }[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [workshops, setWorkshops] = useState<WorkshopCardItem[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);
  const [assignMap, setAssignMap] = useState<Record<string, string>>({});
  const [adjustTarget, setAdjustTarget] = useState<AdjustOrderTarget | null>(null);
  const [dispatchResult, setDispatchResult] = useState<{
    orderCode: string;
    productionSheetUrl: string;
    magicUrl: string;
    zaloMessage: string;
    zaloDeepLink: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadAll() {
    const [ro, rw] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/workshops"),
    ]);
    if (ro.status === 401 || rw.status === 401) {
      setUnauthorized(true);
      return;
    }
    const jo = await ro.json();
    const jw = await rw.json();
    if (jo.success) setOrders(jo.data.orders || []);
    if (jw.success) setWorkshops(jw.data.items || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAssign(order: AdminOrderItem) {
    const workshopId = assignMap[order.id] || workshops[0]?.id;
    if (!workshopId) {
      setFeedback("Vui lòng tạo ít nhất 1 xưởng ở /admin/workshops trước khi gán đơn.");
      return;
    }
    const r = await fetch(`/api/admin/orders/${order.id}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workshopId }),
    });
    const j = await r.json();
    if (j.success) {
      setDispatchResult({
        orderCode: order.orderCode,
        ...j.data,
      });
      loadAll();
    } else {
      setFeedback(j.error?.message || "Lỗi điều phối đơn.");
    }
  }

  async function handleQuickQuote(order: AdminOrderItem) {
    const base = order.workshopQuotedPrice || order.estimatedCraftPrice;
    const r = await fetch(`/api/admin/orders/${order.id}/quote`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workshopQuotedPrice: base,
        platformFee: Math.round(base * 0.08),
        finalShippingFee: order.fulfillmentType === "DELIVERY_SHIP" ? 35000 : 0,
        nextStatus: "IN_PRODUCTION",
      }),
    });
    const j = await r.json();
    if (j.success) {
      setFeedback(`Đã chốt giá & chuyển ${order.orderCode} sang Đang đan.`);
      loadAll();
    }
  }

  async function handleCompletePassport(order: AdminOrderItem) {
    const r = await fetch(`/api/admin/orders/${order.id}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const j = await r.json();
    if (j.success) {
      setFeedback(`Đã kích hoạt Hộ chiếu QR ${j.data.passport.passportCode}!`);
      loadAll();
    }
  }

  async function handleMarkDelivered(order: AdminOrderItem) {
    const base = order.workshopQuotedPrice || order.estimatedCraftPrice;
    const r = await fetch(`/api/admin/orders/${order.id}/quote`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workshopQuotedPrice: base,
        platformFee: Math.round(base * 0.08),
        finalShippingFee: order.fulfillmentType === "DELIVERY_SHIP" ? 35000 : 0,
        nextStatus: "DELIVERED",
        note: "Đã bàn giao thành công tới khách hàng.",
      }),
    });
    const j = await r.json();
    if (j.success) {
      setFeedback(`Đã chuyển đơn #${order.orderCode} sang ĐÃ GIAO HÀNG.`);
      loadAll();
    }
  }

  async function handleRetryNotify(orderId: string, orderCode: string) {
    const r = await fetch(`/api/admin/orders/${orderId}/notify-retry`, {
      method: "POST",
    });
    if (r.ok) {
      setFeedback(`Đã ghi nhận gửi lại thông báo Email Outbox cho #${orderCode}.`);
    }
  }

  async function handleBlockPhone(phone: string) {
    const r = await fetch("/api/admin/security/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "PHONE",
        value: phone,
        reason: "Admin đánh dấu spam đơn ảo từ dashboard",
      }),
    });
    const j = await r.json();
    if (j.success) {
      setFeedback(`Đã thêm ${phone} vào danh sách chặn spam.`);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-xs font-bold text-ink-earth"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Về Dashboard Admin
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-wood">
            Điều Phối Đơn, Xuất Phiếu PNG 1080×1920 & Chống Spam
          </h1>

          {feedback && (
            <div className="mt-4 rounded-xl bg-palm-green/15 p-3 text-sm font-semibold text-palm-deep">
              {feedback}
            </div>
          )}

          {dispatchResult && (
            <div className="mt-5 space-y-3 rounded-3xl border-2 border-palm-deep bg-paper p-5 shadow-heritage">
              <div className="font-display text-lg font-bold text-palm-deep">
                Đã xuất Phiếu Lệnh PNG & Magic Link cho đơn #
                {dispatchResult.orderCode}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <a
                  href={dispatchResult.productionSheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-xl border border-ink-wood/20"
                >
                  <img
                    src={dispatchResult.productionSheetUrl}
                    alt="Phiếu lệnh PNG 1080x1920"
                    className="max-h-80 w-full object-contain bg-linen"
                  />
                </a>
                <div className="space-y-3 text-xs">
                  <textarea
                    readOnly
                    rows={5}
                    value={dispatchResult.zaloMessage}
                    className="w-full rounded-xl border border-ink-wood/20 bg-linen p-3 font-medium"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard?.writeText(
                          dispatchResult.zaloMessage
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-ink-wood px-4 py-2 font-bold text-paper"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy tin gửi Zalo
                    </button>
                    <a
                      href={dispatchResult.zaloDeepLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-seal-red px-4 py-2 font-bold text-paper"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Mở Zalo cô chú
                    </a>
                    <Link
                      href={dispatchResult.magicUrl}
                      className="inline-flex items-center gap-1 rounded-full border border-ink-wood/20 bg-linen px-4 py-2 font-bold text-ink-wood"
                    >
                      Mở thử Magic Link
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {unauthorized ? (
            <div className="mt-6 rounded-2xl bg-paper p-6 text-sm">
              Vui lòng{" "}
              <Link href="/admin" className="font-bold text-seal-red underline">
                đăng nhập Admin
              </Link>
              .
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-3xl border border-ink-wood/15 bg-paper p-8 text-center text-sm text-ink-earth">
                  Chưa có đơn hàng nào từ khách. Hãy thử thiết kế ở Studio và gửi
                  1 yêu cầu báo giá.
                </div>
              ) : (
                orders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl border border-ink-wood/15 bg-paper p-5 text-sm shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-wood/10 pb-3">
                      <div>
                        <span className="font-display text-lg font-bold text-seal-red">
                          #{o.orderCode}
                        </span>{" "}
                        · <strong>{o.customerName}</strong> ({o.customerPhone})
                        <div className="text-xs text-ink-earth">
                          Trạng thái: <strong>{o.status}</strong> · Tham khảo:{" "}
                          {formatVnd(o.estimatedCraftPrice)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBlockPhone(o.customerPhone)}
                        className="inline-flex items-center gap-1 rounded-full border border-seal-red/30 px-3 py-1 text-xs font-semibold text-seal-red hover:bg-seal-red/10"
                      >
                        <ShieldBan className="h-3.5 w-3.5" /> Chặn SĐT spam
                      </button>
                    </div>

                    {/* Visual finished design preview & specs for Admin verification */}
                    {o.items.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-start gap-4 rounded-xl bg-linen/70 p-3">
                        <a
                          href={o.items[0].design.proceduralPreviewUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={o.items[0].design.proceduralPreviewUrl}
                            alt="Thành phẩm khách thiết kế"
                            width={96}
                            height={120}
                            className="h-28 w-24 rounded border border-ink-wood/20 object-cover"
                          />
                        </a>
                        <div className="text-xs text-ink-wood">
                          <div className="font-bold">
                            Kích thước: {o.items[0].design.widthCm} ×{" "}
                            {o.items[0].design.heightCm} cm
                          </div>
                          <div>Hình thức: {o.fulfillmentType}</div>
                          {o.productionSheetUrl && (
                            <a
                              href={o.productionSheetUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-block font-bold text-seal-red underline"
                            >
                              Mở Phiếu Lệnh 1080×1920 PNG
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                      <select
                        value={assignMap[o.id] || o.assignedWorkshop?.id || workshops[0]?.id || ""}
                        onChange={(e) =>
                          setAssignMap((m) => ({ ...m, [o.id]: e.target.value }))
                        }
                        className="rounded-xl border border-ink-wood/20 bg-linen px-3 py-2"
                      >
                        {workshops.length === 0 && (
                          <option value="">(Chưa có xưởng)</option>
                        )}
                        {workshops.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.artisanName} — {w.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAssign(o)}
                        className="rounded-full bg-ink-wood px-4 py-2 font-bold text-paper hover:bg-seal-red"
                      >
                        Gán Xưởng & Xuất PNG
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickQuote(o)}
                        className="rounded-full border border-ink-wood/20 bg-linen px-4 py-2 font-bold text-ink-wood"
                      >
                        Chốt Giá & Chuyển Đang Đan
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCompletePassport(o)}
                        className="inline-flex items-center gap-1 rounded-full bg-palm-deep px-4 py-2 font-bold text-paper"
                      >
                        <QrCode className="h-3.5 w-3.5" /> Xuất Hộ Chiếu QR
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMarkDelivered(o)}
                        className="rounded-full border border-palm-deep/40 bg-palm-green/15 px-4 py-2 font-bold text-palm-deep"
                      >
                        Đánh Dấu Đã Giao
                      </button>

                      <button
                        type="button"
                        onClick={() => setAdjustTarget(o)}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-700/35 bg-amber-50 px-3.5 py-2 font-bold text-amber-950 hover:bg-amber-100"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" /> Sửa màu/khổ (Xưởng báo thiếu)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRetryNotify(o.id, o.orderCode)}
                        className="rounded-full border border-ink-wood/20 bg-paper px-3.5 py-2 font-semibold text-ink-earth"
                      >
                        Gửi lại Outbox
                      </button>

                      {o.items[0]?.digitalPassport && (
                        <Link
                          href={`/passport/${o.items[0].digitalPassport.passportCode}`}
                          className="font-bold text-seal-red underline"
                        >
                          Xem QR Passport
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
      {adjustTarget && (
        <AdminAdjustOrderModal
          order={adjustTarget}
          workshops={workshops}
          onClose={() => setAdjustTarget(null)}
          onSuccess={(summaryMsg) => {
            setFeedback(summaryMsg);
            loadAll();
          }}
        />
      )}
    </div>
  );
}
