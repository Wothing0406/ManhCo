import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return fail("UNAUTHORIZED", "Yêu cầu đăng nhập Quản trị viên.", 401);
  }

  const [
    totalOrders,
    pendingQuotes,
    inProduction,
    completedPassports,
    activeWorkshops,
    visitRequestsCount,
    recentNotifications,
    recentVisitRequests,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "QUOTE_REQUESTED" } }),
    prisma.order.count({
      where: { status: { in: ["SENT_TO_WORKSHOP", "WORKSHOP_QUOTED", "IN_PRODUCTION"] } },
    }),
    prisma.order.count({
      where: { status: { in: ["COMPLETED_PASSPORT", "SHIPPING", "DELIVERED"] } },
    }),
    prisma.workshop.count({ where: { status: "ACTIVE" } }),
    prisma.workshopVisitRequest.count({ where: { status: "PENDING" } }),
    prisma.notificationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.workshopVisitRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { workshop: { select: { name: true, artisanName: true } } },
    }),
  ]);

  return ok({
    admin,
    stats: {
      totalOrders,
      pendingQuotes,
      inProduction,
      completedPassports,
      activeWorkshops,
      visitRequestsCount,
    },
    recentNotifications,
    recentVisitRequests,
  });
}
