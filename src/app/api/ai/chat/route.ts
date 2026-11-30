import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail, getClientIp, hashIp, readOrGenerateGuestSession, attachGuestCookie } from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { ModerationService } from "@/server/services/moderation.service";
import { SCENIC_ARTWORKS } from "@/lib/domain";
import { designRecommendationSchema, GeminiAiService } from "@/server/services/gemini-ai.service";

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(600),
      })
    )
    .min(1)
    .max(12),
  imageBase64: z.string().optional().nullable(),
  generateCustomSvg: z.boolean().optional().default(true),
  widthCm: z.number().int().min(20).max(200).optional().default(60),
  heightCm: z.number().int().min(20).max(250).optional().default(90),
});

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(`ai_chat:${ipHash}`, 30, 3600);
  if (!rate.allowed) {
    return fail("RATE_LIMITED", "Bạn đã chat quá nhiều lượt trong 1 giờ. Vui lòng thử lại sau.", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Tin nhắn chưa hợp lệ.", 400);
  }

  const lastUserMsg =
    [...parsed.data.messages].reverse().find((m) => m.role === "user")?.content || "";
  const mod = await ModerationService.assertCleanTexts([lastUserMsg]);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }

  const { guestSessionId, isNew } = readOrGenerateGuestSession(req);
  const [examples, customArts] = await Promise.all([
    prisma.aiTrainingExample.findMany({
      where: { category: "DESIGN_ADVISOR", isActive: true },
      orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }],
      take: 12,
    }),
    prisma.material.findMany({
      where: { type: "SCENIC_ART", isActive: true },
    }),
  ]);

  const artworks = [
    ...customArts.map((a) => ({
      code: a.code,
      label: a.name,
      description: String((a.specsJson as Record<string, unknown> | null)?.originNote || ""),
    })),
    ...SCENIC_ARTWORKS.map((a) => ({
      code: a.code,
      label: a.name,
      description: a.originNote,
    })),
  ];

  const pyUrl = (process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8010").replace(/\/$/, "");
  let reply = "";
  let recommendation = null;
  let customSvg: { title: string; dataUrl: string; engine: string } | null = null;
  let engine = "python-fallback";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16000);
    const shouldGenSvg =
      parsed.data.generateCustomSvg &&
      /(vẽ|ve|tạo|tao|hình|hinh|hoa|cá|ca|chim|núi|nui|rồng|rong|cây|cay|chùa|chua|tranh|mặt trời|trăng|sen|trúc|đào|mai|hạc)/i.test(
        lastUserMsg
      );

    const [pyRes, svgRes] = await Promise.all([
      fetch(`${pyUrl}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: parsed.data.messages,
          imageBase64: parsed.data.imageBase64 || null,
          widthCm: parsed.data.widthCm,
          heightCm: parsed.data.heightCm,
          trainingExamples: examples.map((ex) => ({
            promptInput: ex.userPrompt,
            idealOutputJson: ex.idealOutputJson,
            score: ex.qualityScore + Math.max(0, ex.positiveVotes - ex.negativeVotes),
          })),
          artworks,
        }),
      }),
      shouldGenSvg
        ? fetch(`${pyUrl}/api/ai/generate-svg`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
            },
            signal: controller.signal,
            body: JSON.stringify({ prompt: lastUserMsg }),
          }).catch(() => null)
        : Promise.resolve(null),
    ]);
    clearTimeout(timer);
    if (pyRes.ok) {
      const pyJson = (await pyRes.json()) as {
        success?: boolean;
        data?: { reply?: string; recommendation?: unknown; engine?: string };
      };
      if (pyJson.success && pyJson.data) {
        reply = pyJson.data.reply || "";
        engine = pyJson.data.engine || engine;
        const val = designRecommendationSchema.safeParse(pyJson.data.recommendation);
        if (val.success) recommendation = val.data;
      }
    }
    if (svgRes && svgRes.ok) {
      const svgJson = (await svgRes.json()) as {
        success?: boolean;
        data?: { title?: string; dataUrl?: string; engine?: string };
      };
      if (svgJson.success && svgJson.data?.dataUrl) {
        customSvg = {
          title: svgJson.data.title || lastUserMsg.slice(0, 32),
          dataUrl: svgJson.data.dataUrl,
          engine: svgJson.data.engine || "gemini-svg",
        };
      }
    }
  } catch {
    // Fall back to GeminiAiService if Python container unreachable
  }

  let logId: string | null = null;
  if (!recommendation) {
    const recRes = await GeminiAiService.recommendBlindDesign({
      promptText: lastUserMsg,
      guestSessionId,
    });
    recommendation = recRes.recommendation;
    reply = reply || recRes.recommendation.rationale;
    engine = recRes.modelUsed;
    logId = recRes.logId;
  } else {
    const log = await prisma.aiGenerationLog
      .create({
        data: {
          guestSessionId: guestSessionId || null,
          taskType: "DESIGN_ADVISOR",
          promptText: lastUserMsg,
          modelUsed: engine,
          usedExampleIds: examples.slice(0, 3).map((e) => e.id),
          outputJson: recommendation as object,
        },
      })
      .catch(() => null);
    logId = log?.id || null;
  }

  const res = ok({
    logId,
    reply,
    recommendation,
    customSvg,
    engine,
  });
  if (isNew) attachGuestCookie(res, guestSessionId);
  return res;
}
