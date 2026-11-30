import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { buildOrderInvoiceHtml } from "@/server/services/notification.service";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const settings = await prisma.systemSetting.findMany();
  const mapped: Record<string, unknown> = {};
  for (const s of settings) {
    if (s.key === "gmail_notify" && s.valueJson && typeof s.valueJson === "object" && !Array.isArray(s.valueJson)) {
      const v = s.valueJson as Record<string, unknown>;
      mapped[s.key] = {
        ...v,
        hasPassword: Boolean(v.smtpPass),
        smtpPass: "",
      };
    } else {
      mapped[s.key] = s.valueJson;
    }
  }
  return ok({ settings: mapped });
}

const patchSchema = z.object({
  key: z.enum([
    "origin_hub",
    "loom_limits",
    "shipping_rates",
    "pricing_configs",
    "blocked_words",
    "gmail_notify",
  ]),
  valueJson: z.record(z.unknown()),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Cấu hình hệ thống chưa hợp lệ.", 400);
  }

  let nextValue = { ...parsed.data.valueJson };
  if (parsed.data.key === "gmail_notify" && !String(nextValue.smtpPass || "").trim()) {
    const existing = await prisma.systemSetting.findUnique({ where: { key: "gmail_notify" } });
    const oldPass =
      existing?.valueJson && typeof existing.valueJson === "object" && !Array.isArray(existing.valueJson)
        ? (existing.valueJson as Record<string, unknown>).smtpPass
        : "";
    if (oldPass) {
      nextValue = { ...nextValue, smtpPass: oldPass };
    }
  }

  const updated = await prisma.systemSetting.upsert({
    where: { key: parsed.data.key },
    update: { valueJson: nextValue as object },
    create: {
      key: parsed.data.key,
      valueJson: nextValue as object,
    },
  });
  return ok({
    setting: {
      key: updated.key,
      updatedAt: updated.updatedAt,
    },
  });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const body = (await req.json().catch(() => null)) as { testTo?: string } | null;
  const to = body?.testTo?.trim();
  if (!to || !to.includes("@")) {
    return fail("VALIDATION_ERROR", "Nhập địa chỉ Gmail nhận thư thử nghiệm.", 400);
  }

  const row = await prisma.systemSetting.findUnique({ where: { key: "gmail_notify" } });
  const cfg = (row?.valueJson as Record<string, unknown> | null) || {};
  const pyUrl = (process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8010").replace(/\/$/, "");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://manhco-dongthinh.vercel.app";
  const sampleHtml = buildOrderInvoiceHtml({
    orderCode: "MC-MAU-2026",
    customerName: "Nguyễn Minh Anh (Mẫu thử)",
    customerPhone: "0988 123 456",
    itemsCount: 2,
    fulfillmentLabel: "Gửi ship tận nơi",
    addressSummary: "Phường Hoàng Văn Thụ, TP. Thái Nguyên",
    workshopName: "Xưởng Nghệ Nhân Làng Bầng",
    estimatedCraftPrice: 780000,
    trackUrl: `${appUrl}/track`,
  });

  try {
    const r = await fetch(`${pyUrl}/api/notifications/send-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
      },
      body: JSON.stringify({
        to,
        subject: "[Mành Cọ Đồng Thịnh] Hoá đơn mẫu #MC-MAU-2026",
        textBody:
          "Hệ thống Mành Cọ Phygital Đồng Thịnh đã kết nối gửi Gmail thành công. Mã đơn mẫu: #MC-MAU-2026 | Giá tham khảo: 780.000 đ.",
        htmlBody: sampleHtml,
        smtpHost: String(cfg.smtpHost || process.env.SMTP_HOST || "smtp.gmail.com"),
        smtpPort: Number(cfg.smtpPort || process.env.SMTP_PORT || 587),
        smtpUser: String(cfg.smtpUser || process.env.SMTP_USER || ""),
        smtpPass: String(cfg.smtpPass || process.env.SMTP_PASS || ""),
      }),
    });
    const j = (await r.json()) as { success?: boolean; error?: { message?: string } };
    if (!j.success) {
      return fail("SMTP_FAILED", j.error?.message || "Gửi Gmail thất bại.", 400);
    }
    return ok({ sentTo: to });
  } catch {
    return fail("BACKEND_UNREACHABLE", "Không gọi được dịch vụ Python SMTP.", 502);
  }
}
