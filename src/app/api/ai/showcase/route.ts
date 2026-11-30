import { prisma } from "@/server/lib/prisma";
import { ok } from "@/server/lib/api-response";

export async function GET() {
  const [carousel, infographic, advisorCount] = await Promise.all([
    prisma.aiTrainingExample.findFirst({
      where: { category: "CAROUSEL_PROMO", isActive: true },
      orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }],
    }),
    prisma.aiTrainingExample.findFirst({
      where: { category: "INFOGRAPHIC_CRAFT", isActive: true },
      orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }],
    }),
    prisma.aiTrainingExample.count({
      where: { category: "DESIGN_ADVISOR", isActive: true },
    }),
  ]);

  return ok({
    carousel: carousel?.idealOutputJson || null,
    infographic: infographic?.idealOutputJson || null,
    advisorExamplesCount: advisorCount,
  });
}
