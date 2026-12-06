import { z } from "zod";
import { VN_PROVINCES, haversineKm } from "./vn-locations";
import { LOOM_LIMITS } from "./domain";
import { checkContentModeration, extractCanvasTexts } from "./text-moderation";

export function normalizeVnPhone(raw: string): string {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+84")) return `0${cleaned.slice(3)}`;
  if (cleaned.startsWith("84") && cleaned.length === 11) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

export function isValidVnMobilePhone(raw: string): boolean {
  const phone = normalizeVnPhone(raw);
  // VN carrier prefixes: 03[2-9], 05[25689], 07[06-9], 08[1-9], 09[0-46-9]
  const prefixRegex =
    /^(03[2-9]|05[25689]|07[06789]|08[1-9]|09[0-46-9])\d{7}$/;
  if (!prefixRegex.test(phone)) return false;

  // Anti-junk: reject >= 6 identical digits, too few distinct digits, or full sequential fake tails
  if (/(\d)\1{5,}/.test(phone)) return false;
  if (new Set(phone.slice(1)).size <= 2) return false;
  if (
    /01234567|12345678|23456789|98765432|87654321|76543210/.test(phone) ||
    phone === "0912345678" ||
    phone === "0987654321" ||
    phone === "0312345678"
  ) {
    return false;
  }
  return true;
}

export const vnPhoneSchema = z
  .string()
  .min(9, "Số điện thoại quá ngắn")
  .max(15, "Số điện thoại quá dài")
  .transform((val) => normalizeVnPhone(val))
  .refine(isValidVnMobilePhone, {
    message:
      "Vui lòng nhập số di động Việt Nam hợp lệ (đầu số 03, 05, 07, 08, 09; không dùng số rác).",
  });

export function isWithinVietnamBounds(lat: number, lng: number): boolean {
  return lat >= 8.15 && lat <= 23.4 && lng >= 102.1 && lng <= 109.5;
}

export function isGeoDriftAcceptable(
  provinceName: string,
  lat: number,
  lng: number,
  maxDriftKm = 160
): boolean {
  if (!isWithinVietnamBounds(lat, lng)) return false;
  const normalizedTarget = provinceName.trim().toLowerCase();
  const province = VN_PROVINCES.find(
    (p) =>
      p.name.toLowerCase() === normalizedTarget ||
      normalizedTarget.includes(p.name.toLowerCase())
  );
  // Allow all 63 Vietnam provinces when coordinates are within Vietnam bounds
  if (!province) return true;
  return haversineKm(province.lat, province.lng, lat, lng) <= maxDriftKm;
}

export const visitRequestSchema = z
  .object({
    workshopId: z.string().uuid().optional().nullable(),
    visitorName: z.string().trim().min(2, "Vui lòng nhập họ tên"),
    visitorPhone: vnPhoneSchema,
    groupSize: z.coerce.number().int().min(1).max(40),
    preferredDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày dự kiến chưa hợp lệ"),
    note: z.string().trim().max(500).optional(),
    companyFax: z.string().max(0).optional(), // honeypot
  })
  .superRefine((data, ctx) => {
    for (const [field, val] of [
      ["visitorName", data.visitorName],
      ["note", data.note],
    ] as const) {
      const mod = checkContentModeration(val);
      if (!mod.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: mod.reason,
          path: [field],
        });
      }
    }
  });

export const studioDesignSchema = z
  .object({
    sizeCode: z.enum(["A4_DESK", "WALL_40_60", "BLIND_80_120", "CUSTOM"]),
    widthCm: z.coerce
      .number()
      .int()
      .min(LOOM_LIMITS.minWidthCm)
      .max(LOOM_LIMITS.maxWidthCm),
    heightCm: z.coerce
      .number()
      .int()
      .min(LOOM_LIMITS.minHeightCm)
      .max(LOOM_LIMITS.maxHeightCm),
    hasStencil: z.boolean().default(false),
    slatColors: z
      .array(
        z.enum([
          "YOUNG_PALM",
          "NATURAL_STRAW",
          "GOLD_HIGHLIGHT",
          "INDIGO_HERBAL",
          "RED_CEDAR_PAINTED",
        ])
      )
      .min(1),
    canvasStateJson: z.record(z.unknown()),
    proceduralPreviewDataUrl: z.string().min(30),
    cameraMockupDataUrl: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    for (const txt of extractCanvasTexts(data.canvasStateJson)) {
      const mod = checkContentModeration(txt);
      if (!mod.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Chữ viết trên mành không hợp lệ: ${mod.reason}`,
          path: ["canvasStateJson"],
        });
      }
    }
  });

export const createOrderSchema = z
  .object({
    idempotencyKey: z.string().uuid("Thiếu idempotencyKey hợp lệ"),
    cartItemIds: z.array(z.string().uuid()).optional(),
    designId: z.string().uuid().optional(),
    preferredWorkshopId: z.string().uuid().optional().nullable(),
    fulfillmentType: z.enum([
      "PICKUP_AT_WORKSHOP",
      "DELIVERY_SHIP",
      "WORKSHOP_EXPERIENCE_PICKUP",
    ]),
    workshopVisitDate: z.string().optional().nullable(),
    workshopGroupSize: z.coerce.number().int().min(1).max(40).optional().nullable(),
    customerName: z.string().trim().min(2, "Vui lòng nhập họ tên"),
    customerPhone: vnPhoneSchema,
    customerZalo: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? normalizeVnPhone(v) : undefined)),
    customerEmail: z.string().email().optional().or(z.literal("")),
    shippingProvince: z.string().optional().nullable(),
    shippingDistrict: z.string().optional().nullable(),
    shippingWard: z.string().optional().nullable(),
    shippingAddressDetail: z.string().optional().nullable(),
    shippingLat: z.coerce.number().optional().nullable(),
    shippingLng: z.coerce.number().optional().nullable(),
    customerNote: z.string().trim().max(1000).optional().nullable(),
    companyFax: z.string().optional(), // honeypot
    formOpenedAt: z.coerce.number().optional(),
    humanAnswer: z.coerce.number().int().optional(),
    humanChallengeToken: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.companyFax && data.companyFax.trim().length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bot detected",
        path: ["companyFax"],
      });
    }
    for (const [field, val] of [
      ["customerName", data.customerName],
      ["customerNote", data.customerNote],
      ["shippingAddressDetail", data.shippingAddressDetail],
    ] as const) {
      const mod = checkContentModeration(val);
      if (!mod.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: mod.reason,
          path: [field],
        });
      }
    }
    if (
      (!data.cartItemIds || data.cartItemIds.length === 0) &&
      !data.designId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Giỏ hàng đang trống hoặc chưa chọn mẫu thiết kế.",
        path: ["cartItemIds"],
      });
    }
    if (data.fulfillmentType === "DELIVERY_SHIP") {
      if (
        !data.shippingProvince ||
        !data.shippingWard ||
        !data.shippingAddressDetail ||
        data.shippingAddressDetail.trim().length < 6 ||
        data.shippingAddressDetail.trim().split(/\s+/).length < 2 ||
        !/[a-zA-ZÀ-ỹ]/.test(data.shippingAddressDetail) ||
        /(.)\1{4,}/.test(data.shippingAddressDetail)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Vui lòng chọn Tỉnh/Thành, Phường/Xã thật và nhập địa chỉ cụ thể hợp lệ (ít nhất 2 từ, có tên đường/thôn xóm).",
          path: ["shippingAddressDetail"],
        });
      }
      if (
        typeof data.shippingLat !== "number" ||
        typeof data.shippingLng !== "number" ||
        !isWithinVietnamBounds(data.shippingLat, data.shippingLng)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Tọa độ ghim bản đồ nằm ngoài lãnh thổ Việt Nam.",
          path: ["shippingLat"],
        });
      } else if (
        data.shippingProvince &&
        !isGeoDriftAcceptable(
          data.shippingProvince,
          data.shippingLat,
          data.shippingLng
        )
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Vị trí ghim trên bản đồ lệch quá xa so với Tỉnh/Thành đã chọn.",
          path: ["shippingLat"],
        });
      }
    }
    if (
      data.fulfillmentType === "WORKSHOP_EXPERIENCE_PICKUP" &&
      !data.workshopVisitDate
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Vui lòng chọn ngày dự kiến đến làm Workshop tại Đồng Thịnh.",
        path: ["workshopVisitDate"],
      });
    }
  });

export const adminWorkshopSchema = z.object({
  name: z.string().trim().min(3),
  artisanName: z.string().trim().min(2),
  phone: vnPhoneSchema,
  zaloPhone: vnPhoneSchema.optional(),
  commune: z.string().trim().min(2),
  district: z.string().trim().min(2).default("Huyện Định Hóa"),
  province: z.string().trim().min(2).default("Thái Nguyên"),
  lat: z.coerce.number().min(8.15).max(23.4).default(21.9082),
  lng: z.coerce.number().min(102.1).max(109.5).default(105.6432),
  craftYears: z.coerce.number().int().min(1).max(90),
  bio: z.string().trim().min(10),
  avatarUrl: z.string().optional().nullable(),
  craftVideoUrl: z.string().optional().nullable(),
  galleryUrls: z.array(z.string()).max(6).optional().default([]),
  specialtyTags: z.array(z.string().trim().min(1)).min(1),
  maxWidthCm: z.coerce.number().int().min(30).max(300).default(200),
  maxHeightCm: z.coerce.number().int().min(30).max(400).default(250),
  supportsStencil: z.boolean().default(false),
  availableColors: z
    .array(
      z.enum([
        "YOUNG_PALM",
        "NATURAL_STRAW",
        "GOLD_HIGHLIGHT",
        "INDIGO_HERBAL",
        "RED_CEDAR_PAINTED",
      ])
    )
    .min(1, "Chọn ít nhất 1 màu nan xưởng đang có")
    .optional(),
  availableSizeCodes: z
    .array(z.enum(["A4_DESK", "WALL_40_60", "BLIND_80_120", "CUSTOM"]))
    .min(1, "Chọn ít nhất 1 khổ khung xưởng dệt được")
    .optional(),
  availabilityStatus: z
    .enum(["ACTIVE", "OUT_OF_MATERIAL", "OVERLOADED"])
    .default("ACTIVE"),
  avgLeadDays: z.coerce.number().int().min(1).max(60).default(5),
  email: z.string().trim().email("Gmail xưởng chưa hợp lệ").optional().or(z.literal("")),
  basePricePerSqm: z.coerce.number().int().min(200000).max(5000000).default(780000),
  stencilSurcharge: z.coerce.number().int().min(0).max(1500000).default(65000),
  status: z.enum(["ACTIVE", "PAUSED"]).default("ACTIVE"),
});

export const adminAdjustOrderSchema = z.object({
  replacementColorCode: z
    .enum([
      "YOUNG_PALM",
      "NATURAL_STRAW",
      "GOLD_HIGHLIGHT",
      "INDIGO_HERBAL",
      "RED_CEDAR_PAINTED",
    ])
    .optional(),
  newWidthCm: z.coerce
    .number()
    .int()
    .min(LOOM_LIMITS.minWidthCm)
    .max(LOOM_LIMITS.maxWidthCm)
    .optional(),
  newHeightCm: z.coerce
    .number()
    .int()
    .min(LOOM_LIMITS.minHeightCm)
    .max(LOOM_LIMITS.maxHeightCm)
    .optional(),
  assignedWorkshopId: z.string().uuid().optional().nullable(),
  workshopQuotedPrice: z.coerce.number().int().min(0).max(50000000).optional(),
  workshopLeadDays: z.coerce.number().int().min(1).max(90).optional(),
  reasonNote: z.string().trim().max(500).optional(),
});

export const workshopExperienceReviewSchema = z
  .object({
    customerName: z.string().trim().min(2, "Vui lòng nhập tên của bạn").max(100),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(6, "Vui lòng chia sẻ cảm nhận tối thiểu 6 ký tự").max(1000),
    photoDataUrl: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    for (const [field, val] of [
      ["customerName", data.customerName],
      ["comment", data.comment],
    ] as const) {
      const mod = checkContentModeration(val);
      if (!mod.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: mod.reason,
          path: [field],
        });
      }
    }
  });
