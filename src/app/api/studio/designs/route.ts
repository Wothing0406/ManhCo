import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import {
  ok,
  fail,
  getClientIp,
  hashIp,
  readOrGenerateGuestSession,
  attachGuestCookie,
} from "@/server/lib/api-response";
import { RateLimitService } from "@/server/services/rate-limit.service";
import { saveDataUrlImage } from "@/server/lib/storage";
import { studioDesignSchema } from "@/lib/validators";
import { extractCanvasTexts } from "@/lib/text-moderation";
import { ModerationService } from "@/server/services/moderation.service";
import {
  computeBlindMetrics,
  buildSlatRle,
  estimateReferenceCraftPrice,
} from "@/lib/domain";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return fail("MISSING_ID", "Thiếu mã thiết kế.", 400);
  }
  const design = await prisma.design.findUnique({ where: { id } }).catch(() => null);
  if (!design) {
    return fail("NOT_FOUND", "Không tìm thấy bản thiết kế.", 404);
  }
  return ok({ design });
}

export async function POST(req: NextRequest) {
  const ipHash = hashIp(getClientIp(req));
  const rate = await RateLimitService.checkAndConsume(
    `studio_save:${ipHash}`,
    25,
    3600
  );
  if (!rate.allowed) {
    return fail(
      "RATE_LIMITED",
      "Bạn đã lưu quá nhiều bản thiết kế trong 1 giờ. Vui lòng thử lại sau.",
      429,
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload JSON không hợp lệ.", 400);
  }

  const parsed = studioDesignSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Thông số bản thiết kế chưa hợp lệ.",
      400,
      parsed.error.flatten()
    );
  }

  const input = parsed.data;
  const dbMod = await ModerationService.assertCleanTexts(
    extractCanvasTexts(input.canvasStateJson)
  );
  if (!dbMod.ok) {
    return fail("MODERATION_BLOCKED", dbMod.reason, 400);
  }
  const { guestSessionId, isNew } = readOrGenerateGuestSession(req);

  try {
    const metrics = computeBlindMetrics(input.widthCm, input.heightCm);
    const slatRle = buildSlatRle(input.slatColors);

    const canvasObj = input.canvasStateJson as {
      attachments?: string[];
      textLayers?: unknown[];
      assemblyMode?: string;
    };
    const attachments = Array.isArray(canvasObj.attachments)
      ? canvasObj.attachments
      : [];
    const hasTextDecor =
      Array.isArray(canvasObj.textLayers) && canvasObj.textLayers.length > 0;
    const usesIndigoSlat = input.slatColors.includes("INDIGO_HERBAL");

    const estimatedCraftPrice = estimateReferenceCraftPrice({
      sizeCode: input.sizeCode,
      widthCm: metrics.widthCm,
      heightCm: metrics.heightCm,
      hasStencil: input.hasStencil,
      hasTextDecor,
      usesIndigoSlat,
      attachments,
      assemblyMode: canvasObj.assemblyMode,
    });

    const proceduralPreviewUrl = await saveDataUrlImage(
      input.proceduralPreviewDataUrl,
      "previews"
    );
    let cameraMockupUrl: string | null = null;
    if (input.cameraMockupDataUrl) {
      cameraMockupUrl = await saveDataUrlImage(
        input.cameraMockupDataUrl,
        "mockups"
      );
    }

    const design = await prisma.design.create({
      data: {
        guestSessionId,
        sizeCode: input.sizeCode,
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        slatCount: metrics.slatCount,
        stitchCols: metrics.stitchCols,
        hasStencil: input.hasStencil,
        canvasStateJson: input.canvasStateJson as object,
        slatRleJson: slatRle as unknown as object,
        proceduralPreviewUrl,
        cameraMockupUrl,
        estimatedCraftPrice,
      },
    });

    const res = ok(
      {
        design,
        pricingNote: "Giá mẫu tham khảo — chờ cô chú nghệ nhân xác nhận giá thật.",
      },
      201
    );
    if (isNew) attachGuestCookie(res, guestSessionId);
    return res;
  } catch (err) {
    const code =
      err instanceof Error &&
      (err.message === "IMAGE_TOO_LARGE" ||
        err.message === "INVALID_IMAGE_MAGIC_BYTES")
        ? err.message
        : "DESIGN_SAVE_ERROR";
    return fail(
      code,
      "Không thể lưu ảnh bản thiết kế Studio.",
      code === "IMAGE_TOO_LARGE" ? 413 : 400
    );
  }
}
