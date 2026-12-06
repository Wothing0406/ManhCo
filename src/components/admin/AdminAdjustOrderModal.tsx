"use client";

import { useState } from "react";
import { SLAT_COLORS, LOOM_LIMITS, formatVnd } from "@/lib/domain";
import type { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import { Copy, CheckCircle2, SlidersHorizontal, X } from "lucide-react";

export interface AdjustOrderTarget {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  estimatedCraftPrice: number;
  workshopQuotedPrice: number | null;
  assignedWorkshop: {
    id: string;
    name: string;
    artisanName: string;
  } | null;
  items: {
    id: string;
    design: {
      widthCm: number;
      heightCm: number;
      slatRleJson?: Array<{ colorCode?: string; colorName?: string }>;
    };
  }[];
}

export function AdminAdjustOrderModal({
  order,
  workshops,
  onClose,
  onSuccess,
}: {
  order: AdjustOrderTarget;
  workshops: WorkshopCardItem[];
  onClose: () => void;
  onSuccess: (summaryMsg: string) => void;
}) {
  const origDesign = order.items[0]?.design;
  const origColors = Array.isArray(origDesign?.slatRleJson)
    ? origDesign.slatRleJson.map((r) => r.colorName || r.colorCode).filter(Boolean).join(", ")
    : "";

  const [replacementColorCode, setReplacementColorCode] = useState<string>("");
  const [newWidthCm, setNewWidthCm] = useState<number>(origDesign?.widthCm ?? 40);
  const [newHeightCm, setNewHeightCm] = useState<number>(origDesign?.heightCm ?? 60);
  const [assignedWorkshopId, setAssignedWorkshopId] = useState<string>(
    order.assignedWorkshop?.id || ""
  );
  const [workshopQuotedPrice, setWorkshopQuotedPrice] = useState<string>(
    order.workshopQuotedPrice ? String(order.workshopQuotedPrice) : ""
  );
  const [reasonNote, setReasonNote] = useState<string>(
    "Xưởng báo màu nan/khổ khung thực tế cần điều chỉnh phôi."
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<{
    zaloCustomerMessage: string;
    productionSheetUrl: string | null;
    newPrice: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        newWidthCm,
        newHeightCm,
        assignedWorkshopId: assignedWorkshopId || null,
        reasonNote: reasonNote.trim(),
      };
      if (replacementColorCode) payload.replacementColorCode = replacementColorCode;
      if (workshopQuotedPrice.trim()) {
        payload.workshopQuotedPrice = Number(workshopQuotedPrice);
      }

      const r = await fetch(`/api/admin/orders/${order.id}/adjust`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!j.success) {
        setErr(j.error?.message || "Không thể điều chỉnh đơn.");
        setSaving(false);
        return;
      }
      setResult({
        zaloCustomerMessage: j.data.zaloCustomerMessage,
        productionSheetUrl: j.data.order?.productionSheetUrl || null,
        newPrice:
          j.data.order?.workshopQuotedPrice ?? j.data.order?.estimatedCraftPrice ?? 0,
      });
      onSuccess(`Đã cập nhật thông số đơn #${order.orderCode} & xuất lại Phiếu Lệnh PNG.`);
    } catch {
      setErr("Lỗi kết nối khi cập nhật thông số đơn.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-wood/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-ink-wood/20 bg-paper p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-ink-wood/15 pb-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
              <SlidersHorizontal className="h-4 w-4 text-seal-red" />
              Sửa màu/khổ đơn #{order.orderCode} (Xưởng báo thiếu)
            </h2>
            <p className="text-xs text-ink-earth">
              Khách: <strong>{order.customerName}</strong> ({order.customerPhone})
              {origColors ? ` · Màu hiện tại: ${origColors}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-ink-wood/15 p-1.5 text-ink-earth hover:bg-linen"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!result ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="font-semibold text-ink-wood">
                Chuyển xưởng nhận đan (nếu xưởng cũ thiếu nan)
                <select
                  value={assignedWorkshopId}
                  onChange={(e) => setAssignedWorkshopId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                >
                  <option value="">-- Giữ / Chưa gán --</option>
                  {workshops.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.artisanName} — {w.name} ({w.maxWidthCm}×{w.maxHeightCm}cm)
                    </option>
                  ))}
                </select>
              </label>

              <label className="font-semibold text-ink-wood">
                Đổi sang màu nan thay thế có sẵn tại xưởng
                <select
                  value={replacementColorCode}
                  onChange={(e) => setReplacementColorCode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                >
                  <option value="">Giữ nguyên màu khách đã chọn</option>
                  {SLAT_COLORS.map((c) => (
                    <option key={c.code} value={c.code}>
                      Đổi sang: {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="font-semibold text-ink-wood">
                Khổ rộng mới (cm)
                <input
                  type="number"
                  min={LOOM_LIMITS.minWidthCm}
                  max={LOOM_LIMITS.maxWidthCm}
                  value={newWidthCm}
                  onChange={(e) => setNewWidthCm(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 font-bold tabular-nums"
                />
              </label>
              <label className="font-semibold text-ink-wood">
                Khổ cao mới (cm)
                <input
                  type="number"
                  min={LOOM_LIMITS.minHeightCm}
                  max={LOOM_LIMITS.maxHeightCm}
                  value={newHeightCm}
                  onChange={(e) => setNewHeightCm(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 font-bold tabular-nums"
                />
              </label>
              <label className="font-semibold text-ink-wood">
                Báo giá mới (VNĐ, tùy chọn)
                <input
                  type="number"
                  min={0}
                  step={5000}
                  placeholder={`Mặc định tính lại`}
                  value={workshopQuotedPrice}
                  onChange={(e) => setWorkshopQuotedPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 font-bold tabular-nums"
                />
              </label>
            </div>

            <label className="block font-semibold text-ink-wood">
              Lý do điều chỉnh (gửi kèm tin báo khách & lịch sử đơn)
              <input
                value={reasonNote}
                onChange={(e) => setReasonNote(e.target.value)}
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
              />
            </label>

            {err && (
              <div className="rounded-lg bg-seal-red/10 px-3 py-2 font-semibold text-seal-red">
                {err}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-ink-wood/20 px-4 py-2 font-semibold text-ink-earth"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-seal-red px-5 py-2 font-bold text-paper hover:bg-ink-wood disabled:opacity-60"
              >
                {saving ? "Đang cập nhật & xuất PNG..." : "Lưu Điều Chỉnh & Tạo Tin Nhắn Khách"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4 text-xs">
            <div className="flex items-center gap-2 rounded-xl bg-palm-green/15 px-4 py-3 font-bold text-palm-deep">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Đã cập nhật phôi mành ({formatVnd(result.newPrice)}) & xuất lại Phiếu Lệnh PNG!
            </div>

            <div>
              <div className="mb-1.5 font-bold text-ink-wood">
                Tin nhắn mẫu gửi Zalo/SMS xác nhận với khách hàng:
              </div>
              <textarea
                readOnly
                rows={5}
                value={result.zaloCustomerMessage}
                className="w-full rounded-xl border border-ink-wood/20 bg-linen p-3 font-medium text-ink-wood"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(result.zaloCustomerMessage);
                    setCopied(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink-wood px-4 py-2 font-bold text-paper hover:bg-seal-red"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Đã copy tin nhắn!" : "Copy tin nhắn báo khách"}
                </button>
                {result.productionSheetUrl && (
                  <a
                    href={result.productionSheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-ink-wood/20 bg-linen px-4 py-2 font-bold text-ink-wood hover:bg-palm-gold/30"
                  >
                    Xem Phiếu Lệnh PNG mới
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
