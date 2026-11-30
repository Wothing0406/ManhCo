import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { NotificationService } from "@/server/services/notification.service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const { id } = await context.params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) return fail("NOT_FOUND", "Không tìm thấy đơn hàng.", 404);

  const log = await NotificationService.logOrderNotification({
    orderId: order.id,
    orderCode: order.orderCode,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    fulfillmentType: order.fulfillmentType,
    itemsCount: order.items.reduce((s, i) => s + i.quantity, 0),
    estimatedCraftPrice: order.estimatedCraftPrice,
    addressSummary: order.shippingProvince
      ? `${order.shippingAddressDetail ?? ""}, ${order.shippingWard ?? ""}, ${order.shippingDistrict ?? ""}, ${order.shippingProvince}`
      : "Nhận tại Làng nghề Đồng Thịnh",
  });

  return ok({ notification: log }, 201);
}
