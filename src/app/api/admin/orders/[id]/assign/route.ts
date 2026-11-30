import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin, generateMagicToken } from "@/server/lib/auth";
import { ProductionSheetService } from "@/server/services/production-sheet.service";
import { NotificationService } from "@/server/services/notification.service";
import { SlatRun } from "@/lib/domain";

const assignSchema = z.object({
  workshopId: z.string().uuid(),
});

export async function POST(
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
  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Vui lòng chọn xưởng hợp lệ.", 400);
  }

  const [order, workshop] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: { items: { include: { design: true } } },
    }),
    prisma.workshop.findUnique({ where: { id: parsed.data.workshopId } }),
  ]);

  if (!order) return fail("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.", 404);
  if (!workshop) return fail("WORKSHOP_NOT_FOUND", "Không tìm thấy xưởng.", 404);

  const primaryItem = order.items[0];
  if (!primaryItem) {
    return fail("ORDER_EMPTY", "Đơn hàng không có mẫu thiết kế.", 400);
  }

  const { raw, hash } = generateMagicToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const magicUrl = `${appUrl}/artisan/order/${raw}`;

  const canvasState = primaryItem.design.canvasStateJson as {
    attachments?: string[];
    textLayers?: { text?: string }[];
  };
  const slatRuns = Array.isArray(primaryItem.design.slatRleJson)
    ? (primaryItem.design.slatRleJson as unknown as SlatRun[])
    : [];

  const sheetParams = {
    orderCode: order.orderCode,
    workshopName: workshop.name,
    artisanName: workshop.artisanName,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    widthCm: primaryItem.design.widthCm,
    heightCm: primaryItem.design.heightCm,
    slatCount: primaryItem.design.slatCount,
    stitchCols: primaryItem.design.stitchCols,
    hasStencil: primaryItem.design.hasStencil,
    slatRuns,
    attachmentsText: Array.isArray(canvasState.attachments)
      ? canvasState.attachments.join(", ")
      : "Dây treo thừng đay",
    customTextSummary: Array.isArray(canvasState.textLayers)
      ? canvasState.textLayers.map((t) => t.text).filter(Boolean).join(" | ")
      : "Không chữ",
    estimatedCraftPrice: order.estimatedCraftPrice,
    customerNote: order.customerNote || "",
    proceduralPreviewUrl: primaryItem.design.proceduralPreviewUrl,
    magicUrl,
  };

  const sheetPngBuf = await ProductionSheetService.renderZaloSheetPngBuffer(sheetParams);
  const { saveBufferImage } = await import("@/server/lib/storage");
  const productionSheetUrl = await saveBufferImage(
    sheetPngBuf,
    "png",
    "sheets",
    `phieu-${order.orderCode}`
  );

  const updated = await prisma.$transaction(async (tx) => {
    const o = await tx.order.update({
      where: { id: order.id },
      data: {
        assignedWorkshopId: workshop.id,
        status: "SENT_TO_WORKSHOP",
        productionSheetUrl,
        artisanMagicTokenHash: hash,
        magicTokenExpiresAt: expiresAt,
      },
    });
    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: "SENT_TO_WORKSHOP",
        actorType: "ADMIN",
        note: `Admin điều phối cho ${workshop.name} (${workshop.artisanName}) và xuất Phiếu Lệnh PNG.`,
      },
    });
    return o;
  });

  const zaloMessage = `Chào ${workshop.artisanName} (${workshop.name}),\nCó đơn Mành cọ Đồng Thịnh mới #${order.orderCode} (${primaryItem.design.widthCm}x${primaryItem.design.heightCm}cm, ${primaryItem.design.slatCount} nan).\nQUAN TRỌNG: Cô chú nhớ gọi điện xác minh lại với khách (${order.customerPhone}) trước khi chẻ nan làm mành!\nBấm link sau để xem ảnh rập to và báo giá 1 chạm:\n${magicUrl}`;

  const caps =
    workshop.capabilitiesJson &&
    typeof workshop.capabilitiesJson === "object" &&
    !Array.isArray(workshop.capabilitiesJson)
      ? (workshop.capabilitiesJson as Record<string, unknown>)
      : {};
  const workshopEmail = typeof caps.email === "string" ? caps.email.trim() : "";
  if (workshopEmail && workshopEmail.includes("@")) {
    const { buildWorkshopOrderHtml } = await import("@/server/services/notification.service");
    const sheetFullUrl = productionSheetUrl.startsWith("http")
      ? productionSheetUrl
      : `${appUrl}${productionSheetUrl}`;
    await NotificationService.sendAndLogEmail({
      orderId: order.id,
      channel: "EMAIL_WORKSHOP",
      recipient: workshopEmail,
      subject: `[Phiếu Lệnh #${order.orderCode}] Giao xưởng ${workshop.name} — Nhớ gọi xác minh trước khi làm`,
      textBody: `${zaloMessage}\n\nẢnh phiếu lệnh: ${sheetFullUrl}`,
      htmlBody: buildWorkshopOrderHtml({
        orderCode: order.orderCode,
        workshopName: workshop.name,
        artisanName: workshop.artisanName,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        dimensionsText: `${primaryItem.design.widthCm} × ${primaryItem.design.heightCm} cm`,
        slatCount: primaryItem.design.slatCount,
        techniqueText: primaryItem.design.hasStencil
          ? "Dệt phối màu nan + Vẽ tay/In hình"
          : "Dệt phối màu nan thảo mộc",
        estimatedCraftPrice: order.estimatedCraftPrice,
        magicUrl,
        productionSheetUrl: sheetFullUrl,
        customerNote: order.customerNote || undefined,
        hasPngAttachment: true,
      }),
      attachments: [
        {
          filename: `phieu-lenh-${order.orderCode}.png`,
          content: sheetPngBuf,
          contentType: "image/png",
          cid: "order_sheet_png",
        },
      ],
      extraPayload: { orderCode: order.orderCode, workshopId: workshop.id },
    });
  }

  return ok({
    order: updated,
    productionSheetUrl,
    magicUrl,
    zaloMessage,
    zaloDeepLink: `https://zalo.me/${workshop.zaloPhone}`,
  });
}
