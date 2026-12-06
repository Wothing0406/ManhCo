import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin, generateMagicToken } from "@/server/lib/auth";
import { adminAdjustOrderSchema } from "@/lib/validators";
import {
  SLAT_COLORS,
  SlatRun,
  buildSlatRle,
  computeBlindMetrics,
  estimateReferenceCraftPrice,
  estimateWorkshopPrice,
  formatVnd,
  type SlatColorOption,
} from "@/lib/domain";
import { ProductionSheetService } from "@/server/services/production-sheet.service";
import { saveBufferImage } from "@/server/lib/storage";

function expandSlatRuns(runs: SlatRun[], targetCount: number): SlatColorOption["code"][] {
  if (runs.length === 0) {
    return Array.from({ length: targetCount }, () => "YOUNG_PALM");
  }
  const expanded: SlatColorOption["code"][] = [];
  for (const run of runs) {
    for (let i = 0; i < Math.max(1, run.count); i++) {
      expanded.push(run.colorCode);
    }
  }
  if (expanded.length === targetCount) return expanded;
  const resampled: SlatColorOption["code"][] = [];
  for (let i = 0; i < targetCount; i++) {
    const srcIdx = Math.min(
      expanded.length - 1,
      Math.floor((i / Math.max(1, targetCount)) * expanded.length)
    );
    resampled.push(expanded[srcIdx]);
  }
  return resampled;
}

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
    return fail("INVALID_JSON", "Payload JSON không hợp lệ.", 400);
  }

  const parsed = adminAdjustOrderSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Thông số chỉnh sửa đơn chưa hợp lệ.",
      400
    );
  }

  const d = parsed.data;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { design: true } },
      assignedWorkshop: true,
    },
  });
  if (!order) return fail("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.", 404);
  const primaryItem = order.items[0];
  if (!primaryItem) return fail("ORDER_EMPTY", "Đơn hàng không có mẫu thiết kế.", 400);

  let targetWorkshop = order.assignedWorkshop;
  if (d.assignedWorkshopId !== undefined) {
    if (d.assignedWorkshopId === null) {
      targetWorkshop = null;
    } else {
      targetWorkshop = await prisma.workshop.findUnique({
        where: { id: d.assignedWorkshopId },
      });
      if (!targetWorkshop) {
        return fail("WORKSHOP_NOT_FOUND", "Không tìm thấy xưởng được chọn.", 404);
      }
    }
  }

  const origDesign = primaryItem.design;
  const nextW = d.newWidthCm ?? origDesign.widthCm;
  const nextH = d.newHeightCm ?? origDesign.heightCm;
  const metrics = computeBlindMetrics(nextW, nextH);

  const origRuns = Array.isArray(origDesign.slatRleJson)
    ? (origDesign.slatRleJson as unknown as SlatRun[])
    : [];
  let slatColors = expandSlatRuns(origRuns, metrics.slatCount);

  let replacementLabel = "";
  if (d.replacementColorCode) {
    const colorMeta = SLAT_COLORS.find((c) => c.code === d.replacementColorCode);
    replacementLabel = colorMeta?.name ?? d.replacementColorCode;
    const wsCaps = (targetWorkshop?.capabilitiesJson &&
    typeof targetWorkshop.capabilitiesJson === "object"
      ? targetWorkshop.capabilitiesJson
      : {}) as { availableColors?: unknown };
    const wsAvail = Array.isArray(wsCaps.availableColors)
      ? wsCaps.availableColors.filter((x): x is string => typeof x === "string")
      : null;

    const hasDisallowedColors =
      wsAvail && slatColors.some((c) => !wsAvail.includes(c));
    slatColors = slatColors.map((c) => {
      if (hasDisallowedColors && wsAvail) {
        return wsAvail.includes(c) ? c : d.replacementColorCode!;
      }
      return d.replacementColorCode!;
    });
  }

  const nextSlatRuns = buildSlatRle(slatColors);
  const canvasObj = (origDesign.canvasStateJson || {}) as {
    attachments?: string[];
    textLayers?: Array<{ text?: string }>;
    assemblyMode?: string;
  };
  const attachments = Array.isArray(canvasObj.attachments) ? canvasObj.attachments : [];
  const hasTextDecor =
    Array.isArray(canvasObj.textLayers) &&
    canvasObj.textLayers.some((t) => Boolean(t.text));
  const usesIndigoSlat = slatColors.includes("INDIGO_HERBAL");

  const wsCaps = (targetWorkshop?.capabilitiesJson &&
  typeof targetWorkshop.capabilitiesJson === "object"
    ? targetWorkshop.capabilitiesJson
    : {}) as { basePricePerSqm?: number; stencilSurcharge?: number };

  const newUnitPrice = targetWorkshop
    ? estimateWorkshopPrice({
        basePricePerSqm:
          typeof wsCaps.basePricePerSqm === "number" ? wsCaps.basePricePerSqm : undefined,
        stencilSurcharge:
          typeof wsCaps.stencilSurcharge === "number" ? wsCaps.stencilSurcharge : undefined,
        sizeCode: "CUSTOM",
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        hasStencil: origDesign.hasStencil,
        hasTextDecor,
        usesIndigoSlat,
        attachments,
        assemblyMode: canvasObj.assemblyMode,
      })
    : estimateReferenceCraftPrice({
        sizeCode: "CUSTOM",
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        hasStencil: origDesign.hasStencil,
        hasTextDecor,
        usesIndigoSlat,
        attachments,
        assemblyMode: canvasObj.assemblyMode,
      });

  const otherItemsTotal = order.items
    .slice(1)
    .reduce((sum, it) => sum + it.unitEstimatedPrice * it.quantity, 0);
  const newOrderEstimatedPrice = newUnitPrice * primaryItem.quantity + otherItemsTotal;

  let magicUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/track?code=${order.orderCode}`;
  let newTokenHash: string | undefined;
  let newTokenExpires: Date | undefined;

  if (targetWorkshop) {
    const tok = generateMagicToken();
    newTokenHash = tok.hash;
    newTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    magicUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/artisan/order/${tok.raw}`;
  }

  const kitSummary = ProductionSheetService.summarizeDesignKit(origDesign.canvasStateJson);
  const sheetPngBuf = await ProductionSheetService.renderZaloSheetPngBuffer({
    orderCode: order.orderCode,
    workshopName: targetWorkshop?.name || "Chưa gán xưởng",
    artisanName: targetWorkshop?.artisanName || "Xưởng Đồng Thịnh",
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    widthCm: metrics.widthCm,
    heightCm: metrics.heightCm,
    slatCount: metrics.slatCount,
    stitchCols: metrics.stitchCols,
    hasStencil: origDesign.hasStencil,
    slatRuns: nextSlatRuns,
    attachmentsText: kitSummary.attachmentsText,
    customTextSummary: kitSummary.customTextSummary,
    assemblyMode: kitSummary.assemblyMode,
    charmListSummary: kitSummary.charmListSummary,
    estimatedCraftPrice: d.workshopQuotedPrice ?? newOrderEstimatedPrice,
    customerNote: order.customerNote || "",
    proceduralPreviewUrl: origDesign.proceduralPreviewUrl,
    magicUrl,
  });
  const productionSheetUrl = await saveBufferImage(
    sheetPngBuf,
    "png",
    "sheets",
    `phieu-${order.orderCode}`
  );

  const changesSummary: string[] = [];
  if (metrics.widthCm !== origDesign.widthCm || metrics.heightCm !== origDesign.heightCm) {
    changesSummary.push(
      `Khổ mành ${origDesign.widthCm}×${origDesign.heightCm}cm → ${metrics.widthCm}×${metrics.heightCm}cm`
    );
  }
  if (replacementLabel) {
    changesSummary.push(`Đổi màu nan sang ${replacementLabel}`);
  }
  if (d.assignedWorkshopId && d.assignedWorkshopId !== order.assignedWorkshopId && targetWorkshop) {
    changesSummary.push(`Chuyển xưởng → ${targetWorkshop.name}`);
  }
  if (d.workshopQuotedPrice !== undefined) {
    changesSummary.push(`Báo giá mới ${formatVnd(d.workshopQuotedPrice)}`);
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    await tx.design.update({
      where: { id: origDesign.id },
      data: {
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        slatCount: metrics.slatCount,
        stitchCols: metrics.stitchCols,
        slatRleJson: nextSlatRuns as unknown as Prisma.InputJsonValue,
        estimatedCraftPrice: newUnitPrice,
      },
    });

    await tx.orderItem.update({
      where: { id: primaryItem.id },
      data: { unitEstimatedPrice: newUnitPrice },
    });

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        assignedWorkshopId: targetWorkshop?.id ?? null,
        estimatedCraftPrice: newOrderEstimatedPrice,
        ...(d.workshopQuotedPrice !== undefined
          ? { workshopQuotedPrice: d.workshopQuotedPrice }
          : {}),
        ...(d.workshopLeadDays !== undefined
          ? { workshopLeadDays: d.workshopLeadDays }
          : {}),
        ...(newTokenHash ? { magicTokenHash: newTokenHash, magicTokenExpiresAt: newTokenExpires } : {}),
        productionSheetUrl,
      },
      include: {
        items: { include: { design: true, digitalPassport: true } },
        assignedWorkshop: true,
        events: { orderBy: { createdAt: "asc" } },
      },
    });

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: updated.status,
        actorType: "ADMIN",
        note:
          (changesSummary.length > 0
            ? changesSummary.join(" • ")
            : "Cập nhật thông số theo năng lực xưởng") +
          (d.reasonNote ? ` (${d.reasonNote})` : ""),
      },
    });

    return updated;
  });

  const finalPrice = updatedOrder.workshopQuotedPrice ?? updatedOrder.estimatedCraftPrice;
  const zaloCustomerMessage = [
    `Chào anh/chị ${order.customerName}, Mành Cọ Đồng Thịnh xin thông báo cập nhật đơn #${order.orderCode}:`,
    changesSummary.length > 0 ? `- Điều chỉnh theo phôi nan thực tế tại xưởng: ${changesSummary.join("; ")}.` : null,
    d.reasonNote ? `- Lý do: ${d.reasonNote}.` : null,
    `- Kích thước phôi mới: ${metrics.widthCm}×${metrics.heightCm} cm | Giá dự kiến: ${formatVnd(finalPrice)}.`,
    `Anh/chị xác nhận giúp em để cô chú nghệ nhân tiến hành đan phôi ngay nhé!`,
  ]
    .filter(Boolean)
    .join("\n");

  return ok({
    order: updatedOrder,
    magicUrl,
    zaloCustomerMessage,
  });
}
