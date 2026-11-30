import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { NotificationService } from "@/server/services/notification.service";

const quoteSchema = z.object({
  workshopQuotedPrice: z.coerce.number().int().min(50000),
  platformFee: z.coerce.number().int().min(0).default(0),
  workshopLeadDays: z.coerce.number().int().min(1).max(60).default(5),
  finalShippingFee: z.coerce.number().int().min(0).default(0),
  shippingProvider: z.string().trim().max(120).optional(),
  nextStatus: z
    .enum(["FINAL_QUOTE_SENT", "CUSTOMER_CONFIRMED", "IN_PRODUCTION", "SHIPPING", "DELIVERED"])
    .default("FINAL_QUOTE_SENT"),
  trackingCode: z.string().trim().max(120).optional(),
  note: z.string().trim().max(400).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload không hợp lệ.", 400);
  }
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Thông tin báo giá chốt chưa hợp lệ.", 400);
  }

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) return fail("NOT_FOUND", "Không tìm thấy đơn hàng.", 404);

  const d = parsed.data;
  const finalCraftPrice = d.workshopQuotedPrice + d.platformFee;

  const updated = await prisma.$transaction(async (tx) => {
    const o = await tx.order.update({
      where: { id },
      data: {
        workshopQuotedPrice: d.workshopQuotedPrice,
        platformFee: d.platformFee,
        workshopLeadDays: d.workshopLeadDays,
        finalCraftPrice,
        finalShippingFee: d.finalShippingFee,
        shippingProvider: d.shippingProvider ?? existing.shippingProvider,
        trackingCode: d.trackingCode ?? existing.trackingCode,
        status: d.nextStatus,
      },
    });
    await tx.orderEvent.create({
      data: {
        orderId: id,
        fromStatus: existing.status,
        toStatus: d.nextStatus,
        actorType: "ADMIN",
        note:
          d.note ||
          `Admin chốt giá công ${finalCraftPrice.toLocaleString("vi-VN")}đ, phí ship ${d.finalShippingFee.toLocaleString("vi-VN")}đ.`,
      },
    });
    return o;
  });

  if (existing.customerEmail && existing.customerEmail.includes("@")) {
    const { buildOrderInvoiceHtml } = await import("@/server/services/notification.service");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://manhco-dongthinh.vercel.app";
    const totalVnd = finalCraftPrice + d.finalShippingFee;
    await NotificationService.sendAndLogEmail({
      orderId: existing.id,
      channel: "EMAIL_CUSTOMER",
      recipient: existing.customerEmail,
      subject: `[Báo giá chốt #${existing.orderCode}] Mành Cọ Đồng Thịnh`,
      textBody: [
        `Chào ${existing.customerName},`,
        `Nghệ nhân & HTX Mành Cọ Đồng Thịnh đã chốt báo giá cho đơn #${existing.orderCode}:`,
        `- Giá công xưởng: ${finalCraftPrice.toLocaleString("vi-VN")}đ (dự kiến ${d.workshopLeadDays} ngày làm)`,
        `- Phí vận chuyển: ${d.finalShippingFee.toLocaleString("vi-VN")}đ`,
        `- Tổng cộng: ${totalVnd.toLocaleString("vi-VN")}đ`,
        `Xem chi tiết & xác nhận đơn tại: ${appUrl}/track`,
      ].join("\n"),
      htmlBody: buildOrderInvoiceHtml({
        orderCode: existing.orderCode,
        customerName: existing.customerName,
        customerPhone: existing.customerPhone,
        itemsCount: 1,
        fulfillmentLabel: existing.fulfillmentType,
        estimatedCraftPrice: finalCraftPrice,
        shippingFee: d.finalShippingFee,
        isFinalQuote: true,
        leadDays: d.workshopLeadDays,
        trackUrl: `${appUrl}/track`,
      }),
      extraPayload: { orderCode: existing.orderCode, status: d.nextStatus },
    });
  }

  return ok({ order: updated });
}
