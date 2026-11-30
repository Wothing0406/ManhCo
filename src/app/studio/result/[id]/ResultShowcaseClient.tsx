"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatVnd, SlatRun } from "@/lib/domain";
import {
  Download,
  ShoppingBag,
  RotateCcw,
  Box,
  Image as ImageIcon,
  CheckCircle2,
  Layers,
} from "lucide-react";

const PalmBlindR3FScene = dynamic(
  () =>
    import("@/components/three/PalmBlindR3FScene").then(
      (m) => m.PalmBlindR3FScene
    ),
  { ssr: false }
);

export interface ResultDesignDto {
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
  slatRleJson: SlatRun[];
  canvasStateJson: {
    woodRailHex?: string;
    attachments?: string[];
    textLayers?: { text?: string }[];
  };
}

export function ResultShowcaseClient({ design }: { design: ResultDesignDto }) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const runs = Array.isArray(design.slatRleJson) ? design.slatRleJson : [];
  const att = Array.isArray(design.canvasStateJson?.attachments)
    ? design.canvasStateJson.attachments
    : [];

  async function handleOrderNow() {
    setAdding(true);
    setErr(null);
    try {
      const r = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          designId: design.id,
          quantity: 1,
          itemNote: design.canvasStateJson?.textLayers?.[0]?.text
            ? `Chữ: ${design.canvasStateJson.textLayers[0].text}`
            : undefined,
        }),
      });
      const j = await r.json();
      if (!j.success) {
        setErr(j.error?.message || "Chưa thể thêm vào giỏ.");
        setAdding(false);
        return;
      }
      router.push("/cart");
    } catch {
      setErr("Lỗi kết nối khi thêm giỏ hàng.");
      setAdding(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-ink-wood/15 pb-5">
        <div>
          <p className="text-sm font-semibold text-palm-deep">
            <CheckCircle2 className="mr-1.5 inline h-4 w-4" />
            Bản thiết kế đã được lưu vào hệ thống
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-wood">
            Thành Phẩm Mành Cọ {design.widthCm} × {design.heightCm} cm
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={design.proceduralPreviewUrl}
            download={`manh-co-dong-thinh-${design.widthCm}x${design.heightCm}.png`}
            className="inline-flex items-center gap-2 rounded-md border border-ink-wood/25 bg-paper px-4 py-2.5 text-sm font-semibold text-ink-wood hover:bg-linen"
          >
            <Download className="h-4 w-4 text-seal-red" />
            Tải ảnh thành phẩm (PNG)
          </a>

          <Link
            href="/studio"
            className="inline-flex items-center gap-2 rounded-md border border-ink-wood/25 bg-linen px-4 py-2.5 text-sm font-semibold text-ink-wood hover:bg-palm-gold/30"
          >
            <RotateCcw className="h-4 w-4" />
            Thiết kế mẫu khác
          </Link>

          <button
            type="button"
            disabled={adding}
            onClick={handleOrderNow}
            className="inline-flex items-center gap-2 rounded-md bg-seal-red px-6 py-2.5 text-sm font-bold text-paper hover:bg-ink-wood disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" />
            {adding ? "Đang chuyển…" : "Mua hàng / Đặt xưởng làm"}
          </button>
        </div>
      </div>

      {err && (
        <div className="mb-4 rounded-md bg-seal-red/10 p-3 text-sm text-seal-red">
          {err}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Artwork Preview 2D / 3D Switch */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-semibold ${
                viewMode === "2d"
                  ? "bg-ink-wood text-paper"
                  : "border border-ink-wood/20 bg-paper text-ink-wood"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" /> Ảnh rập PNG 2D
            </button>
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-semibold ${
                viewMode === "3d"
                  ? "bg-seal-red text-paper"
                  : "border border-ink-wood/20 bg-paper text-ink-wood"
              }`}
            >
              <Box className="h-3.5 w-3.5" /> Xem mô hình WebGL 3D xoay 360°
            </button>
          </div>

          <div className="flex min-h-[460px] items-center justify-center rounded-lg border border-ink-wood/15 bg-linen p-4">
            {viewMode === "2d" ? (
              <img
                src={design.proceduralPreviewUrl}
                alt={`Thành phẩm mành cọ ${design.widthCm}x${design.heightCm}cm`}
                className="max-h-[540px] w-auto rounded shadow-heritage"
              />
            ) : (
              <PalmBlindR3FScene
                textureUrl={design.proceduralPreviewUrl}
                aspectRatio={design.heightCm / design.widthCm}
                sunlightBoost={true}
                autoSway={false}
                showTassels={att.includes("bottom_tassels")}
                showChimes={att.includes("bamboo_chimes")}
                showBrocade={att.includes("brocade_border")}
                showQrTag={att.includes("wooden_qr_tag")}
              />
            )}
          </div>
        </div>

        {/* Artisan RLE Specs & Purchase Summary */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-lg border border-ink-wood/15 bg-paper p-6">
            <div className="text-xs font-semibold text-ink-earth">
              Giá mẫu tham khảo (chờ nghệ nhân báo giá thật)
            </div>
            <div className="mt-1 font-display text-3xl font-bold tabular-nums text-seal-red">
              ~{formatVnd(design.estimatedCraftPrice)}
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-ink-wood/10 pt-4 text-sm">
              <div>
                <dt className="text-xs text-ink-earth">Kích thước</dt>
                <dd className="font-bold tabular-nums text-ink-wood">
                  {design.widthCm} × {design.heightCm} cm
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-earth">Cấu tạo nan &amp; chỉ</dt>
                <dd className="font-bold tabular-nums text-ink-wood">
                  {design.slatCount} nan / {design.stitchCols} cột chỉ
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-ink-wood/15 bg-paper p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
              <Layers className="h-4 w-4 text-seal-red" />
              Bảng chia nan đan gửi xưởng (RLE)
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {runs.map((run) => (
                <div
                  key={`${run.fromSlat}-${run.toSlat}`}
                  className="flex items-center gap-2.5 rounded bg-linen/70 px-3 py-2"
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-sm border border-ink-wood/30"
                    style={{ backgroundColor: run.hex }}
                  />
                  <span className="font-semibold text-ink-wood tabular-nums">
                    Nan {run.fromSlat}–{run.toSlat} ({run.count} nan):
                  </span>
                  <span className="text-ink-earth">{run.colorName}</span>
                </div>
              ))}
            </div>
          </div>

          {design.cameraMockupUrl && (
            <div className="rounded-lg border border-ink-wood/15 bg-paper p-4">
              <div className="mb-2 text-xs font-bold text-ink-wood">
                Ảnh ướm thực tế đã chụp
              </div>
              <img
                src={design.cameraMockupUrl}
                alt="Ảnh ướm lên tường"
                className="w-full rounded object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
