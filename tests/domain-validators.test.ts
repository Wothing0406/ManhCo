import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";
import {
  buildSlatRle,
  computeBlindMetrics,
  estimateReferenceCraftPrice,
  estimateWorkshopPrice,
  MOTIFS,
  CHARM_ITEMS,
  PAINTED_PATTERN_ITEMS,
} from "@/lib/domain";
import {
  isValidVnMobilePhone,
  normalizeVnPhone,
  isWithinVietnamBounds,
  isGeoDriftAcceptable,
  adminWorkshopSchema,
  adminAdjustOrderSchema,
} from "@/lib/validators";
import { checkContentModeration } from "@/lib/text-moderation";
import { SLAT_COLORS } from "@/lib/domain";

describe("Mành Cọ Đồng Thịnh Domain & Anti-Spam Validators", () => {
  it("computes accurate slat counts and RLE runs", () => {
    const m = computeBlindMetrics(40, 60);
    expect(m.slatCount).toBeGreaterThan(150);
    expect(m.stitchCols).toBeGreaterThanOrEqual(4);

    const runs = buildSlatRle([
      "YOUNG_PALM",
      "YOUNG_PALM",
      "GOLD_HIGHLIGHT",
      "INDIGO_HERBAL",
    ]);
    expect(runs).toEqual([
      expect.objectContaining({ fromSlat: 1, toSlat: 2, count: 2 }),
      expect.objectContaining({ fromSlat: 3, toSlat: 3, count: 1 }),
      expect.objectContaining({ fromSlat: 4, toSlat: 4, count: 1 }),
    ]);
  });

  it("estimates reference craft prices deterministically without AI", () => {
    const base = estimateReferenceCraftPrice({
      sizeCode: "A4_DESK",
      widthCm: 21,
      heightCm: 30,
      hasStencil: false,
      hasTextDecor: false,
      usesIndigoSlat: false,
      attachments: ["hemp_rope_hanger"],
    });
    expect(base).toBe(125000);

    const decorated = estimateReferenceCraftPrice({
      sizeCode: "CUSTOM",
      widthCm: 100,
      heightCm: 150,
      hasStencil: true,
      hasTextDecor: true,
      usesIndigoSlat: true,
      attachments: ["bottom_tassels", "brocade_border"],
    });
    expect(decorated).toBeGreaterThan(900000);

    const budgetWorkshop = estimateWorkshopPrice({
      basePricePerSqm: 600000,
      stencilSurcharge: 40000,
      sizeCode: "BLIND_80_120",
      widthCm: 80,
      heightCm: 120,
      hasStencil: true,
      hasTextDecor: false,
      usesIndigoSlat: false,
      attachments: [],
    });
    const artisanWorkshop = estimateWorkshopPrice({
      basePricePerSqm: 1200000,
      stencilSurcharge: 120000,
      sizeCode: "BLIND_80_120",
      widthCm: 80,
      heightCm: 120,
      hasStencil: true,
      hasTextDecor: false,
      usesIndigoSlat: false,
      attachments: [],
    });
    expect(artisanWorkshop).toBeGreaterThan(budgetWorkshop);
  });

  it("validates Vietnamese carrier phone numbers and rejects junk sequences", () => {
    expect(normalizeVnPhone("+84 912 345 679")).toBe("0912345679");
    expect(isValidVnMobilePhone("0912345679")).toBe(true);
    expect(isValidVnMobilePhone("0388123456")).toBe(true);

    expect(isValidVnMobilePhone("0900000000")).toBe(false);
    expect(isValidVnMobilePhone("0912345678")).toBe(false);
    expect(isValidVnMobilePhone("0987654321")).toBe(false);
    expect(isValidVnMobilePhone("0111222333")).toBe(false);
  });

  it("enforces Vietnam bounding box and province geo drift guard", () => {
    expect(isWithinVietnamBounds(21.9182, 105.6234)).toBe(true);
    expect(isWithinVietnamBounds(35.0, 139.0)).toBe(false);

    // Pin in Định Hóa, Thái Nguyên when Thái Nguyên selected -> OK
    expect(isGeoDriftAcceptable("Thái Nguyên", 21.9182, 105.6234)).toBe(true);
    // Pin in TP.HCM when Thái Nguyên selected -> Rejected!
    expect(isGeoDriftAcceptable("Thái Nguyên", 10.7769, 106.7009)).toBe(false);
  });

  it("includes RED_CEDAR_PAINTED finish and moderates inappropriate words or script tags without false positives", () => {
    expect(SLAT_COLORS.some((c) => c.code === "RED_CEDAR_PAINTED")).toBe(true);

    expect(checkContentModeration("An Nhiên - Làng Bầng Định Hóa Thái Nguyên").ok).toBe(true);
    expect(checkContentModeration("Chúc mừng năm mới Bình An").ok).toBe(true);

    expect(checkContentModeration("<script>alert(1)</script>").ok).toBe(false);
    expect(checkContentModeration("Quảng cáo nhà cái uy tín cá độ").ok).toBe(false);
    expect(checkContentModeration("Nội dung vkl quá", ["từ cấm riêng"]).ok).toBe(false);
    expect(checkContentModeration("Văn bản chứa từ cấm riêng", ["từ cấm riêng"]).ok).toBe(false);
  });

  it("supports 3D relief assembly mode pricing and workshop capability validation", () => {
    const diy = estimateReferenceCraftPrice({
      sizeCode: "A4_DESK",
      widthCm: 21,
      heightCm: 30,
      hasStencil: false,
      hasTextDecor: false,
      usesIndigoSlat: false,
      attachments: [],
      assemblyMode: "DIY_KIT",
    });
    const preAssembled = estimateReferenceCraftPrice({
      sizeCode: "A4_DESK",
      widthCm: 21,
      heightCm: 30,
      hasStencil: false,
      hasTextDecor: false,
      usesIndigoSlat: false,
      attachments: [],
      assemblyMode: "PRE_ASSEMBLED",
    });
    expect(diy).toBe(125000);
    expect(preAssembled).toBe(160000);

    const parsedWorkshop = adminWorkshopSchema.safeParse({
      name: "Xưởng Cô Hoa Làng Bầng",
      artisanName: "Nghệ nhân Hoa",
      phone: "0912345679",
      commune: "Xã Đồng Thịnh",
      craftYears: 18,
      bio: "Chuyên đan phôi mành cọ nan xanh vàng truyền thống.",
      specialtyTags: ["Phôi nan trơn"],
      maxWidthCm: 80,
      maxHeightCm: 150,
      availableColors: ["YOUNG_PALM", "GOLD_HIGHLIGHT"],
      availableSizeCodes: ["A4_DESK", "WALL_40_60"],
      availabilityStatus: "ACTIVE",
    });
    expect(parsedWorkshop.success).toBe(true);
    if (parsedWorkshop.success) {
      expect(parsedWorkshop.data.supportsStencil).toBe(false);
      expect(parsedWorkshop.data.availableColors).toEqual([
        "YOUNG_PALM",
        "GOLD_HIGHLIGHT",
      ]);
    }

    const parsedAdjust = adminAdjustOrderSchema.safeParse({
      replacementColorCode: "YOUNG_PALM",
      newWidthCm: 80,
      newHeightCm: 120,
      reasonNote: "Xưởng báo thiếu nan chàm",
    });
    expect(parsedAdjust.success).toBe(true);

    // Verify separated 3D physical charms vs flat painted patterns and real asset paths
    expect(CHARM_ITEMS.length).toBeGreaterThanOrEqual(10);
    expect(PAINTED_PATTERN_ITEMS.length).toBeGreaterThanOrEqual(8);
    expect(CHARM_ITEMS.every((c) => c.svgUrl.startsWith("/assets/charms/"))).toBe(true);
    expect(PAINTED_PATTERN_ITEMS.every((p) => !p.svgUrl.startsWith("/assets/charms/"))).toBe(true);
    expect(CHARM_ITEMS.some((m) => m.category === "tet")).toBe(true);
    expect(CHARM_ITEMS.some((m) => m.category === "trungthu")).toBe(true);
    expect(CHARM_ITEMS.some((m) => m.code === "HOA_CANH_LA_HE")).toBe(true);
    for (const m of MOTIFS) {
      const abs = path.join(process.cwd(), "public", m.svgUrl.replace(/^\//, ""));
      expect(fs.existsSync(abs)).toBe(true);
    }
  });
});
