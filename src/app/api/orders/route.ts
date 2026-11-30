import { NextRequest } from "next/server";
import {
  ok,
  fail,
  getClientIp,
  hashIp,
  readOrGenerateGuestSession,
  attachGuestCookie,
} from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { createOrderSchema, normalizeVnPhone } from "@/lib/validators";
import { OrderService } from "@/server/services/order.service";
import { ModerationService } from "@/server/services/moderation.service";
import { verifyHumanChallenge } from "@/server/lib/human-challenge";
import { prisma } from "@/server/lib/prisma";

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const ipRate = await RateLimitService.checkAndConsume(
    `orders_ip:${ipHash}`,
    5,
    3600
  );
  if (!ipRate.allowed) {
    // Auto-block repeat flooders trying >8 requests/hour into blocked_contacts
    const floodCheck = await RateLimitService.checkAndConsume(
      `orders_ip_flood:${ipHash}`,
      3,
      3600
    );
    if (!floodCheck.allowed) {
      const sysAdmin = await prisma.user.findFirst({
        where: { role: "ADMIN" },
        select: { id: true },
      });
      if (sysAdmin) {
        await prisma.blockedContact
          .upsert({
            where: { value: ipHash },
            update: { reason: "Hệ thống tự động chặn IP nghi spam đơn ảo liên tục." },
            create: {
              type: "IP_HASH",
              value: ipHash,
              reason: "Hệ thống tự động chặn IP nghi spam đơn ảo liên tục.",
              blockedBy: sysAdmin.id,
            },
          })
          .catch(() => {});
      }
    }
    return fail(
      "RATE_LIMITED",
      "Bạn đã gửi quá nhiều đơn trong 1 giờ. Vui lòng thử lại sau.",
      429,
      undefined,
      { "Retry-After": String(ipRate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Dữ liệu đơn hàng không phải JSON.", 400);
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Thông tin đặt hàng chưa hợp lệ.",
      400,
      parsed.error.flatten()
    );
  }

  const input = parsed.data;
  const mod = await ModerationService.assertCleanTexts([
    input.customerName,
    input.customerNote,
    input.shippingAddressDetail,
  ]);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }
  if (input.formOpenedAt && Date.now() - input.formOpenedAt < 1800) {
    return fail("SUSPECTED_BOT", "Thao tác quá nhanh, vui lòng kiểm tra lại.", 422);
  }

  const challengeCheck = verifyHumanChallenge(
    input.humanChallengeToken,
    input.humanAnswer
  );
  if (!challengeCheck.ok) {
    return fail(
      "BOT_CHALLENGE_FAILED",
      challengeCheck.reason || "Xác minh chống spam không hợp lệ.",
      422
    );
  }

  const phone = normalizeVnPhone(input.customerPhone);
  const phoneRate = await RateLimitService.checkAndConsume(
    `orders_phone:${phone}`,
    3,
    3600
  );
  if (!phoneRate.allowed) {
    return fail(
      "PHONE_RATE_LIMITED",
      "Số điện thoại này vừa gửi nhiều yêu cầu liên tiếp. Vui lòng chờ giây lát.",
      429,
      undefined,
      { "Retry-After": String(phoneRate.retryAfterSeconds) }
    );
  }

  const { guestSessionId, isNew } = readOrGenerateGuestSession(req);
  const result = await OrderService.createOrder({
    guestSessionId,
    ipHash,
    ...input,
    customerEmail: input.customerEmail || undefined,
  });

  if (result.error) {
    return fail(result.error.code, result.error.message, result.error.status);
  }

  const res = ok(
    {
      order: result.data,
      pricingLabel: "Giá mẫu tham khảo — Admin và cô chú nghệ nhân sẽ liên hệ báo giá chính xác.",
    },
    result.status
  );
  if (isNew) attachGuestCookie(res, guestSessionId);
  return res;
}
