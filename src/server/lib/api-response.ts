import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiErrorPayload | null;
}

export function ok<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json<ApiResponse<T>>(
    { success: true, data, error: null },
    { status, headers }
  );
}

export function fail(
  code: string,
  message: string,
  status = 400,
  details?: unknown,
  headers?: HeadersInit
) {
  return NextResponse.json<ApiResponse<null>>(
    { success: false, data: null, error: { code, message, details } },
    { status, headers }
  );
}

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function hashIp(ip: string): string {
  const salt = process.env.RATE_LIMIT_SALT || process.env.JWT_SECRET || "ip-hash-runtime";
  return crypto.createHash("sha256").update(`${ip}:${salt}`).digest("hex");
}

export const GUEST_COOKIE_NAME = "manhco_guest_sid";

export function readOrGenerateGuestSession(req: NextRequest): {
  guestSessionId: string;
  isNew: boolean;
} {
  const existing = req.cookies.get(GUEST_COOKIE_NAME)?.value;
  if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) {
    return { guestSessionId: existing, isNew: false };
  }
  return { guestSessionId: `gs_${crypto.randomUUID()}`, isNew: true };
}

export function attachGuestCookie(res: NextResponse, guestSessionId: string) {
  const isHttps =
    process.env.FORCE_HTTPS_COOKIE === "true" ||
    (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://");
  res.cookies.set(GUEST_COOKIE_NAME, guestSessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return res;
}
