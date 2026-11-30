import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import { ok, fail } from "@/server/lib/api-response";
import { SCENIC_ARTWORKS, type ScenicArtworkOption } from "@/lib/domain";
import { saveDataUrlImage } from "@/server/lib/storage";
import { checkContentModeration } from "@/lib/text-moderation";

const uploadArtworkSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng đặt tên cho mẫu tranh.").max(80),
  originNote: z.string().trim().max(240).optional().default("Mẫu tranh tải lên thư viện Studio"),
  recommendedText: z.string().trim().max(32).optional().default("An Nhiên"),
  imageDataUrl: z.string().min(40, "Thiếu dữ liệu ảnh tải lên."),
  extractLineArt: z.boolean().optional().default(true),
});

function slugCode(name: string): string {
  const ascii = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  return `CUSTOM_${ascii || "ART"}_${Math.floor(1000 + Math.random() * 9000)}`;
}

async function tryPythonExtractLineArt(dataUrl: string): Promise<string> {
  const baseUrl = (process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8010").replace(/\/$/, "");
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const resp = await fetch(`${baseUrl}/api/vision/extract-lineart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
      },
      signal: controller.signal,
      body: JSON.stringify({ imageBase64: dataUrl, threshold: 236 }),
    });
    clearTimeout(timer);
    if (!resp.ok) return dataUrl;
    const json = (await resp.json()) as {
      success?: boolean;
      data?: { dataUrl?: string };
    };
    if (json.success && json.data?.dataUrl?.startsWith("data:image/")) {
      return json.data.dataUrl;
    }
    return dataUrl;
  } catch {
    return dataUrl;
  }
}

export async function GET() {
  const dbRows = await prisma.material.findMany({
    where: { type: "SCENIC_ART", isActive: true },
    orderBy: { name: "asc" },
  });

  const customItems: (ScenicArtworkOption & { isCustom?: boolean })[] = dbRows.map((row) => {
    const specs =
      row.specsJson && typeof row.specsJson === "object" && !Array.isArray(row.specsJson)
        ? (row.specsJson as Record<string, unknown>)
        : {};
    return {
      code: row.code,
      name: row.name,
      imageUrl: String(specs.imageUrl || ""),
      originNote: String(specs.originNote || "Mẫu tranh cộng đồng / xưởng đóng góp"),
      recommendedText: String(specs.recommendedText || "An Nhiên"),
      recommendedBandColor: "NATURAL_STRAW",
      isCustom: true,
    };
  });

  return ok({
    items: [...customItems.filter((c) => Boolean(c.imageUrl)), ...SCENIC_ARTWORKS],
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload JSON không hợp lệ.", 400);
  }

  const parsed = uploadArtworkSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Thông tin ảnh tải lên chưa hợp lệ.",
      400
    );
  }

  const mod = checkContentModeration(`${parsed.data.name} ${parsed.data.recommendedText}`);
  if (!mod.ok) {
    return fail("MODERATION_BLOCKED", mod.reason, 400);
  }

  const processedDataUrl = parsed.data.extractLineArt
    ? await tryPythonExtractLineArt(parsed.data.imageDataUrl)
    : parsed.data.imageDataUrl;

  let savedUrl: string;
  try {
    savedUrl = await saveDataUrlImage(processedDataUrl, "artworks");
  } catch (err) {
    return fail(
      "IMAGE_SAVE_FAILED",
      err instanceof Error ? err.message : "Ảnh vượt quá 5MB hoặc không đúng định dạng PNG/JPG/WEBP.",
      400
    );
  }

  const code = slugCode(parsed.data.name);
  const created = await prisma.material.create({
    data: {
      type: "SCENIC_ART",
      code,
      name: parsed.data.name,
      referencePrice: 45000,
      isActive: true,
      specsJson: {
        imageUrl: savedUrl,
        originNote: parsed.data.originNote,
        recommendedText: parsed.data.recommendedText,
      },
    },
  });

  return ok(
    {
      artwork: {
        code: created.code,
        name: created.name,
        imageUrl: savedUrl,
        originNote: parsed.data.originNote,
        recommendedText: parsed.data.recommendedText,
        recommendedBandColor: "NATURAL_STRAW",
        isCustom: true,
      },
    },
    201
  );
}
