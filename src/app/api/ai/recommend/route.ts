import { NextRequest } from "next/server";
import { z } from "zod";
import {
  ok,
  fail,
  getClientIp,
  hashIp,
  readOrGenerateGuestSession,
  attachGuestCookie,
} from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { ModerationService } from "@/server/services/moderation.service";
import { GeminiAiService } from "@/server/services/gemini-ai.service";

const reqSchema = z.object({
  prompt: z.string().trim().min(4, "Hãy mô tả ngắn gọn không gian hoặc mong muốn của bạn."),
});

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(`ai_rec:${ipHash}`, 20, 3600);
  if (!rate.allowed) {
    return fail(
      "RATE_LIMITED",
      "Bạn đã hỏi cố vấn AI quá nhiều lần trong 1 giờ. Vui lòng thử lại sau.",
      429,
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = reqSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Mô tả yêu cầu chưa hợp lệ.",
      400
    );
  }

  const mod = await ModerationService.assertCleanTexts([parsed.data.prompt]);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }

  const { guestSessionId, isNew } = readOrGenerateGuestSession(req);
  const result = await GeminiAiService.recommendBlindDesign({
    promptText: parsed.data.prompt,
    guestSessionId,
  });

  const res = ok({
    logId: result.logId,
    usedExamplesCount: result.usedExamplesCount,
    recommendation: result.recommendation,
  });
  if (isNew) attachGuestCookie(res, guestSessionId);
  return res;
}
