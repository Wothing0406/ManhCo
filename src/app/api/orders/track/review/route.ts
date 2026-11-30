import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { Prisma } from "@prisma/client";
import { ModerationService } from "@/server/services/moderation.service";

const reviewSchema = z.object({
  orderCode: z.string().trim().min(4),
  phoneLast4: z.string().regex(/^\d{4}$/),
  customerName: z.string().trim().min(2).optional(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(4, "Vui lòng viết vài dòng cảm nhận"),
});

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `review:${ipHash}`,
    5,
    3600
  );
  if (!rate.allowed) {
    return fail("RATE_LIMITED", "Vượt giới hạn gửi đánh giá.", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload không hợp lệ.", 400);
  }
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Dữ liệu đánh giá chưa đúng.", 400);
  }

  const mod = await ModerationService.assertCleanTexts([
    parsed.data.customerName,
    parsed.data.comment,
  ]);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }

  const order = await prisma.order.findUnique({
    where: { orderCode: parsed.data.orderCode },
    include: { review: true },
  });

  if (!order || !order.customerPhone.endsWith(parsed.data.phoneLast4)) {
    return fail("ORDER_NOT_FOUND", "Không khớp mã đơn và 4 số cuối SĐT.", 404);
  }
  if (!order.assignedWorkshopId) {
    return fail("NO_WORKSHOP", "Đơn hàng chưa được gán xưởng hoàn thiện.", 400);
  }
  if (!["DELIVERED", "COMPLETED_PASSPORT"].includes(order.status)) {
    return fail(
      "ORDER_NOT_DELIVERED",
      "Chỉ gửi đánh giá sau khi sản phẩm đã hoàn thiện / giao thành công.",
      400
    );
  }
  if (order.review) {
    return fail("ALREADY_REVIEWED", "Đơn hàng này đã có đánh giá trước đó.", 409);
  }

  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.workshopReview.create({
      data: {
        orderId: order.id,
        workshopId: order.assignedWorkshopId!,
        customerName: parsed.data.customerName || order.customerName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
    });

    const stats = await tx.workshopReview.aggregate({
      where: { workshopId: order.assignedWorkshopId! },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.workshop.update({
      where: { id: order.assignedWorkshopId! },
      data: {
        ratingAvg: new Prisma.Decimal(Number(stats._avg.rating ?? 5).toFixed(2)),
        ratingCount: stats._count.rating,
      },
    });

    return review;
  });

  return ok({ review: result }, 201);
}
