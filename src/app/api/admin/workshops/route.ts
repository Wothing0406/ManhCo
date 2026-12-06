import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { adminWorkshopSchema } from "@/lib/validators";
import { WorkshopRepository } from "@/server/repositories/workshop.repository";
import { saveDataUrlImage } from "@/server/lib/storage";

async function persistOptionalPhoto(raw?: string | null): Promise<string | null> {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("data:image/")) {
    return saveDataUrlImage(raw, "workshops");
  }
  return raw.trim();
}

function slugifyVi(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const result = await WorkshopRepository.listWithSkillMatch({
    includePaused: true,
    limit: 50,
  });
  return ok(result);
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload JSON không hợp lệ.", 400);
  }

  const parsed = adminWorkshopSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Thông tin xưởng nghệ nhân chưa hợp lệ.",
      400,
      parsed.error.flatten()
    );
  }

  const d = parsed.data;
  const baseSlug = slugifyVi(`${d.name}-${d.artisanName}`) || "xuong-dong-thinh";
  const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

  let savedAvatarUrl: string | null = null;
  const savedGalleryUrls: string[] = [];
  try {
    savedAvatarUrl = await persistOptionalPhoto(d.avatarUrl);
    for (const item of d.galleryUrls || []) {
      const saved = await persistOptionalPhoto(item);
      if (saved) savedGalleryUrls.push(saved);
    }
  } catch (err) {
    return fail(
      "IMAGE_SAVE_FAILED",
      err instanceof Error ? err.message : "Ảnh tải lên chưa đúng định dạng hoặc vượt quá 5MB.",
      400
    );
  }

  const workshop = await prisma.workshop.create({
    data: {
      slug,
      name: d.name,
      artisanName: d.artisanName,
      phone: d.phone,
      zaloPhone: d.zaloPhone || d.phone,
      commune: d.commune,
      district: d.district,
      province: d.province,
      lat: d.lat,
      lng: d.lng,
      craftYears: d.craftYears,
      bio: d.bio,
      avatarUrl: savedAvatarUrl,
      craftVideoUrl: d.craftVideoUrl || null,
      specialtyTags: d.specialtyTags,
      maxWidthCm: d.maxWidthCm,
      maxHeightCm: d.maxHeightCm,
      supportsStencil: d.supportsStencil,
      capabilitiesJson: {
        maxWidthCm: d.maxWidthCm,
        maxHeightCm: d.maxHeightCm,
        supportsStencil: d.supportsStencil,
        availableColors: d.availableColors ?? [
          "YOUNG_PALM",
          "NATURAL_STRAW",
          "GOLD_HIGHLIGHT",
          "INDIGO_HERBAL",
          "RED_CEDAR_PAINTED",
        ],
        availableSizeCodes: d.availableSizeCodes ?? [
          "A4_DESK",
          "WALL_40_60",
          "BLIND_80_120",
          "CUSTOM",
        ],
        availabilityStatus: d.availabilityStatus ?? "ACTIVE",
        galleryUrls: savedGalleryUrls,
        email: d.email || null,
        basePricePerSqm: d.basePricePerSqm,
        stencilSurcharge: d.stencilSurcharge,
      },
      avgLeadDays: d.avgLeadDays,
      status: d.status,
    },
  });

  return ok({ workshop }, 201);
}
