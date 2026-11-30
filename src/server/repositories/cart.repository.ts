import { prisma } from "@/server/lib/prisma";

export class CartRepository {
  static async listByGuestSession(guestSessionId: string) {
    return prisma.cartItem.findMany({
      where: { guestSessionId },
      orderBy: { createdAt: "desc" },
      include: {
        design: true,
      },
    });
  }

  static async addItem(params: {
    guestSessionId: string;
    designId: string;
    quantity: number;
    itemNote?: string;
  }) {
    const existing = await prisma.cartItem.findFirst({
      where: {
        guestSessionId: params.guestSessionId,
        designId: params.designId,
      },
    });
    if (existing) {
      return prisma.cartItem.update({
        where: { id: existing.id },
        data: {
          quantity: Math.min(50, existing.quantity + params.quantity),
          itemNote: params.itemNote ?? existing.itemNote,
        },
        include: { design: true },
      });
    }
    return prisma.cartItem.create({
      data: {
        guestSessionId: params.guestSessionId,
        designId: params.designId,
        quantity: params.quantity,
        itemNote: params.itemNote,
      },
      include: { design: true },
    });
  }
}
