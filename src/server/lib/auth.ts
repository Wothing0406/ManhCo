import { SignJWT, jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "manhco_admin_token";

export interface AdminJwtPayload {
  userId: string;
  email: string;
  fullName: string;
  role: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error("Server misconfigured: JWT_SECRET must be set (>= 16 chars).");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(payload: AdminJwtPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    fullName: payload.fullName,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecretKey());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.role === "string"
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        fullName:
          typeof payload.fullName === "string" ? payload.fullName : "Admin",
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function requireAdmin(
  req: NextRequest
): Promise<AdminJwtPayload | null> {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

function shouldUseSecureCookie(): boolean {
  if (process.env.FORCE_HTTPS_COOKIE === "true") return true;
  return (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://");
}

export function setAdminCookie(res: NextResponse, token: string) {
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export function clearAdminCookie(res: NextResponse) {
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 0,
  });
}

export function hashMagicToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateMagicToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString("hex");
  return { raw, hash: hashMagicToken(raw) };
}
