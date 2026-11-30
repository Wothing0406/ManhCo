import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";

const patchMaterialSchema = z.object({
  name: z.string().trim().min(2).optional(),
  referencePrice: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const materials = await prisma.material.findMany({
    orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
  });
  return ok({ materials });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const { id } = await context.params;

  const body = await req.json().catch(() => null);
  const parsed = patchMaterialSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Dữ liệu nguyên liệu chưa hợp lệ.", 400);
  }

  try {
    const updated = await prisma.material.update({
      where: { id },
      data: parsed.data,
    });
    return ok({ material: updated });
  } catch {
    return fail("NOT_FOUND", "Không tìm thấy nguyên liệu.", 404);
  }
}
