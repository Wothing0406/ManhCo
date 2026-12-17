"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatVnd, SlatRun } from "@/lib/domain";
import { renderWovenSurfaceFromDesign } from "@/lib/showcase-texture";
import {
  Download,
  ShoppingBag,
  RotateCcw,
  Box,
  Image as ImageIcon,
  CheckCircle2,
  Layers,
  Sparkles,
  Heart,
  Share2,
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
    assemblyMode?: "DIY_KIT" | "PRE_ASSEMBLED";
    textLayers?: Array<{
      text?: string;
      fontId?: "charm" | "dancing" | "playfair" | "cormorant" | "bevietnam";
      color?: string;
      xPct?: number;
      yPct?: number;
      fontSize?: number;
      rotationDeg?: number;
      orientation?: "vertical" | "horizontal";
      outline?: boolean;
      foamexCut?: boolean;
      hasSealStamp?: boolean;
    }>;
    motifs?: Array<{
      id?: string;
      svgUrl?: string;
      name?: string;
      color?: string;
      xPct?: number;
      yPct?: number;
      scalePct?: number;
      rotationDeg?: number;
      physicalWidthCm?: number;
    }>;
  };
}

export function ResultShowcaseClient({ design }: { design: ResultDesignDto }) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [aiRevisePrompt, setAiRevisePrompt] = useState("");
  const [savedMemoryMsg, setSavedMemoryMsg] = useState<string | null>(null);
  const [wovenSurfaceUrl, setWovenSurfaceUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    renderWovenSurfaceFromDesign({
      widthCm: design.widthCm,
      heightCm: design.heightCm,
      slatRleJson: design.slatRleJson,
      stitchCols: design.stitchCols,
    }).then((url) => {
      if (!cancelled && url) setWovenSurfaceUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [design.widthCm, design.heightCm, design.slatRleJson, design.stitchCols]);

  function handleSaveMemory() {
    try {
      const key = "manhco_saved_memories_v1";
      const prev = JSON.parse(localStorage.getItem(key) || "[]") as Array<{
        id: string;
        size: string;
        url: string;
        savedAt: string;
      }>;
      const next = [
        {
          id: design.id,
          size: `${design.widthCm}x${design.heightCm}cm`,
          url: window.location.href,
          savedAt: new Date().toISOString(),
        },
        ...prev.filter((x) => x.id !== design.id),
      ].slice(0, 20);
      localStorage.setItem(key, JSON.stringify(next));
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      setSavedMemoryMsg("Đã lưu tác phẩm vào Bộ sưu tập kỷ niệm & sao chép link chia sẻ!");
    } catch {
      setSavedMemoryMsg("Đã sao chép đường dẫn tác phẩm để lưu giữ kỷ niệm.");
    }
  }

  function handleReviseWithAi(e: React.FormEvent) {
    e.preventDefault();
    const q = aiRevisePrompt.trim();
    const target = q
      ? `/studio?designId=${encodeURIComponent(design.id)}&aiPrompt=${encodeURIComponent(q)}`
      : `/studio?designId=${encodeURIComponent(design.id)}`;
    router.push(target);
  }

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

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={design.proceduralPreviewUrl}
            download={`manh-co-dong-thinh-${design.widthCm}x${design.heightCm}.png`}
            className="inline-flex items-center gap-2 rounded-md border border-ink-wood/25 bg-paper px-3.5 py-2 text-xs font-semibold text-ink-wood hover:bg-linen sm:text-sm"
          >
            <Download className="h-4 w-4 text-seal-red" />
            Tải ảnh (PNG)
          </a>

          <button
            type="button"
            onClick={handleSaveMemory}
            className="inline-flex items-center gap-1.5 rounded-md border border-palm-deep/35 bg-palm-green/15 px-3.5 py-2 text-xs font-semibold text-palm-deep hover:bg-palm-green/25 sm:text-sm"
          >
            <Heart className="h-4 w-4" />
            Lưu giữ kỷ niệm
          </button>

          <Link
            href={`/studio?designId=${encodeURIComponent(design.id)}`}
            className="inline-flex items-center gap-2 rounded-md border border-ink-wood/25 bg-linen px-3.5 py-2 text-xs font-semibold text-ink-wood hover:bg-palm-gold/30 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            Chỉnh lại trong Studio
          </Link>

          <button
            type="button"
            disabled={adding}
            onClick={handleOrderNow}
            className="inline-flex items-center gap-2 rounded-md bg-seal-red px-5 py-2 text-xs font-bold text-paper hover:bg-ink-wood disabled:opacity-50 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            {adding ? "Đang chuyển…" : "Mua hàng / Đặt xưởng làm"}
          </button>
        </div>
      </div>

      {savedMemoryMsg && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-md border border-palm-deep/30 bg-palm-green/15 px-4 py-2.5 text-xs font-semibold text-palm-deep">
          <span className="flex items-center gap-1.5">
            <Share2 className="h-4 w-4 shrink-0" />
            {savedMemoryMsg}
          </span>
          <a
            href={design.proceduralPreviewUrl}
            download={`ky-niem-manh-co-${design.widthCm}x${design.heightCm}.png`}
            className="underline"
          >
            Tải về máy
          </a>
        </div>
      )}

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
              <ImageIcon className="h-3.5 w-3.5" /> Ảnh mẫu 2D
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
              <Box className="h-3.5 w-3.5" /> Xem mô hình 3D xoay 360°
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
                textureUrl={wovenSurfaceUrl}
                baseSlatHex={design.slatRleJson[0]?.hex || "#8E9663"}
                woodRailHex={design.canvasStateJson?.woodRailHex || "#3D2B1F"}
                stitchCols={design.stitchCols}
                enableZoom={true}
                charms={(design.canvasStateJson?.motifs || [])
                  .filter(
                    (m): m is Required<Pick<typeof m, "svgUrl">> & typeof m =>
                      Boolean(
                        m.svgUrl &&
                          (m.svgUrl.startsWith("/assets/charms/") ||
                            m.color === "ORIGINAL")
                      )
                  )
                  .map((m, idx) => ({
                    id: m.id || `res-charm-${idx}`,
                    svgUrl: m.svgUrl,
                    name: m.name,
                    xPct: m.xPct ?? 50,
                    yPct: m.yPct ?? 50,
                    scalePct: m.scalePct ?? 32,
                    rotationDeg: m.rotationDeg ?? 0,
                  }))}
                textLayers={(design.canvasStateJson?.textLayers || [])
                  .filter((t) => Boolean(t.text && t.text.trim()))
                  .map((t, idx) => ({
                    id: `res-txt-${idx}`,
                    text: t.text || "",
                    fontId: t.fontId || "charm",
                    color: t.color || "#8B261D",
                    xPct: t.xPct ?? 50,
                    yPct: t.yPct ?? 26,
                    fontSizePct: t.fontSize ? Math.max(5.5, Math.min(12, t.fontSize / 5.2)) : 8,
                    rotationDeg: t.rotationDeg ?? 0,
                    orientation: t.orientation || "vertical",
                    foamexCut: t.foamexCut ?? (t.orientation === "horizontal"),
                    hasSealStamp: t.hasSealStamp ?? false,
                  }))}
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
              <div className="col-span-2 rounded-md border border-ink-wood/10 bg-linen/60 px-3 py-2">
                <dt className="text-[11px] text-ink-earth">Phôi mành &amp; Bộ Kit Decor 3D</dt>
                <dd className="font-bold text-ink-wood">
                  {design.canvasStateJson?.assemblyMode === "PRE_ASSEMBLED"
                    ? "Đội ngũ gắn hoàn thiện sẵn phụ kiện nổi 3D trên phôi trơn"
                    : "Bộ Kit Tự Tay Gắn (Phôi trơn + Túi charm 3D + Keo + Hướng dẫn)"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-ink-wood/15 bg-paper p-5">
            <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-ink-wood">
              <Sparkles className="h-4 w-4 text-seal-red" />
              Chưa ưng ý? Nhờ gợi ý chỉnh lại mẫu này
            </h2>
            <p className="mt-1 text-xs text-ink-earth">
              Nhập điều bạn muốn sửa (màu nan, thêm charm 3D, đổi chữ...) để quay lại Studio và chỉnh tiếp trên chính mẫu này.
            </p>
            <form onSubmit={handleReviseWithAi} className="mt-3 flex gap-2">
              <input
                value={aiRevisePrompt}
                onChange={(e) => setAiRevisePrompt(e.target.value)}
                placeholder="VD: Gắn thêm charm hoa sen, đổi chữ sang dọc đỏ son..."
                className="flex-1 rounded-md border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood"
              />
              <button
                type="submit"
                className="shrink-0 rounded-md bg-ink-wood px-3.5 py-2 text-xs font-bold text-paper hover:bg-seal-red"
              >
                Chỉnh tiếp
              </button>
            </form>
          </div>

          <div className="rounded-lg border border-ink-wood/15 bg-paper p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
              <Layers className="h-4 w-4 text-seal-red" />
              Hướng dẫn chia màu nan gửi xưởng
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
