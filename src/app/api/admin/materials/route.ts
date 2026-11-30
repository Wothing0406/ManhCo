import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);
  const materials = await prisma.material.findMany({
    orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
  });
  return ok({ materials });
}
