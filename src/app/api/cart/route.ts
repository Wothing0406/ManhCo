import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/lib/prisma";
import {
  ok,
  fail,
  readOrGenerateGuestSession,
  attachGuestCookie,
} from "@/server/lib/api-response";
import { CartRepository } from "@/server/repositories/cart.repository";

const addCartSchema = z.object({
  designId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  itemNote: z.string().trim().max(400).optional(),
});

const patchCartSchema = z.object({
  cartItemId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(50),
  itemNote: z.string().trim().max(400).optional(),
});

export async function GET(req: NextRequest) {
  const { guestSessionId, isNew } = readOrGenerateGuestSession(req);
  const items = await CartRepository.listByGuestSession(guestSessionId);
  const totalEstimatedPrice = items.reduce(
    (sum, it) => sum + it.design.estimatedCraftPrice * it.quantity,
    0
  );
  const res = ok({
    items,
    totalEstimatedPrice,
    pricingLabel: "Giá mẫu tham khảo (chưa gồm ship thực tế)",
  });
  if (isNew) attachGuestCookie(res, guestSessionId);
  return res;
}

export async function POST(req: NextRequest) {
  const { guestSessionId, isNew } = readOrGenerateGuestSession(req);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload không hợp lệ.", 400);
  }
  const parsed = addCartSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Dữ liệu giỏ hàng không hợp lệ.", 400);
  }

  const design = await prisma.design.findUnique({
    where: { id: parsed.data.designId },
  });
  if (!design) {
    return fail("DESIGN_NOT_FOUND", "Không tìm thấy bản thiết kế.", 404);
  }

  const item = await CartRepository.addItem({
    guestSessionId,
    designId: parsed.data.designId,
    quantity: parsed.data.quantity,
    itemNote: parsed.data.itemNote,
  });

  const res = ok({ item }, 201);
  if (isNew) attachGuestCookie(res, guestSessionId);
  return res;
}

export async function PATCH(req: NextRequest) {
  const { guestSessionId } = readOrGenerateGuestSession(req);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Payload không hợp lệ.", 400);
  }
  const parsed = patchCartSchema.safeParse(body);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Số lượng không hợp lệ.", 400);
  }

  const existing = await prisma.cartItem.findFirst({
    where: { id: parsed.data.cartItemId, guestSessionId },
  });
  if (!existing) {
    return fail("NOT_FOUND", "Không tìm thấy sản phẩm trong giỏ.", 404);
  }

  const updated = await prisma.cartItem.update({
    where: { id: existing.id },
    data: {
      quantity: parsed.data.quantity,
      itemNote: parsed.data.itemNote ?? existing.itemNote,
    },
    include: { design: true },
  });
  return ok({ item: updated });
}

export async function DELETE(req: NextRequest) {
  const { guestSessionId } = readOrGenerateGuestSession(req);
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return fail("MISSING_ID", "Thiếu mã sản phẩm cần xóa.", 400);
  }
  await prisma.cartItem.deleteMany({
    where: { id, guestSessionId },
  });
  return ok({ deletedId: id });
}
