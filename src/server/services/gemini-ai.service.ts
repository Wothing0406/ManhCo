import { prisma } from "@/server/lib/prisma";
import { checkContentModeration } from "@/lib/text-moderation";
import { MOTIFS, SCENIC_ARTWORKS, SLAT_COLORS, WOOD_RAILS } from "@/lib/domain";
import { z } from "zod";

export const designRecommendationSchema = z.object({
  sizeCode: z.enum(["A4_DESK", "WALL_40_60", "BLIND_80_120"]).default("WALL_40_60"),
  widthCm: z.number().int().min(20).max(200).default(40),
  heightCm: z.number().int().min(20).max(250).default(60),
  baseColor: z.enum([
    "YOUNG_PALM",
    "NATURAL_STRAW",
    "GOLD_HIGHLIGHT",
    "INDIGO_HERBAL",
    "RED_CEDAR_PAINTED",
  ]),
  bandColor: z.enum([
    "YOUNG_PALM",
    "NATURAL_STRAW",
    "GOLD_HIGHLIGHT",
    "INDIGO_HERBAL",
    "RED_CEDAR_PAINTED",
  ]),
  bandStyle: z.enum(["none", "center", "double"]),
  woodRail: z.string().default("DARK_WOOD"),
  scenicArtworkCode: z.string().nullable().default("SON_THUY_DINH_HOA"),
  scenicOpacity: z.number().min(0.25).max(1).default(0.9),
  motifCode: z.string().nullable().default("DOI_CHE_DINH_HOA"),
  motifColor: z.string().default("#2D1F16"),
  text: z.string().max(48).default("An Nhiên"),
  fontId: z.enum(["charm", "dancing", "playfair", "cormorant", "bevietnam"]).default("charm"),
  inkColor: z.string().default("#8B261D"),
  attachments: z.array(z.string()).default(["hemp_rope_hanger", "wooden_qr_tag"]),
  rationale: z.string(),
});

export type DesignRecommendation = z.infer<typeof designRecommendationSchema>;

interface ExampleRecord {
  id: string;
  slug: string;
  category: string;
  title: string;
  userPrompt: string;
  idealOutputJson: unknown;
  culturalNotes: string | null;
  qualityScore: number;
  positiveVotes: number;
  negativeVotes: number;
}

function tokenizeVietnamese(input: string): string[] {
  return input
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function rankExamplesByRelevance(
  query: string,
  examples: ExampleRecord[],
  limit = 4
): ExampleRecord[] {
  const qTokens = tokenizeVietnamese(query);
  return [...examples]
    .map((ex) => {
      const haystack = `${ex.title} ${ex.userPrompt} ${ex.culturalNotes || ""}`.toLowerCase();
      let overlap = 0;
      for (const tok of qTokens) {
        if (haystack.includes(tok)) overlap += 3;
      }
      const feedbackWeight = ex.qualityScore * 2 + ex.positiveVotes - ex.negativeVotes * 2;
      return { ex, score: overlap * 4 + feedbackWeight };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.ex);
}

async function callGeminiJson(prompt: string): Promise<{
  rawText: string;
  model: string;
} | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.55,
          responseMimeType: "application/json",
        },
      }),
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return { rawText: text, model };
  } catch {
    return null;
  }
}

function buildSmartLocalRecommendation(
  userRequest: string,
  topExamples: ExampleRecord[]
): DesignRecommendation {
  const best = topExamples[0];
  const parsedBest = designRecommendationSchema.safeParse(best?.idealOutputJson);

  const fallback: DesignRecommendation = parsedBest.success
    ? { ...parsedBest.data }
    : {
        sizeCode: "WALL_40_60",
        widthCm: 40,
        heightCm: 60,
        baseColor: "NATURAL_STRAW",
        bandColor: "GOLD_HIGHLIGHT",
        bandStyle: "double",
        woodRail: "DARK_WOOD",
        scenicArtworkCode: "SON_THUY_DINH_HOA",
        scenicOpacity: 0.9,
        motifCode: "DOI_CHE_DINH_HOA",
        motifColor: "#2D1F16",
        text: "An Nhiên",
        fontId: "charm",
        inkColor: "#8B261D",
        attachments: ["hemp_rope_hanger", "bottom_tassels", "wooden_qr_tag"],
        rationale:
          "Mẫu hoàn chỉnh phối nền nan cọ rơm mộc Làng Bầng, tranh thủy mặc nhà sàn & thư pháp đỏ son.",
      };

  const lower = userRequest.toLowerCase();
  if (lower.includes("nhỏ") || lower.includes("bàn") || lower.includes("quà")) {
    fallback.sizeCode = "A4_DESK";
    fallback.widthCm = 21;
    fallback.heightCm = 30;
  } else if (
    lower.includes("rèm") ||
    lower.includes("cửa sổ") ||
    lower.includes("lớn") ||
    lower.includes("vách")
  ) {
    fallback.sizeCode = "BLIND_80_120";
    fallback.widthCm = 80;
    fallback.heightCm = 120;
  }

  if (
    lower.includes("rồng") ||
    lower.includes("dân gian") ||
    lower.includes("tết") ||
    lower.includes("may mắn") ||
    lower.includes("trẻ")
  ) {
    fallback.baseColor = "NATURAL_STRAW";
    fallback.bandColor = "RED_CEDAR_PAINTED";
    fallback.bandStyle = "double";
    fallback.scenicArtworkCode = "BE_CUOI_RONG";
    fallback.scenicOpacity = 0.92;
    fallback.motifCode = "THO_CAM_HOA_SEN";
    fallback.inkColor = "#9B3528";
    fallback.text = "Cát Tường";
  } else if (
    lower.includes("trà") ||
    lower.includes("chè") ||
    lower.includes("cà phê") ||
    lower.includes("cafe") ||
    lower.includes("quán")
  ) {
    fallback.baseColor = "YOUNG_PALM";
    fallback.bandColor = "GOLD_HIGHLIGHT";
    fallback.bandStyle = "center";
    fallback.scenicArtworkCode = "DOI_CHE_THAI_NGUYEN";
    fallback.scenicOpacity = 0.9;
    fallback.motifCode = "DOI_CHE_DINH_HOA";
    fallback.text = "Hương Trà";
  } else if (lower.includes("nâu") || lower.includes("thờ") || lower.includes("hạc") || lower.includes("sen")) {
    fallback.baseColor = "RED_CEDAR_PAINTED";
    fallback.bandStyle = "none";
    fallback.woodRail = "SMOKED_BROWN";
    fallback.scenicArtworkCode = "TUNG_HAC_DAM_SEN";
    fallback.scenicOpacity = 0.85;
    fallback.motifCode = "THO_CAM_HOA_SEN";
    fallback.motifColor = "#F4F1EA";
    fallback.inkColor = "#F4F1EA";
    fallback.text = "Bình An";
  } else if (lower.includes("chàm") || lower.includes("tày") || lower.includes("homestay") || lower.includes("đàn")) {
    fallback.baseColor = "NATURAL_STRAW";
    fallback.bandColor = "INDIGO_HERBAL";
    fallback.bandStyle = "double";
    fallback.woodRail = "INDIGO_PAINT";
    fallback.scenicArtworkCode = "DAN_TINH_HOA_BAN";
    fallback.scenicOpacity = 0.9;
    fallback.motifCode = "DAN_TINH_NHA_SAN";
    fallback.motifColor = "#3B4D4B";
    fallback.text = "Hát Then";
    if (!fallback.attachments.includes("brocade_border")) {
      fallback.attachments = [...fallback.attachments, "brocade_border"];
    }
  }

  // Extract explicit short quote in quotes if customer typed e.g. chữ "Bình An"
  const quoted = userRequest.match(/["“']([^"”']{2,24})["”']/);
  if (quoted && checkContentModeration(quoted[1]).ok) {
    fallback.text = quoted[1].trim();
  }

  fallback.rationale = `${fallback.rationale} (Gợi ý từ ${topExamples.length} mẫu chuẩn trong PostgreSQL: "${best?.title || "Làng Bầng"}")`;
  return fallback;
}

export class GeminiAiService {
  static async recommendBlindDesign(params: {
    promptText: string;
    guestSessionId?: string | null;
  }) {
    const allExamples = await prisma.aiTrainingExample.findMany({
      where: { category: "DESIGN_ADVISOR", isActive: true },
      orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }],
    });

    const ranked = rankExamplesByRelevance(params.promptText, allExamples, 3);
    const usedIds = ranked.map((e) => e.id);

    const validColors = SLAT_COLORS.map((c) => `${c.code} (${c.name})`).join(", ");
    const validRails = WOOD_RAILS.map((r) => `${r.code} (${r.name})`).join(", ");
    const validMotifs = MOTIFS.map((m) => `${m.code} (${m.name})`).join(", ");

    const customDbArtworks = await prisma.material.findMany({
      where: { type: "SCENIC_ART", isActive: true },
      orderBy: { name: "asc" },
    });
    const artworkCatalog = [
      ...customDbArtworks.map((a) => ({
        code: a.code,
        label: a.name,
        description:
          (a.specsJson as Record<string, unknown> | null)?.originNote?.toString() || "",
      })),
      ...SCENIC_ARTWORKS.map((a) => ({
        code: a.code,
        label: a.name,
        description: a.originNote,
      })),
    ];

    let recommendation: DesignRecommendation | null = null;
    let modelUsed = "dongthinh-sql-craft-rag";

    // 1. Try Python FastAPI intelligence backend first when configured / running
    const pythonUrl = (process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8010").replace(/\/$/, "");
    try {
      const pyCtrl = new AbortController();
      const pyTimer = setTimeout(() => pyCtrl.abort(), 5000);
      const pyRes = await fetch(`${pythonUrl}/api/ai/recommend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
        },
        signal: pyCtrl.signal,
        body: JSON.stringify({
          prompt: params.promptText,
          trainingExamples: ranked.map((ex) => ({
            promptInput: ex.userPrompt,
            idealOutputJson: ex.idealOutputJson,
            score: ex.qualityScore + Math.max(0, ex.positiveVotes - ex.negativeVotes),
          })),
          artworks: artworkCatalog,
        }),
      });
      clearTimeout(pyTimer);
      if (pyRes.ok) {
        const pyJson = (await pyRes.json()) as {
          success?: boolean;
          data?: Record<string, unknown>;
        };
        if (pyJson.success && pyJson.data) {
          const validated = designRecommendationSchema.safeParse(pyJson.data);
          if (
            validated.success &&
            checkContentModeration(validated.data.text).ok &&
            checkContentModeration(validated.data.rationale).ok
          ) {
            recommendation = validated.data;
            modelUsed = String(pyJson.data.engine || "python-fastapi-craft");
          }
        }
      }
    } catch {
      // Python backend offline in standalone dev: seamlessly fall through to Gemini/local
    }

    const fewShotBlock = ranked
      .map(
        (ex, i) =>
          `Ví dụ ${i + 1} (${ex.title} | điểm ${ex.qualityScore}, +${ex.positiveVotes}/-${ex.negativeVotes}):\nYêu cầu: ${ex.userPrompt}\nJSON chuẩn: ${JSON.stringify(ex.idealOutputJson)}`
      )
      .join("\n\n");

    const systemPrompt = `Bạn là Cố vấn Chế tác Mành Cọ Phygital Làng Bầng, xã Đồng Thịnh, huyện Định Hóa, Thái Nguyên.
Nhiệm vụ: Tạo một MẪU MÀNH CỌ HOÀN CHỈNH CÓ SẴN ĐẦY ĐỦ TRANH NỀN & CHỮ THƯ PHÁP (không chỉ màu nan trống) dựa trên dữ liệu đã huấn luyện bên dưới.
Giá trị hợp lệ:
- sizeCode: A4_DESK (21x30), WALL_40_60 (40x60), BLIND_80_120 (80x120)
- baseColor / bandColor: ${validColors}
- bandStyle: none | center | double
- woodRail: ${validRails}
- scenicArtworkCode: ${artworkCatalog.map((a) => `${a.code} (${a.label})`).join(", ")}
- scenicOpacity: số thực từ 0.75 đến 0.95
- motifCode: ${validMotifs} hoặc null
- fontId: charm | dancing | playfair | cormorant | bevietnam
- attachments: mảng gồm một số mã [hemp_rope_hanger, bottom_tassels, bamboo_chimes, brocade_border, wooden_qr_tag]
- text: câu chữ ngắn gọn thuần Việt (<= 24 ký tự, lành mạnh văn hóa)

Dữ liệu huấn luyện từ PostgreSQL:
${fewShotBlock}

Yêu cầu của khách: "${params.promptText}"
Trả về duy nhất 1 object JSON có đúng các field: sizeCode, widthCm, heightCm, baseColor, bandColor, bandStyle, woodRail, scenicArtworkCode, scenicOpacity, motifCode, motifColor, text, fontId, inkColor, attachments, rationale.`;

    if (!recommendation) {
      const geminiRes = await callGeminiJson(systemPrompt);
      if (geminiRes) {
        try {
          const parsedRaw = JSON.parse(geminiRes.rawText);
          const validated = designRecommendationSchema.safeParse(parsedRaw);
          if (
            validated.success &&
            checkContentModeration(validated.data.text).ok &&
            checkContentModeration(validated.data.rationale).ok
          ) {
            recommendation = validated.data;
            modelUsed = geminiRes.model;
          }
        } catch {
          recommendation = null;
        }
      }
    }

    if (!recommendation) {
      recommendation = buildSmartLocalRecommendation(params.promptText, ranked);
    }

    const log = await prisma.aiGenerationLog.create({
      data: {
        guestSessionId: params.guestSessionId || null,
        taskType: "DESIGN_ADVISOR",
        promptText: params.promptText,
        modelUsed,
        usedExampleIds: usedIds,
        outputJson: recommendation as object,
      },
    });

    return {
      logId: log.id,
      modelUsed,
      usedExamplesCount: ranked.length,
      groundedTitles: ranked.map((e) => e.title),
      recommendation,
    };
  }

  static async recordFeedback(params: {
    logId: string;
    score: 1 | -1;
    appliedToStudio?: boolean;
  }) {
    const log = await prisma.aiGenerationLog.findUnique({
      where: { id: params.logId },
    });
    if (!log) return null;

    const updated = await prisma.aiGenerationLog.update({
      where: { id: params.logId },
      data: {
        feedbackScore: params.score,
        appliedToStudio: params.appliedToStudio ?? log.appliedToStudio,
      },
    });

    const ids = Array.isArray(log.usedExampleIds)
      ? log.usedExampleIds.filter((id): id is string => typeof id === "string")
      : [];

    if (ids.length > 0) {
      await prisma.aiTrainingExample.updateMany({
        where: { id: { in: ids } },
        data:
          params.score > 0
            ? { positiveVotes: { increment: 1 } }
            : { negativeVotes: { increment: 1 } },
      });
    }

    return updated;
  }

  static async generateMarketingPrompts(params: {
    format: "CAROUSEL" | "INFOGRAPHIC";
    topic: string;
    slidesCount?: number;
  }) {
    const category =
      params.format === "CAROUSEL" ? "CAROUSEL_PROMO" : "INFOGRAPHIC_CRAFT";
    const examples = await prisma.aiTrainingExample.findMany({
      where: { category, isActive: true },
      orderBy: [{ qualityScore: "desc" }, { positiveVotes: "desc" }],
      take: 2,
    });

    const slideCount = params.slidesCount || 6;
    const geminiRes = await callGeminiJson(
      `Bạn là chuyên gia truyền thông di sản Thái Nguyên. Hãy tạo ${
        params.format === "CAROUSEL"
          ? `kịch bản Carousel ${slideCount} slide (1080x1350)`
          : "bản tóm tắt Infographic bảng vẽ tay (1080x1350)"
      } cho chủ đề: "${params.topic}".
Tham khảo dữ liệu thật Đồng Thịnh trong SQL: ${JSON.stringify(
        examples.map((e) => e.idealOutputJson)
      )}.
Trả về JSON gồm: { "title": string, "subtitle": string, "items": [{ "no": number, "headline": string, "body": string, "visual": string }], "geminiPrompts": string[] }`
    );

    let resultJson: {
      title: string;
      subtitle: string;
      items: Array<{ no: number; headline: string; body: string; visual: string }>;
      geminiPrompts: string[];
    } | null = null;
    let modelUsed = "dongthinh-sql-craft-rag";

    if (geminiRes) {
      try {
        const parsed = JSON.parse(geminiRes.rawText);
        if (parsed && Array.isArray(parsed.items) && Array.isArray(parsed.geminiPrompts)) {
          resultJson = parsed;
          modelUsed = geminiRes.model;
        }
      } catch {
        resultJson = null;
      }
    }

    if (!resultJson) {
      if (params.format === "CAROUSEL") {
        const seedData = (examples[0]?.idealOutputJson as {
          slides?: Array<{ no: number; headline: string; body: string; visual: string }>;
        }) || {};
        const slides = seedData.slides || [];
        resultJson = {
          title: `Carousel Quảng Bá: ${params.topic}`,
          subtitle: "Định dạng 1080×1350 (4:5) — Bảng màu Di sản Đồng Thịnh",
          items: slides,
          geminiPrompts: slides.map(
            (s) => `Act as an expert graphic designer. Create a LinkedIn & social carousel slide at 1080x1350 pixels (4:5 aspect ratio).

Brand style:
- Primary colour: #3D2B1F (Smoked Wood Ink)
- Secondary colour: #F5F1E8 (Warm Dó Paper)
- Accent colour: #8B261D (Vermilion Seal Red) & #7C8456 (Young Palm Green)
- Typography: Classic editorial serif headline, crisp Vietnamese sans body font
- Aesthetic: Authentic Thai Nguyen artisan craft, tactile paper texture, high contrast

Slide ${s.no} of ${slides.length}:
Content:
- Topic context: "${params.topic}"
- Headline: "${s.headline}"
- Body: "${s.body}"
- Visual element: ${s.visual}

Constraints:
- Vertical 4:5 aspect ratio at 1080x1350 pixels
- Keep Vietnamese diacritics sharp, no stock watermarks.`
          ),
        };
      } else {
        const seedData = (examples[0]?.idealOutputJson as {
          title?: string;
          subtitle?: string;
          steps?: Array<{ step: string; name: string; detail: string }>;
        }) || {};
        const steps = seedData.steps || [];
        const items = steps.map((st, i) => ({
          no: i + 1,
          headline: `${st.step}. ${st.name}`,
          body: st.detail,
          visual: "Hand-drawn ink arrow & palm leaf sketch",
        }));
        const bulletsBlock = items
          .map((it) => `- ${it.headline}: ${it.body}`)
          .join("\n");
        resultJson = {
          title: seedData.title || params.topic,
          subtitle: seedData.subtitle || "Mành Cọ Làng Bầng — Định Hóa, Thái Nguyên",
          items,
          geminiPrompts: [
            `Generate a single image of a physical, hand-drawn infographic on a large whiteboard or craft paper notepad at 1080x1350 pixels.

Medium: Looks like a real photograph of a physical studio whiteboard or cream kraft paper.
Texture: Hand-drawn marker pens (black, deep green #4A5D23, vermilion red #8B261D, amber highlighter #D6C38B). No sterile digital fonts.

Layout:
- Title: "${seedData.title || params.topic}"
- Subtitle: "Làng Bầng, Đồng Thịnh, Định Hóa, Thái Nguyên"
- Steps:
${bulletsBlock}

Visual suggestions: Arrows connecting steps 1 through ${items.length}, small hand sketches of split palm petioles, wooden comb loom, and QR wooden heritage tag at the bottom.`,
          ],
        };
      }
    }

    const log = await prisma.aiGenerationLog.create({
      data: {
        taskType: params.format === "CAROUSEL" ? "CAROUSEL_BRIEF" : "INFOGRAPHIC_BRIEF",
        promptText: params.topic,
        modelUsed,
        usedExampleIds: examples.map((e) => e.id),
        outputJson: resultJson as object,
      },
    });

    return {
      logId: log.id,
      modelUsed,
      ...resultJson,
    };
  }
}
