import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail } from "@/server/lib/api-response";
import { ModerationService } from "@/server/services/moderation.service";

const refineSchema = z.object({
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
  const refinedStrokes = d.strokes.map((st) => ({
    ...st,
    points: smoothChaikinPoints(st.points, 2),
    size: Math.max(3, Math.min(8, Math.round(st.size * 1.15))),
  }));

  // Ensure crisp readability contrast against selected herbal slat dye
  const isDarkIndigo = d.baseColor === "INDIGO_HERBAL";
  const safeInk = isDarkIndigo ? "#F4F1EA" : "#8B261D";
  const refinedTextLayer = {
    ...d.textLayer,
    fontId:
      d.textLayer.fontId === "bevietnam" ? "charm" : d.textLayer.fontId,
    color:
      isDarkIndigo &&
      (d.textLayer.color === "#2D1F16" || d.textLayer.color === "#3B4D4B")
        ? "#F4F1EA"
        : d.textLayer.color || safeInk,
    outline: true,
    hasSealStamp: true,
    xPct: 50,
    yPct: d.hasMotif ? 76 : 50,
  };

  return ok({
    refinedStrokes,
    refinedTextLayer,
    recommendedBandStyle: "double",
    recommendedBandColor:
      d.baseColor === "GOLD_HIGHLIGHT" ? "YOUNG_PALM" : "GOLD_HIGHLIGHT",
    recommendedAttachments: [
      "hemp_rope_hanger",
      "bottom_tassels",
      "wooden_qr_tag",
    ],
    summaryNote:
      "AI Tinh Chỉnh đã làm mượt nét vẽ tay theo đường cong Chaikin, căn chữ cân đối giữa khoang chỉ dọc, bật tương phản viền sáng & ấn triện Đồng Thịnh.",
  });
}
