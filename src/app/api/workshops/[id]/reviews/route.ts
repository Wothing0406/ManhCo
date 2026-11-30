import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { workshopExperienceReviewSchema } from "@/lib/validators";
import { saveDataUrlImage } from "@/server/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const reviews = await prisma.workshopReview.findMany({
    where: { workshopId: id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });
  return ok({ items: reviews });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload JSON không hợp lệ.", 400);
  }

  const parsed = workshopExperienceReviewSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Nội dung đánh giá chưa hợp lệ.",
      400,
      parsed.error.flatten()
    );
  }

  const workshop = await prisma.workshop.findUnique({ where: { id } });
  if (!workshop) {
    return fail("NOT_FOUND", "Không tìm thấy xưởng nghệ nhân này.", 404);
  }

  let savedPhotoUrl: string | null = null;
  if (parsed.data.photoDataUrl && parsed.data.photoDataUrl.startsWith("data:image/")) {
    try {
      savedPhotoUrl = await saveDataUrlImage(parsed.data.photoDataUrl, "reviews");
    } catch (err) {
      return fail(
        "IMAGE_SAVE_FAILED",
        err instanceof Error ? err.message : "Ảnh đính kèm đánh giá vượt quá giới hạn hoặc sai định dạng.",
        400
      );
    }
  }

  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.workshopReview.create({
      data: {
        workshopId: id,
        customerName: parsed.data.customerName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        photoUrl: savedPhotoUrl,
      },
    });

    const agg = await tx.workshopReview.aggregate({
      where: { workshopId: id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const ratingAvg = Number((agg._avg.rating || 0).toFixed(2));
    const ratingCount = agg._count.rating;

    await tx.workshop.update({
      where: { id },
      data: {
        ratingAvg,
        ratingCount,
      },
    });

    return { review, ratingAvg, ratingCount };
  });

  return ok(result, 201);
}
