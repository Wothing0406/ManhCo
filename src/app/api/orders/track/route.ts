import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";

export async function GET(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `track:${ipHash}`,
    20,
    900
  );
  if (!rate.allowed) {
    return fail(
      "RATE_LIMITED",
      "Bạn đã tra cứu quá nhiều lần. Vui lòng thử lại sau ít phút.",
      429,
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  const code = req.nextUrl.searchParams.get("code")?.trim();
  const phoneLast4 = req.nextUrl.searchParams.get("phone_last4")?.trim();
  if (!code || !phoneLast4 || !/^\d{4}$/.test(phoneLast4)) {
    return fail(
      "INVALID_QUERY",
      "Vui lòng nhập đúng Mã đơn (vd MC-261128-1234) và 4 số cuối SĐT.",
      400
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderCode: code },
    include: {
      items: { include: { design: true, digitalPassport: true } },
      events: { orderBy: { createdAt: "asc" } },
      assignedWorkshop: {
        select: {
          id: true,
          slug: true,
          name: true,
          artisanName: true,
          commune: true,
          craftYears: true,
          ratingAvg: true,
        },
      },
      preferredWorkshop: {
        select: {
          id: true,
          slug: true,
          name: true,
          artisanName: true,
        },
      },
      review: true,
    },
  });

  if (!order || !order.customerPhone.endsWith(phoneLast4)) {
    return fail(
      "ORDER_NOT_FOUND",
      "Không tìm thấy đơn hàng khớp với mã đơn và 4 số cuối SĐT.",
      404
    );
  }

  return ok({ order });
}
