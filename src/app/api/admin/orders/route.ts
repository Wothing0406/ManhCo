import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const status = req.nextUrl.searchParams.get("status") || undefined;
  const orders = await prisma.order.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      items: { include: { design: true, digitalPassport: true } },
      preferredWorkshop: { select: { id: true, name: true, artisanName: true } },
      assignedWorkshop: {
        select: { id: true, name: true, artisanName: true, phone: true, zaloPhone: true },
      },
      events: { orderBy: { createdAt: "asc" } },
    },
  });

  return ok({ orders });
}
