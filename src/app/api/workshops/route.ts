import { NextRequest } from "next/server";
import { ok, fail } from "@/server/lib/api-response";
import { WorkshopRepository } from "@/server/repositories/workshop.repository";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const minWidthCm = sp.get("minWidth") ? Number(sp.get("minWidth")) : undefined;
    const minHeightCm = sp.get("minHeight") ? Number(sp.get("minHeight")) : undefined;
    const needsStencil = sp.get("needsStencil") === "true";
    const cursor = sp.get("cursor") || undefined;
    const limit = sp.get("limit") ? Number(sp.get("limit")) : 12;

    const result = await WorkshopRepository.listWithSkillMatch({
      minWidthCm: Number.isFinite(minWidthCm) ? minWidthCm : undefined,
      minHeightCm: Number.isFinite(minHeightCm) ? minHeightCm : undefined,
      needsStencil,
      cursor,
      limit: Number.isFinite(limit) ? limit : 12,
    });

    return ok(result);
  } catch (err) {
    return fail(
      "WORKSHOPS_FETCH_ERROR",
      "Không thể tải danh sách xưởng nghệ nhân Đồng Thịnh.",
      500,
      err instanceof Error ? err.message : undefined
    );
  }
}
