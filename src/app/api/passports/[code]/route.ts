import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const passport = await prisma.digitalPassport.findUnique({
    where: { passportCode: code },
    include: {
      orderItem: { include: { design: true } },
      order: {
        include: {
          assignedWorkshop: {
            select: {
              id: true,
              slug: true,
              name: true,
              artisanName: true,
              commune: true,
              craftYears: true,
              ratingAvg: true,
              ratingCount: true,
            },
          },
          review: true,
        },
      },
    },
  });

  if (!passport) {
    return fail("PASSPORT_NOT_FOUND", "Không tìm thấy Hộ chiếu Di sản này.", 404);
  }

  return ok({ passport });
}
