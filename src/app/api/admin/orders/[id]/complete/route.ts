import { NextRequest } from "next/server";
import { z } from "zod";
import QRCode from "qrcode";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { saveBufferImage } from "@/server/lib/storage";

const completeSchema = z.object({
  finishedPhotoUrl: z.string().optional(),
  artisanStoryNote: z.string().trim().max(600).optional(),
  preservationGuide: z.string().trim().max(1000).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const { id } = await context.params;

  const body = await req.json().catch(() => ({}));
  const parsed = completeSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Dữ liệu Hộ chiếu số chưa hợp lệ.", 400);
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { design: true } } },
  });
  if (!order) return fail("NOT_FOUND", "Không tìm thấy đơn hàng.", 404);
  const item = order.items[0];
  if (!item) return fail("NO_ITEMS", "Đơn không có sản phẩm.", 400);

  const passportCode = `DT-${order.orderCode.replace("MC-", "")}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const passportPublicUrl = `${appUrl}/passport/${passportCode}`;
  const qrBuffer = await QRCode.toBuffer(passportPublicUrl, { width: 420, margin: 2 });
  const qrUrl = await saveBufferImage(qrBuffer, "png", "passports", `qr-${passportCode}`);

  const preservation =
    parsed.data.preservationGuide ||
    "Tránh ngâm nước mưa tạt liên tục; lau bụi bằng khăn khô mềm theo chiều nan ngang; phơi nắng nhẹ 20 phút mỗi 6 tháng để nan cọ giữ độ dai và thơm mộc.";

  const result = await prisma.$transaction(async (tx) => {
    const passport = await tx.digitalPassport.upsert({
      where: { orderItemId: item.id },
      update: {
        finishedPhotosJson: [
          parsed.data.finishedPhotoUrl || item.design.proceduralPreviewUrl,
        ],
        artisanStoryNote: parsed.data.artisanStoryNote || null,
        preservationGuide: preservation,
      },
      create: {
        orderId: order.id,
        orderItemId: item.id,
        passportCode,
        qrUrl,
        finishedPhotosJson: [
          parsed.data.finishedPhotoUrl || item.design.proceduralPreviewUrl,
        ],
        preservationGuide: preservation,
        artisanStoryNote: parsed.data.artisanStoryNote || null,
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: { status: "COMPLETED_PASSPORT" },
    });

    if (order.assignedWorkshopId && order.status !== "COMPLETED_PASSPORT") {
      await tx.workshop.update({
        where: { id: order.assignedWorkshopId },
        data: { completedOrdersCount: { increment: 1 } },
      });
    }

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: "COMPLETED_PASSPORT",
        actorType: "ADMIN",
        note: `Kích hoạt Hộ chiếu Di sản QR ${passportCode}.`,
      },
    });

    return passport;
  });

  return ok({ passport: result, publicUrl: passportPublicUrl }, 201);
}
