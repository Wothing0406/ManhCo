import { prisma } from "@/server/lib/prisma";
import { Prisma } from "@prisma/client";
import { ShippingService } from "./shipping.service";
import { NotificationService } from "./notification.service";
import { normalizeVnPhone } from "@/lib/validators";
import { estimateWorkshopPrice } from "@/lib/domain";

function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MC-${yy}${mm}${dd}-${rand}`;
}

export class OrderService {
  static async createOrder(params: {
    guestSessionId: string;
    ipHash: string;
    idempotencyKey: string;
    cartItemIds?: string[];
    designId?: string;
    preferredWorkshopId?: string | null;
    fulfillmentType:
      | "PICKUP_AT_WORKSHOP"
      | "DELIVERY_SHIP"
      | "WORKSHOP_EXPERIENCE_PICKUP";
    workshopVisitDate?: string | null;
    workshopGroupSize?: number | null;
    customerName: string;
    customerPhone: string;
    customerZalo?: string;
    customerEmail?: string;
    shippingProvince?: string | null;
    shippingDistrict?: string | null;
    shippingWard?: string | null;
    shippingAddressDetail?: string | null;
    shippingLat?: number | null;
    shippingLng?: number | null;
    customerNote?: string | null;
  }) {
    const phone = normalizeVnPhone(params.customerPhone);
    const zalo = params.customerZalo
      ? normalizeVnPhone(params.customerZalo)
      : phone;

    // Anti-spam check 1: Blocked contacts
    const blocked = await prisma.blockedContact.findFirst({
      where: {
        OR: [
          { type: "PHONE", value: phone },
          { type: "IP_HASH", value: params.ipHash },
        ],
      },
    });
    if (blocked) {
      return {
        error: {
          code: "CONTACT_BLOCKED",
          message:
            "Số điện thoại hoặc thiết bị đang bị tạm hạn chế đặt hàng. Vui lòng liên hệ Ban quản lý Làng nghề Đồng Thịnh.",
          status: 403,
        },
      };
    }

    // Anti-spam check 2: Idempotency key existing?
    const existingByIdempotency = await prisma.order.findUnique({
      where: { idempotencyKey: params.idempotencyKey },
      include: { items: true },
    });
    if (existingByIdempotency) {
      return { data: existingByIdempotency, status: 200 };
    }

    // Anti-spam check 3: Max 2 unverified QUOTE_REQUESTED orders per phone
    const pendingCount = await prisma.order.count({
      where: {
        customerPhone: phone,
        status: "QUOTE_REQUESTED",
      },
    });
    if (pendingCount >= 2) {
      return {
        error: {
          code: "PENDING_ORDER_LIMIT",
          message:
            "Số điện thoại này đang có 2 yêu cầu báo giá chờ xác nhận. Vui lòng chờ Admin xác nhận đơn cũ trước khi tạo thêm.",
          status: 429,
        },
      };
    }

    // Anti-spam check 4: Max 2 unverified QUOTE_REQUESTED orders per IP/session in 24h (stops phone rotation spam)
    const since24h = new Date(Date.now() - 24 * 3600 * 1000);
    const devicePendingCount = await prisma.order.count({
      where: {
        status: "QUOTE_REQUESTED",
        createdAt: { gte: since24h },
        OR: [{ ipHash: params.ipHash }, { guestSessionId: params.guestSessionId }],
      },
    });
    if (devicePendingCount >= 2) {
      return {
        error: {
          code: "DEVICE_PENDING_LIMIT",
          message:
            "Thiết bị này đã gửi tối đa 2 đơn chờ xác nhận trong 24 giờ. Vui lòng chờ Ban quản lý gọi xác nhận đơn trước.",
          status: 429,
        },
      };
    }

    // Resolve cart items or direct design
    let orderLines: {
      cartItemId?: string;
      designId: string;
      quantity: number;
      unitEstimatedPrice: number;
      widthCm: number;
      heightCm: number;
      itemNote?: string | null;
    }[] = [];

    if (params.cartItemIds && params.cartItemIds.length > 0) {
      const cartItems = await prisma.cartItem.findMany({
        where: {
          id: { in: params.cartItemIds },
          guestSessionId: params.guestSessionId,
        },
        include: { design: true },
      });
      if (cartItems.length === 0) {
        return {
          error: {
            code: "CART_EMPTY",
            message: "Không tìm thấy mẫu thiết kế hợp lệ trong giỏ hàng.",
            status: 400,
          },
        };
      }
      orderLines = cartItems.map((ci) => ({
        cartItemId: ci.id,
        designId: ci.designId,
        quantity: ci.quantity,
        unitEstimatedPrice: ci.design.estimatedCraftPrice,
        widthCm: ci.design.widthCm,
        heightCm: ci.design.heightCm,
        itemNote: ci.itemNote,
      }));
    } else if (params.designId) {
      const design = await prisma.design.findUnique({
        where: { id: params.designId },
      });
      if (!design) {
        return {
          error: {
            code: "DESIGN_NOT_FOUND",
            message: "Không tìm thấy bản thiết kế.",
            status: 404,
          },
        };
      }
      orderLines = [
        {
          designId: design.id,
          quantity: 1,
          unitEstimatedPrice: design.estimatedCraftPrice,
          widthCm: design.widthCm,
          heightCm: design.heightCm,
        },
      ];
    }

    // Apply per-workshop pricing if customer picked a specific workshop
    let preferredWorkshopMeta: { name: string; email: string | null } | null = null;
    if (params.preferredWorkshopId) {
      const ws = await prisma.workshop.findUnique({
        where: { id: params.preferredWorkshopId },
      });
      if (ws) {
        const caps =
          ws.capabilitiesJson && typeof ws.capabilitiesJson === "object" && !Array.isArray(ws.capabilitiesJson)
            ? (ws.capabilitiesJson as Record<string, unknown>)
            : {};
        const wsRate = typeof caps.basePricePerSqm === "number" ? caps.basePricePerSqm : undefined;
        const wsStencil = typeof caps.stencilSurcharge === "number" ? caps.stencilSurcharge : undefined;
        const wsEmail = typeof caps.email === "string" ? caps.email : null;
        preferredWorkshopMeta = { name: `${ws.artisanName} — ${ws.name}`, email: wsEmail };

        if (wsRate || wsStencil !== undefined) {
          const designIds = orderLines.map((l) => l.designId);
          const designs = await prisma.design.findMany({ where: { id: { in: designIds } } });
          const dMap = new Map(designs.map((d) => [d.id, d]));
          orderLines = orderLines.map((line) => {
            const d = dMap.get(line.designId);
            if (!d) return line;
            const cState = (d.canvasStateJson || {}) as {
              attachments?: string[];
              textLayers?: { text?: string }[];
              assemblyMode?: string;
            };
            const slatRuns = Array.isArray(d.slatRleJson)
              ? (d.slatRleJson as Array<{ colorCode?: string }>)
              : [];
            const customPrice = estimateWorkshopPrice({
              basePricePerSqm: wsRate,
              stencilSurcharge: wsStencil,
              sizeCode: d.sizeCode,
              widthCm: d.widthCm,
              heightCm: d.heightCm,
              hasStencil: d.hasStencil,
              hasTextDecor: Array.isArray(cState.textLayers) && cState.textLayers.some((t) => Boolean(t.text)),
              usesIndigoSlat: slatRuns.some((r) => r?.colorCode === "INDIGO_HERBAL"),
              attachments: Array.isArray(cState.attachments) ? cState.attachments : [],
              assemblyMode: cState.assemblyMode,
            });
            return { ...line, unitEstimatedPrice: customPrice };
          });
        }
      }
    }

    const totalEstimatedCraftPrice = orderLines.reduce(
      (sum, l) => sum + l.unitEstimatedPrice * l.quantity,
      0
    );

    const maxW = Math.max(...orderLines.map((l) => l.widthCm));
    const maxH = Math.max(...orderLines.map((l) => l.heightCm));

    let distanceKm: Prisma.Decimal | null = null;
    let distanceSource: "OSRM" | "HAVERSINE_FALLBACK" | "NONE" = "NONE";
    let shippingTier: "STANDARD_PARCEL" | "BULKY_LONG" | "PICKUP" = "PICKUP";

    if (
      params.fulfillmentType === "DELIVERY_SHIP" &&
      typeof params.shippingLat === "number" &&
      typeof params.shippingLng === "number"
    ) {
      const est = await ShippingService.estimate({
        widthCm: maxW,
        heightCm: maxH,
        lat: params.shippingLat,
        lng: params.shippingLng,
      });
      distanceKm = new Prisma.Decimal(est.distanceKm.toFixed(2));
      distanceSource = est.distanceSource;
      shippingTier = est.shippingTier;
    }

    const orderCode = generateOrderCode();
    const visitDate = params.workshopVisitDate
      ? new Date(`${params.workshopVisitDate}T00:00:00Z`)
      : null;

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderCode,
          idempotencyKey: params.idempotencyKey,
          guestSessionId: params.guestSessionId,
          ipHash: params.ipHash,
          preferredWorkshopId: params.preferredWorkshopId || null,
          fulfillmentType: params.fulfillmentType,
          workshopVisitDate: visitDate,
          workshopGroupSize: params.workshopGroupSize || null,
          customerName: params.customerName,
          customerPhone: phone,
          customerZalo: zalo,
          customerEmail: params.customerEmail || null,
          shippingProvince: params.shippingProvince || null,
          shippingDistrict: params.shippingDistrict || null,
          shippingWard: params.shippingWard || null,
          shippingAddressDetail: params.shippingAddressDetail || null,
          shippingLat: params.shippingLat ?? null,
          shippingLng: params.shippingLng ?? null,
          distanceKm,
          distanceSource,
          shippingTier,
          estimatedCraftPrice: totalEstimatedCraftPrice,
          estimatedShippingFee:
            params.fulfillmentType === "DELIVERY_SHIP" ? null : 0,
          customerNote: params.customerNote || null,
          status: "QUOTE_REQUESTED",
        },
      });

      for (const line of orderLines) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            designId: line.designId,
            quantity: line.quantity,
            unitEstimatedPrice: line.unitEstimatedPrice,
            itemNote: line.itemNote || null,
          },
        });
      }

      await tx.orderEvent.create({
        data: {
          orderId: order.id,
          fromStatus: null,
          toStatus: "QUOTE_REQUESTED",
          actorType: "CUSTOMER",
          note: `Khách gửi yêu cầu báo giá (${params.fulfillmentType}).`,
        },
      });

      const cartIdsToRemove = orderLines
        .map((l) => l.cartItemId)
        .filter((id): id is string => Boolean(id));
      if (cartIdsToRemove.length > 0) {
        await tx.cartItem.deleteMany({
          where: { id: { in: cartIdsToRemove } },
        });
      }

      return order;
    });

    const primaryDesign = await prisma.design
      .findUnique({ where: { id: orderLines[0].designId } })
      .catch(() => null);

    let adminPngAttachment: { filename: string; content: Buffer; contentType: string; cid: string } | null = null;
    let techniqueText = "Dệt nan thảo mộc truyền thống";
    if (primaryDesign && !process.env.VITEST) {
      techniqueText = primaryDesign.hasStencil
        ? "Dệt phối màu nan + Vẽ tay/In hình"
        : "Dệt phối màu nan thảo mộc";
      try {
        const { ProductionSheetService } = await import("@/server/services/production-sheet.service");
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://manhco-dongthinh.vercel.app";
        const cState = (primaryDesign.canvasStateJson || {}) as {
          attachments?: string[];
          textLayers?: { text?: string }[];
        };
        const slatRuns = Array.isArray(primaryDesign.slatRleJson)
          ? (primaryDesign.slatRleJson as unknown as import("@/lib/domain").SlatRun[])
          : [];
        const pngBuf = await ProductionSheetService.renderZaloSheetPngBuffer({
          orderCode: created.orderCode,
          workshopName: preferredWorkshopMeta?.name || "Chờ Admin điều phối",
          artisanName: "Nghệ nhân Đồng Thịnh",
          customerName: created.customerName,
          customerPhone: created.customerPhone,
          widthCm: primaryDesign.widthCm,
          heightCm: primaryDesign.heightCm,
          slatCount: primaryDesign.slatCount,
          stitchCols: primaryDesign.stitchCols,
          hasStencil: primaryDesign.hasStencil,
          slatRuns,
          attachmentsText: Array.isArray(cState.attachments) ? cState.attachments.join(", ") : "Dây treo thừng đay",
          customTextSummary: Array.isArray(cState.textLayers)
            ? cState.textLayers.map((t) => t.text).filter(Boolean).join(" | ")
            : "Không chữ",
          estimatedCraftPrice: created.estimatedCraftPrice,
          customerNote: created.customerNote || "",
          proceduralPreviewUrl: primaryDesign.proceduralPreviewUrl,
          magicUrl: `${appUrl}${process.env.ADMIN_PORTAL_PATH || "/quan-ly-noi-bo"}/don-hang`,
        });
        adminPngAttachment = {
          filename: `phieu-lenh-${created.orderCode}.png`,
          content: pngBuf,
          contentType: "image/png",
          cid: "order_sheet_png",
        };
      } catch {
        adminPngAttachment = null;
      }
    }

    await NotificationService.logOrderNotification({
      orderId: created.id,
      orderCode: created.orderCode,
      customerName: created.customerName,
      customerPhone: created.customerPhone,
      customerEmail: created.customerEmail,
      fulfillmentType: created.fulfillmentType,
      itemsCount: orderLines.reduce((acc, l) => acc + l.quantity, 0),
      dimensionsText: primaryDesign ? `${primaryDesign.widthCm} × ${primaryDesign.heightCm} cm` : undefined,
      slatCount: primaryDesign?.slatCount,
      techniqueText,
      estimatedCraftPrice: created.estimatedCraftPrice,
      customerNote: created.customerNote,
      preferredWorkshopName: preferredWorkshopMeta?.name || null,
      preferredWorkshopEmail: preferredWorkshopMeta?.email || null,
      pngAttachment: adminPngAttachment,
      addressSummary:
        params.fulfillmentType === "DELIVERY_SHIP"
          ? `${params.shippingAddressDetail ?? ""}, ${params.shippingWard ?? ""}, ${params.shippingDistrict ?? ""}, ${params.shippingProvince ?? ""}`
          : "Nhận tại Làng nghề Đồng Thịnh",
    });

    return { data: created, status: 201 };
  }
}
