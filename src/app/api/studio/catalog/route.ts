import { ok, fail } from "@/server/lib/api-response";
import { MaterialRepository } from "@/server/repositories/material.repository";

export async function GET() {
  try {
    const catalog = await MaterialRepository.getStudioCatalog();
    return ok(catalog);
  } catch (err) {
    return fail(
      "CATALOG_ERROR",
      "Không thể tải kho vật liệu Studio.",
      500,
      err instanceof Error ? err.message : undefined
    );
  }
}
