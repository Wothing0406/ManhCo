import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const ADMIN_COOKIE_NAME = "manhco_admin_token";

function getSecretKey(): Uint8Array | null {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

async function hasValidAdminCookie(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const key = getSecretKey();
  if (!token || !key) return false;
  try {
    const { payload } = await jwtVerify(token, key);
    return (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.role === "string"
    );
  } catch {
    return false;
  }
}

function isSameOriginMutation(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(method)) return true;

  const origin = req.headers.get("origin");
  if (!origin) return true; // allow server-to-server / curl without spoofed Origin

  try {
    const originHost = new URL(origin).host;
    const reqHost = req.headers.get("host") || req.nextUrl.host;
    const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;
    const configuredHost = configuredUrl ? new URL(configuredUrl).host : null;
    return originHost === reqHost || (configuredHost !== null && originHost === configuredHost);
  } catch {
    return false;
  }
}

function withNoIndexHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "same-origin");
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Hide predictable /admin path from public browsing/scanners when enabled
  if (
    (pathname === "/admin" || pathname.startsWith("/admin/")) &&
    process.env.HIDE_PUBLIC_ADMIN !== "false"
  ) {
    return withNoIndexHeaders(
      NextResponse.rewrite(new URL("/__not_found_admin_hidden", req.url), {
        status: 404,
      })
    );
  }

  // 2. Same-Origin CSRF guard on API state-changing requests
  if (pathname.startsWith("/api/")) {
    if (!isSameOriginMutation(req)) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: "CSRF_FORBIDDEN",
            message: "Yêu cầu bị từ chối vì sai nguồn Origin.",
          },
        },
        { status: 403 }
      );
    }
    const res = NextResponse.next();
    if (pathname.startsWith("/api/admin/")) {
      return withNoIndexHeaders(res);
    }
    return res;
  }

  // 3. Enforce authentication & noindex on isolated private Admin portal (/quan-ly-noi-bo/**)
  if (pathname === "/quan-ly-noi-bo" || pathname.startsWith("/quan-ly-noi-bo/")) {
    const isLoginPage = pathname === "/quan-ly-noi-bo/dang-nhap";
    const authenticated = await hasValidAdminCookie(req);

    if (!isLoginPage && !authenticated) {
      const loginUrl = new URL("/quan-ly-noi-bo/dang-nhap", req.url);
      return withNoIndexHeaders(NextResponse.redirect(loginUrl));
    }

    if (isLoginPage && authenticated) {
      const homeUrl = new URL("/quan-ly-noi-bo", req.url);
      return withNoIndexHeaders(NextResponse.redirect(homeUrl));
    }

    return withNoIndexHeaders(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/quan-ly-noi-bo",
    "/quan-ly-noi-bo/:path*",
    "/api/:path*",
  ],
};
