import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { normalizeVnPhone } from "@/lib/validators";

const blockSchema = z.object({
  type: z.enum(["PHONE", "IP_HASH"]),
  value: z.string().min(4),
  reason: z.string().trim().min(3),
});

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const blocked = await prisma.blockedContact.findMany({
    orderBy: { createdAt: "desc" },
  });
  return ok({ blocked });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const body = await req.json().catch(() => null);
  const parsed = blockSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Dữ liệu chặn chưa hợp lệ.", 400);
  }

  const normalizedValue =
    parsed.data.type === "PHONE"
      ? normalizeVnPhone(parsed.data.value)
      : parsed.data.value.trim();

  const item = await prisma.blockedContact.upsert({
    where: { value: normalizedValue },
    update: { reason: parsed.data.reason, blockedBy: admin.userId },
    create: {
      type: parsed.data.type,
      value: normalizedValue,
      reason: parsed.data.reason,
      blockedBy: admin.userId,
    },
  });

  return ok({ blocked: item }, 201);
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return fail("MISSING_ID", "Thiếu id cần gỡ chặn.", 400);
  await prisma.blockedContact.deleteMany({ where: { id } });
  return ok({ deletedId: id });
}
