import { describe, it, expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { ShippingService } from "@/server/services/shipping.service";
import { OrderService } from "@/server/services/order.service";
import { WorkshopRepository } from "@/server/repositories/workshop.repository";
import { GeminiAiService } from "@/server/services/gemini-ai.service";
import crypto from "crypto";

const prisma = new PrismaClient();

describe("Mành Cọ Đồng Thịnh End-to-End DB & Clean Arch Lifecycle", () => {
  it("computes OSRM/Haversine shipping distance from Đồng Thịnh", async () => {
    const res = await ShippingService.estimate({
      widthCm: 120,
      heightCm: 180,
      lat: 21.0285,
      lng: 105.8542,
    });
    expect(res.distanceKm).toBeGreaterThan(50);
    expect(res.shippingTier).toBe("BULKY_LONG");
    expect(["OSRM", "HAVERSINE_FALLBACK"]).toContain(res.distanceSource);
  });

  it("queries workshops cleanly without fabricating fake records", async () => {
    const res = await WorkshopRepository.listWithSkillMatch({
      minWidthCm: 40,
      minHeightCm: 60,
      needsStencil: false,
    });
    expect(Array.isArray(res.items)).toBe(true);
  });

  it("creates and cleans up an ACID order transaction cleanly", async () => {
    const guestSid = `gs_test_${crypto.randomUUID()}`;
    const design = await prisma.design.create({
      data: {
        guestSessionId: guestSid,
        sizeCode: "A4_DESK",
        widthCm: 21,
        heightCm: 30,
        slatCount: 97,
        stitchCols: 4,
        hasStencil: false,
        canvasStateJson: { test: true },
        slatRleJson: [],
        proceduralPreviewUrl: "/images/palm-blind-material.jpg",
        estimatedCraftPrice: 125000,
      },
    });

    const out = await OrderService.createOrder({
      guestSessionId: guestSid,
      ipHash: "test_ip_hash_" + crypto.randomUUID(),
      idempotencyKey: crypto.randomUUID(),
      designId: design.id,
      fulfillmentType: "PICKUP_AT_WORKSHOP",
      customerName: "Khách Kiểm Thử",
      customerPhone: "0912345679",
      customerNote: "Automated Vitest check",
    });

    expect(out.error).toBeUndefined();
    expect(out.data?.orderCode).toMatch(/^MC-/);
    expect(out.data?.status).toBe("QUOTE_REQUESTED");

    // Clean up test records so zero fake data remains in PostgreSQL
    if (out.data) {
      await prisma.order.delete({ where: { id: out.data.id } });
    }
    await prisma.design.delete({ where: { id: design.id } });
  });

  it("grounds AI recommendations from SQL training examples and logs feedback cleanly", async () => {
    const res = await GeminiAiService.recommendBlindDesign({
      promptText: "Phòng thờ truyền thống sơn nâu gụ hoa sen",
    });
    expect(res.usedExamplesCount).toBeGreaterThan(0);
    expect(res.recommendation.baseColor).toBe("RED_CEDAR_PAINTED");

    const updated = await GeminiAiService.recordFeedback({
      logId: res.logId,
      score: 1,
      appliedToStudio: true,
    });
    expect(updated?.feedbackScore).toBe(1);

    // Clean up test generation log and revert vote delta
    const usedIds = Array.isArray(updated?.usedExampleIds)
      ? (updated.usedExampleIds as string[])
      : [];
    if (usedIds.length > 0) {
      await prisma.aiTrainingExample.updateMany({
        where: { id: { in: usedIds } },
        data: { positiveVotes: { decrement: 1 } },
      });
    }
    await prisma.aiGenerationLog.delete({ where: { id: res.logId } });
  }, 20000);
});
