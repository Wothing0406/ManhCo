import { prisma } from "@/server/lib/prisma";
import { Prisma } from "@prisma/client";

export interface WorkshopListFilters {
  minWidthCm?: number;
  minHeightCm?: number;
  needsStencil?: boolean;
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

    const mapped = sliced.map((w) => {
      const sizeFits = w.maxWidthCm >= minW && w.maxHeightCm >= minH;
      const stencilFits = !reqStencil || w.supportsStencil;
      const isSkillMatched = sizeFits && stencilFits;
      let mismatchReason: string | null = null;
      if (!sizeFits) {
        mismatchReason = `Khung dệt tối đa ${w.maxWidthCm}×${w.maxHeightCm} cm`;
      } else if (!stencilFits) {
        mismatchReason = "Chuyên nan mộc, không nhận vẽ Stencil";
      }
      const caps =
        w.capabilitiesJson && typeof w.capabilitiesJson === "object" && !Array.isArray(w.capabilitiesJson)
          ? (w.capabilitiesJson as Record<string, unknown>)
          : {};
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
