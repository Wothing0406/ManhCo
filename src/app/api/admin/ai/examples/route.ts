import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const [examples, logs] = await Promise.all([
    prisma.aiTrainingExample.findMany({
      orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }, { createdAt: "desc" }],
    }),
    prisma.aiGenerationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  return ok({
    examples,
    logs,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  });
}

const createExampleSchema = z.object({
  category: z.enum([
    "DESIGN_ADVISOR",
    "CAROUSEL_PROMO",
    "INFOGRAPHIC_CRAFT",
    "CALLIGRAPHY_QUOTE",
  ]),
  title: z.string().trim().min(3),
  userPrompt: z.string().trim().min(4),
  idealOutputJson: z.record(z.unknown()),
  culturalNotes: z.string().trim().optional(),
  qualityScore: z.coerce.number().int().min(1).max(5).default(5),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const body = await req.json().catch(() => null);
  const parsed = createExampleSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Mẫu huấn luyện chưa hợp lệ.",
      400
    );
  }

  const slug = `train-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const item = await prisma.aiTrainingExample.create({
    data: {
      slug,
      category: parsed.data.category,
      title: parsed.data.title,
      userPrompt: parsed.data.userPrompt,
      idealOutputJson: parsed.data.idealOutputJson as object,
      culturalNotes: parsed.data.culturalNotes || null,
      qualityScore: parsed.data.qualityScore,
    },
  });

  return ok({ example: item }, 201);
}

const patchExampleSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
  qualityScore: z.coerce.number().int().min(1).max(5).optional(),
});

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const body = await req.json().catch(() => null);
  const parsed = patchExampleSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Thông số cập nhật chưa đúng.", 400);
  }

  const updated = await prisma.aiTrainingExample.update({
    where: { id: parsed.data.id },
    data: {
      ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      ...(parsed.data.qualityScore !== undefined
        ? { qualityScore: parsed.data.qualityScore }
        : {}),
    },
  });

  return ok({ example: updated });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return fail("MISSING_ID", "Thiếu id cần xóa.", 400);

  await prisma.aiTrainingExample.deleteMany({ where: { id } });
  return ok({ deletedId: id });
}
