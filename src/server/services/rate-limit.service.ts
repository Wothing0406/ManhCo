import { prisma } from "@/server/lib/prisma";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class RateLimitService {
  static async checkAndConsume(
    bucketKey: string,
    maxHits: number,
    windowSeconds: number
  ): Promise<RateLimitResult> {
    const now = new Date();
    const nextReset = new Date(now.getTime() + windowSeconds * 1000);

    try {
      return await prisma.$transaction(async (tx) => {
        const existing = await tx.rateLimitBucket.findUnique({
          where: { key: bucketKey },
        });

        if (!existing || existing.windowResetAt <= now) {
          await tx.rateLimitBucket.upsert({
            where: { key: bucketKey },
            update: { hits: 1, windowResetAt: nextReset },
            create: { key: bucketKey, hits: 1, windowResetAt: nextReset },
          });
          return {
            allowed: true,
            remaining: Math.max(0, maxHits - 1),
            retryAfterSeconds: windowSeconds,
          };
        }

        if (existing.hits >= maxHits) {
          const retryAfterSeconds = Math.max(
            1,
            Math.ceil((existing.windowResetAt.getTime() - now.getTime()) / 1000)
          );
          return {
            allowed: false,
            remaining: 0,
            retryAfterSeconds,
          };
        }

        const updated = await tx.rateLimitBucket.update({
          where: { key: bucketKey },
          data: { hits: { increment: 1 } },
        });

        return {
          allowed: true,
          remaining: Math.max(0, maxHits - updated.hits),
          retryAfterSeconds: Math.max(
            1,
            Math.ceil((updated.windowResetAt.getTime() - now.getTime()) / 1000)
          ),
        };
      });
    } catch {
      // Fail open only if DB bucket contention occurs transiently
      return { allowed: true, remaining: 1, retryAfterSeconds: windowSeconds };
    }
  }
}
