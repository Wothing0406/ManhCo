import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { fail } from "@/server/lib/api-response";
import { requireAdmin } from "@/server/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("UNAUTHORIZED", "Cần đăng nhập Admin.", 401);

  const examples = await prisma.aiTrainingExample.findMany({
    where: { isActive: true },
    orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }],
  });

  // Format compatible with Gemini Supervised Fine-Tuning JSONL schema
  const lines = examples.map((ex) =>
    JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `[${ex.category}] Tư vấn thiết kế & văn hóa Mành Cọ Đồng Thịnh, Thái Nguyên: ${ex.userPrompt}`,
            },
          ],
        },
        {
          role: "model",
          parts: [{ text: JSON.stringify(ex.idealOutputJson) }],
        },
      ],
    })
  );

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="manhco-dongthinh-gemini-training.jsonl"',
      "Cache-Control": "no-store",
    },
  });
}
