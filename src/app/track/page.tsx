"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { formatVnd } from "@/lib/domain";
import { Search, Star, CheckCircle2, QrCode, Clock } from "lucide-react";

interface TrackOrderDto {
  id: string;
  orderCode: string;
  status: string;
  fulfillmentType: string;
  customerName: string;
  estimatedCraftPrice: number;
  finalCraftPrice: number | null;
  finalShippingFee: number | null;
  shippingProvider: string | null;
  trackingCode: string | null;
  assignedWorkshop: {
    name: string;
    artisanName: string;
    commune: string;
    craftYears: number;
  } | null;
  items: {
    id: string;
    quantity: number;
    design: {
      widthCm: number;
      heightCm: number;
      slatCount: number;
      proceduralPreviewUrl: string;
    };
    digitalPassport: { passportCode: string } | null;
  }[];
  events: {
    id: string;
    toStatus: string;
    actorType: string;
    note: string | null;
    createdAt: string;
  }[];
  review: { rating: number; comment: string } | null;
}

export default function TrackOrderPage() {
  const [code, setCode] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [order, setOrder] = useState<TrackOrderDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  async function lookup(c: string, p4: string) {
    if (!c || !p4) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(
        `/api/orders/track?code=${encodeURIComponent(c)}&phone_last4=${encodeURIComponent(p4)}`
      );
      const j = await r.json();
      if (!j.success) {
        setOrder(null);
        setError(j.error?.message || "Không tìm thấy đơn hàng.");
      } else {
        setOrder(j.data.order);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const c = sp.get("code") || "";
    const p4 = sp.get("phone_last4") || "";
    if (c && p4) {
      setCode(c);
      setPhoneLast4(p4);
      lookup(c, p4);
    }
  }, []);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    const r = await fetch("/api/orders/track/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderCode: order.orderCode,
        phoneLast4,
        rating,
        comment,
      }),
    });
    const j = await r.json();
    if (j.success) {
      setReviewMsg("Cảm ơn bạn! Đánh giá đã được cộng vào điểm uy tín xưởng.");
      lookup(order.orderCode, phoneLast4);
    } else {
      setError(j.error?.message || "Không thể gửi đánh giá.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="font-display text-3xl font-bold text-ink-wood">
            Tra Cứu Tiến Độ & Đánh Giá Nghệ Nhân
          </h1>
          <p className="mt-1 text-sm text-ink-earth">
            Nhập Mã đơn hàng và 4 số cuối SĐT đã đặt (không cần đăng nhập).
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookup(code.trim(), phoneLast4.trim());
            }}
            className="mt-5 grid gap-3 rounded-2xl border border-ink-wood/15 bg-paper p-4 sm:grid-cols-3"
          >
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Mã đơn (vd MC-261128-1234)"
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5 text-sm font-semibold"
            />
            <input
              required
              maxLength={4}
              value={phoneLast4}
              onChange={(e) => setPhoneLast4(e.target.value)}
              placeholder="4 số cuối SĐT (vd 5679)"
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2.5 text-sm font-semibold"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-seal-red px-5 py-2.5 text-sm font-bold text-paper hover:bg-ink-wood"
            >
              <Search className="h-4 w-4" />
              {loading ? "Đang tìm..." : "Tra Cứu Đơn"}
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-xl bg-seal-red/10 p-3 text-sm font-medium text-seal-red">
              {error}
            </div>
          )}

          {order && (
            <div className="mt-6 space-y-6 rounded-3xl border border-ink-wood/15 bg-paper p-6 shadow-heritage">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-wood/10 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-ink-earth">
                    ĐƠN HÀNG {order.orderCode}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-ink-wood">
                    Trạng thái: {order.status}
                  </h2>
                </div>
                <div className="text-right text-sm">
                  <div>
                    Giá mẫu tham khảo:{" "}
                    <strong>{formatVnd(order.estimatedCraftPrice)}</strong>
                  </div>
                  {order.finalCraftPrice !== null && (
                    <div className="font-bold text-seal-red">
                      Giá công chốt: {formatVnd(order.finalCraftPrice)}{" "}
                      {order.finalShippingFee !== null &&
                        `+ Ship ${formatVnd(order.finalShippingFee)}`}
                    </div>
                  )}
                </div>
              </div>

              {order.assignedWorkshop && (
                <div className="rounded-2xl bg-linen/80 p-4 text-sm">
                  <div className="font-bold text-palm-deep">
                    Xưởng chế tác: {order.assignedWorkshop.name}
                  </div>
                  <div className="text-xs text-ink-earth">
                    Nghệ nhân {order.assignedWorkshop.artisanName} (
                    {order.assignedWorkshop.craftYears} năm tuổi nghề) ·{" "}
                    {order.assignedWorkshop.commune}
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {order.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex gap-3 rounded-xl border border-ink-wood/15 p-3"
                  >
                    <img
                      src={it.design.proceduralPreviewUrl}
                      alt="Mẫu mành"
                      className="h-24 w-20 rounded object-cover"
                    />
                    <div className="text-xs">
                      <div className="font-bold">
                        {it.design.widthCm}×{it.design.heightCm} cm (
                        {it.design.slatCount} nan)
                      </div>
                      <div>Số lượng: {it.quantity}</div>
                      {it.digitalPassport && (
                        <Link
                          href={`/passport/${it.digitalPassport.passportCode}`}
                          className="mt-2 inline-flex items-center gap-1 rounded-full bg-palm-deep px-3 py-1 font-bold text-paper"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          Mở Hộ Chiếu QR
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-ink-wood">
                  <Clock className="h-4 w-4 text-seal-red" />
                  Nhật ký xử lý đơn
                </h3>
                <ul className="mt-2 space-y-2 text-xs">
                  {order.events.map((ev) => (
                    <li
                      key={ev.id}
                      className="rounded-xl border border-ink-wood/10 bg-linen/50 px-3 py-2"
                    >
                      <span className="font-bold text-ink-wood">
                        [{ev.toStatus}]
                      </span>{" "}
                      <span>{ev.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Post-delivery review */}
              {["DELIVERED", "COMPLETED_PASSPORT"].includes(order.status) &&
                !order.review && (
                  <form
                    onSubmit={submitReview}
                    className="space-y-3 rounded-2xl border border-bronze/40 bg-palm-gold/15 p-4 text-sm"
                  >
                    <div className="font-bold text-ink-wood">
                      Đánh giá chất lượng mành cọ cho cô chú nghệ nhân
                    </div>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              s <= rating
                                ? "fill-bronze text-bronze"
                                : "text-ink-earth/40"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      required
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Chia sẻ cảm nhận về độ đều của nan cọ và đường nét..."
                      className="w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-seal-red px-5 py-2 text-xs font-bold text-paper"
                    >
                      Gửi Đánh Giá Thật
                    </button>
                  </form>
                )}

              {reviewMsg && (
                <div className="flex items-center gap-2 text-sm font-bold text-palm-deep">
                  <CheckCircle2 className="h-4 w-4" />
                  {reviewMsg}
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
