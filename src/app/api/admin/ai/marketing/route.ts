import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";
import { GeminiAiService } from "@/server/services/gemini-ai.service";

const reqSchema = z.object({
  format: z.enum(["CAROUSEL", "INFOGRAPHIC"]),
  topic: z.string().trim().min(4),
  slidesCount: z.coerce.number().int().min(4).max(10).optional(),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const body = await req.json().catch(() => null);
  const parsed = reqSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Chủ đề cần tạo chưa hợp lệ.", 400);
  }

  const generated = await GeminiAiService.generateMarketingPrompts(parsed.data);
  return ok(generated);
}
