import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";

export async function GET(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `health:${ipHash}`,
    60,
    60
  );
  if (!rate.allowed) {
    return fail(
      "RATE_LIMITED",
      "Quá nhiều yêu cầu kiểm tra hệ thống. Vui lòng thử lại sau.",
      429,
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return fail(
      "DB_UNAVAILABLE",
      "Không thể kết nối cơ sở dữ liệu PostgreSQL.",
      503,
      err instanceof Error ? err.message : undefined
    );
  }
}
