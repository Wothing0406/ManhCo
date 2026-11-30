import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail } from "@/server/lib/api-response";
import { GeminiAiService } from "@/server/services/gemini-ai.service";

const feedbackSchema = z.object({
  logId: z.string().uuid(),
  score: z.union([z.literal(1), z.literal(-1)]),
  appliedToStudio: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Dữ liệu đánh giá chưa hợp lệ.", 400);
  }

  const updated = await GeminiAiService.recordFeedback(parsed.data);
  if (!updated) {
    return fail("NOT_FOUND", "Không tìm thấy phiên gợi ý AI.", 404);
  }

  return ok({ updated });
}
