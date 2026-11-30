import { prisma } from "@/server/lib/prisma";
import {
  LOOM_LIMITS,
  PRESET_SIZES,
  SLAT_COLORS,
  WOOD_RAILS,
  ATTACHMENTS,
  MOTIFS,
  INK_COLORS,
  FONT_STYLES,
} from "@/lib/domain";

export class MaterialRepository {
  static async getStudioCatalog() {
    const [materials, settings] = await Promise.all([
      prisma.material.findMany({
        where: { isActive: true },
        orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
      }),
      prisma.systemSetting.findMany({
        where: { key: { in: ["loom_limits", "pricing_configs", "origin_hub"] } },
      }),
    ]);

    const settingsMap = Object.fromEntries(
      settings.map((s) => [s.key, s.valueJson])
    );

    const dbSizes = materials.filter((m) => m.type === "SIZE");
    const dbColors = materials.filter((m) => m.type === "SLAT_COLOR");
    const dbMotifs = materials.filter((m) => m.type === "MOTIF");

    return {
      sizes:
        dbSizes.length > 0
          ? dbSizes.map((m) => {
              const specs = m.specsJson as Record<string, unknown>;
              return {
                code: m.code,
                name: m.name,
                widthCm: Number(specs.widthCm ?? 40),
                heightCm: Number(specs.heightCm ?? 60),
                slatCount: Number(specs.slatCount ?? 185),
                stitchCols: Number(specs.stitchCols ?? 5),
                badge: String(specs.badge ?? ""),
                description: String(specs.description ?? ""),
                referencePrice: m.referencePrice,
              };
            })
          : PRESET_SIZES.map((s) => ({ ...s, slatCount: 90, stitchCols: 4 })),
      slatColors:
        dbColors.length > 0
          ? dbColors.map((m) => {
              const specs = m.specsJson as Record<string, unknown>;
              return {
                code: m.code,
                name: m.name,
                hex: String(specs.hex ?? "#7C8456"),
                secondaryHex: String(specs.secondaryHex ?? "#9AA16D"),
                dyeSource: String(specs.dyeSource ?? ""),
                addonPrice: m.referencePrice,
              };
            })
          : SLAT_COLORS,
      motifs:
        dbMotifs.length > 0
          ? dbMotifs.map((m) => {
              const specs = m.specsJson as Record<string, unknown>;
              return {
                code: m.code,
                name: m.name,
                svgUrl: String(specs.svgUrl ?? ""),
                culturalOrigin: String(specs.culturalOrigin ?? ""),
                addonPrice: m.referencePrice,
              };
            })
          : MOTIFS,
      woodRails: WOOD_RAILS,
      attachments: ATTACHMENTS,
      inkColors: INK_COLORS,
      fontStyles: FONT_STYLES,
      loomLimits: settingsMap.loom_limits ?? LOOM_LIMITS,
      originHub: settingsMap.origin_hub ?? null,
    };
  }
}
