import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { adminWorkshopSchema } from "@/lib/validators";
import { saveDataUrlImage } from "@/server/lib/storage";

async function persistOptionalPhoto(raw?: string | null): Promise<string | null> {
  if (!raw || !raw.trim()) return null;
  if (raw.startsWith("data:image/")) {
    return saveDataUrlImage(raw, "workshops");
  }
  return raw.trim();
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

  const parsed = adminWorkshopSchema.partial().safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Thông tin cập nhật không hợp lệ.", 400);
  }

  const d = parsed.data;
  try {
    const existing = await prisma.workshop.findUnique({ where: { id } });
    if (!existing) return fail("NOT_FOUND", "Không tìm thấy xưởng.", 404);

    const savedAvatar =
      d.avatarUrl !== undefined ? await persistOptionalPhoto(d.avatarUrl) : undefined;

    let nextGallery: string[] | undefined;
    if (d.galleryUrls !== undefined) {
      nextGallery = [];
      for (const g of d.galleryUrls) {
        const saved = await persistOptionalPhoto(g);
        if (saved) nextGallery.push(saved);
      }
    }

    const oldCaps =
      existing.capabilitiesJson &&
      typeof existing.capabilitiesJson === "object" &&
      !Array.isArray(existing.capabilitiesJson)
        ? (existing.capabilitiesJson as Record<string, unknown>)
        : {};

    const workshop = await prisma.workshop.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.artisanName !== undefined ? { artisanName: d.artisanName } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.zaloPhone !== undefined ? { zaloPhone: d.zaloPhone } : {}),
        ...(d.commune !== undefined ? { commune: d.commune } : {}),
        ...(d.lat !== undefined ? { lat: d.lat } : {}),
        ...(d.lng !== undefined ? { lng: d.lng } : {}),
        ...(savedAvatar !== undefined ? { avatarUrl: savedAvatar } : {}),
        ...(d.craftYears !== undefined ? { craftYears: d.craftYears } : {}),
        ...(d.bio !== undefined ? { bio: d.bio } : {}),
        ...(d.specialtyTags !== undefined ? { specialtyTags: d.specialtyTags } : {}),
        ...(d.maxWidthCm !== undefined ? { maxWidthCm: d.maxWidthCm } : {}),
        ...(d.maxHeightCm !== undefined ? { maxHeightCm: d.maxHeightCm } : {}),
        ...(d.supportsStencil !== undefined ? { supportsStencil: d.supportsStencil } : {}),
        ...(d.avgLeadDays !== undefined ? { avgLeadDays: d.avgLeadDays } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        capabilitiesJson: {
          ...oldCaps,
          ...(d.maxWidthCm !== undefined ? { maxWidthCm: d.maxWidthCm } : {}),
          ...(d.maxHeightCm !== undefined ? { maxHeightCm: d.maxHeightCm } : {}),
          ...(d.supportsStencil !== undefined ? { supportsStencil: d.supportsStencil } : {}),
          ...(d.availableColors !== undefined ? { availableColors: d.availableColors } : {}),
          ...(d.availableSizeCodes !== undefined ? { availableSizeCodes: d.availableSizeCodes } : {}),
          ...(d.availabilityStatus !== undefined ? { availabilityStatus: d.availabilityStatus } : {}),
          ...(nextGallery !== undefined ? { galleryUrls: nextGallery } : {}),
          ...(d.email !== undefined ? { email: d.email || null } : {}),
          ...(d.basePricePerSqm !== undefined ? { basePricePerSqm: d.basePricePerSqm } : {}),
          ...(d.stencilSurcharge !== undefined ? { stencilSurcharge: d.stencilSurcharge } : {}),
        },
      },
    });
    return ok({ workshop });
  } catch (err) {
    return fail(
      "UPDATE_FAILED",
      err instanceof Error ? err.message : "Không cập nhật được thông tin xưởng.",
      400
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const { id } = await context.params;

  try {
    await prisma.workshop.delete({ where: { id } });
    return ok({ deletedId: id });
  } catch {
    return fail("NOT_FOUND", "Không tìm thấy xưởng để xóa.", 404);
  }
}
