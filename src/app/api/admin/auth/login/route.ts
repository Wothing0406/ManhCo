import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { signAdminToken, setAdminCookie } from "@/server/lib/auth";
import { RateLimitService } from "@/server/services/rate-limit.service";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `admin_login:${ipHash}`,
    8,
    900
  );
  if (!rate.allowed) {
    return fail(
      "RATE_LIMITED",
      "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.",
      429,
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload không hợp lệ.", 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Email hoặc mật khẩu chưa hợp lệ.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.trim().toLowerCase() },
  });
  if (!user) {
    return fail("INVALID_CREDENTIALS", "Sai email hoặc mật khẩu.", 401);
  }

  const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!match) {
    return fail("INVALID_CREDENTIALS", "Sai email hoặc mật khẩu.", 401);
  }

  const token = await signAdminToken({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });

  const res = ok({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
  });
  setAdminCookie(res, token);
  return res;
}
