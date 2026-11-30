import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail, getClientIp, hashIp } from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { ModerationService } from "@/server/services/moderation.service";

const svgReqSchema = z.object({
  prompt: z.string().trim().min(2, "Nhập mô tả hình cần vẽ.").max(500),
  styleHint: z.string().optional(),
});

function buildLocalFallbackSvg(prompt: string): { title: string; dataUrl: string } {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
    <circle cx="275" cy="110" r="42" fill="#8B261D" fill-opacity="0.82"/>
    <path d="M40 275 L145 145 L220 225 L295 160 L365 275 Z" fill="#4A5D23" fill-opacity="0.72" stroke="#2D1F16" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M110 275 Q205 220 315 275" stroke="#D6C38B" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 318 Q160 288 260 318 T350 318" stroke="#3B4D4B" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`;
  return {
    title: prompt.slice(0, 32),
    dataUrl: `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`,
  };
}

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(`ai_svg:${ipHash}`, 25, 3600);
  if (!rate.allowed) {
    return fail("RATE_LIMITED", "Bạn đã yêu cầu AI vẽ quá nhiều lần trong 1 giờ.", 429);
  }

  const body = await req.json().catch(() => null);
  const parsed = svgReqSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Mô tả chưa hợp lệ.", 400);
  }

  const mod = await ModerationService.assertCleanTexts([parsed.data.prompt]);
  if (!mod.ok) return fail("MODERATION_BLOCKED", mod.reason, 400);

  const pyUrl = (process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8010").replace(/\/$/, "");
  try {
    const pyRes = await fetch(`${pyUrl}/api/ai/generate-svg`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
      },
      signal: AbortSignal.timeout(18000),
      body: JSON.stringify(parsed.data),
    });
    if (pyRes.ok) {
      const json = (await pyRes.json()) as {
        success?: boolean;
        data?: { title?: string; dataUrl?: string; engine?: string };
      };
      if (json.success && json.data?.dataUrl) {
        return ok({
          title: json.data.title || parsed.data.prompt.slice(0, 32),
          dataUrl: json.data.dataUrl,
          engine: json.data.engine || "gemini-svg",
        });
      }
    }
  } catch {
    // Fallback below when Python service is unreachable
  }

  const fb = buildLocalFallbackSvg(parsed.data.prompt);
  return ok({
    title: fb.title,
    dataUrl: fb.dataUrl,
    engine: "local-svg-fallback",
  });
}
