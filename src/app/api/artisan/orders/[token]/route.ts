import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { hashMagicToken } from "@/server/lib/auth";
import { RateLimitService } from "@/server/services/rate-limit.service";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `artisan_magic:${ipHash}`,
    30,
    900
  );
  if (!rate.allowed) {
    return fail("RATE_LIMITED", "Thao tác quá nhanh.", 429);
  }

  const { token } = await context.params;
  const tokenHash = hashMagicToken(token);
  const order = await prisma.order.findFirst({
    where: {
      artisanMagicTokenHash: tokenHash,
      magicTokenExpiresAt: { gt: new Date() },
    },
    include: {
      items: { include: { design: true } },
      assignedWorkshop: {
        select: { name: true, artisanName: true, commune: true },
      },
    },
  });

  if (!order) {
    return fail(
      "TOKEN_INVALID_OR_EXPIRED",
      "Liên kết làm việc này không hợp lệ hoặc đã hết hạn 7 ngày.",
      404
    );
  }

  return ok({
    order: {
      id: order.id,
      orderCode: order.orderCode,
      status: order.status,
      fulfillmentType: order.fulfillmentType,
      customerNote: order.customerNote,
      estimatedCraftPrice: order.estimatedCraftPrice,
      productionSheetUrl: order.productionSheetUrl,
      assignedWorkshop: order.assignedWorkshop,
      items: order.items,
    },
  });
}

const respondSchema = z.object({
  action: z.enum(["ACCEPT", "REJECT"]),
  quotedPrice: z.coerce.number().int().min(50000).optional(),
  leadDays: z.coerce.number().int().min(1).max(60).optional(),
  rejectReason: z.string().trim().max(300).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const tokenHash = hashMagicToken(token);
  const order = await prisma.order.findFirst({
    where: {
      artisanMagicTokenHash: tokenHash,
      magicTokenExpiresAt: { gt: new Date() },
    },
    include: { assignedWorkshop: true },
  });

  if (!order) {
    return fail("TOKEN_INVALID_OR_EXPIRED", "Liên kết không hợp lệ hoặc đã hết hạn.", 404);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload không hợp lệ.", 400);
  }
  const parsed = respondSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Vui lòng nhập đầy đủ số tiền công / lý do.", 400);
  }

  const d = parsed.data;
  if (d.action === "ACCEPT" && !d.quotedPrice) {
    return fail("MISSING_PRICE", "Cô chú vui lòng nhập giá công nhận làm (VNĐ).", 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (d.action === "ACCEPT") {
      const o = await tx.order.update({
        where: { id: order.id },
        data: {
          workshopQuotedPrice: d.quotedPrice,
          workshopLeadDays: d.leadDays || 5,
          status: "WORKSHOP_QUOTED",
        },
      });
      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: "WORKSHOP_QUOTED",
          actorType: "ARTISAN",
          note: `${order.assignedWorkshop?.artisanName || "Nghệ nhân"} nhận làm với giá công ${d.quotedPrice!.toLocaleString("vi-VN")}đ, dự kiến ${d.leadDays || 5} ngày.`,
        },
      });
      return o;
    } else {
      const o = await tx.order.update({
        where: { id: order.id },
        data: {
          assignedWorkshopId: null,
          status: "QUOTE_REQUESTED",
          artisanMagicTokenHash: null,
        },
      });
      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: "QUOTE_REQUESTED",
          actorType: "ARTISAN",
          note: `Xưởng báo bận: ${d.rejectReason || "Không đủ thời gian giao"}. Chờ Admin chuyển xưởng khác.`,
        },
      });
      return o;
    }
  });

  return ok({ order: updated });
}
