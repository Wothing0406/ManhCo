import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import {
  buildAdminOrderAlertHtml,
  buildOrderInvoiceHtml,
  buildWorkshopOrderHtml,
  NotificationService,
} from "@/server/services/notification.service";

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
  const body = (await req.json().catch(() => null)) as {
    testTo?: string;
    templateType?: "CUSTOMER" | "ADMIN" | "WORKSHOP";
  } | null;
  const to = body?.testTo?.trim();
  if (!to || !to.includes("@")) {
    return fail("VALIDATION_ERROR", "Nhập địa chỉ Gmail nhận thư thử nghiệm.", 400);
  }

  const templateType = body?.templateType || "CUSTOMER";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://manhco-dongthinh.vercel.app";

  let subject = "[Mành Cọ Đồng Thịnh] Hoá đơn mẫu khách hàng #MC-MAU-2026";
  let textBody =
    "Mẫu hoá đơn khách hàng #MC-MAU-2026 | Tạm tính: 780.000 đ | Theo dõi tại /track.";
  let htmlBody = "";

  let sampleAttachments:
    | Array<{ filename: string; content: Buffer; contentType: string; cid: string }>
    | undefined;

  if (templateType === "ADMIN" || templateType === "WORKSHOP") {
    try {
      const { ProductionSheetService } = await import("@/server/services/production-sheet.service");
      const pngBuf = await ProductionSheetService.renderZaloSheetPngBuffer({
        orderCode: "MC-MAU-2026",
        workshopName: "Xưởng Nghệ Nhân Làng Bầng",
        artisanName: "Cô Nguyễn Thị Lan",
        customerName: "Nguyễn Minh Anh",
        customerPhone: "0988 123 456",
        widthCm: 80,
        heightCm: 120,
        slatCount: 240,
        stitchCols: 8,
        hasStencil: true,
        slatRuns: [
          { fromSlat: 1, toSlat: 40, count: 40, colorCode: "GOLD_HIGHLIGHT", colorName: "Vàng nắng rơm", hex: "#D6C38B" },
          { fromSlat: 41, toSlat: 200, count: 160, colorCode: "YOUNG_PALM", colorName: "Xanh cọ non", hex: "#7C8456" },
          { fromSlat: 201, toSlat: 240, count: 40, colorCode: "GOLD_HIGHLIGHT", colorName: "Vàng nắng rơm", hex: "#D6C38B" },
        ],
        attachmentsText: "Dây treo thừng đay + Chuông gió tre",
        customTextSummary: "Nhà Có Mành Cọ",
        estimatedCraftPrice: 780000,
        customerNote: "Khách chọn nan xanh rơm, viền vàng nhấn và vẽ chữ thư pháp.",
        proceduralPreviewUrl: "/images/heritage/painted-crane-lotus-blinds.jpg",
        magicUrl: `${appUrl}/workshop`,
      });
      sampleAttachments = [
        {
          filename: "phieu-lenh-MC-MAU-2026.png",
          content: pngBuf,
          contentType: "image/png",
          cid: "order_sheet_png",
        },
      ];
    } catch {
      sampleAttachments = undefined;
    }
  }

  if (templateType === "ADMIN") {
    subject = "[ĐIỀU PHỐI #MC-MAU-2026] Đơn mới cần giao xưởng — Nguyễn Minh Anh";
    textBody =
      "Thông báo nội bộ Admin: Đơn mới #MC-MAU-2026 từ Nguyễn Minh Anh (0988 123 456). Mở /quan-ly-noi-bo/don-hang để điều phối.";
    htmlBody = buildAdminOrderAlertHtml({
      orderCode: "MC-MAU-2026",
      customerName: "Nguyễn Minh Anh (Mẫu thử)",
      customerPhone: "0988 123 456",
      itemsCount: 2,
      dimensionsText: "80 × 120 cm",
      fulfillmentLabel: "Gửi ship tận nơi",
      addressSummary: "Phường Hoàng Văn Thụ, TP. Thái Nguyên",
      workshopName: "Xưởng Nghệ Nhân Làng Bầng",
      estimatedCraftPrice: 780000,
      customerNote: "Khách chọn nan xanh rơm, viền vàng nhấn và vẽ chữ thư pháp.",
      hasPngAttachment: Boolean(sampleAttachments?.length),
      adminUrl: `${appUrl}/quan-ly-noi-bo/don-hang`,
    });
  } else if (templateType === "WORKSHOP") {
    subject = "[Phiếu Lệnh #MC-MAU-2026] Giao Xưởng Làng Bầng — Nhớ gọi xác minh trước khi làm";
    textBody =
      "Kính gửi Cô Chú nghệ nhân, nhớ gọi xác minh lại với khách (0988 123 456) trước khi chẻ nan làm đơn #MC-MAU-2026 (80x120cm, 240 nan).";
    htmlBody = buildWorkshopOrderHtml({
      orderCode: "MC-MAU-2026",
      workshopName: "Xưởng Nghệ Nhân Làng Bầng",
      artisanName: "Cô Nguyễn Thị Lan",
      customerName: "Nguyễn Minh Anh",
      customerPhone: "0988 123 456",
      dimensionsText: "80 × 120 cm",
      slatCount: 240,
      techniqueText: "Dệt phối màu nan + Vẽ tay/In hình",
      estimatedCraftPrice: 780000,
      magicUrl: `${appUrl}/workshop`,
      productionSheetUrl: `${appUrl}/images/heritage/painted-crane-lotus-blinds.jpg`,
      customerNote: "Khách chọn nan xanh rơm, viền vàng nhấn và vẽ chữ thư pháp.",
      hasPngAttachment: Boolean(sampleAttachments?.length),
    });
  } else {
    htmlBody = buildOrderInvoiceHtml({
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
  }

  const sent = await NotificationService.sendTestEmail({
    to,
    subject,
    textBody,
    htmlBody,
    attachments: sampleAttachments,
  });

  if (!sent.ok) {
    return fail("SMTP_FAILED", sent.error || "Gửi Gmail thất bại.", 400);
  }
  return ok({ sentTo: to, templateType });
}
