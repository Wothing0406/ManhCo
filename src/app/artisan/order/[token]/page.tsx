"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SlatRun } from "@/lib/domain";

interface ArtisanOrderData {
  orderCode: string;
  status: string;
  customerNote: string | null;
  productionSheetUrl: string | null;
  assignedWorkshop: {
    name: string;
    artisanName: string;
    commune: string;
  } | null;
  items: {
    quantity: number;
    design: {
      widthCm: number;
      heightCm: number;
      slatCount: number;
      stitchCols: number;
      hasStencil: boolean;
      proceduralPreviewUrl: string;
      slatRleJson: SlatRun[];
    };
  }[];
}

export default function ArtisanMagicOrderPage() {
  const { token } = useParams<{ token: string }>();
  const [order, setOrder] = useState<ArtisanOrderData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quotedPrice, setQuotedPrice] = useState("250000");
  const [leadDays, setLeadDays] = useState("5");
  const [rejectReason, setRejectReason] = useState("");
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [stencilUrl, setStencilUrl] = useState<string | null>(null);

  function extractTracingStencil(imgUrl: string) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 1100;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      // High-contrast monochrome edge/dark-ink extraction for physical tracing
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const idx = i * 4;
        gray[i] = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      }
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          const gx = Math.abs(gray[i + 1] - gray[i - 1]);
          const gy = Math.abs(gray[i + w] - gray[i - w]);
          const edge = gx + gy;
          const isInk = edge > 26 || gray[i] < 105;
          const v = isInk ? 20 : 255;
          const idx = i * 4;
          d[idx] = v;
          d[idx + 1] = v;
          d[idx + 2] = v;
          d[idx + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      setStencilUrl(canvas.toDataURL("image/png"));
    };
    img.src = imgUrl;
  }

  useEffect(() => {
    if (!token) return;
    fetch(`/api/artisan/orders/${token}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setOrder(j.data.order);
        else setError(j.error?.message || "Link không hợp lệ hoặc hết hạn.");
      })
      .catch(() => setError("Lỗi kết nối."));
  }, [token]);

  async function respond(action: "ACCEPT" | "REJECT") {
    setSubmitting(true);
    setError(null);
    const r = await fetch(`/api/artisan/orders/${token}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        action === "ACCEPT"
          ? {
              action: "ACCEPT",
              quotedPrice: Number(quotedPrice),
              leadDays: Number(leadDays),
            }
          : {
              action: "REJECT",
              rejectReason: rejectReason || "Xưởng đang bận lịch đan khác.",
            }
      ),
    });
    const j = await r.json();
    setSubmitting(false);
    if (j.success) {
      setDoneMsg(
        action === "ACCEPT"
          ? "ĐÃ XÁC NHẬN NHẬN LÀM! Ban quản lý sẽ báo khách ngay."
          : "Đã báo bận về cho Ban quản lý."
      );
    } else {
      setError(j.error?.message || "Chưa gửi được phản hồi.");
    }
  }

  return (
    <main className="min-h-screen bg-[#FFFFFF] px-4 py-6 text-[#1A1410]">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="rounded-2xl border-2 border-[#1A1410] bg-[#FAF8F2] p-5">
          <div className="text-base font-bold uppercase tracking-wide text-[#8B261D]">
            PHIẾU LÀM VIỆC NGHỆ NHÂN ĐỒNG THỊNH
          </div>
          {order?.assignedWorkshop && (
            <h1 className="mt-1 text-2xl font-extrabold">
              Cô/Chú: {order.assignedWorkshop.artisanName} ({order.assignedWorkshop.name})
            </h1>
          )}
        </div>

        {error && (
          <div className="rounded-xl border-2 border-[#8B261D] bg-[#8B261D]/10 p-4 text-lg font-bold text-[#8B261D]">
            {error}
          </div>
        )}

        {doneMsg && (
          <div className="rounded-2xl border-2 border-[#2E5E2E] bg-[#2E5E2E]/10 p-6 text-xl font-extrabold text-[#2E5E2E]">
            {doneMsg}
          </div>
        )}

        {order && !doneMsg && (
          <div className="space-y-5">
            {order.items.map((it, idx) => (
              <div
                key={idx}
                className="space-y-4 rounded-2xl border-2 border-[#1A1410] bg-[#FAF8F2] p-5"
              >
                <div className="text-2xl font-extrabold text-[#8B261D]">
                  KÍCH THƯỚC: {it.design.widthCm} × {it.design.heightCm} CM
                </div>
                <div className="text-xl font-bold">
                  Số nan: {it.design.slatCount} nan · Chỉ dọc:{" "}
                  {it.design.stitchCols} cột · Số lượng: {it.quantity} tấm
                </div>

                <div className="flex flex-wrap gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => setShowGrid((v) => !v)}
                    className={`rounded-xl border-2 px-3.5 py-2 text-base font-extrabold ${
                      showGrid
                        ? "border-[#8B261D] bg-[#8B261D] text-white"
                        : "border-[#1A1410] bg-white text-[#1A1410]"
                    }`}
                  >
                    {showGrid ? "Đang bật Lưới Can (6×8)" : "Bật Lưới Can Tỷ Lệ"}
                  </button>
                  <button
                    type="button"
                    onClick={() => extractTracingStencil(it.design.proceduralPreviewUrl)}
                    className="rounded-xl border-2 border-[#1A1410] bg-white px-3.5 py-2 text-base font-extrabold text-[#1A1410] hover:bg-[#ECE5D5]"
                  >
                    Tạo Bản Rập Nét (Đen Trắng)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl border-2 border-[#2E5E2E] bg-[#2E5E2E] px-3.5 py-2 text-base font-extrabold text-white"
                  >
                    In Phiếu & Bản Rập
                  </button>
                </div>

                <div className="relative overflow-hidden rounded-xl border-2 border-[#1A1410]/30 bg-white">
                  <img
                    src={stencilUrl || it.design.proceduralPreviewUrl}
                    alt="Ảnh mẫu rập"
                    className="w-full"
                  />
                  {showGrid && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-6 grid-rows-8"
                    >
                      {Array.from({ length: 48 }).map((_, cellIdx) => {
                        const row = Math.floor(cellIdx / 6) + 1;
                        const col = String.fromCharCode(65 + (cellIdx % 6));
                        return (
                          <div
                            key={cellIdx}
                            className="border border-[#8B261D]/35 p-0.5 text-[10px] font-bold text-[#8B261D]/75"
                          >
                            {col}{row}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {stencilUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-sm font-bold print:hidden">
                    <span>Đang xem Bản Rập Nét Đen Trắng (dễ in giấy để can lên mành).</span>
                    <div className="flex gap-2">
                      <a
                        href={stencilUrl}
                        download={`ban-rap-${order.orderCode}.png`}
                        className="rounded-lg bg-[#1A1410] px-3 py-1.5 text-white"
                      >
                        Tải ảnh rập PNG
                      </a>
                      <button
                        type="button"
                        onClick={() => setStencilUrl(null)}
                        className="rounded-lg border border-black/30 px-3 py-1.5"
                      >
                        Xem lại bản màu
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2 text-lg">
                  <div className="font-extrabold">CHIA NAN TỪ TRÊN XUỐNG:</div>
                  {Array.isArray(it.design.slatRleJson) &&
                    it.design.slatRleJson.map((r, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 rounded-lg bg-white p-2 font-bold"
                      >
                        <span
                          className="h-6 w-6 rounded border border-black"
                          style={{ backgroundColor: r.hex }}
                        />
                        <span>
                          Nan {r.fromSlat}–{r.toSlat} ({r.count} nan):{" "}
                          {r.colorName}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            ))}

            {order.customerNote && (
              <div className="rounded-xl border-2 border-[#1A1410]/30 p-4 text-lg font-semibold">
                Ghi chú khách: {order.customerNote}
              </div>
            )}

            <div className="space-y-4 rounded-2xl border-2 border-[#1A1410] bg-[#FAF8F2] p-5">
              <label className="block text-lg font-extrabold">
                Giá công cô chú nhận làm (VNĐ):
                <input
                  type="number"
                  step="5000"
                  value={quotedPrice}
                  onChange={(e) => setQuotedPrice(e.target.value)}
                  className="mt-2 w-full rounded-xl border-2 border-[#1A1410] bg-white px-4 py-3 text-2xl font-extrabold"
                />
              </label>

              <label className="block text-lg font-extrabold">
                Số ngày làm xong dự kiến:
                <input
                  type="number"
                  value={leadDays}
                  onChange={(e) => setLeadDays(e.target.value)}
                  className="mt-2 w-full rounded-xl border-2 border-[#1A1410] bg-white px-4 py-3 text-2xl font-extrabold"
                />
              </label>

              <button
                type="button"
                disabled={submitting}
                onClick={() => respond("ACCEPT")}
                className="min-h-[60px] w-full rounded-2xl bg-[#2E5E2E] px-6 py-4 text-xl font-extrabold text-white shadow-lg"
              >
                NHẬN LÀM TẤM NÀY
              </button>

              <div className="border-t border-black/15 pt-4">
                <input
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Nếu bận, ghi ngắn gọn lý do..."
                  className="mb-3 w-full rounded-xl border border-black/30 bg-white px-3 py-2 text-base"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => respond("REJECT")}
                  className="min-h-[56px] w-full rounded-2xl bg-[#8B261D] px-6 py-3.5 text-lg font-extrabold text-white"
                >
                  BẬN / KHÔNG LÀM ĐƯỢC
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
