import { NextRequest } from "next/server";
import { z } from "zod";
import { ok, fail } from "@/server/lib/api-response";
import { ShippingService } from "@/server/services/shipping.service";
import { isWithinVietnamBounds } from "@/lib/validators";

const schema = z.object({
  widthCm: z.coerce.number().min(20).max(250),
  heightCm: z.coerce.number().min(20).max(300),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload JSON không hợp lệ.", 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Thông số ước tính vận chuyển chưa hợp lệ.", 400);
  }
  if (!isWithinVietnamBounds(parsed.data.lat, parsed.data.lng)) {
    return fail(
      "INVALID_COORDINATES",
      "Tọa độ giao hàng nằm ngoài phạm vi Việt Nam.",
      400
    );
  }
  const est = await ShippingService.estimate(parsed.data);
  return ok(est);
}
