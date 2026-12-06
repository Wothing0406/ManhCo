import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail } from "@/server/lib/api-response";
import { ModerationService } from "@/server/services/moderation.service";

const refineSchema = z.object({
  widthCm: z.number().min(20).max(250).optional().default(40),
  heightCm: z.number().min(20).max(300).optional().default(60),
  scenicArtworkCode: z.string().optional().default("NONE"),
  motifs: z
    .array(
      z.object({
        id: z.string(),
        code: z.string(),
        svgUrl: z.string(),
        name: z.string(),
        color: z.string(),
        scalePct: z.number(),
        rotationDeg: z.number().optional(),
        xPct: z.number(),
        yPct: z.number(),
      })
    )
    .optional()
    .default([]),
  strokes: z
    .array(
      z.object({
        points: z.array(z.object({ x: z.number(), y: z.number() })),
        color: z.string(),
        size: z.number(),
      })
    )
    .default([]),
  textLayer: z.object({
    text: z.string(),
    fontId: z.string(),
    color: z.string(),
    fontSize: z.number(),
    rotationDeg: z.number().optional(),
    orientation: z.enum(["horizontal", "vertical"]),
    outline: z.boolean(),
    hasSealStamp: z.boolean(),
    xPct: z.number(),
    yPct: z.number(),
  }),
  baseColor: z.string(),
  hasMotif: z.boolean(),
});

/**
 * Chaikin corner-cutting algorithm to transform jagged freehand strokes
 * into smooth calligraphic ink curves (0đ offline-ready, no external paid API).
 */
function smoothChaikinPoints(
  pts: { x: number; y: number }[],
  iterations = 2
): { x: number; y: number }[] {
  if (pts.length < 3) return pts;
  let current = pts;
  for (let it = 0; it < iterations; it++) {
    const next: { x: number; y: number }[] = [current[0]];
    for (let i = 0; i < current.length - 1; i++) {
      const p0 = current[i];
      const p1 = current[i + 1];
      next.push({
        x: 0.75 * p0.x + 0.25 * p1.x,
        y: 0.75 * p0.y + 0.25 * p1.y,
      });
      next.push({
        x: 0.25 * p0.x + 0.75 * p1.x,
        y: 0.25 * p0.y + 0.75 * p1.y,
      });
    }
    next.push(current[current.length - 1]);
    current = next;
  }
  return current;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = refineSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Dữ liệu cần tinh chỉnh chưa hợp lệ.", 400);
  }

  const d = parsed.data;
  const mod = await ModerationService.assertCleanTexts([d.textLayer.text]);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }

  // Smooth freehand strokes and gently recenter if drawn near edge
  const smoothed = d.strokes.map((st) => ({
    ...st,
    points: smoothChaikinPoints(st.points, 2),
    size: Math.max(3, Math.min(8, Math.round(st.size * 1.15))),
  }));
  const allPts = smoothed.flatMap((s) => s.points);
  let refinedStrokes = smoothed;
  if (allPts.length > 0) {
    const minX = Math.min(...allPts.map((p) => p.x));
    const maxX = Math.max(...allPts.map((p) => p.x));
    const minY = Math.min(...allPts.map((p) => p.y));
    const maxY = Math.max(...allPts.map((p) => p.y));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const shiftX = Math.abs(cx - 0.5) > 0.18 ? (0.5 - cx) * 0.7 : 0;
    const shiftY = Math.abs(cy - 0.48) > 0.22 ? (0.48 - cy) * 0.7 : 0;
    if (shiftX !== 0 || shiftY !== 0) {
      refinedStrokes = smoothed.map((st) => ({
        ...st,
        points: st.points.map((p) => ({
          x: Math.max(0.06, Math.min(0.94, p.x + shiftX)),
          y: Math.max(0.06, Math.min(0.94, p.y + shiftY)),
        })),
      }));
    }
  }

  // Balance SVG motifs cleanly so they never overlap calligraphy text
  const hasScenic = d.scenicArtworkCode && d.scenicArtworkCode !== "NONE";
  const hasText = d.textLayer.text.trim().length > 0;
  const refinedMotifs = d.motifs.map((m, idx) => {
    if (d.motifs.length === 1) {
      return {
        ...m,
        xPct: hasScenic ? 20 : 50,
        yPct: hasScenic ? 80 : hasText ? 38 : 48,
        scalePct: hasScenic ? 32 : 46,
        rotationDeg: 0,
      };
    }
    const cols = Math.min(3, d.motifs.length);
    const col = idx % cols;
    const xPct = cols === 2 ? (col === 0 ? 28 : 72) : col === 0 ? 24 : col === 1 ? 50 : 76;
    const yPct = idx < cols ? (hasText ? 34 : 42) : 64;
    return {
      ...m,
      xPct,
      yPct,
      scalePct: 34,
      rotationDeg: 0,
    };
  });

  // Auto-size and place calligraphy text without colliding with center artwork/motifs
  const isDarkIndigo = d.baseColor === "INDIGO_HERBAL";
  const safeInk = isDarkIndigo ? "#F4F1EA" : "#8B261D";
  const idealFontSize = Math.max(26, Math.min(54, Math.round(d.widthCm * 0.65)));
  const shortPhrase = d.textLayer.text.trim().length > 0 && d.textLayer.text.trim().length <= 14;
  const useVerticalLiens = Boolean(hasScenic && shortPhrase);

  const refinedTextLayer = {
    ...d.textLayer,
    fontId:
      d.textLayer.fontId === "bevietnam" ? "charm" : d.textLayer.fontId,
    fontSize: idealFontSize,
    rotationDeg: 0,
    orientation: useVerticalLiens ? ("vertical" as const) : ("horizontal" as const),
    color:
      isDarkIndigo &&
      (d.textLayer.color === "#2D1F16" || d.textLayer.color === "#3B4D4B")
        ? "#F4F1EA"
        : d.textLayer.color || safeInk,
    outline: true,
    hasSealStamp: true,
    xPct: useVerticalLiens ? 82 : 50,
    yPct: useVerticalLiens ? 26 : hasScenic ? 16 : d.motifs.length > 0 || d.hasMotif ? 78 : 50,
  };

  return ok({
    refinedStrokes,
    refinedMotifs,
    refinedTextLayer,
    recommendedBandStyle: hasScenic ? "none" : "double",
    recommendedBandColor:
      d.baseColor === "GOLD_HIGHLIGHT" ? "YOUNG_PALM" : "GOLD_HIGHLIGHT",
    recommendedScenicOpacity: hasScenic ? 90 : undefined,
    recommendedAttachments: [
      "hemp_rope_hanger",
      "bottom_tassels",
      "wooden_qr_tag",
    ],
    summaryNote:
      "AI đã căn chỉnh lại bố cục Bộ Phụ Kiện Decor Nổi 3D & chữ gỗ thư pháp trên nền phôi mành cọ dệt trơn, cân đối tỷ lệ và tránh che khuất nhau.",
  });
}
