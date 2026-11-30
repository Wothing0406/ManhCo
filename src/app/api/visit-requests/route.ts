import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { visitRequestSchema } from "@/lib/validators";
import { ModerationService } from "@/server/services/moderation.service";

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `visit:${ipHash}`,
    3,
    3600
  );
  if (!rate.allowed) {
    return fail(
      "RATE_LIMITED",
      "Bạn đã gửi quá nhiều yêu cầu đặt lịch trong 1 giờ. Vui lòng thử lại sau.",
      429,
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Dữ liệu gửi lên không phải JSON hợp lệ.", 400);
  }

  const parsed = visitRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Thông tin đặt lịch chưa hợp lệ.",
      400,
      parsed.error.flatten()
    );
  }

  const v = parsed.data;
  const mod = await ModerationService.assertCleanTexts([v.visitorName, v.note]);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }
  try {
    const created = await prisma.workshopVisitRequest.create({
      data: {
        workshopId: v.workshopId || null,
        visitorName: v.visitorName,
        visitorPhone: v.visitorPhone,
        groupSize: v.groupSize,
        preferredDate: new Date(`${v.preferredDate}T00:00:00Z`),
        note: v.note || null,
      },
    });
    return ok(created, 201);
  } catch (err) {
    return fail(
      "VISIT_CREATE_ERROR",
      "Không thể lưu lịch hẹn trải nghiệm.",
      500,
      err instanceof Error ? err.message : undefined
    );
  }
}
