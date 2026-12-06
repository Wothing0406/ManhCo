import { prisma } from "@/server/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  DEFAULT_WORKSHOP_COLOR_CODES,
  DEFAULT_WORKSHOP_SIZE_CODES,
  type WorkshopAvailabilityStatus,
} from "@/lib/domain";

export interface WorkshopListFilters {
  minWidthCm?: number;
  minHeightCm?: number;
  needsStencil?: boolean;
  colors?: string[];
  cursor?: string;
  limit?: number;
  includePaused?: boolean;
}

export class WorkshopRepository {
  static async listWithSkillMatch(filters: WorkshopListFilters) {
    const limit = Math.min(Math.max(filters.limit ?? 12, 1), 50);
    const where: Prisma.WorkshopWhereInput = filters.includePaused
      ? {}
      : { status: "ACTIVE" };

    const items = await prisma.workshop.findMany({
      where,
      take: limit + 1,
      ...(filters.cursor ? { cursor: { id: filters.cursor }, skip: 1 } : {}),
      orderBy: [
        { ratingAvg: "desc" },
        { completedOrdersCount: "desc" },
        { craftYears: "desc" },
        { id: "asc" },
      ],
      include: {
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    const hasMore = items.length > limit;
    const sliced = hasMore ? items.slice(0, limit) : items;
    const nextCursor = hasMore ? sliced[sliced.length - 1]?.id ?? null : null;

    const minW = filters.minWidthCm ?? 0;
    const minH = filters.minHeightCm ?? 0;
    const reqStencil = filters.needsStencil ?? false;
    const reqColors = filters.colors ?? [];

    const mapped = sliced.map((w) => {
      const caps =
        w.capabilitiesJson && typeof w.capabilitiesJson === "object" && !Array.isArray(w.capabilitiesJson)
          ? (w.capabilitiesJson as Record<string, unknown>)
          : {};
      const availableColors =
        Array.isArray(caps.availableColors) && caps.availableColors.length > 0
          ? caps.availableColors.filter((c): c is string => typeof c === "string")
          : [...DEFAULT_WORKSHOP_COLOR_CODES];
      const availableSizeCodes =
        Array.isArray(caps.availableSizeCodes) && caps.availableSizeCodes.length > 0
          ? caps.availableSizeCodes.filter((s): s is string => typeof s === "string")
          : [...DEFAULT_WORKSHOP_SIZE_CODES];
      const availabilityStatus: WorkshopAvailabilityStatus =
        caps.availabilityStatus === "OUT_OF_MATERIAL" ||
        caps.availabilityStatus === "OVERLOADED"
          ? caps.availabilityStatus
          : "ACTIVE";

      const isAvailable = w.status === "ACTIVE" && availabilityStatus === "ACTIVE";
      const sizeFits = w.maxWidthCm >= minW && w.maxHeightCm >= minH;
      const stencilFits = !reqStencil || w.supportsStencil;
      const colorsFit =
        reqColors.length === 0 ||
        reqColors.every((c) => availableColors.includes(c));
      const isSkillMatched = isAvailable && sizeFits && stencilFits && colorsFit;

      let mismatchReason: string | null = null;
      if (availabilityStatus === "OUT_OF_MATERIAL") {
        mismatchReason = "Xưởng đang tạm thiếu nguyên liệu nan";
      } else if (availabilityStatus === "OVERLOADED") {
        mismatchReason = "Xưởng đang quá tải đơn";
      } else if (!sizeFits) {
        mismatchReason = `Khung dệt tối đa ${w.maxWidthCm}×${w.maxHeightCm} cm`;
      } else if (!colorsFit) {
        mismatchReason = "Thiếu một số màu nan khách đang chọn";
      } else if (!stencilFits) {
        mismatchReason = "Xưởng chỉ dệt phôi trơn";
      }

      const galleryUrls = Array.isArray(caps.galleryUrls)
        ? caps.galleryUrls.filter((u): u is string => typeof u === "string" && u.length > 0)
        : [];
      const basePricePerSqm =
        typeof caps.basePricePerSqm === "number" ? caps.basePricePerSqm : 780000;
      const stencilSurcharge =
        typeof caps.stencilSurcharge === "number" ? caps.stencilSurcharge : 65000;
      const email = typeof caps.email === "string" ? caps.email : null;
      return {
        ...w,
        ratingAvg: Number(w.ratingAvg),
        specialtyTags: Array.isArray(w.specialtyTags) ? w.specialtyTags : [],
        galleryUrls,
        basePricePerSqm,
        stencilSurcharge,
        email,
        availableColors,
        availableSizeCodes,
        availabilityStatus,
        isSkillMatched,
        mismatchReason,
      };
    });

    return { items: mapped, nextCursor };
  }

  static async findBySlugOrId(idOrSlug: string) {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idOrSlug
      );
    return prisma.workshop.findFirst({
      where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
      include: {
        reviews: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    });
  }
}
